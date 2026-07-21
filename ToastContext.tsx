
import React, { createContext, useContext, useState, useCallback } from 'react';
import { Check, X, AlertTriangle, Info } from 'lucide-react';
import { useLanguage } from './LanguageContext';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children?: React.ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const { isRTL } = useLanguage();

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto dismiss after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const getIcon = (type: ToastType) => {
    switch (type) {
      case 'success': return <Check className="w-5 h-5" />;
      case 'error': return <X className="w-5 h-5" />;
      case 'warning': return <AlertTriangle className="w-5 h-5" />;
      default: return <Info className="w-5 h-5" />;
    }
  };

  const getStyles = (type: ToastType) => {
    switch (type) {
      case 'success': return 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-emerald-500/10';
      case 'error': return 'bg-red-50 border-red-200 text-red-800 shadow-red-500/10';
      case 'warning': return 'bg-amber-50 border-amber-200 text-amber-800 shadow-amber-500/10';
      default: return 'bg-white border-slate-200 text-slate-800 shadow-slate-500/10';
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className={`fixed top-24 z-[9999] flex flex-col gap-3 ${isRTL ? 'left-6' : 'right-6'} pointer-events-none`}>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center p-4 rounded-xl border shadow-xl backdrop-blur-md min-w-[300px] animate-in slide-in-from-top-2 fade-in duration-300 ${getStyles(toast.type)}`}
          >
            <div className={`p-2 rounded-full bg-white/50 mr-3 rtl:mr-0 rtl:ml-3 ${toast.type === 'success' ? 'text-emerald-600' : toast.type === 'error' ? 'text-red-600' : 'text-slate-600'}`}>
               {getIcon(toast.type)}
            </div>
            <div className="flex-1 text-sm font-bold font-display">{toast.message}</div>
            <button 
                onClick={() => removeToast(toast.id)} 
                className="ml-3 rtl:ml-0 rtl:mr-3 opacity-50 hover:opacity-100 transition-opacity"
            >
                <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
