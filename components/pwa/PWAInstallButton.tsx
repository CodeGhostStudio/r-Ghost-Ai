'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '@/hooks/use-pwa-install';
import { IOS_SHEET_SPRING, triggerHaptic } from '@/lib/haptics';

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
        onClick={() => {
          triggerHaptic('medium');
          install();
        }}
        className={
          compact
            ? 'ios-press flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1C1C1E] px-3 text-[13px] font-medium text-[#0A84FF] transition hover:bg-[#2C2C2E]'
            : 'ios-press flex min-h-[48px] w-full items-center justify-between rounded-[16px] bg-[#1C1C1E] px-4 py-3 text-[15px] font-medium text-white transition hover:bg-[#2C2C2E]'
        }
      >
        <span className="flex items-center gap-2.5">
          <Download className="h-4 w-4 text-[#0A84FF]" strokeWidth={2} />
          <span>{compact ? 'Install' : 'Install as App'}</span>
        </span>
        {!compact && <span className="text-[13px] text-[rgba(235,235,245,0.5)]">Full Screen</span>}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            setShowIOSGuide(true);
          }}
          className={
            compact
              ? 'ios-press flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1C1C1E] px-3 text-[13px] font-medium text-[#0A84FF] transition hover:bg-[#2C2C2E]'
              : 'ios-press flex min-h-[48px] w-full items-center justify-between rounded-[16px] bg-[#1C1C1E] px-4 py-3 text-[15px] font-medium text-white transition hover:bg-[#2C2C2E]'
          }
        >
          <span className="flex items-center gap-2.5">
            <Share className="h-4 w-4 text-[#0A84FF]" strokeWidth={2} />
            <span>{compact ? 'Add App' : 'Add to Home Screen'}</span>
          </span>
          {!compact && <span className="text-[13px] text-[rgba(235,235,245,0.5)]">iOS App</span>}
        </button>

        <AnimatePresence>
          {showIOSGuide && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowIOSGuide(false);
              }}
              className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
            >
              <motion.div
                initial={{ y: 40, opacity: 0, scale: 0.96 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 32, opacity: 0, scale: 0.96 }}
                transition={IOS_SHEET_SPRING}
                className="w-full max-w-sm rounded-[26px] bg-[#1C1C1E] p-6 apple-bevel"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[17px] font-semibold tracking-[-0.022em] text-white">
                    Install on iPhone or iPad
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setShowIOSGuide(false);
                    }}
                    className="ios-press flex h-8 w-8 items-center justify-center rounded-full bg-[#2C2C2E] text-[rgba(235,235,245,0.75)] hover:text-white"
                    aria-label="Close"
                  >
                    <X className="h-4 w-4" strokeWidth={2.2} />
                  </button>
                </div>
                <ol className="mt-4 space-y-3 text-[15px] leading-[1.45] text-[rgba(235,235,245,0.82)]">
                  <li>1. Tap the Share button in Safari.</li>
                  <li>2. Scroll down and tap Add to Home Screen.</li>
                  <li>3. Tap Add to launch full-screen with no browser bars.</li>
                </ol>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setShowIOSGuide(false);
                  }}
                  className="ios-press mt-5 min-h-[48px] w-full rounded-[14px] bg-[#0A84FF] py-2.5 text-[15px] font-semibold text-white"
                >
                  Done
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  return null;
};
