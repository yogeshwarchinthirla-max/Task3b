import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'primary' | 'subtle' }> = ({
  variant = 'primary',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4638] ${
          variant === 'primary'
            ? 'bg-[#1E4638] text-white hover:bg-[#16362B]'
            : 'border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
        }`}
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Install Mobile App</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4638]"
      >
        <Smartphone className="h-3.5 w-3.5 text-[#1E4638]" aria-hidden="true" />
        <span>{isIOS ? 'Install on iPhone' : 'Install on Android'}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h3 id="install-guide-title" className="font-display text-lg font-semibold text-zinc-900">
                {isIOS ? 'Install on iPhone / iPad' : 'Install on Android'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close dialog"
                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-600">
                <li>1. Open the shareable link in Safari on iOS.</li>
                <li>2. Tap the Share icon in the Safari toolbar.</li>
                <li>3. Scroll down and tap Add to Home Screen.</li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-600">
                <li>1. Open the shareable mobile link in Chrome on Android.</li>
                <li>2. Tap the browser menu (three dots) in the top right.</li>
                <li>3. Tap Install app or Add to Home screen for a full-screen launcher icon.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#1E4638] px-4 py-2 text-sm font-semibold text-white hover:bg-[#16362B]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 shadow-md"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Offline Mode — Cached prototype active</span>
    </div>
  );
};
