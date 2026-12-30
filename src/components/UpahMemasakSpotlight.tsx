import { ArrowRight } from 'lucide-react';
import { BusinessSettings } from '../types';
import {
  GUEST_PRESETS,
  IMAGES,
  UPAH_MENU_CHOICES,
  normalizeLegendBrand,
} from '../lib/constants';
import { FoodImage } from './FoodImage';

interface UpahMemasakSpotlightProps {
  settings: BusinessSettings;
  onSelectUpah: (guests: number, menuChoice: string) => void;
}

export function UpahMemasakSpotlight({
  settings,
  onSelectUpah,
}: UpahMemasakSpotlightProps) {
  return (
    <section
      id="upah-memasak"
      className="py-16 sm:py-24 bg-[#EFEAE0] text-[#14211B] border-b border-[#14211B]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center order-2 lg:order-1">
          <p className="text-xs font-medium text-[#8F1D21] mb-2">
            Majlis Kenduri · Dalca & Nasi Minyak
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#042117] tracking-tight balance-text mb-4">
            Tempahan Memasak Dalca & Nasi Minyak untuk Majlis Kenduri
          </h2>
          <p className="text-sm sm:text-base text-[#4D5C55] leading-relaxed mb-7">
            Selain set bungkus setiap Sabtu dan Ahad, kami menerima tempahan memasak dalca dan nasi minyak khas untuk majlis kenduri. Pihak LEGEND menyediakan semua bahan mentah segar, manakala caj yang dikenakan ialah upah memasak sahaja melalui sebut harga WhatsApp.
          </p>

          {/* Official Policy Details — Hairline separated */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-y border-[#14211B]/12 mb-7">
            <div>
              <dt className="text-xs text-[#8F1D21] font-medium mb-1">
                Bahan Mentah
              </dt>
              <dd className="text-sm sm:text-base font-semibold text-[#042117]">
                {normalizeLegendBrand(settings.upahIngredientPolicy)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#8F1D21] font-medium mb-1">
                Caj Pelanggan
              </dt>
              <dd className="text-sm sm:text-base font-semibold text-[#042117]">
                {settings.upahChargePolicy}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#8F1D21] font-medium mb-1">
                Kaedah Harga
              </dt>
              <dd className="text-sm font-medium text-[#4D5C55]">
                Mengikut jumlah tetamu & skop kerja (sebut harga WhatsApp)
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#8F1D21] font-medium mb-1">
                WhatsApp Rasmi
              </dt>
              <dd className="text-sm font-mono font-semibold text-[#0B3B29] tabular-nums">
                {settings.whatsappNumber}
              </dd>
            </div>
          </dl>

          {/* Focused Menu Choices */}
          <div className="mb-7">
            <p className="text-xs font-semibold text-[#042117] mb-3">
              Pilihan Tempahan Memasak Kenduri
            </p>
            <div className="space-y-2.5">
              {UPAH_MENU_CHOICES.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  onClick={() => onSelectUpah(200, choice)}
                  className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold text-[#042117] bg-white border border-[#14211B]/15 rounded-md hover:border-[#042117] hover:bg-[#042117] hover:text-[#E3BF68] transition-colors cursor-pointer"
                >
                  <span className="truncate">{choice}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Guest Count Shortcuts */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#4D5C55] mr-1">
              Anggaran tetamu:
            </span>
            {GUEST_PRESETS.map((guests) => (
              <button
                key={guests}
                type="button"
                onClick={() => onSelectUpah(guests, UPAH_MENU_CHOICES[0])}
                className="px-3 py-1.5 text-xs font-mono font-semibold tabular-nums bg-white text-[#042117] border border-[#14211B]/20 rounded hover:bg-[#042117] hover:text-[#E3BF68] transition-colors cursor-pointer"
              >
                {guests === 1000 ? '1,000+' : guests}
              </button>
            ))}
          </div>
        </div>

        {/* Right 3D Chef + Kawah Top Composition */}
        <div className="lg:col-span-6 order-1 lg:order-2 perspective-stage flex items-stretch">
          <div className="relative w-full card-3d-frame sheen-overlay rounded-2xl overflow-hidden bg-[#062C1E] border border-[#C89D3C]/35 min-h-[380px]">
            <FoodImage
              src={IMAGES.chefKawah}
              alt="Tukang masak utama mengacau dalca kawah besar Kampung Pisang LEGEND"
              className="w-full h-full min-h-[380px] aspect-[3/4] lg:aspect-auto object-cover object-[50%_35%]"
            />
            <div className="hidden sm:block absolute bottom-4 left-4 w-48 rounded-xl overflow-hidden border-2 border-[#E3BF68]/80 shadow-2xl bg-[#042117]">
              <FoodImage
                src={IMAGES.kawahTop}
                alt="Kawah besar Dalca cili hijau dan tomato segar untuk kenduri"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
