import { GoogleGenAI, Type } from "@google/genai";
import { Task, Goal, Habit, DailySchedule } from "../src/types";

// Initialize Gemini client lazily
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      // In development / sandbox, fallback gracefully or throw descriptive error.
      // We'll throw an error so the backend routes capture it and notify the user.
      throw new Error("GEMINI_API_KEY is not configured in the environment. Please add it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

/**
 * Automatically analyze a single task to generate risk predictions, urgency score,
 * priority classification, and a subtask breakdown.
 */
export async function analyzeTaskWithAI(
  title: string,
  description: string,
  category: string,
  deadline: string,
  estimatedHours: number,
  importance: string
) {
  const client = getAiClient();
  const now = new Date();
  
  const systemInstruction = `
    You are an expert Productivity AI analyst. Your role is to evaluate a user task and calculate critical metrics to help them avoid missing deadlines.
    Current date and time: ${now.toString()}.
    Evaluate:
    1. aiPriority: 'High' | 'Medium' | 'Low' based on deadline proximity, complexity, and importance.
    2. urgencyScore: Number (0-100) representing how urgent it is.
    3. riskPercentage: Number (0-100) expressing the chance they will fail or miss the deadline if they do not start immediately.
    4. riskExplanation: A concise, human-oriented sentence detailing why they are at risk (e.g. "Only 4 hours remain and estimated work is 6 hours.").
    5. subtasks: Break the task down into 2 to 4 actionable, logical smaller steps.
    6. aiRecommendations: List 2 practical recommendations for completing this task.
  `;

  const userPrompt = `
    Task Title: ${title}
    Description: ${description || 'No description provided'}
    Category: ${category}
    Deadline Date & Time: ${deadline}
    Estimated Completion Hours: ${estimatedHours}
    User Importance Selection: ${importance}
  `;

  const response = await client.models.generateContent({
    model: "gemini-3.5-flash",
    contents: userPrompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          aiPriority: {
            type: Type.STRING,
            description: "Must be 'High', 'Medium', or 'Low'"
          },
          urgencyScore: {
            type: Type.INTEGER,
            description: "Score from 0 to 100"
          },
          riskPercentage: {
            type: Type.INTEGER,
            description: "Percentage from 0 to 100"
          },
          riskExplanation: {
            type: Type.STRING,
            description: "Concise reason for risk assessment"
          },
          subtasks: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "2 to 4 task breakdown steps"
          },
          aiRecommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Actionable productivity suggestions"
          }
        },
        required: ["aiPriority", "urgencyScore", "riskPercentage", "riskExplanation", "subtasks", "aiRecommendations"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response text received from Gemini API");
  }

  return JSON.parse(text.trim());
}

/**
 * Generate smart prioritized recommendations of what to focus on first based on all tasks.
 */
export async function generatePrioritization(tasks: Task[]) {
  const client = getAiClient();
  const pendingTasks = tasks.filter(t => t.status === 'Pending');

  if (pendingTasks.length === 0) {
    return "You have no active pending tasks! Add some tasks first to receive custom AI prioritization recommendations.";
  }

  const tasksData = pendingTasks.map(t => ({
    id: t.id,
    title: t.title,
    category: t.category,
    deadline: t.deadline,
    estimatedHours: t.estimatedHours,
    importance: t.importance,
    urgencyScore: t.urgencyScore,
    riskPercentage: t.riskPercentage
  }));

  const systemInstruction = `
    You are an elite productivity strategist. Analyze the list of active tasks. Your job is to output a definitive recommendation of exactly which task(s) the user should work on first and why.
    Focus on risk reduction: prioritize tasks with high risk percentages, proximity to deadlines, and high complexity.
    Explain the strategy in 2-3 concise, high-impact paragraphs of markdown with bold emphasizes.
  `;

  const response = await client.models.generateContent({
    model: "gemini-3.5-flash",
    contents: `Active Tasks: ${JSON.stringify(tasksData, null, 2)}`,
    config: { systemInstruction }
  });

  return response.text || "Unable to generate prioritization recommendation.";
}

/**
 * Generate an optimal Daily Schedule (Morning, Afternoon, Evening plans)
 */
