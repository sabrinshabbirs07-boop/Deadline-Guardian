import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Calendar, 
  Sparkles, 
  Clock, 
  Lightbulb, 
  ArrowRight, 
  RotateCw,
  Sun,
  Sunset,
  Moon,
  ListTodo,
  CheckCircle,
  Loader
} from 'lucide-react';
import { DailySchedule, Task } from '../types';

interface AIPlannerProps {
  schedule: DailySchedule;
  tasks: Task[];
  onRegenerateSchedule: () => Promise<any>;
}

export default function AIPlanner({ schedule, tasks, onRegenerateSchedule }: AIPlannerProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [manualNote, setManualNote] = useState<string>('');

  const handleRegenerate = async () => {
    setLoading(true);
    try {
      await onRegenerateSchedule();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const renderTimelineSlot = (slot: any, index: number) => {
    // Attempt to match taskId with a task object
    const matchedTask = slot.taskId ? tasks.find(t => t.id === slot.taskId) : null;

    return (
      <div 
        key={index}
        className="relative pl-8 pb-6 border-l border-slate-200 dark:border-slate-800 last:pb-0"
      >
        {/* Timeline Bullet */}
        <div className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-600 border border-white dark:border-slate-900" />
        
        {/* Time display */}
        <div className="flex items-center space-x-1.5 text-xs text-slate-400 dark:text-slate-500 font-mono mb-1">
          <Clock size={12} />
          <span>{slot.time}</span>
        </div>

        {/* Content Box */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-150 dark:border-slate-800 shadow-sm flex justify-between items-start gap-4">
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{slot.activity}</p>
            {matchedTask && (
              <span className={`inline-block text-[10px] font-bold font-mono tracking-wider px-2 py-0.5 rounded-md mt-1.5 uppercase ${
                matchedTask.status === 'Completed' 
                  ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-450 border border-emerald-100 dark:border-emerald-900/30' 
                  : 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30'
              }`}>
                Goal: {matchedTask.title} {matchedTask.status === 'Completed' && '✓'}
              </span>
            )}
          </div>
          {matchedTask && matchedTask.status === 'Completed' && (
            <span className="shrink-0 text-emerald-500 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 p-1 rounded-full border border-emerald-100 dark:border-emerald-900/30">
              <CheckCircle size={14} />
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">AI Planner</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mt-1">
            Hour-by-hour task chunking tailored to your buffer ratios.
          </p>
        </div>

        <button
          id="regenerate-schedule-btn"
          onClick={handleRegenerate}
          disabled={loading}
          className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl uppercase tracking-wider shadow-sm transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <Loader size={15} className="animate-spin" />
          ) : (
            <RotateCw size={15} />
          )}
          <span>{loading ? 'Synthesizing layout...' : 'Regenerate Schedule'}</span>
        </button>
      </div>

      {/* Main Grid split: Timelines vs strategic notes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Timelines Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Morning Plan */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-150 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <Sun size={18} className="text-amber-500" />
              <h3 className="font-bold text-slate-800 dark:text-slate-100 tracking-tight uppercase">Morning Plan</h3>
              <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">(08:00 - 12:00)</span>
            </div>
            <div>
              {schedule.morning && schedule.morning.length > 0 ? (
                schedule.morning.map((slot, idx) => renderTimelineSlot(slot, idx))
              ) : (
                <p className="text-xs text-slate-400 dark:text-slate-500 font-mono py-4">No morning focus scheduled.</p>
              )}
            </div>
          </div>

          {/* Afternoon Plan */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-150 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <Sunset size={18} className="text-orange-500" />
              <h3 className="font-bold text-slate-800 dark:text-slate-100 tracking-tight uppercase">Afternoon Plan</h3>
              <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">(12:00 - 18:00)</span>
            </div>
            <div>
              {schedule.afternoon && schedule.afternoon.length > 0 ? (
                schedule.afternoon.map((slot, idx) => renderTimelineSlot(slot, idx))
              ) : (
                <p className="text-xs text-slate-400 dark:text-slate-500 font-mono py-4">No afternoon focus scheduled.</p>
              )}
            </div>
          </div>

          {/* Evening Plan */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-150 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <Moon size={18} className="text-indigo-500" />
              <h3 className="font-bold text-slate-800 dark:text-slate-100 tracking-tight uppercase">Evening Plan</h3>
              <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">(18:00 - 22:00)</span>
            </div>
            <div>
              {schedule.evening && schedule.evening.length > 0 ? (
                schedule.evening.map((slot, idx) => renderTimelineSlot(slot, idx))
              ) : (
                <p className="text-xs text-slate-400 dark:text-slate-500 font-mono py-4">No evening focus scheduled.</p>
              )}
            </div>
          </div>

        </div>

        {/* Sidebar notes and strategies */}
        <div className="space-y-6">
          <div className="bg-slate-950/45 dark:bg-slate-900 text-white rounded-3xl p-6 shadow-md border border-slate-800/80">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
              <Sparkles size={16} className="text-indigo-400 animate-spin-slow" />
              <h3 className="font-bold tracking-tight uppercase">Strategic Daily Overview</h3>
            </div>
            
            <p className="text-xs text-slate-350 dark:text-slate-400 font-sans leading-relaxed mt-4 font-semibold">
              This planner is automatically constructed to secure high-priority milestones during prime cognitive hours.
            </p>

            <div className="mt-5 p-4 bg-slate-900/60 dark:bg-slate-950/40 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center space-x-1.5 text-indigo-400 font-bold text-[10px] uppercase font-mono tracking-wider">
                <Lightbulb size={13} />
                <span>AI Core Recommendation</span>
              </div>
              <p className="text-xs text-slate-300 dark:text-slate-300 leading-relaxed font-sans font-medium">
                {schedule.notes || "Establish focus intervals on high risk nodes today. Maintain consistent checkpoints."}
              </p>
            </div>

            {schedule.generatedAt && (
              <div className="mt-5 pt-4 border-t border-slate-800 text-[10px] text-slate-500 dark:text-slate-500 font-mono">
                Synchronized on: {new Date(schedule.generatedAt).toLocaleString()}
              </div>
            )}
          </div>

          {/* Quick tips */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-150 dark:border-slate-800 shadow-sm">
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-xs uppercase tracking-wider mb-4">Scheduling Principles</h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-2.5 text-xs">
                <span className="text-indigo-500 font-bold">•</span>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-semibold">
                  <strong>Eat the Frog</strong>: Complete the task with the highest Urgency Score before noon.
                </p>
              </div>
              <div className="flex items-start space-x-2.5 text-xs">
                <span className="text-indigo-500 font-bold">•</span>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-semibold">
                  <strong>Distraction Quarantine</strong>: Work in 90-minute hyper-focus sprints. Close all browser tabs not related to the immediate task.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
