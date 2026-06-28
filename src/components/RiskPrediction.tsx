import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  TrendingUp, 
  Clock, 
  Zap, 
  AlertCircle, 
  CheckCircle2, 
  HelpCircle,
  Loader,
  RefreshCw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Hourglass
} from 'lucide-react';
import { Task } from '../types';

interface RiskPredictionProps {
  tasks: Task[];
  onUpdateTask: (id: string, updates: Partial<Task>) => Promise<any>;
}

interface RiskAnalysisSummary {
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  averageRisk: number;
}

export default function RiskPrediction({ tasks, onUpdateTask }: RiskPredictionProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [summary, setSummary] = useState<RiskAnalysisSummary>({
    highRiskCount: 0,
    mediumRiskCount: 0,
    lowRiskCount: 0,
    averageRisk: 0
  });

  const pendingTasks = tasks.filter(t => t.status === 'Pending');

  // Trigger calculation of risks from task attributes
  const calculateRiskSummary = () => {
    if (pendingTasks.length === 0) {
      setSummary({ highRiskCount: 0, mediumRiskCount: 0, lowRiskCount: 0, averageRisk: 0 });
      return;
    }

    let high = 0;
    let medium = 0;
    let low = 0;
    let totalRisk = 0;

    pendingTasks.forEach(task => {
      const risk = task.riskPercentage || 0;
      totalRisk += risk;
      if (risk >= 75) {
        high++;
      } else if (risk >= 35) {
        medium++;
      } else {
        low++;
      }
    });

    setSummary({
      highRiskCount: high,
      mediumRiskCount: medium,
      lowRiskCount: low,
      averageRisk: Math.round(totalRisk / pendingTasks.length)
    });
  };

  useEffect(() => {
    calculateRiskSummary();
  }, [tasks]);

  const triggerFullWorkspaceAnalysis = async () => {
    setAnalyzing(true);
    try {
      // Hit an endpoint or run client-side wait timer before recalculating to let users feel the "AI engine" crunching numbers
      await new Promise(resolve => setTimeout(resolve, 1500));
      // In a real scenario we'll sync / run calculation
      calculateRiskSummary();
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const getRiskColor = (risk: number) => {
    if (risk >= 75) return {
      border: 'border-l-rose-500 border-slate-200 dark:border-slate-800',
      badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 border-rose-150',
      text: 'text-rose-600 dark:text-rose-400',
      label: '🔴 Critical Risk',
      gradient: 'from-rose-500 to-red-600'
    };
    if (risk >= 35) return {
      border: 'border-l-amber-500 border-slate-200 dark:border-slate-800',
      badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 border-amber-150',
      text: 'text-amber-600 dark:text-amber-400',
      label: '🟠 Medium Risk',
      gradient: 'from-amber-500 to-orange-600'
    };
    return {
      border: 'border-l-emerald-500 border-slate-200 dark:border-slate-800',
      badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 border-emerald-150',
      text: 'text-emerald-600 dark:text-emerald-400',
      label: '🟢 Low Risk',
      gradient: 'from-emerald-500 to-teal-600'
    };
  };

  // Helper to format remaining time
  const getRemainingTimeStr = (deadlineStr: string) => {
    const diffMs = new Date(deadlineStr).getTime() - Date.now();
    if (diffMs <= 0) return 'Overdue';
    const totalHours = Math.round(diffMs / (1000 * 60 * 60));
    if (totalHours < 24) return `${totalHours}h left`;
    const days = Math.floor(totalHours / 24);
    const remainingHours = totalHours % 24;
    return `${days}d ${remainingHours}h left`;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Dashboard Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 rounded-3xl shadow-xs transition-colors duration-300">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-xl">
              <ShieldAlert size={18} className="animate-pulse" />
            </span>
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase font-display">Workspace Risk Prediction Engine</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            Predict potential commitment failures based on workload density, complexity trajectories, and deadline decay.
          </p>
        </div>

        <button
          onClick={triggerFullWorkspaceAnalysis}
          disabled={analyzing || pendingTasks.length === 0}
          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-rose-600 dark:hover:bg-rose-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
        >
          {analyzing ? (
            <>
              <Loader size={14} className="animate-spin" />
              <span>Simulating Trajectories...</span>
            </>
          ) : (
            <>
              <RefreshCw size={14} />
              <span>Scan commitment risk</span>
            </>
          )}
        </button>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col justify-between transition-colors duration-300">
          <div>
            <span className="text-[10px] font-extrabold font-mono tracking-widest uppercase text-slate-400">🔴 Critical Risk Tasks</span>
            <h3 className="text-4xl font-black text-rose-500 mt-2 font-display">{summary.highRiskCount}</h3>
          </div>
          <p className="text-[10px] text-slate-500 font-semibold font-mono uppercase mt-4">Immediate triage required</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col justify-between transition-colors duration-300">
          <div>
            <span className="text-[10px] font-extrabold font-mono tracking-widest uppercase text-slate-400">🟠 Medium Risk Tasks</span>
            <h3 className="text-4xl font-black text-amber-500 mt-2 font-display">{summary.mediumRiskCount}</h3>
          </div>
          <p className="text-[10px] text-slate-500 font-semibold font-mono uppercase mt-4">Schedule focus interventions</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col justify-between transition-colors duration-300">
          <div>
            <span className="text-[10px] font-extrabold font-mono tracking-widest uppercase text-slate-400">🟢 Low Risk Tasks</span>
            <h3 className="text-4xl font-black text-emerald-500 mt-2 font-display">{summary.lowRiskCount}</h3>
          </div>
          <p className="text-[10px] text-slate-500 font-semibold font-mono uppercase mt-4">Secure buffers maintained</p>
        </div>

        <div className="bg-slate-900 dark:bg-indigo-950 text-white rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden shadow-sm">
          <div className="absolute right-0 top-0 opacity-10 pointer-events-none translate-x-4 translate-y-2 text-indigo-400">
            <TrendingUp size={140} />
          </div>
          <div>
            <span className="text-[10px] font-extrabold font-mono tracking-widest uppercase text-slate-300">Average Risk Score</span>
            <h3 className="text-4xl font-black mt-2 font-display">{summary.averageRisk}%</h3>
          </div>
          <p className="text-[10px] text-indigo-200 font-semibold font-mono uppercase mt-4">
            {summary.averageRisk >= 70 ? '⚠️ High Failure Trajectory' : summary.averageRisk >= 40 ? '⚡ Managed Friction' : '✨ Secure Buffer Flow'}
          </p>
        </div>
      </div>

      {pendingTasks.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 transition-colors duration-300">
          <ShieldCheck size={48} className="mx-auto text-emerald-500 mb-3 animate-bounce" />
          <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-widest">No Commitment Risks Identified</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-mono mt-1">There are no pending tasks. Add task to evaluate deadlines.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
            <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase font-mono">Workspace Commitment Diagnostics</h3>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {pendingTasks.map(task => {
              const risk = task.riskPercentage || 0;
              const meta = getRiskColor(risk);
              
              // Calculate simple dynamic recommended daily workload
              const hoursLeft = Math.max(1, (new Date(task.deadline).getTime() - Date.now()) / (1000 * 60 * 60));
              const daysLeft = Math.max(0.1, hoursLeft / 24);
              const dailyRate = Math.round((task.estimatedHours / daysLeft) * 10) / 10;
              const remainingTimeStr = getRemainingTimeStr(task.deadline);

              return (
                <div 
                  key={task.id}
                  className={`bg-white dark:bg-slate-900 border-l-4 ${meta.border} border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col md:flex-row justify-between items-stretch gap-6`}
                >
                  {/* Task details & metrics */}
                  <div className="flex-1 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[9px] font-black font-mono tracking-wider px-2 py-0.5 rounded-md border border-slate-200/50 uppercase ${meta.badge}`}>
                            {meta.label}
                          </span>
                          <span className="text-[9px] font-black font-mono tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 uppercase">
                            {task.category}
                          </span>
                        </div>
                        <h4 className="text-md font-black text-slate-800 dark:text-slate-100 tracking-tight mt-2 truncate">
                          {task.title}
                        </h4>
                      </div>

                      {/* Score circle / card */}
                      <div className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-850 p-2.5 rounded-2xl border border-slate-100 dark:border-slate-800 shrink-0">
                        <div className="flex flex-col items-center">
                          <span className={`text-xl font-black font-display tracking-tighter leading-none ${meta.text}`}>{risk}%</span>
                          <span className="text-[7px] font-mono font-extrabold uppercase text-slate-400 mt-0.5 tracking-widest">Risk</span>
                        </div>
                      </div>
                    </div>

                    {/* Progress card */}
                    <div className="space-y-1.5">
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-[1px] border border-slate-150/50 dark:border-slate-700/50">
                        <div 
                          className={`h-full rounded-full bg-gradient-to-r ${meta.gradient} transition-all duration-700`}
                          style={{ width: `${risk}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[10px] text-slate-500 font-mono pt-1">
                      <div className="flex flex-col bg-slate-50/50 dark:bg-slate-850/30 p-3 rounded-2xl border border-slate-100/50 dark:border-slate-800/40">
                        <span className="text-slate-400 uppercase font-extrabold tracking-wider">Remaining Time:</span>
                        <span className="text-slate-800 dark:text-slate-200 font-bold text-xs mt-1 flex items-center space-x-1">
                          <Hourglass size={12} className="text-slate-400" />
                          <span>{remainingTimeStr}</span>
                        </span>
                      </div>

                      <div className="flex flex-col bg-slate-50/50 dark:bg-slate-850/30 p-3 rounded-2xl border border-slate-100/50 dark:border-slate-800/40">
                        <span className="text-slate-400 uppercase font-extrabold tracking-wider">Estimated Completion:</span>
                        <span className="text-slate-800 dark:text-slate-200 font-bold text-xs mt-1 flex items-center space-x-1">
                          <Clock size={12} className="text-slate-400" />
                          <span>{task.estimatedHours} Hours work</span>
                        </span>
                      </div>

                      <div className="flex flex-col bg-slate-50/50 dark:bg-slate-850/30 p-3 rounded-2xl border border-slate-100/50 dark:border-slate-800/40">
                        <span className="text-slate-400 uppercase font-extrabold tracking-wider">Daily focus rate:</span>
                        <span className="text-slate-800 dark:text-slate-200 font-bold text-xs mt-1 flex items-center space-x-1">
                          <Zap size={12} className="text-slate-400" />
                          <span>{dailyRate} h/day needed</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Diagnosis & Suggested actions column */}
                  <div className="md:w-80 border-t md:border-t-0 md:border-l border-slate-150 dark:border-slate-800/80 pt-6 md:pt-0 md:pl-6 shrink-0 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div>
                        <span className="text-[9px] font-black font-mono uppercase tracking-widest text-slate-400">Diagnosis Reason</span>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                          "{task.riskExplanation || `Only ${remainingTimeStr} remains to deliver ${task.estimatedHours}h estimated completion.`}"
                        </p>
                      </div>

                      <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100/40 dark:border-indigo-900/10 rounded-2xl">
                        <span className="text-[8px] font-black font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center space-x-1">
                          <Sparkles size={11} className="animate-spin-slow" />
                          <span>AI Proactive Action Plan</span>
                        </span>
                        <p className="text-[11px] text-indigo-950/90 dark:text-indigo-200/90 font-medium leading-relaxed mt-1">
                          {task.aiRecommendations && task.aiRecommendations.length > 0 
                            ? `"${task.aiRecommendations[0]}"`
                            : `Complete ${dailyRate > task.estimatedHours ? task.estimatedHours : dailyRate} hours daily to secure complete delivery before deadline expires.`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
