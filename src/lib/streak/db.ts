// src/lib/streak/db.ts
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export interface StreakRow {
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_check_in: string | null;
  freeze_balance: number;
  freeze_reset_at: string | null;
}

export interface StreakInfo {
  current_streak: number;
  longest_streak: number;
  last_check_in: string | null;
  freeze_balance: number;
  checked_in_today: boolean;
  /** If false, a freeze will be consumed on next check-in if a day was missed */
  freeze_will_apply: boolean;
  /** Milestone reached today (3/7/14/30/60/100), or null */
  milestone: number | null;
}

function todayLocal(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function yesterdayLocal(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function daysBetween(a: string, b: string): number {
  const da = new Date(a + 'T00:00:00');
  const db = new Date(b + 'T00:00:00');
  return Math.round((db.getTime() - da.getTime()) / 86400000);
}

const MILESTONES = [3, 7, 14, 30, 60, 100];

function milestoneFor(streak: number): number | null {
  for (const m of MILESTONES) {
    if (streak === m) return m;
  }
  return null;
}

export async function getOrCreateStreak(userId: string): Promise<StreakRow> {
  const rows = await sql`
    INSERT INTO user_streaks (user_id)
    VALUES (${userId})
    ON CONFLICT (user_id) DO NOTHING
    RETURNING user_id, current_streak, longest_streak,
              last_check_in::text AS last_check_in,
              freeze_balance, freeze_reset_at::text AS freeze_reset_at
  `;
  if (rows.length > 0) return rows[0] as StreakRow;

  const existing = await sql`
    SELECT user_id, current_streak, longest_streak,
           last_check_in::text AS last_check_in,
           freeze_balance, freeze_reset_at::text AS freeze_reset_at
    FROM user_streaks
    WHERE user_id = ${userId}
  `;
  return existing[0] as StreakRow;
}

export async function getStreak(userId: string): Promise<StreakInfo> {
  const row = await getOrCreateStreak(userId);
  const today = todayLocal();

  // Weekly freeze refill
  let freezeBalance = row.freeze_balance;
  const lastReset = row.freeze_reset_at;
  if (!lastReset) {
    await sql`
      UPDATE user_streaks
      SET freeze_balance = 1, freeze_reset_at = ${today}, updated_at = NOW()
      WHERE user_id = ${userId}
    `;
    freezeBalance = 1;
  } else if (daysBetween(lastReset, today) >= 7) {
    await sql`
      UPDATE user_streaks
      SET freeze_balance = 1, freeze_reset_at = ${today}, updated_at = NOW()
      WHERE user_id = ${userId}
    `;
    freezeBalance = 1;
  }

  const checkedInToday = row.last_check_in === today;
  const lastWasYesterday = row.last_check_in === yesterdayLocal();
  const missedDays =
    row.last_check_in && !checkedInToday && !lastWasYesterday
      ? daysBetween(row.last_check_in, today) - 1
      : 0;
  const freezeWillApply = missedDays > 0 && freezeBalance > 0;

  return {
    current_streak: row.current_streak,
    longest_streak: row.longest_streak,
    last_check_in: row.last_check_in,
    freeze_balance: freezeBalance,
    checked_in_today: checkedInToday,
    freeze_will_apply: freezeWillApply,
    milestone: null,
  };
}

export async function checkIn(userId: string): Promise<StreakInfo> {
  const row = await getOrCreateStreak(userId);
  const today = todayLocal();

  // Already checked in today
  if (row.last_check_in === today) {
    return { ...(await getStreak(userId)), milestone: null };
  }

  let newStreak: number;
  let newFreezeBalance = row.freeze_balance;
  let freezeUsed = false;

  const last = row.last_check_in;
  const lastWasYesterday = last === yesterdayLocal();

  if (!last) {
    // First ever check-in
    newStreak = 1;
  } else if (lastWasYesterday) {
    newStreak = row.current_streak + 1;
  } else {
    // Missed at least one day
    const missed = daysBetween(last, today) - 1;
    if (missed > 0 && newFreezeBalance > 0) {
      // Freeze saves the streak
      newFreezeBalance -= 1;
      freezeUsed = true;
      newStreak = row.current_streak + 1;
    } else {
      // Streak reset
      newStreak = 1;
    }
  }

  const newLongest = Math.max(row.longest_streak, newStreak);
  const milestone = milestoneFor(newStreak);

  // Weekly refill check
  const lastReset = row.freeze_reset_at;
  if (!lastReset || daysBetween(lastReset, today) >= 7) {
    newFreezeBalance = 1;
  }

  await sql`
    UPDATE user_streaks
    SET current_streak = ${newStreak},
        longest_streak = ${newLongest},
        last_check_in = ${today},
        freeze_balance = ${newFreezeBalance},
        freeze_reset_at = ${
          lastReset && daysBetween(lastReset, today) < 7 ? lastReset : today
        },
        updated_at = NOW()
    WHERE user_id = ${userId}
  `;

  console.log(
    `[streak] check-in user=${userId} streak=${newStreak} milestone=${
      milestone ?? 'none'
    } freeze_used=${freezeUsed}`
  );

  return {
    current_streak: newStreak,
    longest_streak: newLongest,
    last_check_in: today,
    freeze_balance: newFreezeBalance,
    checked_in_today: true,
    freeze_will_apply: false,
    milestone,
  };
}