
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Course, CourseItem } from '../types';
import { getCourseById, subscribeToCourseCurriculum } from '../services/db';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowLeft, Clock, Users, Star, CheckCircle2, BookOpen, GraduationCap, PlayCircle, FileQuestion, Lock, ChevronDown, ChevronUp, FileText, Download } from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { ImageWithLoader } from '../components/ImageWithLoader';

export default function CourseDetails() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [curriculum, setCurriculum] = useState<CourseItem[]>([]);
  const { t, language } = useLanguage();
  const { playHover, playClick } = useSound();
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  useEffect(() => {
     if (id) {
         getCourseById(id).then(setCourse);
         const unsub = subscribeToCourseCurriculum(id, setCurriculum);
         return () => unsub();
     }
  }, [id]);

  const toggleAccordion = (itemId: string) => {
      setOpenAccordion(openAccordion === itemId ? null : itemId);
  };

  if (!course) return <div className="p-20 text-center text-white"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-emerald-500 mx-auto"></div></div>;

  const title = (language === 'ar' && course.titleAr) ? course.titleAr : course.title;
  const description = (language === 'ar' && course.descriptionAr) ? course.descriptionAr : course.description;
  const price = (language === 'ar' && course.priceAr) ? course.priceAr : course.price;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
        <Link 
          to="/courses" 
          onClick={playClick}
          onMouseEnter={playHover}
          className="inline-flex items-center text-slate-400 hover:text-white mb-8 transition-colors group"
        >
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center mr-3 group-hover:bg-emerald-600 group-hover:text-white transition-all rtl:ml-3 rtl:mr-0">
              <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
          </div>
          <span className="text-sm font-bold">{t('coursesTitle')}</span>
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
                <div className="rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative aspect-video group">
                    <ImageWithLoader src={course.thumbnail} alt={title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <div className="bg-white/20 backdrop-blur-md p-4 rounded-full border border-white/30">
                            <PlayCircle className="w-12 h-12 text-white" />
                         </div>
                    </div>
                </div>

                <div className="bg-white rounded-3xl p-8 text-slate-700">
                    <h1 className="text-3xl md:text-4xl font-display font-bold text-navy-900 mb-6">{title}</h1>
                    
                    <div className="flex flex-wrap gap-4 mb-8 text-sm font-mono text-slate-500 border-b border-slate-100 pb-6">
                        <span className="flex items-center bg-slate-50 px-3 py-1 rounded-full"><Clock className="w-4 h-4 mr-2" /> {course.duration}</span>
                        <span className="flex items-center bg-slate-50 px-3 py-1 rounded-full"><Users className="w-4 h-4 mr-2" /> {course.studentCount} {t('students')}</span>
                        <span className="flex items-center bg-slate-50 px-3 py-1 rounded-full"><GraduationCap className="w-4 h-4 mr-2" /> {course.level}</span>
                        <span className="flex items-center bg-slate-50 px-3 py-1 rounded-full text-amber-500"><Star className="w-4 h-4 mr-2 fill-current" /> {course.rating.toFixed(1)}</span>
                    </div>

                    <div className="prose prose-slate max-w-none mb-12">
                        <h3 className="font-bold text-navy-900 text-xl mb-4">{t('courseDetails')}</h3>
                        <p className="whitespace-pre-wrap leading-relaxed">{description}</p>
                    </div>

                    {/* Curriculum Section */}
                    {curriculum.length > 0 && (
                        <div>
                            <h3 className="font-bold text-navy-900 text-xl mb-6 flex items-center"><BookOpen className="w-5 h-5 mr-2 text-emerald-600" /> {t('curriculum')}</h3>
                            <div className="space-y-3">
                                {curriculum.map((item, idx) => {
                                    const itemTitle = (language === 'ar' && item.titleAr) ? item.titleAr : item.title;
                                    return (
                                        <div key={item.id} className="border border-slate-200 rounded-xl overflow-hidden">
                                            <div 
                                                className="p-4 bg-slate-50 flex items-center justify-between cursor-pointer hover:bg-slate-100 transition-colors"
                                                onClick={() => toggleAccordion(item.id)}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`p-2 rounded-full ${item.type === 'lesson' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                                                        {item.type === 'lesson' ? <PlayCircle className="w-4 h-4" /> : <FileQuestion className="w-4 h-4" />}
                                                    </div>
                                                    <span className="font-bold text-navy-900 text-sm">{itemTitle}</span>
                                                </div>
                                                <div className="flex items-center gap-3 text-xs text-slate-500">
                                                    {item.type === 'lesson' && item.duration && <span>{item.duration}</span>}
                                                    {item.type === 'quiz' && <span>{item.questions?.length} {t('questions')}</span>}
                                                    {item.attachments && item.attachments.length > 0 && <span className="flex items-center"><FileText className="w-3 h-3 mr-1" /> {item.attachments.length}</span>}
                                                    {openAccordion === item.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                                </div>
                                            </div>
                                            {/* Preview Content (Usually locked for non-enrolled) */}
                                            {openAccordion === item.id && (
                                                <div className="p-4 bg-white border-t border-slate-100 text-sm text-slate-600">
                                                    <div className="flex items-center justify-center py-6 bg-slate-50 rounded-lg border border-dashed border-slate-200 flex-col gap-4">
                                                        <div className="flex items-center text-slate-500">
                                                            <Lock className="w-4 h-4 mr-2" />
                                                            <span>{t('enrollLink') ? t('enrollNow') : t('contactMe')} to access content</span>
                                                        </div>
                                                        {item.attachments && item.attachments.length > 0 && (
                                                            <div className="w-full max-w-md">
                                                                <h4 className="text-xs font-bold uppercase tracking-wider mb-2 text-slate-400">{t('attachments')} (Preview)</h4>
                                                                <ul className="space-y-2">
                                                                    {item.attachments.map((file, i) => (
                                                                        <li key={i} className="flex items-center justify-between p-2 bg-white border border-slate-200 rounded text-xs">
                                                                            <span className="flex items-center truncate">
                                                                                <FileText className="w-3 h-3 mr-2 text-primary-500" />
                                                                                {file.name}
                                                                            </span>
                                                                            {/* In a real app, download would be protected. Here we show it but user might not be enrolled */}
                                                                            <a href={file.url} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline flex items-center font-bold">
                                                                                {t('download')} <Download className="w-3 h-3 ml-1" />
                                                                            </a>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
                <div className="bg-white rounded-3xl p-6 border border-slate-200 sticky top-24 shadow-xl">
                    <div className="text-3xl font-bold text-emerald-600 mb-2">{price}</div>
                    <p className="text-slate-400 text-xs mb-6 uppercase tracking-wider">One-time payment</p>
                    
                    {course.enrollLink ? (
                        <a 
                           href={course.enrollLink} 
                           target="_blank" 
                           rel="noreferrer"
                           className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center mb-4"
                        >
                            {t('enrollNow')}
                        </a>
                    ) : (
                        <Link 
                           to="/contact" 
                           className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center mb-4"
                        >
                           {t('contactMe')}
                        </Link>
                    )}
                    
                    <div className="space-y-3 text-sm text-slate-600">
                        <div className="flex items-center"><CheckCircle2 className="w-4 h-4 text-emerald-500 mr-2" /> Full lifetime access</div>
                        <div className="flex items-center"><CheckCircle2 className="w-4 h-4 text-emerald-500 mr-2" /> Access on mobile and TV</div>
                        <div className="flex items-center"><CheckCircle2 className="w-4 h-4 text-emerald-500 mr-2" /> Certificate of completion</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
}
