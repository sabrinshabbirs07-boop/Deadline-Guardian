import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  Sun, 
  Moon, 
  Laptop, 
  Bell, 
  Bot, 
  Clock, 
  Target, 
  Lock, 
  Database, 
  Zap, 
  Info, 
  Check, 
  AlertTriangle, 
  Trash2, 
  Download, 
  Upload, 
  Sparkles, 
  ShieldAlert, 
  FileText,
  Clock3,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import Logo from './Logo';

interface SettingsProps {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  onClearTasks?: () => Promise<void>;
  onClearGoalsAndHabits?: () => Promise<void>;
  onClearAllData?: () => Promise<void>;
}

interface SettingsState {
  profile: {
    name: string;
    avatar: string; // Base64 or preset identifier
    workMode: 'Student' | 'Professional' | 'Entrepreneur';
  };
  appearance: {
    themeMode: 'light' | 'dark' | 'system';
  };
  notifications: {
    deadlineReminders: boolean;
    deadlineHours: number;
    highRiskAlerts: boolean;
    dailyReminders: boolean;
    aiRecommendations: boolean;
  };
  ai: {
    suggestionLevel: 'Minimal' | 'Balanced' | 'Detailed';
    planningSuggestions: boolean;
    productivityTips: boolean;
    deadlineWarnings: boolean;
  };
  productivity: {
    workStart: string;
    workEnd: string;
    dailyTaskLimit: number;
    focusDuration: number;
    breakDuration: number;
  };
  goals: {
    trackingMethod: 'milestones' | 'tasks' | 'manual';
    progressStyle: 'linear' | 'weighted' | 'momentum';
    weeklyReminders: boolean;
    reminderDay: string;
  };
  privacy: {
    dataStorage: 'local' | 'synced' | 'encrypted';
    anonymousTelemetry: boolean;
  };
  productivityMode: 'focus' | 'planning' | 'emergency';
}

const DEFAULT_SETTINGS: SettingsState = {
  profile: {
    name: 'Productive Champion',
    avatar: 'avatar1',
    workMode: 'Professional',
  },
  appearance: {
    themeMode: 'dark',
  },
  notifications: {
    deadlineReminders: true,
    deadlineHours: 2,
    highRiskAlerts: true,
    dailyReminders: true,
    aiRecommendations: true,
  },
  ai: {
    suggestionLevel: 'Balanced',
    planningSuggestions: true,
    productivityTips: true,
    deadlineWarnings: true,
  },
  productivity: {
    workStart: '09:00',
    workEnd: '18:00',
    dailyTaskLimit: 5,
    focusDuration: 45,
    breakDuration: 10,
  },
  goals: {
    trackingMethod: 'milestones',
    progressStyle: 'linear',
    weeklyReminders: true,
    reminderDay: 'Monday',
  },
  privacy: {
    dataStorage: 'local',
    anonymousTelemetry: false,
  },
  productivityMode: 'planning',
};

const AVATAR_PRESETS = [
  { id: 'avatar1', gradient: 'from-pink-500 to-rose-500', label: 'Sunset Glow' },
  { id: 'avatar2', gradient: 'from-indigo-500 to-purple-500', label: 'Deep Cosmos' },
  { id: 'avatar3', gradient: 'from-emerald-400 to-teal-600', label: 'Mint Fresh' },
  { id: 'avatar4', gradient: 'from-amber-400 to-orange-500', label: 'Solar Flare' },
  { id: 'avatar5', gradient: 'from-blue-600 to-cyan-500', label: 'Ocean Breeze' },
  { id: 'avatar6', gradient: 'from-violet-600 to-fuchsia-600', label: 'Neon Cyber' },
];

