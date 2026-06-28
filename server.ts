import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

import {
  initDb,
  getTasks,
  saveTasks,
  getGoals,
  saveGoals,
  getHabits,
  saveHabits,
  getSchedule,
  saveSchedule
} from "./server/db";

import {
  analyzeTaskWithAI,
  generatePrioritization,
  generateDailySchedule,
  chatWithAssistant,
  parseVoiceInputToTask,
  decomposeTaskWithAI,
  getStructuredPrioritization
} from "./server/gemini";

import { Task, Goal, Habit } from "./src/types";

// Initialize database
initDb();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON request body parser
  app.use(express.json());

  // 1. TASKS API
  app.get("/api/tasks", (req, res) => {
    try {
      res.json(getTasks());
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const { title, description, category, deadline, estimatedHours, importance } = req.body;
      if (!title || !deadline) {
        return res.status(400).json({ error: "Title and Deadline are required fields." });
      }

      let aiAnalysis = {
        aiPriority: importance || "Medium",
        urgencyScore: 50,
        riskPercentage: 30,
        riskExplanation: "AI analysis was skipped or pending configuration.",
        subtasks: [] as string[],
        aiRecommendations: [] as string[]
      };

      // Call Gemini for intelligent metrics
      try {
        const result = await analyzeTaskWithAI(
          title,
          description || "",
          category || "Personal",
          deadline,
          Number(estimatedHours) || 1,
          importance || "Medium"
        );
        aiAnalysis = result;
      } catch (geminiError: any) {
        console.warn("Gemini Analysis failed, using fallback metrics:", geminiError.message);
        // We'll compute standard fallback risk score based on simple math if key is missing
        const hoursLeft = (new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60);
        const est = Number(estimatedHours) || 1;
        const risk = hoursLeft <= 0 ? 100 : Math.min(100, Math.round((est / Math.max(1, hoursLeft)) * 100));
        aiAnalysis.riskPercentage = risk;
        aiAnalysis.urgencyScore = Math.max(10, Math.min(100, Math.round(100 - hoursLeft)));
        aiAnalysis.riskExplanation = `Fallback: Estimated ${est}h work, with ${hoursLeft > 0 ? Math.round(hoursLeft) : 0}h remaining before deadline.`;
      }

      const tasks = getTasks();
      const newTask: Task = {
        id: 'task-' + Date.now(),
        title,
        description: description || "",
        category: category || "Personal",
        deadline,
        estimatedHours: Number(estimatedHours) || 1,
        importance: importance || "Medium",
        status: "Pending",
        createdDate: new Date().toISOString(),
        aiPriority: aiAnalysis.aiPriority as any || "Medium",
        urgencyScore: aiAnalysis.urgencyScore,
        riskPercentage: aiAnalysis.riskPercentage,
        riskExplanation: aiAnalysis.riskExplanation,
        subtasks: (aiAnalysis.subtasks || []).map((subTitle: string, idx: number) => ({
          id: `sub-${Date.now()}-${idx}`,
          title: subTitle,
          completed: false
        })),
        aiRecommendations: aiAnalysis.aiRecommendations || []
      };

      tasks.push(newTask);
      saveTasks(tasks);
      res.status(201).json(newTask);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.put("/api/tasks/:id", (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const tasks = getTasks();
      const index = tasks.findIndex(t => t.id === id);

      if (index === -1) {
        return res.status(404).json({ error: "Task not found." });
      }

      tasks[index] = { ...tasks[index], ...updates };
      saveTasks(tasks);
      res.json(tasks[index]);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/tasks/:id/decompose", async (req, res) => {
    try {
      const { id } = req.params;
      const tasks = getTasks();
      const index = tasks.findIndex(t => t.id === id);

      if (index === -1) {
        return res.status(404).json({ error: "Task not found." });
      }

      const task = tasks[index];
      const result = await decomposeTaskWithAI(task.title, task.description);
      
      const newSubtasks = (result.subtasks || []).map((subTitle: string, idx: number) => ({
        id: `sub-${Date.now()}-${idx}`,
        title: subTitle,
        completed: false
      }));

      tasks[index].subtasks = newSubtasks;
      saveTasks(tasks);
      res.json(tasks[index]);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete("/api/tasks/:id", (req, res) => {
    try {
      const { id } = req.params;
      const tasks = getTasks();
      const filtered = tasks.filter(t => t.id !== id);

      if (tasks.length === filtered.length) {
        return res.status(404).json({ error: "Task not found." });
      }

      saveTasks(filtered);
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Clear all tasks
  app.delete("/api/tasks", (req, res) => {
    try {
      saveTasks([]);
      res.json({ success: true, message: "All tasks deleted successfully." });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Reset entire application data
  app.post("/api/reset", (req, res) => {
    try {
      saveTasks([]);
      saveGoals([]);
      saveHabits([]);
      saveSchedule({ morning: [], afternoon: [], evening: [] });
      res.json({ success: true, message: "Database reset completed successfully." });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // 2. GOALS API
  app.get("/api/goals", (req, res) => {
    try {
      res.json(getGoals());
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/goals", (req, res) => {
    try {
      const { title, deadline, milestones } = req.body;
      if (!title) {
        return res.status(400).json({ error: "Goal title is required." });
      }

      const goals = getGoals();
      const newGoal: Goal = {
        id: 'goal-' + Date.now(),
        title,
        progress: 0,
        status: "In Progress",
        deadline: deadline || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        milestones: (milestones || []).map((mTitle: string, idx: number) => ({
          id: `m-${Date.now()}-${idx}`,
          title: mTitle,
          completed: false
        }))
      };

      goals.push(newGoal);
      saveGoals(goals);
      res.status(201).json(newGoal);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.put("/api/goals/:id", (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const goals = getGoals();
      const index = goals.findIndex(g => g.id === id);

      if (index === -1) {
        return res.status(404).json({ error: "Goal not found." });
      }

      goals[index] = { ...goals[index], ...updates };
      saveGoals(goals);
      res.json(goals[index]);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete("/api/goals/:id", (req, res) => {
    try {
      const { id } = req.params;
      const goals = getGoals();
      const filtered = goals.filter(g => g.id !== id);

      if (goals.length === filtered.length) {
        return res.status(404).json({ error: "Goal not found." });
      }

      saveGoals(filtered);
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // 3. HABITS API
  app.get("/api/habits", (req, res) => {
    try {
      res.json(getHabits());
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/habits", (req, res) => {
    try {
      const { title, frequency } = req.body;
      if (!title) {
        return res.status(400).json({ error: "Habit title is required." });
      }

      const habits = getHabits();
      const newHabit: Habit = {
        id: 'habit-' + Date.now(),
        title,
        frequency: frequency || "Daily",
        streak: 0,
        lastCompleted: null
      };

      habits.push(newHabit);
      saveHabits(habits);
      res.status(201).json(newHabit);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/habits/:id/toggle", (req, res) => {
    try {
      const { id } = req.params;
      const habits = getHabits();
      const index = habits.findIndex(h => h.id === id);

      if (index === -1) {
        return res.status(404).json({ error: "Habit not found." });
      }

      const habit = habits[index];
      const todayStr = new Date().toISOString().split('T')[0];

      if (habit.lastCompleted === todayStr) {
        // Toggle off (undo completed today)
        habit.lastCompleted = null;
        habit.streak = Math.max(0, habit.streak - 1);
      } else {
        // Mark as completed
        habit.lastCompleted = todayStr;
        habit.streak += 1;
      }

      habits[index] = habit;
      saveHabits(habits);
      res.json(habit);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete("/api/habits/:id", (req, res) => {
    try {
      const { id } = req.params;
      const habits = getHabits();
      const filtered = habits.filter(h => h.id !== id);

      if (habits.length === filtered.length) {
        return res.status(404).json({ error: "Habit not found." });
      }

      saveHabits(filtered);
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // 4. AI PRIORITIZATION RECOMMENDATION
  app.get("/api/ai/prioritize", async (req, res) => {
    try {
      const tasks = getTasks();
      const recommendation = await generatePrioritization(tasks);
      res.json({ recommendation });
    } catch (e: any) {
      // Fallback prioritization copy
      const pendingTasks = getTasks().filter(t => t.status === 'Pending');
      if (pendingTasks.length === 0) {
        return res.json({ recommendation: "You have no active pending tasks! Create a task to see prioritization." });
      }
      // Simple heuristic based order
      const sorted = [...pendingTasks].sort((a, b) => b.riskPercentage - a.riskPercentage);
      let list = sorted.slice(0, 3).map((t, idx) => `**${idx + 1}. ${t.title}** (Urgency: ${t.urgencyScore}/100, Risk: ${t.riskPercentage}%)\n- Category: ${t.category}. Plan allocation: ${t.estimatedHours} hours.`).join('\n\n');
      res.json({
        recommendation: `### Fallback Prioritization (Heuristics Engine)\n\nHere is your computed high-risk order:\n\n${list}\n\n*Note: Setup GEMINI_API_KEY to unlock advanced deep-reasoning recommendations.*`
      });
    }
  });

  app.post("/api/ai/prioritization", async (req, res) => {
    try {
      const { tasks } = req.body;
      const allTasks = tasks || getTasks();
      
      const force = req.query.force === 'true';
      if (!force) {
        return res.json(computeBackendPrioritization(allTasks));
      }
      
      const structuredResult = await getStructuredPrioritization(allTasks);
      res.json(structuredResult);
    } catch (e: any) {
      const allTasks = req.body?.tasks || getTasks();
      res.json(computeBackendPrioritization(allTasks));
    }
  });


  // 5. AI DAILY SCHEDULER
  app.get("/api/ai/schedule", (req, res) => {
    try {
      res.json(getSchedule());
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/ai/schedule/generate", async (req, res) => {
    try {
      const tasks = getTasks();
      const habits = getHabits();
      const newSchedule = await generateDailySchedule(tasks, habits);
      saveSchedule(newSchedule);
      res.json(newSchedule);
    } catch (e: any) {
      console.warn("AI Schedule Generation failed, fallback schedule used:", e.message);
      // Fallback Schedule
      const tasks = getTasks().filter(t => t.status === "Pending");
      const morningTask = tasks[0] ? `Focus Session: ${tasks[0].title}` : "Strategic workflow planning";
      const afternoonTask = tasks[1] ? `Focus Session: ${tasks[1].title}` : "Administrative email follow-ups";

      const fallbackSchedule = {
        morning: [
          { time: '09:00 - 11:30', activity: morningTask, taskId: tasks[0]?.id }
        ],
        afternoon: [
          { time: '13:00 - 15:00', activity: afternoonTask, taskId: tasks[1]?.id },
          { time: '15:30 - 16:30', activity: 'Incorporate active habit sprint' }
        ],
        evening: [
          { time: '18:00 - 19:30', activity: 'Weekly review and workspace organization' }
        ],
        notes: "Fallback: AI Schedule generation is running in heuristic mode because Gemini API credentials are pending.",
        generatedAt: new Date().toISOString()
      };
      saveSchedule(fallbackSchedule);
      res.json(fallbackSchedule);
    }
  });

  // 6. AI PRODUCTIVITY CHAT ASSISTANT
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { history, userPrompt } = req.body;
      if (!userPrompt) {
        return res.status(400).json({ error: "userPrompt is required." });
      }

      const tasks = getTasks();
      const goals = getGoals();
      const habits = getHabits();
      const schedule = getSchedule();

      const aiResponse = await chatWithAssistant(
        history || [],
        userPrompt,
        tasks,
        goals,
        habits,
        schedule
      );

      res.json({ response: aiResponse });
    } catch (e: any) {
      res.json({
        response: `### AI Assistant Heuristics Mode\n\nI can see your workspace is live, but I couldn't reach the Gemini API (reason: ${e.message}). Here are your current active numbers:\n- **Active Pending Tasks**: ${getTasks().filter(t => t.status === "Pending").length}\n- **Active Habits**: ${getHabits().length}\n- **Current Goals**: ${getGoals().length}\n\nLet me know how I can manually assist you or guide your planning!`
      });
    }
  });

  // 7. VOICE INPUT PARSE
  app.post("/api/ai/voice-parse", async (req, res) => {
    try {
      const { transcription } = req.body;
      if (!transcription) {
        return res.status(400).json({ error: "Transcription is required." });
      }
      const parsedTask = await parseVoiceInputToTask(transcription);
      res.json(parsedTask);
    } catch (e: any) {
      // Return a basic fallback parse object based on split heuristics
      const textVal = req.body?.transcription || "Voice Task";
      res.json({
        title: textVal.substring(0, 40) + "...",
        description: textVal,
        category: "Personal",
        deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().substring(0, 16),
        estimatedHours: 2,
        importance: "Medium"
      });
    }
  });

  // 8. SMART CONTEXT-AWARE REMINDERS
  app.get("/api/ai/reminders", (req, res) => {
    try {
      const tasks = getTasks().filter(t => t.status === "Pending");
      const reminders: { id: string; type: 'critical' | 'warning' | 'info'; text: string; taskId?: string }[] = [];

      tasks.forEach(task => {
        const deadlineDate = new Date(task.deadline);
        const hoursLeft = (deadlineDate.getTime() - Date.now()) / (1000 * 60 * 60);

        if (hoursLeft <= 0) {
          reminders.push({
            id: `rem-${task.id}-overdue`,
            type: 'critical',
            text: `"${task.title}" is OVERDUE by ${Math.abs(Math.round(hoursLeft))} hours. Start it immediately.`,
            taskId: task.id
          });
        } else if (hoursLeft < task.estimatedHours) {
          reminders.push({
            id: `rem-${task.id}-buffer`,
            type: 'critical',
            text: `Buffer Warning: You estimated ${task.estimatedHours}h for "${task.title}", but only ${Math.round(hoursLeft)}h remain before the deadline. Start now!`,
            taskId: task.id
          });
        } else if (hoursLeft < 24) {
          reminders.push({
            id: `rem-${task.id}-soon`,
            type: 'warning',
            text: `"${task.title}" is due in less than 24 hours (${Math.round(hoursLeft)}h remaining).`,
            taskId: task.id
          });
        } else if (task.riskPercentage > 70) {
          reminders.push({
            id: `rem-${task.id}-highrisk`,
            type: 'warning',
            text: `High Deadline Risk (${task.riskPercentage}%): "${task.title}" requires focus soon.`,
            taskId: task.id
          });
        }
      });

      // General check-in info
      if (reminders.length === 0) {
        reminders.push({
          id: 'rem-all-clear',
          type: 'info',
          text: "All clear! You are fully on track. No tasks have critical buffer conflicts."
        });
      }

      res.json(reminders);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // 9. PROFESSIONAL ANALYTICS METRICS
  app.get("/api/stats", (req, res) => {
    try {
      const tasks = getTasks();
      const totalTasks = tasks.length;
      const completedTasks = tasks.filter(t => t.status === "Completed").length;
      const pendingTasks = totalTasks - completedTasks;

      // Critical deadlines: Pending tasks with risk percentage > 60%
      const criticalDeadlines = tasks.filter(t => t.status === "Pending" && t.riskPercentage >= 60).length;

      // Productivity score calculation:
      // Starting from 70, +5 for completed, -5 for critical deadlines, max 100, min 10
      let productivityScore = 70;
      if (totalTasks > 0) {
        const completionRate = completedTasks / totalTasks;
        productivityScore = Math.round(completionRate * 100);
        // Adjust for overdue/critical risks
        productivityScore -= criticalDeadlines * 8;
        productivityScore = Math.max(15, Math.min(100, productivityScore));
      }

      // Mock static/calculated weekly performance
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const weeklyPerformance = days.map((day, idx) => {
        // Distribute some tasks completion metrics based on real database completed tasks
        const factor = idx === 5 || idx === 6 ? 1 : 2;
        const comp = Math.max(0, Math.min(completedTasks, Math.round(completedTasks * (factor / 10))));
        return {
          day,
          completed: comp,
          pending: Math.max(0, pendingTasks - comp)
        };
      });

      res.json({
        totalTasks,
        completedTasks,
        pendingTasks,
        criticalDeadlines,
        productivityScore,
        weeklyPerformance
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // VITE DEV SERVER OR STATIC FILE ROUTER
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Deadline Guardian full-stack server running on http://localhost:${PORT}`);
  });
}

function computeBackendPrioritization(allTasks: Task[]) {
  const active = allTasks.filter(t => t.status === 'Pending');
  const result = { doFirst: [] as any[], doNext: [] as any[], canWait: [] as any[] };

  active.forEach(task => {
    const hoursLeft = Math.max(1, (new Date(task.deadline).getTime() - Date.now()) / (1000 * 60 * 60));
    const est = task.estimatedHours || 1;
    const progressFactor = task.subtasks && task.subtasks.length > 0 
      ? task.subtasks.filter(s => s.completed).length / task.subtasks.length 
      : 0;

    const urgencyBase = Math.max(0, Math.min(100, Math.round(100 - hoursLeft)));
    const importanceWeight = task.importance === 'High' ? 30 : task.importance === 'Medium' ? 15 : 0;
    const hoursRiskWeight = Math.min(25, Math.round((est / hoursLeft) * 15));
    const progressModifier = Math.round((1 - progressFactor) * 15);

    const rawScore = urgencyBase + importanceWeight + hoursRiskWeight + progressModifier;
    const score = Math.max(10, Math.min(100, Math.round(rawScore)));

    let reason = `Estimated ${est}h work. `;
    if (hoursLeft < 12) {
      reason += `Extremely high risk: less than 12 hours remaining before deadline!`;
    } else if (hoursLeft < 36) {
      reason += `Tight deadline approaching in ${Math.round(hoursLeft)} hours. Need preparation time.`;
    } else {
      reason += `Moderate safety buffer of ${Math.round(hoursLeft / 24)} days available.`;
    }

    let aiSuggestion = `Execute now to prevent critical overload.`;
    if (task.importance === 'High') {
      aiSuggestion = `High-importance objective. Start with the first subtask to secure baseline completion.`;
    } else if (progressFactor > 0) {
      aiSuggestion = `Already ${Math.round(progressFactor * 100)}% complete. Fast block of 1-2 hours will close this outstanding task.`;
    }

    const analyzedTask = {
      taskId: task.id,
      priorityScore: score,
      reason,
      aiSuggestion
    };

    if (score >= 75 || hoursLeft <= 24) {
      result.doFirst.push(analyzedTask);
    } else if (score >= 45) {
      result.doNext.push(analyzedTask);
    } else {
      result.canWait.push(analyzedTask);
    }
  });

  result.doFirst.sort((a, b) => b.priorityScore - a.priorityScore);
  result.doNext.sort((a, b) => b.priorityScore - a.priorityScore);
  result.canWait.sort((a, b) => b.priorityScore - a.priorityScore);

  return result;
}

startServer();

