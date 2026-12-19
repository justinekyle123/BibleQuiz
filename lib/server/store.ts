import { neon } from '@neondatabase/serverless';
import { DEFAULT_AVATAR, sanitizeAvatarConfig } from '@/lib/avatarConfig';
import { getTodayDateKey, getYesterdayDateKey } from '@/lib/questions';
import type {
  AvatarConfig,
  DailyAttemptDoc,
  LeaderboardEntry,
  QuizDifficulty,
  RoomDoc,
  RoomPlayerDoc,
  RoomStatus,
  UserProfile,
} from '@/lib/types';

type Sql = ReturnType<typeof neon>;
let cachedSql: Sql | null = null;

export function getSql(): Sql {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not configured.');
  if (!cachedSql) cachedSql = neon(url);
  return cachedSql;
}

function clampString(val: string | null | undefined, fallback: string, maxLen: number): string {
  const trimmed = (val || fallback).trim();
  return (trimmed || fallback).slice(0, maxLen);
}

interface UserRow {
  user_id: string;
  email: string;
  display_name: string;
  photo_url: string;
  avatar_config: Partial<AvatarConfig> | null;
  total_score: number;
  games_played: number;
  games_won: number;
  correct_answers: number;
  total_questions_answered: number;
  current_streak: number;
  best_streak: number;
  last_daily_date: string;
  best_score: number;
  is_public: boolean;
}

function rowToProfile(row: UserRow): UserProfile {
  return {
    userId: row.user_id,
    email: row.email,
    displayName: row.display_name,
    ...(row.photo_url ? { photoURL: row.photo_url } : {}),
    avatarConfig: sanitizeAvatarConfig(row.avatar_config),
    totalScore: Number(row.total_score) || 0,
    gamesPlayed: Number(row.games_played) || 0,
    gamesWon: Number(row.games_won) || 0,
    correctAnswers: Number(row.correct_answers) || 0,
    totalQuestionsAnswered: Number(row.total_questions_answered) || 0,
    currentStreak: Number(row.current_streak) || 0,
    bestStreak: Number(row.best_streak) || 0,
    lastDailyDate: row.last_daily_date || '',
  };
}

export async function getProfile(userId: string): Promise<UserProfile | null> {
  const sql = getSql();
  const rows = (await sql`SELECT * FROM users WHERE user_id = ${userId}`) as UserRow[];
  return rows[0] ? rowToProfile(rows[0]) : null;
}

export async function ensureProfile(
  userId: string,
  info: { email?: string | null; displayName?: string | null; photoURL?: string | null },
  localAvatar?: AvatarConfig,
): Promise<UserProfile> {
  const existing = await getProfile(userId);
  if (existing) return existing;

  const sql = getSql();
  const safeAvatar = sanitizeAvatarConfig(localAvatar ?? DEFAULT_AVATAR);
  const displayName = clampString(
    info.displayName || info.email?.split('@')[0] || 'Believer',
    'Believer',
    40,
  );
  const email = clampString(info.email || 'user@example.com', 'user@example.com', 200);
  const photoURL = info.photoURL ? info.photoURL.slice(0, 500) : '';

  await sql`
    INSERT INTO users (user_id, email, display_name, photo_url, avatar_config)
    VALUES (${userId}, ${email}, ${displayName}, ${photoURL}, ${JSON.stringify(safeAvatar)}::jsonb)
    ON CONFLICT (user_id) DO NOTHING
  `;

  const created = await getProfile(userId);
  if (!created) throw new Error('Unable to create player profile.');
  return created;
}

export async function saveUserAvatarAndName(
  userId: string,
  displayName: string,
  avatarConfig: AvatarConfig,
): Promise<UserProfile> {
  const sql = getSql();
  const safeName = clampString(displayName, 'Believer', 40);
  const safeAvatar = sanitizeAvatarConfig(avatarConfig);
  await sql`
    UPDATE users
    SET display_name = ${safeName},
        avatar_config = ${JSON.stringify(safeAvatar)}::jsonb,
        updated_at = NOW()
    WHERE user_id = ${userId}
  `;
  const profile = await getProfile(userId);
  if (!profile) throw new Error('Player profile not found.');
  return profile;
}