export default function Settings({ 
  theme, 
  setTheme,
  onClearTasks,
  onClearGoalsAndHabits,
  onClearAllData 
}: SettingsProps) {
  const [settings, setSettings] = useState<SettingsState>(() => {
    try {
      const stored = localStorage.getItem('saver_app_settings');
      return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [activeSubTab, setActiveSubTab] = useState<string>('profile');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<string>('');
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);

  // Sync internal appearance setting if global theme is changed from Sidebar
  useEffect(() => {
    if (theme !== settings.appearance.themeMode && settings.appearance.themeMode !== 'system') {
      setSettings(prev => ({
        ...prev,
        appearance: {
          themeMode: theme
        }
      }));
    }
  }, [theme]);

  // Auto-save settings to localStorage on change
  useEffect(() => {
    localStorage.setItem('saver_app_settings', JSON.stringify(settings));
  }, [settings]);

  // Show a temporary toast message
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleUpdateProfile = (field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        [field]: value
      }
    }));
    triggerToast('Profile updated successfully');
  };

  const handleUpdateAppearance = (mode: 'light' | 'dark' | 'system') => {
    setSettings(prev => ({
      ...prev,
      appearance: {
        themeMode: mode
      }
    }));

    if (mode === 'light') {
      setTheme('light');
    } else if (mode === 'dark') {
      setTheme('dark');
    } else {
      // System Default check
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(systemPrefersDark ? 'dark' : 'light');
    }
    triggerToast(`Theme set to ${mode === 'system' ? 'System Default' : mode}`);
  };

  const handleUpdateNotifications = (field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [field]: value
      }
    }));
    triggerToast('Notification preferences updated');
  };

  const handleUpdateAi = (field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      ai: {
        ...prev.ai,
        [field]: value
      }
    }));
    triggerToast('AI recommendations criteria updated');
  };

  const handleUpdateProductivity = (field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      productivity: {
        ...prev.productivity,
        [field]: value
      }
    }));
    triggerToast('Productivity guidelines saved');
  };

  const handleUpdateGoals = (field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      goals: {
        ...prev.goals,
        [field]: value
      }
    }));
    triggerToast('Goal configuration updated');
  };

  const handleUpdatePrivacy = (field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        [field]: value
      }
    }));
    triggerToast('Privacy preferences updated');
  };

  const handleUpdateProductivityMode = (mode: 'focus' | 'planning' | 'emergency') => {
    setSettings(prev => ({
      ...prev,
      productivityMode: mode
    }));
    triggerToast(`Switched into ${mode.toUpperCase()} Productivity Mode`);
  };

  // 8. Data management mock functions
  const handleExportData = async () => {
    try {
      // Gather data from localStorage and backend
      const res = await fetch('/api/tasks');
      const backendTasks = res.ok ? await res.json() : [];
      
      const backupData = {
        app: "Deadline Guardian",
        version: "v1.4.2-PRO",
        timestamp: new Date().toISOString(),
        settings: settings,
        tasks: backendTasks,
        goals: JSON.parse(localStorage.getItem('saver_goals') || '[]'),
        habits: JSON.parse(localStorage.getItem('saver_habits') || '[]'),
      };

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lifesaver_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      triggerToast('All workspaces data exported successfully');
    } catch (err) {
      console.error(err);
      triggerToast('Failed to export data');
    }
  };

  const handleDownloadReport = () => {
    const reportText = `
=========================================================
      DEADLINE GUARDIAN - PRODUCTIVITY REPORT
=========================================================
Generated At: ${new Date().toLocaleString()}
Work Mode: ${settings.profile.workMode}
Target Daily Task Limit: ${settings.productivity.dailyTaskLimit}
Focus Duration: ${settings.productivity.focusDuration} minutes
Break Duration: ${settings.productivity.breakDuration} minutes

Current Focus Mode: ${settings.productivityMode.toUpperCase()}
AI Recommendation Level: ${settings.ai.suggestionLevel}

Recommended Schedule Window: ${settings.productivity.workStart} to ${settings.productivity.workEnd}
=========================================================
Keep calm and carry on. The geometric alignment is operational.
    `;
    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifesaver_productivity_report_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerToast('Productivity report generated and downloaded');
  };

  const handleClearTaskHistory = async () => {
    if (confirm("Are you sure you want to clear your current task history? This is irreversible.")) {
      if (onClearTasks) {
        await onClearTasks();
      } else {
        // Fallback clear endpoints
        try {
          await fetch('/api/tasks', { method: 'DELETE' });
        } catch (e) {
          console.error(e);
        }
      }
      triggerToast('Task database has been cleared');
    }
  };

  const handleClearAIRecommendations = () => {
    if (confirm("Reset current AI schedules and suggestions? This clears history of assistant logs.")) {
      localStorage.removeItem('saver_chat_history');
      triggerToast('All conversational context and recommendations cleared');
    }
  };

  const handleDeleteAllData = async () => {
    if (deleteConfirmation.trim().toUpperCase() !== 'DELETE') {
      alert("Please type 'DELETE' to confirm action.");
      return;
    }

    setIsDeleting(true);
    try {
      localStorage.clear();
      // Hit clear APIs
      await fetch('/api/tasks', { method: 'DELETE' });
      
      if (onClearAllData) {
        await onClearAllData();
      }
      
      setSettings(DEFAULT_SETTINGS);
      setShowDeleteModal(false);
      setDeleteConfirmation('');
      triggerToast('Hard reset successful. All application data wiped clean.');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (e) {
      console.error(e);
      triggerToast('Reset failed');
    } finally {
      setIsDeleting(false);
    }
  };

  // Navigation tabs with icons
  const categories = [
    { id: 'profile', label: '1. Profile Settings', icon: User, desc: 'Manage identity & workflows' },
    { id: 'appearance', label: '2. Appearance', icon: Sun, desc: 'Themes & eye-care modes' },
    { id: 'notifications', label: '3. Notification Rules', icon: Bell, desc: 'Reminders & alerts threshold' },
    { id: 'ai', label: '4. AI Assistant', icon: Bot, desc: 'Custom intelligence parameters' },
    { id: 'productivity', label: '5. Productivity Flow', icon: Clock, desc: 'Daily working hour spans' },
    { id: 'goals', label: '6. Goals Engine', icon: Target, desc: 'Goal tracking parameters' },
    { id: 'privacy', label: '7. Privacy Controls', icon: Lock, desc: 'Telemetry & local preference' },
    { id: 'data', label: '8. Data Actions', icon: Database, desc: 'Export, import & destructive wipe' },
    { id: 'mode', label: '9. Strategic Mode', icon: Zap, desc: 'Calibrate focus thresholds' },
    { id: 'about', label: '10. About Application', icon: Info, desc: 'Metadata & framework release' },
  ];

  return (
    <div className="space-y-8 animate-fade-in relative pb-16">
      
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white dark:bg-indigo-600 border border-slate-800 dark:border-indigo-500 px-5 py-3 rounded-2xl shadow-xl flex items-center space-x-3 animate-slide-up">
          <CheckCircle2 size={16} className="text-emerald-400 dark:text-white" />
          <span className="text-xs font-bold uppercase tracking-wider">{toastMessage}</span>
        </div>
      )}

      {/* Hero Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 rounded-3xl shadow-xs transition-colors duration-300">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Lock size={18} />
            </span>
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase font-display">Control Settings & Presets</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            Fine-tune notification buffers, customize your workspace behavior, and calibrate active intelligence algorithms.
          </p>
        </div>
      </div>

      {/* Main Grid: Category Selector & Category Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Sub-Navigation Pane */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 shadow-xs space-y-1.5 transition-colors duration-300">
          <span className="text-[10px] font-extrabold font-mono tracking-wider text-slate-400 uppercase px-3 block mb-2">Settings Segments</span>
          {categories.map(cat => {
            const Icon = cat.icon;
            const isSelected = activeSubTab === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveSubTab(cat.id)}
                className={`w-full text-left p-3.5 rounded-2xl transition-all cursor-pointer flex items-center space-x-3.5 group select-none ${
                  isSelected 
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white font-bold' 
                    : 'hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-350'
                }`}
              >
                <div className={`p-2 rounded-xl transition-all ${
                  isSelected 
                    ? 'bg-white/10 text-white' 
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                }`}>
                  <Icon size={16} />
                </div>
                <div className="min-w-0">
                  <div className={`text-xs font-black uppercase tracking-wide leading-none ${isSelected ? 'text-white' : 'text-slate-800 dark:text-slate-100'}`}>
                    {cat.label}
                  </div>
                  <div className={`text-[10px] mt-1 truncate ${isSelected ? 'text-indigo-200 dark:text-indigo-100' : 'text-slate-400 dark:text-slate-500'}`}>
                    {cat.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Active Card Panel */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-8 shadow-xs transition-colors duration-300 min-h-[480px]">
          
          {/* 1. PROFILE SETTINGS */}
          {activeSubTab === 'profile' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">👤 Profile Settings</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure user identity and contextual workplace classifications.</p>
              </div>

              {/* Avatar Selector Presets */}
              <div className="space-y-3">
                <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest">Select Personal Colors Indicator</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                  {AVATAR_PRESETS.map(preset => {
                    const isSelected = settings.profile.avatar === preset.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => handleUpdateProfile('avatar', preset.id)}
                        className={`p-1 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden aspect-square flex flex-col items-center justify-center ${
                          isSelected ? 'border-slate-900 dark:border-indigo-500 scale-105' : 'border-transparent hover:scale-102 bg-slate-50 dark:bg-slate-850'
                        }`}
                        title={preset.label}
                      >
                        <div className={`w-10 h-10 rounded-full bg-gradient-to-tr ${preset.gradient} flex items-center justify-center shadow-xs`}>
                          {isSelected && <Check size={16} className="text-white drop-shadow-md" />}
                        </div>
                        <span className="text-[8px] text-slate-500 font-mono font-bold mt-1 uppercase text-center truncate w-full">{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Name text input */}
              <div className="space-y-2">
                <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">Display Alias</label>
                <input
                  type="text"
                  value={settings.profile.name}
                  onChange={(e) => handleUpdateProfile('name', e.target.value)}
                  placeholder="e.g. Productive Champion"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 text-xs font-bold rounded-2xl border border-slate-200 dark:border-slate-800 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              {/* Work mode presets */}
              <div className="space-y-3">
                <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">Current Workflow Target Profile</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { id: 'Student', label: '🎓 Student', desc: 'Focus on coursework blocks and strict test windows.' },
                    { id: 'Professional', label: '💼 Professional', desc: 'SaaS schedules, corporate buffers, and client reviews.' },
                    { id: 'Entrepreneur', label: '🚀 Entrepreneur', desc: 'Continuous dynamic pivots and highly complex load tracks.' }
                  ].map(option => {
                    const isSelected = settings.profile.workMode === option.id;
                    return (
                      <button
                        key={option.id}
                        onClick={() => handleUpdateProfile('workMode', option.id)}
                        className={`p-4 text-left rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected 
                            ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-500 text-slate-900 dark:text-white' 
                            : 'bg-slate-50 dark:bg-slate-850/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <span className="text-xs font-black uppercase tracking-wider">{option.label}</span>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 font-medium leading-relaxed">{option.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 2. APPEARANCE SETTINGS */}
          {activeSubTab === 'appearance' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">🌙 Appearance Settings</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure interface color-ways and active styling modules.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { id: 'light', label: '☀️ Light Theme', icon: Sun, desc: 'High-contrast clean background' },
                  { id: 'dark', label: '🌙 Dark Theme', icon: Moon, desc: 'Eye-friendly twilight dark canvas' },
                  { id: 'system', label: '💻 System Default', icon: Laptop, desc: 'Syncs with operating system schemes' }
                ].map(opt => {
                  const isSelected = settings.appearance.themeMode === opt.id;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleUpdateAppearance(opt.id as any)}
                      className={`p-5 text-left rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 ${
                        isSelected 
                          ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-500 text-slate-900 dark:text-white' 
                          : 'bg-slate-50 dark:bg-slate-850/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <Icon size={18} className={isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'} />
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                      </div>
                      <div>
                        <span className="text-xs font-black uppercase tracking-wider">{opt.label}</span>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-medium leading-relaxed">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Theme toggle preview details */}
              <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <div className="space-y-0.5">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-tight block">Immediate Switch Engine</span>
                  <span className="text-[10px] text-slate-400 font-medium">Toggles theme states right away. No system reboot required.</span>
                </div>
                
                <button
                  onClick={() => handleUpdateAppearance(theme === 'dark' ? 'light' : 'dark')}
                  className="px-3.5 py-1.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-mono text-[10px] font-black uppercase tracking-widest rounded-xl transition-all border border-slate-800"
                >
                  Toggle Theme ({theme.toUpperCase()})
                </button>
              </div>
            </div>
          )}

          {/* 3. NOTIFICATION SETTINGS */}
          {activeSubTab === 'notifications' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">🔔 Notification Settings</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Fine-tune reminder timings and commitment failure alerts.</p>
              </div>

              <div className="space-y-4">
                {[
                  { key: 'deadlineReminders', title: 'Deadline Reminders', desc: 'Warn before individual task deadlines expire' },
                  { key: 'highRiskAlerts', title: 'High-Risk Task Alerts', desc: 'Triggers priority dashboard alerts for critical decay rates' },
                  { key: 'dailyReminders', title: 'Daily Productivity Reminders', desc: 'Prompts morning workload breakdowns and evening summaries' },
                  { key: 'aiRecommendations', title: 'AI Recommendation Logs', desc: 'Notifies when smart planner generates optimized intervals' }
                ].map(row => {
                  const val = (settings.notifications as any)[row.key];
                  return (
                    <div key={row.key} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800/60">
                      <div className="space-y-0.5 pr-4">
                        <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-tight block">{row.title}</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">{row.desc}</span>
                      </div>
                      
                      {/* Checkbox toggle switch */}
                      <button
                        onClick={() => handleUpdateNotifications(row.key, !val)}
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors relative cursor-pointer outline-hidden border ${
                          val ? 'bg-indigo-600 border-indigo-500' : 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        <div 
                          className={`w-3.5 h-3.5 rounded-full bg-white transition-all shadow-xs ${
                            val ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}

                {/* Deadline interval offset setting */}
                <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-indigo-100/50 dark:border-indigo-950/20 space-y-3">
                  <span className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">Deadline Offset Reminder Window</span>
                  <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400">"Remind me prior to deadline rollout by:"</span>
                    <div className="flex items-center space-x-2 shrink-0">
                      <input 
                        type="number" 
                        min={1} 
                        max={48} 
                        value={settings.notifications.deadlineHours}
                        onChange={(e) => handleUpdateNotifications('deadlineHours', parseInt(e.target.value) || 2)}
                        className="w-16 px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 text-xs font-bold text-slate-800 dark:text-slate-100 text-center rounded-xl focus:outline-hidden"
                      />
                      <span className="text-xs font-mono font-extrabold uppercase text-slate-500">Hours</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. AI ASSISTANT PREFERENCES */}
          {activeSubTab === 'ai' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">🤖 AI Assistant Preferences</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Calibrate suggestion depths and behavioral constraints for the Gemini AI model.</p>
              </div>

              {/* Suggestion levels */}
              <div className="space-y-3">
                <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">AI Suggestion Complexity Level</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { id: 'Minimal', label: '⚡ Minimal', desc: 'Shorter notifications, high focus, less explanation overhead.' },
                    { id: 'Balanced', label: '⚖️ Balanced', desc: 'Standard summaries with relevant tactical guidelines.' },
                    { id: 'Detailed', label: '🧠 Detailed', desc: 'Maximum strategic analysis including timeline projections.' }
                  ].map(lvl => {
                    const isSelected = settings.ai.suggestionLevel === lvl.id;
                    return (
                      <button
                        key={lvl.id}
                        onClick={() => handleUpdateAi('suggestionLevel', lvl.id)}
                        className={`p-4 text-left rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected 
                            ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-500 text-slate-900 dark:text-white' 
                            : 'bg-slate-50 dark:bg-slate-850/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <span className="text-xs font-black uppercase tracking-wider">{lvl.label}</span>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 font-medium leading-relaxed">{lvl.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Core focus areas checkboxes */}
              <div className="space-y-3">
                <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">AI Priority Filters</label>
                <div className="space-y-2.5">
                  {[
                    { key: 'planningSuggestions', label: 'Increase scheduling planning suggestions' },
                    { key: 'productivityTips', label: 'Increase focus blocks and productivity optimization tips' },
                    { key: 'deadlineWarnings', label: 'Highlight timeline warnings and risk projections' }
                  ].map(cb => {
                    const checked = (settings.ai as any)[cb.key];
                    return (
                      <button
                        key={cb.key}
                        onClick={() => handleUpdateAi(cb.key, !checked)}
                        className="w-full flex items-center space-x-3 text-left p-3.5 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 cursor-pointer select-none"
                      >
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                          checked ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                        }`}>
                          {checked && <Check size={13} />}
                        </div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{cb.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 5. PRODUCTIVITY PREFERENCES */}
          {activeSubTab === 'productivity' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">📅 Productivity Preferences</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure active intervals for work structures and focus slots.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* Working hours span */}
                <div className="space-y-2.5">
                  <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">Preferred Working Hours Window</label>
                  <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-850 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <input 
                      type="time" 
                      value={settings.productivity.workStart}
                      onChange={(e) => handleUpdateProductivity('workStart', e.target.value)}
                      className="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-hidden w-full text-center"
                    />
                    <span className="text-slate-400 text-xs px-1">to</span>
                    <input 
                      type="time" 
                      value={settings.productivity.workEnd}
                      onChange={(e) => handleUpdateProductivity('workEnd', e.target.value)}
                      className="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-hidden w-full text-center"
                    />
                  </div>
                </div>

                {/* Target daily task threshold */}
                <div className="space-y-2.5">
                  <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">Daily Completed Tasks Target</label>
                  <div className="bg-slate-50 dark:bg-slate-850 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">Tasks limit:</span>
                    <input 
                      type="number"
                      min={1}
                      max={20}
                      value={settings.productivity.dailyTaskLimit}
                      onChange={(e) => handleUpdateProductivity('dailyTaskLimit', parseInt(e.target.value) || 5)}
                      className="w-16 text-center bg-white dark:bg-slate-900 text-xs font-bold py-1.5 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                {/* Focus duration */}
                <div className="space-y-2.5">
                  <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">Focus Session Span (minutes)</label>
                  <div className="bg-slate-50 dark:bg-slate-850 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">Focus Duration:</span>
                    <input 
                      type="number"
                      min={10}
                      max={120}
                      value={settings.productivity.focusDuration}
                      onChange={(e) => handleUpdateProductivity('focusDuration', parseInt(e.target.value) || 45)}
                      className="w-16 text-center bg-white dark:bg-slate-900 text-xs font-bold py-1.5 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                {/* Break duration */}
                <div className="space-y-2.5">
                  <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">Rest Break Span (minutes)</label>
                  <div className="bg-slate-50 dark:bg-slate-850 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">Break Duration:</span>
                    <input 
                      type="number"
                      min={2}
                      max={45}
                      value={settings.productivity.breakDuration}
                      onChange={(e) => handleUpdateProductivity('breakDuration', parseInt(e.target.value) || 10)}
                      className="w-16 text-center bg-white dark:bg-slate-900 text-xs font-bold py-1.5 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 6. GOAL PREFERENCES */}
          {activeSubTab === 'goals' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">🎯 Goal Preferences</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure target calculations and metric tracking options.</p>
              </div>

              {/* Goal tracking style selection */}
              <div className="space-y-2.5">
                <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">Default Tracking Evaluation Method</label>
                <select
                  value={settings.goals.trackingMethod}
                  onChange={(e) => handleUpdateGoals('trackingMethod', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 text-xs font-bold border border-slate-200 dark:border-slate-850 rounded-2xl focus:outline-hidden"
                >
                  <option value="milestones">Milestones Completed (Completed / Total Milestones)</option>
                  <option value="tasks">Related Task Associations (Completed associated tasks)</option>
                  <option value="manual">Manual Dial Percentage (Direct slider override)</option>
                </select>
              </div>

              {/* Progress calculation profile */}
              <div className="space-y-2.5">
                <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">Progress calculation profile style</label>
                <select
                  value={settings.goals.progressStyle}
                  onChange={(e) => handleUpdateGoals('progressStyle', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 text-xs font-bold border border-slate-200 dark:border-slate-850 rounded-2xl focus:outline-hidden"
                >
                  <option value="linear">Linear Scale Calculation (Evenly distributed percentages)</option>
                  <option value="weighted">Weighted Milestones (Heavier scores for later blocks)</option>
                  <option value="momentum">Exponential Momentum Model (Reward streaks and multi-day closures)</option>
                </select>
              </div>

              {/* Weekly goal reminders config */}
              <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight block">Weekly Goal Progress Summary</span>
                  <span className="text-[10px] text-slate-400">Receive summaries of active tracking progress.</span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <select
                    value={settings.goals.reminderDay}
                    disabled={!settings.goals.weeklyReminders}
                    onChange={(e) => handleUpdateGoals('reminderDay', e.target.value)}
                    className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 disabled:opacity-50"
                  >
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>

                  <button
                    onClick={() => handleUpdateGoals('weeklyReminders', !settings.goals.weeklyReminders)}
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors relative cursor-pointer outline-hidden border ${
                      settings.goals.weeklyReminders ? 'bg-indigo-600 border-indigo-500' : 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    <div 
                      className={`w-3.5 h-3.5 rounded-full bg-white transition-all shadow-xs ${
                        settings.goals.weeklyReminders ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* 7. PRIVACY SETTINGS */}
          {activeSubTab === 'privacy' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">🔐 Privacy Settings</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage database storage scopes and assistant telemetry logs.</p>
              </div>

              {/* Select storage scope */}
              <div className="space-y-3">
                <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">Active Data Storage Destination</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { id: 'local', title: '🗄️ Local Cache Only', desc: 'Saves directly on this device.' },
                    { id: 'synced', title: '🌐 Synced Cloud', desc: 'Persists securely in database.' },
                    { id: 'encrypted', title: '🔐 Local Encrypted', desc: 'Saves with browser storage encryption.' }
                  ].map(opt => {
                    const isSelected = settings.privacy.dataStorage === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleUpdatePrivacy('dataStorage', opt.id)}
                        className={`p-4 text-left rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected 
                            ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-500 text-slate-900 dark:text-white' 
                            : 'bg-slate-50 dark:bg-slate-850/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <span className="text-xs font-black uppercase tracking-wider">{opt.title}</span>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 font-medium leading-relaxed">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick action buttons to clear certain tables with alert triggers */}
              <div className="space-y-3">
                <label className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">Database Quick Maintenance</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  <button
                    onClick={handleClearTaskHistory}
                    className="p-4 bg-rose-50/20 hover:bg-rose-50/40 dark:bg-rose-950/10 dark:hover:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 rounded-2xl flex items-center justify-between transition-all cursor-pointer text-left"
                  >
                    <div className="space-y-0.5 pr-4">
                      <span className="text-xs font-black uppercase tracking-wider block">Wipe Task History</span>
                      <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">Delete only task checklists</span>
                    </div>
                    <Trash2 size={16} />
                  </button>

                  <button
                    onClick={handleClearAIRecommendations}
                    className="p-4 bg-indigo-50/20 hover:bg-indigo-50/40 dark:bg-indigo-950/10 dark:hover:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-2xl flex items-center justify-between transition-all cursor-pointer text-left"
                  >
                    <div className="space-y-0.5 pr-4">
                      <span className="text-xs font-black uppercase tracking-wider block">Clear AI Chat history</span>
                      <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">Resets assistant conversational memory</span>
                    </div>
                    <Trash2 size={16} />
                  </button>

                </div>
              </div>
            </div>
          )}

          {/* 8. DATA MANAGEMENT */}
          {activeSubTab === 'data' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">📊 Data Management</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Export backups and manage master data reset parameters.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Export Data Button */}
                <button
                  onClick={handleExportData}
                  className="p-5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 text-left transition-all flex flex-col justify-between space-y-4 cursor-pointer"
                >
                  <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 self-start">
                    <Download size={18} />
                  </div>
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100 block">Export Workspace Backup</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-1 leading-relaxed block">
                      Download full data payload of tasks, goals, habits, and configuration as a .json file.
                    </span>
                  </div>
                </button>

                {/* Productivity Report Button */}
                <button
                  onClick={handleDownloadReport}
                  className="p-5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 text-left transition-all flex flex-col justify-between space-y-4 cursor-pointer"
                >
                  <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 self-start">
                    <FileText size={18} />
                  </div>
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100 block">Download Productivity Summary</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-1 leading-relaxed block">
                      Download a structured text report detailing working hour blocks and target limits.
                    </span>
                  </div>
                </button>

              </div>

              {/* Master Data Destructive Wipe */}
              <div className="p-5 bg-rose-50/10 dark:bg-rose-950/10 rounded-2xl border border-rose-250 dark:border-rose-900/30 flex items-center justify-between flex-wrap gap-4">
                <div className="space-y-0.5">
                  <span className="text-xs font-black text-rose-700 dark:text-rose-400 uppercase tracking-tight block flex items-center gap-1.5">
                    <AlertTriangle size={14} />
                    Master Database hard reset
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Permanently deletes all tasks, schedules, streaks, and customization profiles.</span>
                </div>
                
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-black text-[10px] uppercase tracking-wider rounded-xl cursor-pointer"
                >
                  Hard Reset Workspace
                </button>
              </div>
            </div>
          )}

          {/* 9. PRODUCTIVITY MODE */}
          {activeSubTab === 'mode' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">⚡ Productivity Mode</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Calibrate noise filter levels to optimize active task focus blocks.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { 
                    id: 'focus', 
                    title: '🎯 Focus Mode', 
                    desc: 'Minimal Distractions', 
                    features: ['Silences secondary advice summaries', 'Highlights only current task subtasks', 'Generates 45-min pomodoro sprints'] 
                  },
                  { 
                    id: 'planning', 
                    title: '📅 Planning Mode', 
                    desc: 'Detailed AI Assistance', 
                    features: ['Maximum suggestion levels enabled', 'Weekly workload summaries active', 'Integrates habits & scheduling tracks'] 
                  },
                  { 
                    id: 'emergency', 
                    title: '🚨 Emergency Mode', 
                    desc: 'Immediate Risk Priorities Only', 
                    features: ['Hides long-term buffer lists', 'Maximizes critical timeline alerts', 'Pins risk percentages directly to focus views'] 
                  }
                ].map(modeOpt => {
                  const isSelected = settings.productivityMode === modeOpt.id;
                  return (
                    <button
                      key={modeOpt.id}
                      onClick={() => handleUpdateProductivityMode(modeOpt.id as any)}
                      className={`p-5 text-left rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 ${
                        isSelected 
                          ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-500 text-slate-900 dark:text-white' 
                          : 'bg-slate-50 dark:bg-slate-850/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="w-full">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black uppercase tracking-wider">{modeOpt.title}</span>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                        </div>
                        <span className="text-[9px] font-mono font-bold text-indigo-500 dark:text-indigo-400 uppercase mt-1 block">{modeOpt.desc}</span>
                        
                        <div className="border-t border-slate-250 dark:border-slate-800/80 my-3.5" />
                        
                        <ul className="space-y-1.5">
                          {modeOpt.features.map((f, fIdx) => (
                            <li key={fIdx} className="text-[10px] text-slate-400 dark:text-slate-500 leading-tight flex items-start space-x-1 font-semibold">
                              <span>•</span>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 10. ABOUT SECTION */}
          {activeSubTab === 'about' && (
            <div className="space-y-6 animate-fade-in flex flex-col justify-between h-full min-h-[400px]">
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">ℹ️ About Application</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Productivity systems release metadata and diagnostic tags.</p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center space-x-4">
                    <Logo size={48} />
                    <div>
                      <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">Deadline Guardian</h4>
                      <p className="text-[9px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">VERSION 1.4.2-PRO (Release Build)</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-semibold">
                    An advanced, geometrically aligned commitment tracking system engineered with predictive failure algorithms and real-time risk diagnostic pipelines to completely neutralize task anxiety.
                  </p>

                  <div className="border-t border-slate-200 dark:border-slate-800 pt-4 grid grid-cols-2 gap-4 text-[10px] font-mono text-slate-400 dark:text-slate-500">
                    <div>
                      <span className="font-extrabold uppercase text-slate-400 block">AI Core:</span>
                      <span className="text-slate-850 dark:text-slate-250 font-bold text-xs">Google Gemini SDK</span>
                    </div>
                    <div>
                      <span className="font-extrabold uppercase text-slate-400 block">Frameworks:</span>
                      <span className="text-slate-850 dark:text-slate-250 font-bold text-xs">React 18 & Tailwind</span>
                    </div>
                    <div>
                      <span className="font-extrabold uppercase text-slate-400 block">Status Code:</span>
                      <span className="text-emerald-500 font-bold text-xs flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        SYNCED_SECURE
                      </span>
                    </div>
                    <div>
                      <span className="font-extrabold uppercase text-slate-400 block">Deploy Container:</span>
                      <span className="text-slate-850 dark:text-slate-250 font-bold text-xs">Cloud Run Ingress</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Legal / copyright line */}
              <div className="text-[10px] text-slate-400 dark:text-slate-500 text-center font-mono border-t border-slate-100 dark:border-slate-800 pt-4">
                <span>Deadline Guardian © 2026. Powered by Google AI Studio.</span>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Hard Reset Destroy Confirmation Dialog */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-500">
              <ShieldAlert size={24} className="animate-pulse" />
              <h4 className="text-sm font-black uppercase tracking-wider font-display">Destructive Master Wipe</h4>
            </div>
            
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
              You are about to execute a complete application wipe. This will erase all database items, goals checklists, chat memory feeds, and reset customization states back to defaults.
            </p>

            <div className="p-3 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-800 dark:text-rose-400 text-[10px] font-mono leading-relaxed rounded-2xl">
              ⚠️ Type the word <strong className="font-black bg-white dark:bg-rose-950 px-1.5 py-0.5 rounded-md border border-rose-200 dark:border-rose-900 font-sans uppercase">DELETE</strong> below to finalize action.
            </div>

            <div className="space-y-2">
              <input 
                type="text"
                placeholder="Type DELETE"
                value={deleteConfirmation}
                onChange={(e) => setDeleteConfirmation(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-xs font-black text-center text-slate-800 dark:text-slate-100 rounded-xl focus:outline-hidden"
              />
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmation('');
                }}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAllData}
                disabled={isDeleting || deleteConfirmation.trim().toUpperCase() !== 'DELETE'}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-xs uppercase tracking-wider rounded-xl cursor-pointer flex items-center justify-center space-x-2"
              >
                {isDeleting ? 'Wiping Workspace...' : 'Wipe Clean'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
