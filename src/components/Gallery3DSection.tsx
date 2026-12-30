import { useState, MouseEvent } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { GalleryItem, IMAGES, REAL_GALLERY_ITEMS } from '../lib/constants';
import { FoodImage } from './FoodImage';

interface TiltCardProps {
  item: GalleryItem;
  aspectClass: string;
  onClick: () => void;
  showTextOverlay?: boolean;
}

function Interactive3DPhotoCard({
  item,
  aspectClass,
  onClick,
  showTextOverlay = false,
}: TiltCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 8).toFixed(2)),
      ry: Number((px * 9).toFixed(2)),
    });
  };

  return (
    <div className="perspective-stage">
      <button
        type="button"
        onClick={onClick}
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
        className="card-3d-frame sheen-overlay group relative w-full text-left rounded-xl overflow-hidden bg-[#062C1E] cursor-pointer block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E3BF68]"
      >
        <div className={`relative w-full overflow-hidden ${aspectClass}`}>
          <FoodImage
            src={item.src}
            alt={item.title}
            className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.04] ${
              item.imgClass || 'object-cover object-center'
            }`}
          />
          {showTextOverlay && (
            <div className="absolute inset-0 bg-gradient-to-t from-[#042117]/88 via-[#042117]/15 to-transparent pointer-events-none" />
          )}
          <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#042117]/75 border border-[#E3BF68]/45 flex items-center justify-center text-[#E3BF68] opacity-0 group-hover:opacity-100 transition-opacity">
            <ZoomIn className="w-4 h-4" />
          </div>
          {showTextOverlay && (
            <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5">
              <p className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                {item.title}
              </p>
              <p className="text-xs text-[#F7F5F0]/80 mt-0.5 line-clamp-1">
                {item.caption}
              </p>
            </div>
          )}
        </div>
      </button>
    </div>
  );
}

export function Gallery3DSection() {
  const [filter, setFilter] = useState<'semua' | GalleryItem['category']>('semua');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const posters = REAL_GALLERY_ITEMS.filter((g) => g.category === 'poster');
  const kitchenPhotos = REAL_GALLERY_ITEMS.filter((g) => g.category !== 'poster');
  const visiblePhotos =
    filter === 'semua'
      ? kitchenPhotos
      : kitchenPhotos.filter((g) => g.category === filter);

  return (
    <section
      id="galeri"
      className="py-16 sm:py-20 bg-[#042117] text-[#F7F5F0] border-b border-[#C89D3C]/25 songket-bg"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#E3BF68] mb-2">
              Foto Sebenar & Poster 3D Rasmi
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight balance-text">
              Galeri LEGEND Kampung Pisang @ Batu Gajah
            </h2>
            <p className="text-sm sm:text-base text-[#F7F5F0]/75 mt-2 leading-relaxed">
              Setiap gambar ialah hasil sebenar daripada dapur dan tempahan pelanggan kami. Sentuh atau klik mana-mana foto untuk paparan besar 3D.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Penapis galeri"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#062C1E] border border-[#C89D3C]/25 rounded-lg w-fit"
          >
            {(
              [
                ['semua', 'Semua Foto'],
                ['dapur', 'Kawah & Dapur'],
                ['hidangan', 'Hidangan'],
                ['bungkus', 'Set Bungkus'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                onClick={() => setFilter(key)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === key
                    ? 'bg-[#C89D3C] text-[#042117] font-semibold'
                    : 'text-[#F7F5F0]/75 hover:text-[#E3BF68]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Featured 3D Poster Duo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 max-w-4xl mx-auto">
          {posters.map((poster) => (
            <Interactive3DPhotoCard
              key={poster.id}
              item={poster}
              aspectClass="aspect-[3/4]"
              onClick={() => setLightbox(poster)}
            />
          ))}
        </div>

        {/* Real Kitchen & Order Photo Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visiblePhotos.map((item) => (
            <Interactive3DPhotoCard
              key={item.id}
              item={item}
              aspectClass="aspect-[4/3]"
              showTextOverlay
              onClick={() => setLightbox(item)}
            />
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-[#042117] border border-[#E3BF68]/40 rounded-xl overflow-hidden shadow-2xl"
          >
            <button
              type="button"
              aria-label="Tutup paparan gambar"
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-[#042117]/85 border border-[#E3BF68]/45 text-[#E3BF68] flex items-center justify-center hover:bg-[#8F1D21] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="max-h-[75vh] overflow-hidden bg-black flex items-center justify-center">
              <FoodImage
                src={lightbox.src}
                alt={lightbox.title}
                className="max-h-[75vh] w-full object-contain"
              />
            </div>
            <div className="p-5 border-t border-[#C89D3C]/25">
              <p className="font-display text-xl font-bold text-[#E3BF68]">
                {lightbox.title}
              </p>
              <p className="text-sm text-[#F7F5F0]/80 mt-1">
                {lightbox.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
