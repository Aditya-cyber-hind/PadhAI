// src/components/StreakBadge.tsx
'use client';

import { motion } from 'motion/react';

interface StreakBadgeProps {
  current: number;
  best: number;
  checkedInToday: boolean;
  onClick?: () => void;
}

export default function StreakBadge({
  current,
  best,
  checkedInToday,
  onClick,
}: StreakBadgeProps) {
  const isHot = current >= 7;
  const isWarm = current >= 3;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${
        current === 0
          ? 'bg-stone-50 border-stone-200 text-stone-500'
          : isHot
          ? 'bg-gradient-to-r from-orange-500 to-red-500 border-transparent text-white shadow-md'
          : isWarm
          ? 'bg-gradient-to-r from-amber-400 to-orange-400 border-transparent text-white shadow-sm'
          : 'bg-amber-50 border-amber-300 text-amber-800'
      }`}
      title={`Current streak: ${current} · Best: ${best}`}
    >
      <motion.span
        animate={
          current > 0
            ? { scale: [1, 1.15, 1], rotate: [0, -8, 8, 0] }
            : {}
        }
        transition={{
          duration: 1.6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="text-base leading-none"
      >
        {current === 0 ? '🔥' : current >= 7 ? '🔥' : '🔥'}
      </motion.span>
      <span className="font-display font-bold text-sm tabular-nums">
        {current}
      </span>
      {current > 0 && !checkedInToday && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            isHot ? 'bg-white/80' : 'bg-amber-600'
          } animate-pulse`}
        />
      )}
      {best > 0 && (
        <span
          className={`text-[10px] font-medium ml-0.5 ${
            isHot ? 'text-white/70' : 'text-stone-400'
          }`}
        >
          · best {best}
        </span>
      )}
    </motion.button>
  );
}