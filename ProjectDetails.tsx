
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Project, Comment, UserProfile } from '../types';
import { getProjects, subscribeToComments, postComment, submitRating, likeProject } from '../services/db';
import { Star, ArrowLeft, Send, CheckCircle2, User, Clock, Check, X, Heart } from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';

const ProofreadingViewer = ({ original, polished }: { original: string, polished: string }) => {
  const { t } = useLanguage();
  return (
    <div className="my-12 glass-panel rounded-2xl overflow-hidden border border-white/50 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
        <h3 className="text-sm font-bold text-primary-600 flex items-center uppercase tracking-wider">
          <CheckCircle2 className="w-5 h-5 mr-2" />
          {t('diffView')}
        </h3>
        <span className="text-[10px] bg-primary-50 text-primary-700 px-2 py-1 rounded border border-primary-200">{t('comparisonMode')}</span>
      </div>
      <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
        <div className="p-8 bg-red-50 relative group">
          <span className="absolute top-4 right-4 text-[10px] font-bold text-red-700/50 uppercase">{t('original')}</span>
          <p className="text-slate-700 leading-8 font-serif whitespace-pre-wrap decoration-red-500/30 text-lg">
            {original}
          </p>
        </div>
        <div className="p-8 bg-emerald-50 relative">
          <span className="absolute top-4 right-4 text-[10px] font-bold text-emerald-700/50 uppercase">{t('polished')}</span>
          <p className="text-slate-900 leading-8 font-serif whitespace-pre-wrap text-lg">
            {polished}
          </p>
        </div>
      </div>
    </div>
  );
};

