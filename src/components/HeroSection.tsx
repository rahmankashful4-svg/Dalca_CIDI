import {
  ChefHat,
  Home,
  MapPin,
  ShoppingCart,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { BusinessSettings } from '../types';
import {
  HERO_SCENE_DESKTOP,
  HERO_SCENE_MOBILE,
  PICKUP_MAP_URL,
  formatRM,
} from '../lib/constants';
import { FoodImage } from './FoodImage';

interface HeroSectionProps {
  settings: BusinessSettings;
  onStartOrder: (tab: 'set_individu' | 'katering' | 'upah_memasak') => void;
  onExploreUpah: () => void;
}

function SteamOverlay({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className || ''}`}
    >
      <span className="steam-plume steam-anim-1 absolute w-24 h-28 rounded-full bottom-[28%] right-[16%]" />
      <span className="steam-plume steam-anim-2 absolute w-28 h-32 rounded-full bottom-[24%] right-[24%]" />
      <span className="steam-plume steam-anim-3 absolute w-20 h-24 rounded-full bottom-[16%] right-[40%]" />
    </div>
  );
}

export function HeroSection({
  settings,
  onStartOrder,
  onExploreUpah,
}: HeroSectionProps) {
  const formattedPhone = settings.whatsappNumber.replace(
    /^(\d{4})(\d+)$/,
    '$1-$2'
  );

  const scrollToMenu = () => {
    const el = document.getElementById('menu');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToLokasi = () => {
    const el = document.getElementById('lokasi');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const quickTiles = [
    {
      key: 'menu',
      label: 'Menu\nUtama',
      icon: Home,
      onClick: scrollToMenu,
    },
    {
      key: 'set',
      label: 'Set\nBungkus',
      icon: ChefHat,
      onClick: () => onStartOrder('set_individu'),
    },
    {
      key: 'tempah',
      label: 'Tempahan\nOnline',
      icon: ShoppingCart,
      onClick: onExploreUpah,
    },
    {
      key: 'lokasi',
      label: 'Lokasi\nKami',
      icon: MapPin,
      onClick: scrollToLokasi,
    },
  ];

  return (
    <section
      id="utama"
      className="relative bg-[#031F14] text-[#F7F5F0] overflow-hidden border-b border-[#C89D3C]/45"
    >
      {/* ===================== DESKTOP HERO (lg+) ===================== */}
      <div className="hidden lg:block relative min-h-[640px] xl:min-h-[700px]">
        {/* Full-bleed luxury 16:9 food & chef artwork */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <FoodImage
            src={HERO_SCENE_DESKTOP}
            alt="Tukang masak Dalca CIDI mengacau kawah bersama talam Dalca daging panas dan Nasi Minyak"
            loading="eager"
            className="w-full h-full object-cover object-[center_46%]"
          />
          {/* Rich emerald readability scrim on the left leaving chef, kawah & glistening platter ultra sharp */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#031E14]/94 via-[#031E14]/56 via-[40%] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#031E14]/85 to-transparent" />
          <SteamOverlay />
        </div>

        {/* Desktop Foreground Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-8 pt-14 pb-12 min-h-[640px] xl:min-h-[700px] flex flex-col justify-center">
          <div className="max-w-[540px] space-y-5">
            {/* Heritage kicker */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E3BF68]/65 bg-[#042117]/80 backdrop-blur-xs shadow-lg">
              <Star className="w-3.5 h-3.5 text-[#E3BF68] fill-[#E3BF68] shrink-0" />
              <span className="text-xs font-semibold tracking-[0.1em] uppercase text-[#F6DE92] whitespace-nowrap">
                Warisan Asli Kampung Pisang
              </span>
              <Star className="w-3.5 h-3.5 text-[#E3BF68] fill-[#E3BF68] shrink-0" />
            </div>

            {/* Monumental 3D gold headline with carved wood LEGEND plaque */}
            <h1 className="font-display font-bold leading-[0.95] tracking-tight">
              <span className="block text-6xl xl:text-[5.25rem] gold-text-3d">
                DALCA
              </span>
              <span className="block text-[2.9rem] xl:text-[3.45rem] gold-text-3d mt-1 leading-[1.02]">
                KAMPUNG PISANG
              </span>
              <span className="inline-block mt-2.5 px-6 py-1.5 rounded-xl wood-plaque-3d border border-[#C89D3C]/65">
                <span className="text-4xl xl:text-[3.4rem] tracking-[0.06em] gold-text-3d leading-none block">
                  LEGEND
                </span>
              </span>
            </h1>

            {/* Italic tagline */}
            <p className="font-display italic text-xl text-[#FBF5E6] drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
              {settings.tagline}
            </p>

            {/* 4 glossy 3D emerald & gold quick navigation tiles */}
            <div className="grid grid-cols-4 gap-3 pt-1 max-w-[460px]">
              {quickTiles.map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.key}
                    type="button"
                    onClick={tile.onClick}
                    className="tile-emerald-3d flex flex-col items-center justify-center text-center px-2 py-3 rounded-xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3BF68]"
                  >
                    <Icon className="w-5 h-5 text-[#F6DE92] mb-1.5 shrink-0" />
                    <span className="text-[11px] font-semibold leading-tight text-[#F7F5F0] whitespace-pre-line">
                      {tile.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Luxury offer strip with shimmering gold Pesan Sekarang CTA */}
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#042117]/88 border border-[#E3BF68]/65 px-5 py-3 shadow-2xl backdrop-blur-xs max-w-[500px]">
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-wider uppercase text-[#F6DE92]">
                  Set Bungkus
                </p>
                <p className="text-sm font-medium text-[#F7F5F0]/95 whitespace-nowrap tabular-nums">
                  Sabtu & Ahad · RM{settings.singleSetPrice}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartOrder('set_individu')}
                className="gold-cta-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-extrabold text-[#1E1302] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
              >
                <UtensilsCrossed className="w-4 h-4 shrink-0" />
                <span>Pesan Sekarang</span>
              </button>
            </div>

            {/* Quiet contact & location link */}
            <p className="text-xs sm:text-sm text-[#F7F5F0]/88 flex flex-wrap items-center gap-x-2.5 gap-y-1 drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)]">
              <span className="font-mono tabular-nums">
                WhatsApp: {formattedPhone}
              </span>
              <span className="text-[#C89D3C]" aria-hidden="true">
                •
              </span>
              <a
                href={PICKUP_MAP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#F6DE92] hover:text-white underline-offset-4 hover:underline transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>Batu Gajah, Perak</span>
              </a>
              <span className="text-[#C89D3C]" aria-hidden="true">
                •
              </span>
              <button
                type="button"
                onClick={onExploreUpah}
                className="text-[#F6DE92] hover:text-white underline-offset-4 hover:underline transition-colors cursor-pointer"
              >
                Majlis Kenduri
              </button>
            </p>
          </div>

          {/* Floating glowing crimson 3D RM25 burst seal */}
          <button
            type="button"
            onClick={() => onStartOrder('set_individu')}
            aria-label={`Pesan satu set bungkus ${formatRM(settings.singleSetPrice)}`}
            className="animate-float-slow absolute bottom-10 right-8 xl:right-12 w-36 h-36 rounded-full seal-crimson-3d border-2 border-dashed border-[#FFE19A]/85 flex flex-col items-center justify-center text-white cursor-pointer hover:scale-105 transition-transform"
          >
            <span className="text-xs font-bold tracking-widest uppercase text-[#FFE8A8] leading-none">
              1 SET
            </span>
            <span className="font-display text-4xl font-bold leading-none mt-1 tabular-nums text-[#FFF08A] drop-shadow-[0_3px_6px_rgba(0,0,0,0.65)]">
              RM{settings.singleSetPrice}
            </span>
            <span className="text-[11px] font-semibold leading-tight text-center mt-1 px-2 text-[#FFF7E6]">
              (Dalca +<br />Nasi Minyak)
            </span>
          </button>
        </div>
      </div>

      {/* ===================== MOBILE & TABLET HERO (< lg) ===================== */}
      <div className="lg:hidden relative bg-[#031F14]">
        {/* 1. Headline Canopy in normal flow — impossible to block the chef's face */}
        <div className="relative z-10 px-4 pt-4 pb-3.5 text-center flex flex-col items-center bg-gradient-to-b from-[#031F14] via-[#052E1E] to-[#042417] border-b border-[#C89D3C]/35">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#E3BF68]/70 bg-[#042117]/85 shadow-lg">
            <Star className="w-3 h-3 text-[#E3BF68] fill-[#E3BF68] shrink-0" />
            <span className="text-[10.5px] sm:text-xs font-bold tracking-[0.09em] uppercase text-[#F6DE92] whitespace-nowrap">
              Warisan Asli Kampung Pisang
            </span>
            <Star className="w-3 h-3 text-[#E3BF68] fill-[#E3BF68] shrink-0" />
          </div>

          <h1 className="mt-2 font-display font-bold leading-[0.94] tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
            <span className="block text-[2.5rem] sm:text-5xl gold-text-3d">
              DALCA
            </span>
            <span className="block text-[1.6rem] sm:text-4xl gold-text-3d leading-[1.03] mt-0.5">
              KAMPUNG PISANG
            </span>
            <span className="inline-block mt-1.5 px-5 py-1 rounded-lg wood-plaque-3d border border-[#C89D3C]/70">
              <span className="text-[1.65rem] sm:text-3xl tracking-[0.06em] gold-text-3d leading-none block">
                LEGEND
              </span>
            </span>
          </h1>

          <p className="mt-1.5 font-display italic text-sm sm:text-lg text-[#FFF9EC] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
            {settings.tagline}
          </p>
        </div>

        {/* 2. Full Uncropped 4:3 Kampung Pisang Scene (Chef + Kawah + Dalca Platter + House + Train + Bananas) */}
        <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#031F14]">
          <FoodImage
            src={HERO_SCENE_MOBILE}
            alt="Tukang masak Dalca CIDI tersenyum mengacau kawah bersama talam dalca panas, rumah kampung, kereta api Batu Gajah dan pisang kampung"
            loading="eager"
            className="w-full h-full object-cover object-top"
          />

          {/* Subtle bottom fade tying image seamlessly into the emerald quick-menu dock */}
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#031F14]/85 to-transparent pointer-events-none" />

          {/* Live animated hot steam wisps over kawah & dalca platter */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <span className="steam-plume steam-anim-1 absolute w-16 h-20 rounded-full bottom-[34%] right-[32%]" />
            <span className="steam-plume steam-anim-2 absolute w-20 h-24 rounded-full bottom-[30%] right-[40%]" />
            <span className="steam-plume steam-anim-3 absolute w-14 h-18 rounded-full bottom-[20%] left-[18%]" />
          </div>

          {/* Compact Crimson 3D 1 SET RM25 Seal placed cleanly in bottom-right corner */}
          <button
            type="button"
            onClick={() => onStartOrder('set_individu')}
            aria-label={`Pesan satu set bungkus ${formatRM(settings.singleSetPrice)}`}
            className="absolute bottom-2 right-2 z-20 w-[86px] h-[86px] sm:w-[112px] sm:h-[112px] rounded-full seal-crimson-3d border-2 border-dashed border-[#FFE19A]/90 flex flex-col items-center justify-center text-white cursor-pointer active:scale-95 transition-transform"
          >
            <span className="text-[9px] sm:text-xs font-bold tracking-wider uppercase text-[#FFE8A8] leading-none">
              1 SET
            </span>
            <span className="font-display text-[1.55rem] sm:text-3xl font-bold leading-none mt-0.5 tabular-nums text-[#FFF08A] drop-shadow-[0_2px_5px_rgba(0,0,0,0.7)]">
              RM{settings.singleSetPrice}
            </span>
            <span className="text-[8px] sm:text-[10px] font-semibold leading-tight text-center mt-0.5 px-1 text-[#FFF7E6]">
              (Dalca +<br />Nasi Minyak)
            </span>
          </button>
        </div>

        {/* 3. Mobile Quick-Menu Dock (4 glossy 3D emerald-and-gold tiles + Hero Offer Strip) */}
        <div className="relative z-20 px-3.5 pb-5 pt-3 bg-gradient-to-b from-[#031F14] via-[#042819] to-[#031F14] space-y-3 border-t border-[#C89D3C]/25">
          <div className="grid grid-cols-4 gap-2">
            {quickTiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.key}
                  type="button"
                  onClick={tile.onClick}
                  className="tile-emerald-3d min-h-[76px] flex flex-col items-center justify-center text-center px-1.5 py-2.5 rounded-xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3BF68]"
                >
                  <Icon className="w-5 h-5 text-[#F6DE92] mb-1 shrink-0" />
                  <span className="text-[10.5px] sm:text-xs font-semibold leading-tight text-[#F7F5F0] whitespace-pre-line">
                    {tile.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2.5 rounded-2xl bg-[#041D13] border border-[#E3BF68]/70 px-3.5 py-2.5 shadow-2xl">
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-wider uppercase text-[#F6DE92] leading-tight">
                Set Bungkus
              </p>
              <p className="text-xs font-medium text-[#F7F5F0]/95 mt-0.5 whitespace-nowrap tabular-nums">
                Sabtu & Ahad · RM{settings.singleSetPrice}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartOrder('set_individu')}
              className="gold-cta-shimmer inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-[#1E1302] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UtensilsCrossed className="w-3.5 h-3.5 shrink-0" />
              <span>Pesan Sekarang</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] text-[#F7F5F0]/80 pt-0.5">
            <span className="font-mono tabular-nums">
              WhatsApp: {formattedPhone}
            </span>
            <span className="text-[#C89D3C]" aria-hidden="true">
              •
            </span>
            <a
              href={PICKUP_MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#F6DE92] hover:text-white"
            >
              <MapPin className="w-3 h-3 shrink-0" />
              <span>Batu Gajah, Perak</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
