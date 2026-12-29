'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface StreakAtRiskBannerProps {
  currentStreak: number;
  checkedInToday: boolean;
  freezeBalance: number;
  onDismiss?: () => void;
}

export default function StreakAtRiskBanner({
  currentStreak,
  checkedInToday,
  freezeBalance,
  onDismiss,
}: StreakAtRiskBannerProps) {
  const [isEvening, setIsEvening] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const check = () => {
      const hour = new Date().getHours();
      setIsEvening(hour >= 20);
    };
    check();
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, []);

  const shouldShow =
    isEvening && currentStreak > 0 && !checkedInToday && !dismissed;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, y: -8, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: -8, height: 0 }}
          transition={{ duration: 0.25 }}
          className="mb-4 relative overflow-hidden rounded-2xl border border-amber-200/70 bg-gradient-to-r from-amber-50 via-orange-50 to-red-50"
        >
          {/* Left accent bar */}
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-orange-500 to-red-500" />

          {/* Glow */}
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-orange-200/40 blur-3xl pointer-events-none" />

          <div className="relative pl-5 pr-3 py-3.5 flex items-center gap-3">
            {/* Flame with pulse ring */}
            <div className="relative flex-shrink-0">
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                className="text-2xl leading-none"
              >
                🔥
              </motion.div>
              <span className="absolute -inset-1 rounded-full border-2 border-orange-400/40 animate-ping" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="font-display font-bold text-stone-900 text-sm sm:text-base truncate">
                  {currentStreak}-day streak at risk
                </p>
                {freezeBalance > 0 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-white/80 border border-amber-200 text-amber-800 flex-shrink-0">
                    🧊 {freezeBalance}
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-600 leading-snug">
                {freezeBalance > 0
                  ? 'A freeze would save it — but studying today keeps your streak intact for free.'
                  : 'Study something today to keep it alive.'}
              </p>
            </div>

            <button
              onClick={() => {
                setDismissed(true);
                onDismiss?.();
              }}
              className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-stone-400 hover:text-stone-700 hover:bg-white/60 transition"
              aria-label="Dismiss"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}