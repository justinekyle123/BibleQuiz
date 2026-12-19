import type { AccessoryStyle, HatStyle, PropStyle } from './types';
import { getTodayDateKey, getYesterdayDateKey } from './questions';

export const STREAK_CALENDAR_STORAGE_KEY = 'selahquest_streak_calendar_v1';

export type UnlockCategory = 'hat' | 'accessory' | 'prop' | 'pedestalColor';

export interface CosmeticUnlockRef {
  category: UnlockCategory;
  id: string;
  label: string;
  requiredDays: number;
  description: string;
}

export interface StreakMilestone {
  id: string;
  day: number;
  title: string;
  xpBonus: number;
  multiplier: number;
  cosmetic?: CosmeticUnlockRef;
}

export const STREAK_MULTIPLIER_TIERS: { minDays: number; multiplier: number; label: string }[] = [
  { minDays: 0, multiplier: 1.0, label: 'Starter' },
  { minDays: 3, multiplier: 1.25, label: 'Steadfast' },
  { minDays: 5, multiplier: 1.5, label: 'Devoted' },
  { minDays: 7, multiplier: 1.75, label: 'Faithful' },
  { minDays: 14, multiplier: 2.0, label: 'Luminary' },
];

export const STREAK_MILESTONES: StreakMilestone[] = [
  {
    id: 'day-1',
    day: 1,
    title: 'First Light',
    xpBonus: 150,
    multiplier: 1.0,
  },
  {
    id: 'day-2',
    day: 2,
    title: 'Morning Mercy',
    xpBonus: 250,
    multiplier: 1.0,
  },
  {
    id: 'day-3',
    day: 3,
    title: 'Steadfast Flame',
    xpBonus: 400,
    multiplier: 1.25,
    cosmetic: {
      category: 'pedestalColor',
      id: '#D97706',
      label: 'Solar Gold Pedestal',
      requiredDays: 3,
      description: 'Warm sunlit amber pedestal stone',
    },
  },
  {
    id: 'day-5',
    day: 5,
    title: 'Starlight Crown',
    xpBonus: 650,
    multiplier: 1.5,
    cosmetic: {
      category: 'hat',
      id: 'celestial',
      label: 'Celestial Crown',
      requiredDays: 5,
      description: 'Floating golden star-diadem with orbiting gems',
    },
  },
  {
    id: 'day-7',
    day: 7,
    title: 'Sabbath Triumph',
    xpBonus: 1000,
    multiplier: 1.75,
    cosmetic: {
      category: 'accessory',
      id: 'radiant',
      label: 'Radiant Wings',
      requiredDays: 7,
      description: 'Glowing gold-tipped animated seraph wings',
    },
  },
  {
    id: 'day-14',
    day: 14,
    title: 'Scroll Keeper',
    xpBonus: 2000,
    multiplier: 2.0,
    cosmetic: {
      category: 'prop',
      id: 'scroll',
      label: 'Wisdom Scroll',
      requiredDays: 14,
      description: 'Golden-capped ancient scroll with scarlet seal',
    },
  },
];

export const STREAK_COSMETIC_UNLOCKS: CosmeticUnlockRef[] = STREAK_MILESTONES.flatMap((m) =>
  m.cosmetic ? [m.cosmetic] : [],
);

export const DAILY_CHECK_IN_XP = 100;

export function getStreakMultiplier(streak: number): number {
  let mult = 1.0;
  for (const tier of STREAK_MULTIPLIER_TIERS) {
    if (streak >= tier.minDays) mult = tier.multiplier;
  }
  return mult;
}

export function getMultiplierTierLabel(streak: number): string {
  let label = STREAK_MULTIPLIER_TIERS[0].label;
  for (const tier of STREAK_MULTIPLIER_TIERS) {
    if (streak >= tier.minDays) label = tier.label;
  }
  return label;
}

export function getNextMultiplierTier(
  streak: number,
): { minDays: number; multiplier: number; label: string; daysRemaining: number } | null {
  for (const tier of STREAK_MULTIPLIER_TIERS) {
    if (streak < tier.minDays) {
      return {
        ...tier,
        daysRemaining: tier.minDays - streak,
      };
    }
  }
  return null;
}

export function getCosmeticUnlockReq(
  category: UnlockCategory,
  id: string,
): CosmeticUnlockRef | undefined {
  const norm = id.toLowerCase();
  return STREAK_COSMETIC_UNLOCKS.find(
    (c) => c.category === category && c.id.toLowerCase() === norm,
  );
}

