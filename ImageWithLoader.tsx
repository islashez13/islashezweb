import React, { useState } from 'react';
import { Image as ImageIcon, Loader2 } from 'lucide-react';

interface ImageWithLoaderProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  containerClassName?: string;
}

export const ImageWithLoader: React.FC<ImageWithLoaderProps> = ({ 
  src, 
  alt, 
  className, 
  containerClassName = "",
  ...props 
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-slate-800/50 ${containerClassName}`}>
      {/* Loading Skeleton */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-800 animate-pulse z-10">
          <Loader2 className="w-8 h-8 text-slate-600 animate-spin" />
        </div>
      )}

      {/* Error Fallback */}
      {hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800 text-slate-500 z-10">
           <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
           <span className="text-[10px]">Failed to load</span>
        </div>
      )}

      {/* Actual Image */}
      <img
        src={src}
        alt={alt}
        className={`w-full h-full transition-all duration-700 ease-in-out ${
          isLoaded ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-105 blur-sm'
        } ${className || ''}`}
        onLoad={() => setIsLoaded(true)}
        onError={() => {
            setIsLoaded(true); // Stop loading spinner
            setHasError(true);
        }}
        loading="lazy"
        {...props}
      />
    </div>
  );
};
