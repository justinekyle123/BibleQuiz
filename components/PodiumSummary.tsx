'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'motion/react';
import { Award, CheckCircle2, Flame, RotateCcw, Sparkles, Star, Trophy, ArrowRight } from 'lucide-react';
import { playVictorySound } from '@/lib/sound';
import { getLevelProgress } from '@/lib/levels';
import type { AvatarConfig, RoomPlayerDoc } from '@/lib/types';
import AvatarBadge from './AvatarBadge';
import ConfettiCanvas from './ConfettiCanvas';
import FloatingXpPopups, { type FloatingPopupItem } from './FloatingXpPopups';

const Avatar3DCanvas = dynamic(() => import('./Avatar3DCanvas'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#D93A86]" />,
});

interface PodiumSummaryProps {
  title: string;
  subtitle: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  avatarConfig: AvatarConfig;
  streakBonus?: number;
  xpMultiplier?: number;
  totalScore?: number;
  previousTotalScore?: number;
  players?: RoomPlayerDoc[];
  currentUserId?: string;
  onPlayAgain: () => void;
  onGoHome: () => void;
  onViewLeaderboard: () => void;
}

export default function PodiumSummary({
  title,
  subtitle,
  score,
  correctCount,
  totalQuestions,
  avatarConfig,
  streakBonus,
  xpMultiplier = 1,
  totalScore,
  previousTotalScore,
  players,
  currentUserId,
  onPlayAgain,
  onGoHome,
  onViewLeaderboard,
}: PodiumSummaryProps) {
  const [celebrateKey, setCelebrateKey] = useState(1);
  const [confettiKey, setConfettiKey] = useState(0);
  const [popups, setPopups] = useState<FloatingPopupItem[]>([]);
  const celebratedRef = useRef(false);
  const clearTimerRef = useRef<number | null>(null);

  const accuracy = Math.round((correctCount / Math.max(1, totalQuestions)) * 100);
  const levelProgress = typeof totalScore === 'number' ? getLevelProgress(totalScore) : null;
  const levelBefore =
    typeof totalScore === 'number' && typeof previousTotalScore === 'number'
      ? getLevelProgress(previousTotalScore).level
      : null;
  const didLevelUp = levelBefore !== null && levelProgress !== null && levelProgress.level > levelBefore;
  const sortedPlayers = players
    ? [...players].sort((a, b) => b.score - a.score || b.correctCount - a.correctCount)
    : [];
  const winnerAvatar = sortedPlayers.length > 0 ? sortedPlayers[0].avatarConfig : avatarConfig;
  const isMultiplayerMatch = sortedPlayers.length > 0;
  const isChampion = isMultiplayerMatch
    ? sortedPlayers[0].playerId === currentUserId
    : accuracy >= 70;

  useEffect(() => {
    if (celebratedRef.current) return;
    celebratedRef.current = true;
    playVictorySound(isChampion);

    const launchId = window.setTimeout(() => {
      if (isChampion || accuracy >= 50) {
        setConfettiKey((k) => k + 1);
      }
      const popupId = `podium-${Date.now()}`;
      setPopups([
        {
          id: popupId,
          label: `+${score.toLocaleString()} XP`,
          sublabel: isMultiplayerMatch
            ? isChampion
              ? 'Champion!'
              : 'Match Complete!'
            : isChampion
              ? 'Great Finish!'
              : 'Round Complete!',
          tone: isChampion ? 'victory' : 'xp',
        },
      ]);
      clearTimerRef.current = window.setTimeout(() => {
        setPopups([]);
      }, 2600);
    }, 160);

    return () => {
      window.clearTimeout(launchId);
      if (clearTimerRef.current !== null) window.clearTimeout(clearTimerRef.current);
    };
  }, [isChampion, isMultiplayerMatch, score, accuracy]);

  const handleCelebrate = () => {
    setCelebrateKey((k) => k + 1);
    setConfettiKey((k) => k + 1);
    playVictorySound(isChampion);
    const popupId = `podium-replay-${Date.now()}`;
    setPopups([
      {
        id: popupId,
        label: `+${score.toLocaleString()} XP`,
        sublabel: isChampion ? 'Victory!' : 'Way to go!',
        tone: 'victory',
      },
    ]);
    if (clearTimerRef.current !== null) window.clearTimeout(clearTimerRef.current);
    clearTimerRef.current = window.setTimeout(() => {
      setPopups([]);
    }, 2500);
  };

  return (
    <div className="min-h-[calc(100vh-56px)] md:min-h-[calc(100vh-72px)] bg-[linear-gradient(135deg,#FFF6B8_0%,#FFE9C9_35%,#FFD6EC_70%,#F7C6F0_100%)] text-[#2E2422] md:px-6 md:py-12">
      <ConfettiCanvas
        triggerKey={confettiKey}
        variant="victory"
        intensity={isChampion && isMultiplayerMatch ? 1.45 : isChampion ? 1.15 : 0.75}
      />
      <FloatingXpPopups items={popups} positionClass="top-[18%] sm:top-[16%]" />
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center px-4 pt-6 pb-4 md:p-0 md:mb-8"
        >
          <h1 className="font-display text-2xl sm:text-5xl font-extrabold tracking-tight text-[#2E2422] text-outline">
            {title}
          </h1>
          <p className="text-[#2E2422]/75 mt-1.5 text-xs sm:text-base font-semibold">{subtitle}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 md:gap-6 items-stretch">
          {/* Celebrating 3D Champion (edge-to-edge on mobile) */}
          <div className="lg:col-span-5 md:rounded-3xl overflow-hidden border-y-[3px] border-[#2E2422] md:border-[3px] md:shadow-[0_6px_0_0_#2E2422] bg-[#FFF6FB] h-[270px] sm:h-[340px] lg:h-[400px] relative text-white">
            <Avatar3DCanvas
              config={winnerAvatar}
              className="w-full h-full"
              interactive
              includePedestal
              autoSpin
              celebrateKey={celebrateKey}
              backgroundColor="#FFF6FB"
            />
            {sortedPlayers.length > 0 && (
              <div className="absolute top-3 left-3 sm:top-4 sm:left-4 px-3 py-1.5 rounded-xl bg-[#8E3A7A]/90 border border-amber-400/40 flex items-center gap-2 text-xs font-semibold text-[#FFE45C]">
                <Trophy className="w-3.5 h-3.5" />
                <span>Champion: {sortedPlayers[0].displayName}</span>
              </div>
            )}
            <button
              type="button"
              onClick={handleCelebrate}
              aria-label="Replay victory celebration sound and animation"
              className="absolute top-3 right-3 sm:top-4 sm:right-4 px-3 py-1.5 rounded-xl bg-[#8E3A7A]/90 hover:bg-[#5B2BE0] border border-[#2E2422] flex items-center gap-1.5 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FFE45C]" />
              <span>Celebrate</span>
            </button>
          </div>

          {/* Metrics & Standings (flat native sheet on mobile, rounded card on desktop) */}
          <div className="lg:col-span-7 md:bg-[#D93A86] md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_6px_0_0_#2E2422] px-4 py-5 sm:p-8 flex flex-col justify-between gap-6 text-white">
            <div>
              <div className="grid grid-cols-3 gap-0 md:gap-4 mb-5 md:mb-6 divide-x divide-white/10 md:divide-x-0 border-b border-[#2E2422] md:border-b-0 pb-4 md:pb-0">
                <div className="md:rounded-2xl md:bg-white/15 md:border-[3px] md:border-[#2E2422] md:shadow-[0_6px_0_0_#2E2422] px-2 md:p-4 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-1.5 text-[11px] sm:text-xs text-white/85 mb-1">
                    <Trophy className="w-3.5 h-3.5 text-[#FFE45C] hidden sm:block" />
                    <span>Score</span>
                  </div>
                  <div className="font-mono text-xl sm:text-3xl font-bold tabular-nums text-white">
                    {score.toLocaleString()}
                  </div>
                  {xpMultiplier > 1 && (
                    <div className="text-[10px] sm:text-xs text-[#FFE45C] font-mono font-semibold mt-0.5">
                      {xpMultiplier.toFixed(xpMultiplier % 1 === 0 ? 1 : 2)}× streak XP
                    </div>
                  )}
                </div>

                <div className="md:rounded-2xl md:bg-white/15 md:border-[3px] md:border-[#2E2422] md:shadow-[0_6px_0_0_#2E2422] px-2 md:p-4 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-1.5 text-[11px] sm:text-xs text-white/85 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 hidden sm:block" />
                    <span>Accuracy</span>
                  </div>
                  <div className="font-mono text-xl sm:text-3xl font-bold tabular-nums text-white">
                    {accuracy}%
                  </div>
                  <div className="text-[11px] sm:text-xs text-white/80 font-mono tabular-nums mt-0.5">
                    {correctCount}/{totalQuestions}
                  </div>
                </div>

                <div className="md:rounded-2xl md:bg-white/15 md:border-[3px] md:border-[#2E2422] md:shadow-[0_6px_0_0_#2E2422] px-2 md:p-4 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-1.5 text-[11px] sm:text-xs text-white/85 mb-1">
                    {streakBonus !== undefined ? (
                      <>
                        <Flame className="w-3.5 h-3.5 text-amber-400 hidden sm:block" />
                        <span>Streak</span>
                      </>
                    ) : (
                      <>
                        <Award className="w-3.5 h-3.5 text-sky-300 hidden sm:block" />
                        <span>Rank</span>
                      </>
                    )}
                  </div>
                  <div className="font-mono text-xl sm:text-3xl font-bold tabular-nums text-[#FFE45C]">
                    {streakBonus !== undefined
                      ? `${streakBonus}d`
                      : sortedPlayers.length > 0
                        ? `#${
                            Math.max(
                              1,
                              sortedPlayers.findIndex((p) => p.playerId === currentUserId) + 1,
                            )
                          }`
                        : 'Solo'}
                  </div>
                </div>
              </div>

              {levelProgress && (
                <div
                  className={`mb-5 rounded-2xl px-3.5 py-3 border-2 ${
                    didLevelUp
                      ? 'bg-[#FFD84D] text-[#2E2422] border-[#2E2422] shadow-[0_3px_0_#2E2422]'
                      : 'bg-white/10 border-white/15 text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-xl border-2 border-[#2E2422] shrink-0 ${
                          didLevelUp ? 'bg-[#D93A86] text-white' : 'bg-[#FFD84D] text-[#5B2BE0]'
                        }`}
                      >
                        <Star className="w-4 h-4" fill="currentColor" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-extrabold text-sm sm:text-base truncate">
                          {didLevelUp
                            ? `Level Up! Level ${levelProgress.level}`
                            : `Level ${levelProgress.level} · ${levelProgress.title}`}
                        </div>
                        <div className={`text-[11px] ${didLevelUp ? 'text-[#2E2422]/75' : 'text-white/80'}`}>
                          {didLevelUp
                            ? `New title: ${levelProgress.title}`
                            : levelProgress.isMaxLevel
                              ? 'Max level reached!'
                              : `${levelProgress.xpRemaining.toLocaleString()} XP to Level ${levelProgress.level + 1}`}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] font-bold tabular-nums shrink-0">
                      {levelProgress.isMaxLevel ? 'MAX' : `${Math.round(levelProgress.progressPct)}%`}
                    </span>
                  </div>
                  <div
                    className={`mt-2 h-2 rounded-full overflow-hidden ${
                      didLevelUp ? 'bg-[#2E2422]/15' : 'bg-white/15'
                    }`}
                  >
                    <div
                      className="h-full rounded-full transition-[width] duration-500"
                      style={{
                        width: `${levelProgress.progressPct}%`,
                        background: didLevelUp
                          ? 'linear-gradient(90deg,#5B2BE0 0%,#D93A86 100%)'
                          : 'linear-gradient(90deg,#FFD84D 0%,#6EE7F9 100%)',
                      }}
                    />
                  </div>
                </div>
              )}

              {sortedPlayers.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-white/85 mb-2">
                    Final Room Podium
                  </div>
                  <div className="divide-y divide-white/10 md:divide-y-0 md:space-y-2">
                    {sortedPlayers.slice(0, 6).map((p, idx) => (
                      <div
                        key={p.playerId}
                        className={`flex items-center gap-3 py-3 md:px-3.5 md:py-2.5 md:rounded-xl md:border ${
                          p.playerId === currentUserId
                            ? 'bg-[#5B2BE0]/25 md:bg-[#5B2BE0]/45 px-2.5 rounded-xl md:border-amber-300/60'
                            : 'md:bg-white/5 md:border-white/8'
                        }`}
                      >
                        <span
                          className={`w-6 text-sm font-mono font-bold tabular-nums ${
                            idx === 0
                              ? 'text-[#FFE45C]'
                              : idx === 1
                                ? 'text-slate-200'
                                : idx === 2
                                  ? 'text-orange-300'
                                  : 'text-white/85'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <AvatarBadge config={p.avatarConfig} size="sm" />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-white truncate">
                            {p.displayName}
                          </div>
                          <div className="text-xs text-white/80 font-mono tabular-nums">
                            {p.correctCount}/{totalQuestions} correct
                          </div>
                        </div>
                        <div className="font-mono text-base font-bold tabular-nums text-[#FFE45C]">
                          {p.score.toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3 pt-4 border-t border-[#2E2422]">
              <button
                type="button"
                onClick={onPlayAgain}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 sm:py-3 rounded-xl font-display font-bold bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
              <button
                type="button"
                onClick={onViewLeaderboard}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 sm:py-3 rounded-xl font-display font-bold bg-[#FFD84D] text-[#2E2422] border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#FFE066] transition-colors whitespace-nowrap"
              >
                Leaderboard
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onGoHome}
                className="w-full sm:w-auto px-5 py-3 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/20 text-white transition-colors whitespace-nowrap"
              >
                Back to Play
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
