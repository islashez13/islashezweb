
import React, { useState, useEffect, useRef } from 'react';
import { subscribeToDesignCategories, subscribeToDesignItems, likeDesignItem } from '../services/db';
import { DesignCategory, DesignItem } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { Palette, X, Maximize2, Layers, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { ImageWithLoader } from '../components/ImageWithLoader';

export default function Designs() {
  const [categories, setCategories] = useState<DesignCategory[]>([]);
  const [items, setItems] = useState<DesignItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [likedDesigns, setLikedDesigns] = useState<Record<string, boolean>>({});

  const { t, language } = useLanguage();
  const { playClick, playHover, playSuccess } = useSound();
  const timerRef = useRef<any>(null);

  useEffect(() => {
    const storedLikes = localStorage.getItem('user_liked_designs');
    if (storedLikes) {
        setLikedDesigns(JSON.parse(storedLikes));
    }

    const unsubCats = subscribeToDesignCategories((cats) => {
        const visible = cats.filter(c => c.isVisible);
        setCategories(visible);
        
        setActiveCategory(prev => {
            if (visible.length === 0) return null;
            if (prev && visible.find(c => c.id === prev)) return prev;
            return visible[0].id;
        });
    });
    const unsubItems = subscribeToDesignItems(setItems);
    return () => {
        unsubCats();
        unsubItems();
    };
  }, []);

  const filteredItems = activeCategory 
    ? items.filter(item => item.categoryId === activeCategory)
    : [];

  useEffect(() => {
    setCurrentIndex(0);
    setIsPaused(false);
  }, [activeCategory]);

  useEffect(() => {
    if (isPaused || filteredItems.length <= 1) {
        if (timerRef.current) clearInterval(timerRef.current);
        return;
    }
    timerRef.current = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % filteredItems.length);
    }, 5000);
    return () => {
        if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, filteredItems.length]); 

  const handleCategoryChange = (catId: string) => {
      playClick();
      setActiveCategory(catId);
  };

  const openLightbox = (url: string) => {
      playClick();
      setLightboxImage(url);
      setIsPaused(true);
  };

  const closeLightbox = () => {
      setLightboxImage(null);
      setIsPaused(false);
  };

  const handleNext = (e?: React.MouseEvent) => {
      e?.stopPropagation();
      playClick();
      setCurrentIndex((prev) => (prev + 1) % filteredItems.length);
  };

  const handlePrev = (e?: React.MouseEvent) => {
      e?.stopPropagation();
      playClick();
      setCurrentIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
  };

  const handleLike = async (e: React.MouseEvent, designId: string) => {
      e.stopPropagation();
      if (likedDesigns[designId]) return;
      playSuccess();
      const newLikedState = { ...likedDesigns, [designId]: true };
      setLikedDesigns(newLikedState);
      localStorage.setItem('user_liked_designs', JSON.stringify(newLikedState));
      await likeDesignItem(designId);
  };

  const currentItem = filteredItems[currentIndex];
  const currentTitle = currentItem ? ((language === 'ar' && currentItem.titleAr) ? currentItem.titleAr : currentItem.title) : "";

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 min-h-screen flex flex-col">
      {lightboxImage && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300" onClick={closeLightbox}>
            <button onClick={closeLightbox} className="absolute top-6 right-6 text-white/50 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition-colors z-50"><X className="w-8 h-8" /></button>
            <ImageWithLoader src={lightboxImage} alt="Full View" containerClassName="max-w-full max-h-[90vh] flex items-center justify-center bg-transparent" className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-300" onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      <div className="text-center mb-12 animate-in fade-in slide-in-from-top-4 duration-700 flex justify-center">
        <div className="bg-navy-900 rounded-3xl p-8 border border-white/10 shadow-xl max-w-2xl w-full">
            <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl rotate-3 hover:rotate-6 transition-transform"><Palette className="w-8 h-8 text-white" /></div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 tracking-tight">{t('graphicGallery')}</h1>
            <p className="text-primary-200 text-lg font-light">{t('gallerySubtitle')}</p>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap justify-center gap-3 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
            {categories.map((cat) => (
                <button key={cat.id} onClick={() => handleCategoryChange(cat.id)} onMouseEnter={playHover} className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 border ${activeCategory === cat.id ? 'bg-white text-navy-900 border-white shadow-lg scale-105' : 'bg-navy-900 text-slate-400 border-white/10 hover:border-white/30 hover:text-white'}`}>
                    {(language === 'ar' && cat.nameAr) ? cat.nameAr : cat.name}
                </button>
            ))}
        </div>
      )}

      <div className="flex-1 flex flex-col justify-center items-center animate-in fade-in zoom-in-95 duration-700 delay-200">
        {filteredItems.length === 0 ? (
            <div className="w-full h-96 flex flex-col items-center justify-center text-slate-500 border border-dashed border-white/10 rounded-3xl bg-navy-900/50"><Layers className="w-12 h-12 mb-4 opacity-50" /><p>{t('noDesigns')}</p></div>
        ) : (
            <div className="relative w-auto max-w-[95vw] md:max-w-5xl bg-navy-900 rounded-3xl overflow-hidden border border-white/10 shadow-2xl group select-none transition-all duration-300" onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => !lightboxImage && setIsPaused(false)} onTouchStart={() => setIsPaused(true)} onTouchEnd={() => setIsPaused(false)}>
                <div className="flex items-center justify-center bg-transparent min-w-[300px] min-h-[300px]">
                     {currentItem && (
                        <ImageWithLoader key={currentItem.id} src={currentItem.imageUrl} alt={currentTitle || "Design"} containerClassName="flex items-center justify-center bg-transparent" className="block max-w-full max-h-[60vh] md:max-h-[80vh] w-auto h-auto object-contain" onClick={() => openLightbox(currentItem.imageUrl)} style={{ cursor: 'zoom-in' }} />
                     )}
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-black/90 via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex justify-between items-end pointer-events-none group-hover:pointer-events-auto">
                    <div className="flex-1 min-w-0 mr-4">
                        <div className="flex items-center gap-4">
                            <h3 className="text-white font-bold text-lg md:text-2xl mb-1 truncate translate-y-2 group-hover:translate-y-0 transition-transform duration-300">{currentTitle || "Untitled"}</h3>
                            <button onClick={(e) => handleLike(e, currentItem.id)} className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full border backdrop-blur-sm transition-all ${likedDesigns[currentItem.id] ? 'bg-blue-600 border-blue-500 text-white' : 'bg-white/10 border-white/20 text-white hover:bg-blue-600/30 hover:border-blue-500'}`}><Heart className={`w-4 h-4 ${likedDesigns[currentItem.id] ? 'fill-current' : ''}`} /><span className="text-xs font-bold">{currentItem.likes || 0}</span></button>
                        </div>
                        <p className="text-primary-300 text-xs md:text-sm translate-y-2 group-hover:translate-y-0 transition-transform duration-300 delay-75">{new Date(currentItem?.createdAt).toLocaleDateString()}</p>
                    </div>
                    <button onClick={() => openLightbox(currentItem?.imageUrl)} className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md transition-all hover:scale-110 flex-shrink-0" title={t('viewFullImage')}><Maximize2 className="w-5 h-5" /></button>
                </div>
                {filteredItems.length > 1 && (
                    <>
                        <button onClick={handlePrev} className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 p-2 md:p-3 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-sm border border-white/10 transition-all hover:scale-110 group/nav z-10 opacity-0 group-hover:opacity-100"><ChevronLeft className="w-6 h-6 rtl:rotate-180" /></button>
                        <button onClick={handleNext} className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 p-2 md:p-3 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-sm border border-white/10 transition-all hover:scale-110 group/nav z-10 opacity-0 group-hover:opacity-100"><ChevronRight className="w-6 h-6 rtl:rotate-180" /></button>
                    </>
                )}
                <div className="absolute top-4 right-4 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 flex items-center space-x-2 z-10"><span className="text-xs font-mono text-white">{currentIndex + 1}/{filteredItems.length}</span></div>
            </div>
        )}
      </div>
    </div>
  );
}
