import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { UserProfile, SocialLink } from './types';
import { subscribeToAuth, logout } from './services/db';
import { useConfig } from './contexts/ConfigContext';
import { useLanguage } from './contexts/LanguageContext';
import { Menu, X, Github, Linkedin, Twitter, LogOut, User, LayoutDashboard, ShieldCheck, Sparkles, Home as HomeIcon, Briefcase, Mail, Phone, Globe, BookOpen, Facebook, Instagram, Youtube, Palette, Dribbble, PenTool, Code2, Film, MessageCircle, Bot, Send as SendIcon, GraduationCap } from 'lucide-react';
import Home from './pages/Home';
import ProjectDetails from './pages/ProjectDetails';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Contact from './pages/Contact';
import Blog from './pages/Blog';
import BlogDetails from './pages/BlogDetails';
import Designs from './pages/Designs';
import DevProjects from './pages/DevProjects';
import Videos from './pages/Videos';
import VideoDetails from './pages/VideoDetails';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import { EyasChatbot } from './components/EyasChatbot';
import { Preloader } from './components/Preloader'; // Imported Preloader
import { ADMIN_EMAIL, USE_MOCK_DATA } from './constants';
import { useSound } from './hooks/useSound';

// --- Scroll To Top Helper Component ---
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// --- Background Live Animation Component ---
const LiveBackground = () => {
  return (
    <>
      {/* 1. Moving Perspective Grid (Floor) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
         <div className="absolute inset-[-50%] w-[200%] h-[200%] perspective-grid animate-grid-flow opacity-30 origin-bottom"></div>
      </div>

      {/* 2. Global Scanline */}
      <div className="scanline-effect opacity-30"></div>

      {/* 3. Ambient Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] -left-[10%] w-[50vw] h-[50vw] bg-primary-600/10 rounded-full blur-[100px] animate-float-slow opacity-40 mix-blend-screen"></div>
        <div className="absolute top-[40%] -right-[20%] w-[40vw] h-[40vw] bg-primary-400/10 rounded-full blur-[80px] animate-float-medium opacity-30 mix-blend-screen"></div>
        <div className="absolute -bottom-[10%] left-[20%] w-[35vw] h-[35vw] bg-navy-500/20 rounded-full blur-[90px] animate-float-fast opacity-40"></div>
      </div>

      {/* 4. Meteors (Shooting Stars) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
         {[...Array(5)].map((_, i) => (
            <span 
              key={i}
              className="meteor-effect"
              style={{
                top: `${Math.random() * 50}%`,
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 10}s`,
                animationDuration: `${Math.random() * 5 + 3}s`
              }}
            ></span>
         ))}
      </div>
    </>
  );
};

// --- Custom Icons ---
const WhatsAppBrandIcon = (props: any) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    {...props}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

// --- Desktop Top Navbar ---
const FloatingNavbar = ({ user }: { user: UserProfile | null }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { playHover, playClick } = useSound();
  const { toggleLanguage, language, t } = useLanguage();

  const handleSignOut = async () => {
    playClick();
    await logout();
    navigate('/');
  };

  const NavLink = ({ to, label, icon: Icon }: any) => {
    const isActive = location.pathname === to;
    return (
      <Link 
        to={to} 
        onMouseEnter={playHover}
        onClick={playClick}
        className={`relative flex items-center px-4 py-2 rounded-full transition-all duration-300 group overflow-hidden ${
          isActive ? 'text-primary-600 font-bold' : 'text-slate-600 hover:text-primary-600'
        }`}
      >
        {isActive && (
          <span className="absolute inset-0 bg-primary-50 rounded-full border border-primary-100 shadow-sm"></span>
        )}
        <span className="absolute inset-0 bg-primary-50/0 group-hover:bg-primary-50/50 rounded-full transition-all duration-300"></span>
        
        <span className="relative z-10 flex items-center text-sm">
          {Icon && <Icon className="w-4 h-4 me-2 rtl:rotate-180" />}
          {label}
        </span>
      </Link>
    );
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-6 pointer-events-none">
        <nav className="glass-nav rounded-full px-6 py-3 flex items-center justify-between w-full max-w-5xl pointer-events-auto animate-in slide-in-from-top-4 duration-1000 border-opacity-50">
          
          <Link to="/" onMouseEnter={playHover} onClick={playClick} className="flex items-center space-x-2.5 rtl:space-x-reverse group">
            <div className="w-10 h-10 flex items-center justify-center animate-logo-float drop-shadow-md">
               <svg viewBox="0 0 32 32" className="w-full h-full">
                 <path fill="#0f172a" d="M16 1L30 8.5V23.5L16 31L2 23.5V8.5L16 1Z" className="stroke-slate-200 stroke-1 group-hover:stroke-primary-400 transition-colors duration-500"/>
                 <path d="M16.5 6L19 13H15.5L17 25L11 15H14.5L13.5 6H16.5Z" fill="#38bdf8" className="animate-pulse"/>
               </svg>
            </div>
            
            <div className="flex flex-col justify-center">
              <span className="font-display font-bold text-xl tracking-tight leading-none animate-text-shine text-shine-gradient">
                ISL<span className="text-primary-600">ASH</span>EZ
              </span>
              <span className="text-[9px] font-mono text-slate-400 tracking-[0.2em] uppercase hidden sm:block group-hover:text-primary-500 transition-colors">
                Portfolio
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-1 bg-slate-100/50 rounded-full p-1 border border-slate-200">
            <NavLink to="/" label={t('portfolio')} />
            <NavLink to="/dev" label={t('software')} />
            <NavLink to="/designs" label={t('designs')} />
            <NavLink to="/courses" label={t('courses')} />
            <NavLink to="/videos" label={t('videos')} />
            <NavLink to="/blog" label={t('blog')} />
            <NavLink to="/contact" label={t('contact')} />
            {/* Removed Dashboard link from center list to avoid redundancy, as it will be the main CTA button for Admin */}
          </div>

          <div className="flex items-center ps-4 border-s border-slate-200 ms-4 md:ms-0 space-x-2 rtl:space-x-reverse">
            <button
                onClick={() => { playClick(); toggleLanguage(); }}
                className="w-9 h-9 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center hover:bg-primary-50 text-slate-600 hover:text-primary-600 transition-colors font-bold text-xs"
                title="Switch Language"
            >
                {language === 'en' ? 'ع' : 'En'}
            </button>

            {user ? (
              user.isAdmin ? (
                // ADMIN VIEW: Show "Dashboard" Button directly instead of Logout
                <Link 
                  to="/admin"
                  onMouseEnter={playHover}
                  onClick={playClick}
                  className="hidden md:flex bg-navy-900 text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-primary-600 transition-all hover:scale-105 shadow-lg shadow-navy-900/20 relative overflow-hidden group"
                >
                  <span className="relative z-10 flex items-center">
                    <LayoutDashboard className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" />
                    {t('dashboard')}
                  </span>
                  <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 rtl:skew-x-[-12deg]"></div>
                </Link>
              ) : (
                // NORMAL USER VIEW: Show Info + Logout
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                   <div className="hidden sm:flex flex-col items-end mr-2 rtl:mr-0 rtl:ml-2">
                      <span className="text-xs font-bold text-navy-900 leading-none">{user.displayName?.split(' ')[0]}</span>
                      <span className="text-[10px] text-primary-600 leading-none mt-1">{t('member')}</span>
                   </div>
                   <button 
                     onClick={handleSignOut}
                     onMouseEnter={playHover}
                     className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 hover:border-primary-500/50 flex items-center justify-center transition-all hover:bg-primary-50 hover:scale-110"
                     title="Sign Out"
                   >
                      <LogOut className="w-4 h-4 text-slate-500 rtl:rotate-180" />
                   </button>
                </div>
              )
            ) : (
              // GUEST VIEW: Login Button
              <Link 
                to="/login"
                onMouseEnter={playHover}
                onClick={playClick}
                className="hidden md:flex bg-navy-900 text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-primary-600 transition-all hover:scale-105 shadow-lg shadow-navy-900/20 relative overflow-hidden group"
              >
                <span className="relative z-10">{t('signIn')}</span>
                <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 rtl:skew-x-[-12deg]"></div>
              </Link>
            )}
            
            {/* Mobile Icons */}
            {!user && (
                <Link to="/login" onClick={playClick} className="md:hidden p-2 text-white bg-navy-900 rounded-full hover:bg-primary-600 transition-colors">
                    <User className="w-5 h-5" />
                </Link>
            )}
            {user && user.isAdmin && (
                <Link to="/admin" onClick={playClick} className="md:hidden p-2 text-white bg-navy-900 rounded-full hover:bg-primary-600 transition-colors">
                    <LayoutDashboard className="w-5 h-5" />
                </Link>
            )}
            {user && !user.isAdmin && (
                 <button onClick={handleSignOut} className="md:hidden p-2 text-white bg-red-600 rounded-full hover:bg-red-700 transition-colors">
                    <LogOut className="w-5 h-5" />
                 </button>
            )}
          </div>
        </nav>
    </div>
  );
};

