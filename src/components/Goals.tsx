import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Target, 
  Flame, 
  Plus, 
  Calendar, 
  Trash2, 
  CheckCircle, 
  Loader, 
  Sparkles,
  ChevronRight,
  ClipboardList,
  CheckSquare
} from 'lucide-react';
import { Goal, Habit, Milestone } from '../types';

interface GoalsProps {
  goals: Goal[];
  habits: Habit[];
  onAddGoal: (title: string, deadline: string, milestones: string[]) => Promise<any>;
  onUpdateGoal: (id: string, updates: Partial<Goal>) => Promise<any>;
  onDeleteGoal: (id: string) => Promise<any>;
  onAddHabit: (title: string, frequency: 'Daily' | 'Weekly') => Promise<any>;
  onToggleHabit: (id: string) => Promise<any>;
  onDeleteHabit: (id: string) => Promise<any>;
}

export default function Goals({
  goals,
  habits,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onAddHabit,
  onToggleHabit,
  onDeleteHabit
}: GoalsProps) {
  // Goal form state
  const [showGoalForm, setShowGoalForm] = useState<boolean>(false);
  const [goalTitle, setGoalTitle] = useState<string>('');
  const [goalDeadline, setGoalDeadline] = useState<string>('');
  const [milestonesText, setMilestonesText] = useState<string>('');
  const [submittingGoal, setSubmittingGoal] = useState<boolean>(false);

  // Habit form state
  const [showHabitForm, setShowHabitForm] = useState<boolean>(false);
  const [habitTitle, setHabitTitle] = useState<string>('');
  const [habitFrequency, setHabitFrequency] = useState<'Daily' | 'Weekly'>('Daily');
  const [submittingHabit, setSubmittingHabit] = useState<boolean>(false);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle) return;

    setSubmittingGoal(true);
    try {
      const milestonesList = milestonesText
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);

      await onAddGoal(goalTitle, goalDeadline, milestonesList);
      setGoalTitle('');
      setGoalDeadline('');
      setMilestonesText('');
      setShowGoalForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingGoal(false);
    }
  };

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitTitle) return;

    setSubmittingHabit(true);
    try {
      await onAddHabit(habitTitle, habitFrequency);
      setHabitTitle('');
      setHabitFrequency('Daily');
      setShowHabitForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingHabit(false);
    }
  };

  const handleToggleMilestone = async (goalId: string, milestoneId: string, currentCompleted: boolean) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    const updatedMilestones = goal.milestones.map(m => 
      m.id === milestoneId ? { ...m, completed: !currentCompleted } : m
    );

    // Recalculate progress percentage
    const completedCount = updatedMilestones.filter(m => m.completed).length;
    const progress = Math.round((completedCount / updatedMilestones.length) * 100);
    const status = progress === 100 ? 'Completed' : 'In Progress';

    await onUpdateGoal(goalId, { milestones: updatedMilestones, progress, status });
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">Goals & Habits</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mt-1">
            Track high-level achievements and build daily consistency routines.
          </p>
        </div>
      </div>

      {/* Grid: Left column Goals, Right Column Habits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Goals Management Panel */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Target className="text-slate-800 dark:text-slate-100" size={20} />
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-md tracking-tight">Active Achievements</h3>
            </div>
            <button
              id="toggle-goal-form-btn"
              onClick={() => setShowGoalForm(!showGoalForm)}
              className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900 px-4 py-1.5 rounded-full hover:bg-indigo-50 dark:hover:bg-indigo-950/25 transition-all flex items-center space-x-1 cursor-pointer"
            >
              <Plus size={13} />
              <span>{showGoalForm ? 'Close' : 'Add Goal'}</span>
            </button>
          </div>

          {/* Goal create form */}
          <AnimatePresence>
            {showGoalForm && (
              <motion.form
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                onSubmit={handleCreateGoal}
                className="overflow-hidden bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
              >
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Goal Title *</label>
                  <input
                    id="goal-title-input"
                    type="text"
                    required
                    placeholder="e.g. Master React 19 Core Fundamentals"
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 rounded-lg text-sm font-semibold focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Deadline Target</label>
                    <input
                      id="goal-deadline-input"
                      type="date"
                      value={goalDeadline}
                      onChange={(e) => setGoalDeadline(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 rounded-lg text-sm font-semibold focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 block pt-1 leading-relaxed">
                      Pro-tip: Keep your goals focused. Break them into milestones.
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Milestones (One milestone per line) *</label>
                  <textarea
                    id="goal-milestones-textarea"
                    required
                    placeholder="e.g. Complete React Hooks Course&#10;Finish 3 build projects&#10;Conduct code review with mentor"
                    value={milestonesText}
                    onChange={(e) => setMilestonesText(e.target.value)}
                    className="w-full h-20 p-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 rounded-lg text-sm font-semibold focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="submit"
                    disabled={submittingGoal}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl uppercase tracking-wider transition-colors flex items-center space-x-1.5 disabled:opacity-50 cursor-pointer border border-transparent dark:border-indigo-500"
                  >
                    {submittingGoal && <Loader size={12} className="animate-spin" />}
                    <span>Save Goal Matrix</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Goals List */}
          <div className="space-y-4">
            {goals.length === 0 ? (
              <div className="py-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm">
                <Target size={32} className="mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">No active goals</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-1">Set a high-level target to direct focus</p>
              </div>
            ) : (
              goals.map((goal) => (
                <div key={goal.id} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 p-6 space-y-4 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm leading-snug">{goal.title}</h4>
                      {goal.deadline && (
                        <div className="flex items-center space-x-1 text-xs text-slate-400 dark:text-slate-500 font-mono mt-1">
                          <Calendar size={12} />
                          <span>Target: {new Date(goal.deadline).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                    <button
                      id={`delete-goal-${goal.id}`}
                      onClick={() => onDeleteGoal(goal.id)}
                      className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* Progress bar visualizer */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] uppercase font-bold tracking-wider font-mono">
                      <span className="text-slate-400 dark:text-slate-500">Total Completion Progress</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">{goal.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Milestones list checkboxes */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <h5 className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase font-mono">
                      Incremental milestones
                    </h5>
                    <div className="space-y-1.5">
                      {goal.milestones.map((milestone) => (
                        <div 
                          key={milestone.id}
                          onClick={() => handleToggleMilestone(goal.id, milestone.id, milestone.completed)}
                          className={`flex items-center space-x-2.5 p-2.5 rounded-xl border transition-all cursor-pointer ${
                            milestone.completed 
                              ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-100/50 dark:border-emerald-900/30 text-slate-400 dark:text-slate-500' 
                              : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-300 hover:border-slate-350 dark:hover:border-slate-750'
                          }`}
                        >
                          <input
                            id={`milestone-checkbox-${milestone.id}`}
                            type="checkbox"
                            checked={milestone.completed}
                            onChange={() => {}} // toggled via wrapper div
                            className="rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer bg-white dark:bg-slate-900"
                          />
                          <span className={`text-xs ${milestone.completed ? 'line-through text-slate-450 dark:text-slate-500 font-medium' : 'font-semibold'}`}>
                            {milestone.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>

        {/* Habits Consistency Panel */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Flame className="text-slate-800 dark:text-slate-100" size={20} />
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-md tracking-tight">Consistency Habits</h3>
            </div>
            <button
              id="toggle-habit-form-btn"
              onClick={() => setShowHabitForm(!showHabitForm)}
              className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900 px-4 py-1.5 rounded-full hover:bg-indigo-50 dark:hover:bg-indigo-950/25 transition-all flex items-center space-x-1 cursor-pointer"
            >
              <Plus size={13} />
              <span>{showHabitForm ? 'Close' : 'Add Habit'}</span>
            </button>
          </div>

          {/* Habit creation form */}
          <AnimatePresence>
            {showHabitForm && (
              <motion.form
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                onSubmit={handleCreateHabit}
                className="overflow-hidden bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
              >
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Habit Name *</label>
                  <input
                    id="habit-title-input"
                    type="text"
                    required
                    placeholder="e.g. 15-Minute Inbox Zero"
                    value={habitTitle}
                    onChange={(e) => setHabitTitle(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 rounded-lg text-sm font-semibold focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Frequency Interval</label>
                  <div className="flex space-x-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
                    {(['Daily', 'Weekly'] as const).map((freq) => (
                      <button
                        key={freq}
                        type="button"
                        onClick={() => setHabitFrequency(freq)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          habitFrequency === freq 
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' 
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-450 dark:hover:text-slate-200'
                        }`}
                      >
                        {freq}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="submit"
                    disabled={submittingHabit}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl uppercase tracking-wider transition-colors flex items-center space-x-1.5 disabled:opacity-50 cursor-pointer border border-transparent dark:border-indigo-500"
                  >
                    {submittingHabit && <Loader size={12} className="animate-spin" />}
                    <span>Save Routine</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Habits List */}
          <div className="space-y-3">
            {habits.length === 0 ? (
              <div className="py-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm">
                <Flame size={32} className="mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">No active routines</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-1">Log habits to sustain long-term focus</p>
              </div>
            ) : (
              habits.map((habit) => {
                const todayStr = new Date().toISOString().split('T')[0];
                const isCompletedToday = habit.lastCompleted === todayStr;

                return (
                  <div 
                    key={habit.id}
                    className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 p-5 flex items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                        <span className="text-[9px] font-bold font-mono tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-550 dark:text-slate-400 uppercase">
                          {habit.frequency}
                        </span>
                        {habit.streak > 0 && (
                          <span className="text-[9px] font-bold font-mono tracking-wider px-2 py-0.5 rounded-md bg-amber-500/10 dark:bg-amber-500/15 text-amber-650 dark:text-amber-400 flex items-center space-x-0.5 uppercase">
                            <Flame size={10} className="fill-amber-500 text-amber-550" />
                            <span>{habit.streak} day streak</span>
                          </span>
                        )}
                      </div>
                      <h4 className={`text-sm font-bold text-slate-800 dark:text-slate-200 truncate ${isCompletedToday ? 'line-through text-slate-450 dark:text-slate-500' : ''}`}>
                        {habit.title}
                      </h4>
                    </div>

                    <div className="flex items-center space-x-2.5 shrink-0">
                      {/* Check habit toggle button */}
                      <button
                        id={`toggle-habit-${habit.id}`}
                        onClick={() => onToggleHabit(habit.id)}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border cursor-pointer ${
                          isCompletedToday
                            ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-150 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-extrabold'
                            : 'bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-extrabold'
                        }`}
                      >
                        {isCompletedToday ? 'Complete ✓' : 'Log Routine'}
                      </button>

                      {/* Delete habit */}
                      <button
                        id={`delete-habit-${habit.id}`}
                        onClick={() => onDeleteHabit(habit.id)}
                        className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
