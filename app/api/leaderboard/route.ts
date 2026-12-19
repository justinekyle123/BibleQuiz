import { NextResponse } from 'next/server';
import { fetchGlobalLeaderboard } from '@/lib/server/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const entries = await fetchGlobalLeaderboard();
  return NextResponse.json({ entries });
}
