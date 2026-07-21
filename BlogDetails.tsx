
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BlogPost, Comment, UserProfile } from '../types';
import { getBlogPostById, interactWithPost, postBlogComment, subscribeToBlogComments, subscribeToAuth, getBlogPosts } from '../services/db';
import { translateContent } from '../services/gemini';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowLeft, Clock, Eye, Heart, Share2, Send, User, CheckCircle2, MessageSquare, Calendar, Languages, Loader2, Maximize2, X } from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { useToast } from '../contexts/ToastContext';

// Helper to inject lazy loading and styling to content images
const injectLazyLoading = (html: string) => {
  if (typeof DOMParser === 'undefined') return html;
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const images = doc.querySelectorAll('img');
  images.forEach(img => {
    img.setAttribute('loading', 'lazy');
    if (!img.className.includes('rounded')) {
       img.classList.add('rounded-xl', 'shadow-lg', 'my-8', 'w-full', 'object-cover');
    }
  });
  return doc.body.innerHTML;
};

export default function BlogDetails() {
  const { id } = useParams<{ id: string }>();
  const { t, language: siteLanguage } = useLanguage();
  
  const [post, setPost] = useState<BlogPost | null>(null);
  
  // Display Data
  const [displayTitle, setDisplayTitle] = useState('');
  const [displayContent, setDisplayContent] = useState('');
  
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([]);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isTranslatedView, setIsTranslatedView] = useState(false);
  const [cachedTranslation, setCachedTranslation] = useState<{title: string, content: string} | null>(null);
  const [isImageOpen, setIsImageOpen] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [guestName, setGuestName] = useState('');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [hasLiked, setHasLiked] = useState(false);
  const [hasViewed, setHasViewed] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const { playHover, playClick, playSuccess } = useSound();
  const { showToast } = useToast();
  
  const isArabicText = (text: string) => /[\u0600-\u06FF]/.test(text);

  useEffect(() => {
    const unsubAuth = subscribeToAuth(setUser);
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (id) {
      getBlogPostById(id).then(fetchedPost => {
        if (fetchedPost) {
            setPost(fetchedPost);
            
            // Initial Content Logic
            const hasManualArabic = fetchedPost.titleAr && fetchedPost.contentAr;
            
            if (siteLanguage === 'ar' && hasManualArabic) {
                setDisplayTitle(fetchedPost.titleAr!);
                setDisplayContent(injectLazyLoading(fetchedPost.contentAr!));
            } else {
                setDisplayTitle(fetchedPost.title);
                setDisplayContent(injectLazyLoading(fetchedPost.content));
            }

            getBlogPosts().then(allPosts => {
                const currentTags = fetchedPost.tags || [];
                if (currentTags.length > 0) {
                     const related = allPosts
                        .filter(p => p.id !== fetchedPost.id)
                        .map(p => ({
                            ...p,
                            matchCount: p.tags?.filter(t => currentTags.includes(t)).length || 0
                        }))
                        .filter(p => p.matchCount > 0)
                        .sort((a, b) => b.matchCount - a.matchCount)
                        .slice(0, 3);
                     setRelatedPosts(related);
                }
            });
        }
      });
      const unsubComments = subscribeToBlogComments(id, setComments);
      return () => unsubComments();
    }
  }, [id, siteLanguage]); // React to language change

  useEffect(() => {
    if (id && !hasViewed) {
        interactWithPost(id, 'view');
        setHasViewed(true);
        setPost(prev => prev ? { ...prev, views: (prev.views || 0) + 1 } : null);
    }
  }, [id, hasViewed]);

  const handleLike = async () => {
      if (!id || hasLiked) return;
      playSuccess();
      setHasLiked(true);
      setPost(prev => prev ? { ...prev, likes: (prev.likes || 0) + 1 } : null);
      await interactWithPost(id, 'like');
  };

  const handleShare = () => {
      playClick();
      const url = window.location.href;
      if (navigator.share) {
          navigator.share({
              title: post?.title,
              text: post?.excerpt,
              url: url
          }).catch(console.error);
      } else {
          navigator.clipboard.writeText(url);
          setCopied(true);
          showToast(t('linkCopied'), 'success');
          setTimeout(() => setCopied(false), 2000);
      }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newComment.trim()) return;
    if (!user && !guestName.trim()) {
        showToast("Please enter your name.", "error");
        return;
    }
    playClick();
    await postBlogComment(id, user, newComment, guestName);
    playSuccess();
    if (!user || !user.isAdmin) {
        showToast(t('commentSubmitted'), 'success');
    } else {
        showToast("Comment posted successfully!", "success");
    }
    setNewComment('');
    setGuestName('');
  };

  // AI Translation Toggle
  const toggleTranslation = async () => {
    if (!post) return;
    playClick();

    if (isTranslatedView) {
        // Revert
        const hasManualArabic = post.titleAr && post.contentAr;
        if (siteLanguage === 'ar' && hasManualArabic) {
             setDisplayTitle(post.titleAr!);
             setDisplayContent(injectLazyLoading(post.contentAr!));
        } else {
             setDisplayTitle(post.title);
             setDisplayContent(injectLazyLoading(post.content));
        }
        setIsTranslatedView(false);
        return;
    }

    if (cachedTranslation) {
        setDisplayTitle(cachedTranslation.title);
        setDisplayContent(injectLazyLoading(cachedTranslation.content));
        setIsTranslatedView(true);
        return;
    }

    setIsTranslating(true);
    try {
        const targetLang = siteLanguage === 'ar' ? 'ar' : 'en';
        const translatedTitle = await translateContent(post.title, targetLang);
        const translatedContent = await translateContent(post.content, targetLang);

        setCachedTranslation({ title: translatedTitle, content: translatedContent });
        setDisplayTitle(translatedTitle);
        setDisplayContent(injectLazyLoading(translatedContent));
        setIsTranslatedView(true);
        playSuccess();
    } catch (error) {
        console.error(error);
        showToast(t('translationFailed'), "error");
    } finally {
        setIsTranslating(false);
    }
  };

  if (!post) return <div className="p-20 text-center text-primary-200"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-primary-500 mx-auto"></div></div>;

  const isContentRTL = isArabicText(displayTitle + displayContent);
  const contentDir = isContentRTL ? 'rtl' : 'ltr';

  // Check if we need to show the translate button:
  // Only show if current content doesn't match site language AND there's no manual translation available
  const hasManualTranslation = (siteLanguage === 'ar' && post.titleAr) || (siteLanguage === 'en' && !isArabicText(post.title));
  // If we have manual translation, we already showed it in useEffect. 
  // Show translate button only if we want to force AI translation on top of what's displayed or switch languages dynamically.
  // Simplified logic: Show AI translate button if user wants to toggle language regardless of manual content presence (as manual content handles the default view).
  const targetLangLabel = siteLanguage === 'ar' ? 'العربية' : 'English';

  return (
    <>
      {isImageOpen && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300" onClick={() => setIsImageOpen(false)}>
           <button onClick={() => setIsImageOpen(false)} className="absolute top-6 right-6 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition-colors z-50"><X className="w-8 h-8" /></button>
           <img src={post.image} alt={post.title} className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-300" onClick={(e) => e.stopPropagation()} />
           <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/50 text-sm font-mono">{t('clickToExpand')}</div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link to="/blog" onClick={playClick} onMouseEnter={playHover} className="inline-flex items-center text-slate-400 hover:text-white mb-8 transition-colors group animate-in slide-in-from-left-4 fade-in duration-500">
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center mr-3 group-hover:bg-primary-600 group-hover:text-white transition-all rtl:ml-3 rtl:mr-0"><ArrowLeft className="w-5 h-5 rtl:rotate-180" /></div>
          <span className="text-sm font-bold">{t('blog')}</span>
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xl animate-in slide-in-from-bottom-8 fade-in duration-700">
            <div className="relative h-64 md:h-96 w-full bg-slate-100 group cursor-zoom-in overflow-hidden" onClick={() => setIsImageOpen(true)}>
              <img src={post.image} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none"></div>
              <div className="absolute top-4 right-4 bg-black/50 p-2 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-sm pointer-events-none"><Maximize2 className="w-5 h-5" /></div>
              <div className="absolute bottom-0 left-0 right-0 p-8 pointer-events-none" dir={contentDir}>
                  <div className="flex flex-wrap gap-2 mb-4">{post.tags.map(tag => <span key={tag} className="px-3 py-1 bg-primary-600 text-white text-xs font-bold uppercase tracking-wider rounded shadow-md">{tag}</span>)}</div>
                  <h1 className="text-3xl md:text-5xl font-display font-bold text-white mb-4 leading-tight drop-shadow-md">{displayTitle}</h1>
                  <div className="flex flex-wrap items-center text-slate-300 text-sm gap-6 font-medium"><span className="flex items-center"><Calendar className="w-4 h-4 mr-2 text-primary-400" /> {post.date}</span><span className="flex items-center"><Clock className="w-4 h-4 mr-2 text-primary-400" /> {post.readTime}</span><span className="flex items-center"><Eye className="w-4 h-4 mr-2 text-primary-400" /> {post.views || 0} {t('views')}</span></div>
              </div>
            </div>

            <div className="bg-slate-50 border-b border-slate-200 px-8 py-3 flex items-center justify-between">
                  <span className="text-xs text-slate-600 font-mono flex items-center"><Languages className="w-4 h-4 mr-2 text-slate-400" /> {isTranslatedView ? t('translatedContent') : t('originalLanguage')}</span>
                  <button onClick={toggleTranslation} disabled={isTranslating} className="flex items-center px-4 py-1.5 rounded-full bg-white text-primary-600 text-xs font-bold border border-primary-200 hover:bg-primary-50 transition-all disabled:opacity-50">
                      {isTranslating ? <Loader2 className="w-3 h-3 mr-2 animate-spin" /> : <Languages className="w-3 h-3 mr-2" />}
                      {isTranslating ? t('translating') : (isTranslatedView ? t('showOriginal') : `${t('translateTo')} ${targetLangLabel}`)}
                  </button>
            </div>

            <div className="p-8 md:p-12 bg-white text-slate-700" dir={contentDir}>
              <article className={`prose prose-lg max-w-none prose-headings:font-display prose-headings:text-navy-900 prose-headings:font-bold prose-body:text-slate-700 prose-p:text-slate-700 prose-p:leading-loose prose-p:font-light prose-p:text-lg prose-a:text-primary-600 prose-a:no-underline hover:prose-a:underline prose-strong:text-navy-900 prose-strong:font-bold prose-blockquote:border-l-primary-500 prose-blockquote:bg-slate-50 prose-blockquote:text-slate-700 prose-blockquote:p-4 prose-blockquote:rounded-r-lg prose-blockquote:italic prose-img:rounded-xl prose-img:shadow-xl prose-li:text-slate-700 ${isContentRTL ? 'font-arabic text-right' : 'text-left'}`}>
                  <div dangerouslySetInnerHTML={{ __html: displayContent.replace(/\n/g, '<br />') }} />
              </article>
              <div className="flex flex-wrap items-center justify-between border-t border-slate-100 pt-8 mt-12 w-full" dir="ltr"> 
                  <div className="flex-1"><button onClick={handleLike} onMouseEnter={playHover} className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all font-bold border ${hasLiked ? 'bg-navy-900 text-white border-navy-900 shadow-lg shadow-navy-900/30' : 'bg-slate-100 text-slate-600 border-slate-200 hover:border-navy-900 hover:text-navy-900 hover:bg-white'}`}><Heart className={`w-5 h-5 ${hasLiked ? 'fill-current animate-bounce' : ''}`} /><span className="mx-2">{post.likes || 0}</span><span className="hidden sm:inline">{t('likes')}</span></button></div>
                  <div><button onClick={handleShare} onMouseEnter={playHover} className={`flex items-center space-x-2 px-6 py-3 rounded-xl border transition-all font-bold ${copied ? 'bg-green-600 text-white border-green-600' : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-white hover:text-navy-900'}`}>{copied ? <CheckCircle2 className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}<span className="ml-2">{copied ? t('linkCopied') : t('share')}</span></button></div>
              </div>
            </div>
        </div>

        {relatedPosts.length > 0 && (
          <div className="mt-16 border-t border-white/5 pt-12 animate-in fade-in slide-in-from-bottom-8">
              <h3 className="text-2xl font-display font-bold text-white mb-8 flex items-center"><span className="w-1 h-8 bg-primary-500 rounded-full mr-3 rtl:ml-3 rtl:mr-0"></span>{t('relatedArticles')}</h3>
              <div className="grid md:grid-cols-3 gap-6">
                  {relatedPosts.map((rPost) => {
                      const rTitle = (siteLanguage === 'ar' && rPost.titleAr) ? rPost.titleAr : rPost.title;
                      return (
                      <Link key={rPost.id} to={`/blog/${rPost.id}`} onClick={() => { playClick(); window.scrollTo(0,0); }} className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-primary-500/50 transition-all hover:-translate-y-2 shadow-lg hover:shadow-2xl text-slate-700">
                          <div className="h-40 overflow-hidden bg-slate-100 relative"><img src={rPost.image} alt={rTitle} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" /><div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div></div>
                          <div className="p-5"><div className="flex items-center text-[10px] text-slate-500 font-mono mb-2"><Calendar className="w-3 h-3 mr-1" />{rPost.date}</div><h4 className="text-navy-900 font-bold leading-tight group-hover:text-primary-600 transition-colors line-clamp-2 min-h-[2.5rem]">{rTitle}</h4></div>
                      </Link>
                  )})}
              </div>
          </div>
        )}

        <div className="max-w-3xl mx-auto mt-16">
          <h3 className="text-2xl font-bold text-white mb-8 flex items-center"><div className="w-10 h-10 rounded-lg bg-primary-900/30 border border-primary-500/20 flex items-center justify-center mr-3 rtl:ml-3 rtl:mr-0 text-primary-400"><MessageSquare className="w-6 h-6" /></div>{t('comments')} <span className="text-sm ml-3 bg-slate-800 px-3 py-1 rounded-full text-slate-300 font-mono border border-white/5">{comments.filter(c => c.status === 'approved' || (user && user.isAdmin)).length}</span></h3>
          <form onSubmit={handleComment} className="mb-12 bg-white p-6 rounded-2xl shadow-xl animate-in slide-in-from-bottom-4">
             <div className="flex gap-4 items-start">
               <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">{user && user.photoURL ? <img src={user.photoURL} alt="" className="w-full h-full object-cover" /> : <User className="w-6 h-6 m-3 text-slate-400" />}</div>
               <div className="flex-1 space-y-4">
                   {!user && <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder={t('guestNamePlaceholder')} className="w-full md:w-1/2 bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-navy-900 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all text-sm font-bold placeholder:text-slate-400" required />}
                   <div className="relative"><textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} onFocus={playHover} placeholder={t('leaveComment')} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-navy-900 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all min-h-[120px] resize-none placeholder:text-slate-400 leading-relaxed" required /><button type="submit" className="absolute bottom-3 right-3 p-2 bg-primary-600 rounded-lg text-white hover:bg-primary-500 transition-colors shadow-lg hover:shadow-primary-500/20"><Send className="w-5 h-5" /></button></div>
               </div>
             </div>
          </form>
          <div className="space-y-6">
              {comments.filter(c => c.status === 'approved' || (user && user.isAdmin)).map((comment) => (
                  <div key={comment.id} className="flex gap-4 animate-in fade-in slide-in-from-bottom-2 group">
                      <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0 flex items-center justify-center shadow-md">{comment.userPhoto ? <img src={comment.userPhoto} alt="" className="w-full h-full object-cover" /> : <User className="w-6 h-6 text-slate-400" />}</div>
                      <div className="flex-1 bg-white border border-slate-200 rounded-2xl rounded-tl-none p-5 shadow-sm hover:border-primary-200 transition-colors">
                          <div className="flex justify-between items-center mb-2"><h4 className="font-bold text-navy-900 text-base">{comment.userName}</h4><span className="text-xs text-slate-400 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100">{new Date(comment.timestamp).toLocaleDateString()}</span></div>
                          <p className="text-slate-700 text-sm leading-relaxed">{comment.text}</p>
                          {comment.status === 'pending' && <span className="text-xs text-yellow-600 mt-3 inline-flex items-center font-bold bg-yellow-50 px-2 py-1 rounded border border-yellow-200"><Clock className="w-3 h-3 mr-1" /> {t('awaitingModeration')}</span>}
                      </div>
                  </div>
              ))}
              {comments.length === 0 && <div className="text-center py-10 bg-slate-800/50 rounded-2xl border border-white/10 border-dashed"><p className="text-slate-200 italic font-medium">No comments yet. Be the first to start the discussion!</p></div>}
          </div>
        </div>
      </div>
    </>
  );
}
