import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  Trash2, 
  Zap, 
  Loader,
  MessageCircle,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import { ChatMessage } from '../types';

interface AIAssistantProps {
  chatHistory: ChatMessage[];
  onSendMessage: (message: string) => Promise<any>;
  onClearHistory: () => void;
}

export default function AIAssistant({ 
  chatHistory, 
  onSendMessage, 
  onClearHistory 
}: AIAssistantProps) {
  const [inputText, setInputText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Quick Action prompts
  const quickActions = [
    { label: "What should I work on now?", prompt: "What should I work on now based on my active tasks and their risk levels?" },
    { label: "Create today's plan.", prompt: "Analyze my tasks and habits and create my comprehensive today plan." },
    { label: "How can I complete everything?", prompt: "How can I optimize my remaining hours to complete everything before tomorrow?" }
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;
    
    setInputText('');
    setLoading(true);
    try {
      await onSendMessage(textToSend);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(inputText);
  };

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, loading]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="h-[calc(100vh-6rem)] flex flex-col justify-between"
    >
      {/* Assistant Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-850">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase flex items-center space-x-2">
            <Bot size={22} className="text-indigo-600 dark:text-indigo-400 animate-spin-slow" />
            <span>AI Productivity Assistant</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mt-1">
            Deep conversational planning synced directly with your database.
          </p>
        </div>

        {chatHistory.length > 0 && (
          <button
            id="clear-chat-history-btn"
            onClick={onClearHistory}
            className="flex items-center space-x-1 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer"
          >
            <Trash2 size={13} />
            <span>Reset Feed</span>
          </button>
        )}
      </div>

      {/* Chat Messages viewport */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-6 max-w-lg mx-auto py-12">
            <div className="p-4 bg-indigo-50 dark:bg-indigo-950/45 rounded-full border border-indigo-100 dark:border-indigo-900 text-indigo-500 dark:text-indigo-400 animate-pulse">
              <Bot size={36} />
            </div>
            
            <div className="space-y-2">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 font-sans text-md uppercase tracking-wider">
                "How can I help you complete everything today?"
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                I have full, real-time access to your tasks, deadlines, habits, and active schedules. Ask me to help you restructure, prioritize, or break down difficult work blocks.
              </p>
            </div>

            {/* Quick Actions grid */}
            <div className="grid grid-cols-1 gap-2.5 w-full pt-4">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  id={`quick-action-chip-${idx}`}
                  onClick={() => handleSend(action.prompt)}
                  className="w-full text-left p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 rounded-2xl text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center space-x-2.5">
                    <Zap size={14} className="text-indigo-500 dark:text-indigo-400 group-hover:scale-110 transition-transform" />
                    <span>{action.label}</span>
                  </div>
                  <Sparkles size={12} className="text-slate-300 dark:text-slate-600 group-hover:text-indigo-400 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {chatHistory.map((msg) => {
              const isAssistant = msg.sender === 'assistant';
              return (
                <div 
                  key={msg.id}
                  className={`flex items-start gap-3 max-w-[85%] ${isAssistant ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
                >
                  {/* Avatar */}
                  <div className={`p-2 rounded-xl shrink-0 ${isAssistant ? 'bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900' : 'bg-slate-900 dark:bg-indigo-600 text-white'}`}>
                    {isAssistant ? <Bot size={16} /> : <User size={16} />}
                  </div>

                  {/* Message Bubble */}
                  <div className={`p-4 rounded-3xl text-sm leading-relaxed whitespace-pre-line ${
                    isAssistant 
                      ? 'bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 text-slate-800 dark:text-slate-100' 
                      : 'bg-indigo-600 text-white'
                  }`}>
                    {msg.text}
                    <span className={`block text-[10px] mt-2 font-mono ${isAssistant ? 'text-slate-400 dark:text-slate-550' : 'text-indigo-200 text-right'}`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Simulated scroll tracking node */}
            <div ref={scrollRef} />
          </div>
        )}

        {/* Loading Bubble */}
        {loading && (
          <div className="flex items-start gap-3 max-w-[80%] mr-auto">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900 shrink-0">
              <Bot size={16} />
            </div>
            <div className="p-4 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 flex items-center space-x-2.5">
              <div className="flex space-x-1">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">Formulating execution model...</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Action Chips in Chat Footer (only shown if history is active) */}
      {chatHistory.length > 0 && (
        <div className="flex overflow-x-auto space-x-2 pb-3 pt-2 scrollbar-none font-sans shrink-0">
          {quickActions.map((action, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(action.prompt)}
              className="shrink-0 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] uppercase font-bold tracking-wider text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            >
              {action.label}
            </button>
          ))}
        </div>
      )}

      {/* Text input controller form */}
      <form onSubmit={handleFormSubmit} className="flex gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-850 shrink-0">
        <input
          id="assistant-chat-input"
          type="text"
          disabled={loading}
          placeholder="Ask me: What should I focus on right now?"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 p-3.5 border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 rounded-2xl text-sm focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-75"
        />
        <button
          id="send-chat-message-btn"
          type="submit"
          disabled={loading || !inputText.trim()}
          className="px-5 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-sm transition-all disabled:opacity-50 flex items-center justify-center cursor-pointer"
        >
          {loading ? (
            <Loader size={16} className="animate-spin" />
          ) : (
            <Bot size={16} />
          )}
        </button>
      </form>
    </motion.div>
  );
}
