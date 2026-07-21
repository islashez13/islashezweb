
import React, { useState, useEffect } from 'react';
import { getCourses } from '../services/db';
import { Course } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { Link } from 'react-router-dom';
import { useSound } from '../hooks/useSound';
import { GraduationCap, Clock, Users, Star, ArrowRight } from 'lucide-react';
import { ImageWithLoader } from '../components/ImageWithLoader';

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const { t, language } = useLanguage();
  const { playHover, playClick } = useSound();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getCourses().then(data => {
        setCourses(data);
        setIsLoading(false);
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 min-h-screen">
      <div className="text-center mb-16 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="w-16 h-16 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-500/20 transform hover:scale-110 transition-transform duration-500">
           <GraduationCap className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
          {t('coursesTitle')}
        </h1>
        <p className="text-slate-300 max-w-2xl mx-auto text-lg font-light">
          {t('coursesSubtitle')}
        </p>
      </div>

      {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
               {[1,2,3].map(i => <div key={i} className="aspect-video bg-slate-800 rounded-2xl animate-pulse"></div>)}
          </div>
      ) : courses.length === 0 ? (
          <div className="text-center py-24 bg-slate-800/30 rounded-3xl border border-white/5 border-dashed">
              <GraduationCap className="w-16 h-16 text-slate-600 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-bold text-white mb-2">{t('noCourses')}</h3>
          </div>
      ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
             {courses.map((course, idx) => {
                const title = (language === 'ar' && course.titleAr) ? course.titleAr : course.title;
                const description = (language === 'ar' && course.descriptionAr) ? course.descriptionAr : course.description;
                const price = (language === 'ar' && course.priceAr) ? course.priceAr : course.price;

                return (
                <Link
                   to={`/courses/${course.id}`}
                   key={course.id}
                   onMouseEnter={playHover}
                   onClick={playClick}
                   className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-emerald-500/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-900/10 animate-in fade-in slide-in-from-bottom-8 text-slate-700 h-full"
                   style={{ animationDelay: `${idx * 100}ms` }}
                >
                    <div className="relative aspect-video bg-black overflow-hidden">
                        <ImageWithLoader 
                           src={course.thumbnail || "https://via.placeholder.com/640x360?text=Course"}
                           alt={title}
                           className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                        />
                        <div className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg uppercase tracking-wider">
                             {course.level}
                        </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                        <h3 className="text-lg font-bold text-navy-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                            {title}
                        </h3>
                        <p className="text-slate-600 text-sm line-clamp-2 mb-4 flex-1">
                            {description}
                        </p>
                        
                        <div className="flex items-center justify-between text-xs text-slate-500 font-mono mb-4">
                            <span className="flex items-center"><Clock className="w-3 h-3 mr-1.5" /> {course.duration}</span>
                            <span className="flex items-center"><Users className="w-3 h-3 mr-1.5" /> {course.studentCount}</span>
                            <span className="flex items-center text-amber-500"><Star className="w-3 h-3 mr-1.5 fill-current" /> {course.rating.toFixed(1)}</span>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
                            <span className="text-lg font-bold text-emerald-700">{price}</span>
                            <span className="flex items-center text-navy-900 group-hover:translate-x-1 transition-transform font-bold text-sm">
                                {t('viewDetails')} &rarr;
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