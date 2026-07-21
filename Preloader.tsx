
import React, { useEffect, useState } from 'react';

export const Preloader = ({ onComplete }: { onComplete: () => void }) => {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    // Stage 1: Start immediately (No delay)
    setStage(1);
    
    // Stage 2: Fill colors & Pulse (After stroke finishes - approx 1.2s)
    const t2 = setTimeout(() => setStage(2), 1200);
    
    // Stage 3: Begin Exit (Fade Out) - Give user time to see the filled logo
    const t3 = setTimeout(() => {
        setStage(3);
        // Stage 4: Actually Unmount (Wait for CSS transition to complete)
        setTimeout(onComplete, 800); 
    }, 2800);

    return () => {
        clearTimeout(t2);
        clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    // Container: bg-navy-950 ensures it covers the main site background completely
    <div className={`fixed inset-0 z-[9999] bg-navy-950 flex flex-col items-center justify-center transition-all duration-700 ease-out ${stage === 3 ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'}`}>
      
      <div className="relative w-32 h-32 md:w-48 md:h-48">
        <svg viewBox="0 0 32 32" className="w-full h-full drop-shadow-[0_0_40px_rgba(56,189,248,0.3)]">
          {/* Hexagon Outline - REMOVED opacity-0 so it's visible instantly */}
          <path 
            fill={stage >= 2 ? '#0f172a' : 'transparent'} 
            stroke={stage >= 2 ? '#38bdf8' : '#e2e8f0'} 
            strokeWidth="0.5"
            strokeLinecap="round" 
            strokeLinejoin="round"
            d="M16 1L30 8.5V23.5L16 31L2 23.5V8.5L16 1Z" 
            className={`transition-all duration-[1200ms] ease-in-out ${stage >= 1 ? 'stroke-dash-draw' : ''}`}
            style={{ 
                strokeDasharray: 100, 
                strokeDashoffset: stage >= 1 ? 0 : 100,
                transitionProperty: 'stroke-dashoffset, fill, stroke'
            }}
          />
          
          {/* Lightning Bolt */}
          <path 
            d="M16.5 6L19 13H15.5L17 25L11 15H14.5L13.5 6H16.5Z" 
            fill={stage >= 2 ? '#38bdf8' : 'transparent'}
            stroke={stage >= 2 ? 'transparent' : '#38bdf8'}
            strokeWidth="0.5"
            strokeLinecap="round" 
            strokeLinejoin="round"
            className={`transition-all duration-[800ms] ease-in-out delay-200 ${stage >= 1 ? 'stroke-dash-draw' : ''} ${stage >= 2 ? 'animate-pulse' : ''}`}
            style={{ 
                strokeDasharray: 60, 
                strokeDashoffset: stage >= 1 ? 0 : 60,
                transitionProperty: 'stroke-dashoffset, fill, stroke' 
            }}
          />
        </svg>

        {/* Glowing Pulse behind - Fade in */}
        <div className={`absolute inset-0 bg-primary-500/20 rounded-full blur-3xl transition-opacity duration-[1000ms] ease-in-out ${stage >= 2 ? 'opacity-100 scale-110' : 'opacity-0 scale-50'}`}></div>
      </div>

      <div className="mt-8 overflow-hidden">
        {/* Text Reveal - Slide up immediately */}
        <div className={`font-display font-bold text-2xl md:text-3xl text-white tracking-widest transition-all duration-1000 ease-out ${stage >= 1 ? 'translate-y-0 opacity-100 blur-0' : 'translate-y-8 opacity-0 blur-sm'}`}>
            ISL<span className="text-primary-500">ASH</span>EZ
        </div>
      </div>
      
      <div className="mt-3 text-slate-500 font-mono text-[10px] tracking-[0.5em] uppercase">
          {/* Loading Text Fade */}
          <span className={`transition-all duration-700 delay-300 ${stage >= 1 ? 'opacity-70' : 'opacity-0'}`}>
              System Loading...
          </span>
      </div>

      {/* Progress Line */}
      <div className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-transparent via-primary-500 to-transparent transition-all duration-[2000ms] ease-in-out" style={{ width: stage > 0 ? '100%' : '0%', opacity: stage === 3 ? 0 : 1 }}></div>
    </div>
  );
};
