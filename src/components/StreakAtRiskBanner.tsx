// src/components/StreakAtRiskBanner.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface StreakAtRiskBannerProps {
  currentStreak: number;
  checkedInToday: boolean;
  freezeBalance: number;
  onDismiss?: () => void;
}

/**
 * Shows in the evening (after 8 PM local time) if the user has a streak
 * but hasn't studied today. Dismissable per-session.
 */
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
    isEvening &&
    currentStreak > 0 &&
    !checkedInToday &&
    !dismissed;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="mb-4 p-3 sm:p-4 rounded-xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 relative overflow-hidden"
        >
          <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-amber-200/40 blur-2xl pointer-events-none" />
          <div className="relative flex items-start gap-3">
            <div className="text-2xl flex-shrink-0">🔥</div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-stone-900 text-sm sm:text-base">
                Your {currentStreak}-day streak is at risk
              </p>
              <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                {freezeBalance > 0
                  ? `You have ${freezeBalance} freeze${
                      freezeBalance === 1 ? '' : 's'
                    } — but studying today keeps it going without spending one.`
                  : 'Study something today to keep it alive.'}
              </p>
            </div>
            <button
              onClick={() => {
                setDismissed(true);
                onDismiss?.();
              }}
              className="text-stone-400 hover:text-stone-700 p-1 flex-shrink-0 transition"
              aria-label="Dismiss"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}