import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { joinMultiplayerRoom } from '@/lib/server/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const room = await joinMultiplayerRoom({
    userId,
    roomCode: String(body?.roomCode ?? ''),
    displayName: String(body?.displayName ?? 'Player'),
    avatarConfig: body?.avatarConfig,
  });
  return NextResponse.json({ room });
}
