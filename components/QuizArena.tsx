'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Crown,
  Diamond,
  FastForward,
  Flame,
  Headphones,
  Loader2,
  LogOut,
  Maximize,
  Minimize,
  Palette,
  Pause,
  RotateCcw,
  Scissors,
  Sparkles,
  Square,
  Target,
  Triangle,
  Trophy,
  Users,
  Vibrate,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import { calculateQuestionPoints } from '@/lib/questions';
import { getLocalizedQuestion } from '@/lib/questionTranslations';
import type { AppLanguage } from '@/lib/types';
import {
  getHapticsEnabled,
  getSoundEnabled,
  playClickSound,
  playCorrectSound,
  playLockInSound,
  playPowerUpSound,
  playRevealDrumrollSound,
  playRevealStingSound,
  playTickSound,
  playTimeUpSound,
  playWrongSound,
  setHapticsEnabled,
  setSoundEnabled,
  triggerHaptic,
} from '@/lib/sound';
import {
  fetchPhraseNarration,
  fetchQuestionNarration,
  fetchRepeatPhraseNarration,
  getBrowserCachedClipCount,
  getNarratorEnabled,
  getNarratorVoice,
  getPhraseText,
  getRepeatPhraseText,
  playNarrationToEnd,
  rollRepeatPhraseVariant,
  setNarratorEnabled,
  setNarratorVoice,
  speakTextWithBrowser,
  stopNarration,
  type FetchNarrationResult,
  type NarratorVoiceId,
} from '@/lib/ttsClient';
import type { AvatarConfig, BibleQuestion, RoomPlayerDoc } from '@/lib/types';
import { DEFAULT_AVATAR } from '@/lib/avatarConfig';
import AvatarBadge from './AvatarBadge';
import ConfettiCanvas, { type ConfettiVariant } from './ConfettiCanvas';
import FloatingXpPopups, { type FloatingPopupItem } from './FloatingXpPopups';
import NarratorControl from './NarratorControl';
import { useLanguage } from './LanguageProvider';

const Avatar3DCanvas = dynamic(() => import('./Avatar3DCanvas'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#161033]" />,
});

const ANSWER_STYLES = [
  {
    bg: 'bg-[#E11D48] hover:bg-[#BE123C] border-[#9F1239]',
    bar: 'bg-rose-400',
    label: 'A',
    icon: Triangle,
  },
  {
    bg: 'bg-[#2563EB] hover:bg-[#1D4ED8] border-[#1E40AF]',
    bar: 'bg-sky-400',
    label: 'B',
    icon: Diamond,
  },
  {
    bg: 'bg-[#059669] hover:bg-[#047857] border-[#065F46]',
    bar: 'bg-emerald-400',
    label: 'C',
    icon: Circle,
  },
  {
    bg: 'bg-[#D97706] hover:bg-[#B45309] border-[#92400E]',
    bar: 'bg-amber-400',
    label: 'D',
    icon: Square,
  },
];

const AUTO_NEXT_STORAGE_KEY = 'selahquest_auto_next_v1';
const AUTO_NEXT_DELAY_SEC = 4;

const REVEAL_BURST_PARTICLES = [
  { x: -120, y: -58, color: 'bg-amber-300', rot: 45, delay: 0 },
  { x: -84, y: -88, color: 'bg-emerald-300', rot: 120, delay: 0.03 },
  { x: -38, y: -96, color: 'bg-sky-300', rot: 25, delay: 0.06 },
  { x: 18, y: -104, color: 'bg-rose-300', rot: 75, delay: 0.02 },
  { x: 70, y: -90, color: 'bg-amber-400', rot: 155, delay: 0.05 },
  { x: 118, y: -62, color: 'bg-emerald-400', rot: 35, delay: 0.04 },
  { x: -145, y: 8, color: 'bg-violet-300', rot: 90, delay: 0.07 },
  { x: 145, y: 12, color: 'bg-sky-400', rot: 110, delay: 0.06 },
  { x: -108, y: 54, color: 'bg-rose-400', rot: 20, delay: 0.08 },
  { x: -46, y: 66, color: 'bg-amber-300', rot: 135, delay: 0.05 },
  { x: 48, y: 68, color: 'bg-emerald-300', rot: 65, delay: 0.07 },
  { x: 108, y: 52, color: 'bg-amber-200', rot: 15, delay: 0.04 },
];

interface RoundAnswer {
  choiceIdx: number;
  earned: number;
  isCorrect: boolean;
  doubled: boolean;
  prevStreak: number;
}

