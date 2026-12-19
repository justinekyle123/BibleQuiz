'use client';

import { sanitizeAvatarConfig } from './avatarConfig';
import type {
  AppUser,
  AvatarConfig,
  DailyAttemptDoc,
  LeaderboardEntry,
  QuizDifficulty,
  RoomDoc,
  RoomPlayerDoc,
  RoomStatus,
  UserProfile,
} from './types';

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    cache: 'no-store',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(body?.error || `Request failed (${res.status})`);
  }
  return body as T;
}

function cleanAvatar(raw: unknown): AvatarConfig {
  return sanitizeAvatarConfig(raw as Partial<AvatarConfig> | null | undefined);
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function ensureUserProfile(
  user: AppUser,
  localAvatar?: AvatarConfig,
): Promise<UserProfile> {
  void user;
  const res = await api<{ profile: UserProfile }>('/api/profile', {
    method: 'POST',
    body: JSON.stringify({ avatarConfig: localAvatar ? cleanAvatar(localAvatar) : null }),
  });
  return { ...res.profile, avatarConfig: cleanAvatar(res.profile.avatarConfig) };
}

export async function saveUserAvatarAndName(
  userId: string,
  displayName: string,
  avatarConfig: AvatarConfig,
): Promise<void> {
  void userId;
  await api<{ profile: UserProfile }>('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify({ displayName, avatarConfig: cleanAvatar(avatarConfig) }),
  });
}

export async function recordGameResult(params: {
  user: AppUser;
  profile: UserProfile;
  score: number;
  correctCount: number;
  totalQuestions: number;
  won?: boolean;
  isDaily?: boolean;
}): Promise<UserProfile> {
  const { score, correctCount, totalQuestions, won = false, isDaily = false } = params;
  const res = await api<{ profile: UserProfile }>('/api/game-result', {
    method: 'POST',
    body: JSON.stringify({ score, correctCount, totalQuestions, won, isDaily }),
  });
  return { ...res.profile, avatarConfig: cleanAvatar(res.profile.avatarConfig) };
}

export async function claimStreakBonusXp(params: {
  user: AppUser;
  profile: UserProfile;
  xpAmount: number;
}): Promise<UserProfile> {
  const res = await api<{ profile: UserProfile }>('/api/streak-bonus', {
    method: 'POST',
    body: JSON.stringify({ xpAmount: params.xpAmount }),
  });
  return { ...res.profile, avatarConfig: cleanAvatar(res.profile.avatarConfig) };
}

export async function fetchTodayDailyAttempt(userId: string): Promise<DailyAttemptDoc | null> {
  void userId;
  const res = await api<{ attempt: DailyAttemptDoc | null }>('/api/daily-attempt');
  return res.attempt;
}

export async function fetchGlobalLeaderboard(): Promise<LeaderboardEntry[]> {
  const res = await api<{ entries: LeaderboardEntry[] }>('/api/leaderboard');
  return res.entries.map((entry) => ({
    ...entry,
    avatarConfig: cleanAvatar(entry.avatarConfig),
  }));
}

export async function fetchOpenRooms(): Promise<RoomDoc[]> {
  const res = await api<{ rooms: RoomDoc[] }>('/api/rooms');
  return res.rooms;
}

export async function createMultiplayerRoom(params: {
  user: AppUser;
  displayName: string;
  avatarConfig: AvatarConfig;
  topic: string;
  difficulty: QuizDifficulty;
  questionIds: string[];
  timePerQuestion: number;
  isOpen: boolean;
}): Promise<RoomDoc> {
  const res = await api<{ room: RoomDoc }>('/api/rooms', {
    method: 'POST',
    body: JSON.stringify({
      displayName: params.displayName,
      avatarConfig: cleanAvatar(params.avatarConfig),
      topic: params.topic,
      difficulty: params.difficulty,
      questionIds: params.questionIds,
      timePerQuestion: params.timePerQuestion,
      isOpen: params.isOpen,
    }),
  });
  return res.room;
}

