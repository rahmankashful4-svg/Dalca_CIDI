import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

function resolveBaseAssetUrl(path: string): string {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export function FoodImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
}: FoodImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveBaseAssetUrl(src);

  if (failed || !resolvedSrc) {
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
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
