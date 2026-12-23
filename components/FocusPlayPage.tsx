'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Maximize,
  Minimize,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { QUIZ_TOPICS, selectQuizQuestions } from '@/lib/questions';
import { recordGameResult } from '@/lib/quizService';
import { getStreakMultiplier } from '@/lib/streakRewards';
import type { BibleQuestion, QuizTopic } from '@/lib/types';
import { useAuth } from './AuthProvider';
import LevelProgressCard from './LevelProgressCard';
import QuizArena from './QuizArena';

interface FocusPlayPageProps {
  initialTopic?: string;
  initialCount?: string;
}

interface FocusSession {
  label: string;
  topic: QuizTopic;
  count: number;
  questions: BibleQuestion[];
  key: number;
}

interface FocusSummary {
  score: number;
  correctCount: number;
  totalQuestions: number;
  topic: QuizTopic;
}

function parseTopic(raw?: string): QuizTopic {
  const value = (raw ?? '').trim().toLowerCase();
  return QUIZ_TOPICS.find((t) => t.toLowerCase() === value) ?? 'All Topics';
}

function parseCount(raw?: string): number {
  const n = Number.parseInt(raw ?? '', 10);
  if (!Number.isFinite(n)) return 8;
  return Math.min(Math.max(n, 5), 20);
}

function buildSession(topic: QuizTopic, count: number, key: number): FocusSession {
  return {
    label: topic === 'All Topics' ? 'Quick Bible Quiz' : topic,
    topic,
    count,
    questions: selectQuizQuestions(topic, 'mixed', count),
    key,
  };
}

export default function FocusPlayPage({ initialTopic, initialCount }: FocusPlayPageProps) {
  const router = useRouter();
  const { user, profile, avatarConfig, displayName, setProfileState } = useAuth();

  const topic = parseTopic(initialTopic);
  const count = parseCount(initialCount);

  const [session, setSession] = useState<FocusSession | null>(null);
  const [summary, setSummary] = useState<FocusSummary | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sessionKeyRef = useRef(0);

  // Start the quiz on the client so question picks are stable and random.
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      sessionKeyRef.current += 1;
      setSession(buildSession(topic, count, sessionKeyRef.current));
    });
    return () => {
      active = false;
    };
  }, [topic, count]);

  // Keep the full screen button in sync with the browser state.
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await (containerRef.current ?? document.documentElement).requestFullscreen();
      }
    } catch {
      // The browser may block or not support full screen. Keep playing normally.
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
      // ignore
    }
  }, []);

  const handleExit = useCallback(() => {
    void exitFullscreen();
    router.push('/');
  }, [exitFullscreen, router]);

  const handleFinish = useCallback(
    async (result: { score: number; correctCount: number; totalQuestions: number }) => {
      if (!session || summary) return;
      const finishedTopic = session.topic;
      if (user && profile) {
        try {
          const updated = await recordGameResult({
            user,
            profile,
            score: result.score,
            correctCount: result.correctCount,
            totalQuestions: result.totalQuestions,
            won: false,
            isDaily: false,
          });
          setProfileState(updated);
        } catch {
          // Non-fatal. Still show the summary.
        }
      }
      setSummary({
        score: result.score,
        correctCount: result.correctCount,
        totalQuestions: result.totalQuestions,
        topic: finishedTopic,
      });
    },
    [session, summary, user, profile, setProfileState],
  );

  const handlePlayAgain = useCallback(() => {
    setSummary(null);
    sessionKeyRef.current += 1;
    setSession(buildSession(topic, count, sessionKeyRef.current));
  }, [topic, count]);

  const xpMultiplier = getStreakMultiplier(profile?.currentStreak ?? 0);

  return (
    <div ref={containerRef} className="min-h-screen w-full bg-[linear-gradient(135deg,#FFF6B8_0%,#FFE9C9_35%,#FFD6EC_70%,#F7C6F0_100%)] text-[#2E2422]">
      {summary ? (
        <div className="min-h-screen flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-lg rounded-3xl bg-[#D93A86] border-[3px] border-[#2E2422] shadow-[0_8px_0_0_#2E2422] p-6 sm:p-9 text-center space-y-6 text-white">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/20 border-2 border-[#2E2422] text-[#FFE45C]">
              <Trophy className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Quiz Complete!</h1>
              <p className="text-sm text-white/85">
                {summary.topic === 'All Topics' ? 'Quick Bible Quiz' : summary.topic}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-2xl bg-white/6 border border-[#2E2422] px-2 py-3">
                <div className="text-[11px] text-white/85">Score</div>
                <div className="font-mono text-lg sm:text-2xl font-bold tabular-nums text-white">
                  {summary.score.toLocaleString()}
                </div>
              </div>
              <div className="rounded-2xl bg-white/6 border border-[#2E2422] px-2 py-3">
                <div className="text-[11px] text-white/85 flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>Correct</span>
                </div>
                <div className="font-mono text-lg sm:text-2xl font-bold tabular-nums text-white">
                  {summary.correctCount}/{summary.totalQuestions}
                </div>
              </div>
              <div className="rounded-2xl bg-white/6 border border-[#2E2422] px-2 py-3">
                <div className="text-[11px] text-white/85">Accuracy</div>
                <div className="font-mono text-lg sm:text-2xl font-bold tabular-nums text-[#FFE45C]">
                  {Math.round((summary.correctCount / Math.max(1, summary.totalQuestions)) * 100)}%
                </div>
              </div>
            </div>

            {profile && (
              <LevelProgressCard
                totalScore={profile.totalScore}
                title="Level Progress"
                tone="dark"
                showRewards={false}
                className="text-left"
              />
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handlePlayAgain}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-display font-bold bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
              <Link
                href="/"
                onClick={() => void exitFullscreen()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-semibold bg-white/10 hover:bg-white/20 text-white transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Link>
            </div>

            {isFullscreen && (
              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/85 hover:text-white transition-colors cursor-pointer"
              >
                <Minimize className="w-3.5 h-3.5" />
                Exit full screen
              </button>
            )}
          </div>
        </div>
      ) : session ? (
        <QuizArena
          key={session.key}
          modeLabel={session.label}
          questions={session.questions}
          timePerQuestion={20}
          avatarConfig={avatarConfig}
          displayName={displayName}
          xpMultiplier={xpMultiplier}
          onFinish={(sum) => void handleFinish(sum)}
          onExit={handleExit}
          focusMode
          isFullscreen={isFullscreen}
          onToggleFullscreen={() => void toggleFullscreen()}
        />
      ) : (
        <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-4">
          <Loader2 className="w-7 h-7 animate-spin text-[#D93A86]" />
          <p className="text-sm font-semibold text-[#2E2422]">Preparing your quiz...</p>
          <div className="flex items-center gap-3 mt-2 text-xs">
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/90 hover:bg-white text-[#2E2422] font-bold border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] cursor-pointer"
            >
              {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
              {isFullscreen ? 'Exit full screen' : 'Full screen'}
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/90 hover:bg-white text-[#2E2422] font-bold border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422]"
            >
              <Play className="w-3.5 h-3.5" />
              Back to Home
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
