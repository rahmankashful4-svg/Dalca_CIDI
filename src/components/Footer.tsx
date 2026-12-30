import { ExternalLink, MapPin } from 'lucide-react';
import { BusinessSettings } from '../types';
import { LOGO_DALCA_CIDI, PICKUP_MAP_URL } from '../lib/constants';
import { FoodImage } from './FoodImage';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  settings: BusinessSettings;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

export function Footer({ settings, onNavigate, onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-[#042117] text-[#F7F5F0]/80 border-t border-[#C89D3C]/20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-3">
          <div className="flex items-center gap-3">
            <FoodImage
              src={LOGO_DALCA_CIDI}
              alt="Logo tukang masak Dalca CIDI"
              className="w-12 h-12 rounded-full object-cover border border-[#E3BF68]/65 shrink-0"
            />
            <div>
              <p className="font-display text-xl font-bold text-[#E3BF68] leading-tight">
                Dalca CIDI
              </p>
              <p className="text-xs font-medium text-[#F7F5F0]/80 mt-0.5">
                Kampung Pisang@Batu Gajah
              </p>
            </div>
          </div>
          <p className="text-sm italic text-[#F7F5F0]/75 font-display">
            {settings.tagline}
          </p>
          <p className="text-xs text-[#F7F5F0]/65 leading-relaxed max-w-sm">
            Set bungkus dibuka setiap Sabtu & Ahad sahaja. Tempahan memasak Dalca & Nasi Minyak dibuka untuk majlis kenduri.
          </p>
        </div>

        <div className="md:col-span-4 space-y-2 text-sm">
          <p className="text-xs font-semibold text-[#E3BF68] mb-3">
            Navigasi Pantas
          </p>
          <div className="flex flex-col items-start gap-2">
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="hover:text-[#E3BF68] transition-colors cursor-pointer"
            >
              Menu & Pakej Semasa
            </button>
            <button
              type="button"
              onClick={() => onNavigate('galeri')}
              className="hover:text-[#E3BF68] transition-colors cursor-pointer"
            >
              Galeri Foto Sebenar
            </button>
            <button
              type="button"
              onClick={() => onNavigate('upah-memasak')}
              className="hover:text-[#E3BF68] transition-colors cursor-pointer"
            >
              Tempahan Majlis Kenduri
            </button>
            <button
              type="button"
              onClick={() => onNavigate('kalkulator')}
              className="hover:text-[#E3BF68] transition-colors cursor-pointer"
            >
              Kalkulator Tempahan
            </button>
          </div>
        </div>

        <div className="md:col-span-3 space-y-2 text-sm">
          <p className="text-xs font-semibold text-[#E3BF68] mb-3">
            Tempahan & Pengurusan
          </p>
          <p className="font-mono text-xs tabular-nums text-[#F7F5F0]/85">
            WhatsApp: {settings.whatsappNumber}
          </p>
          <a
            href={PICKUP_MAP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-start gap-1.5 text-xs text-[#F7F5F0]/80 hover:text-[#E3BF68] transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-[#E3BF68] shrink-0 mt-0.5" />
            <span className="inline-flex items-center gap-1 flex-wrap">
              <span>{settings.pickupLocation}</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </span>
          </a>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="mt-2 inline-block text-xs font-semibold text-[#E3BF68] hover:underline cursor-pointer"
          >
            Jejak Tempahan & Admin
          </button>
          <div>
            <PWAInstallButton variant="footer" />
          </div>
        </div>
      </div>

      <div className="border-t border-[#C89D3C]/15 py-5 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#F7F5F0]/55">
          <span>
            © {new Date().getFullYear()} Dalca CIDI · {settings.businessName}. Hak cipta terpelihara.
          </span>
          <span>Mata wang rasmi: Ringgit Malaysia (RM)</span>
        </div>
      </div>
    </footer>
  );
}
