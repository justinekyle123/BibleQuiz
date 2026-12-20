'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Check,
  Copy,
  Crown,
  LogOut,
  Play,
  Plus,
  RefreshCw,
  Users,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { QUIZ_TOPICS, getQuestionById, selectQuizQuestions } from '@/lib/questions';
import {
  createMultiplayerRoom,
  fetchOpenRooms,
  hostUpdateRoomState,
  joinMultiplayerRoom,
  leaveMultiplayerRoom,
  recordGameResult,
  submitRoomAnswer,
  subscribeToRoom,
  subscribeToRoomPlayers,
  togglePlayerReady,
} from '@/lib/quizService';
import type {
  BibleQuestion,
  QuizDifficulty,
  QuizTopic,
  RoomDoc,
  RoomPlayerDoc,
} from '@/lib/types';
import { useAuth } from './AuthProvider';
import AvatarBadge from './AvatarBadge';
import QuizArena from './QuizArena';
import PodiumSummary from './PodiumSummary';

const Avatar3DCanvas = dynamic(() => import('./Avatar3DCanvas'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#1E1742]" />,
});

interface MultiplayerHubProps {
  onGoHome: () => void;
  onViewLeaderboard: () => void;
  showHeading?: boolean;
  onActiveRoomChange?: (active: boolean) => void;
}

