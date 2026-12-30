import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { LOGO_DALCA_CIDI } from '../lib/constants';
import { FoodImage } from './FoodImage';

interface PWAInstallButtonProps {
  variant?: 'drawer' | 'footer' | 'banner';
  onActionComplete?: () => void;
}

const DISMISS_KEY = 'dalca_pwa_banner_dismissed';

function isBannerDismissed(): boolean {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

export function PWAInstallButton({
  variant = 'footer',
  onActionComplete,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [dismissed, setDismissed] = useState(() => isBannerDismissed());

  // Already running as an installed app — hide all install prompts
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      onActionComplete?.();
      return;
    }
    setShowGuide(true);
  };

  const handleDismissBanner = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage error
    }
  };

  const guideModal =
    showGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-guide-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-[#042117] border border-[#C89D3C]/50 p-6 text-[#F7F5F0] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <FoodImage
                    src={LOGO_DALCA_CIDI}
                    alt="Ikon aplikasi Dalca CIDI"
                    className="w-12 h-12 rounded-xl object-cover border border-[#E3BF68]/60 shrink-0"
                  />
                  <div>
                    <h3
                      id="pwa-guide-title"
                      className="font-display text-lg font-bold text-[#E3BF68] leading-tight"
                    >
                      Pasang Dalca CIDI
                    </h3>
                    <p className="text-xs text-[#F7F5F0]/75 mt-0.5">
                      Akses pantas terus dari skrin utama telefon
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Tutup panduan"
                  onClick={() => setShowGuide(false)}
                  className="p-1 text-[#F7F5F0]/70 hover:text-[#E3BF68] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm text-[#F7F5F0]/90">
                {isIOS ? (
                  <ol className="space-y-3">
                    <li className="flex items-start gap-3">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#C89D3C]/20 border border-[#C89D3C]/50 text-xs font-bold text-[#E3BF68] shrink-0">
                        1
                      </span>
                      <span>
                        Buka laman ini di pelayar <strong>Safari</strong>, kemudian tekan butang{' '}
                        <strong className="inline-flex items-center gap-1 text-[#E3BF68]">
                          Share <Share className="w-3.5 h-3.5" />
                        </strong>{' '}
                        di bahagian bawah skrin.
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#C89D3C]/20 border border-[#C89D3C]/50 text-xs font-bold text-[#E3BF68] shrink-0">
                        2
                      </span>
                      <span>
                        Tatal ke bawah dan pilih{' '}
                        <strong className="inline-flex items-center gap-1 text-[#E3BF68]">
                          Add to Home Screen <PlusSquare className="w-3.5 h-3.5" />
                        </strong>
                        .
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#C89D3C]/20 border border-[#C89D3C]/50 text-xs font-bold text-[#E3BF68] shrink-0">
                        3
                      </span>
                      <span>
                        Tekan <strong>Add</strong> di penjuru kanan atas. Ikon{' '}
                        <strong>Dalca CIDI</strong> akan muncul di telefon anda.
                      </span>
                    </li>
                  </ol>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-xl bg-[#072E20] border border-[#C89D3C]/25 p-3.5">
                      <p className="text-xs font-semibold text-[#E3BF68] mb-2">
                        Pengguna Android (Chrome)
                      </p>
                      <p className="text-xs text-[#F7F5F0]/85 leading-relaxed">
                        Tekan ikon menu{' '}
                        <strong className="inline-flex items-center gap-0.5 text-[#E3BF68]">
                          <MoreVertical className="w-3.5 h-3.5" /> 3 titik
                        </strong>{' '}
                        di penjuru atas pelayar, kemudian pilih{' '}
                        <strong>&ldquo;Install app&rdquo;</strong> atau{' '}
                        <strong>&ldquo;Add to Home screen&rdquo;</strong>.
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#072E20] border border-[#C89D3C]/25 p-3.5">
                      <p className="text-xs font-semibold text-[#E3BF68] mb-2">
                        Pengguna iPhone / iPad (Safari)
                      </p>
                      <p className="text-xs text-[#F7F5F0]/85 leading-relaxed">
                        Tekan ikon{' '}
                        <strong className="inline-flex items-center gap-1 text-[#E3BF68]">
                          Share <Share className="w-3.5 h-3.5" />
                        </strong>{' '}
                        kemudian pilih <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full py-2.5 text-sm font-bold text-[#042117] gold-btn-3d rounded-lg cursor-pointer"
              >
                Faham
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  // Floating bottom prompt bar — only on mobile when native install or iOS Safari is available
  if (variant === 'banner') {
    if (dismissed || (!isInstallable && !isIOS)) {
      return null;
    }

    return (
      <>
        <div className="fixed bottom-3 left-3 right-3 z-40 md:hidden flex items-center justify-between gap-2.5 rounded-xl bg-[#042117]/95 backdrop-blur-md border border-[#C89D3C]/60 px-3.5 py-2.5 shadow-2xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <FoodImage
              src={LOGO_DALCA_CIDI}
              alt="Logo Dalca CIDI"
              className="w-9 h-9 rounded-lg object-cover border border-[#E3BF68]/60 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#E3BF68] truncate">
                Pasang App Dalca CIDI
              </p>
              <p className="text-[10px] text-[#F7F5F0]/75 truncate">
                Tempah lebih pantas dari telefon
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold text-[#042117] gold-btn-3d cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Pasang
            </button>
            <button
              type="button"
              aria-label="Tutup"
              onClick={handleDismissBanner}
              className="p-1 text-[#F7F5F0]/60 hover:text-[#F7F5F0] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        {guideModal}
      </>
    );
  }

  if (variant === 'drawer') {
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-semibold text-[#E3BF68] border border-[#C89D3C]/50 rounded-md hover:bg-[#C89D3C]/10 transition-colors cursor-pointer"
        >
          <Smartphone className="w-4 h-4" />
          Pasang App ke Telefon
        </button>
        {guideModal}
      </>
    );
  }

  // Footer variant
  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="mt-3 inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold text-[#042117] gold-btn-3d transition-all cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        Pasang App ke Telefon
      </button>
      {guideModal}
    </>
  );
}
