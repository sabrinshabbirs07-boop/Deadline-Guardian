import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import MyTasks from './components/MyTasks';
import AIPlanner from './components/AIPlanner';
import Goals from './components/Goals';
import Analytics from './components/Analytics';
import AIAssistant from './components/AIAssistant';
import AIPrioritization from './components/AIPrioritization';
import RiskPrediction from './components/RiskPrediction';
import Settings from './components/Settings';

import { Task, Goal, Habit, DailySchedule, ProductivityStats, ChatMessage } from './types';
import { ShieldAlert, RefreshCw, Clock } from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return (localStorage.getItem('theme') as 'light' | 'dark') || 'dark';
    } catch {
      return 'dark';
    }
  });

  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [liveTime, setLiveTime] = useState<string>('');

  // Apply dark mode class to root element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Ticking live clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setLiveTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);
  
  // App-wide synced databases
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [schedule, setSchedule] = useState<DailySchedule>({ morning: [], afternoon: [], evening: [] });
  const [stats, setStats] = useState<ProductivityStats>({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    criticalDeadlines: 0,
    productivityScore: 70,
    weeklyPerformance: []
  });

  // State trigger for task jumps (e.g. focusing on a warning)
  const [selectedTaskJump, setSelectedTaskJump] = useState<Task | null>(null);

  // Chat message feed local store
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    try {
      const stored = localStorage.getItem('saver_chat_history');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Keep chat history stored locally
  useEffect(() => {
    localStorage.setItem('saver_chat_history', JSON.stringify(chatHistory));
  }, [chatHistory]);

  // Synchronizers
  const syncTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      setTasks(data);
    } catch (e) {
      console.error("Sync Tasks Error", e);
    }
  };

  const syncGoals = async () => {
    try {
      const res = await fetch('/api/goals');
      const data = await res.json();
      setGoals(data);
    } catch (e) {
      console.error("Sync Goals Error", e);
    }
  };

  const syncHabits = async () => {
    try {
      const res = await fetch('/api/habits');
      const data = await res.json();
      setHabits(data);
    } catch (e) {
      console.error("Sync Habits Error", e);
    }
  };

  const syncSchedule = async () => {
    try {
      const res = await fetch('/api/ai/schedule');
      const data = await res.json();
      setSchedule(data);
    } catch (e) {
      console.error("Sync Schedule Error", e);
    }
  };

  const syncStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      setStats(data);
    } catch (e) {
      console.error("Sync Stats Error", e);
    }
  };

  const syncAll = async () => {
    await Promise.all([
      syncTasks(),
      syncGoals(),
      syncHabits(),
      syncSchedule(),
      syncStats()
    ]);
  };

  // Run synchronization on mount
  useEffect(() => {
    syncAll();
  }, []);

  // Recalculate stats when tasks, goals, habits are edited
  useEffect(() => {
    syncStats();
  }, [tasks, goals, habits]);

  // Task Actions
  const handleAddTask = async (taskPayload: any) => {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskPayload)
    });
    const newTask = await res.json();
    await syncTasks();
    return newTask;
  };

  const handleUpdateTask = async (id: string, updates: Partial<Task>) => {
    const res = await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    const updated = await res.json();
    await syncTasks();
    return updated;
  };

  const handleDeleteTask = async (id: string) => {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    await syncTasks();
  };

  // Goal Actions
  const handleAddGoal = async (title: string, deadline: string, milestones: string[]) => {
    const res = await fetch('/api/goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, deadline, milestones })
    });
    const newGoal = await res.json();
    await syncGoals();
    return newGoal;
  };

  const handleUpdateGoal = async (id: string, updates: Partial<Goal>) => {
    const res = await fetch(`/api/goals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    const updated = await res.json();
    await syncGoals();
    return updated;
  };

  const handleDeleteGoal = async (id: string) => {
    await fetch(`/api/goals/${id}`, { method: 'DELETE' });
    await syncGoals();
  };

  // Habit Actions
  const handleAddHabit = async (title: string, frequency: 'Daily' | 'Weekly') => {
    const res = await fetch('/api/habits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, frequency })
    });
    const newHabit = await res.json();
    await syncHabits();
    return newHabit;
  };

  const handleToggleHabit = async (id: string) => {
    const res = await fetch(`/api/habits/${id}/toggle`, { method: 'POST' });
    const toggled = await res.json();
    await syncHabits();
    return toggled;
  };

  const handleDeleteHabit = async (id: string) => {
    await fetch(`/api/habits/${id}`, { method: 'DELETE' });
    await syncHabits();
  };

  // Schedule Regenerator
  const handleRegenerateSchedule = async () => {
    const res = await fetch('/api/ai/schedule/generate', { method: 'POST' });
    const newSchedule = await res.json();
    await syncSchedule();
    return newSchedule;
  };

  // Assistant Messaging
  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: 'msg-u-' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    };

    setChatHistory(prev => [...prev, userMsg]);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: chatHistory.map(h => ({ sender: h.sender, text: h.text })),
          userPrompt: text
        })
      });
      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: 'msg-a-' + Date.now(),
        sender: 'assistant',
        text: data.response,
        timestamp: new Date().toISOString()
      };

      setChatHistory(prev => [...prev, assistantMsg]);
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearHistory = () => {
    setChatHistory([]);
    localStorage.removeItem('saver_chat_history');
  };

  const handleClearTasks = async () => {
    try {
      await fetch('/api/tasks', { method: 'DELETE' });
      await syncTasks();
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearAllData = async () => {
    try {
      await fetch('/api/reset', { method: 'POST' });
      await syncAll();
    } catch (e) {
      console.error(e);
    }
  };

  // Handle high-risk clicks that redirect immediately to expanded task checklists
  const handleViewTaskFromWarning = (task: Task) => {
    setSelectedTaskJump(task);
    setCurrentTab('tasks');
  };

  // Streak calculation
  const totalStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);

  return (
    <div className="flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen transition-colors duration-300">
      {/* Sidebar navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        pendingCount={tasks.filter(t => t.status === 'Pending').length}
        criticalCount={stats.criticalDeadlines}
        streak={totalStreak}
        theme={theme}
        setTheme={setTheme}
      />

      {/* Main Panel Frame */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
        {/* Top bar header */}
        <header className="h-16 px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shrink-0 select-none shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors duration-300">
          <div className="flex items-center space-x-2.5">
            <span className="text-[10px] font-extrabold font-mono tracking-wider text-slate-400 dark:text-slate-500 uppercase">
              Current Panel
            </span>
            <span className="text-slate-300 dark:text-slate-750 font-light">/</span>
            <span className="text-xs font-black font-mono text-slate-900 dark:text-slate-100 uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md">
              {currentTab}
            </span>
          </div>

          <div className="flex items-center space-x-6">
            {/* Real-time Ticking Clock */}
            <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-100 font-mono text-xs font-semibold bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 px-3.5 py-1.5 rounded-full shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mr-0.5">Live time:</span>
              <span className="text-slate-800 dark:text-slate-200 tabular-nums">{liveTime || 'Initializing...'}</span>
            </div>

            {/* Sync trigger */}
            <button 
              onClick={syncAll}
              title="Synchronize database states"
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-all border border-slate-200 dark:border-slate-850 hover:border-slate-300 dark:hover:border-slate-700 active:scale-95 shadow-xs cursor-pointer flex items-center justify-center"
            >
              <RefreshCw size={14} className="hover:rotate-180 transition-transform duration-500" />
            </button>
            
            <div className="flex items-center space-x-1.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 font-mono uppercase tracking-wider">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div>
              <span>Heuristic Engine Active</span>
            </div>
          </div>
        </header>

        {/* Dynamic page content layout container */}
        <div className="flex-1 overflow-y-auto p-8 max-w-7xl w-full mx-auto">
          {currentTab === 'dashboard' && (
            <Dashboard 
              tasks={tasks} 
              stats={stats} 
              onAddTaskClick={() => setCurrentTab('tasks')}
              onViewTask={handleViewTaskFromWarning}
            />
          )}

          {currentTab === 'tasks' && (
            <MyTasks 
              tasks={tasks}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              selectedTaskFromMain={selectedTaskJump}
              onCloseSelectedTask={() => setSelectedTaskJump(null)}
            />
          )}

          {currentTab === 'prioritization' && (
            <AIPrioritization 
              tasks={tasks}
              onUpdateTask={handleUpdateTask}
            />
          )}

          {currentTab === 'risk' && (
            <RiskPrediction 
              tasks={tasks}
              onUpdateTask={handleUpdateTask}
            />
          )}

          {currentTab === 'planner' && (
            <AIPlanner 
              schedule={schedule}
              tasks={tasks}
              onRegenerateSchedule={handleRegenerateSchedule}
            />
          )}

          {currentTab === 'goals' && (
            <Goals 
              goals={goals}
              habits={habits}
              onAddGoal={handleAddGoal}
              onUpdateGoal={handleUpdateGoal}
              onDeleteGoal={handleDeleteGoal}
              onAddHabit={handleAddHabit}
              onToggleHabit={handleToggleHabit}
              onDeleteHabit={handleDeleteHabit}
            />
          )}

          {currentTab === 'analytics' && (
            <Analytics 
              stats={stats} 
              tasks={tasks}
            />
          )}

          {currentTab === 'assistant' && (
            <AIAssistant 
              chatHistory={chatHistory}
              onSendMessage={handleSendMessage}
              onClearHistory={handleClearHistory}
            />
          )}

          {currentTab === 'settings' && (
            <Settings 
              theme={theme}
              setTheme={setTheme}
              onClearTasks={handleClearTasks}
              onClearAllData={handleClearAllData}
            />
          )}
        </div>
      </main>
    </div>
  );
}
