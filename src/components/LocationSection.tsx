import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { BusinessSettings } from '../types';
import {
  PICKUP_COORDS,
  PICKUP_EMBED_URL,
  PICKUP_MAP_URL,
} from '../lib/constants';

interface LocationSectionProps {
  settings: BusinessSettings;
}

export function LocationSection({ settings }: LocationSectionProps) {
  return (
    <section
      id="lokasi"
      className="py-14 sm:py-20 bg-[#EFEAE0]/65 border-t border-[#14211B]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-medium text-[#8F1D21]">
              Lokasi Ambil Sendiri
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#042117] tracking-tight">
              Lokasi Dapur Dalca CIDI
            </h2>
            <p className="text-sm sm:text-base text-[#4D5C55] leading-relaxed">
              Datang terus ke dapur kami di Kampung Pisang, Batu Gajah untuk pengambilan Set Bungkus hujung minggu (Sabtu & Ahad).
            </p>

            <div className="pt-2 space-y-2.5 text-sm text-[#14211B]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#8F1D21] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#042117]">
                    {settings.pickupLocation}
                  </p>
                  <p className="text-xs font-mono text-[#4D5C55] mt-0.5">
                    Koordinat: {PICKUP_COORDS}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 flex flex-wrap gap-3">
              <a
                href={PICKUP_MAP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#042117] gold-btn-3d rounded-md transition-all shadow-md"
              >
                <Navigation className="w-4 h-4" />
                <span>Buka di Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl overflow-hidden border border-[#042117]/15 bg-white shadow-lg aspect-[16/10] sm:aspect-[16/9]">
              <iframe
                title="Peta Lokasi Dalca CIDI Kampung Pisang Batu Gajah"
                src={PICKUP_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
