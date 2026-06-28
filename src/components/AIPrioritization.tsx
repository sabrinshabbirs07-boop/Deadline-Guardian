import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  AlertTriangle, 
  ArrowRight, 
  CheckCircle, 
  TrendingUp, 
  Zap, 
  HelpCircle,
  Loader,
  RefreshCw,
  Clock,
  ChevronRight
} from 'lucide-react';
import { Task } from '../types';

interface AIPrioritizationProps {
  tasks: Task[];
  onUpdateTask: (id: string, updates: Partial<Task>) => Promise<any>;
}

interface PrioritizationResult {
  doFirst: Array<{ taskId: string; priorityScore: number; reason: string; aiSuggestion: string }>;
  doNext: Array<{ taskId: string; priorityScore: number; reason: string; aiSuggestion: string }>;
  canWait: Array<{ taskId: string; priorityScore: number; reason: string; aiSuggestion: string }>;
}

export default function AIPrioritization({ tasks, onUpdateTask }: AIPrioritizationProps) {
  const [loading, setLoading] = useState(false);
  const [prioritizationData, setPrioritizationData] = useState<PrioritizationResult | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'critical' | 'order' | 'scores'>('all');

  const pendingTasks = tasks.filter(t => t.status === 'Pending');

  // Fetch AI Prioritization from server or calculate on task list changes
  const calculatePrioritization = async (forceAI = false) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/ai/prioritization${forceAI ? '?force=true' : ''}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks })
      });
      if (!res.ok) throw new Error("Prioritization endpoint failed");
      const data = await res.json();
      setPrioritizationData(data);
    } catch (err) {
      console.error("Failed to fetch prioritization, using advanced client-side calculations:", err);
      // Client-side fallback prioritization logic
      const fallbackData = computeClientPrioritization(tasks);
      setPrioritizationData(fallbackData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    calculatePrioritization();
  }, [tasks.length]); // Re-calculate when task count changes

  // Core mathematical client-side priority ranking matching requirements
  const computeClientPrioritization = (allTasks: Task[]): PrioritizationResult => {
    const active = allTasks.filter(t => t.status === 'Pending');
    const result: PrioritizationResult = { doFirst: [], doNext: [], canWait: [] };

    active.forEach(task => {
      const hoursLeft = Math.max(1, (new Date(task.deadline).getTime() - Date.now()) / (1000 * 60 * 60));
      const est = task.estimatedHours || 1;
      const progressFactor = task.subtasks.length > 0 
        ? task.subtasks.filter(s => s.completed).length / task.subtasks.length 
        : 0;

      // Score 0-100 combining urgency, estimation, importance, and remaining fraction of task
      const urgencyBase = Math.max(0, Math.min(100, Math.round(100 - hoursLeft)));
      const importanceWeight = task.importance === 'High' ? 30 : task.importance === 'Medium' ? 15 : 0;
      const hoursRiskWeight = Math.min(25, Math.round((est / hoursLeft) * 15));
      const progressModifier = Math.round((1 - progressFactor) * 15);

      const rawScore = urgencyBase + importanceWeight + hoursRiskWeight + progressModifier;
      const score = Math.max(10, Math.min(100, Math.round(rawScore)));

      // Generate dynamic human-oriented explanations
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
        aiSuggestion = `High-importance objective. Start with the ${task.subtasks.length > 0 ? 'first subtask' : 'core execution'} to secure baseline completion.`;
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

    // Sort buckets by score descending
    result.doFirst.sort((a, b) => b.priorityScore - a.priorityScore);
    result.doNext.sort((a, b) => b.priorityScore - a.priorityScore);
    result.canWait.sort((a, b) => b.priorityScore - a.priorityScore);

    return result;
  };

  // Maps IDs back to tasks for rendering
  const getTaskById = (id: string) => tasks.find(t => t.id === id);

  // Collect critical tasks
  const criticalTasksFromOrder = prioritizationData?.doFirst || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Hero Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 rounded-3xl shadow-xs transition-colors duration-300">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Sparkles size={18} className="animate-pulse" />
            </span>
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase font-display">AI Prioritization Engine</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            Analyze bottlenecks and structure your workflow into highly optimized, mathematically guided focus blocks.
          </p>
        </div>

        <button
          onClick={() => calculatePrioritization(true)}
          disabled={loading || pendingTasks.length === 0}
          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs active:scale-98"
        >
          {loading ? (
            <>
              <Loader size={14} className="animate-spin" />
              <span>Analyzing Workspace...</span>
            </>
          ) : (
            <>
              <RefreshCw size={14} />
              <span>Recalculate AI Order</span>
            </>
          )}
        </button>
      </div>

      {/* Overview stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-tr from-rose-500 via-rose-600 to-pink-600 text-white rounded-3xl p-6 relative overflow-hidden shadow-sm border border-rose-400/20">
          <div className="absolute right-0 top-0 opacity-10 pointer-events-none translate-x-4 translate-y-2">
            <AlertTriangle size={140} />
          </div>
          <span className="text-[10px] font-extrabold font-mono tracking-widest uppercase text-rose-100">Immediate Risk Tasks</span>
          <h3 className="text-4xl font-black mt-2 font-display">{criticalTasksFromOrder.length}</h3>
          <p className="text-xs text-rose-100 font-medium leading-relaxed mt-2">
            Items requiring direct manual focus blocks before deadline rollover.
          </p>
        </div>

        <div className="bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-700 text-white rounded-3xl p-6 relative overflow-hidden shadow-sm border border-indigo-400/20">
          <div className="absolute right-0 top-0 opacity-10 pointer-events-none translate-x-4 translate-y-2">
            <Zap size={140} />
          </div>
          <span className="text-[10px] font-extrabold font-mono tracking-widest uppercase text-indigo-100">Next Action Priority</span>
          <h3 className="text-4xl font-black mt-2 font-display">
            {prioritizationData?.doNext.length || 0}
          </h3>
          <p className="text-xs text-indigo-100 font-medium leading-relaxed mt-2">
            Important tasks to queue immediately after critical bottlenecks are resolved.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between shadow-xs transition-colors duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold font-mono tracking-widest uppercase text-slate-400">Total Load Level</span>
            <div className="p-2 bg-slate-50 dark:bg-slate-850 rounded-xl text-slate-500 dark:text-slate-400">
              <Clock size={16} />
            </div>
          </div>
          <div className="mt-3">
            <h4 className="text-3xl font-black text-slate-800 dark:text-slate-100 font-display">
              {pendingTasks.reduce((acc, t) => acc + (t.estimatedHours || 1), 0)}h
            </h4>
            <p className="text-[10px] text-slate-500 font-extrabold tracking-wider uppercase mt-1">Pending workload estimate</p>
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-1 overflow-x-auto pb-1 select-none">
        {[
          { id: 'all', label: 'All Prioritization' },
          { id: 'critical', label: '1. Critical Tasks' },
          { id: 'order', label: '2. Recommended Order' },
          { id: 'scores', label: '3. Priority Scores' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 text-xs font-bold tracking-wider uppercase border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-black'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {pendingTasks.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 transition-colors duration-300">
          <CheckCircle size={48} className="mx-auto text-emerald-500 mb-3" />
          <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-widest">All Buffers Secured</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-mono mt-1">No pending tasks to analyze. Create a new task first!</p>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* SECTION 1: CRITICAL TASKS */}
          {(activeTab === 'all' || activeTab === 'critical') && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
                <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase font-mono">1. Critical Tasks (Immediate Attention)</h3>
              </div>
              
              {criticalTasksFromOrder.length === 0 ? (
                <div className="p-6 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs font-medium text-slate-500">
                  🎉 No high-risk critical priority tasks. All deadlines have adequate safety buffers.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {criticalTasksFromOrder.map(item => {
                    const task = getTaskById(item.taskId);
                    if (!task) return null;
                    return (
                      <div 
                        key={task.id} 
                        className="bg-white dark:bg-slate-900 border-l-4 border-l-rose-500 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row justify-between md:items-center gap-6 hover:shadow-md transition-all duration-300"
                      >
                        <div className="space-y-3 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[9px] font-black font-mono tracking-wider px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40 uppercase">
                              Critical Task
                            </span>
                            <span className="text-[9px] font-black font-mono tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 uppercase">
                              {task.category}
                            </span>
                          </div>
                          
                          <div>
                            <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 tracking-tight truncate">
                              {task.title}
                            </h4>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 line-clamp-1 font-medium">
                              {task.description || "No description provided."}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-500 font-mono">
                            <span className="flex items-center space-x-1 font-semibold">
                              <span className="text-slate-400 uppercase">Deadline:</span>
                              <span className="text-slate-700 dark:text-slate-300">
                                {new Date(task.deadline).toLocaleString()}
                              </span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center space-x-1 font-semibold">
                              <span className="text-slate-400 uppercase">Priority level:</span>
                              <span className="text-rose-500 dark:text-rose-400 uppercase">{task.importance}</span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center space-x-1 font-semibold">
                              <span className="text-slate-400 uppercase">Urgency Score:</span>
                              <span className="text-slate-800 dark:text-slate-200 font-bold">{task.urgencyScore}/100</span>
                            </span>
                          </div>
                        </div>

                        <div className="bg-rose-50/40 dark:bg-rose-950/10 border border-rose-100/50 dark:border-rose-900/20 rounded-2xl p-4 md:w-80 shrink-0 space-y-1.5">
                          <div className="flex items-center space-x-1.5 text-rose-600 dark:text-rose-400">
                            <Sparkles size={13} className="animate-pulse" />
                            <span className="text-[10px] font-black font-mono uppercase tracking-widest">AI Recommendation</span>
                          </div>
                          <p className="text-xs text-rose-900/90 dark:text-rose-200/90 font-bold leading-relaxed">
                            "{item.aiSuggestion || task.aiRecommendations[0] || 'Start immediately. Any delay raises task failure rates.'}"
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SECTION 2: RECOMMENDED ORDER */}
          {(activeTab === 'all' || activeTab === 'order') && prioritizationData && (
            <div className="space-y-6">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase font-mono">2. Recommended Task Execution Order</h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* DO FIRST */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs transition-colors duration-300">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-rose-500"></div>
                      <h4 className="text-xs font-black tracking-widest text-slate-800 dark:text-slate-200 uppercase font-mono">DO FIRST</h4>
                    </div>
                    <span className="text-[9px] font-bold font-mono text-rose-500 bg-rose-50 dark:bg-rose-950/20 px-2 py-0.5 rounded-md border border-rose-100 dark:border-rose-900/30 uppercase">Immediate</span>
                  </div>

                  {prioritizationData.doFirst.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400 font-medium">
                      No immediate tasks in this bucket.
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {prioritizationData.doFirst.map(item => {
                        const task = getTaskById(item.taskId);
                        if (!task) return null;
                        return (
                          <div 
                            key={task.id}
                            className="p-4 bg-slate-50 hover:bg-slate-100/50 dark:bg-slate-850/40 dark:hover:bg-slate-850/70 rounded-2xl border border-slate-200 dark:border-slate-800/80 transition-all shadow-[inset_0_1px_2px_rgba(0,0,0,0.01)] hover:border-indigo-200 dark:hover:border-indigo-900"
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[8px] font-extrabold font-mono uppercase text-slate-400 truncate max-w-[120px]">{task.category}</span>
                              <span className="text-[9px] font-extrabold font-mono text-rose-500">{item.priorityScore} Pts</span>
                            </div>
                            <h5 className="text-xs font-black text-slate-800 dark:text-slate-100 truncate">{task.title}</h5>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold font-mono mt-1">
                              Est: {task.estimatedHours}h | Due: {new Date(task.deadline).toLocaleDateString()}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* DO NEXT */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs transition-colors duration-300">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div>
                      <h4 className="text-xs font-black tracking-widest text-slate-800 dark:text-slate-200 uppercase font-mono">DO NEXT</h4>
                    </div>
                    <span className="text-[9px] font-bold font-mono text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 px-2 py-0.5 rounded-md border border-indigo-100 dark:border-indigo-900/30 uppercase">Important</span>
                  </div>

                  {prioritizationData.doNext.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400 font-medium">
                      No standard tasks in this queue.
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {prioritizationData.doNext.map(item => {
                        const task = getTaskById(item.taskId);
                        if (!task) return null;
                        return (
                          <div 
                            key={task.id}
                            className="p-4 bg-slate-50 hover:bg-slate-100/50 dark:bg-slate-850/40 dark:hover:bg-slate-850/70 rounded-2xl border border-slate-200 dark:border-slate-800/80 transition-all shadow-[inset_0_1px_2px_rgba(0,0,0,0.01)] hover:border-indigo-200 dark:hover:border-indigo-900"
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[8px] font-extrabold font-mono uppercase text-slate-400 truncate max-w-[120px]">{task.category}</span>
                              <span className="text-[9px] font-extrabold font-mono text-indigo-500">{item.priorityScore} Pts</span>
                            </div>
                            <h5 className="text-xs font-black text-slate-800 dark:text-slate-100 truncate">{task.title}</h5>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold font-mono mt-1">
                              Est: {task.estimatedHours}h | Due: {new Date(task.deadline).toLocaleDateString()}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* CAN WAIT */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs transition-colors duration-300">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                      <h4 className="text-xs font-black tracking-widest text-slate-800 dark:text-slate-200 uppercase font-mono">CAN WAIT</h4>
                    </div>
                    <span className="text-[9px] font-bold font-mono text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-md border border-emerald-100 dark:border-emerald-900/30 uppercase">Deferrable</span>
                  </div>

                  {prioritizationData.canWait.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400 font-medium">
                      All tasks possess higher urgency thresholds.
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {prioritizationData.canWait.map(item => {
                        const task = getTaskById(item.taskId);
                        if (!task) return null;
                        return (
                          <div 
                            key={task.id}
                            className="p-4 bg-slate-50 hover:bg-slate-100/50 dark:bg-slate-850/40 dark:hover:bg-slate-850/70 rounded-2xl border border-slate-200 dark:border-slate-800/80 transition-all shadow-[inset_0_1px_2px_rgba(0,0,0,0.01)] hover:border-indigo-200 dark:hover:border-indigo-900"
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[8px] font-extrabold font-mono uppercase text-slate-400 truncate max-w-[120px]">{task.category}</span>
                              <span className="text-[9px] font-extrabold font-mono text-emerald-500">{item.priorityScore} Pts</span>
                            </div>
                            <h5 className="text-xs font-black text-slate-800 dark:text-slate-100 truncate">{task.title}</h5>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold font-mono mt-1">
                              Est: {task.estimatedHours}h | Due: {new Date(task.deadline).toLocaleDateString()}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* SECTION 3: PRIORITY SCORES */}
          {(activeTab === 'all' || activeTab === 'scores') && prioritizationData && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-violet-500"></span>
                <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase font-mono">3. Dynamic AI Priority Scores</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  ...prioritizationData.doFirst,
                  ...prioritizationData.doNext,
                  ...prioritizationData.canWait
                ].map(item => {
                  const task = getTaskById(item.taskId);
                  if (!task) return null;
                  const percentColor = item.priorityScore >= 75 
                    ? 'from-rose-500 to-red-500' 
                    : item.priorityScore >= 45 
                    ? 'from-indigo-500 to-violet-500' 
                    : 'from-emerald-500 to-teal-500';

                  const badgeBg = item.priorityScore >= 75 
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/20' 
                    : item.priorityScore >= 45 
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20' 
                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20';

                  return (
                    <div 
                      key={task.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all duration-300 space-y-4"
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="min-w-0 flex-1">
                          <span className="text-[8px] font-extrabold font-mono tracking-widest text-slate-400 uppercase">{task.category}</span>
                          <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 tracking-tight truncate mt-1">{task.title}</h4>
                        </div>
                        <div className={`px-3 py-1.5 rounded-2xl flex flex-col items-center shrink-0 ${badgeBg}`}>
                          <span className="text-xs font-black font-display tracking-tighter leading-none">{item.priorityScore}</span>
                          <span className="text-[7px] font-mono font-extrabold uppercase mt-0.5 tracking-wider">Score</span>
                        </div>
                      </div>

                      {/* Progress card */}
                      <div className="space-y-1.5">
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-[1px] border border-slate-150/50 dark:border-slate-700/50">
                          <div 
                            className={`h-full rounded-full bg-gradient-to-r ${percentColor} transition-all duration-700`}
                            style={{ width: `${item.priorityScore}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase font-mono">
                          <span>Urgency Factor</span>
                          <span>{item.priorityScore}% Priority rating</span>
                        </div>
                      </div>

                      <div className="p-3.5 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          <span className="font-bold text-slate-800 dark:text-slate-100 block mb-1 text-[10px] font-mono uppercase tracking-wider">Strategic Reason:</span>
                          "{item.reason}"
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