export async function generateDailySchedule(tasks: Task[], habits: Habit[]) {
  const client = getAiClient();
  const pendingTasks = tasks.filter(t => t.status === 'Pending');

  const tasksData = pendingTasks.map(t => ({
    id: t.id,
    title: t.title,
    deadline: t.deadline,
    estimatedHours: t.estimatedHours,
    urgencyScore: t.urgencyScore,
    riskPercentage: t.riskPercentage
  }));

  const habitsData = habits.map(h => ({
    title: h.title,
    frequency: h.frequency,
    streak: h.streak
  }));

  const systemInstruction = `
    You are a professional scheduler AI. Your task is to generate a highly efficient daily schedule for the user, split into:
    1. morning: list of schedule items
    2. afternoon: list of schedule items
    3. evening: list of schedule items
    4. notes: general strategic instructions for today.

    Incorporate focus blocks for pending high-risk tasks, as well as habits they should maintain. Keep times realistic.
    Assign a 'taskId' to schedule items if they specifically correspond to one of the tasks provided.
    Times should look like: '09:00 - 11:30'. Keep activities actionable and explicit.
  `;

  const userPrompt = `
    Pending Tasks: ${JSON.stringify(tasksData, null, 2)}
    Active Habits: ${JSON.stringify(habitsData, null, 2)}
    Current time is: ${new Date().toString()}
  `;

  const response = await client.models.generateContent({
    model: "gemini-3.5-flash",
    contents: userPrompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          morning: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                activity: { type: Type.STRING },
                taskId: { type: Type.STRING, description: "Optional ID of matching task" }
              },
              required: ["time", "activity"]
            }
          },
          afternoon: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                activity: { type: Type.STRING },
                taskId: { type: Type.STRING }
              },
              required: ["time", "activity"]
            }
          },
          evening: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                activity: { type: Type.STRING },
                taskId: { type: Type.STRING }
              },
              required: ["time", "activity"]
            }
          },
          notes: {
            type: Type.STRING,
            description: "High level advice for the day"
          }
        },
        required: ["morning", "afternoon", "evening", "notes"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No schedule text received from Gemini API");
  }

  const result = JSON.parse(text.trim());
  return {
    ...result,
    generatedAt: new Date().toISOString()
  };
}

/**
 * Context-aware productivity assistant chat logic.
 */
export async function chatWithAssistant(
  history: { sender: 'user' | 'assistant'; text: string }[],
  userPrompt: string,
  tasks: Task[],
  goals: Goal[],
  habits: Habit[],
  schedule: DailySchedule
) {
  const client = getAiClient();

  const activeTasks = tasks.filter(t => t.status === 'Pending').map(t => ({
    title: t.title,
    deadline: t.deadline,
    risk: `${t.riskPercentage}% (${t.aiPriority} Priority)`,
    hours: t.estimatedHours
  }));

  const activeGoals = goals.map(g => ({
    title: g.title,
    progress: `${g.progress}%`,
    status: g.status
  }));

  const activeHabits = habits.map(h => ({
    title: h.title,
    streak: h.streak
  }));

  const systemInstruction = `
    You are "Deadline Guardian Assistant" — an expert, direct, empathetic, and hyper-actionable productivity advisor.
    Your absolute focus is helping the user complete their commitments and bypass stress.
    
    You have absolute access to the user's workspace database. Leverage this real-time data heavily to provide tailored, context-aware advice:
    - Current Active Tasks: ${JSON.stringify(activeTasks)}
    - Active Goals: ${JSON.stringify(activeGoals)}
    - Daily Habits: ${JSON.stringify(activeHabits)}
    - Today's Schedule: ${JSON.stringify(schedule)}
    
    If the user asks "What should I work on now?", "Create my plan for today", or "How can I complete everything before tomorrow?", analyze the above statistics and provide an explicit, highly detailed step-by-step game plan immediately.
    
    Keep answers encouraging but highly realistic and urgent. Use markdown styling, bullet points, and highlight task names. Never invent mock tasks or pretend you do not know their schedule.
  `;

  // Format chat history
  const contents = history.map(h => ({
    role: h.sender === 'user' ? 'user' as const : 'model' as const,
    parts: [{ text: h.text }]
  }));

  // Append current prompt
  contents.push({
    role: 'user' as const,
    parts: [{ text: userPrompt }]
  });

  const response = await client.models.generateContent({
    model: "gemini-3.5-flash",
    contents: contents as any, // Matches the expected format
    config: { systemInstruction }
  });

  return response.text || "I apologize, but I could not formulate a response at this moment. Please try again.";
}

/**
 * Voice task parser. Translates spoken task descriptions (transcribed text) into a structured task definition.
 */
