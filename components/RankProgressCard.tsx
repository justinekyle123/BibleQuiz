import React from 'react';
import { Crown } from 'lucide-react';
import { getRankProgress } from '@/lib/ranks';
import { getRankIcon } from './RankBadge';

interface RankProgressCardProps {
  score: number;
  title?: string;
  tone?: 'light' | 'dark';
  className?: string;
}

export default function RankProgressCard({
  score,
  title = 'Your Rank',
  tone = 'light',
  className = '',
}: RankProgressCardProps) {
  const progress = getRankProgress(score);
  const { tier, level, tierCount, nextTier, pointsToNext, progressPct, isMaxRank } = progress;
  const Icon = getRankIcon(tier.id);
  const isDark = tone === 'dark';
  const accentColor = isDark ? tier.lightColor : tier.color;
  const mutedText = isDark ? 'text-white/85' : 'text-[#2E2422]/70';

  return (
    <div
      className={`rounded-3xl border p-5 sm:p-6 ${
        isDark ? 'bg-[#D93A86] border-[#2E2422] text-white' : 'bg-white border-[#2E2422]/20 text-[#2E2422]'
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : tier.softColor,
              color: accentColor,
            }}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${mutedText}`}>
              {title}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span
                className="font-display text-xl sm:text-2xl font-bold leading-tight"
                style={{ color: accentColor }}
              >
                {tier.name}
              </span>
              <span className={`text-[11px] sm:text-xs font-mono font-semibold ${mutedText}`}>
                Rank {level} of {tierCount}
              </span>
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className={`text-[11px] ${mutedText}`}>Total Score</div>
          <div className="font-mono text-lg sm:text-xl font-bold tabular-nums">
            {progress.score.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div
          className={`h-2.5 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-[#EEF0F6]'}`}
          role="progressbar"
          aria-label={nextTier ? `Progress to ${nextTier.name}` : `${tier.name} top rank`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progressPct)}
        >
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{
              width: `${progressPct}%`,
              backgroundColor: isDark ? tier.lightColor : tier.color,
            }}
          />
        </div>

        <div className={`flex items-center justify-between gap-3 mt-2 text-[11px] sm:text-xs ${mutedText}`}>
          {isMaxRank || !nextTier ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                Top rank reached. Keep scoring to hold your place.
              </span>
              <span className="font-mono tabular-nums">MAX</span>
            </>
          ) : (
            <>
              <span>
                <strong style={{ color: accentColor }}>{pointsToNext.toLocaleString()} pts</strong>{' '}
                to {nextTier.name}
              </span>
              <span className="font-mono tabular-nums">{Math.round(progressPct)}%</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
