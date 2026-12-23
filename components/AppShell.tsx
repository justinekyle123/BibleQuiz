'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronRight,
  Compass,
  Crown,
  Flame,
  Home,
  Maximize,
  Play,
  ScrollText,
  Sparkles,
  Swords,
  Star,
  Trophy,
  User,
  Users,
  Wand2,
  Zap,
} from 'lucide-react';
import { useHideOnScroll } from '@/hooks/useHideOnScroll';
import { QUIZ_TOPICS, selectQuizQuestions } from '@/lib/questions';
import { recordGameResult } from '@/lib/quizService';
import { getStreakMultiplier, recordGuestDailyCompletion } from '@/lib/streakRewards';
import { getLevelProgress } from '@/lib/levels';
import type { AppView, BibleQuestion, QuizTopic } from '@/lib/types';
import { useAuth } from './AuthProvider';
import CharacterCustomizer from './CharacterCustomizer';
import LanguageSwitcher from './LanguageSwitcher';
import DailyChallengeView from './DailyChallengeView';
import GlobalLeaderboard from './GlobalLeaderboard';
import MultiplayerHub from './MultiplayerHub';
import NavAvatarMenu from './NavAvatarMenu';
import QuizArena from './QuizArena';
import LevelBadge from './LevelBadge';
import RankBadge from './RankBadge';
import PodiumSummary from './PodiumSummary';

const Avatar3DCanvas = dynamic(() => import('./Avatar3DCanvas'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#D93A86]" />,
});

const NAV_ITEMS: {
  id: AppView | 'arena' | 'multiplayer';
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'play', label: 'Play', mobileLabel: 'Play', icon: Home },
  { id: 'arena', label: 'Arena', mobileLabel: 'Arena', icon: Zap },
  { id: 'multiplayer', label: 'Multiplayer', mobileLabel: 'Rooms', icon: Users },
  { id: 'daily', label: 'Daily', mobileLabel: 'Daily', icon: Calendar },
  { id: 'leaderboard', label: 'Leaderboard', mobileLabel: 'Ranks', icon: Trophy },
  { id: 'character', label: 'Character', mobileLabel: 'Avatar', icon: User },
];

const TOPIC_META: Record<
  QuizTopic,
  { subtitle: string; icon: React.ComponentType<{ className?: string }> }
> = {
  'All Topics': { subtitle: 'Full Scripture mix', icon: Compass },
  'Old Testament': { subtitle: 'Genesis to Malachi', icon: ScrollText },
  'New Testament': { subtitle: 'Acts, letters & hope', icon: BookOpen },
  Gospels: { subtitle: 'Matthew through John', icon: Sparkles },
  Parables: { subtitle: 'Stories of the kingdom', icon: Compass },
  'Psalms & Wisdom': { subtitle: 'Songs & proverbs', icon: Crown },
  'Prophets & Kings': { subtitle: 'David, Elijah & more', icon: Swords },
  Miracles: { subtitle: 'Signs and wonders', icon: Wand2 },
};

interface ActiveSoloSession {
  label: string;
  questions: BibleQuestion[];
  isDaily: boolean;
  isRankedDaily: boolean;
  topic: QuizTopic;
}

interface SoloSummary {
  label: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  isDaily: boolean;
  streakBonus?: number;
  xpMultiplier?: number;
  topic: QuizTopic;
  totalScore?: number;
  previousTotalScore?: number;
}

