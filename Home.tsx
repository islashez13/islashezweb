import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Project, Category, Testimonial, UserProfile, BlogPost, DesignItem, ServiceItem } from '../types';
import { getProjects, subscribeToApprovedTestimonials, addTestimonial, subscribeToAuth, getBlogPosts, subscribeToDesignItems, subscribeToServices } from '../services/db';
import { useConfig } from '../contexts/ConfigContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Star, ArrowRight, Code, PenTool, Edit3, BookOpen, ExternalLink, Zap, MessageCircle, Quote, ChevronLeft, ChevronRight, User, Palette, Video, FileText, X, Cloud } from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { useToast } from '../contexts/ToastContext';
import { ImageWithLoader } from '../components/ImageWithLoader';

const getServiceIcon = (iconName: string) => {
    switch(iconName) {
        case 'Palette': return Palette;
        case 'BookOpen': return BookOpen;
        case 'PenTool': return PenTool;
        case 'Video': return Video;
        case 'FileText': return FileText;
        case 'Code': return Code; 
        default: return Zap;
    }
}

const ServicesSection = () => {
    const [services, setServices] = useState<ServiceItem[]>([]);
    const { t, language } = useLanguage();
    const { playHover } = useSound();

    useEffect(() => {
        const unsub = subscribeToServices(setServices);
        return () => unsub();
    }, []);

    if (services.length === 0) return null;

    return (
        <section className="py-24 max-w-7xl mx-auto px-4 border-t border-white/10 relative z-10">
            <div className="text-center mb-16">
                <h2 className="text-3xl font-display font-bold text-white mb-2">{t('ourServices')}</h2>
                <p className="text-primary-200 text-sm">{t('servicesSubtitle')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {services.map((service) => {
                    const Icon = getServiceIcon(service.icon);
                    const displayTitle = (language === 'ar' && service.titleAr) ? service.titleAr : service.title;
                    const displayDesc = (language === 'ar' && service.descriptionAr) ? service.descriptionAr : service.description;
                    const displayPrice = (language === 'ar' && service.priceAr) ? service.priceAr : service.price;

                    return (
                        <div key={service.id} className="group relative bg-navy-900 rounded-3xl p-8 border border-white/10 hover:border-primary-500/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_30px_-5px_rgba(56,189,248,0.15)] flex flex-col" onMouseEnter={playHover}>
                            <div className="w-14 h-14 bg-gradient-to-br from-primary-500/20 to-primary-600/10 rounded-2xl flex items-center justify-center mb-6 border border-primary-500/20 group-hover:scale-110 transition-transform duration-300"><Icon className="w-7 h-7 text-primary-400 group-hover:text-primary-300" /></div>
                            <h3 className="text-xl font-bold text-white mb-3 group-hover:text-primary-400 transition-colors">{displayTitle}</h3>
                            <p className="text-slate-400 text-sm leading-relaxed mb-6 flex-1">{displayDesc}</p>
                            <div className="mt-auto pt-6 border-t border-white/5"><span className="text-xs text-slate-500 block mb-1 uppercase tracking-wider">{t('startsFrom')}</span><div className="text-lg font-bold text-white bg-white/5 inline-block px-3 py-1 rounded-lg border border-white/5">{displayPrice}</div></div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

const SkillsSection = () => {
    const { t } = useLanguage();
    const { playHover } = useSound();
    const sectionRef = useRef<HTMLElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setIsVisible(true); observer.disconnect(); } },
            { threshold: 0.2 }
        );
        if (sectionRef.current) observer.observe(sectionRef.current);
        return () => observer.disconnect();
    }, []);

    const skills = [
        { icon: Code, title: "skillTitleDev", tags: "skillDevDesc", desc: "skillDevFull", level: 95, num: "01",
          accent: "text-sky-400", bar: "from-sky-500 to-cyan-400", glow: "bg-sky-500", border: "hover:border-sky-400/40", iconBg: "from-sky-500/20 to-cyan-500/5", ring: "group-hover:ring-sky-400/30" },
        { icon: PenTool, title: "skillTitleDesign", tags: "skillDesignDesc", desc: "skillDesignFull", level: 90, num: "02",
          accent: "text-fuchsia-400", bar: "from-fuchsia-500 to-purple-400", glow: "bg-fuchsia-500", border: "hover:border-fuchsia-400/40", iconBg: "from-fuchsia-500/20 to-purple-500/5", ring: "group-hover:ring-fuchsia-400/30" },
        { icon: Edit3, title: "skillTitleWrite", tags: "skillWriteDesc", desc: "skillWriteFull", level: 92, num: "03",
          accent: "text-emerald-400", bar: "from-emerald-500 to-teal-400", glow: "bg-emerald-500", border: "hover:border-emerald-400/40", iconBg: "from-emerald-500/20 to-teal-500/5", ring: "group-hover:ring-emerald-400/30" },
        { icon: BookOpen, title: "skillTitleEdit", tags: "skillEditDesc", desc: "skillEditFull", level: 98, num: "04",
          accent: "text-amber-400", bar: "from-amber-500 to-yellow-400", glow: "bg-amber-500", border: "hover:border-amber-400/40", iconBg: "from-amber-500/20 to-yellow-500/5", ring: "group-hover:ring-amber-400/30" },
    ];

    return (
        <section ref={sectionRef} id="skills-section" className="py-24 max-w-7xl mx-auto px-4 border-t border-white/10 relative z-10">
            {/* Decorative background glows */}
            <div className="absolute top-1/4 left-0 w-72 h-72 bg-primary-500/10 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="absolute bottom-0 right-0 w-72 h-72 bg-fuchsia-500/5 rounded-full blur-[100px] pointer-events-none"></div>

            {/* Section header */}
            <div className="text-center mb-16 relative">
                <div className="inline-flex items-center gap-3 mb-4">
                    <span className="w-8 h-px bg-gradient-to-r from-transparent to-primary-400 animate-pulse"></span>
                    <span className="text-xs font-mono text-primary-400 uppercase tracking-[0.3em]">{t('myArsenal')}</span>
                    <span className="w-8 h-px bg-gradient-to-l from-transparent to-primary-400 animate-pulse"></span>
                </div>
                <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-3">
                    <span className="text-shimmer bg-clip-text text-transparent bg-gradient-to-r from-white via-primary-200 to-white">{t('myArsenalTitle' as any)}</span>
                </h2>
                <p className="text-slate-400 text-sm max-w-xl mx-auto">{t('myArsenalSubtitle' as any)}</p>
            </div>

            {/* Skills grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {skills.map((skill, i) => (
                    <article key={i} onMouseEnter={playHover}
                        className={`group relative bg-navy-900/80 backdrop-blur-sm rounded-3xl p-7 border border-white/10 ${skill.border} transition-all duration-500 hover:-translate-y-2 overflow-hidden flex flex-col ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}
                        style={{ animationDelay: `${i * 120}ms` }}>

                        {/* Hover glow */}
                        <div className={`absolute -top-16 -right-16 w-40 h-40 rounded-full blur-[70px] opacity-0 group-hover:opacity-25 transition-opacity duration-700 ${skill.glow}`}></div>

                        {/* Big index number */}
                        <span className="absolute top-5 right-6 rtl:right-auto rtl:left-6 text-5xl font-display font-bold text-white/5 group-hover:text-white/10 transition-colors duration-500 select-none">{skill.num}</span>

                        {/* Icon */}
                        <div className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${skill.iconBg} border border-white/10 flex items-center justify-center mb-6 ring-4 ring-transparent ${skill.ring} transition-all duration-500 group-hover:scale-110 group-hover:rotate-3`}>
                            <skill.icon className={`w-8 h-8 ${skill.accent} drop-shadow-sm`} />
                        </div>

                        <h3 className="text-xl font-display font-bold text-white mb-1 tracking-wide">{t(skill.title as any)}</h3>
                        <p className={`text-[11px] font-mono ${skill.accent} mb-4 opacity-80`}>{t(skill.tags as any)}</p>
                        <p className="text-slate-400 text-sm leading-relaxed mb-6 flex-1">{t(skill.desc as any)}</p>

                        {/* Mastery bar */}
                        <div className="mt-auto">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500">{t('skillMastery' as any)}</span>
                                <span className={`text-xs font-bold font-mono ${skill.accent}`}>{skill.level}%</span>
                            </div>
                            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full bg-gradient-to-r ${skill.bar} transition-all duration-[1500ms] ease-out`}
                                    style={{ width: isVisible ? `${skill.level}%` : '0%', transitionDelay: `${300 + i * 150}ms` }}></div>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
};

const Testimonials = () => {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isReviewFormOpen, setIsReviewFormOpen] = useState(false);
    const [reviewText, setReviewText] = useState('');
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [guestName, setGuestName] = useState('');
    const [user, setUser] = useState<UserProfile | null>(null);

    const { t } = useLanguage();
    const { playClick, playSuccess, playHover } = useSound();
    const { showToast } = useToast();
    const { config } = useConfig();

    useEffect(() => {
        const unsub = subscribeToApprovedTestimonials(setTestimonials);
        const unsubAuth = subscribeToAuth(setUser);
        return () => { unsub(); unsubAuth(); };
    }, []);

    const handleNext = () => { playClick(); setCurrentIndex((prev) => (prev + 1) % testimonials.length); };
    const handlePrev = () => { playClick(); setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length); };

    const handleSubmitReview = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reviewText.trim()) return;
        if (!user && !guestName.trim()) {
            showToast("Please enter your name.", "error");
            return;
        }
        playClick();
        try {
            await addTestimonial(reviewText, user, guestName, rating);
            playSuccess();
            showToast(t('reviewPending'), "success");
            setReviewText('');
            setGuestName('');
            setRating(5);
            setIsReviewFormOpen(false);
        } catch(e) {
            console.error(e);
            showToast("Failed to submit review", "error");
        }
    };

    const avgRating = config.profileStats?.ratingAvg || 0;
    const ratingCount = config.profileStats?.ratingCount || 0;

    const current = testimonials[currentIndex];

    return (
        <section id="testimonials-section" className="py-24 max-w-6xl mx-auto px-4 border-t border-white/10 relative z-10">
            {/* Decorative glows */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-64 bg-primary-500/10 rounded-full blur-[120px] pointer-events-none"></div>

            {/* Section header */}
            <div className="text-center mb-14 relative">
                <div className="inline-flex items-center gap-3 mb-4">
                    <span className="w-8 h-px bg-gradient-to-r from-transparent to-primary-400 animate-pulse"></span>
                    <span className="text-xs font-mono text-primary-400 uppercase tracking-[0.3em]">{t('verifiedFeedback' as any)}</span>
                    <span className="w-8 h-px bg-gradient-to-l from-transparent to-primary-400 animate-pulse"></span>
                </div>
                <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-3">
                    <span className="text-shimmer bg-clip-text text-transparent bg-gradient-to-r from-white via-primary-200 to-white">{t('testimonialsTitle')}</span>
                </h2>
                <p className="text-slate-400 text-sm max-w-xl mx-auto mb-8">{t('testimonialsSubtitle')}</p>

                {/* Rating summary badge */}
                {ratingCount > 0 && (
                    <div className="inline-flex items-center gap-4 bg-navy-900/80 backdrop-blur-sm border border-white/10 rounded-2xl px-6 py-4 shadow-[0_0_30px_-10px_rgba(56,189,248,0.3)] animate-in fade-in slide-in-from-bottom-4">
                        <div className="text-4xl font-display font-bold text-white">{avgRating.toFixed(1)}</div>
                        <div className="w-px h-10 bg-white/10"></div>
                        <div className="text-start">
                            <div className="flex items-center gap-0.5 mb-1">{[1, 2, 3, 4, 5].map(star => <Star key={star} className={`w-4 h-4 ${star <= Math.round(avgRating) ? 'text-amber-400 fill-current' : 'text-slate-600'}`} />)}</div>
                            <div className="text-[11px] text-slate-400 font-mono">{t('basedOn')} {ratingCount} {t('reviews')}</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Testimonial spotlight card */}
            {testimonials.length > 0 ? (
                <div className="relative mb-12">
                    <div className="relative bg-navy-900/90 backdrop-blur-md rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden">
                        {/* Top accent line */}
                        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary-400/60 to-transparent"></div>
                        {/* Corner glow */}
                        <div className="absolute -top-20 -left-20 w-64 h-64 bg-primary-500/10 rounded-full blur-[80px] pointer-events-none"></div>

                        <Quote className="absolute top-8 left-8 rtl:left-auto rtl:right-8 text-primary-500/15 w-20 h-20 rotate-180 rtl:rotate-0 pointer-events-none" />

                        <div className="relative px-8 py-12 md:px-20 md:py-16">
                            <div className="text-center max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500" key={currentIndex}>
                                {/* Avatar with ring */}
                                <div className="flex justify-center mb-6">
                                    <div className="relative">
                                        <div className="absolute inset-0 bg-primary-500 rounded-full blur-md opacity-40 animate-pulse-slow"></div>
                                        {current.userPhoto
                                            ? <img src={current.userPhoto} alt={current.userName} className="relative w-20 h-20 rounded-full border-2 border-primary-400/60 object-cover shadow-xl ring-4 ring-primary-500/10" />
                                            : <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-primary-500/30 to-primary-600/10 border-2 border-primary-400/60 flex items-center justify-center text-primary-300 ring-4 ring-primary-500/10"><User className="w-9 h-9" /></div>}
                                    </div>
                                </div>

                                {/* Stars */}
                                <div className="flex justify-center gap-1 mb-6">{[...Array(5)].map((_, i) => <Star key={i} className={`w-5 h-5 ${i < (current.rating || 5) ? 'text-amber-400 fill-current drop-shadow-[0_0_6px_rgba(251,191,36,0.4)]' : 'text-slate-700'}`} />)}</div>

                                <blockquote className="text-xl md:text-2xl text-slate-100 font-light leading-relaxed mb-8">
                                    "{current.text}"
                                </blockquote>

                                <div className="flex flex-col items-center">
                                    <h4 className="font-display font-bold text-primary-400 text-lg">{current.userName}</h4>
                                </div>
                            </div>
                        </div>

                        {/* Navigation arrows */}
                        {testimonials.length > 1 && (<>
                            <button onClick={handlePrev} aria-label="Previous testimonial" className="absolute left-4 rtl:right-4 rtl:left-auto top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/5 hover:bg-primary-500 border border-white/10 hover:border-primary-400 flex items-center justify-center text-slate-300 hover:text-white transition-all duration-300 hover:scale-110 backdrop-blur-sm"><ChevronLeft className="w-5 h-5 rtl:rotate-180" /></button>
                            <button onClick={handleNext} aria-label="Next testimonial" className="absolute right-4 rtl:left-4 rtl:right-auto top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/5 hover:bg-primary-500 border border-white/10 hover:border-primary-400 flex items-center justify-center text-slate-300 hover:text-white transition-all duration-300 hover:scale-110 backdrop-blur-sm"><ChevronRight className="w-5 h-5 rtl:rotate-180" /></button>
                        </>)}
                    </div>

                    {/* Dots indicator */}
                    {testimonials.length > 1 && (
                        <div className="flex justify-center gap-2 mt-6">
                            {testimonials.map((_, i) => (
                                <button key={i} onClick={() => { playClick(); setCurrentIndex(i); }} aria-label={`Go to testimonial ${i + 1}`}
                                    className={`h-2 rounded-full transition-all duration-300 ${i === currentIndex ? 'w-8 bg-primary-400' : 'w-2 bg-white/20 hover:bg-white/40'}`}></button>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="text-center py-16 bg-navy-900/80 backdrop-blur-sm rounded-[2rem] border border-white/10 mb-12 shadow-xl animate-in fade-in zoom-in duration-500 relative overflow-hidden">
                    <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary-500/10 rounded-full blur-[80px] pointer-events-none"></div>
                    <div className="relative w-16 h-16 bg-gradient-to-br from-primary-500/20 to-primary-600/5 border border-primary-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary-400"><MessageCircle className="w-8 h-8" /></div>
                    <p className="text-lg font-bold text-white relative">{t('noTestimonials')}</p>
                    <p className="text-slate-400 text-sm mt-2 max-w-xs mx-auto relative">{t('beFirstReview' as any)}</p>
                </div>
            )}

            {/* CTA button */}
            <div className="text-center">
                <button onClick={() => { playClick(); setIsReviewFormOpen(!isReviewFormOpen); }} onMouseEnter={playHover}
                    className={`group inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-bold transition-all duration-300 ${isReviewFormOpen ? 'bg-white/10 text-white border border-white/20' : 'bg-primary-500 text-white hover:bg-primary-400 shadow-[0_0_25px_-5px_rgba(14,165,233,0.5)] hover:shadow-[0_0_35px_-5px_rgba(14,165,233,0.7)] hover:-translate-y-0.5'}`}>
                    {isReviewFormOpen ? <X className="w-4 h-4" /> : <MessageCircle className="w-4 h-4 group-hover:scale-110 transition-transform" />}
                    {isReviewFormOpen ? t('closeForm' as any) : t('leaveReview')}
                </button>
            </div>

            {/* Review form */}
            {isReviewFormOpen && (
                <form onSubmit={handleSubmitReview} className="mt-10 max-w-lg mx-auto bg-navy-900/90 backdrop-blur-md rounded-[1.5rem] border border-white/10 shadow-2xl overflow-hidden animate-in slide-in-from-top-4 fade-in duration-500">
                    <div className="h-1 bg-gradient-to-r from-primary-500 via-primary-400 to-primary-500"></div>
                    <div className="p-8">
                        <div className="text-center mb-6">
                            <h3 className="text-xl font-display font-bold text-white mb-1">{t('reviewFormTitle' as any)}</h3>
                            <p className="text-slate-400 text-xs">{t('reviewFormSubtitle' as any)}</p>
                        </div>

                        {!user && (
                            <div className="mb-5">
                                <label className="block text-[11px] font-bold text-primary-300 uppercase tracking-wider mb-2">{t('yourName')}</label>
                                <input type="text" value={guestName} onChange={e => setGuestName(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary-400 focus:bg-white/[0.07] focus:ring-2 focus:ring-primary-500/20 text-sm transition-all"
                                    placeholder={t('guestNamePlaceholder')} required />
                            </div>
                        )}

                        <div className="mb-5">
                            <label className="block text-[11px] font-bold text-primary-300 uppercase tracking-wider mb-3">{t('overallRating' as any)}</label>
                            <div className="flex justify-center gap-2 bg-white/5 border border-white/10 rounded-xl py-4" onMouseLeave={() => setHoverRating(0)}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button type="button" key={star}
                                        onMouseEnter={() => { playHover(); setHoverRating(star); }}
                                        onClick={() => { playClick(); setRating(star); }}
                                        className="focus:outline-none transition-transform hover:scale-125 active:scale-95">
                                        <Star className={`w-8 h-8 transition-all duration-200 ${(hoverRating || rating) >= star ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 'text-slate-600'}`} />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-[11px] font-bold text-primary-300 uppercase tracking-wider mb-2">{t('yourOpinion' as any)}</label>
                            <textarea value={reviewText} onChange={e => setReviewText(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary-400 focus:bg-white/[0.07] focus:ring-2 focus:ring-primary-500/20 text-sm h-32 resize-none transition-all"
                                placeholder={t('writeReview')} required />
                        </div>

                        <button type="submit" className="w-full bg-gradient-to-r from-primary-600 to-primary-500 text-white py-4 rounded-xl font-bold hover:from-primary-500 hover:to-primary-400 transition-all shadow-[0_0_20px_-5px_rgba(14,165,233,0.5)] hover:shadow-[0_0_30px_-5px_rgba(14,165,233,0.7)] hover:-translate-y-0.5 flex items-center justify-center gap-2">
                            <MessageCircle className="w-4 h-4" />{t('submitReview')}
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
};

export default function Home() {
  const { config } = useConfig();
  const { t, language } = useLanguage();
  const { playHover, playClick, playWelcome } = useSound();
  
  const [latestDev, setLatestDev] = useState<Project | null>(null);
  const [latestDesign, setLatestDesign] = useState<DesignItem | null>(null);
  const [latestBlog, setLatestBlog] = useState<BlogPost | null>(null);
  const [showSpeechBubble, setShowSpeechBubble] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => { setShowSpeechBubble(true); playWelcome(); }, 800);
    return () => clearTimeout(timer);
  }, [playWelcome]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const { currentTarget, clientX, clientY } = e;
    const { left, top } = currentTarget.getBoundingClientRect();
    const mouseX = clientX - left;
    const mouseY = clientY - top;
    currentTarget.style.setProperty('--mouse-x', `${mouseX}px`);
    currentTarget.style.setProperty('--mouse-y', `${mouseY}px`);
  };

  useEffect(() => {
    getProjects().then(projects => {
        const dev = projects.find(p => p.category === 'Dev');
        if (dev) setLatestDev(dev);
    });
    getBlogPosts().then(posts => {
        if (posts && posts.length > 0) setLatestBlog(posts[0]);
    });
    const unsubDesigns = subscribeToDesignItems(items => {
        if (items && items.length > 0) setLatestDesign(items[0]);
    });
    return () => unsubDesigns();
  }, []);

  const scrollToProjects = () => {
    playClick();
    const element = document.getElementById('selected-works');
    if (element) { element.scrollIntoView({ behavior: 'smooth' }); }
  };

  // Determine localized Hero content
  const heroTitle = language === 'ar' 
    ? (config.heroTitleAr || t('heroTitle')) 
    : config.heroTitle;
    
  const heroSubtitle = language === 'ar' 
    ? (config.heroSubtitleAr || t('heroSubtitle')) 
    : config.heroSubtitle;

  const heroBio = language === 'ar' 
    ? (config.bioAr || t('heroBio')) 
    : config.bio;

  const ShowcaseCard = ({ type, title, image, link, icon: Icon, subtitle }: { type: string; title: string; image: string; link: string; icon: any; subtitle?: string; }) => (
    <Link to={link} onMouseEnter={playHover} onMouseMove={handleMouseMove} onClick={playClick} className="group spotlight-group relative bg-primary-500 rounded-2xl overflow-hidden border border-primary-400/50 hover:border-white/50 transition-all duration-500 hover:-translate-y-2 shadow-card hover:shadow-glow flex flex-col h-full">
        <div className="relative h-56 overflow-hidden bg-slate-900">
            <ImageWithLoader src={image} alt={title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" containerClassName="w-full h-full" />
            <div className="absolute top-4 left-4 z-20"><span className="px-3 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase border bg-white/95 text-navy-900 border-navy-900/10 shadow-sm flex items-center"><Icon className="w-3 h-3 mr-1.5" /> {type}</span></div>
        </div>
        <div className="p-6 relative z-10 flex-1 flex flex-col">
            <h3 className="text-xl font-display font-bold text-white group-hover:text-white transition-colors mb-2">{title}</h3>
            {subtitle && <p className="text-white/80 text-sm line-clamp-2 mb-4 font-normal leading-relaxed">{subtitle}</p>}
            <div className="flex items-center justify-between border-t border-white/20 pt-4 mt-auto"><span className="text-xs text-white/90 font-mono group-hover:text-white transition-colors">{t('viewDetails')}</span><div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-white group-hover:bg-white group-hover:text-primary-600 transition-all duration-300 transform group-hover:rotate-[-45deg] rtl:group-hover:rotate-[45deg]"><ArrowRight className="w-4 h-4 rtl:rotate-180" /></div></div>
        </div>
    </Link>
  );

  const getLocalizedTitle = (item: any) => (language === 'ar' && item.titleAr) ? item.titleAr : item.title;
  const getLocalizedDesc = (item: any) => (language === 'ar' && item.descriptionAr) ? item.descriptionAr : item.description;
  const getLocalizedExcerpt = (item: any) => (language === 'ar' && item.excerptAr) ? item.excerptAr : item.excerpt;

  return (
    <div className="relative">
      <section id="about" className="relative pt-12 pb-24 px-4 sm:px-6 lg:px-8 text-center max-w-4xl mx-auto z-10">
        <div className="inline-flex items-center space-x-2 rtl:space-x-reverse bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-8 animate-in fade-in slide-in-from-top-4 duration-700 animate-float-slow">
           <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-200 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-primary-400"></span></span>
           <span className="text-xs font-mono text-primary-200 uppercase tracking-widest">{t('availableForHire')}</span>
        </div>
        {config.heroImage && (
            <div className="relative w-32 h-32 md:w-40 md:h-40 mx-auto translate-x-12 md:translate-x-0 mb-8 animate-in zoom-in duration-700 group">
                <div className="absolute inset-0 bg-primary-500 rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition-opacity animate-pulse-slow"></div>
                <img src={config.heroImage} alt={heroTitle} className="relative w-full h-full object-cover rounded-full border-2 border-white/20 shadow-2xl z-10 ring-4 ring-white/5" />
                {showSpeechBubble && (
                    <div className="absolute z-50 bg-white text-navy-900 rounded-2xl shadow-xl animate-in zoom-in duration-700 border-2 border-slate-100 w-28 p-2.5 right-[105%] -top-2 mr-2 md:w-96 md:p-8 md:right-full md:mr-8 md:top-0 md:left-auto md:mt-0 md:translate-x-0">
                        <button onClick={(e) => { e.stopPropagation(); setShowSpeechBubble(false); }} className="absolute top-1 left-1 md:top-3 md:left-3 text-slate-400 hover:text-red-500 transition-colors p-0.5 md:p-1"><X className="w-2.5 h-2.5 md:w-4 md:h-4" /></button>
                        <div className="flex items-start gap-2 mt-1 md:mt-2"><div className="flex-1 text-start md:pl-2"><h4 className="font-bold text-navy-900 text-[10px] md:text-2xl mb-0.5 md:mb-3 font-display">{t('welcomeTitle')}</h4><p className="text-slate-600 text-[8px] md:text-base leading-relaxed font-medium">{t('welcomeMsg')}</p></div></div>
                        <div className="absolute w-2.5 h-2.5 md:w-4 md:h-4 bg-white rounded-full border border-slate-100 top-3 -right-1 md:top-1/2 md:-translate-y-1/2 md:left-auto md:translate-x-0 md:-right-2"></div>
                        <div className="absolute w-1 h-1 md:w-2 md:h-2 bg-white rounded-full border border-slate-100 opacity-80 top-4 -right-2 md:top-1/2 md:-translate-y-1/2 md:left-auto md:translate-x-0 md:-right-3.5"></div>
                    </div>
                )}
            </div>
        )}
        <h1 className="text-5xl md:text-7xl font-display font-bold text-white tracking-tight mb-6 leading-tight whitespace-pre-line drop-shadow-sm animate-in fade-in zoom-in-95 duration-1000 delay-100"><span className="text-shimmer bg-clip-text text-transparent bg-gradient-to-r from-white via-primary-200 to-white">{heroTitle}</span></h1>
        <p className="text-xl md:text-2xl text-primary-200 font-display mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200">{heroSubtitle}</p>
        <p className="max-w-2xl mx-auto text-lg text-slate-200 leading-relaxed mb-10 font-light whitespace-pre-wrap animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">{heroBio}</p>
        <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6 rtl:space-x-reverse animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-500">
          <button onClick={scrollToProjects} onMouseEnter={playHover} className="group relative px-8 py-4 bg-white text-navy-900 rounded-full font-bold transition-all hover:-translate-y-1 shadow-lg shadow-black/10 hover:shadow-primary-500/20 overflow-hidden">
             <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-slate-200/50 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] rtl:skew-x-12"></div>
            <span className="relative z-10 flex items-center">{t('viewWork')} <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" /></span>
          </button>
          <Link to="/contact" onMouseEnter={playHover} onClick={playClick} className="px-8 py-4 rounded-full font-bold text-white border border-white/20 hover:bg-white/10 transition-colors backdrop-blur-md animate-pulse-slow">{t('contactMe')}</Link>
        </div>
      </section>

      <ServicesSection />

      <section id="selected-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-white/10 bg-navy-900/50 backdrop-blur-3xl rounded-t-[3rem] shadow-2xl z-20 relative">
        <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold text-white mb-2">{t('selectedWorks')}</h2>
            <p className="text-slate-300 text-sm">{t('exploreWorks')}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {latestDev && (
                <ShowcaseCard 
                    type={t('software')} 
                    title={getLocalizedTitle(latestDev)} 
                    subtitle={getLocalizedDesc(latestDev)}
                    image={latestDev.images[0]} 
                    link={`/project/${latestDev.id}`}
                    icon={Code}
                />
            )}
            {latestDesign && (
                <ShowcaseCard 
                    type={t('designs')} 
                    title={getLocalizedTitle(latestDesign) || "Latest Design"} 
                    subtitle="Visual composition and branding aesthetics."
                    image={latestDesign.imageUrl} 
                    link="/designs"
                    icon={Palette}
                />
            )}
            {latestBlog && (
                <ShowcaseCard 
                    type={t('blog')} 
                    title={getLocalizedTitle(latestBlog)} 
                    subtitle={getLocalizedExcerpt(latestBlog)}
                    image={latestBlog.image} 
                    link={`/blog/${latestBlog.id}`}
                    icon={BookOpen}
                />
            )}
        </div>
        {!latestDev && !latestDesign && !latestBlog && (<div className="text-center py-20 text-slate-500 border border-dashed border-white/10 rounded-3xl"><p>Content is being curated. Check back soon.</p></div>)}
      </section>

      <SkillsSection />

      <Testimonials />
    </div>
  );
}