// src/lib/streak/useStreak.ts
'use client';

import { useCallback, useEffect, useState } from 'react';

export interface StreakInfo {
  current_streak: number;
  longest_streak: number;
  last_check_in: string | null;
  freeze_balance: number;
  checked_in_today: boolean;
  freeze_will_apply: boolean;
  milestone: number | null;
}

interface UseStreakResult {
  streak: StreakInfo | null;
  loading: boolean;
  checkIn: () => Promise<StreakInfo | null>;
  refresh: () => Promise<void>;
  justHitMilestone: number | null;
  clearMilestone: () => void;
}

export function useStreak(): UseStreakResult {
  const [streak, setStreak] = useState<StreakInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [justHitMilestone, setJustHitMilestone] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/streak');
      if (!res.ok) return;
      const data = await res.json();
      if (data.streak) setStreak(data.streak);
    } catch (err) {
      console.error('[useStreak] refresh failed:', err);
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await refresh();
      setLoading(false);
    })();
  }, [refresh]);

  const checkIn = useCallback(async (): Promise<StreakInfo | null> => {
    try {
      const res = await fetch('/api/streak', { method: 'POST' });
      if (!res.ok) return null;
      const data = await res.json();
      if (data.streak) {
        setStreak(data.streak);
        if (data.streak.milestone) {
          setJustHitMilestone(data.streak.milestone);
        }
        return data.streak;
      }
      return null;
    } catch (err) {
      console.error('[useStreak] checkIn failed:', err);
      return null;
    }
  }, []);

  const clearMilestone = useCallback(() => setJustHitMilestone(null), []);

  return {
    streak,
    loading,
    checkIn,
    refresh,
    justHitMilestone,
    clearMilestone,
  };
}