interface QuizArenaProps {
  modeLabel: string;
  questions: BibleQuestion[];
  timePerQuestion: number;
  avatarConfig?: AvatarConfig;
  displayName?: string;
  xpMultiplier?: number;
  onFinish?: (summary: { score: number; correctCount: number; totalQuestions: number }) => void;
  onExit: () => void;
  onOpenMultiplayerHub?: () => void;
  // Multiplayer synchronization props
  isMultiplayer?: boolean;
  roomCode?: string;
  isHost?: boolean;
  controlledIndex?: number;
  controlledPhase?: 'question' | 'reveal';
  roundStartedAtMs?: number;
  players?: RoomPlayerDoc[];
  currentUserId?: string;
  onMultiplayerAnswer?: (payload: {
    roundIndex: number;
    selectedIndex: number;
    isCorrect: boolean;
    earnedPoints: number;
    newTotalScore: number;
    newStreak: number;
    newCorrectCount: number;
  }) => void;
  onHostReveal?: () => void;
  onHostNext?: () => void;
  onHostEnd?: () => void;
  onOpenCustomizer?: () => void;
  // Focused play page: hide extra controls and show a full screen button.
  focusMode?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export default function QuizArena({
  modeLabel,
  questions,
  timePerQuestion,
  avatarConfig = DEFAULT_AVATAR,
  displayName = 'Explorer',
  xpMultiplier = 1,
  onFinish,
  onExit,
  onOpenMultiplayerHub,
  isMultiplayer = false,
  roomCode,
  isHost = false,
  controlledIndex = 0,
  controlledPhase = 'question',
  roundStartedAtMs = 0,
  players = [],
  currentUserId,
  onMultiplayerAnswer,
  onHostReveal,
  onHostNext,
  onHostEnd,
  onOpenCustomizer,
  focusMode = false,
  isFullscreen = false,
  onToggleFullscreen,
}: QuizArenaProps) {
  const { language } = useLanguage();
  const [localIndex, setLocalIndex] = useState(0);
  const [localPhase, setLocalPhase] = useState<'question' | 'reveal'>('question');
  const [answersByRound, setAnswersByRound] = useState<Record<number, RoundAnswer>>({});
  const [eliminatedByRound, setEliminatedByRound] = useState<Record<number, number[]>>({});
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeftByRound, setTimeLeftByRound] = useState<Record<number, number>>({});
  const [soundOn, setSoundOn] = useState(true);
  const [hapticsOn, setHapticsOn] = useState(true);
  const [fiftyFiftyUsed, setFiftyFiftyUsed] = useState(false);
  const [doublePointsUsed, setDoublePointsUsed] = useState(false);
  const [doubleActiveRound, setDoubleActiveRound] = useState<number | null>(null);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [confettiBurst, setConfettiBurst] = useState<{
    key: number;
    variant: ConfettiVariant;
    intensity: number;
  }>({ key: 0, variant: 'streak', intensity: 1 });
  const [floatingPopups, setFloatingPopups] = useState<FloatingPopupItem[]>([]);
  const [copiedCode, setCopiedCode] = useState(false);
  const [autoNext, setAutoNext] = useState(true);
  const [autoNextLeftByRound, setAutoNextLeftByRound] = useState<Record<number, number>>({});
  const [autoPausedRound, setAutoPausedRound] = useState<number | null>(null);
  const [narratorOn, setNarratorOn] = useState(true);
  const [narratorVoice, setNarratorVoiceState] = useState<NarratorVoiceId>('Kore');
  const [narratorPrefsReady, setNarratorPrefsReady] = useState(false);
  const [narratorStatus, setNarratorStatus] = useState<
    'idle' | 'loading' | 'playing' | 'blocked' | 'error'
  >('idle');
  const [narratorError, setNarratorError] = useState<string | null>(null);
  const [narratorSource, setNarratorSource] = useState<
    'local-cache' | 'server-cache' | 'generated' | null
  >(null);
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);
  const [savedClipsCount, setSavedClipsCount] = useState(0);
  const [narratorConfigured, setNarratorConfigured] = useState<boolean | null>(null);

  const finishedOnceRef = useRef(false);
  const autoRevealedRoundRef = useRef(-1);
  const autoAdvancedRoundRef = useRef(-1);
  const drumrollPlayedRoundRef = useRef(-1);
  const revealedSfxRoundRef = useRef(-1);
  const narratorReqIdRef = useRef(0);
  const popupCleanupTimersRef = useRef<number[]>([]);
  const lastTickRef = useRef<{ round: number; sec: number }>({
    round: -1,
    sec: timePerQuestion,
  });

  useEffect(() => {
    const timers = popupCleanupTimersRef.current;
    return () => {
      for (const id of timers) window.clearTimeout(id);
      narratorReqIdRef.current += 1;
      stopNarration();
    };
  }, []);

  const refreshClipCounts = useCallback(async () => {
    const localCount = await getBrowserCachedClipCount();
    let serverCount = 0;
    try {
      const resp = await fetch('/api/tts?mode=status');
      if (resp.ok) {
        const data = (await resp.json()) as { configured?: boolean; cachedCount?: number };
        if (typeof data.configured === 'boolean') {
          setNarratorConfigured(data.configured);
        }
        if (typeof data.cachedCount === 'number') {
          serverCount = data.cachedCount;
        }
      }
    } catch {
      // Ignore transient status fetch issues
    }
    setSavedClipsCount(Math.max(localCount, serverCount));
  }, []);

  const runNarration = useCallback(
    async (
      questionId: string,
      voice: NarratorVoiceId,
      lang: AppLanguage = 'en',
      withNextPhrase = false,
      questionText = '',
    ) => {
      const reqId = narratorReqIdRef.current + 1;
      narratorReqIdRef.current = reqId;
      stopNarration();
      setNarratorError(null);
      setNarratorSource(null);
      setNarratorStatus('loading');

      // Fetch one clip from the built-in voice. Return null when it is
      // unavailable (for example the daily quota is reached).
      const loadClip = async (
        loader: () => Promise<FetchNarrationResult>,
      ): Promise<FetchNarrationResult | null> => {
        try {
          return await loader();
        } catch {
          return null;
        }
      };

      // Play a built-in clip, or read the same words with the browser voice
      // only when that clip is missing.
      const playClip = async (
        clip: FetchNarrationResult | null,
        fallbackText: string,
      ): Promise<'ended' | 'blocked' | 'unsupported'> => {
        if (clip) {
          setNarratorStatus('playing');
          return playNarrationToEnd(clip.objectUrl);
        }
        if (!fallbackText) return 'unsupported';
        setNarratorStatus('playing');
        return speakTextWithBrowser(fallbackText, lang);
      };

      // Load each clip up front; a missing clip must not hide the cached ones.
      const questionClip = await loadClip(() =>
        fetchQuestionNarration(questionId, voice, lang),
      );
      if (reqId !== narratorReqIdRef.current) return;
      const phraseClip = withNextPhrase
        ? await loadClip(() => fetchPhraseNarration('next-question', voice, lang))
        : null;
      if (reqId !== narratorReqIdRef.current) return;
      const repeatVariant = rollRepeatPhraseVariant();
      const repeatClip = await loadClip(() =>
        fetchRepeatPhraseNarration(voice, lang, repeatVariant),
      );
      if (reqId !== narratorReqIdRef.current) return;

      if (questionClip) {
        setNarratorSource(questionClip.source);
      }
      if (
        [questionClip, phraseClip, repeatClip].some((c) => c?.source === 'generated')
      ) {
        void refreshClipCounts();
      }

      const firstPass = await playClip(
        withNextPhrase ? phraseClip : null,
        withNextPhrase ? getPhraseText('next-question', lang) : '',
      );
      if (reqId !== narratorReqIdRef.current) return;
      if (firstPass === 'blocked') {
        setNarratorStatus('blocked');
        return;
      }

      const questionPass = await playClip(questionClip, questionText);
      if (reqId !== narratorReqIdRef.current) return;
      if (questionPass === 'blocked') {
        setNarratorStatus('blocked');
        return;
      }

      // Read the question again, after a rolled repeat phrase.
      const repeatState = await playClip(
        repeatClip,
        getRepeatPhraseText(lang, repeatVariant),
      );
      if (reqId !== narratorReqIdRef.current) return;
      if (repeatState === 'blocked') {
        setNarratorStatus('blocked');
        return;
      }

      const secondPass = await playClip(questionClip, questionText);
      if (reqId !== narratorReqIdRef.current) return;
      if (secondPass === 'blocked') {
        setNarratorStatus('blocked');
        return;
      }
      if (questionPass === 'unsupported' && secondPass === 'unsupported') {
        setNarratorError('Could not load voice narration right now.');
        setNarratorStatus('error');
      } else {
        setNarratorStatus('idle');
      }
    },
    [refreshClipCounts],
  );

  const triggerRoundCelebration = useCallback(
    (earned: number, newStreak: number, doubled: boolean) => {
      const roundKey = Date.now() + Math.floor(Math.random() * 1000);
      const nextItems: FloatingPopupItem[] = [
        {
          id: `xp-${roundKey}`,
          label: `+${earned.toLocaleString()} XP`,
          sublabel: doubled ? '2× Power-Up' : xpMultiplier > 1 ? `${xpMultiplier.toFixed(xpMultiplier % 1 === 0 ? 1 : 2)}× Boost` : undefined,
          tone: doubled ? 'boost' : 'xp',
        },
      ];

      if (newStreak >= 3) {
        const title =
          newStreak >= 7
            ? 'LEGENDARY!'
            : newStreak >= 5
              ? 'ON FIRE!'
              : 'HOT STREAK!';
        nextItems.push({
          id: `streak-${roundKey}`,
          label: `${newStreak} IN A ROW`,
          sublabel: title,
          tone: 'streak',
        });
        setConfettiBurst((prev) => ({
          key: prev.key + 1,
          variant: 'streak',
          intensity: newStreak >= 7 ? 1.65 : newStreak >= 5 ? 1.35 : 1,
        }));
      }

      setFloatingPopups((prev) => [...prev.slice(-2), ...nextItems]);
      const ids = nextItems.map((i) => i.id);
      const clearId = window.setTimeout(() => {
        setFloatingPopups((prev) => prev.filter((item) => !ids.includes(item.id)));
      }, 2500);
      popupCleanupTimersRef.current.push(clearId);
    },
    [xpMultiplier],
  );

  const activeIndex = isMultiplayer ? controlledIndex : localIndex;
  const activePhase = isMultiplayer ? controlledPhase : localPhase;
  const currentQ = questions[activeIndex];
  const currentAnswer = answersByRound[activeIndex];
  const selectedIndex = currentAnswer ? currentAnswer.choiceIdx : null;
  const lastEarned = currentAnswer ? currentAnswer.earned : 0;
  const isDoubleActive = doubleActiveRound === activeIndex;
  const eliminated = useMemo(
    () => eliminatedByRound[activeIndex] ?? [],
    [eliminatedByRound, activeIndex],
  );
  const timeLeft = timeLeftByRound[activeIndex] ?? timePerQuestion;

  const submitAnswer = useCallback(
    (choiceIdx: number) => {
      if (!currentQ || activePhase !== 'question' || selectedIndex !== null) return;
      const isCorrect = choiceIdx === currentQ.correctIndex;
      const nextStreak = isCorrect ? streak + 1 : 0;
      const baseEarned = calculateQuestionPoints(isCorrect, timeLeft, timePerQuestion, nextStreak);
      const streakScaled = Math.round(baseEarned * Math.max(1, xpMultiplier));
      const earned = isCorrect && isDoubleActive ? streakScaled * 2 : streakScaled;
      const nextScore = score + earned;
      const nextCorrect = correctCount + (isCorrect ? 1 : 0);

      setAnswersByRound((prev) => ({
        ...prev,
        [activeIndex]: {
          choiceIdx,
          earned,
          isCorrect,
          doubled: isDoubleActive,
          prevStreak: streak,
        },
      }));
      setScore(nextScore);
      setStreak(nextStreak);
      setCorrectCount(nextCorrect);

      if (isMultiplayer) {
        // Stay suspenseful! Play neutral lock-in chime; reveal sound & avatar cheer happen once everyone answers
        playLockInSound();
        onMultiplayerAnswer?.({
          roundIndex: activeIndex,
          selectedIndex: choiceIdx,
          isCorrect,
          earnedPoints: earned,
          newTotalScore: nextScore,
          newStreak: nextStreak,
          newCorrectCount: nextCorrect,
        });
      } else {
        if (isCorrect) {
          setCelebrateKey((k) => k + 1);
          triggerRoundCelebration(earned, nextStreak, isDoubleActive);
        }
        playRevealStingSound();
        if (isCorrect) playCorrectSound(nextStreak);
        else if (choiceIdx === -1) playTimeUpSound();
        else playWrongSound();
        setLocalPhase('reveal');
      }
    },
    [
      currentQ,
      activePhase,
      selectedIndex,
      streak,
      timeLeft,
      timePerQuestion,
      isDoubleActive,
      xpMultiplier,
      score,
      correctCount,
      isMultiplayer,
      onMultiplayerAnswer,
      activeIndex,
      triggerRoundCelebration,
    ],
  );

  const handleNext = useCallback(() => {
    if (isMultiplayer) {
      onHostNext?.();
      return;
    }
    if (localIndex + 1 >= questions.length) {
      if (!finishedOnceRef.current) {
        finishedOnceRef.current = true;
        onFinish?.({ score, correctCount, totalQuestions: questions.length });
      }
      return;
    }
    setLocalIndex((i) => i + 1);
    setLocalPhase('question');
  }, [
    isMultiplayer,
    onHostNext,
    localIndex,
    questions.length,
    onFinish,
    score,
    correctCount,
  ]);

  // Real-time countdown timer (synced to roundStartedAtMs in multiplayer)
  useEffect(() => {
    if (!currentQ || activePhase !== 'question') return;

    const timer = window.setInterval(() => {
      let remaining = timePerQuestion;
      if (isMultiplayer && roundStartedAtMs > 0) {
        const elapsed = (Date.now() - roundStartedAtMs) / 1000;
        remaining = Math.max(0, timePerQuestion - elapsed);
        setTimeLeftByRound((prev) => ({ ...prev, [activeIndex]: remaining }));
      } else {
        setTimeLeftByRound((prev) => {
          const current = prev[activeIndex] ?? timePerQuestion;
          remaining = Math.max(0, current - 0.1);
          return { ...prev, [activeIndex]: remaining };
        });
      }

      const whole = Math.ceil(remaining);
      if (
        whole > 0 &&
        whole <= 5 &&
        (lastTickRef.current.round !== activeIndex || whole < lastTickRef.current.sec)
      ) {
        lastTickRef.current = { round: activeIndex, sec: whole };
        playTickSound(whole);
      }

      if (remaining <= 0) {
        window.clearInterval(timer);
        if (selectedIndex === null) {
          submitAnswer(-1);
        }
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [
    currentQ,
    activePhase,
    activeIndex,
    isMultiplayer,
    roundStartedAtMs,
    timePerQuestion,
    selectedIndex,
    submitAnswer,
  ]);

  // Restore saved Auto-Next, sound, haptic, and voice narrator preferences without hydration mismatch
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setSoundOn(getSoundEnabled());
      setHapticsOn(getHapticsEnabled());
      setNarratorOn(getNarratorEnabled());
      setNarratorVoiceState(getNarratorVoice());
      setNarratorPrefsReady(true);
      void refreshClipCounts();
      try {
        const stored = window.localStorage.getItem(AUTO_NEXT_STORAGE_KEY);
        if (stored === '0') setAutoNext(false);
        else if (stored === '1') setAutoNext(true);
      } catch {
        // Ignore storage restrictions
      }
    });
    return () => {
      active = false;
    };
  }, [refreshClipCounts]);

  const canControlFlow = !isMultiplayer || isHost;
  const autoNextRemaining = autoNextLeftByRound[activeIndex] ?? AUTO_NEXT_DELAY_SEC;
  const isAutoNextActive =
    activePhase === 'reveal' &&
    autoNext &&
    canControlFlow &&
    autoPausedRound !== activeIndex;

  // Multiplayer synchronized suspense drumroll & auto-reveal ONLY once all players answer (or timer hits 0)
  const answeredCountForEffect = isMultiplayer
    ? players.filter((p) => p.answeredRound === activeIndex).length
    : 0;
  const allAnsweredForEffect =
    isMultiplayer && players.length > 0 && answeredCountForEffect >= players.length;

  useEffect(() => {
    if (!isMultiplayer || activePhase !== 'question') return;
    if (!allAnsweredForEffect && timeLeft > 0) return;

    // Play rising suspense swell for EVERY player right as the last answer locks in
    if (drumrollPlayedRoundRef.current !== activeIndex) {
      drumrollPlayedRoundRef.current = activeIndex;
      playRevealDrumrollSound();
    }

    if (!isHost || !onHostReveal || autoRevealedRoundRef.current === activeIndex) {
      return;
    }

    const delayMs = allAnsweredForEffect ? 950 : 1200;
    const timeout = window.setTimeout(() => {
      if (autoRevealedRoundRef.current !== activeIndex) {
        autoRevealedRoundRef.current = activeIndex;
        onHostReveal();
      }
    }, delayMs);

    return () => window.clearTimeout(timeout);
  }, [
    isMultiplayer,
    isHost,
    activePhase,
    onHostReveal,
    activeIndex,
    allAnsweredForEffect,
    timeLeft,
  ]);

  // Synchronized multiplayer reveal sound effects (plays simultaneously for all players when phase flips to reveal)
  useEffect(() => {
    if (!isMultiplayer || activePhase !== 'reveal' || !currentQ) return;
    if (revealedSfxRoundRef.current === activeIndex) return;
    revealedSfxRoundRef.current = activeIndex;

    playRevealStingSound();
    const tId = window.setTimeout(() => {
      if (currentAnswer?.isCorrect) {
        playCorrectSound(streak);
        triggerRoundCelebration(currentAnswer.earned, streak, currentAnswer.doubled);
      } else if (!currentAnswer || currentAnswer.choiceIdx === -1) {
        playTimeUpSound();
      } else {
        playWrongSound();
      }
    }, 150);
    return () => window.clearTimeout(tId);
  }, [
    isMultiplayer,
    activePhase,
    currentQ,
    activeIndex,
    currentAnswer,
    streak,
    triggerRoundCelebration,
  ]);

  // Auto-advance countdown during reveal phase
  useEffect(() => {
    if (!isAutoNextActive || !currentQ) return;

    const startRemaining = autoNextLeftByRound[activeIndex] ?? AUTO_NEXT_DELAY_SEC;
    if (startRemaining <= 0) {
      if (autoAdvancedRoundRef.current !== activeIndex) {
        autoAdvancedRoundRef.current = activeIndex;
        handleNext();
      }
      return;
    }

    const endAt = Date.now() + startRemaining * 1000;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Number(((endAt - Date.now()) / 1000).toFixed(2)));
      setAutoNextLeftByRound((prev) => ({ ...prev, [activeIndex]: remaining }));

      if (remaining <= 0 && autoAdvancedRoundRef.current !== activeIndex) {
        autoAdvancedRoundRef.current = activeIndex;
        window.clearInterval(interval);
        handleNext();
      }
    }, 100);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAutoNextActive, currentQ, activeIndex, handleNext]);

  const toggleAutoNext = () => {
    playClickSound();
    setAutoNext((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(AUTO_NEXT_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
    setAutoPausedRound(null);
  };

  const currentQuestionId = currentQ?.id ?? '';
  const localizedQ = useMemo(() => {
    if (!currentQ) return null;
    const loc = getLocalizedQuestion(currentQ, language);
    return {
      ...currentQ,
      question: loc.question,
      options: loc.options,
      explanation: loc.explanation,
      topicLabel: loc.topicLabel,
      difficultyLabel: loc.difficultyLabel,
    };
  }, [currentQ, language]);

  // Auto-read each question using cached Google AI Studio TTS voices
  useEffect(() => {
    if (!narratorPrefsReady || !currentQuestionId) return;

    if (activePhase !== 'question' || !narratorOn) {
      narratorReqIdRef.current += 1;
      stopNarration();
      queueMicrotask(() => {
        setNarratorStatus('idle');
      });
      return;
    }

    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        void runNarration(
          currentQuestionId,
          narratorVoice,
          language,
          activeIndex > 0,
          localizedQ?.question ?? currentQ?.question ?? '',
        );
      }
    });

    return () => {
      cancelled = true;
      narratorReqIdRef.current += 1;
      stopNarration();
    };
  }, [
    narratorPrefsReady,
    currentQuestionId,
    activePhase,
    narratorOn,
    narratorVoice,
    runNarration,
    language,
    activeIndex,
    localizedQ?.question,
    currentQ?.question,
  ]);

  const toggleNarrator = useCallback(() => {
    setNarratorOn((prev) => {
      const next = !prev;
      setNarratorEnabled(next);
      if (!next) {
        narratorReqIdRef.current += 1;
        stopNarration();
        setNarratorStatus('idle');
      }
      playClickSound();
      return next;
    });
  }, []);

  const handleSelectVoice = useCallback((nextVoice: NarratorVoiceId) => {
    setNarratorVoice(nextVoice);
    setNarratorVoiceState(nextVoice);
    setVoiceMenuOpen(false);
    playClickSound();
    if (!narratorOn) {
      setNarratorEnabled(true);
      setNarratorOn(true);
    }
  }, [narratorOn]);

  const handleListenButton = useCallback(() => {
    if (!currentQuestionId) return;
    if (narratorStatus === 'playing' || narratorStatus === 'loading') {
      narratorReqIdRef.current += 1;
      stopNarration();
      setNarratorStatus('idle');
      return;
    }
    void runNarration(
      currentQuestionId,
      narratorVoice,
      language,
      activeIndex > 0,
      localizedQ?.question ?? currentQ?.question ?? '',
    );
  }, [
    currentQuestionId,
    narratorStatus,
    narratorVoice,
    runNarration,
    language,
    activeIndex,
    localizedQ?.question,
    currentQ?.question,
  ]);

  const handleExitArena = useCallback(() => {
    narratorReqIdRef.current += 1;
    stopNarration();
    onExit();
  }, [onExit]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) {
      playClickSound();
    } else {
      triggerHaptic(10);
    }
  };

  const toggleHaptics = () => {
    const next = !hapticsOn;
    setHapticsEnabled(next);
    setHapticsOn(next);
    if (next) {
      triggerHaptic(22, true);
    }
    playClickSound();
  };

  // Keyboard shortcuts: 1-4 answer, Enter/Space advance
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (activePhase === 'question' && selectedIndex === null) {
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx >= 0 && !eliminated.includes(idx)) {
          submitAnswer(idx);
        }
      } else if (activePhase === 'reveal' && (e.key === 'Enter' || e.key === ' ')) {
        if (!isMultiplayer) {
          e.preventDefault();
          autoAdvancedRoundRef.current = activeIndex;
          handleNext();
        } else if (isHost) {
          e.preventDefault();
          autoAdvancedRoundRef.current = activeIndex;
          onHostNext?.();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    activePhase,
    selectedIndex,
    eliminated,
    submitAnswer,
    isMultiplayer,
    handleNext,
    activeIndex,
    isHost,
    onHostNext,
  ]);

  const handleFiftyFifty = () => {
    if (fiftyFiftyUsed || !currentQ || activePhase !== 'question' || selectedIndex !== null) {
      return;
    }
    playPowerUpSound();
    const wrong = [0, 1, 2, 3].filter((i) => i !== currentQ.correctIndex);
    wrong.sort(() => Math.random() - 0.5);
    setEliminatedByRound((prev) => ({
      ...prev,
      [activeIndex]: wrong.slice(0, 2),
    }));
    setFiftyFiftyUsed(true);
  };

  const handleDoublePoints = () => {
    if (doublePointsUsed || !currentQ || activePhase !== 'question' || selectedIndex !== null) {
      return;
    }
    playPowerUpSound();
    setDoubleActiveRound(activeIndex);
    setDoublePointsUsed(true);
  };

  const handleCopyRoomCode = () => {
    if (!roomCode) return;
    void navigator.clipboard?.writeText(roomCode);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  if (!currentQ) {
    return null;
  }

  // In multiplayer, hide this round's score/streak delta until all players answer and reveal happens
  const hideCurrentRoundResult =
    isMultiplayer && activePhase === 'question' && currentAnswer !== undefined;
  const displayScore = hideCurrentRoundResult ? score - currentAnswer.earned : score;
  const displayStreak = hideCurrentRoundResult ? currentAnswer.prevStreak : streak;
  const displayCorrect = hideCurrentRoundResult
    ? correctCount - (currentAnswer.isCorrect ? 1 : 0)
    : correctCount;
  const totalAnsweredDisplay = hideCurrentRoundResult
    ? Math.max(0, Object.keys(answersByRound).length - 1)
    : Object.keys(answersByRound).length;
  const accuracyPct =
    totalAnsweredDisplay > 0 ? Math.round((displayCorrect / totalAnsweredDisplay) * 100) : 0;
  const streakMultiplier = (1 + Math.min(displayStreak, 5) * 0.2).toFixed(1);
  const timePct = Math.max(0, Math.min(100, (timeLeft / Math.max(1, timePerQuestion)) * 100));
  const timerColorHex = timePct > 45 ? '#10B981' : timePct > 20 ? '#F59E0B' : '#F43F5E';
  const timerBarClass =
    timePct > 45 ? 'bg-emerald-400' : timePct > 20 ? 'bg-amber-400' : 'bg-rose-500';
  const answeredPlayers = isMultiplayer
    ? players.filter((p) => p.answeredRound === activeIndex)
    : [];
  const answeredCount = answeredPlayers.length;
  const remainingPlayersCount = isMultiplayer ? Math.max(0, players.length - answeredCount) : 0;
  const allAnswered = isMultiplayer && players.length > 0 && answeredCount >= players.length;
  const canHostRevealNow = !isMultiplayer || allAnswered || timeLeft <= 0;
  const isCorrectSelection = selectedIndex === currentQ.correctIndex;
  const myRank =
    isMultiplayer && currentUserId
      ? players.findIndex((p) => p.playerId === currentUserId) + 1
      : 0;
  const avatarCelebrateTrigger = isMultiplayer
    ? activePhase === 'reveal' && isCorrectSelection
      ? activeIndex + 100
      : 0
    : celebrateKey;

  return (
    <div
      className={`${
        focusMode
          ? 'min-h-screen'
          : 'min-h-[calc(100vh-56px)] md:min-h-[calc(100vh-72px)]'
      } bg-[#1B1538] text-white px-3 sm:px-6 py-3 sm:py-7`}
    >
      <ConfettiCanvas
        triggerKey={confettiBurst.key}
        variant={confettiBurst.variant}
        intensity={confettiBurst.intensity}
      />
      <FloatingXpPopups items={floatingPopups} />
      <div className="max-w-7xl mx-auto flex flex-col gap-3 sm:gap-5">
        {/* Top Arena Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={handleExitArena}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-indigo-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {focusMode ? (
                <span>Exit</span>
              ) : (
                <>
                  <span className="hidden sm:inline">Exit Arena</span>
                  <span className="sm:hidden">Exit</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-indigo-200 min-w-0">
              {!focusMode && (
                <>
                  <span className="font-display font-bold text-white truncate max-w-[115px] sm:max-w-none">
                    {modeLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                {activeIndex + 1}/{questions.length}
              </span>
            </div>

            {isMultiplayer && roomCode && (
              <button
                type="button"
                onClick={handleCopyRoomCode}
                title="Copy room code"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-xs font-mono font-bold tracking-wider text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{roomCode}</span>
                {copiedCode ? (
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-indigo-200" />
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {isMultiplayer && onOpenCustomizer && (
              <button
                type="button"
                onClick={onOpenCustomizer}
                title="Customize character"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Customize</span>
              </button>
            )}
            {!isMultiplayer && !focusMode && onOpenMultiplayerHub && (
              <button
                type="button"
                onClick={onOpenMultiplayerHub}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                Host / Join Room
              </button>
            )}
            {!focusMode && canControlFlow && (
              <button
                type="button"
                onClick={toggleAutoNext}
                aria-pressed={autoNext}
                title={
                  autoNext
                    ? 'Auto-next question is on (click to turn off)'
                    : 'Auto-next question is off (click to turn on)'
                }
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  autoNext
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300 hover:bg-emerald-500/30'
                    : 'bg-white/10 border-white/10 text-indigo-200 hover:bg-white/20'
                }`}
              >
                <FastForward className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Auto-Next {autoNext ? 'On' : 'Off'}</span>
                <span className="sm:hidden">{autoNext ? 'Auto' : 'Manual'}</span>
              </button>
            )}
            <NarratorControl
              enabled={narratorOn}
              voice={narratorVoice}
              open={voiceMenuOpen}
              savedClipsCount={savedClipsCount}
              configured={narratorConfigured}
              onToggleOpen={() => setVoiceMenuOpen((o) => !o)}
              onClose={() => setVoiceMenuOpen(false)}
              onToggleEnabled={toggleNarrator}
              onSelectVoice={handleSelectVoice}
            />
            {!focusMode && (
              <button
                type="button"
                onClick={toggleHaptics}
                aria-label={hapticsOn ? 'Disable vibration feedback' : 'Enable vibration feedback'}
                aria-pressed={hapticsOn}
                title={hapticsOn ? 'Vibration feedback on' : 'Vibration feedback off'}
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  hapticsOn
                    ? 'bg-amber-400/18 border-amber-300/45 text-amber-300 hover:bg-amber-400/28'
                    : 'bg-white/10 border-transparent text-indigo-200/60 hover:bg-white/20'
                }`}
              >
                <Vibrate className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
              aria-pressed={soundOn}
              title={soundOn ? 'Sound effects on' : 'Sound effects muted'}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                soundOn
                  ? 'bg-white/10 border-white/10 text-white hover:bg-white/20'
                  : 'bg-white/10 border-transparent text-indigo-200/60 hover:bg-white/20'
              }`}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
                aria-pressed={isFullscreen}
                title={isFullscreen ? 'Exit full screen' : 'Full screen'}
                className="p-2 rounded-xl border border-white/10 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Segmented Round Progress Track */}
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${questions.length}, minmax(0, 1fr))` }}>
          {questions.map((q, i) => {
            const ans = answersByRound[i];
            const isLockedPending =
              isMultiplayer && activePhase === 'question' && i === activeIndex && Boolean(ans);
            let segClass = 'bg-white/12';
            if (isLockedPending) segClass = 'bg-sky-400';
            else if (ans?.isCorrect) segClass = 'bg-emerald-400';
            else if (ans && !ans.isCorrect) segClass = 'bg-rose-500';
            else if (i === activeIndex) segClass = 'bg-amber-400';
            return (
              <div
                key={q.id}
                className={`h-2 rounded-full transition-colors duration-200 ${segClass}`}
              />
            );
          })}
        </div>

        {/* Main 2-Zone Arena Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
          {/* Left / Center Primary Quiz Stage */}
          <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-3 sm:gap-4">
            {/* Live Timer Dial + Score Counter Telemetry Bar */}
            <div className="rounded-2xl bg-[#241C4A] border border-white/10 px-3 py-2.5 sm:p-4 flex items-center justify-between gap-2 sm:gap-4">
              {/* Real-time CSS conic countdown dial */}
              <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
                <div
                  className="relative w-11 h-11 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    background: `conic-gradient(${timerColorHex} ${timePct * 3.6}deg, rgba(255,255,255,0.12) 0deg)`,
                  }}
                >
                  <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-[#1B1538] flex items-center justify-center font-mono text-sm sm:text-lg font-bold tabular-nums text-white">
                    {activePhase === 'reveal' ? '0' : Math.ceil(timeLeft)}
                  </div>
                </div>
                <div className="hidden sm:block">
                  <div className="text-xs font-medium text-indigo-200/80 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-300" />
                    <span>{activePhase === 'reveal' ? 'Round closed' : 'Time remaining'}</span>
                  </div>
                  <div className="text-sm font-mono font-bold tabular-nums text-white mt-0.5">
                    {isMultiplayer
                      ? `${answeredCount} of ${players.length} locked in`
                      : `${timePerQuestion}s rapid round`}
                  </div>
                </div>
              </div>

              {/* Score, Streak Multiplier & Accuracy Counters */}
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:bg-white/6 sm:border sm:border-white/10 text-center sm:text-left">
                  <div className="text-[10px] sm:text-[11px] text-indigo-200/80 flex items-center justify-center sm:justify-start gap-1">
                    <Flame className="w-3 h-3 text-amber-400" />
                    <span>Streak</span>
                  </div>
                  <div className="font-mono text-sm sm:text-lg font-bold tabular-nums text-amber-300 leading-tight">
                    {displayStreak}{' '}
                    <span className="hidden sm:inline text-xs text-indigo-200">
                      ({streakMultiplier}x)
                    </span>
                  </div>
                </div>

                <div className="px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:bg-white/6 sm:border sm:border-white/10 text-center sm:text-left">
                  <div className="text-[10px] sm:text-[11px] text-indigo-200/80 flex items-center justify-center sm:justify-start gap-1">
                    <Target className="w-3 h-3 text-emerald-400" />
                    <span>Acc</span>
                  </div>
                  <div className="font-mono text-sm sm:text-lg font-bold tabular-nums text-white leading-tight">
                    {accuracyPct}%
                  </div>
                </div>

                <div className="relative px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#5B3CE6] border border-indigo-400/40 min-w-[78px] sm:min-w-[116px] text-right sm:text-left">
                  <div className="text-[10px] sm:text-[11px] text-indigo-100/85 flex items-center justify-end sm:justify-start gap-1">
                    <Trophy className="w-3 h-3 text-amber-300" />
                    <span>Score</span>
                    {xpMultiplier > 1 && (
                      <span className="font-mono font-bold text-amber-300 ml-0.5">
                        {xpMultiplier.toFixed(xpMultiplier % 1 === 0 ? 1 : 2)}×
                      </span>
                    )}
                  </div>
                  <motion.div
                    key={displayScore}
                    initial={{ scale: 1.18 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                    className="font-mono text-base sm:text-xl font-bold tabular-nums text-white leading-tight"
                  >
                    {displayScore.toLocaleString()}
                  </motion.div>

                  <AnimatePresence>
                    {activePhase === 'reveal' && lastEarned > 0 && (
                      <motion.div
                        key={`delta-${activeIndex}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: -20 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                        className="absolute -top-2 right-2 text-xs font-mono font-bold text-amber-300 whitespace-nowrap"
                      >
                        +{lastEarned.toLocaleString()}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Smooth Draining Linear Timer Bar */}
            <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full transition-all duration-100 ${timerBarClass}`}
                style={{ width: activePhase === 'reveal' ? '0%' : `${timePct}%` }}
              />
            </div>

            {/* Elevated Question Stage */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentQ.id}-${activeIndex}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl sm:rounded-3xl sm:bg-[#261E4F] sm:border sm:border-white/12 px-2 py-4 sm:p-9 text-center space-y-3 sm:space-y-5"
              >
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-indigo-200/85">
                  <span>{localizedQ?.topicLabel ?? currentQ.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{localizedQ?.difficultyLabel ?? currentQ.difficulty}</span>
                  {isDoubleActive && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-300 font-semibold">Double points active</span>
                    </>
                  )}
                </div>

                <h2 className="font-display text-xl sm:text-3xl md:text-4xl font-bold text-white leading-snug max-w-3xl mx-auto text-balance">
                  {localizedQ?.question ?? currentQ.question}
                </h2>

                {/* Voice Narrator Listen / Replay Control */}
                <div className="flex flex-col items-center gap-1.5 pt-0.5">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleListenButton}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                        narratorStatus === 'playing'
                          ? 'bg-sky-500/25 border-sky-300/60 text-sky-100 hover:bg-sky-500/35'
                          : narratorStatus === 'blocked'
                            ? 'bg-amber-400/20 border-amber-300/55 text-amber-200 hover:bg-amber-400/30'
                            : 'bg-white/8 border-white/12 text-indigo-100 hover:bg-white/16'
                      }`}
                    >
                      {narratorStatus === 'loading' ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Loading voice...</span>
                        </>
                      ) : narratorStatus === 'playing' ? (
                        <>
                          <Square className="w-3 h-3 fill-current" />
                          <span>Stop</span>
                        </>
                      ) : narratorStatus === 'blocked' ? (
                        <>
                          <Headphones className="w-3.5 h-3.5" />
                          <span>Tap to listen</span>
                        </>
                      ) : narratorSource ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Replay</span>
                        </>
                      ) : (
                        <>
                          <Headphones className="w-3.5 h-3.5" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>

                    {(narratorSource === 'local-cache' || narratorSource === 'server-cache') &&
                      narratorStatus !== 'error' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300/90">
                          <Check className="w-3 h-3" />
                          Saved
                        </span>
                      )}
                  </div>

                  {narratorStatus === 'error' && narratorError && (
                    <div className="inline-flex items-center gap-1.5 max-w-md px-3 py-1 rounded-lg bg-rose-500/15 border border-rose-400/35 text-[11px] text-rose-200">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{narratorError}</span>
                    </div>
                  )}
                </div>

                {/* Interactive Power-Up Bar */}
                {activePhase === 'question' && selectedIndex === null && (
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={fiftyFiftyUsed}
                      onClick={handleFiftyFifty}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 disabled:opacity-35 text-amber-300 border border-white/10 transition-colors cursor-pointer disabled:cursor-default whitespace-nowrap"
                    >
                      <Scissors className="w-3.5 h-3.5" />
                      {fiftyFiftyUsed ? '50/50 Used' : '50/50 Hint'}
                    </button>
                    <button
                      type="button"
                      disabled={doublePointsUsed}
                      onClick={handleDoublePoints}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer disabled:cursor-default whitespace-nowrap ${
                        isDoubleActive
                          ? 'bg-amber-400 text-[#18132B] border-amber-300'
                          : 'bg-white/10 hover:bg-white/20 disabled:opacity-35 text-sky-300 border-white/10'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5" />
                      {isDoubleActive
                        ? '2x Active!'
                        : doublePointsUsed
                          ? '2x Used'
                          : 'Double Points'}
                    </button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* 4 Interactive Multiple-Choice Tiles */}
            <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              {/* Celebratory Sparkle Burst on Correct Reveal */}
              <AnimatePresence>
                {activePhase === 'reveal' && isCorrectSelection && (
                  <div
                    key={`burst-${activeIndex}`}
                    className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-visible"
                  >
                    {REVEAL_BURST_PARTICLES.map((pt, i) => (
                      <motion.span
                        key={i}
                        initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                        animate={{
                          x: pt.x,
                          y: pt.y,
                          scale: [0, 1.35, 0.7],
                          opacity: [1, 1, 0],
                          rotate: pt.rot,
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: 0.78,
                          delay: pt.delay,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className={`absolute w-3 h-3 rounded-sm ${pt.color}`}
                      />
                    ))}
                  </div>
                )}
              </AnimatePresence>

              {(localizedQ?.options ?? currentQ.options).map((option, idx) => {
                const style = ANSWER_STYLES[idx];
                const ShapeIcon = style.icon;
                const isEliminated = eliminated.includes(idx);
                const isSelected = selectedIndex === idx;
                const isAnswer = idx === currentQ.correctIndex;
                const revealed = activePhase === 'reveal';

                const optionVoters = isMultiplayer
                  ? answeredPlayers.filter((p) => p.lastAnswerIndex === idx)
                  : [];
                const votes = optionVoters.length;
                const votePct =
                  isMultiplayer && answeredCount > 0 ? Math.round((votes / answeredCount) * 100) : 0;

                let visualState = `${style.bg} text-white border-b-4`;
                if (isEliminated && !revealed) {
                  visualState =
                    'bg-white/5 text-white/25 border border-white/10 pointer-events-none opacity-40';
                } else if (revealed) {
                  if (isAnswer) {
                    visualState =
                      'bg-emerald-600 text-white border-b-4 border-emerald-800 ring-2 ring-emerald-300 shadow-[0_0_28px_rgba(16,185,129,0.45)]';
                  } else if (isSelected && !isAnswer) {
                    visualState = 'bg-rose-700 text-white border-b-4 border-rose-900 opacity-95';
                  } else {
                    visualState = 'bg-white/8 text-indigo-200/55 border border-white/10';
                  }
                } else if (selectedIndex !== null) {
                  visualState = isSelected
                    ? `${style.bg} text-white border-b-4 ring-2 ring-white`
                    : 'bg-white/8 text-indigo-200/55 border border-white/10';
                }

                const animateProp = revealed
                  ? isAnswer
                    ? { scale: [1, 1.045, 1] }
                    : isSelected
                      ? { x: [0, -8, 8, -5, 5, 0] }
                      : { opacity: 0.72 }
                  : undefined;

                return (
                  <motion.button
                    key={`${currentQ.id}-opt-${idx}`}
                    type="button"
                    animate={animateProp}
                    transition={
                      revealed && isAnswer
                        ? { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
                        : { duration: 0.38 }
                    }
                    whileHover={
                      !revealed && selectedIndex === null && !isEliminated ? { y: -2 } : undefined
                    }
                    whileTap={
                      !revealed && selectedIndex === null && !isEliminated
                        ? { scale: 0.985 }
                        : undefined
                    }
                    disabled={revealed || selectedIndex !== null || isEliminated}
                    onClick={() => submitAnswer(idx)}
                    className={`relative overflow-hidden min-h-[64px] sm:min-h-[104px] rounded-2xl px-4 py-3 sm:px-5 sm:py-4 flex items-center gap-3 sm:gap-4 text-left font-semibold text-sm sm:text-lg transition-colors cursor-pointer disabled:cursor-default ${visualState}`}
                  >
                    {/* Shimmer sweep across correct answer on reveal */}
                    {revealed && isAnswer && (
                      <motion.div
                        initial={{ x: '-120%' }}
                        animate={{ x: '220%' }}
                        transition={{ duration: 0.85, delay: 0.08, ease: 'easeInOut' }}
                        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-18deg]"
                      />
                    )}

                    {/* Multiplayer animated answer distribution bar on reveal */}
                    {revealed && isMultiplayer && votes > 0 && (
                      <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: `${votePct}%` }}
                        transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                        className={`absolute inset-y-0 left-0 opacity-24 ${style.bar}`}
                      />
                    )}

                    <span className="relative z-10 w-10 h-10 rounded-xl bg-black/22 flex items-center justify-center shrink-0">
                      <ShapeIcon className="w-5 h-5 fill-current" />
                    </span>

                    <div className="relative z-10 flex-1 min-w-0">
                      <div className="leading-snug">{option}</div>
                      {revealed && isMultiplayer && (
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-xs font-mono tabular-nums opacity-90">
                            {votes} {votes === 1 ? 'player' : 'players'} · {votePct}%
                          </span>
                          {optionVoters.length > 0 && (
                            <div className="flex items-center -space-x-1.5">
                              {optionVoters.slice(0, 5).map((v) => (
                                <div key={v.playerId} title={v.displayName}>
                                  <AvatarBadge config={v.avatarConfig} size="sm" />
                                </div>
                              ))}
                              {optionVoters.length > 5 && (
                                <span className="pl-2 text-[10px] font-mono opacity-80">
                                  +{optionVoters.length - 5}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <span className="relative z-10 text-xs font-mono opacity-65 shrink-0 hidden sm:inline">
                      {idx + 1}
                    </span>

                    {revealed && isAnswer && (
                      <motion.div
                        initial={{ scale: 0, rotate: -25 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.08 }}
                        className="relative z-10 shrink-0"
                      >
                        <CheckCircle2 className="w-6 h-6 text-white" />
                      </motion.div>
                    )}
                    {revealed && isSelected && !isAnswer && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                        className="relative z-10 shrink-0"
                      >
                        <XCircle className="w-6 h-6 text-rose-100" />
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Multiplayer Lock-In Strip & Host Reveal Gate */}
            {isMultiplayer && activePhase === 'question' && (
              <motion.div
                layout
                className={`rounded-2xl border px-5 py-4 flex flex-col gap-3.5 transition-colors ${
                  allAnswered || timeLeft <= 0
                    ? 'bg-amber-400/15 border-amber-300/60'
                    : 'bg-[#261E4F] border-white/12'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold text-white flex items-center gap-2">
                      {allAnswered ? (
                        <>
                          <Sparkles className="w-4 h-4 text-amber-300" />
                          <span>Everyone answered! Revealing answer...</span>
                        </>
                      ) : timeLeft <= 0 ? (
                        <>
                          <Clock className="w-4 h-4 text-amber-300" />
                          <span>Time is up! Revealing answer...</span>
                        </>
                      ) : selectedIndex !== null ? (
                        <span>
                          Answer locked in! Waiting for {remainingPlayersCount}{' '}
                          {remainingPlayersCount === 1 ? 'player' : 'players'}...
                        </span>
                      ) : (
                        <span>
                          All players must answer before reveal ({answeredCount}/{players.length}{' '}
                          ready).
                        </span>
                      )}
                    </div>
                  </div>

                  {isHost && (
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={!canHostRevealNow}
                        onClick={onHostReveal}
                        className="px-4 py-2 rounded-xl text-sm font-bold bg-amber-400 text-[#18132B] hover:bg-amber-300 disabled:bg-white/10 disabled:text-indigo-200/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                      >
                        {allAnswered
                          ? 'Reveal Results'
                          : timeLeft <= 0
                            ? 'Reveal Now'
                            : `Waiting (${answeredCount}/${players.length})`}
                      </button>
                      {onHostEnd && (
                        <button
                          type="button"
                          onClick={onHostEnd}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-indigo-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          End Match
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Live player lock-in avatar chips */}
                <div className="space-y-2">
                  <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      animate={{
                        width: `${players.length > 0 ? (answeredCount / players.length) * 100 : 0}%`,
                      }}
                      transition={{ duration: 0.3 }}
                      className={`h-full ${
                        allAnswered ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {players.map((p) => {
                      const locked = p.answeredRound === activeIndex;
                      return (
                        <div
                          key={p.playerId}
                          className={`inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                            locked
                              ? 'bg-emerald-500/18 border-emerald-400/50 text-emerald-200'
                              : 'bg-white/6 border-white/12 text-indigo-200/75'
                          }`}
                        >
                          <AvatarBadge config={p.avatarConfig} size="sm" />
                          <span className="max-w-[90px] truncate">{p.displayName}</span>
                          {locked && <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Reveal Scripture Insight & Next Round CTA */}
            {activePhase === 'reveal' && (
              <motion.div
                key={`reveal-card-${activeIndex}`}
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                className="relative overflow-hidden rounded-2xl bg-white text-[#18132B] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 font-display font-bold text-lg">
                    {isCorrectSelection ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        <span className="text-emerald-700">
                          Correct! +{lastEarned.toLocaleString()} pts
                          {currentAnswer?.doubled ? ' (2x Bonus)' : ''}
                        </span>
                      </>
                    ) : selectedIndex === -1 ? (
                      <>
                        <Clock className="w-5 h-5 text-amber-600" />
                        <span className="text-amber-700">Time is up!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-rose-600" />
                        <span className="text-rose-700">Not quite!</span>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-[#4A455E] leading-relaxed">
                    {localizedQ?.explanation ?? currentQ.explanation}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5B3CE6] pt-0.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{currentQ.reference}</span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2 w-full md:w-auto">
                  {canControlFlow ? (
                    <>
                      {autoNext && (
                        <button
                          type="button"
                          onClick={() => {
                            playClickSound();
                            setAutoPausedRound((p) => (p === activeIndex ? null : activeIndex));
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-xl text-xs font-semibold bg-[#F3F1FA] text-[#5B3CE6] hover:bg-[#EAE6F7] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {autoPausedRound === activeIndex ? (
                            <>
                              <FastForward className="w-3.5 h-3.5" />
                              Resume
                            </>
                          ) : (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              Pause
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          autoAdvancedRoundRef.current = activeIndex;
                          handleNext();
                        }}
                        className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-xl font-display font-bold text-sm sm:text-base bg-[#5B3CE6] text-white hover:bg-[#4C31C7] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>
                          {activeIndex + 1 >= questions.length ? 'View Podium' : 'Next Question'}
                        </span>
                        {isAutoNextActive && (
                          <span className="font-mono text-xs tabular-nums text-amber-300">
                            ({Math.ceil(autoNextRemaining)}s)
                          </span>
                        )}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <div className="text-sm font-medium text-[#5C5673]">
                      Waiting for host to advance...
                    </div>
                  )}
                </div>

                {isAutoNextActive && (
                  <div className="absolute bottom-0 inset-x-0 h-1 bg-[#EAE6F7]">
                    <div
                      className="h-full bg-[#5B3CE6] transition-all duration-100 ease-linear"
                      style={{
                        width: `${Math.max(0, Math.min(100, (autoNextRemaining / AUTO_NEXT_DELAY_SEC) * 100))}%`,
                      }}
                    />
                  </div>
                )}
              </motion.div>
            )}
          </div>

          {/* Right Sidebar: Live 3D Avatar + Real-Time Scoreboard / Round Tracker */}
          <aside className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
            {/* Compact Reactive 3D Avatar (desktop sidebar so mobile stays focused on answers) */}
            <div className="hidden lg:block rounded-2xl overflow-hidden border border-white/12 bg-[#161033] h-[196px] relative">
              <Avatar3DCanvas
                config={avatarConfig}
                className="w-full h-full"
                interactive={false}
                includePedestal
                autoSpin
                celebrateKey={avatarCelebrateTrigger}
                backgroundColor="#161033"
              />
              <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[#100B26]/92 border border-white/12">
                <span className="text-xs font-semibold text-white truncate">{displayName}</span>
                {isMultiplayer && myRank > 0 ? (
                  <span className="text-xs font-mono font-bold text-amber-300 shrink-0">
                    #{myRank}
                  </span>
                ) : (
                  <span className="text-[11px] font-mono text-indigo-200 shrink-0">
                    {displayCorrect}/{totalAnsweredDisplay}
                  </span>
                )}
              </div>
            </div>

            {/* Live Multiplayer Standings OR Solo Round Scorecard */}
            <div className="rounded-2xl bg-[#241C4A] border border-white/10 p-4 flex-1">
              {isMultiplayer ? (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                      <Users className="w-3.5 h-3.5 text-amber-300" />
                      <span>Live Standings</span>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-indigo-200">
                      {players.length} in room
                    </span>
                  </div>
                  <div className="space-y-2 max-h-[340px] overflow-y-auto pr-0.5">
                    {players.map((p, idx) => {
                      const answered = p.answeredRound === activeIndex;
                      const isMe = p.playerId === currentUserId;
                      return (
                        <div
                          key={p.playerId}
                          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border transition-colors ${
                            isMe
                              ? 'bg-[#5B3CE6]/45 border-amber-300/60'
                              : 'bg-white/5 border-white/8'
                          }`}
                        >
                          <span
                            className={`w-5 text-xs font-mono font-bold tabular-nums shrink-0 ${
                              idx === 0
                                ? 'text-amber-300'
                                : idx === 1
                                  ? 'text-slate-200'
                                  : idx === 2
                                    ? 'text-orange-300'
                                    : 'text-indigo-300'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <AvatarBadge config={p.avatarConfig} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1 text-xs font-semibold text-white truncate">
                              <span className="truncate">{p.displayName}</span>
                              {p.isHost && <Crown className="w-3 h-3 text-amber-300 shrink-0" />}
                            </div>
                            <div className="text-[11px] text-indigo-200/80">
                              {answered ? 'Answered' : 'Thinking'}
                              {p.streak >= 2 ? ` · ${p.streak} streak` : ''}
                            </div>
                          </div>
                          <div className="font-mono text-xs font-bold tabular-nums text-amber-300 shrink-0">
                            {p.score.toLocaleString()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                      <Trophy className="w-3.5 h-3.5 text-amber-300" />
                      <span>Round Scorecard</span>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-indigo-200">
                      {correctCount} / {questions.length}
                    </span>
                  </div>
                  <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-0.5">
                    {questions.map((q, idx) => {
                      const ans = answersByRound[idx];
                      const isCurrent = idx === activeIndex;
                      return (
                        <div
                          key={q.id}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs border ${
                            isCurrent
                              ? 'bg-[#5B3CE6]/35 border-amber-300/50 text-white'
                              : 'bg-white/5 border-white/8 text-indigo-200'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono tabular-nums w-5 text-indigo-300">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="truncate">{q.topic}</span>
                          </div>
                          <span
                            className={`font-mono font-bold tabular-nums shrink-0 ${
                              ans?.isCorrect
                                ? 'text-emerald-300'
                                : ans
                                  ? 'text-rose-300'
                                  : isCurrent
                                    ? 'text-amber-300'
                                    : 'text-indigo-300/60'
                            }`}
                          >
                            {ans ? (ans.isCorrect ? `+${ans.earned}` : '0') : isCurrent ? 'Live' : '—'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