export async function recordGameResult(
  userId: string,
  params: {
    score: number;
    correctCount: number;
    totalQuestions: number;
    won?: boolean;
    isDaily?: boolean;
  },
): Promise<UserProfile> {
  const { score, correctCount, totalQuestions, won = false, isDaily = false } = params;
  const profile = await getProfile(userId);
  if (!profile) throw new Error('Player profile not found.');

  const safeScore = Math.max(0, Math.min(100000, Math.round(Number(score) || 0)));
  const safeTotal = Math.max(1, Math.min(20, Math.round(Number(totalQuestions) || 1)));
  const safeCorrect = Math.max(0, Math.min(safeTotal, Math.round(Number(correctCount) || 0)));

  const today = getTodayDateKey();
  const yesterday = getYesterdayDateKey();

  let newStreak = profile.currentStreak;
  let newLastDailyDate = profile.lastDailyDate;
  if (isDaily) {
    if (profile.lastDailyDate === today) {
      newStreak = profile.currentStreak;
    } else if (profile.lastDailyDate === yesterday) {
      newStreak = profile.currentStreak + 1;
    } else {
      newStreak = 1;
    }
    newLastDailyDate = today;
  }

  const newBestStreak = Math.max(profile.bestStreak, newStreak);
  const newTotalScore = Math.min(10000000, profile.totalScore + safeScore);
  const newGamesPlayed = Math.min(100000, profile.gamesPlayed + 1);
  const newGamesWon = Math.min(100000, profile.gamesWon + (won ? 1 : 0));
  const newCorrectTotal = Math.min(1000000, profile.correctAnswers + safeCorrect);
  const newQuestionsTotal = Math.min(1000000, profile.totalQuestionsAnswered + safeTotal);

  const sql = getSql();
  const rows = (await sql`
    UPDATE users
    SET total_score = ${newTotalScore},
        games_played = ${newGamesPlayed},
        games_won = ${newGamesWon},
        correct_answers = ${newCorrectTotal},
        total_questions_answered = ${newQuestionsTotal},
        current_streak = ${newStreak},
        best_streak = ${newBestStreak},
        last_daily_date = ${newLastDailyDate},
        best_score = GREATEST(best_score, ${safeScore}),
        updated_at = NOW()
    WHERE user_id = ${userId}
    RETURNING *
  `) as UserRow[];

  if (isDaily) {
    const attemptId = `${today.replace(/-/g, '')}_${userId}`;
    await sql`
      INSERT INTO daily_attempts (id, user_id, date_key, score, correct_count, total_questions)
      VALUES (${attemptId}, ${userId}, ${today}, ${safeScore}, ${safeCorrect}, ${safeTotal})
      ON CONFLICT (id) DO NOTHING
    `;
  }

  if (!rows[0]) throw new Error('Unable to save game result.');
  return rowToProfile(rows[0]);
}

export async function claimStreakBonusXp(userId: string, xpAmount: number): Promise<UserProfile> {
  const profile = await getProfile(userId);
  if (!profile) throw new Error('Player profile not found.');
  const safeXp = Math.max(0, Math.min(20000, Math.round(Number(xpAmount) || 0)));
  const newTotalScore = Math.min(10000000, profile.totalScore + safeXp);
  const sql = getSql();
  const rows = (await sql`
    UPDATE users
    SET total_score = ${newTotalScore}, updated_at = NOW()
    WHERE user_id = ${userId}
    RETURNING *
  `) as UserRow[];
  if (!rows[0]) throw new Error('Unable to claim bonus XP.');
  return rowToProfile(rows[0]);
}

export async function fetchTodayDailyAttempt(userId: string): Promise<DailyAttemptDoc | null> {
  const today = getTodayDateKey();
  const attemptId = `${today.replace(/-/g, '')}_${userId}`;
  const sql = getSql();
  const rows = (await sql`
    SELECT user_id, date_key, score, correct_count, total_questions
    FROM daily_attempts WHERE id = ${attemptId}
  `) as Array<{
    user_id: string;
    date_key: string;
    score: number;
    correct_count: number;
    total_questions: number;
  }>;
  const row = rows[0];
  if (!row) return null;
  return {
    userId: row.user_id,
    dateKey: row.date_key,
    score: Number(row.score) || 0,
    correctCount: Number(row.correct_count) || 0,
    totalQuestions: Number(row.total_questions) || 0,
  };
}

