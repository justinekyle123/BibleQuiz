import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { submitRoomAnswer } from '@/lib/server/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const { code } = await params;
  const body = await req.json().catch(() => ({}));
  await submitRoomAnswer({
    roomCode: code.toUpperCase().slice(0, 6),
    userId,
    roundIndex: Number(body?.roundIndex) || 0,
    selectedIndex: Number(body?.selectedIndex) || 0,
    isCorrect: Boolean(body?.isCorrect),
    earnedPoints: Number(body?.earnedPoints) || 0,
  });
  return NextResponse.json({ ok: true });
}
