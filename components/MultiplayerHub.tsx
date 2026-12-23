'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Check,
  Clock,
  Copy,
  Crown,
  Globe,
  ListChecks,
  Lock,
  LogOut,
  Palette,
  Play,
  Plus,
  RefreshCw,
  Share2,
  Sparkles,
  UserPlus,
  Users,
  X,
  ArrowRight,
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
  const [podiumPrevXp, setPodiumPrevXp] = useState<number | null>(null);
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
    setPodiumPrevXp(profile.totalScore);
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
        totalScore={profile?.totalScore}
        previousTotalScore={podiumPrevXp ?? undefined}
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

  // --- Active Room: Waiting Game Lobby ---
  if (room && room.status === 'lobby' && user) {
    const readyCount = players.filter((p) => p.isHost || p.isReady).length;
    const readyPct = players.length > 0 ? Math.round((readyCount / players.length) * 100) : 0;
    const totalSlots = Math.max(8, Math.ceil(players.length / 4) * 4);
    const emptySlots = Math.max(0, totalSlots - players.length);
    const settingsChips = [
      { icon: Sparkles, label: room.topic },
      { icon: ListChecks, label: `${room.questionCount} questions` },
      { icon: Clock, label: `${room.timePerQuestion}s timer` },
      { icon: room.isOpen ? Globe : Lock, label: room.isOpen ? 'Public room' : 'Private room' },
    ];
    return (
      <>
        <div className="relative min-h-[calc(100vh-56px)] md:min-h-[calc(100vh-72px)] lg:h-screen lg:max-h-screen overflow-hidden bg-[linear-gradient(160deg,#1B1148_0%,#3B1C7A_45%,#7A2A86_100%)] text-white">
          {/* Lobby stage lights */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -left-20 w-80 h-80 rounded-full bg-[#5B2BE0]/50 blur-3xl" />
            <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-[#FF5FA8]/30 blur-3xl" />
            <div className="absolute -bottom-28 left-1/3 w-80 h-80 rounded-full bg-[#FFD84D]/20 blur-3xl" />
            <div className="absolute top-10 left-1/4 w-2 h-2 rounded-full bg-[#FFE45C]/70" />
            <div className="absolute top-24 right-1/3 w-1.5 h-1.5 rounded-full bg-white/60" />
            <div className="absolute bottom-24 left-16 w-1.5 h-1.5 rounded-full bg-[#6EE7F9]/70" />
            <div className="absolute top-1/2 right-16 w-2 h-2 rounded-full bg-[#FFD84D]/60" />
          </div>

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5 lg:h-full lg:flex lg:flex-col lg:overflow-hidden">
            {/* Lobby Top Bar */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void handleLeave()}
                className="inline-flex items-center gap-1.5 px-3 py-2 sm:px-3.5 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-rose-500/80 border-2 border-white/25 text-white transition-colors shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                {isHost ? 'Close' : 'Leave'}
              </button>

              <div className="flex items-center gap-2 min-w-0">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
                <h1 className="font-display text-lg sm:text-2xl font-extrabold tracking-tight truncate drop-shadow-[0_2px_0_rgba(10,6,30,0.6)]">
                  Game Lobby
                </h1>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border-2 border-white/25 text-xs sm:text-sm font-bold shrink-0">
                <Users className="w-4 h-4 text-[#FFE45C]" />
                <span className="font-mono tabular-nums">{players.length}/30</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start min-w-0 lg:flex-1 lg:min-h-0 lg:items-stretch">
              {/* Left: Player Stage + Invite Code */}
              <div className="lg:col-span-5 xl:col-span-4 space-y-4 min-w-0 lg:min-h-0 lg:flex lg:flex-col">
                <div
                  className={`relative overflow-hidden md:rounded-3xl md:border-[3px] md:shadow-[0_6px_0_0_#0B0624] transition-colors min-w-0 lg:flex-1 lg:min-h-0 lg:flex lg:flex-col ${
                    myPlayer?.isReady || isHost ? 'md:border-[#FFD84D]' : 'md:border-[#0B0624]'
                  }`}
                >
                  <div className="relative h-[260px] sm:h-[320px] lg:h-auto lg:flex-1 lg:min-h-[220px] bg-[linear-gradient(180deg,#6B3BE6_0%,#2E1A6B_100%)]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 inset-x-0 h-24 bg-[radial-gradient(ellipse_at_center,rgba(255,216,77,0.35)_0%,transparent_70%)]"
                    />
                    <Avatar3DCanvas
                      config={avatarConfig}
                      className="relative w-full h-full"
                      interactive
                      includePedestal
                      autoSpin
                      backgroundColor="#3A1F86"
                    />
                    <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#1B1148]/80 border border-white/25 text-xs font-bold text-white max-w-[65%]">
                      <Crown className="w-3.5 h-3.5 text-[#FFE45C] shrink-0" />
                      <span className="truncate">{displayName}</span>
                      <span className="px-1.5 py-0.5 rounded-md bg-[#FFD84D] text-[#2E2422] text-[10px] font-extrabold shrink-0">
                        YOU
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCustomizerOpen(true)}
                      className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white/12 hover:bg-white/25 border-2 border-white/30 text-white backdrop-blur-sm transition-colors cursor-pointer"
                    >
                      <Palette className="w-3.5 h-3.5 text-[#FFE45C]" />
                      Customize
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#1B1148]/75 border border-white/20 text-[11px] font-semibold text-white/85 whitespace-nowrap">
                      Drag to rotate your explorer
                    </div>
                  </div>

                  {/* Ready / Start Action Area */}
                  <div className="p-4 space-y-3 md:bg-[#1B1148] md:border-t-[3px] md:border-[#0B0624] shrink-0">
                    {isHost ? (
                      <button
                        type="button"
                        onClick={() => void handleHostStart()}
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl font-display font-extrabold text-lg bg-[#FFD84D] text-[#2E2422] border-[3px] border-[#0B0624] shadow-[0_4px_0_#0B0624] hover:bg-[#FFE066] active:translate-y-0.5 active:shadow-[0_2px_0_#0B0624] transition-all cursor-pointer"
                      >
                        <Play className="w-5 h-5 fill-current" />
                        Start Quiz
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void togglePlayerReady(room.roomCode, user.uid, !(myPlayer?.isReady))}
                        className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl font-display font-extrabold text-lg border-[3px] border-[#0B0624] shadow-[0_4px_0_#0B0624] active:translate-y-0.5 active:shadow-[0_2px_0_#0B0624] transition-all cursor-pointer ${
                          myPlayer?.isReady
                            ? 'bg-emerald-400 text-[#062E1C] hover:bg-emerald-300'
                            : 'bg-[#FFD84D] text-[#2E2422] hover:bg-[#FFE066]'
                        }`}
                      >
                        <Check className="w-5 h-5" />
                        {myPlayer?.isReady ? 'Ready! Waiting for host' : 'Mark Ready'}
                      </button>
                    )}

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-white/80">
                        <span>{readyCount} of {players.length} ready</span>
                        <span>
                          {players.length <= 1
                            ? 'Waiting for friends to join'
                            : isHost
                              ? 'Start when you are ready'
                              : 'Host will start the quiz'}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-white/10 border border-white/15 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[linear-gradient(90deg,#34D399_0%,#FFE45C_100%)] transition-all duration-300"
                          style={{ width: `${readyPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Invite Code */}
                <div className="px-1 py-2 md:rounded-3xl md:bg-white/[0.08] md:border-2 md:border-white/20 md:p-4 flex items-center justify-between gap-3 min-w-0 shrink-0">
                  <div className="min-w-0">
                    <div className="text-[11px] uppercase tracking-[0.14em] font-bold text-[#FFE45C]">
                      Invite Code
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-2 mt-0.5 cursor-pointer group"
                      title="Copy room code"
                    >
                      <span className="font-mono text-2xl sm:text-3xl font-extrabold tracking-[0.2em] text-white group-hover:text-[#FFE45C] transition-colors">
                        {room.roomCode}
                      </span>
                      {copiedCode ? (
                        <Check className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-300 shrink-0" />
                      ) : (
                        <Copy className="w-4 h-4 sm:w-5 sm:h-5 text-white/60 group-hover:text-[#FFE45C] shrink-0" />
                      )}
                    </button>
                    <div className="text-[11px] text-white/65 mt-0.5">
                      {copiedCode ? 'Copied to clipboard!' : 'Tap the code to copy it for friends'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleShareInvite()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-[#FFD84D] text-[#2E2422] border-2 border-[#0B0624] shadow-[0_3px_0_#0B0624] hover:bg-[#FFE066] transition-colors shrink-0 cursor-pointer"
                  >
                    {inviteCopied ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Share2 className="w-4 h-4" />
                    )}
                    <span className="hidden sm:inline">{inviteCopied ? 'Copied' : 'Share'}</span>
                  </button>
                </div>
              </div>

              {/* Right: Player Slots Board */}
              <div className="lg:col-span-7 xl:col-span-8 p-0 md:rounded-3xl md:bg-[#120B35]/70 md:border-2 md:border-white/15 md:p-5 space-y-4 min-w-0 lg:min-h-0 lg:flex lg:flex-col lg:overflow-hidden">
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {settingsChips.map((chip) => {
                    const Icon = chip.icon;
                    return (
                      <span
                        key={chip.label}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.07] border border-white/15 text-[11px] sm:text-xs font-semibold text-white/90"
                      >
                        <Icon className="w-3.5 h-3.5 text-[#FFE45C]" />
                        {chip.label}
                      </span>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 font-display font-extrabold text-base sm:text-lg text-white">
                    <Users className="w-5 h-5 text-[#FFE45C]" />
                    <span>Player Slots</span>
                  </div>
                  <span className="font-mono text-xs sm:text-sm font-bold tabular-nums text-white/70">
                    {players.length} / 30 joined
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3 min-w-0 lg:flex-1 lg:min-h-0 lg:overflow-y-auto no-scrollbar lg:content-start pr-0.5">
                  {players.map((p) => {
                    const isMe = p.playerId === user.uid;
                    const slotColor = p.isHost
                      ? 'md:border-[#FFD84D] md:bg-[#FFD84D]/10'
                      : p.isReady
                        ? 'md:border-emerald-400/70 md:bg-emerald-400/[0.08]'
                        : 'md:border-white/15 md:bg-white/[0.05]';
                    return (
                      <div
                        key={p.playerId}
                        className={`relative py-3 px-1 md:p-3 md:rounded-2xl md:border-2 flex flex-col items-center text-center gap-2 transition-colors min-w-0 overflow-hidden ${
                          isMe
                            ? 'md:border-[#FFD84D] md:bg-[#FFD84D]/15 md:shadow-[0_0_18px_rgba(255,216,77,0.22)]'
                            : slotColor
                        }`}
                      >
                        {isMe && (
                          <span className="absolute top-0 right-0 md:top-1.5 md:right-1.5 px-1.5 py-0.5 rounded-md bg-[#FFD84D] text-[#2E2422] text-[9px] font-extrabold tracking-wide">
                            YOU
                          </span>
                        )}
                        <div
                          className={`relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full p-1 border-2 ${
                            p.isHost
                              ? 'border-[#FFD84D] bg-[#FFD84D]/20'
                              : p.isReady
                                ? 'border-emerald-400 bg-emerald-400/15'
                                : 'border-white/25 bg-white/10'
                          }`}
                        >
                          <AvatarBadge
                            config={p.avatarConfig}
                            size="md"
                            className="!w-full !h-full !rounded-full !border-0"
                          />
                          {p.isHost && (
                            <span className="absolute -top-2 -right-1 w-6 h-6 rounded-full bg-[#FFD84D] border-2 border-[#0B0624] flex items-center justify-center">
                              <Crown className="w-3.5 h-3.5 text-[#2E2422]" />
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 w-full">
                          <div className="text-xs sm:text-sm font-bold truncate text-white">
                            {p.displayName}
                          </div>
                          <div
                            className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.isHost
                                ? 'bg-[#FFD84D]/20 text-[#FFE45C]'
                                : p.isReady
                                  ? 'bg-emerald-400/20 text-emerald-300'
                                  : 'bg-white/10 text-white/60'
                            }`}
                          >
                            {p.isHost ? 'Host' : p.isReady ? 'Ready' : 'Not ready'}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {Array.from({ length: emptySlots }).map((_, i) => (
                    <button
                      key={`empty-${i}`}
                      type="button"
                      onClick={handleCopyCode}
                      title="Copy invite code"
                      className="p-2 sm:p-3 flex flex-col items-center justify-center text-center gap-2 min-h-[120px] md:min-h-[136px] min-w-0 overflow-hidden md:rounded-2xl md:border-2 md:border-dashed md:border-white/20 md:bg-white/[0.03] md:hover:border-[#FFD84D]/60 md:hover:bg-white/[0.06] transition-colors cursor-pointer"
                    >
                      <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-dashed border-white/25 flex items-center justify-center text-white/45">
                        <UserPlus className="w-6 h-6" />
                      </span>
                      <span className="text-[11px] font-semibold text-white/50 leading-tight">
                        Open slot<br />Tap to copy code
                      </span>
                    </button>
                  ))}
                </div>
              </div>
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
          <div className="bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] px-4 pt-5 pb-5 md:p-6 space-y-3 border-b border-[#2E2422]/12">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display font-bold text-base md:text-lg text-[#2E2422]">
                <ArrowRight className="w-4 h-4 text-[#5B2BE0]" />
                <span>Join with Code</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E2422]/55">
                6 characters
              </span>
            </div>
            <div className="flex gap-2 min-w-0">
              <input
                type="text"
                maxLength={6}
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                placeholder="G7K4P2"
                aria-label="Room code"
                className="flex-1 min-w-0 px-3 sm:px-4 py-3 md:py-2.5 rounded-xl bg-[#FFF6FB] border-2 border-[#2E2422]/20 font-mono text-base sm:text-lg font-bold tracking-[0.2em] sm:tracking-widest uppercase text-[#2E2422] focus:outline-none focus:border-[#5B3CE6] focus:ring-2 focus:ring-[#5B3CE6]/15"
              />
              <button
                type="button"
                disabled={busy || joinCode.trim().length < 6}
                onClick={() => void handleJoinCode(joinCode)}
                className="px-5 sm:px-6 py-3 md:py-2.5 rounded-xl font-display font-bold text-sm bg-[#FFD84D] text-[#2E2422] border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#FFE066] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                {busy ? 'Joining...' : 'Join'}
              </button>
            </div>
            <p className="text-[11px] text-[#2E2422]/60 leading-relaxed">
              Ask the host for the 6-character room code. You can join from any device.
            </p>
          </div>

          <div className="bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] pt-4 pb-3 md:p-6 border-b border-[#2E2422]/12">
            <div className="flex items-center justify-between gap-2 px-4 md:px-0 mb-2.5 md:mb-3">
              <div className="flex items-center gap-2 min-w-0">
                <div className="font-display font-bold text-base text-[#2E2422]">Open Lobbies</div>
                {user && openRooms.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FFE9F5] text-[#5B2BE0] text-[10px] font-mono font-bold tabular-nums shrink-0">
                    {openRooms.length}
                  </span>
                )}
              </div>
              {user && (
                <button
                  type="button"
                  onClick={() => void loadRooms()}
                  className="text-xs font-semibold text-[#5B2BE0] inline-flex items-center gap-1 hover:underline shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingRooms ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              )}
            </div>

            {!user ? (
              <div className="px-4 md:px-0 pb-2 md:pb-0 text-xs text-[#2E2422]/70">
                Sign in to browse open multiplayer rooms.
              </div>
            ) : openRooms.length === 0 ? (
              <div className="px-4 md:px-0 pb-2 md:pb-0 flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#FFF6FB] border border-[#2E2422]/12 text-[#5B2BE0] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </span>
                <div className="min-w-0 text-xs text-[#2E2422]/70 leading-relaxed">
                  {loadingRooms
                    ? 'Looking for open lobbies...'
                    : 'No open lobbies yet. Host a room to invite players!'}
                </div>
              </div>
            ) : (
              <div className="divide-y divide-[#2E2422]/10 md:divide-y-0 md:space-y-2.5">
                {openRooms.map((r) => (
                  <button
                    key={r.roomCode}
                    type="button"
                    disabled={busy}
                    onClick={() => void handleJoinCode(r.roomCode)}
                    className="w-full flex items-center gap-3 px-4 py-3 md:p-3 md:rounded-xl bg-transparent md:bg-[#FFF6FB] md:border-2 md:border-[#2E2422]/15 hover:bg-[#FFF6FB] md:hover:border-[#5B3CE6] active:bg-[#FFE9F5] text-left transition-colors min-w-0"
                  >
                    <span className="w-10 h-10 rounded-full bg-[#5B2BE0]/12 text-[#5B2BE0] flex items-center justify-center shrink-0 font-display font-extrabold text-base">
                      {(r.hostName || 'H').slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-[#2E2422] truncate">
                        {r.topic}
                      </div>
                      <div className="text-[11px] text-[#2E2422]/65 truncate">
                        Host {r.hostName}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[10px] font-semibold text-[#2E2422]/70">
                        <span className="font-mono text-[#5B2BE0] font-bold">{r.roomCode}</span>
                        <span>· {r.playerCount} players</span>
                        <span>· {r.questionCount} Q</span>
                        <span>· {r.timePerQuestion}s</span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFD84D] text-[#2E2422] text-[11px] font-extrabold border-2 border-[#2E2422] shadow-[0_2px_0_#2E2422] shrink-0">
                      Join
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Create Room */}
        <div className="lg:col-span-7 lg:order-1 bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] px-4 pt-5 pb-5 md:p-6 space-y-4 md:space-y-5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display font-bold text-base md:text-lg text-[#2E2422]">
              <Plus className="w-5 h-5 text-[#5B2BE0]" />
              <span>Host a New Room</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E2422]/55">
              Up to 30 players
            </span>
          </div>

          <div>
            <label
              htmlFor="room-topic"
              className="block text-[11px] sm:text-xs font-semibold text-[#2E2422]/70 mb-1.5"
            >
              Topic
            </label>
            <select
              id="room-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value as QuizTopic)}
              className="w-full min-w-0 px-3 py-2.5 rounded-xl bg-[#FFF6FB] border-2 border-[#2E2422]/20 text-sm font-semibold text-[#2E2422] focus:outline-none focus:border-[#5B3CE6]"
            >
              {QUIZ_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="text-[11px] sm:text-xs font-semibold text-[#2E2422]/70 mb-1.5">Difficulty</div>
            <div className="grid grid-cols-4 gap-1.5">
              {([
                { value: 'mixed', label: 'Mixed' },
                { value: 'easy', label: 'Easy' },
                { value: 'medium', label: 'Medium' },
                { value: 'hard', label: 'Hard' },
              ] as { value: QuizDifficulty; label: string }[]).map((d) => {
                const active = difficulty === d.value;
                return (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setDifficulty(d.value)}
                    aria-pressed={active}
                    className={`py-2 px-1 rounded-xl text-xs font-bold border-2 transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#5B2BE0] text-white border-[#2E2422] shadow-[0_2px_0_#2E2422]'
                        : 'bg-[#FFF6FB] text-[#2E2422]/80 border-[#2E2422]/15 hover:border-[#5B3CE6]/45'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-[11px] sm:text-xs font-semibold text-[#2E2422]/70 mb-1.5">Questions</div>
              <div className="grid grid-cols-4 gap-1.5">
                {[5, 8, 10, 12].map((n) => {
                  const active = questionCount === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setQuestionCount(n)}
                      aria-pressed={active}
                      className={`py-2 rounded-xl text-sm font-mono font-bold border-2 transition-colors ${
                        active
                          ? 'bg-[#FFD84D] text-[#2E2422] border-[#2E2422] shadow-[0_2px_0_#2E2422]'
                          : 'bg-[#FFF6FB] text-[#2E2422]/80 border-[#2E2422]/15 hover:border-[#5B3CE6]/45'
                      }`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-xs font-semibold text-[#2E2422]/70 mb-1.5">Timer per question</div>
              <div className="grid grid-cols-3 gap-1.5">
                {[15, 20, 30].map((n) => {
                  const active = timePerQuestion === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setTimePerQuestion(n)}
                      aria-pressed={active}
                      className={`py-2 rounded-xl text-sm font-mono font-bold border-2 transition-colors ${
                        active
                          ? 'bg-[#FFD84D] text-[#2E2422] border-[#2E2422] shadow-[0_2px_0_#2E2422]'
                          : 'bg-[#FFF6FB] text-[#2E2422]/80 border-[#2E2422]/15 hover:border-[#5B3CE6]/45'
                      }`}
                    >
                      {n}s
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs sm:text-sm text-[#2E2422]/80 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isOpenRoom}
              onChange={(e) => setIsOpenRoom(e.target.checked)}
              className="w-4 h-4 rounded accent-[#5B3CE6] shrink-0"
            />
            <span className="min-w-0">List publicly in Open Lobbies</span>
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
          <p className="text-[11px] text-[#2E2422]/60 text-center leading-relaxed">
            You can customize your explorer and share the room code in the lobby.
          </p>
        </div>
      </div>
    </div>
    {customizerOverlay}
    </>
  );
}