export async function fetchGlobalLeaderboard(): Promise<LeaderboardEntry[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT * FROM users
    WHERE is_public = TRUE
    ORDER BY total_score DESC, current_streak DESC
    LIMIT 100
  `) as UserRow[];
  return rows.map((row) => {
    const accuracy = Math.min(
      100,
      Math.round(
        (Number(row.correct_answers) / Math.max(1, Number(row.total_questions_answered))) * 100,
      ),
    );
    return {
      userId: row.user_id,
      displayName: row.display_name,
      isPublic: row.is_public,
      avatarConfig: sanitizeAvatarConfig(row.avatar_config),
      totalScore: Number(row.total_score) || 0,
      bestScore: Number(row.best_score) || 0,
      dailyStreak: Number(row.current_streak) || 0,
      gamesPlayed: Number(row.games_played) || 0,
      gamesWon: Number(row.games_won) || 0,
      accuracy,
    };
  });
}

interface RoomRow {
  room_code: string;
  host_id: string;
  host_name: string;
  topic: string;
  difficulty: QuizDifficulty;
  question_count: number;
  question_ids: string[];
  time_per_question: number;
  status: RoomStatus;
  current_index: number;
  round_started_at_ms: string | number;
  player_count: number;
  is_open: boolean;
}

interface PlayerRow {
  room_code: string;
  player_id: string;
  display_name: string;
  avatar_config: Partial<AvatarConfig> | null;
  score: number;
  streak: number;
  correct_count: number;
  last_answer_index: number;
  last_answer_correct: boolean;
  answered_round: number;
  is_ready: boolean;
  is_host: boolean;
}

function rowToRoom(row: RoomRow): RoomDoc {
  return {
    roomCode: row.room_code,
    hostId: row.host_id,
    hostName: row.host_name,
    topic: row.topic,
    difficulty: row.difficulty,
    questionCount: Number(row.question_count) || 0,
    questionIds: Array.isArray(row.question_ids) ? row.question_ids : [],
    timePerQuestion: Number(row.time_per_question) || 20,
    status: row.status,
    currentIndex: Number(row.current_index) || 0,
    roundStartedAtMs: Number(row.round_started_at_ms) || 0,
    playerCount: Number(row.player_count) || 0,
    isOpen: Boolean(row.is_open),
  };
}

function rowToPlayer(row: PlayerRow): RoomPlayerDoc {
  return {
    roomId: row.room_code,
    playerId: row.player_id,
    displayName: row.display_name,
    avatarConfig: sanitizeAvatarConfig(row.avatar_config),
    score: Number(row.score) || 0,
    streak: Number(row.streak) || 0,
    correctCount: Number(row.correct_count) || 0,
    lastAnswerIndex: Number(row.last_answer_index),
    lastAnswerCorrect: Boolean(row.last_answer_correct),
    answeredRound: Number(row.answered_round),
    isReady: Boolean(row.is_ready),
    isHost: Boolean(row.is_host),
  };
}

function makeRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export async function fetchOpenRooms(): Promise<RoomDoc[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT * FROM rooms
    WHERE status = 'lobby' AND is_open = TRUE
    ORDER BY created_at DESC
    LIMIT 20
  `) as RoomRow[];
  return rows.map(rowToRoom);
}

export async function createMultiplayerRoom(params: {
  userId: string;
  displayName: string;
  avatarConfig: AvatarConfig;
  topic: string;
  difficulty: QuizDifficulty;
  questionIds: string[];
  timePerQuestion: number;
  isOpen: boolean;
}): Promise<RoomDoc> {
  const sql = getSql();
  const safeHostName = clampString(params.displayName, 'Host', 40);
  const safeAvatar = sanitizeAvatarConfig(params.avatarConfig);
  const safeTopic = clampString(params.topic, 'All Topics', 40);
  const boundedIds = params.questionIds.slice(0, 20);
  const safeDifficulty: QuizDifficulty = ['easy', 'medium', 'hard', 'mixed'].includes(
    params.difficulty,
  )
    ? params.difficulty
    : 'mixed';
  const timePerQuestion = Math.max(10, Math.min(60, Math.round(Number(params.timePerQuestion) || 20)));

  let roomCode = makeRoomCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      await sql`
        INSERT INTO rooms (room_code, host_id, host_name, topic, difficulty, question_count,
          question_ids, time_per_question, status, current_index, round_started_at_ms,
          player_count, is_open)
        VALUES (${roomCode}, ${params.userId}, ${safeHostName}, ${safeTopic}, ${safeDifficulty},
          ${boundedIds.length}, ${JSON.stringify(boundedIds)}::jsonb, ${timePerQuestion},
          'lobby', 0, 0, 1, ${Boolean(params.isOpen)})
      `;
      break;
    } catch (err) {
      if (attempt === 4) throw err;
      roomCode = makeRoomCode();
    }
  }

  await sql`
    INSERT INTO room_players (room_code, player_id, display_name, avatar_config, is_ready, is_host)
    VALUES (${roomCode}, ${params.userId}, ${safeHostName}, ${JSON.stringify(safeAvatar)}::jsonb, TRUE, TRUE)
    ON CONFLICT (room_code, player_id) DO UPDATE
    SET display_name = EXCLUDED.display_name, avatar_config = EXCLUDED.avatar_config,
        is_host = TRUE, updated_at = NOW()
  `;

  const rows = (await sql`SELECT * FROM rooms WHERE room_code = ${roomCode}`) as RoomRow[];
  if (!rows[0]) throw new Error('Failed to create room.');
  return rowToRoom(rows[0]);
}

