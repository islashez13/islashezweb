
import React, { useState, useEffect } from 'react';
import { getVideos } from '../services/db';
import { VideoItem } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { Link } from 'react-router-dom';
import { useSound } from '../hooks/useSound';
import { PlayCircle, Film, Clock, Eye, Heart } from 'lucide-react';
import { ImageWithLoader } from '../components/ImageWithLoader';

export default function Videos() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const { t, language } = useLanguage();
  const { playHover, playClick } = useSound();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getVideos().then(vids => {
        setVideos(vids);
        setIsLoading(false);
    });
  }, []);

  const getAspectRatioClass = (ratio?: string) => {
      switch(ratio) {
          case 'vertical': return 'aspect-[9/16]';
          case 'square': return 'aspect-square';
          default: return 'aspect-video';
      }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 min-h-screen">
      <div className="text-center mb-16 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="w-16 h-16 bg-gradient-to-tr from-red-600 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-red-500/20 transform -rotate-3 hover:rotate-0 transition-transform duration-500">
           <Film className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
          {t('videoGallery')}
        </h1>
        <p className="text-slate-300 max-w-2xl mx-auto text-lg font-light">
          {t('videoSubtitle')}
        </p>
      </div>

      {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
               {[1,2,3].map(i => <div key={i} className="aspect-video bg-slate-800 rounded-2xl animate-pulse"></div>)}
          </div>
      ) : videos.length === 0 ? (
          <div className="text-center py-24 bg-slate-800/30 rounded-3xl border border-white/5 border-dashed">
              <Film className="w-16 h-16 text-slate-600 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-bold text-white mb-2">{t('noVideos')}</h3>
          </div>
      ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
             {videos.map((video, idx) => {
                const title = (language === 'ar' && video.titleAr) ? video.titleAr : video.title;
                const description = (language === 'ar' && video.descriptionAr) ? video.descriptionAr : video.description;
                return (
                <Link
                   to={`/videos/${video.id}`}
                   key={video.id}
                   onMouseEnter={playHover}
                   onClick={playClick}
                   className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-red-500/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-red-900/10 animate-in fade-in slide-in-from-bottom-8 text-slate-700"
                   style={{ animationDelay: `${idx * 100}ms` }}
                >
                    <div className={`relative ${getAspectRatioClass(video.aspectRatio)} bg-black overflow-hidden`}>
                        <ImageWithLoader 
                           src={video.thumbnail || "https://via.placeholder.com/640x360?text=No+Thumbnail"}
                           alt={title}
                           className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                        />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 group-hover:scale-110 transition-transform duration-300">
                                <PlayCircle className="w-8 h-8 text-white fill-white/20" />
                            </div>
                        </div>
                        <div className="absolute bottom-3 right-3 bg-black/80 text-white text-[10px] font-bold px-2 py-0.5 rounded border border-white/10 uppercase">
                             {video.platform}
                        </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                        <h3 className="text-lg font-bold text-navy-900 mb-2 line-clamp-2 group-hover:text-red-600 transition-colors">
                            {title}
                        </h3>
                        <p className="text-slate-600 text-sm line-clamp-2 mb-4 flex-1">
                            {description}
                        </p>
                        
                        <div className="flex items-center justify-between text-xs text-slate-500 font-mono pt-4 border-t border-slate-100 mt-auto">
                            <div className="flex gap-4">
                                <span className="flex items-center"><Eye className="w-3 h-3 mr-1.5" /> {video.views}</span>
                                <span className="flex items-center"><Heart className="w-3 h-3 mr-1.5" /> {video.likes}</span>
                            </div>
                            <span className="flex items-center text-red-600 group-hover:translate-x-1 transition-transform font-bold">
                                {t('watchNow')} &rarr;
                            </span>
                        </div>
                    </div>
                </Link>
             )})}
          </div>
      )}
    </div>
  );
}
