import { useState, MouseEvent } from 'react';
import { ArrowRight, UtensilsCrossed } from 'lucide-react';
import { MenuPackage, OrderType, PackageCategory } from '../types';
import {
  DALCA_CLOSEUP,
  IMAGES,
  formatRM,
  normalizeLegendBrand,
  resolvePackageImageUrl,
} from '../lib/constants';
import { FoodImage } from './FoodImage';

interface MenuShowcaseProps {
  packages: MenuPackage[];
  singleSetPrice: number;
  onSelectPackage: (orderType: OrderType, menuTitle: string) => void;
}

const FILTER_TABS: { key: 'semua' | 'set_individu' | 'upah_memasak'; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'set_individu', label: 'Set Bungkus (Sabtu & Ahad)' },
  { key: 'upah_memasak', label: 'Majlis Kenduri' },
];

function MenuCard3D({
  pkg,
  displayPrice,
  onSelect,
}: {
  pkg: MenuPackage;
  displayPrice: string;
  onSelect: () => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const imgSrc = resolvePackageImageUrl(pkg.imageUrl, pkg.category);
  const isChefPhoto = imgSrc === IMAGES.chefKawah;

  const handleMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 4.5).toFixed(2)),
      ry: Number((px * 5.5).toFixed(2)),
    });
  };

  return (
    <div className="perspective-stage flex">
      <article
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
        className="card-3d-frame group flex flex-col w-full bg-white rounded-xl overflow-hidden"
      >
        <div className="sheen-overlay relative aspect-[4/3] overflow-hidden bg-[#062C1E]">
          <FoodImage
            src={imgSrc}
            alt={normalizeLegendBrand(pkg.title)}
            className={`w-full h-full transition-transform duration-500 ${
              isChefPhoto
                ? 'object-cover object-[50%_38%] group-hover:scale-[1.05]'
                : 'object-cover object-center group-hover:scale-[1.05]'
            }`}
          />
        </div>

        <div className="flex flex-col flex-1 p-6">
          <p className="text-xs text-[#4D5C55] mb-1.5">
            {normalizeLegendBrand(pkg.subtitle)}
          </p>
          <h3 className="font-display text-xl font-bold text-[#042117] leading-snug mb-2">
            {normalizeLegendBrand(pkg.title)}
          </h3>
          <p className="text-sm text-[#4D5C55] leading-relaxed mb-5 flex-1">
            {normalizeLegendBrand(pkg.description)}
          </p>

          <div className="pt-4 border-t border-[#14211B]/8 flex items-center justify-between gap-4">
            <span className="font-mono text-sm font-semibold text-[#8F1D21] tabular-nums">
              {displayPrice}
            </span>
            <button
              type="button"
              onClick={onSelect}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#042117] hover:text-[#8F1D21] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Tempah</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

export function MenuShowcase({
  packages,
  singleSetPrice,
  onSelectPackage,
}: MenuShowcaseProps) {
  const [filter, setFilter] = useState<'semua' | 'set_individu' | 'upah_memasak'>('semua');

  const sorted = [...packages].sort((a, b) => a.sortOrder - b.sortOrder);
  const visible =
    filter === 'semua'
      ? sorted
      : filter === 'set_individu'
      ? sorted.filter((pkg) => pkg.category === 'set_individu')
      : sorted.filter((pkg) => pkg.category !== 'set_individu');

  const mapCategoryToOrderType = (cat: PackageCategory): OrderType => {
    if (cat === 'set_individu') return 'set_individu';
    return 'upah_memasak';
  };

  return (
    <section
      id="menu"
      className="py-16 sm:py-20 bg-[#F7F5F0] border-b border-[#14211B]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Header + Interactive Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#8F1D21] mb-2">
              Perkhidmatan Semasa · Dalca CIDI
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#042117] tracking-tight balance-text">
              Set Bungkus Hujung Minggu & Majlis Kenduri
            </h2>
            <p className="text-sm sm:text-base text-[#4D5C55] mt-2 leading-relaxed">
              Tempahan set bungkus dibuka setiap hari Sabtu dan Ahad sahaja. Bagi hari lain, kami fokus kepada tempahan memasak dalca dan nasi minyak untuk majlis kenduri.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Penapis kategori menu"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFEAE0] rounded-lg w-fit"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab.key)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#042117] text-[#E3BF68] shadow-sm'
                      : 'text-[#4D5C55] hover:text-[#042117]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Signature Steaming Hot Dalca Feature Showcase */}
        <div className="mb-10 rounded-2xl overflow-hidden bg-[#042117] border border-[#C89D3C]/45 shadow-2xl grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="relative lg:col-span-7 aspect-[4/3] lg:aspect-auto lg:min-h-[340px] overflow-hidden bg-[#031F14]">
            <FoodImage
              src={DALCA_CLOSEUP}
              alt="Hidangan Dalca panas berwap dengan kuah pekat, daging lembut, kentang, cili hijau dan Nasi Minyak"
              className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <span className="steam-plume steam-anim-1 absolute w-24 h-28 rounded-full bottom-[28%] left-[40%]" />
              <span className="steam-plume steam-anim-2 absolute w-20 h-24 rounded-full bottom-[24%] left-[48%]" />
            </div>
            <div className="hidden lg:block absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#042117] to-transparent pointer-events-none" />
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center space-y-4 text-[#F7F5F0]">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#E3BF68]">
              Menu Utama · Sabtu & Ahad Sahaja
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight balance-text">
              Dalca Panas Berempah Pekat & Nasi Minyak Harum
            </h3>
            <p className="text-sm text-[#F7F5F0]/80 leading-relaxed">
              Ketulan daging lembut, ubi kentang empuk, kacang panjang segar, terung dan cili hijau dalam kuah dalca pekat warisan Kampung Pisang, lengkap bersama nasi minyak dan papadam rangup.
            </p>
            <div className="pt-1 flex items-baseline gap-2.5">
              <span className="font-display text-3xl font-bold text-[#F6DE92] tabular-nums">
                {formatRM(singleSetPrice)}
              </span>
              <span className="text-xs text-[#F7F5F0]/70">
                / set bungkus lengkap
              </span>
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onSelectPackage(
                    'set_individu',
                    'Set Bungkus Dalca + Nasi Minyak (Sabtu & Ahad)'
                  )
                }
                className="gold-cta-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-extrabold text-[#1E1302] cursor-pointer"
              >
                <UtensilsCrossed className="w-4 h-4 shrink-0" />
                <span>Pesan Sekarang</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onSelectPackage(
                    'upah_memasak',
                    'Dalca + Nasi Minyak (Majlis Kenduri)'
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E3BF68] hover:text-white transition-colors cursor-pointer"
              >
                <span>Tempahan Kenduri</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 3-Column uniform 3D product grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visible.map((pkg) => {
            const displayPrice =
              pkg.category === 'set_individu' && !pkg.isQuoteOnly
                ? `${formatRM(singleSetPrice)} / set`
                : pkg.priceLabel;
            return (
              <MenuCard3D
                key={pkg.id}
                pkg={pkg}
                displayPrice={displayPrice}
                onSelect={() =>
                  onSelectPackage(
                    mapCategoryToOrderType(pkg.category),
                    normalizeLegendBrand(pkg.title)
                  )
                }
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
