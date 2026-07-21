
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { VideoItem, Comment, UserProfile } from '../types';
import { getVideoById, interactWithVideo, postVideoComment, subscribeToVideoComments, subscribeToAuth } from '../services/db';
import { VideoPlayer } from '../components/VideoPlayer';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowLeft, Eye, Heart, Share2, MessageSquare, Send, User, CheckCircle2, Clock, Film } from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { useToast } from '../contexts/ToastContext';

export default function VideoDetails() {
  const { id } = useParams<{ id: string }>();
  const [video, setVideo] = useState<VideoItem | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [guestName, setGuestName] = useState('');
  const [user, setUser] = useState<UserProfile | null>(null);
  
  const [hasLiked, setHasLiked] = useState(false);
  const [copied, setCopied] = useState(false);

  const { t, language } = useLanguage();
  const { playHover, playClick, playSuccess } = useSound();
  const { showToast } = useToast();

  useEffect(() => {
     subscribeToAuth(setUser);
     if (id) {
         getVideoById(id).then(v => {
             if (v) {
                 setVideo(v);
                 interactWithVideo(id, 'view');
             }
         });
         const unsub = subscribeToVideoComments(id, setComments);
         return () => unsub();
     }
  }, [id]);

  const handleLike = async () => {
      if (!id || hasLiked) return;
      playSuccess();
      setHasLiked(true);
      setVideo(prev => prev ? { ...prev, likes: (prev.likes || 0) + 1 } : null);
      await interactWithVideo(id, 'like');
  };

  const handleShare = () => {
      playClick();
      const url = window.location.href;
      navigator.clipboard.writeText(url);
      setCopied(true);
      showToast(t('linkCopied'), 'success');
      setTimeout(() => setCopied(false), 2000);
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newComment.trim()) return;
    if (!user && !guestName.trim()) {
        showToast("Please enter your name.", "error");
        return;
    }
    playClick();
    
    await postVideoComment(id, user, newComment, guestName);
    
    playSuccess();
    if (!user || !user.isAdmin) {
        showToast(t('commentSubmitted'), 'success');
    }
    setNewComment('');
    setGuestName('');
  };

  const getPlayerClasses = () => {
      if (!video) return "w-full aspect-video";
      
      switch(video.aspectRatio) {
          case 'vertical':
              return "w-full max-w-sm mx-auto aspect-[9/16]";
          case 'square':
              return "w-full max-w-lg mx-auto aspect-square";
          default:
              return "w-full aspect-video";
      }
  };

  if (!video) return <div className="p-20 text-center text-white"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-red-500 mx-auto"></div></div>;

  const title = (language === 'ar' && video.titleAr) ? video.titleAr : video.title;
  const description = (language === 'ar' && video.descriptionAr) ? video.descriptionAr : video.description;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
        <Link 
          to="/videos" 
          onClick={playClick}
          onMouseEnter={playHover}
          className="inline-flex items-center text-slate-400 hover:text-white mb-8 transition-colors group"
        >
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center mr-3 group-hover:bg-red-600 group-hover:text-white transition-all rtl:ml-3 rtl:mr-0">
              <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
          </div>
          <span className="text-sm font-bold">{t('videoGallery')}</span>
        </Link>

        <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-2xl mb-8 animate-in zoom-in-95 duration-700 flex flex-col">
            <div className="w-full bg-black flex justify-center">
                <VideoPlayer 
                    url={video.videoUrl} 
                    platform={video.platform} 
                    title={title} 
                    thumbnail={video.thumbnail} 
                    className={getPlayerClasses()}
                    autoPlay={false}
                />
            </div>
            
            <div className="p-6 md:p-8 bg-white w-full text-slate-700">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div className="flex-1">
                        <h1 className="text-2xl md:text-3xl font-display font-bold text-navy-900 mb-3">{title}</h1>
                        <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{description}</p>
                    </div>
                    <div className="flex flex-col gap-3 min-w-[140px]">
                        <button onClick={handleLike} className={`flex items-center justify-center space-x-2 px-6 py-3 rounded-xl transition-all font-bold border w-full ${hasLiked ? 'bg-navy-900 text-white border-navy-900 shadow-lg shadow-navy-900/30' : 'bg-slate-100 text-slate-600 border-slate-200 hover:border-navy-900 hover:text-navy-900 hover:bg-white'}`}>
                            <Heart className={`w-5 h-5 ${hasLiked ? 'fill-current animate-bounce' : ''}`} />
                            <span>{video.likes || 0}</span>
                        </button>
                        <button onClick={handleShare} className={`flex items-center justify-center space-x-2 px-6 py-3 rounded-xl border transition-all font-bold w-full ${copied ? 'bg-green-600 text-white border-green-600' : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-white hover:text-navy-900'}`}>
                            {copied ? <CheckCircle2 className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
                            <span>{t('share')}</span>
                        </button>
                    </div>
                </div>
                <div className="flex items-center mt-6 pt-6 border-t border-slate-100 text-xs text-slate-500 font-mono">
                    <span className="flex items-center mr-6"><Eye className="w-4 h-4 mr-2" /> {video.views} {t('views')}</span>
                    <span className="flex items-center"><Film className="w-4 h-4 mr-2" /> {video.platform.toUpperCase()}</span>
                </div>
            </div>
        </div>

        <div className="max-w-3xl mx-auto mt-16">
            <h3 className="text-2xl font-bold text-white mb-8 flex items-center"><MessageSquare className="w-6 h-6 mr-3 text-primary-500" />{t('comments')}</h3>
            <form onSubmit={handleComment} className="mb-12 bg-white p-6 rounded-2xl shadow-xl">
                 <div className="flex gap-4 items-start">
                   <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">{user?.photoURL ? <img src={user.photoURL} alt="" className="rounded-full" /> : <User className="w-5 h-5 text-slate-400" />}</div>
                   <div className="flex-1 space-y-4">
                       {!user && <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder={t('guestNamePlaceholder')} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-navy-900 focus:outline-none focus:border-primary-500 text-sm font-bold" required />}
                       <div className="relative"><textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder={t('leaveComment')} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-navy-900 focus:outline-none focus:border-primary-500 min-h-[100px] resize-none" required /><button type="submit" className="absolute bottom-3 right-3 p-2 bg-primary-600 rounded-lg text-white hover:bg-primary-500 transition-colors shadow-lg"><Send className="w-4 h-4" /></button></div>
                   </div>
                 </div>
            </form>
            <div className="space-y-6">
                {comments.filter(c => c.status === 'approved' || (user && user.isAdmin)).map((comment) => (
                    <div key={comment.id} className="flex gap-4 group">
                        <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 overflow-hidden">{comment.userPhoto ? <img src={comment.userPhoto} alt="" className="w-full h-full object-cover" /> : <User className="w-5 h-5 text-slate-400" />}</div>
                        <div className="flex-1 bg-white border border-slate-200 rounded-2xl rounded-tl-none p-5 shadow-sm"><div className="flex justify-between items-center mb-2"><h4 className="font-bold text-navy-900 text-sm">{comment.userName}</h4><span className="text-[10px] text-slate-400 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100">{new Date(comment.timestamp).toLocaleDateString()}</span></div><p className="text-slate-700 text-sm leading-relaxed">{comment.text}</p>{comment.status === 'pending' && <span className="text-[10px] text-yellow-600 mt-2 block font-bold uppercase tracking-wider">{t('awaitingModeration')}</span>}</div>
                    </div>
                ))}
            </div>
        </div>
    </div>
  );
}
