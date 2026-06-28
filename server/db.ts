import fs from 'fs';
import path from 'path';
import { Task, Goal, Habit, DailySchedule } from '../src/types';

const DB_DIR = path.join(process.cwd(), 'database');
const TASKS_FILE = path.join(DB_DIR, 'tasks.json');
const GOALS_FILE = path.join(DB_DIR, 'goals.json');
const HABITS_FILE = path.join(DB_DIR, 'habits.json');
const SCHEDULE_FILE = path.join(DB_DIR, 'schedule.json');

// Ensure database directory and files exist
export function initDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  // Helper to init file with default data if empty
  const initFile = (filePath: string, defaultData: any) => {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), 'utf-8');
    }
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(14, 0, 0, 0);

  const inThreeDays = new Date();
  inThreeDays.setDate(inThreeDays.getDate() + 3);
  inThreeDays.setHours(17, 0, 0, 0);

  const defaultTasks: Task[] = [
    {
      id: 'task-1',
      title: 'Prepare Advanced Algorithms Cheat Sheet',
      description: 'Review Big-O complexites, graph algorithms (Dijkstra, A*), and dynamic programming concepts for tomorrow\'s technical assessment.',
      category: 'Study',
      deadline: tomorrow.toISOString().substring(0, 16),
      estimatedHours: 6,
      importance: 'High',
      status: 'Pending',
      createdDate: new Date().toISOString(),
      aiPriority: 'High',
      urgencyScore: 88,
      riskPercentage: 75,
      riskExplanation: 'Extremely narrow buffer time. High workload relative to the remaining hours before tomorrow\'s deadline.',
      subtasks: [
        { id: 'sub-1-1', title: 'Review Dynamic Programming patterns', completed: true },
        { id: 'sub-1-2', title: 'Summarize Graph Traversal algorithms', completed: false },
        { id: 'sub-1-3', title: 'Write down standard complexity Cheat Sheet', completed: false }
      ],
      aiRecommendations: [
        'Prioritize high-yield topics first (Graphs and DP represent 60% of the grades).',
        'Spend exactly 2 hours summarizing and transition directly into practice runs.'
      ]
    },
    {
      id: 'task-2',
      title: 'Complete SaaS Landing Page Copywriting',
      description: 'Draft landing page copy including value propositions, features list, testimonial placements, and CTA details.',
      category: 'Work',
      deadline: inThreeDays.toISOString().substring(0, 16),
      estimatedHours: 4,
      importance: 'Medium',
      status: 'Pending',
      createdDate: new Date().toISOString(),
      aiPriority: 'Medium',
      urgencyScore: 55,
      riskPercentage: 25,
      riskExplanation: 'Moderate deadline distance. Workload is manageable if started today.',
      subtasks: [
        { id: 'sub-2-1', title: 'Draft hero headlines and CTA lines', completed: false },
        { id: 'sub-2-2', title: 'Outline core product feature columns', completed: false },
        { id: 'sub-2-3', title: 'Write final pricing breakdown section', completed: false }
      ],
      aiRecommendations: [
        'Do a quick 30-minute brainstorm session today.',
        'Finalize copy sections incrementally over the next 2 days to avoid rush.'
      ]
    }
  ];

  const defaultGoals: Goal[] = [
    {
      id: 'goal-1',
      title: 'Master Technical Coding Interviews',
      progress: 33,
      status: 'In Progress',
      milestones: [
        { id: 'm-1-1', title: 'Solve 30 LeetCode Medium problems', completed: true },
        { id: 'm-1-2', title: 'Conduct two realistic peer-to-peer mock interviews', completed: false },
        { id: 'm-1-3', title: 'Review core System Design foundations', completed: false }
      ],
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    },
    {
      id: 'goal-2',
      title: 'Launch SaaS Startup MVP',
      progress: 0,
      status: 'In Progress',
      milestones: [
        { id: 'm-2-1', title: 'Design landing page mockup and database schema', completed: false },
        { id: 'm-2-2', title: 'Implement client-side core modules', completed: false },
        { id: 'm-2-3', title: 'Deploy prototype backend container to production', completed: false }
      ],
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }
  ];

  const defaultHabits: Habit[] = [
    {
      id: 'habit-1',
      title: '2-Hour Deep Work Block',
      frequency: 'Daily',
      streak: 5,
      lastCompleted: new Date().toISOString().split('T')[0]
    },
    {
      id: 'habit-2',
      title: 'Review Deadlines & Planner',
      frequency: 'Daily',
      streak: 12,
      lastCompleted: new Date().toISOString().split('T')[0]
    },
    {
      id: 'habit-3',
      title: '30-Minute Coding Workout',
      frequency: 'Daily',
      streak: 3,
      lastCompleted: null
    }
  ];

  const defaultSchedule: DailySchedule = {
    morning: [
      { time: '08:30 - 09:00', activity: 'Morning review and goal planning' },
      { time: '09:00 - 11:30', activity: 'Focus Session: Graph algorithms study', taskId: 'task-1' }
    ],
    afternoon: [
      { time: '13:00 - 15:00', activity: 'Focus Session: SaaS Hero Section writing', taskId: 'task-2' },
      { time: '15:30 - 17:00', activity: 'Review LeetCode problems & algorithms sheet', taskId: 'task-1' }
    ],
    evening: [
      { time: '18:30 - 19:30', activity: 'Workout or outdoor walk' },
      { time: '20:00 - 21:00', activity: 'Daily retrospective and habit log' }
    ],
    notes: 'Prioritize task-1 (cheat sheet) because tomorrow\'s deadline represents the highest risk score on your board.',
    generatedAt: new Date().toISOString()
  };

  initFile(TASKS_FILE, defaultTasks);
  initFile(GOALS_FILE, defaultGoals);
  initFile(HABITS_FILE, defaultHabits);
  initFile(SCHEDULE_FILE, defaultSchedule);
}

// Tasks Actions
export function getTasks(): Task[] {
  try {
    return JSON.parse(fs.readFileSync(TASKS_FILE, 'utf-8'));
  } catch (e) {
    return [];
  }
}

export function saveTasks(tasks: Task[]) {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
}

// Goals Actions
export function getGoals(): Goal[] {
  try {
    return JSON.parse(fs.readFileSync(GOALS_FILE, 'utf-8'));
  } catch (e) {
    return [];
  }
}

export function saveGoals(goals: Goal[]) {
  fs.writeFileSync(GOALS_FILE, JSON.stringify(goals, null, 2), 'utf-8');
}

// Habits Actions
export function getHabits(): Habit[] {
  try {
    return JSON.parse(fs.readFileSync(HABITS_FILE, 'utf-8'));
  } catch (e) {
    return [];
  }
}

export function saveHabits(habits: Habit[]) {
  fs.writeFileSync(HABITS_FILE, JSON.stringify(habits, null, 2), 'utf-8');
}

// Schedule Actions
export function getSchedule(): DailySchedule {
  try {
    return JSON.parse(fs.readFileSync(SCHEDULE_FILE, 'utf-8'));
  } catch (e) {
    return { morning: [], afternoon: [], evening: [] };
  }
}

export function saveSchedule(schedule: DailySchedule) {
  fs.writeFileSync(SCHEDULE_FILE, JSON.stringify(schedule, null, 2), 'utf-8');
}