export function isCosmeticUnlocked(
  category: UnlockCategory,
  id: string,
  bestStreak: number,
): boolean {
  const req = getCosmeticUnlockReq(category, id);
  if (!req) return true;
  return bestStreak >= req.requiredDays;
}

export function isHatLocked(id: HatStyle, bestStreak: number): boolean {
  return !isCosmeticUnlocked('hat', id, bestStreak);
}

export function isAccessoryLocked(id: AccessoryStyle, bestStreak: number): boolean {
  return !isCosmeticUnlocked('accessory', id, bestStreak);
}

export function isPropLocked(id: PropStyle, bestStreak: number): boolean {
  return !isCosmeticUnlocked('prop', id, bestStreak);
}

export interface StreakCalendarLocalState {
  claimedMilestoneIds: string[];
  checkedInDates: string[];
  guestPlayedDates: string[];
  guestStreak: number;
  guestBestStreak: number;
  guestBonusXp: number;
  lastCheckInDate: string;
}

const DEFAULT_CALENDAR_STATE: StreakCalendarLocalState = {
  claimedMilestoneIds: [],
  checkedInDates: [],
  guestPlayedDates: [],
  guestStreak: 0,
  guestBestStreak: 0,
  guestBonusXp: 0,
  lastCheckInDate: '',
};

export function readStreakCalendarState(): StreakCalendarLocalState {
  if (typeof window === 'undefined') return DEFAULT_CALENDAR_STATE;
  try {
    const raw = window.localStorage.getItem(STREAK_CALENDAR_STORAGE_KEY);
    if (!raw) return DEFAULT_CALENDAR_STATE;
    const parsed = JSON.parse(raw) as Partial<StreakCalendarLocalState>;
    return {
      claimedMilestoneIds: Array.isArray(parsed.claimedMilestoneIds)
        ? parsed.claimedMilestoneIds.filter((s): s is string => typeof s === 'string')
        : [],
      checkedInDates: Array.isArray(parsed.checkedInDates)
        ? parsed.checkedInDates.filter((s): s is string => typeof s === 'string')
        : [],
      guestPlayedDates: Array.isArray(parsed.guestPlayedDates)
        ? parsed.guestPlayedDates.filter((s): s is string => typeof s === 'string')
        : [],
      guestStreak: typeof parsed.guestStreak === 'number' ? Math.max(0, parsed.guestStreak) : 0,
      guestBestStreak:
        typeof parsed.guestBestStreak === 'number' ? Math.max(0, parsed.guestBestStreak) : 0,
      guestBonusXp: typeof parsed.guestBonusXp === 'number' ? Math.max(0, parsed.guestBonusXp) : 0,
      lastCheckInDate: typeof parsed.lastCheckInDate === 'string' ? parsed.lastCheckInDate : '',
    };
  } catch {
    return DEFAULT_CALENDAR_STATE;
  }
}

export function writeStreakCalendarState(next: StreakCalendarLocalState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STREAK_CALENDAR_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage limits
  }
}

export function recordGuestDailyCompletion(dateKey = getTodayDateKey()): StreakCalendarLocalState {
  const current = readStreakCalendarState();
  const yesterday = getYesterdayDateKey();
  const playedSet = new Set(current.guestPlayedDates);
  const alreadyPlayedToday = playedSet.has(dateKey);
  playedSet.add(dateKey);

  let nextStreak = current.guestStreak;
  if (!alreadyPlayedToday) {
    if (current.guestPlayedDates.includes(yesterday)) {
      nextStreak = current.guestStreak + 1;
    } else {
      nextStreak = 1;
    }
  }
  const next: StreakCalendarLocalState = {
    ...current,
    guestPlayedDates: Array.from(playedSet).slice(-120),
    guestStreak: nextStreak,
    guestBestStreak: Math.max(current.guestBestStreak, nextStreak),
  };
  writeStreakCalendarState(next);
  return next;
}

export interface MonthCalendarDay {
  dateKey: string;
  dayNum: number;
  inMonth: boolean;
  isToday: boolean;
  isFuture: boolean;
  isCompleted: boolean;
  isStreakDay: boolean;
  isMilestoneDay: boolean;
}

export interface MonthCalendarData {
  monthLabel: string;
  days: MonthCalendarDay[];
}

