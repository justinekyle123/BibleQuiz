'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Check,
  Clock,
  Copy,
  Crown,
  ListChecks,
  LogOut,
  Palette,
  Play,
  Plus,
  RefreshCw,
  Share2,
  Sparkles,
  Users,
  X,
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
  syncLocalAvatarToPlayerDoc,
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
import CharacterCustomizer from './CharacterCustomizer';
import QuizArena from './QuizArena';
import PodiumSummary from './PodiumSummary';

const Avatar3DCanvas = dynamic(() => import('./Avatar3DCanvas'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#D93A86]" />,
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
  const [inviteCopied, setInviteCopied] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);

  // Active multiplayer session state
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null);
  const [room, setRoom] = useState<RoomDoc | null>(null);
  const [players, setPlayers] = useState<RoomPlayerDoc[]>([]);
  const recordedRoomRef = useRef<string | null>(null);
  const lastAvatarSyncRef = useRef<string>('');

  // Keep the room player document in sync with the player's current character.
  useEffect(() => {
    if (!room || !user) return;
    const key = `${room.roomCode}|${displayName}|${JSON.stringify(avatarConfig)}`;
    if (lastAvatarSyncRef.current === key) return;
    lastAvatarSyncRef.current = key;
    void syncLocalAvatarToPlayerDoc(room.roomCode, user.uid, displayName, avatarConfig);
  }, [room, user, displayName, avatarConfig]);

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

  const handleShareInvite = async () => {
    if (!room) return;
    const text = `Join my SelahQuest room! Use code ${room.roomCode}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'SelahQuest Room', text });
        return;
      } catch {
        // Share sheet cancelled or unavailable; fall back to copy.
      }
    }
    void navigator.clipboard?.writeText(text);
    setInviteCopied(true);
    window.setTimeout(() => setInviteCopied(false), 1800);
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

  const customizerOverlay = customizerOpen ? (
    <div className="fixed inset-0 z-[70] bg-white overflow-y-auto overscroll-contain">
      <div className="sticky top-0 z-10 bg-white/95 border-b border-[#2E2422]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Palette className="w-5 h-5 text-[#5B2BE0] shrink-0" />
            <span className="font-display font-bold text-[#2E2422] truncate">
              Customize Character
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCustomizerOpen(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#FFF6FB] text-[#2E2422] hover:bg-[#FFE9F5] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
            Done
          </button>
        </div>
      </div>
      <CharacterCustomizer embedded />
    </div>
  ) : null;

  // --- Active Room: Playing Phase ---
  if (room && (room.status === 'question' || room.status === 'reveal') && user) {
    return (
      <>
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
        onOpenCustomizer={() => setCustomizerOpen(true)}
        onExit={() => void handleLeave()}
      />
      {customizerOverlay}
      </>
    );
  }

  // --- Active Room: Finished Podium ---
  if (room && room.status === 'finished' && user) {
    return (
      <>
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
      {customizerOverlay}
      </>
    );
  }

  // --- Active Room: Waiting Lobby ---
  if (room && room.status === 'lobby' && user) {
    const readyCount = players.filter((p) => p.isHost || p.isReady).length;
    const settingsChips = [
      { icon: Sparkles, label: room.topic },
      { icon: ListChecks, label: `${room.questionCount} questions` },
      { icon: Clock, label: `${room.timePerQuestion}s timer` },
      { icon: Users, label: room.isOpen ? 'Public room' : 'Private room' },
    ];
    return (
      <>
        <div className="max-w-5xl mx-auto md:px-6 md:py-8">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-0 md:py-0 md:mb-6 bg-transparent border-b border-[#2E2422]/20 md:border-b-0">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-[#2E2422]/70">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                Live Lobby · {room.topic}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2E2422] mt-0.5">
                Share Room Code
              </h1>
            </div>
            <button
              type="button"
              onClick={() => void handleLeave()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#FFF6FB] md:bg-white border border-[#2E2422]/20 text-[#2E2422] hover:border-rose-300 hover:text-rose-700 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              {isHost ? 'Close' : 'Leave'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 md:gap-6 items-stretch">
            {/* Code + 3D Avatar Spotlight */}
            <div className="lg:col-span-5 md:rounded-3xl bg-gradient-to-b from-[#B52A6D] to-[#8E3A7A] text-white md:border-[3px] md:border-[#2E2422] md:shadow-[0_6px_0_0_#2E2422] p-5 sm:p-6 flex flex-col gap-4 sm:gap-5 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#5B2BE0]/35 blur-3xl"
              />
              <div className="relative text-center space-y-1.5">
                <div className="text-xs text-white/85 font-medium">Join Code</div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-3 px-5 py-2.5 sm:px-6 sm:py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-[#2E2422] transition-colors cursor-pointer"
                >
                  <span className="font-mono text-3xl sm:text-4xl font-bold tracking-widest text-[#FFE45C]">
                    {room.roomCode}
                  </span>
                  {copiedCode ? (
                    <Check className="w-5 h-5 text-emerald-300" />
                  ) : (
                    <Copy className="w-5 h-5 text-white/85" />
                  )}
                </button>
                <div className="text-xs text-white/80">
                  {copiedCode ? 'Copied to clipboard!' : 'Tap code to copy for friends'}
                </div>
                <div className="flex items-center justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => void handleShareInvite()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold bg-white/10 hover:bg-white/20 border border-[#2E2422] text-white transition-colors cursor-pointer"
                  >
                    {inviteCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                    ) : (
                      <Share2 className="w-3.5 h-3.5 text-[#FFE45C]" />
                    )}
                    {inviteCopied ? 'Invite copied' : 'Share invite'}
                  </button>
                </div>
              </div>

              <div className="relative rounded-2xl overflow-hidden border border-[#2E2422] h-[220px] sm:h-[270px]">
                <Avatar3DCanvas
                  config={avatarConfig}
                  className="w-full h-full"
                  interactive
                  includePedestal
                  autoSpin
                  backgroundColor="#8E3A7A"
                />
                <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#8E3A7A]/88 border border-[#2E2422] text-[11px] font-semibold text-white/90 truncate max-w-[60%]">
                  {displayName}
                </div>
                <button
                  type="button"
                  onClick={() => setCustomizerOpen(true)}
                  className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4] shadow-lg shadow-black/40 transition-colors cursor-pointer"
                >
                  <Palette className="w-3.5 h-3.5" />
                  Customize
                </button>
              </div>

              {isHost ? (
                <>
                  <button
                    type="button"
                    onClick={() => void handleHostStart()}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl font-display font-bold text-base bg-[#FFD84D] text-[#2E2422] border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#FFE066] transition-colors cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    Start Quiz ({players.length} {players.length === 1 ? 'player' : 'players'})
                  </button>
                  <div className="text-center text-[11px] text-white/80 -mt-1">
                    {players.length <= 1
                      ? 'Waiting for friends to join with your code'
                      : `${readyCount} of ${players.length} players ready`}
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => void togglePlayerReady(room.roomCode, user.uid, !(myPlayer?.isReady))}
                    className={`w-full py-3.5 px-5 rounded-xl font-display font-bold text-base transition-colors cursor-pointer ${
                      myPlayer?.isReady
                        ? 'bg-emerald-500 text-white hover:bg-emerald-400'
                        : 'bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4]'
                    }`}
                  >
                    {myPlayer?.isReady ? 'Ready! Waiting for host...' : 'Mark Ready'}
                  </button>
                  <div className="text-center text-[11px] text-white/80 -mt-1">
                    You can customize your character while you wait
                  </div>
                </>
              )}
            </div>

            {/* Room Details + Connected Players Roster */}
            <div className="lg:col-span-7 bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] px-4 py-5 md:p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-2">
                {settingsChips.map((chip) => {
                  const Icon = chip.icon;
                  return (
                    <span
                      key={chip.label}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#FFF6FB] border border-[#2E2422]/20 text-[11px] sm:text-xs font-semibold text-[#2E2422]/80"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#5B2BE0]" />
                      {chip.label}
                    </span>
                  );
                })}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-display font-bold text-base md:text-lg text-[#2E2422]">
                  <Users className="w-5 h-5 text-[#5B2BE0]" />
                  <span>Players in Lobby</span>
                </div>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#2E2422]/70">
                  {players.length} / 30
                </span>
              </div>

              {players.length === 0 ? (
                <div className="text-xs text-[#2E2422]/70">Waiting for players...</div>
              ) : (
                <div className="divide-y divide-[#2E2422]/12 md:divide-y-0 md:grid md:grid-cols-2 md:gap-3">
                  {players.map((p) => {
                    const isMe = p.playerId === user.uid;
                    return (
                      <div
                        key={p.playerId}
                        className={`flex items-center gap-3 py-3 md:p-3.5 md:rounded-2xl md:border ${
                          isMe
                            ? 'md:bg-[#FFE9F5] md:border-[#5B3CE6]/40'
                            : 'md:bg-[#FFF6FB] md:border-[#2E2422]/20'
                        }`}
                      >
                        <AvatarBadge config={p.avatarConfig} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 font-semibold text-[#2E2422] truncate">
                            <span className="truncate">{p.displayName}</span>
                            {p.isHost && <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                            {isMe && (
                              <span className="px-1.5 py-0.5 rounded-md bg-[#5B2BE0]/10 text-[#5B2BE0] text-[10px] font-bold shrink-0">
                                You
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-xs font-medium ${
                              p.isHost
                                ? 'text-amber-600'
                                : p.isReady
                                  ? 'text-emerald-600'
                                  : 'text-[#2E2422]/60'
                            }`}
                          >
                            {p.isHost ? 'Host' : p.isReady ? 'Ready' : 'Not ready yet'}
                          </div>
                        </div>
                        {!p.isHost && (
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-full border shrink-0 ${
                              p.isReady
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                                : 'bg-[#FFF6FB] border-[#2E2422]/20 text-[#2E2422]/40'
                            }`}
                            aria-hidden="true"
                          >
                            <Check className="w-4 h-4" />
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
        {customizerOverlay}
      </>
    );
  }

  // --- Create / Join Multiplayer Hub (Full-bleed mobile sections, card layout on desktop) ---
  return (
    <>
    <div className="max-w-5xl mx-auto md:px-6 py-5 md:py-8 bg-transparent">
      {showHeading && (
        <div className="px-4 md:px-0 mb-4 md:mb-6">
          <h2 className="font-display text-xl sm:text-3xl font-bold text-[#2E2422] tracking-tight">
            Multiplayer Rooms
          </h2>
          <p className="text-xs sm:text-sm text-[#2E2422]/70 mt-0.5 md:mt-1">
            Host a live Bible quiz with friends or join with a 6-character code.
          </p>
        </div>
      )}

      {!user && (
        <div className="mx-4 md:mx-0 rounded-2xl bg-[#FFE9F5] border border-[#2E2422] p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-[#2E2363]">
            Sign in with Google to host or join synchronized multiplayer rooms.
          </div>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl font-semibold text-sm bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4] transition-colors whitespace-nowrap shrink-0"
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
          <div className="bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] px-4 pb-5 md:p-6 space-y-3 border-b border-[#2E2422]/12">
            <div className="font-display font-bold text-base md:text-lg text-[#2E2422]">
              Join with Code
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="EX: G7K4P2"
                className="flex-1 min-w-0 px-4 py-3 md:py-2.5 rounded-xl bg-[#FFF6FB] border border-[#2E2422]/20 font-mono text-base font-bold tracking-widest uppercase text-[#2E2422] focus:outline-none focus:border-[#5B3CE6]"
              />
              <button
                type="button"
                disabled={busy || joinCode.trim().length < 6}
                onClick={() => void handleJoinCode(joinCode)}
                className="px-6 py-3 md:py-2.5 rounded-xl font-display font-bold text-sm bg-[#FFD84D] text-[#2E2422] border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#FFE066] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                Join
              </button>
            </div>
          </div>

          <div className="bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] pt-4 pb-2 md:p-6 border-b border-[#2E2422]/12">
            <div className="flex items-center justify-between px-4 md:px-0 mb-2 md:mb-3">
              <div className="font-display font-bold text-base text-[#2E2422]">Open Lobbies</div>
              {user && (
                <button
                  type="button"
                  onClick={() => void loadRooms()}
                  className="text-xs font-semibold text-[#5B2BE0] inline-flex items-center gap-1 hover:underline"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingRooms ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              )}
            </div>

            {!user ? (
              <div className="px-4 md:px-0 pb-3 md:pb-0 text-xs text-[#2E2422]/70">
                Sign in to browse open multiplayer rooms.
              </div>
            ) : openRooms.length === 0 ? (
              <div className="px-4 md:px-0 pb-3 md:pb-0 text-xs text-[#2E2422]/70">
                No open lobbies yet. Host one below to invite players!
              </div>
            ) : (
              <div className="divide-y divide-[#2E2422]/12 md:divide-y-0 md:space-y-2.5">
                {openRooms.map((r) => (
                  <button
                    key={r.roomCode}
                    type="button"
                    onClick={() => void handleJoinCode(r.roomCode)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3.5 md:p-3 md:rounded-xl bg-[linear-gradient(135deg,#FFF6B8_0%,#FFE9C9_35%,#FFD6EC_70%,#F7C6F0_100%)] md:border md:border-[#2E2422]/20 hover:border-[#5B3CE6] active:bg-[#FFF6FB] text-left transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#2E2422] truncate">
                        {r.topic} <span className="font-mono text-[#5B2BE0]">· {r.roomCode}</span>
                      </div>
                      <div className="text-xs text-[#2E2422]/70">
                        Host: {r.hostName} · {r.playerCount} players
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#2E2422]/45 md:hidden shrink-0" />
                    <ArrowRight className="w-4 h-4 text-[#5B2BE0] hidden md:block shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Create Room */}
        <div className="lg:col-span-7 lg:order-1 bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] px-4 pt-5 pb-2 md:p-6 space-y-4 md:space-y-5">
          <div className="flex items-center gap-2 font-display font-bold text-base md:text-lg text-[#2E2422]">
            <Plus className="w-5 h-5 text-[#5B2BE0]" />
            <span>Host a New Room</span>
          </div>

          <div className="grid grid-cols-2 gap-3 md:gap-4">
            <div>
              <label className="block text-[11px] sm:text-xs font-semibold text-[#2E2422]/70 mb-1.5">
                Topic
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as QuizTopic)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FFF6FB] border border-[#2E2422]/20 text-sm font-medium text-[#2E2422] focus:outline-none focus:border-[#5B3CE6]"
              >
                {QUIZ_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] sm:text-xs font-semibold text-[#2E2422]/70 mb-1.5">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as QuizDifficulty)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FFF6FB] border border-[#2E2422]/20 text-sm font-medium text-[#2E2422] focus:outline-none focus:border-[#5B3CE6]"
              >
                <option value="mixed">Mixed</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] sm:text-xs font-semibold text-[#2E2422]/70 mb-1.5">
                Questions
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FFF6FB] border border-[#2E2422]/20 text-sm font-medium text-[#2E2422] focus:outline-none focus:border-[#5B3CE6]"
              >
                <option value={5}>5 Questions</option>
                <option value={8}>8 Questions</option>
                <option value={10}>10 Questions</option>
                <option value={12}>12 Questions</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] sm:text-xs font-semibold text-[#2E2422]/70 mb-1.5">
                Timer
              </label>
              <select
                value={timePerQuestion}
                onChange={(e) => setTimePerQuestion(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FFF6FB] border border-[#2E2422]/20 text-sm font-medium text-[#2E2422] focus:outline-none focus:border-[#5B3CE6]"
              >
                <option value={15}>15 seconds</option>
                <option value={20}>20 seconds</option>
                <option value={30}>30 seconds</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs sm:text-sm text-[#2E2422]/80 cursor-pointer">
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
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 md:py-3 px-5 rounded-xl font-display font-bold text-base bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4] disabled:opacity-60 transition-colors"
          >
            <Plus className="w-5 h-5" />
            {busy ? 'Creating Room...' : 'Create Room'}
          </button>
        </div>
      </div>
    </div>
    {customizerOverlay}
    </>
  );
}
