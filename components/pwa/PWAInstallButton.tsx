'use client';

import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '@/hooks/use-pwa-install';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          compact
            ? 'flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#1c1c1e] px-3 text-xs font-medium text-zinc-200 transition hover:bg-[#252529] active:scale-[0.98]'
            : 'flex min-h-[44px] w-full items-center justify-between rounded-2xl bg-[#1c1c1e] px-4 py-3 text-sm font-medium text-zinc-100 transition hover:bg-[#252529] active:scale-[0.99]'
        }
      >
        <span className="flex items-center gap-2.5">
          <Download className="h-4 w-4 text-zinc-300" strokeWidth={1.75} />
          <span>{compact ? 'Install' : 'Install as App'}</span>
        </span>
        {!compact && <span className="text-xs text-zinc-500">Full Screen</span>}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            compact
              ? 'flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#1c1c1e] px-3 text-xs font-medium text-zinc-200 transition hover:bg-[#252529] active:scale-[0.98]'
              : 'flex min-h-[44px] w-full items-center justify-between rounded-2xl bg-[#1c1c1e] px-4 py-3 text-sm font-medium text-zinc-100 transition hover:bg-[#252529] active:scale-[0.99]'
          }
        >
          <span className="flex items-center gap-2.5">
            <Share className="h-4 w-4 text-zinc-300" strokeWidth={1.75} />
            <span>{compact ? 'Add App' : 'Add to Home Screen'}</span>
          </span>
          {!compact && <span className="text-xs text-zinc-500">iOS PWA</span>}
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center">
            <div className="w-full max-w-sm rounded-3xl border border-white/[0.08] bg-[#16161a] p-6 apple-bevel">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-white">Install on iPhone or iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-zinc-400 hover:text-white"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-zinc-300">
                <li>1. Tap the Share icon in the Safari toolbar.</li>
                <li>2. Scroll down and select Add to Home Screen.</li>
                <li>3. Tap Add to launch in full-screen standalone mode.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[44px] w-full rounded-2xl bg-white py-2.5 text-sm font-medium text-black transition active:scale-[0.98]"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
