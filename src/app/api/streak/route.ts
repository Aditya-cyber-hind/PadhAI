// src/app/api/streak/route.ts
import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth/server';
import { getStreak, checkIn } from '@/lib/streak/db';

export const maxDuration = 15;

export async function GET() {
  try {
    const { data: session } = await auth.getSession();
    const userId = session?.user?.id;
    if (!userId) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const streak = await getStreak(userId);
    return Response.json({ streak });
  } catch (err) {
    console.error('[streak GET]', err);
    return Response.json({ error: 'Failed to load streak' }, { status: 500 });
  }
}

export async function POST(_req: NextRequest) {
  try {
    const { data: session } = await auth.getSession();
    const userId = session?.user?.id;
    if (!userId) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const streak = await checkIn(userId);
    return Response.json({ streak });
  } catch (err) {
    console.error('[streak POST]', err);
    return Response.json({ error: 'Failed to check in' }, { status: 500 });
  }
}