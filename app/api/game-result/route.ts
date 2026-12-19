import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { recordGameResult } from '@/lib/server/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const profile = await recordGameResult(userId, {
    score: Number(body?.score) || 0,
    correctCount: Number(body?.correctCount) || 0,
    totalQuestions: Number(body?.totalQuestions) || 1,
    won: Boolean(body?.won),
    isDaily: Boolean(body?.isDaily),
  });
  return NextResponse.json({ profile });
}
