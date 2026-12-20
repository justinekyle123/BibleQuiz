'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Crown,
  Feather,
  Flame,
  Gift,
  Lock,
  ScrollText,
  Sparkles,
  Zap,
  ArrowRight,
  Palette,
} from 'lucide-react';
import { getTodayDateKey } from '@/lib/questions';
import { claimStreakBonusXp } from '@/lib/quizService';
import { playClickSound, playPowerUpSound, playVictorySound } from '@/lib/sound';
import {
  buildMonthCalendarGrid,
  DAILY_CHECK_IN_XP,
  getMultiplierTierLabel,
  getNextMultiplierTier,
  getStreakMultiplier,
  readStreakCalendarState,
  STREAK_COSMETIC_UNLOCKS,
  STREAK_MILESTONES,
  STREAK_MULTIPLIER_TIERS,
  writeStreakCalendarState,
  type CosmeticUnlockRef,
  type StreakCalendarLocalState,
  type StreakMilestone,
} from '@/lib/streakRewards';
import type { AccessoryStyle, AvatarConfig, HatStyle, PropStyle } from '@/lib/types';
import { useAuth } from './AuthProvider';
import ConfettiCanvas, { type ConfettiVariant } from './ConfettiCanvas';
import FloatingXpPopups, { type FloatingPopupItem } from './FloatingXpPopups';

interface DailyStreakCalendarProps {
  completedToday: boolean;
  onOpenCharacterStudio?: () => void;
}

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function CosmeticIcon({ unlock, className }: { unlock: CosmeticUnlockRef; className?: string }) {
  if (unlock.category === 'hat') return <Crown className={className} />;
  if (unlock.category === 'accessory') return <Feather className={className} />;
  if (unlock.category === 'prop') return <ScrollText className={className} />;
  return <Palette className={className} />;
}

