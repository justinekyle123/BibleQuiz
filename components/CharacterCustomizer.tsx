'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  BookOpen,
  Camera,
  Check,
  Crown,
  Feather,
  Flame,
  Glasses,
  Hand,
  Leaf,
  Lock,
  Medal,
  Music,
  Palette,
  RotateCcw,
  RotateCw,
  Save,
  ScrollText,
  Shield,
  Shirt,
  Shuffle,
  Sparkles,
  Sun,
  UserCheck,
  Wand2,
  Wind,
  CircleOff,
} from 'lucide-react';
import {
  ACCENT_COLORS,
  ACCESSORY_STYLES,
  DEFAULT_AVATAR,
  HAIR_COLORS,
  HAIR_STYLES,
  HAT_STYLES,
  OUTFIT_COLORS,
  OUTFIT_STYLES,
  PEDESTAL_COLORS,
  PRESET_AVATARS,
  PROP_STYLES,
  SKIN_TONES,
  randomAvatarConfig,
} from '@/lib/avatarConfig';
import { playClickSound, playFanfareSound } from '@/lib/sound';
import {
  getCosmeticUnlockReq,
  readStreakCalendarState,
  type UnlockCategory,
} from '@/lib/streakRewards';
import type {
  AccessoryStyle,
  AvatarConfig,
  HairStyle,
  HatStyle,
  OutfitStyle,
  PropStyle,
} from '@/lib/types';
import {
  STUDIO_THEMES,
  type StudioCameraPreset,
  type StudioPose,
  type StudioTheme,
} from './Avatar3DCanvas';
import { useAuth } from './AuthProvider';

const Avatar3DCanvas = dynamic(() => import('./Avatar3DCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[#D93A86] text-white/85 text-sm">
      Loading 3D studio...
    </div>
  ),
});

type CustomTab = 'appearance' | 'outfit' | 'headgear' | 'accessory' | 'props';

const TABS: {
  id: CustomTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'appearance', label: 'Look', icon: Palette },
  { id: 'outfit', label: 'Outfit', icon: Shirt },
  { id: 'headgear', label: 'Headgear', icon: Crown },
  { id: 'accessory', label: 'Gear', icon: Feather },
  { id: 'props', label: 'Props', icon: Sparkles },
];

const CAMERA_PRESETS: { id: StudioCameraPreset; label: string }[] = [
  { id: 'full', label: 'Full' },
  { id: 'portrait', label: 'Face' },
  { id: 'detail', label: 'Angle' },
  { id: 'back', label: 'Back' },
];

const POSE_OPTIONS: {
  id: StudioPose;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'idle', label: 'Idle', icon: Sun },
  { id: 'wave', label: 'Wave', icon: Hand },
  { id: 'cheer', label: 'Cheer', icon: Sparkles },
];

const THEME_KEYS: StudioTheme[] = ['twilight', 'golden', 'sanctuary', 'ocean'];

const LIGHT_HEXES = new Set(['#f8fafc', '#ece8df', '#fde2cc', '#cbd5e1']);

const OUTFIT_DESCRIPTIONS: Record<OutfitStyle, string> = {
  tunic: 'Belt & collar trim',
  robe: 'Long flowing hem',
  shepherd: 'Diagonal travel sash',
  royal: 'Gold brooch & epaulets',
  scholar: 'Stole & gold collar',
  armor: 'Plate crest & rivets',
};

const HAT_ICONS: Record<HatStyle, React.ComponentType<{ className?: string }>> = {
  none: CircleOff,
  halo: Sun,
  crown: Crown,
  laurel: Leaf,
  headwrap: Wind,
  wizard: Wand2,
  celestial: Sparkles,
};

const ACCESSORY_ICONS: Record<AccessoryStyle, React.ComponentType<{ className?: string }>> = {
  none: CircleOff,
  glasses: Glasses,
  scarf: Wind,
  cloak: Shield,
  wings: Feather,
  necklace: Medal,
  radiant: Sparkles,
};