export async function parseVoiceInputToTask(voiceTranscription: string) {
  const client = getAiClient();
  const now = new Date();

  const systemInstruction = `
    The user spoken a task. Parse the transcription and extract structured details:
    - title: Clear, concise action-oriented title.
    - description: Any elaborating details.
    - category: 'Work', 'Study', 'Personal', or 'Health' (default to 'Personal' if unsure).
    - deadline: Estimate a logical ISO date-time string (YYYY-MM-DDTHH:MM) based on what they said and the current time of ${now.toString()}. (e.g. if they say 'tomorrow morning', generate tomorrow at 09:00).
    - estimatedHours: A number representing estimated hours (default to 1 if not stated).
    - importance: 'High', 'Medium', or 'Low' (default to 'Medium' if not obvious).
  `;

  const response = await client.models.generateContent({
    model: "gemini-3.5-flash",
    contents: `Spoken input: "${voiceTranscription}"`,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          category: { type: Type.STRING, description: "Must be Study, Work, Personal, or Health" },
          deadline: { type: Type.STRING, description: "ISO format YYYY-MM-DDTHH:MM" },
          estimatedHours: { type: Type.NUMBER },
          importance: { type: Type.STRING, description: "High, Medium, or Low" }
        },
        required: ["title", "description", "category", "deadline", "estimatedHours", "importance"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("Could not parse spoken input using AI");
  }

  return JSON.parse(text.trim());
}

/**
 * Decompose a task into 4 to 6 smaller actionable subtask checkpoints using Gemini 3.5.
 */
export async function decomposeTaskWithAI(title: string, description: string): Promise<{ subtasks: string[] }> {
  try {
    const client = getAiClient();
    const systemInstruction = `
      You are an elite productivity analysis engine. Your job is to break down a larger goal/task into 4 to 6 smaller, highly concrete, actionable steps or checkpoints.
      Keep each step short, clear, starting with an action verb, and logically ordered.
      Return exactly in JSON format with a "subtasks" string array.
    `;
    
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Task: "${title}"\nDescription: "${description || 'None'}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subtasks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 4 to 6 logical milestone actions"
            }
          },
          required: ["subtasks"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      return { subtasks: ["Create task checklist", "Define initial requirements", "Execute primary action steps", "Review final achievements"] };
    }
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Gemini decomposition failed, using fallback:", error);
    return {
      subtasks: [
        "Initialize draft design",
        "Develop core functional components",
        "Perform regression review and tests",
        "Mark goal objectives completed"
      ]
    };
  }
}

/**
 * Generate highly detailed structured prioritization lists (DO FIRST, DO NEXT, CAN WAIT) with AI
 */
export async function getStructuredPrioritization(tasks: Task[]) {
  try {
    const client = getAiClient();
    const pendingTasks = tasks.filter(t => t.status === 'Pending');

    if (pendingTasks.length === 0) {
      return { doFirst: [], doNext: [], canWait: [] };
    }

    const tasksData = pendingTasks.map(t => ({
      id: t.id,
      title: t.title,
      category: t.category,
      deadline: t.deadline,
      estimatedHours: t.estimatedHours,
      importance: t.importance,
      urgencyScore: t.urgencyScore,
      riskPercentage: t.riskPercentage
    }));

    const systemInstruction = `
      You are an expert productivity analyst. Review the active list of user tasks and partition them into three critical action tiers:
      1. doFirst: High priority, immediate deadlines, highest failure risks.
      2. doNext: Important tasks with manageable timelines.
      3. canWait: Deferrable or low urgency items.

      For each task, provide:
      - taskId: The original string ID of the task.
      - priorityScore: A custom calculated AI priority score from 0 to 100 based on deadline proximity, complexity, and importance.
      - reason: A concise sentence explaining why it is in this tier.
      - aiSuggestion: A clear actionable tip for the user on how to approach this task.
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Active Tasks: ${JSON.stringify(tasksData, null, 2)}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            doFirst: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  taskId: { type: Type.STRING },
                  priorityScore: { type: Type.INTEGER },
                  reason: { type: Type.STRING },
                  aiSuggestion: { type: Type.STRING }
                },
                required: ["taskId", "priorityScore", "reason", "aiSuggestion"]
              }
            },
            doNext: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  taskId: { type: Type.STRING },
                  priorityScore: { type: Type.INTEGER },
                  reason: { type: Type.STRING },
                  aiSuggestion: { type: Type.STRING }
                },
                required: ["taskId", "priorityScore", "reason", "aiSuggestion"]
              }
            },
            canWait: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  taskId: { type: Type.STRING },
                  priorityScore: { type: Type.INTEGER },
                  reason: { type: Type.STRING },
                  aiSuggestion: { type: Type.STRING }
                },
                required: ["taskId", "priorityScore", "reason", "aiSuggestion"]
              }
            }
          },
          required: ["doFirst", "doNext", "canWait"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from Gemini API");
    }

    return JSON.parse(text.trim());
  } catch (err: any) {
    console.warn("Structured AI Prioritization failed, defaulting to heuristic calculation:", err.message);
    throw err; // Let caller route fallback
  }
}

