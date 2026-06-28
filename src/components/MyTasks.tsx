import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  CheckCircle, 
  Calendar, 
  Clock, 
  ShieldAlert, 
  ChevronDown, 
  ChevronUp, 
  Mic, 
  MicOff, 
  Sparkles, 
  Search,
  CheckCircle2,
  ListTodo,
  Info,
  Loader
} from 'lucide-react';
import { Task, Subtask } from '../types';

interface MyTasksProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id' | 'createdDate' | 'aiPriority' | 'urgencyScore' | 'riskPercentage' | 'riskExplanation' | 'subtasks' | 'aiRecommendations' | 'status'>) => Promise<any>;
  onUpdateTask: (id: string, updates: Partial<Task>) => Promise<any>;
  onDeleteTask: (id: string) => Promise<any>;
  selectedTaskFromMain?: Task | null;
  onCloseSelectedTask?: () => void;
}

export default function MyTasks({ 
  tasks, 
  onAddTask, 
  onUpdateTask, 
  onDeleteTask,
  selectedTaskFromMain = null,
  onCloseSelectedTask
}: MyTasksProps) {
  // Navigation & Filter states
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Completed'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Expandable task state (tracks IDs of expanded task cards)
  const [expandedTasks, setExpandedTasks] = useState<Record<string, boolean>>(
    selectedTaskFromMain ? { [selectedTaskFromMain.id]: true } : {}
  );

  // New task form states
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<string>('Study');
  const [deadline, setDeadline] = useState<string>('');
  const [estimatedHours, setEstimatedHours] = useState<string>('2');
  const [importance, setImportance] = useState<'Low' | 'Medium' | 'High'>('Medium');
  
  // Voice Input states
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [voiceSandboxText, setVoiceSandboxText] = useState<string>('');
  const [showVoiceModal, setShowVoiceModal] = useState<boolean>(false);
  const [parsingVoice, setParsingVoice] = useState<boolean>(false);
  const [submittingTask, setSubmittingTask] = useState<boolean>(false);

  const toggleTaskExpanded = (id: string) => {
    setExpandedTasks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !deadline) return;

    setSubmittingTask(true);
    try {
      await onAddTask({
        title,
        description,
        category,
        deadline,
        estimatedHours: Number(estimatedHours) || 1,
        importance
      });
      // Reset form
      setTitle('');
      setDescription('');
      setCategory('Study');
      setDeadline('');
      setEstimatedHours('2');
      setImportance('Medium');
      setShowAddForm(false);
    } catch (err) {
      console.error("Failed to create task", err);
    } finally {
      setSubmittingTask(false);
    }
  };

  // Interactive subtask management states
  const [editingSubtaskId, setEditingSubtaskId] = useState<string | null>(null);
  const [editingSubtaskTitle, setEditingSubtaskTitle] = useState<string>('');
  const [newSubtaskTitle, setNewSubtaskTitle] = useState<Record<string, string>>({});
  const [regeneratingTaskId, setRegeneratingTaskId] = useState<string | null>(null);

  const handleToggleSubtask = async (taskId: string, subtaskId: string, currentCompleted: boolean) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedSubtasks = task.subtasks.map(s => 
      s.id === subtaskId ? { ...s, completed: !currentCompleted } : s
    );

    // If all subtasks are completed, check if we should encourage task completion or keep pending
    await onUpdateTask(taskId, { subtasks: updatedSubtasks });
  };

  const handleDeleteSubtask = async (taskId: string, subtaskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedSubtasks = task.subtasks.filter(s => s.id !== subtaskId);
    await onUpdateTask(taskId, { subtasks: updatedSubtasks });
  };

  const handleCreateSubtask = async (taskId: string, titleStr: string) => {
    if (!titleStr.trim()) return;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const newSub: Subtask = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: titleStr.trim(),
      completed: false
    };

    const updatedSubtasks = [...task.subtasks, newSub];
    await onUpdateTask(taskId, { subtasks: updatedSubtasks });
    
    // Clear the input
    setNewSubtaskTitle(prev => ({ ...prev, [taskId]: '' }));
  };

  const handleSaveSubtaskEdit = async (taskId: string, subtaskId: string) => {
    if (!editingSubtaskTitle.trim()) return;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedSubtasks = task.subtasks.map(s => 
      s.id === subtaskId ? { ...s, title: editingSubtaskTitle.trim() } : s
    );

    await onUpdateTask(taskId, { subtasks: updatedSubtasks });
    setEditingSubtaskId(null);
    setEditingSubtaskTitle('');
  };

  const handleRegenerateSubtasks = async (taskId: string) => {
    setRegeneratingTaskId(taskId);
    try {
      const res = await fetch(`/api/tasks/${taskId}/decompose`, { method: 'POST' });
      if (!res.ok) throw new Error("Decomposition failed");
      const updatedTask = await res.json();
      await onUpdateTask(taskId, { subtasks: updatedTask.subtasks });
    } catch (err) {
      console.error("Failed to regenerate subtasks with AI", err);
    } finally {
      setRegeneratingTaskId(null);
    }
  };

  const handleToggleTaskStatus = async (taskId: string, currentStatus: 'Pending' | 'Completed') => {
    const newStatus = currentStatus === 'Pending' ? 'Completed' : 'Pending';
    await onUpdateTask(taskId, { status: newStatus });
  };

  // Browser Speech Recognition or fallbacks
  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      // Speech recognition not supported in iframe/browser natively. Open our gorgeous textbox simulation modal instead.
      setShowVoiceModal(true);
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      setIsRecording(true);
    };

    rec.onresult = async (event: any) => {
      const speechToText = event.results[0][0].transcript;
      await parseVoiceTranscription(speechToText);
    };

    rec.onerror = (e: any) => {
      console.warn("Speech API error, fall backing to manual simulation:", e);
      setShowVoiceModal(true);
    };

    rec.onend = () => {
      setIsRecording(false);
    };

    rec.start();
  };

  const parseVoiceTranscription = async (textStr: string) => {
    setParsingVoice(true);
    try {
      const res = await fetch('/api/ai/voice-parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcription: textStr })
      });
      const data = await res.json();
      
      // Prefill fields with parsed AI metadata
      setTitle(data.title || '');
      setDescription(data.description || '');
      setCategory(data.category || 'Study');
      setDeadline(data.deadline || '');
      setEstimatedHours(String(data.estimatedHours || '2'));
      setImportance(data.importance || 'Medium');
      
      setShowAddForm(true);
      setShowVoiceModal(false);
    } catch (e) {
      console.error(e);
    } finally {
      setParsingVoice(false);
    }
  };

  const categories = ['All', 'Study', 'Work', 'Personal', 'Health'];

  const filteredTasks = tasks.filter(task => {
    const matchesFilter = 
      filter === 'All' ? true : 
      filter === 'Pending' ? task.status === 'Pending' : 
      task.status === 'Completed';

    const matchesCategory = 
      categoryFilter === 'All' ? true : 
      task.category === categoryFilter;

    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesCategory && matchesSearch;
  });

  const getRiskColor = (pct: number) => {
    if (pct >= 70) return 'text-rose-600 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/30';
    if (pct >= 40) return 'text-amber-600 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/30';
    return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30';
  };

  const getPriorityColor = (prio: 'Low' | 'Medium' | 'High') => {
    if (prio === 'High') return 'bg-rose-500 text-rose-50';
    if (prio === 'Medium') return 'bg-amber-500 text-amber-50';
    return 'bg-indigo-500 text-indigo-50';
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">My Tasks</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mt-1">
            Real-time deadline risk prediction and subtask breakdown.
          </p>
        </div>

        {/* Shortcuts / Quick Action controls */}
        <div className="flex items-center space-x-3 shrink-0">
          <button
            id="voice-input-btn"
            onClick={startSpeechRecognition}
            className="flex items-center space-x-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-705 text-white font-bold text-xs rounded-xl uppercase tracking-wider shadow-sm transition-all cursor-pointer border border-transparent dark:border-slate-700"
          >
            <Mic size={14} className={isRecording ? 'animate-bounce text-rose-500' : ''} />
            <span>{isRecording ? 'Listening...' : 'Voice Task Input'}</span>
          </button>
          
          <button
            id="toggle-add-form-btn"
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center space-x-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl uppercase tracking-wider shadow-sm transition-all cursor-pointer"
          >
            <Plus size={14} />
            <span>{showAddForm ? 'Close Form' : 'New Task'}</span>
          </button>
        </div>
      </div>

      {/* Interactive voice recognition simulator sandbox */}
      {showVoiceModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-55">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-xl space-y-4 transition-colors duration-300">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <Sparkles size={18} className="text-indigo-500" />
                <h3 className="font-bold text-neutral-900 dark:text-slate-100 tracking-tight">Voice Transcription Input</h3>
              </div>
              <button 
                onClick={() => setShowVoiceModal(false)}
                className="text-neutral-400 hover:text-neutral-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer text-xl"
              >
                &times;
              </button>
            </div>
            
            <p className="text-xs text-neutral-500 dark:text-slate-400 leading-relaxed font-sans font-medium">
              Since Web Speech API access may require direct browser focus, you can either speak into your microphone or simulate typing a voiced task block to let the Gemini parser decompose it automatically:
            </p>

            <textarea
              id="voice-sandbox-textarea"
              placeholder="e.g. Study advanced computer networks with exam tomorrow morning at 9am, estimated prep is 5 hours, priority is high."
              value={voiceSandboxText}
              onChange={(e) => setVoiceSandboxText(e.target.value)}
              className="w-full h-24 p-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-sans focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-medium"
            />

            <div className="flex justify-end space-x-2 pt-2">
              <button
                id="voice-modal-close"
                onClick={() => setShowVoiceModal(false)}
                className="px-4 py-2 bg-neutral-100 dark:bg-slate-800 text-neutral-800 dark:text-slate-200 hover:bg-neutral-200 dark:hover:bg-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="voice-modal-submit"
                onClick={() => parseVoiceTranscription(voiceSandboxText)}
                disabled={parsingVoice || !voiceSandboxText}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl uppercase tracking-wider transition-colors flex items-center space-x-1 disabled:opacity-50 cursor-pointer"
              >
                {parsingVoice ? (
                  <>
                    <Loader size={14} className="animate-spin" />
                    <span>Decomposing spoken input...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={14} />
                    <span>Execute Gemini Parse</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Task Creation Form (collapsible) */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleCreateTask}
            className="overflow-hidden bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
          >
            <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <Sparkles size={16} className="text-indigo-500" />
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 font-sans">
                Create Intelligent Task (Auto-Analyzed by AI)
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 font-sans uppercase tracking-wider">Task Name *</label>
                <input
                  id="task-title-input"
                  type="text"
                  required
                  placeholder="e.g. CS101 Final Project Report"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 font-sans uppercase tracking-wider">Category</label>
                <select
                  id="task-category-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 text-slate-950 dark:text-slate-105 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium"
                >
                  <option value="Study" className="dark:bg-slate-800">Study</option>
                  <option value="Work" className="dark:bg-slate-800">Work</option>
                  <option value="Personal" className="dark:bg-slate-800">Personal</option>
                  <option value="Health" className="dark:bg-slate-800">Health</option>
                </select>
              </div>

              <div className="md:col-span-3 space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 font-sans uppercase tracking-wider">Task Details / Resources</label>
                <textarea
                  id="task-desc-input"
                  placeholder="Add specific URLs, grades percentage, key notes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full h-20 p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 font-sans uppercase tracking-wider">Deadline Date & Time *</label>
                <input
                  id="task-deadline-input"
                  type="datetime-local"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 font-sans uppercase tracking-wider">Estimated Hours Work *</label>
                <input
                  id="task-est-hours-input"
                  type="number"
                  min="0.5"
                  step="0.5"
                  required
                  placeholder="e.g. 4.5"
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 font-sans uppercase tracking-wider">User Importance</label>
                <div className="flex space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                  {(['Low', 'Medium', 'High'] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setImportance(level)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        importance === level 
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' 
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-250 text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="submit-task-btn"
                type="submit"
                disabled={submittingTask}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl uppercase tracking-wider transition-colors flex items-center space-x-1.5 disabled:opacity-50 cursor-pointer"
              >
                {submittingTask ? (
                  <>
                    <Loader size={14} className="animate-spin" />
                    <span>Gemini analyzing buffers...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={14} />
                    <span>Run AI Analysis & Save</span>
                  </>
                )}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Search, Status, and Category Filters Header */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between pb-2">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <span className="absolute left-3 top-2.5 text-neutral-400">
            <Search size={16} />
          </span>
          <input
            id="task-search-input"
            type="text"
            placeholder="Search active objectives..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium"
          />
        </div>

        {/* Tab & Category selectors */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status filters */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {(['All', 'Pending', 'Completed'] as const).map((tab) => (
              <button
                key={tab}
                id={`filter-${tab.toLowerCase()}`}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                  filter === tab 
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Category Dropdown Filter */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                  categoryFilter === cat 
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Task List Grid */}
      {filteredTasks.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm transition-colors duration-300">
          <ListTodo size={40} className="mx-auto text-slate-300 dark:text-slate-650 mb-2" />
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">No matching tasks found</p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-1 font-semibold">Create an objective or adjust your filter presets</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map((task) => {
            const isExpanded = !!expandedTasks[task.id];
            const deadlineDate = new Date(task.deadline);
            const isOverdue = deadlineDate.getTime() < Date.now();

            return (
              <motion.div
                key={task.id}
                layout
                id={`task-card-${task.id}`}
                className={`bg-white dark:bg-slate-900 rounded-3xl border transition-all duration-200 ${
                  isExpanded ? 'shadow-sm border-slate-300 dark:border-slate-700' : 'hover:border-slate-300 dark:hover:border-slate-700 border-slate-200 dark:border-slate-800'
                }`}
              >
                {/* Main Header Row */}
                <div 
                  onClick={() => toggleTaskExpanded(task.id)}
                  className="p-5 flex items-center justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="flex items-center space-x-3.5 min-w-0 flex-1">
                    <button
                      id={`toggle-task-status-${task.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleTaskStatus(task.id, task.status);
                      }}
                      className="shrink-0 text-slate-300 dark:text-slate-600 hover:text-indigo-500 transition-colors cursor-pointer"
                    >
                      {task.status === 'Completed' ? (
                        <CheckCircle2 size={22} className="text-emerald-500 dark:text-emerald-450 fill-emerald-100 dark:fill-emerald-950/20" />
                      ) : (
                        <div className="w-5.5 h-5.5 border-2 border-slate-300 dark:border-slate-700 rounded-full hover:border-indigo-500 dark:hover:border-indigo-400" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center space-x-2 mb-1 flex-wrap gap-y-1">
                        <span className="text-[9px] font-bold font-mono tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-750 dark:text-slate-300 uppercase">
                          {task.category}
                        </span>
                        <span className={`text-[9px] font-bold font-mono tracking-wider px-2 py-0.5 rounded-md uppercase ${getPriorityColor(task.importance)}`}>
                          {task.importance} Prio
                        </span>
                        {isOverdue && task.status === 'Pending' && (
                           <span className="text-[9px] font-bold font-mono tracking-wider px-2 py-0.5 rounded-md bg-rose-600 dark:bg-rose-500 text-rose-50 dark:text-white uppercase animate-pulse">
                            Overdue
                          </span>
                        )}
                      </div>
                      <h4 className={`text-sm font-bold text-slate-800 dark:text-slate-100 truncate ${task.status === 'Completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                        {task.title}
                      </h4>
                      {task.subtasks && task.subtasks.length > 0 && (
                        <div className="flex items-center space-x-2 mt-2">
                          <div className="w-16 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden border border-slate-250/30 dark:border-slate-700">
                            <div 
                              className="bg-emerald-500 dark:bg-emerald-450 h-full rounded-full transition-all duration-300" 
                              style={{ width: `${Math.round((task.subtasks.filter(s => s.completed).length / task.subtasks.length) * 105) > 100 ? 100 : Math.round((task.subtasks.filter(s => s.completed).length / task.subtasks.length) * 100)}%` }}
                            />
                          </div>
                          <span className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider">
                            {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length} Checkpoints
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Side: Risk Metric badge */}
                  <div className="flex items-center space-x-4 shrink-0">
                    <div className="text-right">
                      {task.status === 'Pending' ? (
                        <>
                          <div className={`text-xs font-black font-mono px-2.5 py-1 rounded-md border tracking-wider ${getRiskColor(task.riskPercentage)}`}>
                            {task.riskPercentage}% Risk
                          </div>
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono block mt-1 uppercase tracking-wider font-bold">
                            {task.estimatedHours}h estimated
                          </span>
                        </>
                      ) : (
                        <div className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 font-mono uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 px-2.5 py-1 rounded-md">
                          Completed ✓
                        </div>
                      )}
                    </div>
                    {isExpanded ? <ChevronUp size={16} className="text-slate-400 dark:text-slate-500" /> : <ChevronDown size={16} className="text-slate-400 dark:text-slate-500" />}
                  </div>
                </div>

                {/* Expanded Details Row */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-slate-100 dark:border-slate-800 overflow-hidden bg-slate-50/50 dark:bg-slate-950/20"
                    >
                      <div className="p-5 space-y-5">
                        
                        {/* Description & Deadlines */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="md:col-span-2 space-y-1.5">
                            <h5 className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase font-mono">Objective description</h5>
                            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans whitespace-pre-line font-medium">
                              {task.description || "No description provided."}
                            </p>
                          </div>
                          <div className="space-y-2 p-4 bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-150 dark:border-slate-800">
                            <h5 className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase font-mono">Deadlines Details</h5>
                            <div className="space-y-1 text-xs font-semibold">
                              <div className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-400">
                                <Calendar size={13} />
                                <span>{new Date(task.deadline).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-400">
                                <Clock size={13} />
                                <span>{new Date(task.deadline).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                              </div>
                              {task.status === 'Pending' && (
                                <div className="text-[10px] font-black text-rose-500 dark:text-rose-400 font-mono pt-1 uppercase tracking-wider">
                                  Urgency Score: {task.urgencyScore}/100
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* AI Risk Explanation */}
                        {task.status === 'Pending' && task.riskExplanation && (
                          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-xl text-xs space-y-1 transition-colors duration-250">
                            <div className="flex items-center space-x-1.5 text-rose-700 dark:text-rose-300 font-bold">
                              <ShieldAlert size={14} />
                              <span className="font-sans">AI Deadline Buffer Prediction</span>
                            </div>
                            <p className="text-slate-700 dark:text-slate-300 font-sans font-medium leading-relaxed">
                              {task.riskExplanation}
                            </p>
                          </div>
                        )}

                        {/* Interactive Task Breakdown (Subtasks list) */}
                        <div className="space-y-3.5">
                          <div className="flex items-center justify-between">
                            <h5 className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase font-mono flex items-center space-x-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping"></span>
                              <span>AI Decomposed Action Checkpoints</span>
                            </h5>

                            {/* AI Regenerate Trigger */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRegenerateSubtasks(task.id);
                              }}
                              disabled={regeneratingTaskId === task.id}
                              className="flex items-center space-x-1 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-md border border-indigo-150 dark:border-indigo-900/40 disabled:opacity-50 transition-all cursor-pointer"
                            >
                              {regeneratingTaskId === task.id ? (
                                <>
                                  <Loader size={10} className="animate-spin" />
                                  <span>Regenerating...</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles size={10} />
                                  <span>Regenerate with AI</span>
                                </>
                              )}
                            </button>
                          </div>

                          {task.subtasks.length === 0 ? (
                            <div className="p-4 text-center bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-2xl">
                              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">No subtasks generated. Create a checkpoint below or click "Regenerate with AI".</p>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                              {task.subtasks.map((sub) => {
                                const isEditingThis = editingSubtaskId === sub.id;
                                return (
                                  <div 
                                    key={sub.id}
                                    onClick={() => {
                                      if (!isEditingThis) {
                                        handleToggleSubtask(task.id, sub.id, sub.completed);
                                      }
                                    }}
                                    className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group ${
                                      sub.completed 
                                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-100/80 dark:border-emerald-900/30 text-slate-400 dark:text-slate-500 shadow-xs' 
                                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-slate-350 dark:hover:border-slate-700 shadow-xs'
                                    }`}
                                  >
                                    <div className="flex items-center space-x-2.5 flex-1 min-w-0 mr-2">
                                      <input
                                        id={`checkbox-${sub.id}`}
                                        type="checkbox"
                                        checked={sub.completed}
                                        readOnly
                                        className="rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer bg-white dark:bg-slate-850"
                                      />
                                      {isEditingThis ? (
                                        <input
                                          type="text"
                                          value={editingSubtaskTitle}
                                          onClick={(e) => e.stopPropagation()}
                                          onChange={(e) => setEditingSubtaskTitle(e.target.value)}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                              handleSaveSubtaskEdit(task.id, sub.id);
                                            } else if (e.key === 'Escape') {
                                              setEditingSubtaskId(null);
                                            }
                                          }}
                                          autoFocus
                                          className="text-xs font-semibold border-b border-indigo-500 focus:outline-none w-full bg-transparent text-slate-800 dark:text-slate-200 py-0.5"
                                        />
                                      ) : (
                                        <span className={`text-xs truncate ${sub.completed ? 'line-through text-slate-450 dark:text-slate-500 font-medium' : 'font-semibold text-slate-700 dark:text-slate-300'}`}>
                                          {sub.title}
                                        </span>
                                      )}
                                    </div>

                                    {/* Action buttons (Edit/Delete) */}
                                    <div className="flex items-center space-x-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                      {isEditingThis ? (
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleSaveSubtaskEdit(task.id, sub.id);
                                          }}
                                          className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300"
                                        >
                                          Save
                                        </button>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setEditingSubtaskId(sub.id);
                                            setEditingSubtaskTitle(sub.title);
                                          }}
                                          className="text-[10px] font-bold text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                                          title="Rename checkpoint"
                                        >
                                          Rename
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteSubtask(task.id, sub.id);
                                        }}
                                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                                        title="Delete checkpoint"
                                      >
                                        <Trash2 size={11} />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Quick Add Form for subtasks */}
                          <div className="pt-2">
                            <form 
                              onSubmit={(e) => {
                                e.preventDefault();
                                handleCreateSubtask(task.id, newSubtaskTitle[task.id] || '');
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center space-x-2"
                            >
                              <input
                                type="text"
                                placeholder="Create dynamic subtask milestone..."
                                value={newSubtaskTitle[task.id] || ''}
                                onChange={(e) => setNewSubtaskTitle(prev => ({ ...prev, [task.id]: e.target.value }))}
                                className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-semibold placeholder-slate-450 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                              />
                              <button
                                type="submit"
                                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl uppercase tracking-wider shadow-sm transition-all cursor-pointer shrink-0 border border-transparent dark:border-indigo-500"
                              >
                                Add Step
                              </button>
                            </form>
                          </div>
                        </div>

                        {/* AI Action Recommendations */}
                        {task.status === 'Pending' && task.aiRecommendations && task.aiRecommendations.length > 0 && (
                          <div className="space-y-1.5">
                            <h5 className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase font-mono">
                              Tactical Recommendations
                            </h5>
                            <ul className="space-y-1.5">
                              {task.aiRecommendations.map((rec, idx) => (
                                <li key={idx} className="text-xs text-slate-650 dark:text-slate-300 flex items-start space-x-2">
                                  <span className="text-indigo-500 font-bold mt-0.5 shrink-0">•</span>
                                  <span className="leading-relaxed font-semibold">{rec}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Footer actions inside expanded drawer */}
                        <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
                          <button
                            id={`delete-task-btn-${task.id}`}
                            onClick={() => onDeleteTask(task.id)}
                            className="flex items-center space-x-1.5 px-4 py-2 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-500 hover:text-rose-600 dark:hover:text-rose-450 border border-transparent hover:border-rose-100 dark:hover:border-rose-900/30 rounded-xl text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer"
                          >
                            <Trash2 size={13} />
                            <span>Delete Objective</span>
                          </button>
                        </div>

                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
