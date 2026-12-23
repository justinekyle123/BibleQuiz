export const MAX_LEVEL = 50;

/**
 * Total XP needed to reach a level. Level 1 starts at 0 XP.
 * Each level-up needs a bit more XP than the one before.
 */
export function xpForLevel(level: number): number {
  const n = Math.max(1, Math.floor(Number(level) || 1));
  return 100 * (n - 1) * (n + 3);
}

export function xpNeededForLevelUp(level: number): number {
  return xpForLevel(level + 1) - xpForLevel(level);
}

export interface LevelReward {
  level: number;
  title: string;
}

export const LEVEL_REWARDS: readonly LevelReward[] = [
  { level: 2, title: 'Explorer' },
  { level: 4, title: 'Storyteller' },
  { level: 6, title: 'Seeker' },
  { level: 9, title: 'Guide' },
  { level: 12, title: 'Disciple' },
  { level: 16, title: 'Teacher' },
  { level: 20, title: 'Elder' },
  { level: 25, title: 'Luminary' },
  { level: 30, title: 'Champion' },
  { level: 40, title: 'Legend' },
];

export function getLevelTitle(level: number): string {
  let title = 'Newcomer';
  for (const reward of LEVEL_REWARDS) {
    if (level >= reward.level) title = reward.title;
  }
  return title;
}

export function getNextLevelRewards(level: number, count = 3): LevelReward[] {
  return LEVEL_REWARDS.filter((reward) => reward.level > level).slice(0, count);
}

export interface LevelProgress {
  totalXp: number;
  level: number;
  title: string;
  levelStartXp: number;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpSpan: number;
  xpRemaining: number;
  progressPct: number;
  isMaxLevel: boolean;
}

export function getLevelProgress(totalXp: number): LevelProgress {
  const numeric = Number(totalXp);
  const xp = Number.isFinite(numeric) ? Math.max(0, Math.floor(numeric)) : 0;

  let level = 1;
  while (level < MAX_LEVEL && xp >= xpForLevel(level + 1)) level += 1;

  const levelStartXp = xpForLevel(level);
  const isMaxLevel = level >= MAX_LEVEL;
  const nextLevelXp = isMaxLevel ? null : xpForLevel(level + 1);
  const xpSpan = nextLevelXp !== null ? Math.max(1, nextLevelXp - levelStartXp) : 1;
  const xpIntoLevel = nextLevelXp !== null ? Math.max(0, Math.min(xpSpan, xp - levelStartXp)) : xpSpan;
  const xpRemaining = nextLevelXp !== null ? Math.max(0, nextLevelXp - xp) : 0;
  const progressPct = nextLevelXp !== null ? Math.min(100, Math.max(0, (xpIntoLevel / xpSpan) * 100)) : 100;

  return {
    totalXp: xp,
    level,
    title: getLevelTitle(level),
    levelStartXp,
    nextLevelXp,
    xpIntoLevel,
    xpSpan,
    xpRemaining,
    progressPct,
    isMaxLevel,
  };
}
