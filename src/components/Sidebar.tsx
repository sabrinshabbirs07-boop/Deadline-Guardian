import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Calendar, 
  Target, 
  BarChart3, 
  Bot, 
  ShieldAlert,
  Clock,
  Brain,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
  Settings
} from 'lucide-react';
import Logo from './Logo';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  pendingCount: number;
  criticalCount: number;
  streak: number;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export default function Sidebar({ 
  currentTab, 
  setCurrentTab, 
  pendingCount, 
  criticalCount,
  streak,
  theme,
  setTheme
}: SidebarProps) {
  const [prioritizationOpen, setPrioritizationOpen] = useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'My Tasks', icon: CheckSquare, badge: pendingCount > 0 ? pendingCount : undefined },
    { 
      id: 'prioritization', 
      label: 'AI Prioritization', 
      icon: Brain,
      subItems: [
        { label: 'Critical Tasks', hash: 'critical' },
        { label: 'Recommended Order', hash: 'order' },
        { label: 'Priority Score', hash: 'scores' }
      ]
    },
    { id: 'risk', label: 'Risk Prediction', icon: ShieldAlert, badge: criticalCount > 0 ? criticalCount : undefined },
    { id: 'planner', label: 'AI Planner', icon: Calendar },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'assistant', label: 'AI Assistant', icon: Bot, highlight: true },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSubItemClick = (tabId: string, subItemHash: string) => {
    setCurrentTab(tabId);
    // Smooth scroll to subsection on the page if present
    setTimeout(() => {
      const element = document.getElementById(subItemHash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  };

  return (
    <aside id="sidebar-container" className="w-64 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex flex-col justify-between shrink-0 h-screen sticky top-0 border-r border-slate-200 dark:border-slate-800 select-none transition-colors duration-300">
      {/* Brand & Identity with Geometric Logo */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-950/40">
        <div className="flex items-center gap-3.5">
          <Logo size={36} />
          <div>
            <h1 className="font-extrabold text-xs tracking-wider leading-none uppercase text-slate-900 dark:text-white font-display">Deadline Guardian</h1>
            <p className="text-[8px] text-indigo-500 dark:text-indigo-400 font-mono tracking-widest uppercase mt-1.5 font-bold">Predictive Protection</p>
          </div>
        </div>
      </div>

      {/* Main Navigation Menu */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          const hasSubItems = !!item.subItems;

          return (
            <div key={item.id} className="space-y-0.5">
              <button
                id={`nav-${item.id}`}
                onClick={() => {
                  setCurrentTab(item.id);
                  if (hasSubItems) {
                    setPrioritizationOpen(!prioritizationOpen);
                  }
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-indigo-600 text-white font-black shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-950 dark:hover:text-slate-100'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon size={16} className={isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'} />
                  <span>{item.label}</span>
                </div>
                
                <div className="flex items-center space-x-1.5">
                  {item.badge !== undefined && (
                    <span className={`px-2 py-0.5 text-[9px] font-black font-mono rounded-full border ${
                      isActive 
                        ? 'bg-indigo-700 text-white border-indigo-500' 
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 dark:border-rose-500/30'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                  {hasSubItems && (
                    prioritizationOpen ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />
                  )}
                  {item.id === 'assistant' && !isActive && (
                    <span className="flex h-1.5 w-1.5 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-500"></span>
                    </span>
                  )}
                </div>
              </button>

              {/* Collapsible Nested Sub-menu */}
              {hasSubItems && prioritizationOpen && (
                <div className="pl-8 pr-2 py-1 space-y-1 transition-all duration-300">
                  {item.subItems.map((sub, sIdx) => (
                    <button
                      key={sIdx}
                      onClick={() => handleSubItemClick(item.id, sub.hash)}
                      className="w-full text-left py-1.5 px-2 text-[10px] font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50 rounded-lg transition-colors cursor-pointer block"
                    >
                      • {sub.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Theme Setting Controls & Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20 space-y-3 shrink-0">
        <div className="flex flex-col space-y-2">
          <span className="text-[9px] font-black font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">Theme Settings</span>
          
          <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-950/60 p-1 rounded-2xl border border-slate-200 dark:border-slate-850">
            <button
              onClick={() => setTheme('light')}
              className={`py-2 px-1.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider flex items-center justify-center space-x-1 transition-all cursor-pointer ${
                theme === 'light' 
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/60' 
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-250'
              }`}
            >
              <span>☀️</span>
              <span>Light</span>
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`py-2 px-1.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider flex items-center justify-center space-x-1 transition-all cursor-pointer ${
                theme === 'dark' 
                  ? 'bg-indigo-600 text-white shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <span>🌙</span>
              <span>Dark</span>
            </button>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800/60 flex items-center justify-between text-[9px] text-slate-400 dark:text-slate-500 font-mono">
          <div className="flex items-center space-x-1">
            <Clock size={10} />
            <span>UTC Sync</span>
          </div>
          <span>v1.3-GEO</span>
        </div>
      </div>
    </aside>
  );
}
