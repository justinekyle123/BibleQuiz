import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { fetchTodayDailyAttempt } from '@/lib/server/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const attempt = await fetchTodayDailyAttempt(userId);
  return NextResponse.json({ attempt });
}
