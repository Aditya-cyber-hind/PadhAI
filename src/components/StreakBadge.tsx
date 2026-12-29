'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface StreakBadgeProps {
  current: number;
  best: number;
  checkedInToday: boolean;
  freezeBalance?: number;
  lastCheckIn?: string | null;
}

const MILESTONES = [3, 7, 14, 30, 60, 100];

function getNextMilestone(current: number): number | null {
  for (const m of MILESTONES) {
    if (current < m) return m;
  }
  return null;
}

/** Build the last 7 days (oldest → today) as ISO date strings */
function last7Days(): string[] {
  const out: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`
    );
  }
  return out;
}

function daysBetween(a: string, b: string): number {
  const da = new Date(a + 'T00:00:00');
  const db = new Date(b + 'T00:00:00');
  return Math.round((db.getTime() - da.getTime()) / 86400000);
}

export default function StreakBadge({
  current,
  best,
  checkedInToday,
  freezeBalance = 0,
  lastCheckIn = null,
}: StreakBadgeProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const isHot = current >= 7;
  const isWarm = current >= 3;
  const nextMilestone = getNextMilestone(current);
  const daysToNext = nextMilestone ? nextMilestone - current : null;

  // Build the 7-day strip
  const days = last7Days();
  const today = days[days.length - 1];
  const activeDays = new Set<string>();
  if (lastCheckIn) {
    // Mark last_check_in as active. For consecutive days before it, we
    // can't reconstruct from just one date — so we mark the last_check_in
    // and today (if checked in today).
    activeDays.add(lastCheckIn);
  }
  if (checkedInToday) activeDays.add(today);

  return (
    <div className="relative" ref={ref}>
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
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
            current > 0 ? { scale: [1, 1.15, 1], rotate: [0, -8, 8, 0] } : {}
          }
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="text-base leading-none"
        >
          🔥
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
            className={`text-[10px] font-medium ml-0.5 hidden sm:inline ${
              isHot ? 'text-white/70' : 'text-stone-400'
            }`}
          >
            · best {best}
          </span>
        )}
        <svg
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-transform duration-200 ml-0.5 ${
            open ? 'rotate-180' : ''
          } opacity-60`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-stone-200 shadow-xl overflow-hidden z-50"
          >
            {/* Header */}
            <div
              className={`relative p-4 pb-5 ${
                isHot
                  ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white'
                  : isWarm
                  ? 'bg-gradient-to-br from-amber-400 to-orange-400 text-white'
                  : 'bg-gradient-to-br from-amber-50 to-amber-100 text-stone-900'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase tracking-wider font-bold opacity-80">
                  Current streak
                </span>
                {freezeBalance > 0 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/20">
                    🧊 {freezeBalance}
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl font-black leading-none">
                  {current}
                </span>
                <span className="text-sm font-medium opacity-80">
                  day{current === 1 ? '' : 's'}
                </span>
              </div>
              {nextMilestone && daysToNext !== null && (
                <p className="text-[11px] mt-1.5 opacity-80">
                  {daysToNext} more day{daysToNext === 1 ? '' : 's'} to{' '}
                  {nextMilestone}-day milestone
                </p>
              )}
              {!nextMilestone && current > 0 && (
                <p className="text-[11px] mt-1.5 opacity-80">
                  🏆 You've hit every milestone!
                </p>
              )}
            </div>

            {/* 7-day strip */}
            <div className="px-4 py-3 border-b border-stone-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-400">
                  Last 7 days
                </span>
              </div>
              <div className="flex items-center justify-between gap-1">
                {days.map((day, i) => {
                  const isActive = activeDays.has(day);
                  const isToday = day === today;
                  const label = new Date(day + 'T00:00:00').toLocaleDateString(
                    undefined,
                    { weekday: 'short' }
                  );
                  return (
                    <div key={day} className="flex flex-col items-center gap-1">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                          isActive
                            ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-sm'
                            : isToday
                            ? 'bg-stone-100 text-stone-400 border-2 border-dashed border-stone-300'
                            : 'bg-stone-100 text-stone-300'
                        }`}
                      >
                        {isActive ? '🔥' : isToday ? '·' : ''}
                      </div>
                      <span
                        className={`text-[9px] font-medium ${
                          isToday ? 'text-stone-700' : 'text-stone-400'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 divide-x divide-stone-100">
              <div className="p-3 text-center">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-stone-400 mb-0.5">
                  Best streak
                </p>
                <p className="font-display text-lg font-bold text-stone-900">
                  🏆 {best}
                </p>
              </div>
              <div className="p-3 text-center">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-stone-400 mb-0.5">
                  Freezes
                </p>
                <p className="font-display text-lg font-bold text-stone-900">
                  🧊 {freezeBalance}
                </p>
              </div>
            </div>

            {/* Footer hint */}
            <div className="px-4 py-2.5 bg-stone-50 border-t border-stone-100">
              <p className="text-[10px] text-stone-500 text-center">
                {checkedInToday
                  ? "You've studied today — keep the flame alive 🔥"
                  : 'Open a notebook to check in for today'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}