import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldAlert, 
  CheckCircle2, 
  Hourglass, 
  Sparkles, 
  ChevronRight, 
  ArrowUpRight, 
  Lightbulb, 
  BellRing,
  PlusCircle,
  TrendingUp,
  X,
  Calendar
} from 'lucide-react';
import { Task, ProductivityStats } from '../types';

interface DashboardProps {
  tasks: Task[];
  stats: ProductivityStats;
  onAddTaskClick: () => void;
  onViewTask: (task: Task) => void;
}

export default function Dashboard({ 
  tasks, 
  stats, 
  onAddTaskClick, 
  onViewTask 
}: DashboardProps) {
  const [aiPrioritization, setAiPrioritization] = useState<string>('');
  const [loadingAI, setLoadingAI] = useState<boolean>(false);
  const [reminders, setReminders] = useState<any[]>([]);

  // Fetch AI smart prioritization recommendations
  const fetchPrioritization = async (force: boolean = false) => {
    if (aiPrioritization && !force) return;
    setLoadingAI(true);
    try {
      const res = await fetch('/api/ai/prioritize');
      const data = await res.json();
      setAiPrioritization(data.recommendation);
    } catch (e) {
      console.error(e);
      setAiPrioritization('Failed to connect to the AI Smart Prioritization Engine.');
    } finally {
      setLoadingAI(false);
    }
  };

  // Fetch smart context-aware reminders
  const fetchReminders = async () => {
    try {
      const res = await fetch('/api/ai/reminders');
      const data = await res.json();
      setReminders(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchPrioritization();
    fetchReminders();
  }, [tasks]);

  const activeTasks = tasks.filter(t => t.status === 'Pending');
  const criticalTasks = activeTasks.filter(t => t.riskPercentage >= 65)
    .sort((a, b) => b.riskPercentage - a.riskPercentage);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Top Welcome & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">
            Control Center
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mt-1">
            Analyze. Prioritize. Prevent missed deadlines with Predictive Guardian Protection.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            id="quick-add-task-btn"
            onClick={onAddTaskClick}
            className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl uppercase tracking-wider shadow-sm transition-all cursor-pointer"
          >
            <PlusCircle size={15} />
            <span>Secure New Task</span>
          </button>
        </div>
      </div>

      {/* Analytics Hero Section - Geometric cards with rounded-3xl */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Productivity Score card */}
        <div className="md:col-span-2 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-white rounded-3xl p-7 flex flex-col justify-between relative overflow-hidden shadow-[0_12px_30px_rgba(15,23,42,0.15)] border border-slate-800">
          <div className="absolute right-0 top-0 opacity-10 pointer-events-none translate-x-4 translate-y-2 text-indigo-500">
            <TrendingUp size={200} />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold font-mono tracking-widest text-slate-400 uppercase">Productivity Balance Score</span>
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            </div>
            <div className="mt-5 flex items-baseline space-x-4">
              <h3 className="text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-indigo-300">
                {stats.productivityScore}%
              </h3>
              <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">
                <p className="text-rose-400 flex items-center space-x-1">
                  <span>-{(stats.criticalDeadlines * 8)} score impact</span>
                </p>
                <p>from active risks</p>
              </div>
            </div>
            <div className="mt-8">
              <div className="w-full bg-slate-800/80 h-2.5 rounded-full overflow-hidden p-[2px] border border-slate-700/50">
                <div 
                  className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-full rounded-full transition-all duration-700" 
                  style={{ width: `${stats.productivityScore}%` }}
                />
              </div>
              <p className="text-xs text-slate-300 font-sans mt-4 leading-relaxed font-medium">
                {stats.productivityScore > 75 
                  ? "Outstanding! Your buffer levels are optimal. Deadlines are extremely safe."
                  : stats.productivityScore > 45
                  ? "Alert: Moderate scheduling conflict detected. Resolve high-urgency items."
                  : "Critical: Multiple deadline buffer gaps found. Follow the AI Prioritizer plan immediately."}
              </p>
            </div>
          </div>
        </div>

        {/* Small Analytics Cards */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 flex flex-col justify-between shadow-xs hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold font-mono tracking-widest text-slate-400 dark:text-slate-500 uppercase">Risk Clusters</span>
            <div className="p-2.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-2xl border border-rose-100/50 dark:border-rose-900/50">
              <ShieldAlert size={18} />
            </div>
          </div>
          <div className="mt-6">
            <h4 className="text-5xl font-black tracking-tight text-rose-500 font-display">{stats.criticalDeadlines}</h4>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-extrabold tracking-wider uppercase mt-2">High Risk Deadlines</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 flex flex-col justify-between shadow-xs hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold font-mono tracking-widest text-slate-400 dark:text-slate-500 uppercase">Active Load</span>
            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl border border-indigo-100/50 dark:border-indigo-900/50">
              <Hourglass size={18} />
            </div>
          </div>
          <div className="mt-6">
            <h4 className="text-5xl font-black tracking-tight text-slate-800 dark:text-slate-100 font-display">{stats.pendingTasks}</h4>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-extrabold tracking-wider uppercase mt-2">Pending Checklists</p>
          </div>
        </div>
      </div>

      {/* Main Grid: AI prioritizer & Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns: AI Prioritization Recommendations */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm relative transition-colors duration-300">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800 flex-wrap gap-2">
              <div className="flex items-center space-x-2">
                <Sparkles size={18} className="text-indigo-500 animate-spin-slow" />
                <h3 className="font-bold text-slate-800 dark:text-slate-100 tracking-tight">
                  AI Prioritized Task Queue
                </h3>
              </div>
              <button
                id="regenerate-ai-prioritizer-btn"
                onClick={() => fetchPrioritization(true)}
                disabled={loadingAI}
                className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 px-4 py-1.5 rounded-full hover:bg-indigo-50 dark:hover:bg-indigo-950 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <span>{loadingAI ? 'Analyzing...' : 'Regenerate Priorities'}</span>
              </button>
            </div>

            <div className="mt-4">
              {loadingAI ? (
                <div className="py-12 flex flex-col items-center justify-center space-y-3">
                  <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-mono">Running deep task calculations...</p>
                </div>
              ) : (
                <div className="prose prose-slate max-w-none text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
                  {aiPrioritization ? (
                    <div className="space-y-2 whitespace-pre-line font-sans font-medium">
                      {aiPrioritization}
                    </div>
                  ) : (
                    <p className="text-slate-400 dark:text-slate-500 font-mono text-xs">No active analysis loaded.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Context-aware intelligent notifications block */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs transition-colors duration-300">
            <div className="flex items-center space-x-2.5 mb-5">
              <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg">
                <BellRing size={16} className="animate-bounce" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 tracking-tight text-sm uppercase">Smart Proactive Warnings</h3>
            </div>
            <div className="space-y-4">
              {reminders.map((rem) => (
                <div 
                  key={rem.id}
                  className={`flex items-start space-x-3.5 p-4 rounded-2xl border text-sm transition-all duration-300 shadow-[0_2px_8px_rgba(0,0,0,0.01)] ${
                    rem.type === 'critical'
                      ? 'bg-rose-50/60 dark:bg-rose-950/20 text-rose-950 dark:text-rose-200 border-rose-200/60 dark:border-rose-900/40'
                      : rem.type === 'warning'
                      ? 'bg-amber-50/60 dark:bg-amber-950/20 text-amber-950 dark:text-amber-200 border-amber-200/60 dark:border-amber-900/40'
                      : 'bg-slate-50/70 dark:bg-slate-800/40 text-slate-900 dark:text-slate-100 border-slate-200/60 dark:border-slate-850'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {rem.type === 'critical' ? (
                      <div className="p-1 bg-rose-100 dark:bg-rose-900/50 rounded-lg"><ShieldAlert size={15} className="text-rose-600 dark:text-rose-400" /></div>
                    ) : (
                      <div className="p-1 bg-amber-100 dark:bg-amber-900/50 rounded-lg"><Lightbulb size={15} className={rem.type === 'warning' ? 'text-amber-600 dark:text-amber-450' : 'text-slate-600 dark:text-slate-400'} /></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-xs leading-relaxed">{rem.text}</p>
                    {rem.taskId && (
                      <button 
                        onClick={() => {
                          const taskObj = tasks.find(t => t.id === rem.taskId);
                          if (taskObj) onViewTask(taskObj);
                        }}
                        className="text-[10px] uppercase font-black tracking-widest text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 mt-2.5 flex items-center space-x-1 cursor-pointer transition-colors"
                      >
                        <span>Launch priority focus checklist</span>
                        <span>&rarr;</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: High Risk Deadlines List */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs transition-colors duration-300">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 tracking-tight mb-5 text-sm uppercase flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
              <span>Critical Risk Radar</span>
            </h3>
            {criticalTasks.length === 0 ? (
              <div className="py-10 text-center bg-slate-50/80 dark:bg-slate-950/60 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-5">
                <CheckCircle2 size={36} className="mx-auto text-emerald-500 mb-3" />
                <p className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">All Buffers Secured</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-1">0 tasks with critical risk level</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {criticalTasks.slice(0, 4).map((task) => (
                  <div 
                    key={task.id}
                    onClick={() => onViewTask(task)}
                    className="p-4 bg-slate-50/50 dark:bg-slate-850/30 hover:bg-white dark:hover:bg-slate-800 rounded-2xl border border-slate-150/75 dark:border-slate-800/80 hover:border-indigo-200 dark:hover:border-indigo-800 transition-all duration-300 cursor-pointer flex justify-between items-center group shadow-[0_2px_4px_rgba(0,0,0,0.01)] hover:shadow-md"
                  >
                    <div className="space-y-1.5 pr-3 min-w-0">
                      <span className="text-[8px] font-extrabold font-mono tracking-wider px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-750 dark:text-rose-300 border border-rose-100/50 dark:border-rose-900/30 uppercase">
                        {task.category}
                      </span>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                        {task.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono flex items-center space-x-1">
                        <Calendar size={10} />
                        <span>Due: {new Date(task.deadline).toLocaleDateString()}</span>
                      </p>
                    </div>
                    
                    {/* Risk indicator badge */}
                    <div className="text-right shrink-0">
                      <span className="text-xs font-black tracking-tighter text-rose-500 dark:text-rose-400 uppercase block">
                        {task.riskPercentage}% Risk
                      </span>
                      <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold font-mono block uppercase mt-0.5">
                        {task.estimatedHours}h est.
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Life Saver Philosophy Card - Geometric Style */}
          <div className="bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-600 text-white rounded-3xl shadow-[0_10px_25px_rgba(79,70,229,0.25)] p-6 relative overflow-hidden border border-indigo-500">
            <div className="absolute -right-4 -bottom-4 w-28 h-28 bg-white/5 rounded-full pointer-events-none"></div>
            <h3 className="font-extrabold text-xs tracking-wider uppercase font-display">The 2-Hour Strategy</h3>
            <p className="text-xs text-indigo-100 leading-relaxed mt-3 font-medium">
              If multiple tasks are overdue, do not try to multi-task. Allocate exactly a 2-hour, distraction-free "Power block" for the highest urgency score. Turn off notifications and execute.
            </p>
            <button 
              onClick={onAddTaskClick}
              className="mt-6 w-full py-3 bg-white hover:bg-indigo-50 text-indigo-600 hover:scale-[1.02] rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md cursor-pointer"
            >
              Add focus interval
            </button>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