export default function DailyStreakCalendar({
  completedToday,
  onOpenCharacterStudio,
}: DailyStreakCalendarProps) {
  const { user, profile, avatarConfig, setLocalAvatar, persistAvatarAndName, displayName, setProfileState } =
    useAuth();
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const [calState, setCalState] = useState<StreakCalendarLocalState>(() => ({
    claimedMilestoneIds: [],
    checkedInDates: [],
    guestPlayedDates: [],
    guestStreak: 0,
    guestBestStreak: 0,
    guestBonusXp: 0,
    lastCheckInDate: '',
  }));
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [justClaimedMsg, setJustClaimedMsg] = useState<string | null>(null);
  const [equippedKey, setEquippedKey] = useState<string | null>(null);
  const [confettiBurst, setConfettiBurst] = useState<{
    key: number;
    variant: ConfettiVariant;
    intensity: number;
  }>({ key: 0, variant: 'milestone', intensity: 1 });
  const [popups, setPopups] = useState<FloatingPopupItem[]>([]);
  const popupSeqRef = useRef(0);

  const launchRewardCelebration = (
    label: string,
    sublabel: string,
    variant: ConfettiVariant,
    intensity = 1,
  ) => {
    popupSeqRef.current += 1;
    const id = `reward-${popupSeqRef.current}`;
    setConfettiBurst((prev) => ({ key: prev.key + 1, variant, intensity }));
    setPopups((prev) => [
      ...prev.slice(-1),
      { id, label, sublabel, tone: variant === 'victory' ? 'victory' : 'streak' },
    ]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((item) => item.id !== id));
    }, 2400);
  };

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setCalState(readStreakCalendarState());
    });
    return () => {
      active = false;
    };
  }, [completedToday, profile?.currentStreak, profile?.lastDailyDate]);

  const effectiveStreak = Math.max(profile?.currentStreak ?? 0, calState.guestStreak);
  const effectiveBest = Math.max(
    profile?.bestStreak ?? 0,
    effectiveStreak,
    calState.guestBestStreak,
  );
  const multiplier = getStreakMultiplier(effectiveStreak);
  const tierLabel = getMultiplierTierLabel(effectiveStreak);
  const nextTier = getNextMultiplierTier(effectiveStreak);
  const checkedInToday = calState.lastCheckInDate === todayKey || calState.checkedInDates.includes(todayKey);
  const lastDailyDate = profile?.lastDailyDate;

  const completedDates = useMemo(() => {
    const merged = new Set<string>([...calState.checkedInDates, ...calState.guestPlayedDates]);
    if (lastDailyDate) merged.add(lastDailyDate);
    if (completedToday) merged.add(todayKey);
    return Array.from(merged);
  }, [calState.checkedInDates, calState.guestPlayedDates, lastDailyDate, completedToday, todayKey]);

  const monthData = useMemo(
    () =>
      buildMonthCalendarGrid({
        todayKey,
        currentStreak: effectiveStreak,
        lastActiveDate: lastDailyDate || (completedToday ? todayKey : undefined),
        completedDates,
      }),
    [todayKey, effectiveStreak, lastDailyDate, completedToday, completedDates],
  );

  const tierProgressPct = useMemo(() => {
    if (!nextTier) return 100;
    let floor = 0;
    for (const tier of STREAK_MULTIPLIER_TIERS) {
      if (effectiveStreak >= tier.minDays) floor = tier.minDays;
    }
    const span = Math.max(1, nextTier.minDays - floor);
    return Math.min(100, Math.round(((effectiveStreak - floor) / span) * 100));
  }, [effectiveStreak, nextTier]);

  const showToast = (msg: string) => {
    setJustClaimedMsg(msg);
    window.setTimeout(() => {
      setJustClaimedMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const awardBonusXp = async (xp: number) => {
    if (user && profile) {
      try {
        const updated = await claimStreakBonusXp({ user, profile, xpAmount: xp });
        setProfileState(updated);
      } catch {
        // fallback toast still displays claim feedback
      }
    }
  };

  const handleDailyCheckIn = async () => {
    if (checkedInToday || claimingId) return;
    setClaimingId('checkin');
    const nextDates = Array.from(new Set([...calState.checkedInDates, todayKey])).slice(-120);
    const nextState: StreakCalendarLocalState = {
      ...calState,
      checkedInDates: nextDates,
      lastCheckInDate: todayKey,
      guestBonusXp: calState.guestBonusXp + DAILY_CHECK_IN_XP,
    };
    writeStreakCalendarState(nextState);
    setCalState(nextState);
    await awardBonusXp(DAILY_CHECK_IN_XP);
    playPowerUpSound();
    launchRewardCelebration(`+${DAILY_CHECK_IN_XP} XP`, 'Daily Check-In!', 'milestone', 0.95);
    showToast(`Daily check-in claimed! +${DAILY_CHECK_IN_XP} XP added to your score.`);
    setClaimingId(null);
  };

  const handleClaimMilestone = async (milestone: StreakMilestone) => {
    const unlocked = effectiveBest >= milestone.day;
    const alreadyClaimed = calState.claimedMilestoneIds.includes(milestone.id);
    if (!unlocked || alreadyClaimed || claimingId) return;

    setClaimingId(milestone.id);
    const nextClaimed = Array.from(new Set([...calState.claimedMilestoneIds, milestone.id]));
    const nextState: StreakCalendarLocalState = {
      ...calState,
      claimedMilestoneIds: nextClaimed,
      guestBonusXp: calState.guestBonusXp + milestone.xpBonus,
    };
    writeStreakCalendarState(nextState);
    setCalState(nextState);
    await awardBonusXp(milestone.xpBonus);
    playVictorySound(Boolean(milestone.cosmetic));
    launchRewardCelebration(
      `+${milestone.xpBonus.toLocaleString()} XP`,
      milestone.cosmetic ? `${milestone.cosmetic.label} Unlocked!` : `${milestone.title}!`,
      milestone.cosmetic ? 'victory' : 'milestone',
      milestone.cosmetic ? 1.25 : 1.0,
    );
    showToast(
      milestone.cosmetic
        ? `Claimed ${milestone.title}! +${milestone.xpBonus.toLocaleString()} XP & ${milestone.cosmetic.label} unlocked!`
        : `Claimed ${milestone.title}! +${milestone.xpBonus.toLocaleString()} XP added!`,
    );
    setClaimingId(null);
  };

  const handleEquipCosmetic = async (cosmetic: CosmeticUnlockRef) => {
    playClickSound();
    const nextConfig: AvatarConfig = { ...avatarConfig };
    if (cosmetic.category === 'hat') nextConfig.hat = cosmetic.id as HatStyle;
    else if (cosmetic.category === 'accessory') nextConfig.accessory = cosmetic.id as AccessoryStyle;
    else if (cosmetic.category === 'prop') nextConfig.prop = cosmetic.id as PropStyle;
    else if (cosmetic.category === 'pedestalColor') nextConfig.pedestalColor = cosmetic.id;

    setLocalAvatar(nextConfig);
    setEquippedKey(`${cosmetic.category}:${cosmetic.id}`);
    window.setTimeout(() => setEquippedKey(null), 2000);
    if (user && profile) {
      try {
        await persistAvatarAndName(displayName, nextConfig);
      } catch {
        // non-fatal, already updated locally
      }
    }
    showToast(`${cosmetic.label} equipped on your 3D avatar!`);
  };

  const isCosmeticEquipped = (cosmetic: CosmeticUnlockRef): boolean => {
    if (cosmetic.category === 'hat') return avatarConfig.hat === cosmetic.id;
    if (cosmetic.category === 'accessory') return avatarConfig.accessory === cosmetic.id;
    if (cosmetic.category === 'prop') return avatarConfig.prop === cosmetic.id;
    return avatarConfig.pedestalColor.toLowerCase() === cosmetic.id.toLowerCase();
  };

  const claimableCount = STREAK_MILESTONES.filter(
    (m) => effectiveBest >= m.day && !calState.claimedMilestoneIds.includes(m.id),
  ).length;

  return (
    <section className="space-y-0 md:space-y-6 bg-transparent">
      <ConfettiCanvas
        triggerKey={confettiBurst.key}
        variant={confettiBurst.variant}
        intensity={confettiBurst.intensity}
      />
      <FloatingXpPopups items={popups} positionClass="top-[24%] sm:top-[22%]" />
      {/* Feedback Toast */}
      <AnimatePresence>
        {justClaimedMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-4 mt-4 md:mx-0 md:mt-0 rounded-2xl bg-emerald-600 text-white px-4 py-3 text-sm font-semibold flex items-center gap-2.5 shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-[#FFE45C] shrink-0" />
            <span className="flex-1">{justClaimedMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Multiplier + Daily Check-In Strip */}
      <div className="md:bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] px-5 py-5 md:p-6 border-b border-[#2E2422]/12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B2BE0]">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                Streak Calendar &amp; Rewards
              </span>
              {claimableCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FFD84D] text-[#2E2422] border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422]">
                  {claimableCount} to claim
                </span>
              )}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2E2422]">
              Keep the flame lit for XP boosts &amp; 3D gear
            </h2>
            <p className="text-xs sm:text-sm text-[#2E2422]/70">
              Active tier: <span className="font-semibold text-[#2E2422]">{tierLabel}</span>{' '}
              <span aria-hidden="true">·</span>{' '}
              <span className="font-mono font-bold text-[#5B2BE0]">{multiplier.toFixed(2)}× XP</span>{' '}
              {nextTier
                ? `(${nextTier.daysRemaining}d to ${nextTier.multiplier.toFixed(2)}×)`
                : '(Max multiplier unlocked!)'}
            </p>
          </div>

          <button
            type="button"
            disabled={checkedInToday || claimingId === 'checkin'}
            onClick={() => void handleDailyCheckIn()}
            className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-display font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default ${
              checkedInToday
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4]'
            }`}
          >
            {checkedInToday ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Checked In Today
              </>
            ) : (
              <>
                <Gift className="w-4 h-4 text-[#FFE45C]" />
                Claim Daily Check-In (+{DAILY_CHECK_IN_XP} XP)
              </>
            )}
          </button>
        </div>

        {/* Live XP Multiplier Tier Progress */}
        <div className="mt-5 pt-4 border-t border-[#2E2422]/12">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-[#2E2422]/80 inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              XP Multiplier Track
            </span>
            <span className="font-mono font-bold tabular-nums text-[#5B2BE0]">
              {effectiveStreak}d {nextTier ? `/ ${nextTier.minDays}d` : '· Max Tier'}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#EFEBF9] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${tierProgressPct}%` }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-[#5B2BE0]"
            />
          </div>
          <div className="grid grid-cols-5 gap-1 mt-2.5">
            {STREAK_MULTIPLIER_TIERS.map((tier) => {
              const reached = effectiveStreak >= tier.minDays;
              return (
                <div
                  key={tier.minDays}
                  className={`text-center px-1 py-1.5 rounded-lg text-[10px] sm:text-xs font-mono transition-colors ${
                    reached
                      ? 'bg-[#5B2BE0]/10 text-[#4227BD] font-bold'
                      : 'bg-[#FFF6FB] text-[#2E2422]/60'
                  }`}
                >
                  <div>{tier.multiplier.toFixed(tier.multiplier % 1 === 0 ? 1 : 2)}×</div>
                  <div className="font-sans text-[10px] opacity-80">{tier.minDays === 0 ? 'Start' : `${tier.minDays}d`}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="h-2 bg-[#2E2422]/10 md:hidden" />

      {/* Main 2-Column Area: Monthly Calendar + Claimable Reward Track */}
      <div className="grid grid-cols-1 lg:grid-cols-12 md:gap-6 items-start">
        {/* Monthly Calendar Grid */}
        <div className="lg:col-span-5 md:bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] px-5 py-5 md:p-6 border-b border-[#2E2422]/12">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#5B2BE0]" />
              <h3 className="font-display font-bold text-base text-[#2E2422]">
                {monthData.monthLabel}
              </h3>
            </div>
            <span className="text-[11px] font-mono text-[#2E2422]/65">UTC</span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
            {WEEKDAY_LABELS.map((w, idx) => (
              <div key={idx} className="text-[11px] font-semibold text-[#2E2422]/60 py-1">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthData.days.map((day) => {
              let cellClass = 'bg-[#FFF6FB] text-[#2E2422]/70';
              if (!day.inMonth) {
                cellClass = 'bg-transparent text-[#C5C0D6]';
              } else if (day.isCompleted) {
                cellClass = 'bg-emerald-500 text-white font-bold';
              } else if (day.isToday) {
                cellClass = 'bg-[#FFD84D]/20 text-[#2E2422] font-bold ring-2 ring-amber-400';
              } else if (day.isMilestoneDay) {
                cellClass = 'bg-[#5B2BE0]/10 text-[#4227BD] font-semibold ring-1 ring-[#5B3CE6]/30';
              }

              return (
                <div
                  key={day.dateKey}
                  className={`relative aspect-square rounded-xl flex flex-col items-center justify-center text-xs font-mono tabular-nums transition-colors ${cellClass}`}
                  title={
                    day.isCompleted
                      ? `Completed on ${day.dateKey}`
                      : day.isMilestoneDay
                        ? `Upcoming milestone day`
                        : day.dateKey
                  }
                >
                  <span>{day.dayNum}</span>
                  {day.inMonth && day.isCompleted && (
                    <Flame className="w-2.5 h-2.5 text-amber-200 absolute bottom-0.5" />
                  )}
                  {day.inMonth && !day.isCompleted && day.isMilestoneDay && (
                    <Crown className="w-2.5 h-2.5 text-amber-500 absolute bottom-0.5" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-4 pt-3.5 border-t border-[#2E2422]/12 text-[11px] text-[#2E2422]/70">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              Played
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FFD84D]/40 ring-1 ring-amber-400" />
              Today
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Crown className="w-3 h-3 text-amber-500" />
              Milestone
            </span>
          </div>
        </div>

        <div className="h-2 bg-[#2E2422]/10 md:hidden" />

        {/* Claimable Milestone Rewards Track */}
        <div className="lg:col-span-7 md:bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] px-5 py-5 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#2E2422]">
                Streak Milestone Chests
              </h3>
              <p className="text-xs text-[#2E2422]/65 mt-0.5">
                Reach consecutive Daily Challenge days to claim bonus XP &amp; exclusive 3D items.
              </p>
            </div>
            <span className="text-xs font-mono font-bold tabular-nums text-[#5B2BE0] shrink-0">
              Best: {effectiveBest}d
            </span>
          </div>

          <div className="divide-y divide-[#2E2422]/12 md:divide-y-0 md:space-y-2.5">
            {STREAK_MILESTONES.map((m) => {
              const unlocked = effectiveBest >= m.day;
              const claimed = calState.claimedMilestoneIds.includes(m.id);
              const isClaimable = unlocked && !claimed;

              return (
                <div
                  key={m.id}
                  className={`py-3.5 md:px-4 md:py-3 md:rounded-2xl md:border flex items-center gap-3.5 transition-colors ${
                    isClaimable
                      ? 'md:bg-amber-50/70 md:border-amber-300'
                      : claimed
                        ? 'md:bg-[#FFF6FB] md:border-[#2E2422]/20'
                        : 'md:bg-white md:border-[#2E2422]/20'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center font-mono font-bold shrink-0 ${
                      claimed
                        ? 'bg-emerald-500 text-white'
                        : isClaimable
                          ? 'bg-[#FFD84D] text-[#2E2422] border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422]'
                          : 'bg-[#FFF6FB] text-[#2E2422]/70'
                    }`}
                  >
                    <span className="text-[10px] leading-none uppercase font-sans font-semibold opacity-85">
                      Day
                    </span>
                    <span className="text-sm leading-tight">{m.day}</span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-display font-bold text-sm text-[#2E2422]">
                        {m.title}
                      </span>
                      <span className="text-xs font-mono font-bold text-[#5B2BE0]">
                        +{m.xpBonus.toLocaleString()} XP
                      </span>
                      {m.multiplier > 1 && (
                        <span className="text-[11px] font-mono font-semibold text-amber-700">
                          {m.multiplier.toFixed(m.multiplier % 1 === 0 ? 1 : 2)}× XP
                        </span>
                      )}
                    </div>
                    {m.cosmetic ? (
                      <div className="text-xs text-[#2E2422]/70 mt-0.5 flex items-center gap-1.5">
                        <CosmeticIcon unlock={m.cosmetic} className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Unlocks {m.cosmetic.label}</span>
                      </div>
                    ) : (
                      <div className="text-xs text-[#2E2422]/65 mt-0.5">
                        Consecutive day bonus chest
                      </div>
                    )}
                  </div>

                  <div className="shrink-0">
                    {claimed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <Check className="w-4 h-4" />
                        Claimed
                      </span>
                    ) : isClaimable ? (
                      <button
                        type="button"
                        disabled={claimingId === m.id}
                        onClick={() => void handleClaimMilestone(m)}
                        className="px-3.5 py-2 rounded-xl text-xs font-display font-bold bg-[#FFD84D] text-[#2E2422] border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#FFE066] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {claimingId === m.id ? 'Claiming...' : 'Claim'}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-mono font-medium text-[#2E2422]/60">
                        <Lock className="w-3.5 h-3.5" />
                        {effectiveBest}/{m.day}d
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="h-2 bg-[#2E2422]/10 md:hidden" />

      {/* Special 3D Cosmetic Unlocks Showcase */}
      <div className="md:bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] px-5 py-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-display font-bold text-base text-[#2E2422]">
              Streak-Exclusive 3D Cosmetics
            </h3>
            <p className="text-xs text-[#2E2422]/65 mt-0.5">
              Once unlocked, these items remain permanently available in your 3D Character Studio.
            </p>
          </div>
          {onOpenCharacterStudio && (
            <button
              type="button"
              onClick={onOpenCharacterStudio}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B2BE0] hover:text-[#4227BD] whitespace-nowrap cursor-pointer"
            >
              Open 3D Studio
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {STREAK_COSMETIC_UNLOCKS.map((item) => {
            const unlocked = effectiveBest >= item.requiredDays;
            const equipped = isCosmeticEquipped(item);
            const justEquipped = equippedKey === `${item.category}:${item.id}`;
            return (
              <div
                key={`${item.category}:${item.id}`}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                  unlocked
                    ? 'bg-[#FFF6FB] border-[#5B3CE6]/30'
                    : 'bg-[#FAF9FD] border-[#2E2422]/20'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        unlocked ? 'bg-[#5B2BE0] text-[#FFE45C]' : 'bg-[#FFE9F5] text-[#2E2422]/60'
                      }`}
                    >
                      <CosmeticIcon unlock={item} className="w-4 h-4" />
                    </div>
                    <span
                      className={`text-[11px] font-mono font-bold ${
                        unlocked ? 'text-emerald-700' : 'text-[#2E2422]/60'
                      }`}
                    >
                      {unlocked ? 'Unlocked' : `${item.requiredDays}d streak`}
                    </span>
                  </div>
                  <div className="font-display font-bold text-sm text-[#2E2422] pt-1">
                    {item.label}
                  </div>
                  <p className="text-xs text-[#2E2422]/65 leading-snug">{item.description}</p>
                </div>

                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => void handleEquipCosmetic(item)}
                    className={`w-full py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      equipped || justEquipped
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4]'
                    }`}
                  >
                    {equipped || justEquipped ? 'Equipped!' : 'Equip on 3D Avatar'}
                  </button>
                ) : (
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#2E2422]/60">
                    <span className="inline-flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Locked
                    </span>
                    <span>
                      {effectiveBest}/{item.requiredDays}d
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
