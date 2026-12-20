import React from 'react';
import { Check } from 'lucide-react';
import { RANK_TIERS, getRankProgress } from '@/lib/ranks';
import { getRankIcon } from './RankBadge';

interface RankLadderProps {
  score?: number | null;
  className?: string;
}

export default function RankLadder({ score = null, className = '' }: RankLadderProps) {
  const hasScore = typeof score === 'number';
  const current = hasScore ? getRankProgress(score) : null;

  return (
    <div className={`rounded-3xl bg-white/95 border-[3px] border-[#2E2422] shadow-[0_5px_0_0_#2E2422] p-4 sm:p-5 ${className}`}>
      <div className="mb-3">
        <div className="font-display font-bold text-base sm:text-lg text-[#2E2422]">
          Score Rank Ladder
        </div>
        <div className="text-xs text-[#2E2422]/70 mt-0.5">
          {current
            ? 'Every point you earn moves your rank forward.'
            : 'Earn points from quizzes and daily challenges to climb.'}
        </div>
      </div>

      <ol className="grid grid-cols-2 gap-2">
        {RANK_TIERS.map((tier) => {
          const reached = current ? current.score >= tier.minScore : false;
          const isCurrent = current?.tier.id === tier.id;
          const Icon = getRankIcon(tier.id);

          return (
            <li
              key={tier.id}
              title={tier.description}
              className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 ${
                isCurrent
                  ? 'bg-[#FFE9F5] border-[#5B3CE6]/45'
                  : reached
                    ? 'bg-[#FFF6FB] border-[#2E2422]/20'
                    : 'bg-white border-[#2E2422]/12'
              }`}
            >
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: current && !reached ? '#F4F3F8' : tier.softColor,
                  color: current && !reached ? '#9B95B0' : tier.color,
                }}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs font-semibold truncate ${
                      current && !reached ? 'text-[#2E2422]/60' : 'text-[#2E2422]'
                    }`}
                  >
                    {tier.name}
                  </span>
                  {isCurrent && (
                    <span className="text-[9px] font-bold uppercase tracking-wide text-[#5B2BE0] shrink-0">
                      You
                    </span>
                  )}
                </div>
                <div className="text-[10px] font-mono tabular-nums text-[#2E2422]/65">
                  {tier.minScore.toLocaleString()}+ pts
                </div>
              </div>
              {current && reached && (
                <Check
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isCurrent ? 'text-[#5B2BE0]' : 'text-emerald-600'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
