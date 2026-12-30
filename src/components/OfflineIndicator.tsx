import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[76px] left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-[#8F1D21] border border-[#E3BF68]/50 px-4 py-1.5 text-xs font-semibold text-[#F7F5F0] shadow-lg whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#E3BF68]" />
      Mod Luar Talian — Paparan data tersimpan
    </div>
  );
}
