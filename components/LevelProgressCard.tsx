import React from 'react';
import { Lock, Sparkles, Star } from 'lucide-react';
import {
  getLevelProgress,
  getNextLevelRewards,
  MAX_LEVEL,
  xpNeededForLevelUp,
} from '@/lib/levels';

interface LevelProgressCardProps {
  totalScore: number;
  title?: string;
  tone?: 'light' | 'dark';
  showRewards?: boolean;
  className?: string;
}

export default function LevelProgressCard({
  totalScore,
  title = 'Level Progress',
  tone = 'light',
  showRewards = true,
  className = '',
}: LevelProgressCardProps) {
  const progress = getLevelProgress(totalScore);
  const { level, title: levelTitle, nextLevelXp, xpRemaining, progressPct, isMaxLevel, xpIntoLevel, xpSpan } =
    progress;
  const upNext = getNextLevelRewards(level, 1)[0];
  const rewards = getNextLevelRewards(level, 3);
  const isDark = tone === 'dark';
  const mutedText = isDark ? 'text-white/85' : 'text-[#2E2422]/70';

  return (
    <div
      className={`rounded-3xl border p-5 sm:p-6 ${
        isDark
          ? 'bg-[#5B2BE0] border-[#2E2422] text-white'
          : 'bg-white/95 border-[3px] border-[#2E2422] shadow-[0_5px_0_0_#2E2422] text-[#2E2422]'
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="relative w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422]"
            style={{
              backgroundColor: isDark ? '#FFD84D' : '#FFD84D',
              color: '#5B2BE0',
            }}
          >
            <Star className="w-5 h-5" fill="currentColor" />
            <span className="absolute -bottom-2 -right-2 min-w-[24px] h-6 px-1 rounded-full bg-[#2E2422] text-[#FFE45C] text-[10px] font-mono font-bold flex items-center justify-center">
              {level}
            </span>
          </div>
          <div className="min-w-0">
            <div className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${mutedText}`}>
              {title}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-display text-xl sm:text-2xl font-extrabold leading-tight">
                Level {level}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  isDark ? 'bg-white/15 text-[#FFE45C]' : 'bg-[#F5F3FF] text-[#5B2BE0]'
                }`}
              >
                {levelTitle}
              </span>
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className={`text-[11px] ${mutedText}`}>Total XP</div>
          <div className="font-mono text-lg sm:text-xl font-bold tabular-nums">
            {progress.totalXp.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div
          className={`h-3 rounded-full overflow-hidden border-2 ${
            isDark ? 'bg-white/15 border-[#2E2422]' : 'bg-[#EEF0F6] border-[#2E2422]/15'
          }`}
          role="progressbar"
          aria-label={nextLevelXp !== null ? `Progress to level ${level + 1}` : 'Max level reached'}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progressPct)}
        >
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg,#5B2BE0 0%,#D93A86 55%,#FFD84D 100%)',
            }}
          />
        </div>

        <div className={`flex items-center justify-between gap-3 mt-2 text-[11px] sm:text-xs ${mutedText}`}>
          {isMaxLevel ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Max level reached!
              </span>
              <span className="font-mono tabular-nums">
                Lv {level}/{MAX_LEVEL}
              </span>
            </>
          ) : (
            <>
              <span>
                <strong className={isDark ? 'text-[#FFE45C]' : 'text-[#5B2BE0]'}>
                  {xpRemaining.toLocaleString()} XP
                </strong>{' '}
                to Level {level + 1}
              </span>
              <span className="font-mono tabular-nums">
                {xpIntoLevel.toLocaleString()} / {xpSpan.toLocaleString()}
              </span>
            </>
          )}
        </div>

        {!isMaxLevel && upNext && (
          <div
            className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
              isDark ? 'bg-white/10 text-white/90' : 'bg-[#FFF6FB] text-[#2E2422]/80 border border-[#2E2422]/12'
            }`}
          >
            <Sparkles className="w-3 h-3 text-amber-400" />
            Level {upNext.level} title: {upNext.title}
            <span className="opacity-70 font-mono">
              ({xpNeededForLevelUp(level).toLocaleString()} XP this level)
            </span>
          </div>
        )}
      </div>

      {showRewards && rewards.length > 0 && (
        <div className={`mt-4 pt-3 border-t ${isDark ? 'border-white/15' : 'border-[#2E2422]/12'}`}>
          <div className={`text-[10px] font-semibold uppercase tracking-[0.12em] mb-2 ${mutedText}`}>
            Upcoming Titles
          </div>
          <div className="flex flex-wrap gap-1.5">
            {rewards.map((reward) => (
              <span
                key={reward.level}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold ${
                  isDark
                    ? 'bg-white/10 text-white/85'
                    : 'bg-[#F5F3FF] text-[#2E2422]/75 border border-[#5B3CE6]/15'
                }`}
              >
                <Lock className="w-2.5 h-2.5 opacity-60" />
                Lv {reward.level} · {reward.title}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