// --- Mobile Bottom Navbar (Updated) ---
const MobileBottomNav = ({ user, onToggleChat, isChatOpen }: { user: UserProfile | null, onToggleChat: () => void, isChatOpen: boolean }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { t } = useLanguage();
    const { playClick } = useSound();
    
    // Standard Nav Item Component
    const NavItem = ({ to, icon: Icon }: any) => {
        const isActive = location.pathname === to;
        return (
            <Link 
              to={to} 
              onClick={playClick} 
              className={`flex-1 flex flex-col items-center justify-center h-full group ${isActive ? 'text-primary-600' : 'text-slate-400'}`}
            >
                <div className="relative">
                  <Icon className={`w-5 h-5 transition-all duration-300 ${isActive ? 'scale-110' : 'group-hover:text-slate-600'}`} />
                  {isActive && <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary-600 rounded-full"></span>}
                </div>
            </Link>
        );
    };

    return (
        // Changed overflow-hidden to overflow-visible to allow the floating home button to stick out
        <div className="md:hidden fixed bottom-6 left-4 right-4 h-16 bg-white/95 backdrop-blur-xl rounded-2xl flex items-center justify-between px-1 border border-white/50 shadow-2xl z-50 ring-1 ring-black/5 overflow-visible">
            
            {/* 1. Left: Contact (Messaging) */}
            <NavItem to="/contact" icon={MessageCircle} />

            {/* 2. Dev */}
            <NavItem to="/dev" icon={Code2} />
            
            {/* 3. Courses */}
            <NavItem to="/courses" icon={GraduationCap} />
            
            {/* 4. Center: Home */}
            {/* Increased negative top margin slightly for better pop-out effect */}
            <div className="relative -top-6 w-14 h-14 flex-shrink-0 flex justify-center items-center z-20">
                <Link 
                    to="/" 
                    onClick={playClick}
                    className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg shadow-primary-500/40 transition-all duration-300 transform active:scale-95 border-4 border-[#f1f5f9] ${
                        location.pathname === '/' 
                        ? 'bg-gradient-to-tr from-primary-600 to-primary-400 text-white scale-110 ring-2 ring-primary-100' 
                        : 'bg-navy-900 text-slate-400 hover:bg-navy-800 hover:text-white'
                    }`}
                >
                    <HomeIcon className="w-5 h-5" />
                </Link>
            </div>

            {/* 5. Videos */}
            <NavItem to="/videos" icon={Film} />

            {/* 6. Blog */}
            <NavItem to="/blog" icon={BookOpen} />

            {/* 7. Right: Designs (Replaced Chatbot) */}
            <NavItem to="/designs" icon={Palette} />

        </div>
    );
};

const ProtectedRoute = ({ user, children }: { user: UserProfile | null, children?: React.ReactNode }) => {
  if (!user || !user.isAdmin) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const getSocialIcon = (platform: string) => {
  switch (platform) {
    case 'github': return Github;
    case 'linkedin': return Linkedin;
    case 'twitter': return Twitter;
    case 'instagram': return Instagram;
    case 'facebook': return Facebook;
    case 'youtube': return Youtube;
    case 'behance': return Palette;
    case 'dribbble': return Dribbble;
    case 'whatsapp': return WhatsAppBrandIcon; // Updated to use custom brand icon
    case 'telegram': return SendIcon;
    default: return Globe;
  }
};

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPreloader, setShowPreloader] = useState(true); // State for Preloader
  const [isChatOpen, setIsChatOpen] = useState(false); 
  const { config } = useConfig();
  const { t, language } = useLanguage();

  useEffect(() => {
    const unsubscribe = subscribeToAuth((u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Wrap in useCallback to ensure stability and prevent loop in Preloader useEffect
  const handlePreloaderComplete = useCallback(() => {
    setShowPreloader(false);
  }, []);

  const renderSocialLinks = () => {
    if (!config.socialLinks) return null;
    
    return Object.entries(config.socialLinks).map(([platform, data]) => {
      const link = data as SocialLink | undefined;
      if (!link || !link.visible || !link.url) return null;
      const Icon = getSocialIcon(platform);
      
      return (
         <a 
           key={platform}
           href={link.url} 
           target="_blank" 
           rel="noreferrer" 
           className="w-10 h-10 rounded-full bg-navy-900 border border-white/10 flex items-center justify-center text-slate-300 hover:bg-white hover:text-navy-900 transition-all duration-300 transform hover:scale-110 hover:shadow-glow"
           aria-label={platform}
         >
           <Icon className="w-5 h-5" />
         </a>
      );
    });
  };

  return (
      <Router>
        <ScrollToTop />
        {showPreloader && <Preloader onComplete={handlePreloaderComplete} />}
        
        <div className="min-h-screen relative overflow-x-hidden selection:bg-primary-200 selection:text-navy-900 flex flex-col">
          <LiveBackground />
          
          <FloatingNavbar user={user} />
          
          {/* Pass state and handler to Chatbot */}
          <EyasChatbot isOpen={isChatOpen} onToggle={() => setIsChatOpen(!isChatOpen)} />
          
          <main className="pt-28 pb-28 md:pb-10 min-h-[calc(100vh-100px)] relative z-10">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/dev" element={<DevProjects />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:id" element={<BlogDetails />} />
              <Route path="/designs" element={<Designs />} />
              <Route path="/videos" element={<Videos />} />
              <Route path="/videos/:id" element={<VideoDetails />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/:id" element={<CourseDetails />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/project/:id" element={<ProjectDetails user={user} />} />
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute user={user}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          
          {/* Pass state and handler to MobileBottomNav */}
          <MobileBottomNav user={user} isChatOpen={isChatOpen} onToggleChat={() => setIsChatOpen(!isChatOpen)} />

          <footer className="bg-navy-950 pt-12 pb-24 md:pb-8 mt-auto border-t border-white/5 shadow-2xl z-10 relative">
            <div className="max-w-7xl mx-auto px-6 flex flex-col items-center">
              <h2 className="text-2xl font-display font-bold text-white mb-2">
                {language === 'ar' ? t('heroTitle') : (config.heroTitle || 'Islam Ashraf Ezz')}
              </h2>
              <p className="text-primary-200 text-sm mb-6 max-w-md text-center">
                {language === 'ar' ? t('heroSubtitle') : config.heroSubtitle}
              </p>
              
              <div className="flex gap-6 mb-8 flex-wrap justify-center">
                {renderSocialLinks()}
                {/* Email in Footer */}
                {config.email && (
                     <a 
                     href={`mailto:${config.email}`}
                     className="w-10 h-10 rounded-full bg-navy-900 border border-white/10 flex items-center justify-center text-slate-300 hover:bg-white hover:text-navy-900 transition-all duration-300 transform hover:scale-110 hover:shadow-glow"
                     aria-label="Email"
                   >
                     <Mail className="w-5 h-5" />
                   </a>
                )}
              </div>
              
              <div className="w-full h-px bg-white/10 mb-6"></div>
              
              <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-4 rtl:space-x-reverse text-xs text-slate-400 font-mono">
                <span>© {new Date().getFullYear()} {t('rightsReserved')}</span>
                <span className="hidden md:inline text-slate-600">•</span>
                <div className="flex items-center space-x-2 rtl:space-x-reverse bg-navy-900 px-3 py-1 rounded-full border border-white/10">
                  <span className={`w-2 h-2 rounded-full ${USE_MOCK_DATA ? 'bg-amber-500' : 'bg-primary-500'}`}></span>
                  <span className={USE_MOCK_DATA ? 'text-amber-500' : 'text-primary-400'}>
                    {USE_MOCK_DATA ? t('demoMode') : t('liveSystem')}
                  </span>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </Router>
  );
}