export default function AppShell({ initialView = 'play' }: { initialView?: AppView }) {
  const {
    user,
    profile,
    avatarConfig,
    displayName,
    signingIn,
    authError,
    signInWithGoogle,
    logOut,
    setProfileState,
    clearAuthError,
  } = useAuth();

  const [view, setView] = useState<AppView>(initialView);
  const [soloSession, setSoloSession] = useState<ActiveSoloSession | null>(null);
  const [soloSummary, setSoloSummary] = useState<SoloSummary | null>(null);

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  const launchSoloQuiz = (topic: QuizTopic, count = 8) => {
    const questions = selectQuizQuestions(topic, 'mixed', count);
    setSoloSummary(null);
    setSoloSession({
      label: topic === 'All Topics' ? 'Quick Bible Quiz' : topic,
      questions,
      isDaily: false,
      isRankedDaily: false,
      topic,
    });
  };

  const launchDailyQuiz = (questions: BibleQuestion[], isRanked: boolean) => {
    setSoloSummary(null);
    setSoloSession({
      label: 'Daily Challenge',
      questions,
      isDaily: true,
      isRankedDaily: isRanked,
      topic: 'All Topics',
    });
  };

  const handleSoloFinish = async (summary: {
    score: number;
    correctCount: number;
    totalQuestions: number;
  }) => {
    const session = soloSession;
    setSoloSession(null);
    if (!session) return;

    let streakBonus: number | undefined = undefined;
    const activeMult = getStreakMultiplier(profile?.currentStreak ?? 0);
    let previousTotalScore: number | undefined = undefined;
    let totalScore: number | undefined = undefined;

    if (user && profile) {
      previousTotalScore = profile.totalScore;
      totalScore = profile.totalScore;
      try {
        const updated = await recordGameResult({
          user,
          profile,
          score: summary.score,
          correctCount: summary.correctCount,
          totalQuestions: summary.totalQuestions,
          won: false,
          isDaily: session.isDaily && session.isRankedDaily,
        });
        setProfileState(updated);
        totalScore = updated.totalScore;
        if (session.isDaily) streakBonus = updated.currentStreak;
      } catch {
        // non-fatal; still show summary
      }
    } else if (session.isDaily) {
      const localUpdated = recordGuestDailyCompletion();
      streakBonus = localUpdated.guestStreak;
    }

    setSoloSummary({
      label: session.label,
      score: summary.score,
      correctCount: summary.correctCount,
      totalQuestions: summary.totalQuestions,
      isDaily: session.isDaily,
      streakBonus,
      xpMultiplier: activeMult,
      topic: session.topic,
      totalScore,
      previousTotalScore,
    });
  };

  const navigate = (next: AppView | 'arena') => {
    if (next === 'arena') {
      launchSoloQuiz('All Topics', 8);
      return;
    }
    setSoloSession(null);
    setSoloSummary(null);
    setView(next);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const accuracyPct =
    profile && profile.totalQuestionsAnswered > 0
      ? Math.round((profile.correctAnswers / profile.totalQuestionsAnswered) * 100)
      : 0;
  const activeXpMultiplier = getStreakMultiplier(profile?.currentStreak ?? 0);
  const levelProgress = getLevelProgress(profile?.totalScore ?? 0);

  const isImmersiveMode = Boolean(soloSession);
  const scrolledHidden = useHideOnScroll();
  const headerHidden = isImmersiveMode || scrolledHidden;

  return (
    <div className="min-h-screen flex flex-col bg-[linear-gradient(135deg,#FFF6B8_0%,#FFE9C9_35%,#FFD6EC_70%,#F7C6F0_100%)] text-[#2E2422]">
      {/* Slim Native-Feel Top Bar (hides on scroll down and during quiz gameplay) */}
      <header
        className={`sticky top-0 z-40 h-14 md:h-[72px] bg-white/90 backdrop-blur border-b-[3px] border-[#2E2422] transition-transform duration-300 will-change-transform ${
          headerHidden ? '-translate-y-full pointer-events-none' : 'translate-y-0'
        }`}
        aria-hidden={headerHidden}
      >
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('play')}
            className="font-display text-lg md:text-xl font-extrabold tracking-tight text-[#5B2BE0] whitespace-nowrap shrink-0 cursor-pointer"
          >
            SelahQuest
          </button>

          {/* Zone 2: Desktop Single-line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-semibold">
            {NAV_ITEMS.map((item) => {
              const itemId = item.id;
              const active =
                itemId === 'multiplayer'
                  ? false
                  : itemId === 'arena'
                    ? Boolean(soloSession)
                    : view === itemId && !soloSession && !soloSummary;
              const linkClass = `py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'border-[#5B3CE6] text-[#2E2422]'
                  : 'border-transparent text-[#2E2422]/70 hover:text-[#2E2422]'
              }`;
              if (itemId === 'multiplayer') {
                return (
                  <Link key={itemId} href="/multiplayer" className={linkClass}>
                    {item.label}
                  </Link>
                );
              }
              return (
                <button
                  key={itemId}
                  type="button"
                  onClick={() => navigate(itemId)}
                  className={linkClass}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher compact />
            {user ? (
              <NavAvatarMenu
                displayName={displayName}
                avatarConfig={avatarConfig}
                totalScore={profile?.totalScore ?? 0}
                onSignOut={() => void logOut()}
                items={[
                  { label: 'Daily Challenge', icon: Calendar, onSelect: () => navigate('daily') },
                  { label: 'Leaderboard', icon: Trophy, onSelect: () => navigate('leaderboard') },
                  { label: 'Character Studio', icon: User, onSelect: () => navigate('character') },
                ]}
              />
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void signInWithGoogle()}
                className="px-3.5 py-1.5 md:px-4 md:py-2 rounded-xl text-xs md:text-sm font-semibold bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {signingIn ? 'Signing in...' : 'Sign in'}
              </button>
            )}
          </div>
        </div>
      </header>

      {authError && (
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-3">
          <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 px-4 py-2.5 text-sm flex items-center justify-between gap-3">
            <span>{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              className="text-xs font-semibold underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content (bottom padding on mobile so fixed tab bar never covers actions) */}
      <main className={`flex-1 ${isImmersiveMode ? '' : 'pb-20 lg:pb-0'}`}>
        {soloSession ? (
          <QuizArena
            modeLabel={soloSession.label}
            questions={soloSession.questions}
            timePerQuestion={20}
            avatarConfig={avatarConfig}
            displayName={displayName}
            xpMultiplier={activeXpMultiplier}
            onOpenMultiplayerHub={() => {
              setSoloSession(null);
              setView('play');
              window.setTimeout(() => {
                document.getElementById('multiplayer')?.scrollIntoView({ behavior: 'smooth' });
              }, 80);
            }}
            onFinish={(sum) => void handleSoloFinish(sum)}
            onExit={() => setSoloSession(null)}
          />
        ) : soloSummary ? (
          <PodiumSummary
            title={soloSummary.isDaily ? 'Daily Challenge Complete!' : 'Quiz Complete!'}
            subtitle={`${soloSummary.label} · ${soloSummary.totalQuestions} Scripture questions`}
            score={soloSummary.score}
            correctCount={soloSummary.correctCount}
            totalQuestions={soloSummary.totalQuestions}
            avatarConfig={avatarConfig}
            streakBonus={soloSummary.streakBonus}
            xpMultiplier={soloSummary.xpMultiplier}
            totalScore={soloSummary.totalScore}
            previousTotalScore={soloSummary.previousTotalScore}
            onPlayAgain={() => {
              if (soloSummary.isDaily) {
                navigate('daily');
              } else {
                launchSoloQuiz(soloSummary.topic, 8);
              }
            }}
            onGoHome={() => navigate('play')}
            onViewLeaderboard={() => navigate('leaderboard')}
          />
        ) : view === 'character' ? (
          <CharacterCustomizer onOpenDaily={() => navigate('daily')} />
        ) : view === 'daily' ? (
          <DailyChallengeView
            onStartDaily={launchDailyQuiz}
            onOpenCharacterStudio={() => navigate('character')}
          />
        ) : view === 'leaderboard' ? (
          <GlobalLeaderboard />
        ) : (
          <div>
            {/* Hero Section: Full-bleed native app banner on mobile, 2-col cards on desktop */}
            <section className="max-w-6xl mx-auto md:px-6 md:pt-8 md:pb-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 md:gap-6 items-stretch">
                {/* Left Hero Copy */}
                <div className="lg:col-span-7 bg-[#D93A86] text-white md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_6px_0_0_#2E2422] px-5 py-7 sm:p-10 flex flex-col justify-between gap-6 md:gap-8">
                  <div className="space-y-3 md:space-y-4">
                    <div className="text-xs font-medium text-[#FFE45C]">
                      Multiplayer rooms · Daily challenge · 3D avatars
                    </div>
                    <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-balance">
                      Play Bible trivia with friends in live 3D rooms
                    </h1>
                    <p className="text-white/85 text-sm sm:text-lg max-w-xl leading-relaxed">
                      Customize your 3D character, race through daily Scripture challenges, host
                      multiplayer quiz rooms with instant codes, and climb the global leaderboard.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
                    <Link
                      href="/modes"
                      className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3.5 rounded-xl font-display font-bold text-sm sm:text-base bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4] transition-colors whitespace-nowrap"
                    >
                      <Swords className="w-4 h-4 sm:w-5 sm:h-5" />
                      Game Modes
                    </Link>
                    <button
                      type="button"
                      onClick={() => launchSoloQuiz('All Topics', 8)}
                      className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3.5 rounded-xl font-display font-bold text-sm sm:text-base bg-[#FFD84D] text-[#2E2422] border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#FFE066] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                      Quick Quiz
                    </button>
                    <Link
                      href="/multiplayer"
                      className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3.5 rounded-xl font-semibold text-sm bg-white/12 hover:bg-white/20 text-white transition-colors whitespace-nowrap"
                    >
                      <Users className="w-4 h-4 text-[#FFE45C]" />
                      Rooms
                    </Link>
                    <button
                      type="button"
                      onClick={() => navigate('daily')}
                      className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3.5 rounded-xl font-semibold text-sm bg-white/12 hover:bg-white/20 text-white transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-[#FFE45C]" />
                      Daily
                    </button>
                    <Link
                      href="/play?topic=All+Topics"
                      className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3.5 rounded-xl font-semibold text-sm bg-white/12 hover:bg-white/20 text-white transition-colors whitespace-nowrap"
                    >
                      <Maximize className="w-4 h-4 text-[#FFE45C]" />
                      Full Screen
                    </Link>
                  </div>
                </div>

                {/* Right Live 3D Avatar Preview (edge-to-edge on mobile) */}
                <div className="lg:col-span-5 md:rounded-3xl overflow-hidden border-b-[3px] border-[#2E2422] md:border-[3px] md:border-[#2E2422] md:shadow-[0_6px_0_0_#2E2422] bg-[#FFF6FB] relative min-h-[250px] sm:min-h-[320px] flex flex-col">
                  <div className="flex-1 w-full">
                    <Avatar3DCanvas
                      config={avatarConfig}
                      className="w-full h-full min-h-[250px] sm:min-h-[320px]"
                      interactive
                      includePedestal
                      autoSpin
                      backgroundColor="#FFF6FB"
                    />
                  </div>
                  <div className="absolute bottom-3 inset-x-3 sm:bottom-4 sm:inset-x-4 flex items-center justify-between gap-3 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl bg-[#8E3A7A]/92 border border-[#2E2422]">
                    <div className="min-w-0">
                      <div className="font-display font-bold text-white text-sm truncate">
                        {displayName}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <RankBadge score={profile?.totalScore ?? 0} size="sm" onDark />
                        <LevelBadge xp={profile?.totalScore ?? 0} size="sm" onDark />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('character')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Customize
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Mobile: Sleek 4-column hairline stat strip | Desktop: 4 balanced stat tiles */}
              <div className="grid grid-cols-4 md:gap-4 md:mt-6 bg-transparent border-b border-[#2E2422]/20 md:border-b-0 divide-x divide-[#2E2422]/12 md:divide-x-0">
                <div className="md:bg-white/95 md:rounded-2xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_4px_0_0_#2E2422] px-2 py-3.5 md:px-5 md:py-4 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-1 text-[10px] md:text-xs font-semibold text-[#2E2422]/70">
                    <Trophy className="w-3 h-3 md:w-3.5 md:h-3.5 text-amber-500 hidden sm:block" />
                    <span>Score</span>
                  </div>
                  <div className="font-mono text-base sm:text-xl md:text-2xl font-bold tabular-nums text-[#2E2422] mt-0.5 md:mt-1 truncate">
                    {(profile?.totalScore ?? 0).toLocaleString()}
                  </div>
                </div>

                <div className="md:bg-white/95 md:rounded-2xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_4px_0_0_#2E2422] px-2 py-3.5 md:px-5 md:py-4 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-1 text-[10px] md:text-xs font-semibold text-[#2E2422]/70">
                    <Flame className="w-3 h-3 md:w-3.5 md:h-3.5 text-orange-500 hidden sm:block" />
                    <span>Streak</span>
                  </div>
                  <div className="font-mono text-base sm:text-xl md:text-2xl font-bold tabular-nums text-[#2E2422] mt-0.5 md:mt-1">
                    {profile?.currentStreak ?? 0}d
                    {activeXpMultiplier > 1 && (
                      <span className="hidden sm:inline text-xs font-semibold text-[#5B2BE0] ml-1.5">
                        {activeXpMultiplier.toFixed(activeXpMultiplier % 1 === 0 ? 1 : 2)}×
                      </span>
                    )}
                  </div>
                </div>

                <div className="md:bg-white/95 md:rounded-2xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_4px_0_0_#2E2422] px-2 py-3.5 md:px-5 md:py-4 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-1 text-[10px] md:text-xs font-semibold text-[#2E2422]/70">
                    <Users className="w-3 h-3 md:w-3.5 md:h-3.5 text-[#5B2BE0] hidden sm:block" />
                    <span>Games</span>
                  </div>
                  <div className="font-mono text-base sm:text-xl md:text-2xl font-bold tabular-nums text-[#2E2422] mt-0.5 md:mt-1">
                    {profile?.gamesPlayed ?? 0}
                  </div>
                </div>

                <div className="md:bg-white/95 md:rounded-2xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_4px_0_0_#2E2422] px-2 py-3.5 md:px-5 md:py-4 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-1 text-[10px] md:text-xs font-semibold text-[#2E2422]/70">
                    <Crown className="w-3 h-3 md:w-3.5 md:h-3.5 text-emerald-600 hidden sm:block" />
                    <span>Accuracy</span>
                  </div>
                  <div className="font-mono text-base sm:text-xl md:text-2xl font-bold tabular-nums text-[#2E2422] mt-0.5 md:mt-1">
                    {accuracyPct}%
                  </div>
                </div>
              </div>

              {/* Level Progress Strip */}
              <div className="mx-4 md:mx-0 mt-3 md:mt-4 rounded-2xl bg-white/95 md:border-[3px] md:border-[#2E2422] md:shadow-[0_4px_0_0_#2E2422] border border-[#2E2422]/15 px-3.5 py-3 sm:px-5 sm:py-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#FFD84D] border-2 border-[#2E2422] shadow-[0_2px_0_#2E2422] text-[#5B2BE0] shrink-0">
                      <Star className="w-4 h-4" fill="currentColor" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-display font-extrabold text-sm sm:text-base text-[#2E2422]">
                          Level {levelProgress.level}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#F5F3FF] text-[#5B2BE0] text-[10px] font-bold">
                          {levelProgress.title}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#2E2422]/65">
                        {levelProgress.isMaxLevel
                          ? 'Max level reached!'
                          : `${levelProgress.xpRemaining.toLocaleString()} XP to Level ${levelProgress.level + 1}`}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] sm:text-xs font-bold text-[#2E2422]/70 tabular-nums shrink-0">
                    {levelProgress.isMaxLevel
                      ? `Lv ${levelProgress.level}`
                      : `${Math.round(levelProgress.progressPct)}%`}
                  </span>
                </div>
                <div className="mt-2.5 h-2.5 rounded-full bg-[#EEF0F6] border border-[#2E2422]/15 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{
                      width: `${levelProgress.progressPct}%`,
                      background: 'linear-gradient(90deg,#5B2BE0 0%,#D93A86 55%,#FFD84D 100%)',
                    }}
                  />
                </div>
              </div>
            </section>

            {/* Mobile section divider */}
            <div className="h-2 bg-[#2E2422]/10 md:hidden" />

            {/* Multiplayer Rooms Section */}
            <section id="multiplayer">
              <MultiplayerHub
                onGoHome={() => navigate('play')}
                onViewLeaderboard={() => navigate('leaderboard')}
              />
            </section>

            {/* Mobile section divider */}
            <div className="h-2 bg-[#2E2422]/10 md:hidden" />

            {/* Practice by Topic: Native App List Rows on Mobile, Card Grid on Desktop */}
            <section className="max-w-5xl mx-auto md:px-6 pt-5 md:pt-2 pb-8 md:pb-16 bg-transparent">
              <div className="px-4 md:px-0 mb-3 md:mb-5">
                <h2 className="font-display text-xl sm:text-3xl font-bold text-[#2E2422] tracking-tight">
                  Practice by Topic
                </h2>
                <p className="text-xs sm:text-sm text-[#2E2422]/70 mt-0.5 md:mt-1">
                  Jump into an 8-question solo session with Scripture references.
                </p>
              </div>

              {/* Mobile: Crisp flat native list rows */}
              <div className="md:hidden divide-y divide-[#2E2422]/12 border-t border-b border-[#2E2422]/20">
                {QUIZ_TOPICS.map((topic) => {
                  const meta = TOPIC_META[topic];
                  const Icon = meta.icon;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => launchSoloQuiz(topic, 8)}
                      className="w-full flex items-center gap-3.5 px-4 py-3.5 bg-white active:bg-[#FFF6FB] text-left transition-colors"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#FFE9F5] text-[#5B2BE0] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-[15px] text-[#2E2422] truncate">
                          {topic}
                        </div>
                        <div className="text-xs text-[#2E2422]/65 truncate">{meta.subtitle}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#2E2422]/45 shrink-0" />
                    </button>
                  );
                })}
              </div>

              {/* Desktop: Balanced 4-column topic grid */}
              <div className="hidden md:grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {QUIZ_TOPICS.map((topic) => {
                  const meta = TOPIC_META[topic];
                  const Icon = meta.icon;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => launchSoloQuiz(topic, 8)}
                      className="group bg-white rounded-2xl border border-[#2E2422]/20 hover:border-[#5B3CE6] p-5 text-left transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#FFE9F5] text-[#5B2BE0] group-hover:bg-[#5B2BE0] group-hover:text-white transition-colors flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-display font-bold text-base text-[#2E2422]">
                          {topic}
                        </div>
                        <div className="text-xs text-[#2E2422]/70 mt-0.5">{meta.subtitle}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Desktop Quiet Footer (hidden on mobile and during play) */}
      {!isImmersiveMode && (
        <footer className="hidden lg:block border-t border-[#2E2422]/20 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#2E2422]/70">
            <span className="font-display font-bold text-[#2E2422] text-sm">SelahQuest</span>
            <span>Live Bible Quiz · Multiplayer Rooms · 3D Characters</span>
          </div>
        </footer>
      )}

      {/* Native Mobile Bottom Tab Bar (hidden during immersive QuizArena gameplay) */}
      {!isImmersiveMode && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white border-t-[3px] border-[#2E2422] pb-safe"
        >
          <div className="grid grid-cols-6 h-16">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const itemId = item.id;
              const active =
                itemId === 'multiplayer'
                  ? false
                  : itemId === 'arena'
                    ? Boolean(soloSession)
                    : view === itemId && !soloSession && !soloSummary;
              const content = (
                <>
                  <div
                    className={`px-3 py-1 rounded-full transition-colors ${
                      active ? 'bg-[#5B2BE0]/12' : ''
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-[10px] font-semibold leading-none ${active ? 'text-[#5B2BE0]' : 'text-[#2E2422]/65'}`}>
                    {item.mobileLabel}
                  </span>
                </>
              );
              if (itemId === 'multiplayer') {
                return (
                  <Link
                    key={itemId}
                    href="/multiplayer"
                    className="flex flex-col items-center justify-center gap-1 text-[#2E2422]/65 transition-colors hover:text-[#2E2422]"
                  >
                    {content}
                  </Link>
                );
              }
              return (
                <button
                  key={itemId}
                  type="button"
                  onClick={() => navigate(itemId)}
                  className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                    active ? 'text-[#5B2BE0]' : 'text-[#2E2422]/65'
                  }`}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
