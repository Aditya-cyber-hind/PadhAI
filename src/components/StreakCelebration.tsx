'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { celebrateBig } from '@/lib/confetti';

interface StreakCelebrationProps {
  open: boolean;
  streak: number;
  milestone?: number | null;
  onClose: () => void;
}

const MILESTONE_LABELS: Record<number, string> = {
  3: 'Warming up',
  7: 'One week strong',
  14: 'Two weeks in',
  30: 'A whole month',
  60: 'Two months deep',
  100: 'A hundred days',
};

export default function StreakCelebration({
  open,
  streak,
  milestone,
  onClose,
}: StreakCelebrationProps) {
  const [burstFired, setBurstFired] = useState(false);

  useEffect(() => {
    if (!open) {
      setBurstFired(false);
      return;
    }

    if (!burstFired) {
      const t = setTimeout(() => {
        celebrateBig();
        setBurstFired(true);
      }, 300);
      return () => clearTimeout(t);
    }
  }, [open, burstFired]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(t);
  }, [open, onClose]);

  const isMilestone = Boolean(milestone && milestone > 0);
  const milestoneLabel = milestone ? MILESTONE_LABELS[milestone] : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm cursor-pointer"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.7, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative max-w-sm w-full rounded-3xl overflow-hidden shadow-2xl ${
              isMilestone
                ? 'bg-gradient-to-br from-amber-400 via-orange-500 to-red-500'
                : 'bg-gradient-to-br from-orange-500 via-red-500 to-rose-600'
            }`}
          >
            <div className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-yellow-300/30 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-orange-300/30 blur-3xl pointer-events-none" />

            {isMilestone && (
              <motion.div
                className="absolute inset-0 rounded-3xl pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0, 1, 0] }}
                transition={{ duration: 1.6, times: [0, 0.2, 0.4, 0.6, 1] }}
                style={{
                  boxShadow: 'inset 0 0 0 4px rgba(255,255,255,0.8)',
                }}
              />
            )}

            <div className="relative p-8 text-center text-white">
              <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{
                  scale: [0, 1.3, 1, 1.15, 1],
                  rotate: [-20, 10, -5, 5, 0],
                }}
                transition={{
                  duration: 1.2,
                  times: [0, 0.4, 0.6, 0.8, 1],
                  ease: 'easeOut',
                }}
                className="text-8xl mb-2 inline-block drop-shadow-[0_0_25px_rgba(255,255,255,0.5)]"
              >
                🔥
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.4 }}
                className="text-xs uppercase tracking-[0.3em] text-white/70 font-semibold mb-1"
              >
                Day
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  delay: 0.5,
                  type: 'spring',
                  stiffness: 300,
                  damping: 15,
                }}
                className="font-display text-7xl font-black leading-none mb-2"
              >
                {streak}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.4 }}
                className="text-base font-medium text-white/90 mb-1"
              >
                {isMilestone && milestoneLabel
                  ? milestoneLabel
                  : streak === 1
                  ? "You're on a roll!"
                  : streak === 2
                  ? 'Two days in — keep it up!'
                  : `${streak} days in a row!`}
              </motion.p>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9, duration: 0.4 }}
                className="text-xs text-white/70"
              >
                {isMilestone
                  ? `You've studied ${streak} days straight. That's a milestone.`
                  : 'Come back tomorrow to keep the flame alive.'}
              </motion.p>

              {isMilestone && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    delay: 0.9,
                    type: 'spring',
                    stiffness: 300,
                    damping: 18,
                  }}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30"
                >
                  <span className="text-base">🏆</span>
                  <span className="text-xs font-bold uppercase tracking-wide">
                    Milestone · {milestone} days
                  </span>
                </motion.div>
              )}

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 0.4 }}
                className="text-[10px] uppercase tracking-widest text-white/50 mt-6"
              >
                Tap anywhere to continue
              </motion.p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}