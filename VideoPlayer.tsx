
import React from 'react';
import { Play } from 'lucide-react';
import { CustomVideoPlayer } from './CustomVideoPlayer';

interface VideoPlayerProps {
  url: string;
  platform: 'youtube' | 'vimeo' | 'facebook' | 'other';
  title: string;
  className?: string;
  autoPlay?: boolean;
  thumbnail?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ url, platform, title, className = "", autoPlay = false, thumbnail }) => {
  
  // Helper to extract Embed URL
  const getEmbedUrl = () => {
    try {
      if (platform === 'youtube') {
        // Handle various YT formats
        const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
        if (match && match[1]) {
          return `https://www.youtube.com/embed/${match[1]}?autoplay=${autoPlay ? 1 : 0}&modestbranding=1&rel=0`;
        }
      } 
      else if (platform === 'vimeo') {
        const match = url.match(/vimeo\.com\/(\d+)/);
        if (match && match[1]) {
           return `https://player.vimeo.com/video/${match[1]}?autoplay=${autoPlay ? 1 : 0}`;
        }
      }
      else if (platform === 'facebook') {
         // FB Requires specific encoding
         const encodedUrl = encodeURIComponent(url);
         return `https://www.facebook.com/plugins/video.php?href=${encodedUrl}&show_text=false&autoplay=${autoPlay ? 1 : 0}`;
      }
    } catch (e) {
      console.error("Invalid URL parser", e);
    }
    return url; // Fallback to raw URL if parsing fails (might not work for direct links in iframe)
  };

  const embedUrl = getEmbedUrl();

  return (
    <div className={`relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10 group ${className}`}>
        {platform === 'other' ? (
             // Use Custom Player for direct uploads
            <CustomVideoPlayer 
                src={url} 
                poster={thumbnail}
                autoPlay={autoPlay}
            />
        ) : (
            <iframe 
                src={embedUrl}
                title={title}
                className="absolute inset-0 w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
            ></iframe>
        )}
        
        {/* Aesthetic Overlay (For iframes mainly) */}
        {platform !== 'other' && (
            <div className="absolute inset-0 pointer-events-none rounded-2xl ring-1 ring-white/10 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)]"></div>
        )}
    </div>
  );
};