export function buildMonthCalendarGrid(params: {
  todayKey?: string;
  currentStreak: number;
  lastActiveDate?: string;
  completedDates: string[];
}): MonthCalendarData {
  const todayKey = params.todayKey ?? getTodayDateKey();
  const [yStr, mStr, dStr] = todayKey.split('-');
  const year = Number(yStr);
  const monthIdx = Number(mStr) - 1;
  const todayNum = Number(dStr);

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const monthLabel = `${monthNames[monthIdx]} ${year}`;

  const completedSet = new Set(params.completedDates);
  const streakDateSet = new Set<string>();

  if (params.currentStreak > 0) {
    const anchorKey = params.lastActiveDate || todayKey;
    const [ay, am, ad] = anchorKey.split('-').map(Number);
    if (!Number.isNaN(ay) && !Number.isNaN(am) && !Number.isNaN(ad)) {
      const cursor = new Date(Date.UTC(ay, am - 1, ad));
      for (let i = 0; i < Math.min(params.currentStreak, 60); i++) {
        const key = `${cursor.getUTCFullYear()}-${String(cursor.getUTCMonth() + 1).padStart(2, '0')}-${String(cursor.getUTCDate()).padStart(2, '0')}`;
        streakDateSet.add(key);
        cursor.setUTCDate(cursor.getUTCDate() - 1);
      }
    }
  }

  const firstOfMonth = new Date(Date.UTC(year, monthIdx, 1));
  const startWeekday = firstOfMonth.getUTCDay(); // 0 = Sun
  const daysInMonth = new Date(Date.UTC(year, monthIdx + 1, 0)).getUTCDate();

  const days: MonthCalendarDay[] = [];

  // Leading empty cells from previous month
  const prevMonthDays = new Date(Date.UTC(year, monthIdx, 0)).getUTCDate();
  for (let i = startWeekday - 1; i >= 0; i--) {
    const prevDate = new Date(Date.UTC(year, monthIdx - 1, prevMonthDays - i));
    const key = `${prevDate.getUTCFullYear()}-${String(prevDate.getUTCMonth() + 1).padStart(2, '0')}-${String(prevDate.getUTCDate()).padStart(2, '0')}`;
    days.push({
      dateKey: key,
      dayNum: prevDate.getUTCDate(),
      inMonth: false,
      isToday: false,
      isFuture: false,
      isCompleted: completedSet.has(key) || streakDateSet.has(key),
      isStreakDay: streakDateSet.has(key),
      isMilestoneDay: false,
    });
  }

  const milestoneDays = new Set([3, 5, 7, 14]);
  const projectedMilestoneKeys = new Set<string>();
  const baseDate = new Date(Date.UTC(year, monthIdx, todayNum));
  for (const m of milestoneDays) {
    const diff = m - params.currentStreak;
    if (diff >= 0 && diff <= 31) {
      const target = new Date(baseDate.getTime());
      target.setUTCDate(target.getUTCDate() + diff);
      const tKey = `${target.getUTCFullYear()}-${String(target.getUTCMonth() + 1).padStart(2, '0')}-${String(target.getUTCDate()).padStart(2, '0')}`;
      projectedMilestoneKeys.add(tKey);
    }
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const key = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isCompleted = completedSet.has(key) || streakDateSet.has(key);
    days.push({
      dateKey: key,
      dayNum: day,
      inMonth: true,
      isToday: day === todayNum,
      isFuture: day > todayNum,
      isCompleted,
      isStreakDay: streakDateSet.has(key),
      isMilestoneDay: projectedMilestoneKeys.has(key),
    });
  }

  // Trailing cells to fill final week row cleanly
  const remainder = days.length % 7;
  if (remainder > 0) {
    const needed = 7 - remainder;
    for (let i = 1; i <= needed; i++) {
      const nextDate = new Date(Date.UTC(year, monthIdx + 1, i));
      const key = `${nextDate.getUTCFullYear()}-${String(nextDate.getUTCMonth() + 1).padStart(2, '0')}-${String(nextDate.getUTCDate()).padStart(2, '0')}`;
      days.push({
        dateKey: key,
        dayNum: i,
        inMonth: false,
        isToday: false,
        isFuture: true,
        isCompleted: false,
        isStreakDay: false,
        isMilestoneDay: false,
      });
    }
  }

  return { monthLabel, days };
}