export default function MultiplayerHub({
  onGoHome,
  onViewLeaderboard,
  showHeading = true,
  onActiveRoomChange,
}: MultiplayerHubProps) {
  const { user, profile, avatarConfig, displayName, signInWithGoogle, setProfileState } = useAuth();

  // Hub setup form state
  const [joinCode, setJoinCode] = useState('');
  const [topic, setTopic] = useState<QuizTopic>('All Topics');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('mixed');
  const [questionCount, setQuestionCount] = useState<number>(8);
  const [timePerQuestion, setTimePerQuestion] = useState<number>(20);
  const [isOpenRoom, setIsOpenRoom] = useState(true);

  const [openRooms, setOpenRooms] = useState<RoomDoc[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Active multiplayer session state
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null);
  const [room, setRoom] = useState<RoomDoc | null>(null);
  const [players, setPlayers] = useState<RoomPlayerDoc[]>([]);
  const recordedRoomRef = useRef<string | null>(null);

  const loadRooms = useCallback(async () => {
    if (!user) return;
    setLoadingRooms(true);
    try {
      const list = await fetchOpenRooms();
      setOpenRooms(list);
    } catch {
      // non-fatal
    } finally {
      setLoadingRooms(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user || activeRoomCode) return;
    let active = true;
    fetchOpenRooms()
      .then((list) => {
        if (active) setOpenRooms(list);
      })
      .catch(() => {
        // non-fatal
      });
    return () => {
      active = false;
    };
  }, [user, activeRoomCode]);

  // Real-time Firestore room & players subscriptions
  useEffect(() => {
    if (!user || !activeRoomCode) return;
    const unsubRoom = subscribeToRoom(activeRoomCode, (nextRoom) => {
      setRoom(nextRoom);
    });
    const unsubPlayers = subscribeToRoomPlayers(activeRoomCode, (nextPlayers) => {
      setPlayers(nextPlayers);
    });
    return () => {
      unsubRoom();
      unsubPlayers();
    };
  }, [user, activeRoomCode]);

  const roomQuestions: BibleQuestion[] = useMemo(() => {
    if (!room) return [];
    return room.questionIds
      .map((id) => getQuestionById(id))
      .filter((q): q is BibleQuestion => Boolean(q));
  }, [room]);

  const isHost = Boolean(room && user && room.hostId === user.uid);
  const myPlayer = players.find((p) => p.playerId === user?.uid);

  useEffect(() => {
    onActiveRoomChange?.(activeRoomCode !== null);
  }, [activeRoomCode, onActiveRoomChange]);

  // Save final multiplayer score to profile & global leaderboard once per finished room
  useEffect(() => {
    if (
      !room ||
      room.status !== 'finished' ||
      !user ||
      !profile ||
      !myPlayer ||
      recordedRoomRef.current === room.roomCode
    ) {
      return;
    }
    recordedRoomRef.current = room.roomCode;
    const won = players.length > 0 && players[0].playerId === user.uid;
    recordGameResult({
      user,
      profile,
      score: myPlayer.score,
      correctCount: myPlayer.correctCount,
      totalQuestions: roomQuestions.length || room.questionCount,
      won,
      isDaily: false,
    })
      .then((updated) => setProfileState(updated))
      .catch(() => {
        // non-fatal
      });
  }, [room, user, profile, myPlayer, players, roomQuestions.length, setProfileState]);

  const handleCreateRoom = async () => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const selected = selectQuizQuestions(topic, difficulty, questionCount);
      const created = await createMultiplayerRoom({
        user,
        displayName,
        avatarConfig,
        topic,
        difficulty,
        questionIds: selected.map((q) => q.id),
        timePerQuestion,
        isOpen: isOpenRoom,
      });
      recordedRoomRef.current = null;
      setRoom(created);
      setActiveRoomCode(created.roomCode);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create room.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoinCode = async (rawCode: string) => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    const cleaned = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleaned.length !== 6) {
      setErrorMsg('Please enter a valid 6-character room code.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const joined = await joinMultiplayerRoom({
        roomCode: cleaned,
        user,
        displayName,
        avatarConfig,
      });
      if (!joined) {
        setErrorMsg('Room not found, already finished, or full.');
        return;
      }
      recordedRoomRef.current = null;
      setRoom(joined);
      setActiveRoomCode(joined.roomCode);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to join room.');
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = async () => {
    if (activeRoomCode && user) {
      await leaveMultiplayerRoom(activeRoomCode, user.uid, isHost);
    }
    setActiveRoomCode(null);
    setRoom(null);
    setPlayers([]);
    void loadRooms();
  };

  const handleCopyCode = () => {
    if (!room) return;
    void navigator.clipboard?.writeText(room.roomCode);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleHostStart = async () => {
    if (!room || !isHost) return;
    await hostUpdateRoomState(room.roomCode, {
      status: 'question',
      currentIndex: 0,
      roundStartedAtMs: Date.now(),
      isOpen: false,
    });
  };

  const handleHostReveal = async () => {
    if (!room || !isHost) return;
    const allAnswered =
      players.length > 0 && players.every((p) => p.answeredRound === room.currentIndex);
    const timerExpired =
      room.roundStartedAtMs > 0 &&
      Date.now() - room.roundStartedAtMs >= room.timePerQuestion * 1000;
    if (!allAnswered && !timerExpired) return;
    await hostUpdateRoomState(room.roomCode, { status: 'reveal' });
  };

  const handleHostNext = async () => {
    if (!room || !isHost) return;
    if (room.currentIndex + 1 >= roomQuestions.length) {
      await hostUpdateRoomState(room.roomCode, { status: 'finished' });
    } else {
      await hostUpdateRoomState(room.roomCode, {
        status: 'question',
        currentIndex: room.currentIndex + 1,
        roundStartedAtMs: Date.now(),
      });
    }
  };

  // --- Active Room: Playing Phase ---
  if (room && (room.status === 'question' || room.status === 'reveal') && user) {
    return (
      <QuizArena
        modeLabel="Multiplayer Arena"
        roomCode={room.roomCode}
        questions={roomQuestions}
        timePerQuestion={room.timePerQuestion}
        avatarConfig={avatarConfig}
        displayName={displayName}
        isMultiplayer
        isHost={isHost}
        controlledIndex={room.currentIndex}
        controlledPhase={room.status}
        roundStartedAtMs={room.roundStartedAtMs}
        players={players}
        currentUserId={user.uid}
        onMultiplayerAnswer={(payload) => {
          void submitRoomAnswer({
            roomCode: room.roomCode,
            userId: user.uid,
            ...payload,
          });
        }}
        onHostReveal={() => void handleHostReveal()}
        onHostNext={() => void handleHostNext()}
        onHostEnd={() =>
          void hostUpdateRoomState(room.roomCode, { status: 'finished', isOpen: false })
        }
        onExit={() => void handleLeave()}
      />
    );
  }

  // --- Active Room: Finished Podium ---
  if (room && room.status === 'finished' && user) {
    return (
      <PodiumSummary
        title="Match Complete!"
        subtitle={`Room ${room.roomCode} · ${room.topic}`}
        score={myPlayer?.score ?? 0}
        correctCount={myPlayer?.correctCount ?? 0}
        totalQuestions={roomQuestions.length || room.questionCount}
        avatarConfig={avatarConfig}
        players={players}
        currentUserId={user.uid}
        onPlayAgain={() => {
          setActiveRoomCode(null);
          setRoom(null);
          setPlayers([]);
        }}
        onGoHome={onGoHome}
        onViewLeaderboard={onViewLeaderboard}
      />
    );
  }

  // --- Active Room: Waiting Lobby ---
  if (room && room.status === 'lobby' && user) {
    return (
      <div className="max-w-5xl mx-auto md:px-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-0 md:py-0 md:mb-6 bg-white md:bg-transparent border-b border-[#E6E3F2] md:border-b-0">
          <div>
            <div className="text-[11px] sm:text-xs font-semibold text-[#5C5673]">
              Lobby · {room.topic} · {room.questionCount} Qs
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18132B] mt-0.5">
              Share Room Code
            </h1>
          </div>
          <button
            type="button"
            onClick={() => void handleLeave()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#F7F6FB] md:bg-white border border-[#E6E3F2] text-[#18132B] hover:border-rose-300 hover:text-rose-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            {isHost ? 'Close' : 'Leave'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 md:gap-6 items-stretch">
          {/* Code + 3D Avatar Spotlight */}
          <div className="lg:col-span-5 md:rounded-3xl bg-[#1E1742] text-white md:border md:border-[#2F2566] p-5 sm:p-6 flex flex-col gap-4 sm:gap-5">
            <div className="text-center space-y-1.5">
              <div className="text-xs text-indigo-200 font-medium">Join Code</div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-3 px-5 py-2.5 sm:px-6 sm:py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 transition-colors"
              >
                <span className="font-mono text-3xl sm:text-4xl font-bold tracking-widest text-amber-300">
                  {room.roomCode}
                </span>
                {copiedCode ? (
                  <Check className="w-5 h-5 text-emerald-300" />
                ) : (
                  <Copy className="w-5 h-5 text-indigo-200" />
                )}
              </button>
              <div className="text-xs text-indigo-200/80">
                {copiedCode ? 'Copied to clipboard!' : 'Tap code to copy for friends'}
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-white/10 h-[210px] sm:h-[260px]">
              <Avatar3DCanvas
                config={avatarConfig}
                className="w-full h-full"
                interactive
                includePedestal
                autoSpin
                backgroundColor="#161033"
              />
            </div>

            {isHost ? (
              <button
                type="button"
                onClick={() => void handleHostStart()}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl font-display font-bold text-base bg-amber-400 text-[#18132B] hover:bg-amber-300 transition-colors"
              >
                <Play className="w-5 h-5 fill-current" />
                Start Quiz ({players.length} {players.length === 1 ? 'player' : 'players'})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void togglePlayerReady(room.roomCode, user.uid, !(myPlayer?.isReady))}
                className="w-full py-3.5 px-5 rounded-xl font-display font-bold text-base bg-[#5B3CE6] text-white hover:bg-[#4C31C7] transition-colors"
              >
                {myPlayer?.isReady ? 'Ready! Waiting for host...' : 'Mark Ready'}
              </button>
            )}
          </div>

          {/* Connected Players Roster */}
          <div className="lg:col-span-7 bg-white md:rounded-3xl md:border md:border-[#E6E3F2] px-4 py-5 md:p-6">
            <div className="flex items-center justify-between mb-3 md:mb-4">
              <div className="flex items-center gap-2 font-display font-bold text-base md:text-lg text-[#18132B]">
                <Users className="w-5 h-5 text-[#5B3CE6]" />
                <span>Players in Lobby</span>
              </div>
              <span className="font-mono text-sm font-semibold tabular-nums text-[#5C5673]">
                {players.length} / 30
              </span>
            </div>

            <div className="divide-y divide-[#EFECF7] md:divide-y-0 md:grid md:grid-cols-2 md:gap-3">
              {players.map((p) => (
                <div
                  key={p.playerId}
                  className={`flex items-center gap-3 py-3 md:p-3.5 md:rounded-2xl md:border ${
                    p.playerId === user.uid
                      ? 'md:bg-[#F3F0FF] md:border-[#5B3CE6]/40'
                      : 'md:bg-[#F9F8FD] md:border-[#E6E3F2]'
                  }`}
                >
                  <AvatarBadge config={p.avatarConfig} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 font-semibold text-[#18132B] truncate">
                      <span className="truncate">{p.displayName}</span>
                      {p.isHost && <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    </div>
                    <div className="text-xs text-[#5C5673]">
                      {p.isHost ? 'Host' : p.isReady ? 'Ready' : 'Joining'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Create / Join Multiplayer Hub (Full-bleed mobile sections, card layout on desktop) ---
  return (
    <div className="max-w-5xl mx-auto md:px-6 py-5 md:py-8 bg-white md:bg-transparent">
      {showHeading && (
        <div className="px-4 md:px-0 mb-4 md:mb-6">
          <h2 className="font-display text-xl sm:text-3xl font-bold text-[#18132B] tracking-tight">
            Multiplayer Rooms
          </h2>
          <p className="text-xs sm:text-sm text-[#5C5673] mt-0.5 md:mt-1">
            Host a live Bible quiz with friends or join with a 6-character code.
          </p>
        </div>
      )}

      {!user && (
        <div className="mx-4 md:mx-0 rounded-2xl bg-[#F3F0FF] border border-[#D8D0F8] p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-[#2E2363]">
            Sign in with Google to host or join synchronized multiplayer rooms.
          </div>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl font-semibold text-sm bg-[#5B3CE6] text-white hover:bg-[#4C31C7] transition-colors whitespace-nowrap shrink-0"
          >
            Sign in with Google
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="mx-4 md:mx-0 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 text-sm mb-4">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 md:gap-6 items-start">
        {/* Join by Code (shown first on mobile for quick thumb access) */}
        <div className="lg:col-span-5 lg:order-2 space-y-0 md:space-y-5">
          <div className="bg-white md:rounded-3xl md:border md:border-[#E6E3F2] px-4 pb-5 md:p-6 space-y-3 border-b border-[#EFECF7]">
            <div className="font-display font-bold text-base md:text-lg text-[#18132B]">
              Join with Code
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="EX: G7K4P2"
                className="flex-1 min-w-0 px-4 py-3 md:py-2.5 rounded-xl bg-[#F7F6FB] border border-[#E6E3F2] font-mono text-base font-bold tracking-widest uppercase text-[#18132B] focus:outline-none focus:border-[#5B3CE6]"
              />
              <button
                type="button"
                disabled={busy || joinCode.trim().length < 6}
                onClick={() => void handleJoinCode(joinCode)}
                className="px-6 py-3 md:py-2.5 rounded-xl font-display font-bold text-sm bg-amber-400 text-[#18132B] hover:bg-amber-300 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                Join
              </button>
            </div>
          </div>

          <div className="bg-white md:rounded-3xl md:border md:border-[#E6E3F2] pt-4 pb-2 md:p-6 border-b border-[#EFECF7]">
            <div className="flex items-center justify-between px-4 md:px-0 mb-2 md:mb-3">
              <div className="font-display font-bold text-base text-[#18132B]">Open Lobbies</div>
              {user && (
                <button
                  type="button"
                  onClick={() => void loadRooms()}
                  className="text-xs font-semibold text-[#5B3CE6] inline-flex items-center gap-1 hover:underline"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingRooms ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              )}
            </div>

            {!user ? (
              <div className="px-4 md:px-0 pb-3 md:pb-0 text-xs text-[#5C5673]">
                Sign in to browse open multiplayer rooms.
              </div>
            ) : openRooms.length === 0 ? (
              <div className="px-4 md:px-0 pb-3 md:pb-0 text-xs text-[#5C5673]">
                No open lobbies yet. Host one below to invite players!
              </div>
            ) : (
              <div className="divide-y divide-[#EFECF7] md:divide-y-0 md:space-y-2.5">
                {openRooms.map((r) => (
                  <button
                    key={r.roomCode}
                    type="button"
                    onClick={() => void handleJoinCode(r.roomCode)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3.5 md:p-3 md:rounded-xl bg-white md:bg-[#F7F6FB] md:border md:border-[#E6E3F2] hover:border-[#5B3CE6] active:bg-[#F3F1FA] text-left transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#18132B] truncate">
                        {r.topic} <span className="font-mono text-[#5B3CE6]">· {r.roomCode}</span>
                      </div>
                      <div className="text-xs text-[#5C5673]">
                        Host: {r.hostName} · {r.playerCount} players
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#9B95B0] md:hidden shrink-0" />
                    <ArrowRight className="w-4 h-4 text-[#5B3CE6] hidden md:block shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Create Room */}
        <div className="lg:col-span-7 lg:order-1 bg-white md:rounded-3xl md:border md:border-[#E6E3F2] px-4 pt-5 pb-2 md:p-6 space-y-4 md:space-y-5">
          <div className="flex items-center gap-2 font-display font-bold text-base md:text-lg text-[#18132B]">
            <Plus className="w-5 h-5 text-[#5B3CE6]" />
            <span>Host a New Room</span>
          </div>

          <div className="grid grid-cols-2 gap-3 md:gap-4">
            <div>
              <label className="block text-[11px] sm:text-xs font-semibold text-[#5C5673] mb-1.5">
                Topic
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as QuizTopic)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F6FB] border border-[#E6E3F2] text-sm font-medium text-[#18132B] focus:outline-none focus:border-[#5B3CE6]"
              >
                {QUIZ_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] sm:text-xs font-semibold text-[#5C5673] mb-1.5">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as QuizDifficulty)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F6FB] border border-[#E6E3F2] text-sm font-medium text-[#18132B] focus:outline-none focus:border-[#5B3CE6]"
              >
                <option value="mixed">Mixed</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] sm:text-xs font-semibold text-[#5C5673] mb-1.5">
                Questions
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F6FB] border border-[#E6E3F2] text-sm font-medium text-[#18132B] focus:outline-none focus:border-[#5B3CE6]"
              >
                <option value={5}>5 Questions</option>
                <option value={8}>8 Questions</option>
                <option value={10}>10 Questions</option>
                <option value={12}>12 Questions</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] sm:text-xs font-semibold text-[#5C5673] mb-1.5">
                Timer
              </label>
              <select
                value={timePerQuestion}
                onChange={(e) => setTimePerQuestion(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F6FB] border border-[#E6E3F2] text-sm font-medium text-[#18132B] focus:outline-none focus:border-[#5B3CE6]"
              >
                <option value={15}>15 seconds</option>
                <option value={20}>20 seconds</option>
                <option value={30}>30 seconds</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs sm:text-sm text-[#4A455E] cursor-pointer">
            <input
              type="checkbox"
              checked={isOpenRoom}
              onChange={(e) => setIsOpenRoom(e.target.checked)}
              className="w-4 h-4 rounded accent-[#5B3CE6]"
            />
            List publicly in Open Lobbies
          </label>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleCreateRoom()}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 md:py-3 px-5 rounded-xl font-display font-bold text-base bg-[#5B3CE6] text-white hover:bg-[#4C31C7] disabled:opacity-60 transition-colors"
          >
            <Plus className="w-5 h-5" />
            {busy ? 'Creating Room...' : 'Create Room'}
          </button>
        </div>
      </div>
    </div>
  );
}
