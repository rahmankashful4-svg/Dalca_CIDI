import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function FoodImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
}: FoodImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#062C1E] via-[#0B3B29] to-[#042117] text-[#E3BF68]/80 ${className}`}
      >
        <UtensilsCrossed className="w-8 h-8 mb-2 opacity-70" />
        <span className="text-xs font-medium tracking-wide px-4 text-center text-[#F7F5F0]/80">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
