'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { IOS_SPRING } from '@/lib/haptics';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: -16, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.94 }}
          transition={IOS_SPRING}
          className="ios-vibrancy fixed top-16 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium text-[#FF9F0A] apple-bevel"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          <span className="whitespace-nowrap">Offline · Using saved data</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