export async function joinMultiplayerRoom(params: {
  userId: string;
  roomCode: string;
  displayName: string;
  avatarConfig: AvatarConfig;
}): Promise<RoomDoc | null> {
  const code = params.roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  if (code.length !== 6) return null;

  const sql = getSql();
  const roomRows = (await sql`SELECT * FROM rooms WHERE room_code = ${code}`) as RoomRow[];
  const roomRow = roomRows[0];
  if (!roomRow || roomRow.status === 'finished') return null;

  const safeName = clampString(params.displayName, 'Player', 40);
  const safeAvatar = sanitizeAvatarConfig(params.avatarConfig);

  const existing = (await sql`
    SELECT player_id FROM room_players WHERE room_code = ${code} AND player_id = ${params.userId}
  `) as Array<{ player_id: string }>;

  if (!existing[0]) {
    if (Number(roomRow.player_count) >= 30) return null;
    await sql`
      INSERT INTO room_players (room_code, player_id, display_name, avatar_config, is_ready, is_host)
      VALUES (${code}, ${params.userId}, ${safeName}, ${JSON.stringify(safeAvatar)}::jsonb, TRUE, ${roomRow.host_id === params.userId})
      ON CONFLICT (room_code, player_id) DO NOTHING
    `;
  } else {
    await sql`
      UPDATE room_players
      SET display_name = ${safeName}, avatar_config = ${JSON.stringify(safeAvatar)}::jsonb, updated_at = NOW()
      WHERE room_code = ${code} AND player_id = ${params.userId}
    `;
  }

  await refreshPlayerCount(code);
  const updated = (await sql`SELECT * FROM rooms WHERE room_code = ${code}`) as RoomRow[];
  return updated[0] ? rowToRoom(updated[0]) : null;
}

async function refreshPlayerCount(roomCode: string): Promise<void> {
  const sql = getSql();
  await sql`
    UPDATE rooms
    SET player_count = (SELECT COUNT(*)::int FROM room_players WHERE room_code = ${roomCode}),
        updated_at = NOW()
    WHERE room_code = ${roomCode}
  `;
}

export async function leaveMultiplayerRoom(
  roomCode: string,
  userId: string,
  isHost: boolean,
): Promise<void> {
  const sql = getSql();
  const roomRows = (await sql`SELECT host_id FROM rooms WHERE room_code = ${roomCode}`) as Array<{
    host_id: string;
  }>;
  const room = roomRows[0];
  if (!room) return;
  if (isHost || room.host_id === userId) {
    await sql`
      UPDATE rooms SET status = 'finished', is_open = FALSE, updated_at = NOW()
      WHERE room_code = ${roomCode}
    `;
    return;
  }
  await sql`DELETE FROM room_players WHERE room_code = ${roomCode} AND player_id = ${userId}`;
  await refreshPlayerCount(roomCode);
}

