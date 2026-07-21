
import React, { useState, useEffect } from 'react';
import { getBlogPosts } from '../services/db';
import { BlogPost } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { Clock, ArrowRight, BookOpen, Eye, Heart, Calendar } from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { Link } from 'react-router-dom';
import { ImageWithLoader } from '../components/ImageWithLoader';

export default function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const { t, language } = useLanguage();
  const { playHover, playClick } = useSound();

  useEffect(() => {
    getBlogPosts().then(setPosts);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-16 animate-in fade-in slide-in-from-top-4 duration-700">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
          {t('latestArticles')}
        </h1>
        <p className="text-slate-300 max-w-2xl mx-auto text-lg font-light">
          {t('blogSubtitle')}
        </p>
      </div>

      {posts.length === 0 ? (
          <div className="text-center py-20 animate-in fade-in bg-slate-800/50 rounded-3xl border border-white/10 backdrop-blur-sm">
              <div className="w-20 h-20 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10">
                  <BookOpen className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Articles Yet</h3>
              <p className="text-slate-400 max-w-md mx-auto">
                  We are crafting some amazing content for you. Check back soon for updates on technology, design, and more.
              </p>
          </div>
      ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, idx) => {
              const title = (language === 'ar' && post.titleAr) ? post.titleAr : post.title;
              const excerpt = (language === 'ar' && post.excerptAr) ? post.excerptAr : post.excerpt;
              
              return (
              <Link 
                to={`/blog/${post.id}`}
                key={post.id} 
                className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-primary-500/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-black/10 animate-in fade-in slide-in-from-bottom-8 text-slate-700"
                style={{ animationDelay: `${idx * 150}ms` }}
                onMouseEnter={playHover}
                onClick={playClick}
              >
                <div className="h-56 overflow-hidden relative bg-slate-900">
                  {post.image ? (
                      <ImageWithLoader 
                        src={post.image} 
                        alt={title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-95 group-hover:opacity-100"
                        containerClassName="w-full h-full"
                      />
                  ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                        <BookOpen className="w-12 h-12" />
                      </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
                </div>
                
                <div className="flex flex-col flex-1 p-6 relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex flex-wrap gap-2">
                        {post.tags.slice(0, 2).map(tag => (
                        <span key={tag} className="px-2.5 py-1 bg-slate-100 text-primary-600 text-[10px] uppercase font-bold tracking-wider rounded border border-slate-200">
                            {tag}
                        </span>
                        ))}
                    </div>
                    <div className="flex items-center text-xs text-slate-500 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100">
                        <Calendar className="w-3 h-3 mr-1.5" />
                        {post.date}
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-display font-bold text-navy-900 mb-3 group-hover:text-primary-600 transition-colors leading-tight">
                    {title}
                  </h3>
                  
                  <p className="text-slate-600 text-sm leading-relaxed mb-6 line-clamp-3 flex-1">
                    {excerpt}
                  </p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
                    <div className="flex items-center space-x-4 rtl:space-x-reverse text-xs text-slate-500 font-medium">
                        <span className="flex items-center hover:text-navy-900 transition-colors">
                            <Clock className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                            {post.readTime}
                        </span>
                        <span className="flex items-center hover:text-navy-900 transition-colors">
                            <Eye className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                            {post.views || 0}
                        </span>
                        <span className="flex items-center hover:text-navy-900 transition-colors">
                            <Heart className="w-3.5 h-3.5 mr-1.5 text-slate-400 group-hover:text-navy-900" />
                            {post.likes || 0}
                        </span>
                    </div>

                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary-600 group-hover:text-white transition-all duration-300 transform rtl:rotate-180 shadow-sm border border-slate-200">
                        <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            )})}
          </div>
      )}
    </div>
  );
}
