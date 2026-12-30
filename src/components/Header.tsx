import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { LOGO_DALCA_CIDI } from '../lib/constants';
import { FoodImage } from './FoodImage';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
  activeView: 'storefront' | 'admin';
  onGoHome: () => void;
}

const NAV_ITEMS = [
  { id: 'menu', label: 'Menu' },
  { id: 'galeri', label: 'Galeri' },
  { id: 'upah-memasak', label: 'Majlis Kenduri' },
  { id: 'kalkulator', label: 'Tempahan' },
  { id: 'jejak', label: 'Jejak' },
];

export function Header({
  onNavigate,
  onOpenAdmin,
  activeView,
  onGoHome,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: string) => {
    setMobileOpen(false);
    if (id === 'jejak') {
      onOpenAdmin();
      return;
    }
    if (activeView !== 'storefront') {
      onGoHome();
      setTimeout(() => onNavigate(id), 80);
      return;
    }
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#042117]/95 backdrop-blur-md border-b border-[#C89D3C]/50">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[68px] flex items-center justify-between gap-8">
        {/* Zone 1: Dalca CIDI emblem logo + single-line wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onGoHome();
          }}
          className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E3BF68]"
        >
          <FoodImage
            src={LOGO_DALCA_CIDI}
            alt="Logo tukang masak Dalca CIDI"
            loading="eager"
            className="w-11 h-11 rounded-full object-cover border border-[#E3BF68]/75 shadow-md shrink-0"
          />
          <span className="flex flex-col items-start leading-none text-left">
            <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#E3BF68] whitespace-nowrap">
              Dalca CIDI
            </span>
            <span className="text-[10px] sm:text-[11px] font-medium tracking-wide text-[#F7F5F0]/80 mt-0.5 whitespace-nowrap">
              Kampung Pisang@Batu Gajah
            </span>
          </span>
        </button>

        {/* Zone 2: 5 clean single-line text nav links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-4 text-sm font-medium text-[#F7F5F0]/90"
        >
          {NAV_ITEMS.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-4">
              {idx > 0 && (
                <span aria-hidden="true" className="text-[#C89D3C]/65 text-xs select-none">
                  •
                </span>
              )}
              <button
                type="button"
                onClick={() => handleNav(item.id)}
                className="py-1 border-b border-transparent hover:border-[#E3BF68] hover:text-[#E3BF68] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E3BF68]"
              >
                {item.label}
              </button>
            </div>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (Metallic Gold button matching mockup) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('kalkulator')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-bold text-[#042117] gold-btn-3d rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3BF68]"
          >
            Tempah Sekarang
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#E3BF68] hover:text-white transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi mudah alih"
          className="md:hidden bg-[#042117] border-t border-[#C89D3C]/20 px-5 py-4 space-y-1"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className="block w-full text-left py-2.5 px-2 text-sm font-medium text-[#F7F5F0]/90 hover:text-[#E3BF68] border-b border-[#C89D3C]/10 last:border-b-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3 space-y-2.5">
            <button
              type="button"
              onClick={() => handleNav('kalkulator')}
              className="w-full py-3 text-sm font-semibold text-white bg-[#8F1D21] rounded-md hover:bg-[#A62429] transition-colors cursor-pointer"
            >
              Tempah Sekarang
            </button>
            <PWAInstallButton
              variant="drawer"
              onActionComplete={() => setMobileOpen(false)}
            />
          </div>
        </nav>
      )}
    </header>
  );
}