export async function joinMultiplayerRoom(params: {
  roomCode: string;
  user: AppUser;
  displayName: string;
  avatarConfig: AvatarConfig;
}): Promise<RoomDoc | null> {
  const res = await api<{ room: RoomDoc | null }>('/api/rooms/join', {
    method: 'POST',
    body: JSON.stringify({
      roomCode: params.roomCode,
      displayName: params.displayName,
      avatarConfig: cleanAvatar(params.avatarConfig),
    }),
  });
  return res.room;
}

export async function leaveMultiplayerRoom(roomCode: string, userId: string, isHost: boolean) {
  void userId;
  await api<{ ok: boolean }>(`/api/rooms/${encodeURIComponent(roomCode)}/leave`, {
    method: 'POST',
    body: JSON.stringify({ isHost }),
  }).catch(() => {
    // Best-effort cleanup on leave
  });
}

// Polling replaces Firestore realtime listeners.
function pollRoom(
  roomCode: string,
  onUpdate: (room: RoomDoc | null, players: RoomPlayerDoc[]) => void,
): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const tick = async () => {
    if (stopped) return;
    try {
      const res = await api<{ room: RoomDoc | null; players: RoomPlayerDoc[] }>(
        `/api/rooms/${encodeURIComponent(roomCode)}`,
      );
      if (stopped) return;
      const players = (res.players ?? []).map((p) => ({
        ...p,
        avatarConfig: cleanAvatar(p.avatarConfig),
      }));
      onUpdate(res.room, players);
    } catch {
      // Ignore temporary poll errors
    }
    if (!stopped) timer = setTimeout(tick, 1000);
  };

  void tick();
  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
  };
}

export function subscribeToRoom(
  roomCode: string,
  onRoom: (room: RoomDoc | null) => void,
): () => void {
  return pollRoom(roomCode, (room) => onRoom(room));
}

export function subscribeToRoomPlayers(
  roomCode: string,
  onPlayers: (players: RoomPlayerDoc[]) => void,
): () => void {
  return pollRoom(roomCode, (_room, players) => onPlayers(players));
}

export async function hostUpdateRoomState(
  roomCode: string,
  patch: {
    status: RoomStatus;
    currentIndex?: number;
    roundStartedAtMs?: number;
    isOpen?: boolean;
  },
): Promise<void> {
  await api<{ ok: boolean }>(`/api/rooms/${encodeURIComponent(roomCode)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function submitRoomAnswer(params: {
  roomCode: string;
  userId: string;
  roundIndex: number;
  selectedIndex: number;
  isCorrect: boolean;
  earnedPoints: number;
  newTotalScore?: number;
  newStreak?: number;
  newCorrectCount?: number;
}): Promise<void> {
  await api<{ ok: boolean }>(`/api/rooms/${encodeURIComponent(params.roomCode)}/answer`, {
    method: 'POST',
    body: JSON.stringify({
      roundIndex: params.roundIndex,
      selectedIndex: params.selectedIndex,
      isCorrect: params.isCorrect,
      earnedPoints: params.earnedPoints,
    }),
  });
}

export async function togglePlayerReady(
  roomCode: string,
  userId: string,
  isReady: boolean,
): Promise<void> {
  void userId;
  await api<{ ok: boolean }>(`/api/rooms/${encodeURIComponent(roomCode)}/ready`, {
    method: 'POST',
    body: JSON.stringify({ isReady }),
  });
}

export async function deleteFinishedRoom(roomCode: string): Promise<void> {
  await api<{ ok: boolean }>(`/api/rooms/${encodeURIComponent(roomCode)}`, {
    method: 'DELETE',
  }).catch(() => {
    // Ignore if already deleted
  });
}

export async function syncLocalAvatarToPlayerDoc(
  roomCode: string,
  userId: string,
  displayName: string,
  avatarConfig: AvatarConfig,
): Promise<void> {
  void userId;
  await api<{ ok: boolean }>(`/api/rooms/${encodeURIComponent(roomCode)}/player`, {
    method: 'POST',
    body: JSON.stringify({ displayName, avatarConfig: cleanAvatar(avatarConfig) }),
  }).catch(() => {
    // Safe fallback
  });
}
