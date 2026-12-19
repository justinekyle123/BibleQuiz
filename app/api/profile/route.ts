import { NextRequest, NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { ensureProfile, getProfile, saveUserAvatarAndName } from '@/lib/server/store';
import { sanitizeAvatarConfig } from '@/lib/avatarConfig';
import type { AvatarConfig } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const profile = await getProfile(userId);
  return NextResponse.json({ profile });
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const clerkUser = await currentUser();
  const body = await req.json().catch(() => ({}));
  const localAvatar = body?.avatarConfig
    ? sanitizeAvatarConfig(body.avatarConfig as Partial<AvatarConfig>)
    : undefined;
  const email = clerkUser?.primaryEmailAddress?.emailAddress ?? clerkUser?.emailAddresses?.[0]?.emailAddress ?? null;
  const fullName = [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(' ').trim();
  const displayName = fullName || clerkUser?.username || null;
  const profile = await ensureProfile(
    userId,
    { email, displayName, photoURL: clerkUser?.imageUrl ?? null },
    localAvatar,
  );
  return NextResponse.json({ profile });
}

export async function PATCH(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (typeof body?.displayName !== 'string' || !body?.avatarConfig) {
    return NextResponse.json({ error: 'displayName and avatarConfig are required.' }, { status: 400 });
  }
  const profile = await saveUserAvatarAndName(userId, body.displayName, body.avatarConfig);
  return NextResponse.json({ profile });
}
