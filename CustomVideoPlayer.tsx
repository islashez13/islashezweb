
import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize2, Minimize, Settings, Loader2, Check, ChevronRight, ChevronLeft, Gauge, Monitor } from 'lucide-react';

interface CustomVideoPlayerProps {
  src: string;
  poster?: string;
  autoPlay?: boolean;
}

export const CustomVideoPlayer: React.FC<CustomVideoPlayerProps> = ({ src, poster, autoPlay = false }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Playback State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  
  // Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsView, setSettingsView] = useState<'main' | 'speed' | 'quality'>('main');
  const [playbackRate, setPlaybackRate] = useState(1);
  const [currentQuality, setCurrentQuality] = useState('auto');
  
  // Helper to inject Cloudinary optimization parameters
  const getOptimizedSrc = (sourceUrl: string, quality: string) => {
    if (!sourceUrl.includes('cloudinary.com') || !sourceUrl.includes('/upload/')) {
        return sourceUrl;
    }

    // UPDATED: Added vc_auto (video codec auto) and br_auto (bitrate auto) for smoother streaming
    let params = 'f_auto,q_auto,vc_auto';

    if (quality !== 'auto') {
        const resolutionMap: any = {
            '1080p': 'w_1920,q_auto:good',
            '720p': 'w_1280,q_auto:good',
            '480p': 'w_854,q_auto:eco'
        };
        params = `f_auto,vc_auto,${resolutionMap[quality]}`;
    }

    // Check if params already exist or insert them after /upload/
    if (sourceUrl.includes('/upload/v')) {
        return sourceUrl.replace('/upload/', `/upload/${params}/`);
    } else if (sourceUrl.includes('/upload/') && !sourceUrl.includes('/upload/v')) {
         // handle cases where there might be existing params but no version
        return sourceUrl.replace('/upload/', `/upload/${params}/`);
    }

    return sourceUrl;
  };

  const [videoSrc, setVideoSrc] = useState(getOptimizedSrc(src, 'auto'));

  // Restoration Refs
  const seekOnLoad = useRef<number | null>(null);
  const resumeOnLoad = useRef(false);
  const controlsTimeoutRef = useRef<any>(null);
  
  // Detect if Cloudinary (to enable quality controls)
  const isCloudinary = src.includes('cloudinary.com');

  useEffect(() => {
      setVideoSrc(getOptimizedSrc(src, 'auto'));
      setCurrentQuality('auto');
      setPlaybackRate(1);
      // Reset loading state on src change
      setIsLoading(true);
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (autoPlay) {
      video.play().catch(() => {
        setIsPlaying(false);
      });
    }

    // Optimized Event Handlers for Faster Perceived Speed
    const handleLoadStart = () => setIsLoading(true);
    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);
    const handleLoadedData = () => setIsLoading(false);

    const handlePlaying = () => {
        setIsLoading(false);
        setIsPlaying(true);
    };
    const handlePause = () => setIsPlaying(false);
    
    const updateTime = () => {
      setCurrentTime(video.currentTime);
      const progressVal = (video.currentTime / video.duration) * 100;
      setProgress(isNaN(progressVal) ? 0 : progressVal);
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
      
      // Restore state if we switched quality
      if (seekOnLoad.current !== null) {
          video.currentTime = seekOnLoad.current;
          seekOnLoad.current = null;
      }
      if (resumeOnLoad.current) {
          video.play().catch(console.error);
          resumeOnLoad.current = false;
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setShowControls(true);
    };

    video.addEventListener('loadstart', handleLoadStart);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('loadeddata', handleLoadedData); 
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('pause', handlePause);
    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('loadstart', handleLoadStart);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('timeupdate', updateTime);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('ended', handleEnded);
    };
  }, [autoPlay, videoSrc]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = (parseFloat(e.target.value) / 100) * duration;
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setProgress(parseFloat(e.target.value));
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.volume = newVol;
      setVolume(newVol);
      setIsMuted(newVol === 0);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleSpeedChange = (speed: number) => {
      if (videoRef.current) {
          videoRef.current.playbackRate = speed;
          setPlaybackRate(speed);
      }
      setSettingsView('main');
  };

  const handleQualityChange = (qual: string) => {
      if (!isCloudinary) return;

      seekOnLoad.current = videoRef.current?.currentTime || 0;
      resumeOnLoad.current = !videoRef.current?.paused;

      const newSrc = getOptimizedSrc(src, qual);
      
      setVideoSrc(newSrc);
      setCurrentQuality(qual);
      setSettingsView('main');
      setIsSettingsOpen(false);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 2500);
    }
  };

  const handleMouseLeave = () => {
    if (isPlaying && !isSettingsOpen) setShowControls(false);
  };

  useEffect(() => {
      if (!showControls && isSettingsOpen) {
          setIsSettingsOpen(false);
          setSettingsView('main');
      }
  }, [showControls]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full group bg-black overflow-hidden select-none font-sans"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <video
        ref={videoRef}
        src={videoSrc}
        poster={poster}
        className="w-full h-full object-contain cursor-pointer"
        onClick={togglePlay}
        playsInline
        preload="auto" 
      />

      {/* Loading Spinner */}
      {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
              <div className="bg-black/40 p-3 rounded-full backdrop-blur-md animate-in fade-in zoom-in duration-200">
                 <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
              </div>
          </div>
      )}

      {/* Big Play Button Overlay - INCREASED Z-INDEX TO 40 to sit above controls */}
      {!isPlaying && !isLoading && (
        <div 
          className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[1px] transition-opacity duration-300 cursor-pointer z-40"
          onClick={togglePlay}
        >
          <div className="w-20 h-20 bg-primary-600/90 rounded-full flex items-center justify-center pl-2 shadow-2xl hover:scale-110 transition-transform duration-300 border-4 border-white/20">
            <Play className="w-10 h-10 text-white fill-white" />
          </div>
        </div>
      )}

      {/* Settings Menu - MOVED TO ROOT to avoid clipping and allow proper positioning */}
      {isSettingsOpen && (
        <>
            {/* Transparent Overlay to close settings on outside click */}
            <div 
                className="absolute inset-0 z-40" 
                onClick={(e) => { e.stopPropagation(); setIsSettingsOpen(false); }}
            ></div>
            
            <div className="absolute bottom-16 right-4 w-48 max-h-[calc(100%-5rem)] bg-black/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl animate-in slide-in-from-bottom-2 fade-in duration-200 overflow-y-auto overflow-x-hidden z-50 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
                {/* Main Menu */}
                {settingsView === 'main' && (
                    <div className="py-1">
                        <button 
                            onClick={() => setSettingsView('speed')}
                            className="w-full flex items-center justify-between px-3 py-3 text-xs text-white hover:bg-white/10 transition-colors"
                        >
                            <div className="flex items-center">
                                <Gauge className="w-3.5 h-3.5 mr-3 text-slate-400" />
                                <span>Speed</span>
                            </div>
                            <div className="flex items-center text-slate-400 text-[10px]">
                                {playbackRate}x <ChevronRight className="w-3 h-3 ml-1" />
                            </div>
                        </button>
                        {isCloudinary && (
                            <button 
                            onClick={() => setSettingsView('quality')}
                            className="w-full flex items-center justify-between px-3 py-3 text-xs text-white hover:bg-white/10 transition-colors"
                            >
                                <div className="flex items-center">
                                    <Monitor className="w-3.5 h-3.5 mr-3 text-slate-400" />
                                    <span>Quality</span>
                                </div>
                                <div className="flex items-center text-slate-400 text-[10px]">
                                    {currentQuality === 'auto' ? 'Auto' : currentQuality} <ChevronRight className="w-3 h-3 ml-1" />
                                </div>
                            </button>
                        )}
                    </div>
                )}

                {/* Speed Menu */}
                {settingsView === 'speed' && (
                    <div className="py-1">
                        <div 
                        className="sticky top-0 z-10 bg-black/95 backdrop-blur-xl px-3 py-2 flex items-center text-[10px] text-slate-500 font-bold border-b border-white/10 mb-1 cursor-pointer hover:text-white transition-colors"
                        onClick={() => setSettingsView('main')}
                        >
                            <ChevronLeft className="w-3 h-3 mr-1" /> Back
                        </div>
                        {[0.5, 1, 1.25, 1.5, 2].map(speed => (
                            <button
                                key={speed}
                                onClick={() => handleSpeedChange(speed)}
                                className="w-full flex items-center justify-between px-3 py-2 text-xs text-white hover:bg-white/10 transition-colors"
                            >
                                <span>{speed}x</span>
                                {playbackRate === speed && <Check className="w-3 h-3 text-primary-400" />}
                            </button>
                        ))}
                    </div>
                )}

                {/* Quality Menu */}
                {settingsView === 'quality' && (
                    <div className="py-1">
                        <div 
                        className="sticky top-0 z-10 bg-black/95 backdrop-blur-xl px-3 py-2 flex items-center text-[10px] text-slate-500 font-bold border-b border-white/10 mb-1 cursor-pointer hover:text-white transition-colors"
                        onClick={() => setSettingsView('main')}
                        >
                            <ChevronLeft className="w-3 h-3 mr-1" /> Back
                        </div>
                        {['auto', '1080p', '720p', '480p'].map(q => (
                            <button
                                key={q}
                                onClick={() => handleQualityChange(q)}
                                className="w-full flex items-center justify-between px-3 py-2 text-xs text-white hover:bg-white/10 transition-colors"
                            >
                                <span className="capitalize">{q}</span>
                                {currentQuality === q && <Check className="w-3 h-3 text-primary-400" />}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </>
      )}

      {/* Controls Overlay */}
      <div className={`absolute bottom-0 left-0 right-0 px-4 pb-4 pt-24 bg-gradient-to-t from-black/90 via-black/60 to-transparent transition-opacity duration-300 z-30 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        
        {/* Progress Bar */}
        <div className="relative w-full h-1.5 bg-white/20 rounded-full mb-4 cursor-pointer group/progress">
           <div 
              className="absolute top-0 left-0 h-full bg-primary-500 rounded-full transition-all duration-100 ease-linear" 
              style={{ width: `${progress}%` }}
           >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md scale-0 group-hover/progress:scale-100 transition-transform" />
           </div>
           <input 
              type="range" 
              min="0" 
              max="100" 
              value={progress} 
              onChange={handleSeek}
              className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
           />
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between relative">
          <div className="flex items-center space-x-4 md:space-x-6">
            <button onClick={togglePlay} className="text-white hover:text-primary-400 transition-colors">
              {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
            </button>

            <div className="flex items-center space-x-2 group/vol">
              <button onClick={toggleMute} className="text-white hover:text-primary-400 transition-colors">
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <div className="w-0 overflow-hidden group-hover/vol:w-20 transition-all duration-300">
                 <input 
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-20 h-1 accent-primary-500 bg-white/20 rounded-full appearance-none cursor-pointer"
                 />
              </div>
            </div>

            <span className="text-xs font-mono text-white/80">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center space-x-4">
             {/* Settings Menu Trigger */}
             <button 
                onClick={(e) => { e.stopPropagation(); setIsSettingsOpen(!isSettingsOpen); setSettingsView('main'); }} 
                className={`transition-all ${isSettingsOpen ? 'text-primary-400 rotate-45' : 'text-white hover:text-primary-400'}`}
             >
               <Settings className="w-5 h-5" />
             </button>

             <button onClick={toggleFullscreen} className="text-white hover:text-primary-400 transition-colors">
               {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};
