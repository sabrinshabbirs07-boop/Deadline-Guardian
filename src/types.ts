export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  deadline: string; // ISO String (YYYY-MM-DDTHH:MM)
  estimatedHours: number;
  importance: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'Completed';
  createdDate: string; // ISO String
  aiPriority: 'Low' | 'Medium' | 'High';
  urgencyScore: number; // 0 to 100
  riskPercentage: number; // 0 to 100
  riskExplanation: string;
  subtasks: Subtask[];
  aiRecommendations: string[];
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  progress: number; // 0 to 100
  status: 'In Progress' | 'Completed';
  milestones: Milestone[];
  deadline: string;
}

export interface Habit {
  id: string;
  title: string;
  frequency: 'Daily' | 'Weekly';
  streak: number;
  lastCompleted: string | null; // Date string or null
}

export interface ScheduleItem {
  time: string;
  activity: string;
  taskId?: string;
}

export interface DailySchedule {
  morning: ScheduleItem[];
  afternoon: ScheduleItem[];
  evening: ScheduleItem[];
  notes?: string;
  generatedAt?: string;
}

export interface DayPerformance {
  day: string;
  completed: number;
  pending: number;
}

export interface ProductivityStats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  criticalDeadlines: number;
  productivityScore: number;
  weeklyPerformance: DayPerformance[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
