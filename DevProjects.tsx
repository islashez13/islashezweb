
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Project } from '../types';
import { getProjects, likeProject } from '../services/db';
import { useLanguage } from '../contexts/LanguageContext';
import { Terminal, Github, ExternalLink, Code2, Cpu, Database, Layers, ArrowRight, Command, Heart } from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { ImageWithLoader } from '../components/ImageWithLoader';
import { BinaryRain } from '../components/BinaryRain';

export default function DevProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const { t, language } = useLanguage();
  const { playHover, playClick, playSuccess } = useSound();
  const [isLoading, setIsLoading] = useState(true);
  
  const [likedProjects, setLikedProjects] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const storedLikes = localStorage.getItem('user_liked_projects');
    if (storedLikes) {
        setLikedProjects(JSON.parse(storedLikes));
    }

    getProjects().then(allProjects => {
      const devProjects = allProjects.filter(p => p.category === 'Dev');
      setProjects(devProjects);
      setIsLoading(false);
    });
  }, []);

  const handleLike = async (e: React.MouseEvent, projectId: string) => {
      e.preventDefault();
      e.stopPropagation();
      if (likedProjects[projectId]) return;
      playSuccess();
      const newLikedState = { ...likedProjects, [projectId]: true };
      setLikedProjects(newLikedState);
      localStorage.setItem('user_liked_projects', JSON.stringify(newLikedState));
      setProjects(prev => prev.map(p => p.id === projectId ? { ...p, likes: (p.likes || 0) + 1 } : p));
      await likeProject(projectId);
  };

  return (
    <div className="relative min-h-screen pt-20 pb-20 overflow-hidden">
      <div className="fixed inset-0 bg-navy-950 z-0">
         <BinaryRain />
         <div className="absolute inset-0 bg-gradient-to-b from-transparent via-navy-950/50 to-navy-950 pointer-events-none"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20 pt-10 animate-in fade-in slide-in-from-top-8 duration-1000">
           <div className="inline-flex items-center justify-center p-3 mb-6 bg-navy-900 rounded-2xl border border-white/20 shadow-2xl group transition-transform hover:scale-105">
              <Terminal className="w-8 h-8 text-primary-400 mr-3 animate-pulse" />
              <span className="font-mono text-primary-200 text-sm tracking-widest uppercase font-bold">System.Init(Projects)</span>
           </div>
           <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6 tracking-tight drop-shadow-lg">
             {t('devProjectsTitle')}
           </h1>
           <p className="max-w-2xl mx-auto text-lg text-slate-400 font-light leading-relaxed">
             {t('devProjectsSubtitle')}
           </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-20 opacity-90">
            {[{ icon: Code2, label: 'React' }, { icon: Database, label: 'Firebase' }, { icon: Cpu, label: 'TypeScript' }, { icon: Layers, label: 'Node.js' }, { icon: Command, label: 'Next.js' }].map((tech, i) => (
                <div key={i} className="flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-400 transition-colors rounded-full text-white text-xs font-bold font-mono shadow-lg shadow-primary-500/30 cursor-default">
                    <tech.icon className="w-3 h-3 mr-2" />
                    {tech.label}
                </div>
            ))}
        </div>

        {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3].map(n => <div key={n} className="h-96 rounded-3xl bg-slate-800/50 animate-pulse border border-white/5"></div>)}
            </div>
        ) : projects.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-white/10 border-dashed backdrop-blur-sm">
                <Code2 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">No Projects Deployed Yet</h3>
                <p className="text-slate-400">The compiler is currently empty.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
                {projects.map((project, idx) => {
                    const title = (language === 'ar' && project.titleAr) ? project.titleAr : project.title;
                    const desc = (language === 'ar' && project.descriptionAr) ? project.descriptionAr : project.description;
                    return (
                        <Link to={`/project/${project.id}`} key={project.id} onMouseEnter={playHover} onClick={playClick} className="group relative bg-navy-900/40 rounded-3xl overflow-hidden border border-white/10 hover:border-primary-500/50 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_0_30px_-5px_rgba(14,165,233,0.15)] flex flex-col h-full" style={{ animationDelay: `${idx * 150}ms` }}>
                            <div className="relative h-56 overflow-hidden">
                                <ImageWithLoader src={project.images[0]} alt={title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 filter grayscale-[20%] group-hover:grayscale-0" containerClassName="w-full h-full" />
                                <div className="absolute inset-0 bg-gradient-to-t from-navy-950 to-transparent opacity-60"></div>
                                <button onClick={(e) => handleLike(e, project.id)} className={`absolute top-4 right-4 p-2 rounded-full backdrop-blur-md border transition-all z-20 ${likedProjects[project.id] ? 'bg-blue-600/20 border-blue-500 text-blue-500' : 'bg-black/30 border-white/10 text-white hover:bg-blue-600/20 hover:border-blue-500 hover:text-blue-500'}`} title="Like Project">
                                    <Heart className={`w-5 h-5 ${likedProjects[project.id] ? 'fill-current' : ''}`} />
                                </button>
                                <div className="absolute bottom-4 right-4 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 delay-100">
                                    <div className="bg-primary-600 text-white p-3 rounded-full shadow-lg shadow-primary-600/30 flex items-center justify-center"><ArrowRight className="w-5 h-5" /></div>
                                </div>
                            </div>
                            <div className="p-8 flex flex-col flex-1 relative bg-gradient-to-b from-transparent to-navy-900/50">
                                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                <div className="mb-4">
                                    <h3 className="text-2xl font-display font-bold text-white mb-2 group-hover:text-primary-400 transition-colors">{title}</h3>
                                    <p className="text-slate-400 text-sm leading-relaxed line-clamp-3">{desc}</p>
                                </div>
                                <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                                    <div className="flex gap-3">
                                        {project.links?.github && <a href={project.links.github} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-slate-500 hover:text-white transition-colors" title="View Source"><Github className="w-5 h-5" /></a>}
                                        {project.links?.demo && <a href={project.links.demo} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-slate-500 hover:text-white transition-colors" title="Live Demo"><ExternalLink className="w-5 h-5" /></a>}
                                    </div>
                                    <div className="flex items-center text-xs text-slate-500 font-mono"><Heart className="w-3 h-3 mr-1 text-blue-500 fill-blue-500/50" />{project.likes || 0}</div>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        )}
      </div>
    </div>
  );
}
