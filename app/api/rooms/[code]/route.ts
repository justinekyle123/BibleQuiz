import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { deleteFinishedRoom, getRoomWithPlayers, hostUpdateRoomState } from '@/lib/server/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const { code } = await params;
  const { room, players } = await getRoomWithPlayers(code.toUpperCase().slice(0, 6));
  return NextResponse.json({ room, players });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const { code } = await params;
  const body = await req.json().catch(() => ({}));
  await hostUpdateRoomState(code.toUpperCase().slice(0, 6), userId, {
    status: body?.status,
    currentIndex: body?.currentIndex,
    roundStartedAtMs: body?.roundStartedAtMs,
    isOpen: body?.isOpen,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const { code } = await params;
  await deleteFinishedRoom(code.toUpperCase().slice(0, 6), userId);
  return NextResponse.json({ ok: true });
}
