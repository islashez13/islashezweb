
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerWithEmail, loginWithEmail } from '../services/db';
import { ShieldCheck, AlertCircle, PlayCircle, User, Mail, Lock, ArrowRight } from 'lucide-react';
import { USE_MOCK_DATA } from '../constants';
import { useSound } from '../hooks/useSound';
import { useLanguage } from '../contexts/LanguageContext';

export default function Login() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showDemoOption, setShowDemoOption] = useState(false);
  const { playHover, playClick, playSuccess } = useSound();
  const { t } = useLanguage();

  const handleAuthSuccess = (isAdmin: boolean) => {
    playSuccess();
    if (isAdmin) {
      navigate('/admin');
    } else {
      navigate('/');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setError(null);
    setLoading(true);

    try {
      let user;
      if (isSignUp) {
        user = await registerWithEmail(formData.name, formData.email, formData.password);
      } else {
        user = await loginWithEmail(formData.email, formData.password);
      }
      handleAuthSuccess(user.isAdmin);
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/unauthorized-domain') {
        setError(`${t('domainNotAuth')}: ${window.location.hostname}`);
        setShowDemoOption(true);
      } else {
        setError(err.message || t('authFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const enableDemoMode = () => {
    playClick();
    localStorage.setItem('demo_mode', 'true');
    window.location.href = '/';
  };

  const disableDemoMode = () => {
    playClick();
    localStorage.removeItem('demo_mode');
    window.location.href = '/';
  };

  const toggleMode = () => {
      playClick();
      setIsSignUp(!isSignUp);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20 relative overflow-hidden">
      {/* Background Decor - Ambient Animated Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-white/5 rounded-full blur-[100px] pointer-events-none animate-pulse-slow"></div>
      
      {/* Moving Blobs */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary-500/20 rounded-full blur-2xl animate-blob-spin"></div>
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-purple-500/20 rounded-full blur-2xl animate-blob-spin" style={{ animationDirection: 'reverse', animationDuration: '25s' }}></div>

      <div className="glass-panel p-8 md:p-10 rounded-3xl w-full max-w-md relative z-10 border border-white/50 shadow-2xl backdrop-blur-xl">
        
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-slate-200 shadow-inner group transition-transform hover:scale-110 duration-500 p-4">
            <svg viewBox="0 0 32 32" className="w-full h-full drop-shadow-sm">
                <path fill="#0f172a" d="M16 1L30 8.5V23.5L16 31L2 23.5V8.5L16 1Z" className="stroke-slate-200 stroke-1 group-hover:stroke-primary-500 transition-colors duration-500"/>
                <path d="M16.5 6L19 13H15.5L17 25L11 15H14.5L13.5 6H16.5Z" fill="#38bdf8" className="animate-pulse"/>
            </svg>
          </div>
          <h1 className="text-3xl font-display font-bold text-navy-900 mb-2">
            {isSignUp ? t('createAccount') : t('welcomeBack')}
          </h1>
          <p className="text-slate-500 text-sm">
            {isSignUp ? t('joinNetwork') : t('enterCredentials')}
          </p>
        </div>

        {USE_MOCK_DATA ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-8 text-center">
            <p className="text-emerald-600 text-xs font-bold uppercase tracking-widest mb-2">{t('demoActive')}</p>
            <p className="text-slate-500 text-xs mb-3">{t('adminLoginHint')}</p>
            <button 
              onClick={disableDemoMode}
              className="text-[10px] text-navy-900 underline hover:text-emerald-600 transition-colors"
            >
              {t('switchToLive')}
            </button>
          </div>
        ) : null}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 mb-8">
          {isSignUp && (
            <div className="group relative">
              {/* Fix: Icon position for RTL */}
              <User className="absolute left-4 rtl:left-auto rtl:right-4 top-4 w-5 h-5 text-slate-400 group-focus-within:text-primary-600 transition-colors" />
              {/* Fix: Input Padding for RTL */}
              <input 
                type="text" 
                placeholder={t('fullName')}
                onFocus={playHover}
                className="w-full bg-navy-800 border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 rtl:pl-4 rtl:pr-12 text-navy-900 focus:border-primary-500 focus:bg-white outline-none transition-all placeholder:text-slate-400"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                required={isSignUp}
              />
            </div>
          )}
          
          <div className="group relative">
            <Mail className="absolute left-4 rtl:left-auto rtl:right-4 top-4 w-5 h-5 text-slate-400 group-focus-within:text-primary-600 transition-colors" />
            <input 
              type="email" 
              placeholder={t('emailAddress')}
              onFocus={playHover}
              className="w-full bg-navy-800 border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 rtl:pl-4 rtl:pr-12 text-navy-900 focus:border-primary-500 focus:bg-white outline-none transition-all placeholder:text-slate-400"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>

          <div className="group relative">
            <Lock className="absolute left-4 rtl:left-auto rtl:right-4 top-4 w-5 h-5 text-slate-400 group-focus-within:text-primary-600 transition-colors" />
            <input 
              type="password" 
              placeholder={t('password')}
              onFocus={playHover}
              className="w-full bg-navy-800 border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 rtl:pl-4 rtl:pr-12 text-navy-900 focus:border-primary-500 focus:bg-white outline-none transition-all placeholder:text-slate-400"
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})}
              required
              minLength={6}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            onMouseEnter={playHover}
            className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 rounded-xl transition-all hover:shadow-lg flex items-center justify-center disabled:opacity-50 overflow-hidden relative group"
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
            <span className="relative z-10 flex items-center">
                {loading ? t('processing') : (isSignUp ? t('createAccount') : t('signIn'))}
                {!loading && <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180" />}
            </span>
          </button>
        </form>

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-6 text-left rtl:text-right animate-pulse">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-red-500 mr-2 rtl:mr-0 rtl:ml-2 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-red-600 font-bold text-sm">{t('accessDenied')}</h4>
                <p className="text-red-500/80 text-xs mt-1">{error}</p>
              </div>
            </div>
            
            {showDemoOption && (
              <div className="mt-4 pt-3 border-t border-red-100">
                <button 
                  onClick={enableDemoMode}
                  className="w-full bg-white/50 hover:bg-white text-red-600 text-xs font-bold py-2 rounded-lg flex items-center justify-center transition-colors"
                >
                  <PlayCircle className="w-3 h-3 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('enableDemo')}
                </button>
              </div>
            )}
          </div>
        )}

        <div className="text-center">
          <p className="text-slate-400 text-sm">
            {isSignUp ? t('alreadyMember') : t('newHere')}
            <button 
              onClick={toggleMode}
              className="ml-2 rtl:mr-2 rtl:ml-0 text-primary-600 hover:text-navy-900 font-bold hover:underline focus:outline-none transition-colors"
            >
              {isSignUp ? t('signIn') : t('register')}
            </button>
          </p>
        </div>

        <div className="mt-8 text-center">
           <a href="/" onClick={playClick} className="text-slate-100/70 text-xs hover:text-white transition-colors">
             &larr; {t('returnPortfolio')}
           </a>
        </div>
      </div>
    </div>
  );
}
