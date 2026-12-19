import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createMultiplayerRoom, fetchOpenRooms } from '@/lib/server/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const rooms = await fetchOpenRooms();
  return NextResponse.json({ rooms });
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const room = await createMultiplayerRoom({
    userId,
    displayName: String(body?.displayName ?? 'Host'),
    avatarConfig: body?.avatarConfig,
    topic: String(body?.topic ?? 'All Topics'),
    difficulty: body?.difficulty,
    questionIds: Array.isArray(body?.questionIds) ? body.questionIds.map(String) : [],
    timePerQuestion: Number(body?.timePerQuestion) || 20,
    isOpen: Boolean(body?.isOpen),
  });
  return NextResponse.json({ room });
}