export async function getRoomWithPlayers(roomCode: string): Promise<{
  room: RoomDoc | null;
  players: RoomPlayerDoc[];
}> {
  const sql = getSql();
  const roomRows = (await sql`SELECT * FROM rooms WHERE room_code = ${roomCode}`) as RoomRow[];
  if (!roomRows[0]) return { room: null, players: [] };
  const playerRows = (await sql`
    SELECT * FROM room_players WHERE room_code = ${roomCode}
    ORDER BY score DESC, correct_count DESC
    LIMIT 30
  `) as PlayerRow[];
  return { room: rowToRoom(roomRows[0]), players: playerRows.map(rowToPlayer) };
}

export async function hostUpdateRoomState(
  roomCode: string,
  userId: string,
  patch: {
    status: RoomStatus;
    currentIndex?: number;
    roundStartedAtMs?: number;
    isOpen?: boolean;
  },
): Promise<void> {
  const sql = getSql();
  const roomRows = (await sql`SELECT host_id, status FROM rooms WHERE room_code = ${roomCode}`) as Array<{
    host_id: string;
    status: RoomStatus;
  }>;
  const room = roomRows[0];
  if (!room) throw new Error('Room not found.');
  if (room.host_id !== userId) throw new Error('Only the host can update this room.');
  if (room.status === 'finished') return;

  const status: RoomStatus = ['lobby', 'question', 'reveal', 'finished'].includes(patch.status)
    ? patch.status
    : room.status;
  const currentIndex =
    typeof patch.currentIndex === 'number' ? Math.max(0, Math.min(20, Math.round(patch.currentIndex))) : null;
  const roundStartedAtMs =
    typeof patch.roundStartedAtMs === 'number' ? Math.round(patch.roundStartedAtMs) : null;
  const isOpen = typeof patch.isOpen === 'boolean' ? patch.isOpen : null;

  await sql`
    UPDATE rooms
    SET status = ${status},
        current_index = COALESCE(${currentIndex}, current_index),
        round_started_at_ms = COALESCE(${roundStartedAtMs !== null ? String(roundStartedAtMs) : null}::bigint, round_started_at_ms),
        is_open = COALESCE(${isOpen}, is_open),
        updated_at = NOW()
    WHERE room_code = ${roomCode}
  `;
}

export async function submitRoomAnswer(params: {
  roomCode: string;
  userId: string;
  roundIndex: number;
  selectedIndex: number;
  isCorrect: boolean;
  earnedPoints: number;
}): Promise<void> {
  const sql = getSql();
  const selectedIndex = Math.max(-1, Math.min(3, Math.round(Number(params.selectedIndex) || -1)));
  const roundIndex = Math.max(-1, Math.min(20, Math.round(Number(params.roundIndex) || -1)));
  const earned = Math.max(0, Math.min(2000, Math.round(Number(params.earnedPoints) || 0)));
  const isCorrect = Boolean(params.isCorrect);
  await sql`
    UPDATE room_players
    SET score = LEAST(100000, score + ${earned}),
        streak = CASE WHEN ${isCorrect} THEN LEAST(30, streak + 1) ELSE 0 END,
        correct_count = correct_count + CASE WHEN ${isCorrect} THEN 1 ELSE 0 END,
        last_answer_index = ${selectedIndex},
        last_answer_correct = ${isCorrect},
        answered_round = ${roundIndex},
        updated_at = NOW()
    WHERE room_code = ${params.roomCode} AND player_id = ${params.userId}
  `;
}

export async function togglePlayerReady(
  roomCode: string,
  userId: string,
  isReady: boolean,
): Promise<void> {
  const sql = getSql();
  await sql`
    UPDATE room_players SET is_ready = ${Boolean(isReady)}, updated_at = NOW()
    WHERE room_code = ${roomCode} AND player_id = ${userId}
  `;
}

export async function deleteFinishedRoom(roomCode: string, userId: string): Promise<void> {
  const sql = getSql();
  await sql`DELETE FROM rooms WHERE room_code = ${roomCode} AND host_id = ${userId}`;
}

export async function syncLocalAvatarToPlayerDoc(
  roomCode: string,
  userId: string,
  displayName: string,
  avatarConfig: AvatarConfig,
): Promise<void> {
  const sql = getSql();
  const safeName = clampString(displayName, 'Player', 40);
  const safeAvatar = sanitizeAvatarConfig(avatarConfig);
  await sql`
    UPDATE room_players
    SET display_name = ${safeName}, avatar_config = ${JSON.stringify(safeAvatar)}::jsonb, updated_at = NOW()
    WHERE room_code = ${roomCode} AND player_id = ${userId}
  `;
}
