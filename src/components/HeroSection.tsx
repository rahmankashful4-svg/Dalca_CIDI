import { ArrowRight, ConciergeBell, MapPin, ShoppingBag, Star } from 'lucide-react';
import { BusinessSettings } from '../types';
import { HERO_SCENE, PICKUP_MAP_URL, formatRM } from '../lib/constants';
import { FoodImage } from './FoodImage';

interface HeroSectionProps {
  settings: BusinessSettings;
  onStartOrder: (tab: 'set_individu' | 'katering' | 'upah_memasak') => void;
  onExploreUpah: () => void;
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

  return (
    <section className="relative bg-[#042A1C] text-[#F7F5F0] overflow-hidden border-b border-[#C89D3C]/35">
      {/* Full-bleed desktop background scene artwork (unchanged on desktop) */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-0 pointer-events-none"
      >
        <FoodImage
          src={HERO_SCENE}
          alt="Tukang masak Dalca CIDI mengacau kawah bersama hidangan Dalca Kampung Pisang LEGEND"
          loading="eager"
          className="w-full h-full object-cover object-[center_45%]"
        />
        {/* Gentle left readability scrim leaving chef, kawah, platter & plaque completely vibrant */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#032116]/90 via-[#032116]/45 via-[36%] to-transparent" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-10 lg:pt-16 lg:pb-16 lg:min-h-[600px] xl:min-h-[660px] flex flex-col justify-center">
        <div className="max-w-lg xl:max-w-[540px] lg:space-y-5 space-y-4 mx-auto lg:mx-0 w-full">
          {/* 1. Heritage kicker */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E3BF68]/55 bg-[#042117]/65 backdrop-blur-xs">
            <Star className="w-3 h-3 text-[#E3BF68] fill-[#E3BF68] shrink-0" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.08em] uppercase text-[#F3D98C] whitespace-nowrap">
              Warisan Asli Kampung Pisang
            </span>
            <Star className="w-3 h-3 text-[#E3BF68] fill-[#E3BF68] shrink-0" />
          </div>

          {/* 2. Monumental 3D gold serif display headline */}
          <h1 className="font-display font-bold leading-[0.98] tracking-tight">
            <span className="block text-5xl sm:text-6xl xl:text-[5.2rem] gold-text-3d">
              DALCA
            </span>
            <span className="block text-[2.15rem] sm:text-[2.85rem] xl:text-[3.35rem] gold-text-3d mt-0.5 leading-[1.02]">
              KAMPUNG PISANG
            </span>
            <span className="block text-5xl sm:text-6xl xl:text-[5.2rem] gold-text-3d mt-0.5">
              LEGEND
            </span>
          </h1>

          {/* 3. Italic tagline */}
          <p className="font-display italic text-lg sm:text-xl text-[#F7F2E4] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
            {settings.tagline}
          </p>

          {/* 4. Mobile-only main hero artwork placed right beneath headline & tagline (zero chef/food crop) */}
          <div className="lg:hidden relative rounded-xl overflow-hidden border border-[#C89D3C]/45 shadow-2xl shadow-black/50 bg-[#042A1C] my-2">
            <FoodImage
              src={HERO_SCENE}
              alt="Tukang masak Dalca CIDI bersama kawah dalca dan talam nasi minyak dalca"
              loading="eager"
              className="w-full aspect-[5/4] sm:aspect-[4/3] object-cover object-right"
            />
            <button
              type="button"
              onClick={() => onStartOrder('set_individu')}
              aria-label={`Tempah satu set bungkus ${formatRM(settings.singleSetPrice)}`}
              className="absolute bottom-2.5 right-2.5 w-20 h-20 sm:w-24 sm:h-24 rounded-full seal-gold-3d flex flex-col items-center justify-center text-[#2B1D03] border-2 border-dashed border-[#FFF3C4]/80 cursor-pointer"
            >
              <span className="text-[8px] sm:text-[9px] font-bold tracking-wider uppercase leading-none">
                1 SET
              </span>
              <span className="font-display text-xl sm:text-2xl font-bold leading-none mt-0.5 tabular-nums text-[#1A1203]">
                RM{settings.singleSetPrice}
              </span>
              <span className="text-[7.5px] sm:text-[8.5px] font-semibold leading-tight text-center mt-0.5 text-[#332204]">
                (Dalca +<br />Nasi Minyak)
              </span>
            </button>
          </div>

          {/* 5. 2 focused active offering cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 lg:max-w-md">
            <button
              type="button"
              onClick={() => onStartOrder('set_individu')}
              className="flex items-center gap-3 px-4 py-3 text-left rounded-lg bg-[#05291B]/80 border border-[#C89D3C]/55 hover:border-[#E3BF68] hover:bg-[#083B27]/90 transition-colors cursor-pointer backdrop-blur-xs"
            >
              <ShoppingBag className="w-5 h-5 text-[#E3BF68] shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-bold text-[#F3D98C] leading-tight">
                  SET BUNGKUS
                </span>
                <span className="block text-[11px] font-medium text-[#F7F5F0]/90 mt-0.5 whitespace-nowrap">
                  Sabtu & Ahad · RM{settings.singleSetPrice}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={onExploreUpah}
              className="flex items-center gap-3 px-4 py-3 text-left rounded-lg bg-[#05291B]/80 border border-[#C89D3C]/55 hover:border-[#E3BF68] hover:bg-[#083B27]/90 transition-colors cursor-pointer backdrop-blur-xs"
            >
              <ConciergeBell className="w-5 h-5 text-[#E3BF68] shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-bold text-[#F3D98C] leading-tight">
                  TEMPAHAN
                </span>
                <span className="block text-[11px] font-medium text-[#F7F5F0]/90 mt-0.5 whitespace-nowrap">
                  Majlis Kenduri
                </span>
              </span>
            </button>
          </div>

          {/* 6. Action buttons */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={() => onStartOrder('set_individu')}
              className="inline-flex items-center gap-2.5 px-7 py-3 text-sm font-bold text-white rounded-full badge-3d-crimson border border-[#E3BF68]/65 hover:brightness-110 transition-all cursor-pointer"
            >
              <span>Tempah Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onExploreUpah}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#F3D98C] bg-[#042117]/70 border border-[#C89D3C]/65 rounded-full hover:bg-[#C89D3C]/15 transition-colors cursor-pointer backdrop-blur-xs"
            >
              <span>Pakej Majlis Kenduri</span>
            </button>
          </div>

          {/* 7. Contact line */}
          <p className="text-xs sm:text-sm text-[#F7F5F0]/85 pt-1 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
            <span className="font-mono tabular-nums">
              WhatsApp: {formattedPhone}
            </span>
            <span className="mx-2 text-[#C89D3C]" aria-hidden="true">
              •
            </span>
            <a
              href={PICKUP_MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#F3D98C] hover:text-white underline-offset-4 hover:underline transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Batu Gajah, Perak</span>
            </a>
          </p>
        </div>

        {/* Desktop floating scalloped 3D metallic gold RM25 seal (unchanged) */}
        <button
          type="button"
          onClick={() => onStartOrder('set_individu')}
          aria-label={`Tempah satu set bungkus ${formatRM(settings.singleSetPrice)}`}
          className="hidden lg:flex animate-float-slow absolute bottom-10 right-6 xl:right-10 w-32 h-32 rounded-full seal-gold-3d flex-col items-center justify-center text-[#2B1D03] border-[3px] border-dashed border-[#FFF3C4]/80 cursor-pointer hover:scale-105 transition-transform"
        >
          <span className="text-[11px] font-bold tracking-wider uppercase leading-none">
            1 SET
          </span>
          <span className="font-display text-4xl font-bold leading-none mt-0.5 tabular-nums text-[#1A1203]">
            RM{settings.singleSetPrice}
          </span>
          <span className="text-[10px] font-semibold leading-tight text-center mt-1 px-2 text-[#332204]">
            (Dalca +<br />Nasi Minyak)
          </span>
        </button>
      </div>
    </section>
  );
}
