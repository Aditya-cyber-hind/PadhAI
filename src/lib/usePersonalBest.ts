// src/lib/usePersonalBest.ts
'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Store and read a personal-best score per (game, notebook).
 * Returns [best, submit] — submit(newScore) updates if higher and
 * returns true if it was a new best.
 */
export function usePersonalBest(
  gameId: string,
  notebookId: string
): [number, (score: number) => boolean] {
  const key = `padhai:best:${gameId}:${notebookId}`;
  const [best, setBest] = useState<number>(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const n = parseInt(raw, 10);
        if (!isNaN(n)) setBest(n);
      }
    } catch {}
  }, [key]);

  const submit = useCallback(
    (score: number) => {
      if (typeof window === 'undefined') return false;
      try {
        const prev = parseInt(localStorage.getItem(key) || '0', 10) || 0;
        if (score > prev) {
          localStorage.setItem(key, String(score));
          setBest(score);
          return true;
        }
      } catch {}
      return false;
    },
    [key]
  );

  return [best, submit];
}