const PROP_ICONS: Record<PropStyle, React.ComponentType<{ className?: string }>> = {
  none: CircleOff,
  bible: BookOpen,
  staff: Wand2,
  lantern: Flame,
  harp: Music,
  olive: Leaf,
  dove: Feather,
  scroll: ScrollText,
};

function configsEqual(a: AvatarConfig, b: AvatarConfig): boolean {
  return (
    a.skinTone === b.skinTone &&
    a.hairStyle === b.hairStyle &&
    a.hairColor === b.hairColor &&
    a.outfitStyle === b.outfitStyle &&
    a.outfitColor === b.outfitColor &&
    a.accentColor === b.accentColor &&
    a.hat === b.hat &&
    a.accessory === b.accessory &&
    a.prop === b.prop &&
    a.pedestalColor === b.pedestalColor
  );
}

function SwatchRow({
  label,
  items,
  activeValue,
  onPick,
  unlockCategory,
  bestStreak = 0,
  onLockedPick,
}: {
  label: string;
  items: { label: string; value: string }[];
  activeValue: string;
  onPick: (val: string) => void;
  unlockCategory?: UnlockCategory;
  bestStreak?: number;
  onLockedPick?: (itemLabel: string, requiredDays: number) => void;
}) {
  const activeLabel =
    items.find((i) => i.value.toLowerCase() === activeValue.toLowerCase())?.label ?? '';
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 mb-2.5">
        <span className="text-xs font-semibold text-[#2E2422]/70">{label}</span>
        {activeLabel && <span className="text-xs text-[#2E2422]/60">{activeLabel}</span>}
      </div>
      <div className="flex flex-wrap gap-2.5">
        {items.map((item) => {
          const active = activeValue.toLowerCase() === item.value.toLowerCase();
          const isLight = LIGHT_HEXES.has(item.value.toLowerCase());
          const lockReq = unlockCategory ? getCosmeticUnlockReq(unlockCategory, item.value) : undefined;
          const locked = Boolean(lockReq && bestStreak < lockReq.requiredDays);
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                if (locked && lockReq) {
                  onLockedPick?.(item.label, lockReq.requiredDays);
                  return;
                }
                onPick(item.value);
              }}
              title={
                locked && lockReq
                  ? `${item.label} (Unlocks at ${lockReq.requiredDays}-day streak)`
                  : item.label
              }
              aria-label={`${label}: ${item.label}${locked && lockReq ? ` (locked, ${lockReq.requiredDays}-day streak)` : ''}`}
              className={`relative w-9 h-9 rounded-xl transition-transform duration-150 flex items-center justify-center border-2 ${
                active
                  ? 'border-[#5B3CE6] scale-110 ring-2 ring-[#5B3CE6]/25'
                  : locked
                    ? 'border-black/15 opacity-55 hover:opacity-80'
                    : 'border-black/10 hover:scale-105'
              }`}
              style={{ backgroundColor: item.value }}
            >
              {locked ? (
                <Lock className={`w-3.5 h-3.5 ${isLight ? 'text-[#2E2422]' : 'text-white'}`} />
              ) : active ? (
                <Check className={`w-4 h-4 ${isLight ? 'text-[#2E2422]' : 'text-white'}`} />
              ) : lockReq ? (
                <Sparkles className="w-3 h-3 text-white/90" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function OptionCardGrid<T extends string>({
  label,
  items,
  activeId,
  icons,
  descriptions,
  columns = 'grid-cols-2',
  unlockCategory,
  bestStreak = 0,
  onLockedPick,
  onPick,
}: {
  label: string;
  items: { id: T; label: string }[];
  activeId: T;
  icons?: Record<T, React.ComponentType<{ className?: string }>>;
  descriptions?: Record<T, string>;
  columns?: string;
  unlockCategory?: UnlockCategory;
  bestStreak?: number;
  onLockedPick?: (itemLabel: string, requiredDays: number) => void;
  onPick: (id: T) => void;
}) {
  return (
    <div>
      <div className="text-xs font-semibold text-[#2E2422]/70 mb-2.5">{label}</div>
      <div className={`grid ${columns} gap-2`}>
        {items.map((item) => {
          const active = activeId === item.id;
          const Icon: React.ComponentType<{ className?: string }> | undefined = icons?.[item.id];
          const desc = descriptions?.[item.id];
          const lockReq = unlockCategory ? getCosmeticUnlockReq(unlockCategory, item.id) : undefined;
          const locked = Boolean(lockReq && bestStreak < lockReq.requiredDays);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (locked && lockReq) {
                  onLockedPick?.(item.label, lockReq.requiredDays);
                  return;
                }
                onPick(item.id);
              }}
              className={`px-3 py-2.5 rounded-xl border text-left transition-colors ${
                active
                  ? 'bg-[#5B2BE0] text-white border-[#5B3CE6]'
                  : locked
                    ? 'bg-[#FAF9FD] text-[#2E2422]/60 border-dashed border-[#D8D3EB] hover:border-amber-400'
                    : 'bg-[#FFF6FB] text-[#2E2422] border-[#2E2422]/20 hover:border-[#5B3CE6]/45'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  {Icon && (
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#FFE45C]' : locked ? 'text-[#2E2422]/45' : 'text-[#5B2BE0]'
                      }`}
                    />
                  )}
                  <span className="text-sm font-medium truncate">{item.label}</span>
                </div>
                {locked && lockReq ? (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold text-amber-700 shrink-0">
                    <Lock className="w-2.5 h-2.5" />
                    {lockReq.requiredDays}d
                  </span>
                ) : lockReq && !active ? (
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                ) : null}
              </div>
              {desc && (
                <div
                  className={`text-[11px] mt-0.5 truncate ${
                    active ? 'text-white/90' : 'text-[#2E2422]/65'
                  }`}
                >
                  {desc}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function CharacterCustomizer({
  onOpenDaily,
  embedded = false,
  onSaved,
}: {
  onOpenDaily?: () => void;
  embedded?: boolean;
  onSaved?: (name: string, config: AvatarConfig) => void;
}) {
  const {
    user,
    profile,
    avatarConfig,
    displayName,
    setLocalAvatar,
    persistAvatarAndName,
    signInWithGoogle,
  } = useAuth();

  const [nameEdited, setNameEdited] = useState<string | null>(null);
  const [savedBaseline, setSavedBaseline] = useState<{
    config: AvatarConfig;
    name: string;
  } | null>(null);

  const [tab, setTab] = useState<CustomTab>('appearance');
  const [autoSpin, setAutoSpin] = useState(true);
  const [pose, setPose] = useState<StudioPose>('idle');
  const [cameraPreset, setCameraPreset] = useState<StudioCameraPreset>('full');
  const [resetCameraKey, setResetCameraKey] = useState(0);
  const [studioTheme, setStudioTheme] = useState<StudioTheme>('twilight');
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [snapshotDone, setSnapshotDone] = useState(false);
  const [guestBestStreak, setGuestBestStreak] = useState(0);
  const [lockNotice, setLockNotice] = useState<string | null>(null);

  const snapshotRef = useRef<(() => string | null) | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setGuestBestStreak(readStreakCalendarState().guestBestStreak);
    });
    return () => {
      active = false;
    };
  }, []);

  const bestStreak = Math.max(profile?.bestStreak ?? 0, profile?.currentStreak ?? 0, guestBestStreak);
  const handleLockedPick = (itemLabel: string, requiredDays: number) => {
    playClickSound();
    const msg = `${itemLabel} unlocks at a ${requiredDays}-day Daily Challenge streak (your best: ${bestStreak}d).`;
    setLockNotice(msg);
  };

  const activeName = nameEdited ?? displayName;
  const activeTheme = STUDIO_THEMES[studioTheme];

  const isDirty = savedBaseline !== null;

  const ensureBaseline = () => {
    if (savedBaseline === null) {
      setSavedBaseline({ config: avatarConfig, name: displayName });
    }
  };

  const updateField = <K extends keyof AvatarConfig>(key: K, value: AvatarConfig[K]) => {
    if (avatarConfig[key] === value) return;
    playClickSound();
    ensureBaseline();
    setLocalAvatar({ ...avatarConfig, [key]: value });
    setSavedToast(false);
  };

  const handleRandomize = () => {
    playClickSound();
    ensureBaseline();
    setLocalAvatar(randomAvatarConfig());
    setCelebrateKey((k) => k + 1);
    setSavedToast(false);
  };

  const handlePreset = (config: AvatarConfig) => {
    playClickSound();
    ensureBaseline();
    setLocalAvatar(config);
    setCelebrateKey((k) => k + 1);
    setSavedToast(false);
  };

  const handleRevert = () => {
    playClickSound();
    if (savedBaseline) {
      setLocalAvatar(savedBaseline.config);
      setNameEdited(null);
      setSavedBaseline(null);
      setSavedToast(false);
    } else {
      ensureBaseline();
      setLocalAvatar(DEFAULT_AVATAR);
      setSavedToast(false);
    }
  };

  const handleSnapshot = () => {
    const capture = snapshotRef.current;
    if (!capture) return;
    const dataUrl = capture();
    if (!dataUrl) return;
    playClickSound();
    const safeName = (activeName.trim() || 'explorer')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${safeName || 'explorer'}-selahquest.png`;
    link.click();
    setSnapshotDone(true);
    window.setTimeout(() => setSnapshotDone(false), 1800);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await persistAvatarAndName(activeName, avatarConfig);
      onSaved?.(activeName.trim() || 'Explorer', avatarConfig);
      setNameEdited(null);
      setSavedBaseline(null);
      playFanfareSound();
      setCelebrateKey((k) => k + 1);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 2600);
    } finally {
      setSaving(false);
    }
  };

  const summaryText = useMemo(() => {
    const outfit =
      OUTFIT_STYLES.find((o) => o.id === avatarConfig.outfitStyle)?.label ?? 'Tunic';
    const hat =
      avatarConfig.hat !== 'none'
        ? HAT_STYLES.find((h) => h.id === avatarConfig.hat)?.label
        : null;
    const acc =
      avatarConfig.accessory !== 'none'
        ? ACCESSORY_STYLES.find((a) => a.id === avatarConfig.accessory)?.label
        : null;
    const prop =
      avatarConfig.prop !== 'none'
        ? PROP_STYLES.find((p) => p.id === avatarConfig.prop)?.label
        : null;
    return [outfit, hat, acc, prop].filter(Boolean).join(' · ');
  }, [
    avatarConfig.outfitStyle,
    avatarConfig.hat,
    avatarConfig.accessory,
    avatarConfig.prop,
  ]);

  const activePresetName = useMemo(() => {
    return PRESET_AVATARS.find((p) => configsEqual(p.config, avatarConfig))?.name ?? null;
  }, [avatarConfig]);

  return (
    <div
      className={
        embedded
          ? 'max-w-7xl mx-auto px-3 py-4 sm:px-5 sm:py-6 bg-transparent'
          : 'max-w-7xl mx-auto md:px-6 md:py-8 bg-transparent'
      }
    >
      {/* Studio Heading (compact on mobile, full on desktop) */}
      {!embedded && (
      <div className="hidden md:flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2E2422] tracking-tight">
            3D Character Studio
          </h1>
          <p className="text-[#2E2422]/70 mt-1 text-sm sm:text-base">
            Personalize your explorer with interactive 3D rendering for live rooms and the global leaderboard.
          </p>
        </div>
        <div className="text-xs font-medium text-[#2E2422]/70 whitespace-nowrap shrink-0">
          {user ? 'Syncs to your account & leaderboard' : 'Saved locally until sign-in'}
        </div>
      </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 md:gap-6 items-start">
        {/* Left: Interactive 3D Stage & Studio Controls (edge-to-edge on mobile) */}
        <div className="lg:col-span-7 flex flex-col md:gap-4">
          <div
            className="relative md:rounded-3xl overflow-hidden md:border h-[340px] sm:h-[480px] lg:h-[580px] transition-colors duration-300"
            style={{
              backgroundColor: activeTheme.bg,
              borderColor: activeTheme.border,
            }}
          >
            <Avatar3DCanvas
              config={avatarConfig}
              className="w-full h-full"
              interactive
              includePedestal
              autoSpin={autoSpin}
              celebrateKey={celebrateKey}
              studioTheme={studioTheme}
              cameraPreset={cameraPreset}
              resetCameraKey={resetCameraKey}
              pose={pose}
              showParticles
              snapshotRef={snapshotRef}
            />

            {/* Top-left nameplate (compact on mobile, zero backdrop-blur over WebGL) */}
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 pointer-events-none max-w-[44%] sm:max-w-[52%]">
              <div className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-2xl bg-[#110C26]/92 border border-[#2E2422]">
                <div className="font-display font-bold text-white text-sm sm:text-base leading-tight truncate">
                  {activeName.trim() || 'Explorer'}
                </div>
                <div className="hidden sm:block text-[11px] text-white/80 mt-0.5 truncate">
                  Drag to orbit · Scroll to zoom
                </div>
              </div>
            </div>

            {/* Top-right camera angles */}
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex items-center gap-0.5 sm:gap-1 p-1 rounded-2xl bg-[#110C26]/92 border border-[#2E2422]">
              {CAMERA_PRESETS.map((preset) => {
                const active = cameraPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setCameraPreset(preset.id);
                    }}
                    className={`px-2 sm:px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#5B2BE0] text-white'
                        : 'text-white/85 hover:bg-white/10'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setResetCameraKey((k) => k + 1);
                }}
                title="Reset camera angle"
                aria-label="Reset camera angle"
                className="p-1.5 rounded-xl text-white/85 hover:bg-white/10 transition-colors shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Bottom studio action dock */}
            <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-1.5 sm:py-2 rounded-2xl bg-[#110C26]/94 border border-[#2E2422] max-w-[94%] overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setAutoSpin((s) => !s);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  autoSpin
                    ? 'bg-[#5B2BE0] text-white'
                    : 'bg-white/10 text-white/90 hover:bg-white/20'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{autoSpin ? 'Spin' : 'Paused'}</span>
              </button>

              <div className="w-px h-5 sm:h-6 bg-white/15 shrink-0" />

              {POSE_OPTIONS.map((p) => {
                const Icon = p.icon;
                const active = pose === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setPose(p.id);
                      if (p.id === 'cheer') {
                        setCelebrateKey((k) => k + 1);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#FFD84D] text-[#2E2422] border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422]'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{p.label}</span>
                  </button>
                );
              })}

              <div className="w-px h-5 sm:h-6 bg-white/15 shrink-0" />

              <button
                type="button"
                onClick={handleRandomize}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-white/10 text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Random</span>
              </button>

              <button
                type="button"
                onClick={handleSnapshot}
                title="Download PNG portrait"
                aria-label="Download PNG portrait"
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-white/10 text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
              >
                {snapshotDone ? (
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">{snapshotDone ? 'Saved' : 'Photo'}</span>
              </button>
            </div>
          </div>

          {/* Studio Backdrop + Quick Presets (horizontal scroll on mobile, full card on desktop) */}
          <div className="bg-white/95 md:rounded-2xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_4px_0_0_#2E2422] px-4 py-3.5 md:p-4 border-b border-[#2E2422]/12 space-y-3 md:space-y-4">
            <div className="flex items-center justify-between gap-3 md:pb-3.5 md:border-b md:border-[#2E2422]/12">
              <div className="min-w-0">
                <div className="hidden md:block text-xs font-semibold text-[#2E2422]/70">
                  Current Look
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#2E2422] truncate md:mt-0.5">
                  {summaryText}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-xs font-medium text-[#2E2422]/65 hidden sm:inline">
                  Backdrop
                </span>
                {THEME_KEYS.map((key) => {
                  const t = STUDIO_THEMES[key];
                  const active = studioTheme === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setStudioTheme(key);
                      }}
                      title={t.label}
                      aria-label={`Studio backdrop: ${t.label}`}
                      className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg transition-transform flex items-center justify-center border-2 ${
                        active
                          ? 'border-[#5B3CE6] scale-110 ring-2 ring-[#5B3CE6]/20'
                          : 'border-black/10 hover:scale-105'
                      }`}
                      style={{ backgroundColor: t.bg }}
                    >
                      {active && <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FFE45C]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 md:flex-wrap md:overflow-visible">
              <span className="hidden md:block w-full text-xs font-semibold text-[#2E2422]/70 mb-0.5">
                Quick Presets
              </span>
              {PRESET_AVATARS.map((preset) => {
                const active = activePresetName === preset.name;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handlePreset(preset.config)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#5B2BE0]/10 text-[#4227BD] border-[#5B3CE6]'
                        : 'bg-[#FFF6FB] text-[#2E2422] border-[#2E2422]/20 hover:border-[#5B3CE6]/50'
                    }`}
                  >
                    <span className="flex items-center -space-x-1">
                      <span
                        className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border border-white"
                        style={{ backgroundColor: preset.config.outfitColor }}
                      />
                      <span
                        className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-white"
                        style={{ backgroundColor: preset.config.accentColor }}
                      />
                    </span>
                    {preset.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Customization Deck (native docked sheet on mobile, rounded card on desktop) */}
        <div className="lg:col-span-5 bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] px-4 py-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            {/* Display Name */}
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label
                  htmlFor="player-display-name"
                  className="text-xs font-semibold text-[#2E2422]/70"
                >
                  Display Name
                </label>
                <span className="text-[11px] font-mono tabular-nums text-[#2E2422]/60">
                  {activeName.length}/40
                </span>
              </div>
              <input
                id="player-display-name"
                type="text"
                maxLength={40}
                value={activeName}
                onChange={(e) => {
                  ensureBaseline();
                  setNameEdited(e.target.value);
                  setSavedToast(false);
                }}
                placeholder="Enter your player name"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF6FB] border border-[#2E2422]/20 text-[#2E2422] font-medium focus:outline-none focus:border-[#5B3CE6] focus:ring-2 focus:ring-[#5B3CE6]/15"
              />
            </div>

            {/* Category Tabs */}
            <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-[#FFF6FB]">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setTab(t.id);
                    }}
                    className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-1 rounded-lg text-[10px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#5B2BE0] shadow-sm'
                        : 'text-[#2E2422]/70 hover:text-[#2E2422]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Tab Controls */}
            <div className="space-y-5 min-h-[240px] sm:min-h-[290px]">
              {tab === 'appearance' && (
                <>
                  <SwatchRow
                    label="Skin Tone"
                    items={SKIN_TONES}
                    activeValue={avatarConfig.skinTone}
                    onPick={(v) => updateField('skinTone', v)}
                  />
                  <OptionCardGrid<HairStyle>
                    label="Hair Style"
                    items={HAIR_STYLES}
                    activeId={avatarConfig.hairStyle}
                    columns="grid-cols-2 sm:grid-cols-3"
                    onPick={(v) => updateField('hairStyle', v)}
                  />
                  <SwatchRow
                    label="Hair Color"
                    items={HAIR_COLORS}
                    activeValue={avatarConfig.hairColor}
                    onPick={(v) => updateField('hairColor', v)}
                  />
                </>
              )}

              {tab === 'outfit' && (
                <>
                  <OptionCardGrid<OutfitStyle>
                    label="Garment Style"
                    items={OUTFIT_STYLES}
                    activeId={avatarConfig.outfitStyle}
                    descriptions={OUTFIT_DESCRIPTIONS}
                    columns="grid-cols-2"
                    onPick={(v) => updateField('outfitStyle', v)}
                  />
                  <SwatchRow
                    label="Primary Color"
                    items={OUTFIT_COLORS}
                    activeValue={avatarConfig.outfitColor}
                    onPick={(v) => updateField('outfitColor', v)}
                  />
                  <SwatchRow
                    label="Sash & Trim Color"
                    items={ACCENT_COLORS}
                    activeValue={avatarConfig.accentColor}
                    onPick={(v) => updateField('accentColor', v)}
                  />
                </>
              )}

              {tab === 'headgear' && (
                <>
                  <OptionCardGrid<HatStyle>
                    label="Crown, Halo & Hats"
                    items={HAT_STYLES}
                    activeId={avatarConfig.hat}
                    icons={HAT_ICONS}
                    columns="grid-cols-2"
                    unlockCategory="hat"
                    bestStreak={bestStreak}
                    onLockedPick={handleLockedPick}
                    onPick={(v) => updateField('hat', v)}
                  />
                  <p className="text-xs text-[#2E2422]/65 leading-relaxed">
                    Try the <span className="font-semibold text-[#2E2422]">Back</span> or{' '}
                    <span className="font-semibold text-[#2E2422]">Face</span> camera view above to inspect headgear up close.
                  </p>
                </>
              )}

              {tab === 'accessory' && (
                <>
                  <OptionCardGrid<AccessoryStyle>
                    label="Wearable Accessories"
                    items={ACCESSORY_STYLES}
                    activeId={avatarConfig.accessory}
                    icons={ACCESSORY_ICONS}
                    columns="grid-cols-2"
                    unlockCategory="accessory"
                    bestStreak={bestStreak}
                    onLockedPick={handleLockedPick}
                    onPick={(v) => updateField('accessory', v)}
                  />
                  <SwatchRow
                    label="Accessory Accent Color"
                    items={ACCENT_COLORS}
                    activeValue={avatarConfig.accentColor}
                    onPick={(v) => updateField('accentColor', v)}
                  />
                </>
              )}

              {tab === 'props' && (
                <>
                  <OptionCardGrid<PropStyle>
                    label="Held Item or Companion"
                    items={PROP_STYLES}
                    activeId={avatarConfig.prop}
                    icons={PROP_ICONS}
                    columns="grid-cols-2"
                    unlockCategory="prop"
                    bestStreak={bestStreak}
                    onLockedPick={handleLockedPick}
                    onPick={(v) => updateField('prop', v)}
                  />
                  <SwatchRow
                    label="Pedestal Stone"
                    items={PEDESTAL_COLORS}
                    activeValue={avatarConfig.pedestalColor}
                    unlockCategory="pedestalColor"
                    bestStreak={bestStreak}
                    onLockedPick={handleLockedPick}
                    onPick={(v) => updateField('pedestalColor', v)}
                  />
                </>
              )}

              {lockNotice && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
                  <span>{lockNotice}</span>
                  {onOpenDaily && (
                    <button
                      type="button"
                      onClick={() => {
                        setLockNotice(null);
                        onOpenDaily();
                      }}
                      className="font-bold text-[#5B2BE0] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Open Streak Calendar
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Save & Undo Actions */}
          <div className="pt-4 border-t border-[#2E2422]/20 flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-xs text-[#2E2422]/65 px-0.5">
              <span>{isDirty ? 'Unsaved changes' : savedToast ? 'All changes saved' : 'Ready'}</span>
              <button
                type="button"
                onClick={handleRevert}
                className="font-semibold text-[#5B2BE0] hover:text-[#4227BD] transition-colors whitespace-nowrap shrink-0"
              >
                {isDirty ? 'Undo Changes' : 'Reset Default'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 md:py-3 px-5 rounded-xl font-display font-bold text-base bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4] disabled:opacity-60 transition-colors"
            >
              {savedToast ? (
                <>
                  <UserCheck className="w-5 h-5" />
                  Character Saved
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  {saving ? 'Saving...' : 'Save Character'}
                </>
              )}
            </button>

            {!user && (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-[#5B2BE0] bg-[#FFF6FB] hover:bg-[#FFE9F5] transition-colors"
              >
                Sign in with Google to sync across devices
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
