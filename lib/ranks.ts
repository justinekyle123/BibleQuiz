export type RankTierId =
  | 'seeker'
  | 'scribe'
  | 'disciple'
  | 'teacher'
  | 'elder'
  | 'luminary'
  | 'champion';

export interface RankTier {
  id: RankTierId;
  name: string;
  minScore: number;
  description: string;
  color: string;
  lightColor: string;
  softColor: string;
  borderColor: string;
}

export const RANK_TIERS: readonly RankTier[] = [
  {
    id: 'seeker',
    name: 'Seeker',
    minScore: 0,
    description: 'Your first steps into Scripture.',
    color: '#475569',
    lightColor: '#CBD5E1',
    softColor: '#F1F5F9',
    borderColor: '#E2E8F0',
  },
  {
    id: 'scribe',
    name: 'Scribe',
    minScore: 2500,
    description: 'You are building a steady habit.',
    color: '#0369A1',
    lightColor: '#7DD3FC',
    softColor: '#E0F2FE',
    borderColor: '#BAE6FD',
  },
  {
    id: 'disciple',
    name: 'Disciple',
    minScore: 7500,
    description: 'You learn and follow the Word.',
    color: '#0F766E',
    lightColor: '#5EEAD4',
    softColor: '#CCFBF1',
    borderColor: '#99F6E4',
  },
  {
    id: 'teacher',
    name: 'Teacher',
    minScore: 15000,
    description: 'You know the stories well.',
    color: '#4338CA',
    lightColor: '#A5B4FC',
    softColor: '#E0E7FF',
    borderColor: '#C7D2FE',
  },
  {
    id: 'elder',
    name: 'Elder',
    minScore: 30000,
    description: 'Wisdom guides your answers.',
    color: '#6D28D9',
    lightColor: '#C4B5FD',
    softColor: '#EDE9FE',
    borderColor: '#DDD6FE',
  },
  {
    id: 'luminary',
    name: 'Luminary',
    minScore: 60000,
    description: 'Your light shines on the leaderboard.',
    color: '#A21CAF',
    lightColor: '#F0ABFC',
    softColor: '#FAE8FF',
    borderColor: '#F5D0FE',
  },
  {
    id: 'champion',
    name: 'Champion',
    minScore: 100000,
    description: 'The highest score rank in SelahQuest.',
    color: '#B45309',
    lightColor: '#FCD34D',
    softColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
];

export interface RankProgress {
  score: number;
  tier: RankTier;
  tierIndex: number;
  level: number;
  tierCount: number;
  nextTier: RankTier | null;
  nextTierMinScore: number | null;
  pointsToNext: number;
  progressPoints: number;
  progressPct: number;
  isMaxRank: boolean;
}

/**
 * Rank always comes from the player's cumulative total score.
 * No extra saved field is needed, so ranks update as soon as new points are recorded.
 */
export function getRankProgress(totalScore: number): RankProgress {
  const numeric = Number(totalScore);
  const score = Number.isFinite(numeric) ? Math.max(0, Math.floor(numeric)) : 0;

  let tierIndex = 0;
  for (let i = 0; i < RANK_TIERS.length; i += 1) {
    if (score >= RANK_TIERS[i].minScore) tierIndex = i;
  }

  const tier = RANK_TIERS[tierIndex];
  const nextTier = tierIndex < RANK_TIERS.length - 1 ? RANK_TIERS[tierIndex + 1] : null;
  const tierSpan = nextTier ? nextTier.minScore - tier.minScore : 0;
  const progressPoints = nextTier
    ? Math.max(0, Math.min(tierSpan, score - tier.minScore))
    : 0;
  const progressPct =
    nextTier && tierSpan > 0 ? Math.min(100, Math.max(0, (progressPoints / tierSpan) * 100)) : 100;
  const pointsToNext = nextTier ? Math.max(0, nextTier.minScore - score) : 0;

  return {
    score,
    tier,
    tierIndex,
    level: tierIndex + 1,
    tierCount: RANK_TIERS.length,
    nextTier,
    nextTierMinScore: nextTier ? nextTier.minScore : null,
    pointsToNext,
    progressPoints,
    progressPct,
    isMaxRank: nextTier === null,
  };
}
