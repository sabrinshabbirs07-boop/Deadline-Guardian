import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({ className = '', size = 36 }: LogoProps) {
  return (
    <div 
      className={`relative flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Dynamic Glow Background */}
      <div className="absolute inset-0 bg-gradient-to-tr from-blue-600 via-indigo-500 to-purple-600 rounded-xl blur-md opacity-25 animate-pulse" />
      
      {/* Outer SVG Container */}
      <svg 
        className="relative z-10 w-full h-full text-white dark:text-slate-100" 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="shieldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 1. Futuristic Shield Outer Boundary */}
        <path 
          d="M12 2L4 5V11C4 16.52 7.42 21.64 12 23C16.58 21.64 20 16.52 20 11V5L12 2Z" 
          fill="url(#shieldGradient)" 
          fillOpacity="0.12" 
          stroke="url(#shieldGradient)" 
          strokeWidth="1.8" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />

        {/* 2. AI Circuit Dots (Nodes of intelligence) */}
        <circle cx="12" cy="4.5" r="1.2" fill="#3b82f6" filter="url(#glow)" />
        <circle cx="6" cy="9.5" r="1.2" fill="#818cf8" filter="url(#glow)" />
        <circle cx="18" cy="9.5" r="1.2" fill="#a855f7" filter="url(#glow)" />

        {/* Circuit Tracks */}
        <path 
          d="M12 5.7V8" 
          stroke="#3b82f6" 
          strokeWidth="0.8" 
          strokeLinecap="round" 
          opacity="0.8"
        />
        <path 
          d="M7 10.5L9.5 12" 
          stroke="#818cf8" 
          strokeWidth="0.8" 
          strokeLinecap="round" 
          opacity="0.8"
        />
        <path 
          d="M17 10.5L14.5 12" 
          stroke="#a855f7" 
          strokeWidth="0.8" 
          strokeLinecap="round" 
          opacity="0.8"
        />

        {/* 3. Sleek Inner Smart Clock Face */}
        <circle 
          cx="12" 
          cy="12.5" 
          r="4.8" 
          stroke="url(#shieldGradient)" 
          strokeWidth="1.2" 
          strokeDasharray="1.5 1" 
          opacity="0.9"
        />
        <circle 
          cx="12" 
          cy="12.5" 
          r="3.5" 
          stroke="currentColor" 
          strokeWidth="1" 
          opacity="0.85"
        />

        {/* Clock Hands indicating urgency alignment */}
        <path 
          d="M12 10.2V12.5L13.8 13.5" 
          stroke="currentColor" 
          strokeWidth="1.2" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />

        {/* Micro Core Processor Glow Dot */}
        <circle cx="12" cy="12.5" r="0.8" fill="#3b82f6" />
      </svg>
    </div>
  );
}
