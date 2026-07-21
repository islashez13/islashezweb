
import React, { useState, useEffect } from 'react';
import { X, MessageCircle } from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { useLanguage } from '../contexts/LanguageContext';

export const WelcomeToast = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { playWelcome, playClick } = useSound();
  const { t, isRTL } = useLanguage();

  useEffect(() => {
    // Check session storage so we don't annoy the user on every reload
    const hasSeenWelcome = sessionStorage.getItem('hasSeenWelcome');
    
    if (!hasSeenWelcome) {
      const timer = setTimeout(() => {
        setIsVisible(true);
        // Attempt to play sound. Note: Browsers might block this if no user interaction has occurred yet.
        playWelcome();
        sessionStorage.setItem('hasSeenWelcome', 'true');
      }, 1500); // Delay appearance slightly
      return () => clearTimeout(timer);
    }
  }, [playWelcome]);

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    playClick();
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    // Re-designed as a small chat bubble
    <div className={`fixed bottom-28 md:bottom-6 ${isRTL ? 'left-6' : 'right-6'} z-[99] animate-in slide-in-from-bottom-10 duration-700`}>
      <div className="bg-white/95 backdrop-blur-md rounded-2xl rounded-tr-none shadow-xl shadow-black/10 p-3 pr-8 flex items-center gap-3 border border-white/20 relative max-w-[280px]">
        
        <button 
          onClick={handleClose}
          className="absolute -top-2 -right-2 bg-slate-200 text-slate-500 hover:bg-red-500 hover:text-white rounded-full p-1 transition-colors shadow-sm"
        >
          <X className="w-3 h-3" />
        </button>

        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
           <MessageCircle className="w-5 h-5 text-primary-600" />
        </div>
        
        <div className="flex flex-col">
            <h4 className="font-bold text-navy-900 text-xs">{t('welcomeTitle')}</h4>
            <p className="text-slate-600 text-[10px] leading-snug">
              {t('welcomeMsg')}
            </p>
        </div>
      </div>
    </div>
  );
};
