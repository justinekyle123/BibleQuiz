'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Flame, Play, Trophy, Zap } from 'lucide-react';
import { getDailyChallengeQuestions, getTodayDateKey } from '@/lib/questions';
import { fetchTodayDailyAttempt } from '@/lib/quizService';
import { getStreakMultiplier } from '@/lib/streakRewards';
import type { BibleQuestion, DailyAttemptDoc } from '@/lib/types';
import { useAuth } from './AuthProvider';
import DailyStreakCalendar from './DailyStreakCalendar';

interface DailyChallengeViewProps {
  onStartDaily: (questions: BibleQuestion[], isRanked: boolean) => void;
  onOpenCharacterStudio?: () => void;
}

function getCountdownToUtcMidnight(): string {
  const now = new Date();
  const next = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0),
  );
  const diffSec = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export default function DailyChallengeView({
  onStartDaily,
  onOpenCharacterStudio,
}: DailyChallengeViewProps) {
  const { user, profile, authReady, signInWithGoogle } = useAuth();
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const dailyQuestions = useMemo(() => getDailyChallengeQuestions(todayKey), [todayKey]);
  const [countdown, setCountdown] = useState('--h --m --s');
  const [attempt, setAttempt] = useState<DailyAttemptDoc | null>(null);
  const [loadingAttempt, setLoadingAttempt] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setCountdown(getCountdownToUtcMidnight());
    });
    const id = window.setInterval(() => {
      setCountdown(getCountdownToUtcMidnight());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    fetchTodayDailyAttempt(user.uid)
      .then((res) => {
        if (active) setAttempt(res);
      })
      .catch(() => {
        if (active) setAttempt(null);
      })
      .finally(() => {
        if (active) setLoadingAttempt(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user, profile?.lastDailyDate]);

  const activeAttempt = user ? attempt : null;
  const completedToday = Boolean(activeAttempt || profile?.lastDailyDate === todayKey);
  const currentMultiplier = getStreakMultiplier(profile?.currentStreak ?? 0);

  return (
    <div className="max-w-5xl mx-auto md:px-6 md:py-10 md:space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 md:gap-6 items-stretch">
        {/* Main Daily Hero (full-bleed banner on mobile, rounded card on desktop) */}
        <div className="lg:col-span-8 md:rounded-3xl bg-[#D93A86] text-white px-5 py-7 sm:p-10 md:border-[3px] md:border-[#2E2422] md:shadow-[0_6px_0_0_#2E2422] flex flex-col justify-between gap-6 md:gap-8">
          <div className="space-y-3 md:space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-white/85">
              <Calendar className="w-4 h-4 text-[#FFE45C]" />
              <span className="font-mono tabular-nums">{todayKey}</span>
              <span aria-hidden="true">·</span>
              <span>5 shared questions worldwide</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-balance">
              Daily Bible Challenge
            </h1>
            <p className="text-white/85 text-sm sm:text-base max-w-xl leading-relaxed">
              Every player faces the exact same five Scripture questions today. Answer quickly to
              climb the global leaderboard and keep your daily streak alive.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-white/90">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#FFE45C]" />
                <span>Resets in</span>
                <span className="font-mono font-bold tabular-nums text-white">{countdown}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-[#FFE45C]" />
                <span>20s per question</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#FFE45C]" />
                <span className="font-mono font-bold tabular-nums text-[#FFE45C]">
                  {currentMultiplier.toFixed(currentMultiplier % 1 === 0 ? 1 : 2)}× XP
                </span>
                <span>active boost</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              {completedToday ? (
                <button
                  type="button"
                  onClick={() => onStartDaily(dailyQuestions, false)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-display font-bold text-base bg-white/15 hover:bg-white/25 text-white transition-colors"
                >
                  <Play className="w-5 h-5" />
                  Practice Today&apos;s Set Again
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onStartDaily(dailyQuestions, true)}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-display font-bold text-base bg-[#FFD84D] text-[#2E2422] border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#FFE066] transition-colors"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Start Daily Challenge
                </button>
              )}

              {!user && (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="px-5 py-3.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  Sign in to save streak
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Streak & Today's Topics (flat mobile bands, desktop cards) */}
        <div className="lg:col-span-4 flex flex-col md:gap-5 bg-transparent">
          <div className="md:bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] px-5 py-5 md:p-6 flex-1 flex flex-row md:flex-col items-center md:items-stretch justify-between gap-4 border-b border-[#2E2422]/12">
            <div>
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2E2422]/70 mb-1 md:mb-3">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>Daily Streak</span>
              </div>
              <div className="font-mono text-3xl sm:text-5xl font-bold tabular-nums text-[#2E2422]">
                {profile?.currentStreak ?? 0}
                <span className="text-base sm:text-xl font-sans font-semibold text-[#2E2422]/70 ml-1.5">
                  days
                </span>
              </div>
              <p className="text-xs text-[#2E2422]/70 mt-1">
                Best: <span className="font-mono font-semibold">{profile?.bestStreak ?? 0}</span>d
              </p>
            </div>

            <div className="md:pt-5 md:mt-5 md:border-t md:border-[#2E2422]/20 max-w-[50%] md:max-w-none text-right md:text-left">
              {loadingAttempt ? (
                <div className="text-xs sm:text-sm text-[#2E2422]/70">Checking record...</div>
              ) : completedToday ? (
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Completed</span>
                  </div>
                  {attempt && (
                    <div className="text-xs sm:text-sm text-[#2E2422]/80 font-mono tabular-nums">
                      {attempt.score.toLocaleString()} pts · {attempt.correctCount}/
                      {attempt.totalQuestions}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs sm:text-sm text-[#2E2422]/70">
                  Finish today&apos;s 5 questions to extend your streak.
                </div>
              )}
            </div>
          </div>

          <div className="h-2 bg-[#2E2422]/10 md:hidden" />

          <div className="md:bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] py-5 md:p-6">
            <div className="px-5 md:px-0 text-xs font-semibold text-[#2E2422]/70 mb-2 md:mb-3">
              Today&apos;s Topics
            </div>
            <ul className="divide-y divide-[#2E2422]/12 md:divide-y-0 md:space-y-2 text-sm text-[#2E2422]">
              {dailyQuestions.map((q, idx) => (
                <li
                  key={q.id}
                  className="flex items-center justify-between gap-2 px-5 py-2.5 md:px-0 md:py-0"
                >
                  <span className="truncate">
                    <span className="font-mono text-[#2E2422]/70 mr-2">0{idx + 1}.</span>
                    {q.topic}
                  </span>
                  <span className="text-xs text-[#2E2422]/70 capitalize shrink-0">{q.difficulty}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="h-2 bg-[#2E2422]/10 md:hidden" />

      <DailyStreakCalendar
        completedToday={completedToday}
        onOpenCharacterStudio={onOpenCharacterStudio}
      />
    </div>
  );
}
