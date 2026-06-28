import React from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  TrendingUp, 
  ShieldCheck, 
  Hourglass, 
  ShieldAlert, 
  Sparkles,
  CalendarDays
} from 'lucide-react';
import { ProductivityStats, Task } from '../types';

interface AnalyticsProps {
  stats: ProductivityStats;
  tasks: Task[];
}

export default function Analytics({ stats, tasks }: AnalyticsProps) {
  // Compute category distributions
  const categoryDistribution = tasks.reduce((acc, task) => {
    acc[task.category] = (acc[task.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categories = Object.keys(categoryDistribution);
  const totalCategoryCount = Object.values(categoryDistribution).reduce((a, b) => a + b, 0) || 1;

  // Render responsive Custom SVG Bar Chart for Weekly Performance
  const maxWeeklyValue = Math.max(
    ...stats.weeklyPerformance.map(d => d.completed + d.pending),
    1
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">Analytics Suite</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mt-1">
          Historical productivity rates, risk clusters, and scheduling performance.
        </p>
      </div>

      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-colors duration-300">
          <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 dark:text-slate-500 uppercase">Buffer Efficiency</span>
          <div className="mt-4">
            <h4 className="text-2xl font-black text-slate-800 dark:text-slate-100">{stats.productivityScore}%</h4>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider mt-1">Consistency rating</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-colors duration-300">
          <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 dark:text-slate-500 uppercase">Completed Objectives</span>
          <div className="mt-4">
            <h4 className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{stats.completedTasks}</h4>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider mt-1">Tasks finalized</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-colors duration-300">
          <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 dark:text-slate-500 uppercase">Pending Sprints</span>
          <div className="mt-4">
            <h4 className="text-2xl font-black text-amber-500 dark:text-amber-400">{stats.pendingTasks}</h4>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider mt-1">Active tasks</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-colors duration-300">
          <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 dark:text-slate-500 uppercase">Red Alert Clusters</span>
          <div className="mt-4">
            <h4 className="text-2xl font-black text-rose-600 dark:text-rose-400">{stats.criticalDeadlines}</h4>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider mt-1">Risks score &gt; 60%</p>
          </div>
        </div>

      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Performance Bar Chart (2 columns) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 transition-colors duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BarChart3 size={18} className="text-slate-800 dark:text-slate-100" />
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-xs uppercase tracking-wider">Weekly Performance Ledger</h3>
            </div>
            <div className="flex items-center space-x-3 text-[10px] font-mono uppercase tracking-wider">
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded" />
                <span className="text-slate-500 dark:text-slate-400">Completed</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 bg-rose-400 rounded" />
                <span className="text-slate-500 dark:text-slate-400">Pending</span>
              </div>
            </div>
          </div>

          {/* Custom SVG Responsive Chart */}
          <div className="relative w-full h-64 pt-4 font-mono text-[10px] text-slate-400 dark:text-slate-500">
            <svg viewBox="0 0 500 220" className="w-full h-full overflow-visible">
              {/* Grid Lines */}
              <line x1="40" y1="20" x2="480" y2="20" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="3 3" />
              <line x1="40" y1="70" x2="480" y2="70" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="3 3" />
              <line x1="40" y1="120" x2="480" y2="120" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="3 3" />
              <line x1="40" y1="170" x2="480" y2="170" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="3 3" />
              
              {/* Y Axis markings */}
              <text x="30" y="24" textAnchor="end" fill="currentColor" className="text-slate-400 dark:text-slate-500 font-bold">100%</text>
              <text x="30" y="74" textAnchor="end" fill="currentColor" className="text-slate-400 dark:text-slate-500 font-bold">50%</text>
              <text x="30" y="124" textAnchor="end" fill="currentColor" className="text-slate-400 dark:text-slate-500 font-bold">25%</text>
              <text x="30" y="174" textAnchor="end" fill="currentColor" className="text-slate-400 dark:text-slate-500 font-bold">0%</text>

              {/* Rendering Bar Columns for Mon-Sun */}
              {stats.weeklyPerformance.map((dayData, idx) => {
                const barWidth = 16;
                const gap = 46;
                const xCoord = 55 + idx * (barWidth * 2 + gap);
                
                // Scale values
                const total = dayData.completed + dayData.pending || 1;
                const completedPct = dayData.completed / total;
                const pendingPct = dayData.pending / total;

                // Scale bar heights relative to container height of 150px (y=20 to y=170)
                const totalBarHeight = 130;
                const completedHeight = Math.max(0, totalBarHeight * completedPct * 0.85);
                const pendingHeight = Math.max(0, totalBarHeight * pendingPct * 0.85);

                const completedY = 170 - completedHeight;
                const pendingY = completedY - pendingHeight;

                return (
                  <g key={dayData.day}>
                    {/* Completed portion (Emerald) */}
                    {dayData.completed > 0 && (
                      <rect 
                        x={xCoord} 
                        y={completedY} 
                        width={barWidth} 
                        height={completedHeight} 
                        fill="#10b981" 
                        rx="2"
                        className="transition-all duration-300 hover:opacity-90"
                      />
                    )}
                    {/* Pending portion (Rose) */}
                    {dayData.pending > 0 && (
                      <rect 
                        x={xCoord} 
                        y={pendingY} 
                        width={barWidth} 
                        height={pendingHeight} 
                        fill="#f43f5e" 
                        rx="2"
                        className="transition-all duration-300 hover:opacity-90"
                      />
                    )}
                    {/* X Axis Label */}
                    <text x={xCoord + barWidth / 2} y="192" textAnchor="middle" fill="currentColor" className="text-slate-400 dark:text-slate-500 font-bold">
                      {dayData.day}
                    </text>
                  </g>
                );
              })}

              {/* Baseline axis */}
              <line x1="40" y1="170" x2="480" y2="170" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth="1" />
            </svg>
          </div>
        </div>

        {/* Category Share Donut / Distribution Card (1 column) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 transition-colors duration-300">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-xs uppercase tracking-wider">Category Distribution</h3>
          {categories.length === 0 ? (
            <div className="py-12 text-center text-slate-400 dark:text-slate-500 font-mono text-xs uppercase tracking-wider">
              No task category metrics yet.
            </div>
          ) : (
            <div className="space-y-4">
              {categories.map((cat) => {
                const count = categoryDistribution[cat];
                const pct = Math.round((count / totalCategoryCount) * 100);
                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-700 dark:text-slate-300">{cat}</span>
                      <span className="font-mono text-slate-400 dark:text-slate-500">{count} tasks ({pct}%)</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          cat === 'Study' ? 'bg-rose-500' :
                          cat === 'Work' ? 'bg-indigo-500' :
                          cat === 'Personal' ? 'bg-sky-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick AI Projections card inside Analytics */}
          <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 mt-6 flex items-start space-x-3 text-xs">
            <span className="mt-0.5"><Sparkles size={14} className="text-indigo-500" /></span>
            <div className="space-y-1">
              <span className="font-bold text-slate-800 dark:text-slate-250">AI Weekly Performance Tip</span>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-sans font-medium">
                Study category represents the majority workload. Secure smaller milestones early in the week to avoid critical risk accumulation over weekends.
              </p>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