export default function ProjectDetails({ user }: { user: UserProfile | null }) {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [guestName, setGuestName] = useState('');
  
  // Rating State
  const [userRating, setUserRating] = useState(0); 
  const [hoverRating, setHoverRating] = useState(0); 
  const [pendingRating, setPendingRating] = useState(0); 
  const [showThankYou, setShowThankYou] = useState(false);

  // Like State
  const [isLiked, setIsLiked] = useState(false);

  const { playHover, playClick, playSuccess } = useSound();
  const { t, language } = useLanguage();
  const { showToast } = useToast();

  useEffect(() => {
    if (id) {
      // Check if liked before
      const storedLikes = localStorage.getItem('user_liked_projects');
      if (storedLikes) {
          const likes = JSON.parse(storedLikes);
          if (likes[id]) setIsLiked(true);
      }

      getProjects().then(projects => {
        const found = projects.find(p => p.id === id);
        if (found) setProject(found);
      });
      
      const unsub = subscribeToComments(id, setComments);
      return () => unsub();
    }
  }, [id]);

  const handleLike = async () => {
      if (!id || isLiked) return;
      playSuccess();
      setIsLiked(true);
      
      // Update local storage
      const storedLikes = localStorage.getItem('user_liked_projects');
      const likes = storedLikes ? JSON.parse(storedLikes) : {};
      likes[id] = true;
      localStorage.setItem('user_liked_projects', JSON.stringify(likes));

      // Optimistic update
      setProject(prev => prev ? { ...prev, likes: (prev.likes || 0) + 1 } : null);

      await likeProject(id);
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newComment.trim()) return;
    if (!user && !guestName.trim()) {
        showToast("Please enter your name.", "error");
        return;
    }
    playClick();
    await postComment(id, user, newComment, guestName);
    playSuccess();
    if (!user || !user.isAdmin) {
        showToast(t('commentSubmitted'), 'success');
    } else {
        showToast("Comment posted successfully!", "success");
    }
    setNewComment('');
    setGuestName('');
  };

  const onStarClick = (score: number) => {
    playClick();
    setPendingRating(score);
  };

  const confirmRating = async () => {
    if (!id || pendingRating === 0) return;
    playSuccess();
    setUserRating(pendingRating);
    await submitRating(id, user ? user.uid : null, pendingRating);
    setPendingRating(0);
    setShowThankYou(true);
    setTimeout(() => setShowThankYou(false), 3000);
  };

  const cancelRating = () => {
      playClick();
      setPendingRating(0);
  }

  if (!project) return <div className="p-20 text-center text-primary-200"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-primary-500 mx-auto"></div></div>;

  const title = (language === 'ar' && project.titleAr) ? project.titleAr : project.title;
  const description = (language === 'ar' && project.descriptionAr) ? project.descriptionAr : project.description;

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <Link 
        to="/" 
        onClick={playClick}
        onMouseEnter={playHover}
        className="inline-flex items-center text-primary-200 hover:text-white mb-8 transition-colors group animate-in slide-in-from-left-4 fade-in duration-500"
      >
        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center mr-3 group-hover:bg-primary-500 group-hover:text-white transition-all rtl:ml-3 rtl:mr-0">
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        </div>
        <span className="text-sm font-medium">{t('backToPortfolio')}</span>
      </Link>

      <div className="mb-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 animate-in slide-in-from-bottom-4 fade-in duration-700 delay-100">
            <div>
                <span className="text-primary-300 font-mono text-xs uppercase tracking-widest mb-2 block">{project.category}</span>
                <h1 className="text-4xl md:text-6xl font-display font-bold text-white">{title}</h1>
            </div>
            <div className="flex items-center space-x-4">
                 <button onClick={handleLike} className={`px-4 py-2 rounded-lg flex items-center space-x-2 border shadow-lg transform hover:scale-105 transition-all ${isLiked ? 'bg-navy-900 border-navy-900 text-white' : 'bg-white border-white/20 hover:bg-navy-50 hover:text-navy-900 text-slate-700'}`}>
                     <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} /><span className="font-bold">{project.likes || 0}</span>
                 </button>
                 <div className="bg-white px-4 py-2 rounded-lg flex items-center space-x-2 border border-white/20 shadow-lg transform hover:scale-105 transition-transform">
                     <Star className="w-5 h-5 text-amber-400 fill-current" />
                     <div className="flex flex-col"><span className="text-lg font-bold text-navy-900 leading-none">{project.ratingAvg.toFixed(1)}</span><span className="text-[10px] text-slate-500">{project.ratingCount} {t('reviews')}</span></div>
                 </div>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-10 animate-in slide-in-from-bottom-8 fade-in duration-700 delay-200">
            {project.images.map((img, idx) => (
                <img key={idx} src={img} alt={`${title} ${idx}`} className={`rounded-xl w-full object-cover border border-white/20 shadow-xl transition-transform duration-700 hover:scale-[1.02] ${idx === 0 && project.images.length > 1 ? 'col-span-2 h-96' : 'h-64'}`} />
            ))}
        </div>

        <div className="glass-panel p-8 rounded-3xl border border-white/50 mb-10 animate-in slide-in-from-bottom-8 fade-in duration-700 delay-300">
            <div className="prose prose-lg max-w-none prose-headings:font-display prose-headings:text-navy-900 prose-p:text-slate-600 prose-a:text-primary-600">
            <p>{description}</p>
            </div>
        </div>

        {project.category === 'Proofread' && project.originalText && project.proofreadText && (
          <ProofreadingViewer original={project.originalText} polished={project.proofreadText} />
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-8 lg:gap-12 border-t border-white/10 pt-12 animate-in slide-in-from-bottom-12 fade-in duration-700 delay-500">
        <div className="lg:col-span-1">
          <div className="glass-panel p-6 rounded-2xl border border-white/50 sticky top-24 transition-all hover:shadow-xl">
             <h3 className="text-lg font-bold text-navy-900 mb-2">{t('rateProject')}</h3>
             <p className="text-slate-500 text-sm mb-6">{t('tapToRate')}</p>
             {showThankYou ? (
                 <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-xl text-center font-bold animate-in zoom-in duration-300 flex flex-col items-center">
                    <CheckCircle2 className="w-8 h-8 mb-2 text-emerald-500" />
                    {t('ratingThanks')}
                 </div>
             ) : (
                <>
                    <div className="flex justify-center gap-2 mb-4" onMouseLeave={() => setHoverRating(0)}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} onMouseEnter={() => { playHover(); setHoverRating(star); }} onClick={() => onStarClick(star)} className="focus:outline-none transition-transform duration-200 hover:scale-125 active:scale-95" disabled={pendingRating > 0}>
                        <Star className={`w-8 h-8 transition-colors duration-200 ${(hoverRating >= star || userRating >= star || pendingRating >= star) ? 'fill-primary-500 text-primary-500 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]' : 'text-slate-300'}`} />
                        </button>
                    ))}
                    </div>
                    {pendingRating > 0 && (
                        <div className="animate-in slide-in-from-top-2 fade-in duration-300">
                            <p className="text-center text-xs font-bold text-navy-900 mb-3">{t('confirmRating')}</p>
                            <div className="flex gap-2">
                                <button onClick={confirmRating} className="flex-1 bg-primary-600 text-white py-2 rounded-lg font-bold text-sm hover:bg-primary-500 transition-colors flex items-center justify-center"><Check className="w-4 h-4 mr-1" /> {t('confirm')}</button>
                                <button onClick={cancelRating} className="flex-1 bg-slate-100 text-slate-600 py-2 rounded-lg font-bold text-sm hover:bg-slate-200 transition-colors flex items-center justify-center"><X className="w-4 h-4 mr-1" /> {t('cancel')}</button>
                            </div>
                        </div>
                    )}
                </>
             )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-2xl font-display font-bold text-white mb-8 flex items-center">
             {t('comments')} 
             <span className="ml-3 text-sm bg-white/10 text-white px-2 py-1 rounded-full font-sans font-normal border border-white/10">{comments.filter(c => c.status === 'approved' || (user && user.isAdmin)).length}</span>
          </h3>
          <form onSubmit={handleComment} className="mb-10 flex flex-col gap-4">
               <div className="flex gap-4 items-start">
                   <img src={user?.photoURL || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'} className="w-10 h-10 rounded-full bg-white border border-white/20" alt="" />
                   <div className="flex-1 space-y-3">
                        {!user && <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder={t('guestNamePlaceholder')} className="w-full md:w-1/2 bg-white border border-white/20 rounded-xl p-3 text-navy-900 focus:outline-none focus:border-primary-500 transition-all text-sm" required />}
                        <div className="relative group"><textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} onFocus={playHover} placeholder={t('leaveComment')} className="w-full bg-white border border-white/20 rounded-xl p-4 text-navy-900 focus:outline-none focus:border-primary-500/50 focus:ring-4 focus:ring-primary-500/10 transition-all min-h-[120px] resize-none shadow-lg placeholder:text-slate-400" required /><button type="submit" onMouseEnter={playHover} className="absolute bottom-4 right-4 bg-primary-600 text-white p-2 rounded-lg hover:bg-primary-500 transition-all shadow-lg hover:shadow-primary-500/30"><Send className="w-4 h-4" /></button></div>
                   </div>
               </div>
          </form>
          <div className="space-y-6">
            {comments.filter(c => c.status === 'approved' || (user && user.isAdmin)).map((comment, index) => (
              <div key={comment.id} className={`glass-panel p-5 rounded-xl border border-white/50 transition-all animate-in slide-in-from-bottom-2 fade-in duration-500 ${comment.status === 'pending' ? 'opacity-70 border-dashed border-yellow-500/50 bg-yellow-50' : 'hover:border-primary-200'}`} style={{ animationDelay: `${index * 100}ms` }}>
                <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">{comment.userPhoto ? <img src={comment.userPhoto} alt={comment.userName} className="w-10 h-10 rounded-full border border-slate-200" /> : <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border border-slate-200"><User className="w-5 h-5" /></div>}</div>
                    <div className="flex-1">
                        <div className="flex justify-between items-center mb-2"><h4 className="font-bold text-navy-900 text-sm">{comment.userName}</h4><div className="flex items-center text-[10px] text-slate-500 font-mono"><Clock className="w-3 h-3 mr-1" />{new Date(comment.timestamp).toLocaleDateString()}</div></div>
                        <p className="text-slate-700 text-sm leading-relaxed">{comment.text}</p>
                        {comment.status === 'pending' && <div className="mt-2 text-[10px] text-yellow-600 font-bold uppercase tracking-wider">{t('awaitingModeration')}</div>}
                    </div>
                </div>
              </div>
            ))}
            {comments.length === 0 && <div className="text-center py-10 text-primary-200"><p>No comments yet. Be the first to start the discussion.</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
