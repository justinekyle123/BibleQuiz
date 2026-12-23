'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  ArrowLeft,
  BookOpen,
  Camera,
  Check,
  CircleOff,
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
  ScrollText,
  Shield,
  Shirt,
  Shuffle,
  Sparkles,
  Sun,
  Wand2,
  Wind,
} from 'lucide-react';
import {
  ACCENT_COLORS,
  ACCESSORY_STYLES,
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
    <div className="w-full h-full flex items-center justify-center bg-[#5B9BE0] text-white/90 text-sm">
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
  { id: 'appearance', label: 'Face', icon: Palette },
  { id: 'outfit', label: 'Clothes', icon: Shirt },
  { id: 'headgear', label: 'Headgear', icon: Crown },
  { id: 'accessory', label: 'Gear', icon: Feather },
  { id: 'props', label: 'Props', icon: Sparkles },
];

const CAMERA_PRESETS: StudioCameraPreset[] = ['full', 'portrait', 'detail', 'back'];
const THEME_KEYS: StudioTheme[] = ['twilight', 'golden', 'sanctuary', 'ocean'];
const LIGHT_HEXES = new Set(['#f8fafc', '#ece8df', '#fde2cc', '#cbd5e1']);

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

function HairGlyph({ id, className }: { id: HairStyle; className?: string }) {
  const hair = '#4A2F22';
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      <circle cx="20" cy="23" r="10" fill="#FFE7C2" stroke="#2E2422" strokeWidth="2" />
      {id === 'short' && (
        <path d="M9.5 22a10.5 10.5 0 0 1 21 0l-2.5 0a8 8 0 0 0-16 0z" fill={hair} />
      )}
      {id === 'curls' && (
        <g fill={hair}>
          <circle cx="12" cy="15" r="4.2" />
          <circle cx="20" cy="11.5" r="5" />
          <circle cx="28" cy="15" r="4.2" />
          <circle cx="15.5" cy="19" r="3.6" />
          <circle cx="24.5" cy="19" r="3.6" />
        </g>
      )}
      {id === 'flowing' && (
        <g fill={hair}>
          <path d="M9.5 22a10.5 10.5 0 0 1 21 0l-2.5 0a8 8 0 0 0-16 0z" />
          <path d="M9 22h4v11a2 2 0 0 1-4 0z" />
          <path d="M27 22h4v11a2 2 0 0 1-4 0z" />
        </g>
      )}
      {id === 'braids' && (
        <g fill={hair}>
          <path d="M9.5 22a10.5 10.5 0 0 1 21 0l-2.5 0a8 8 0 0 0-16 0z" />
          <circle cx="9" cy="26" r="3" />
          <circle cx="9" cy="31" r="2.4" />
          <circle cx="31" cy="26" r="3" />
          <circle cx="31" cy="31" r="2.4" />
        </g>
      )}
      {id === 'tuft' && (
        <g fill={hair}>
          <path d="M9.5 22a10.5 10.5 0 0 1 21 0l-2.5 0a8 8 0 0 0-16 0z" />
          <path d="M18 11.5c1-4 4-6 5.5-2.5-2 .3-3.2 1.4-3.6 3z" />
        </g>
      )}
      {id === 'bald' && (
        <path d="M14 16c2-2 5-2.6 7-2.2" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
      )}
      <circle cx="16.5" cy="23.5" r="1.2" fill="#2E2422" />
      <circle cx="23.5" cy="23.5" r="1.2" fill="#2E2422" />
      <path d="M17.5 27.5q2.5 1.8 5 0" stroke="#2E2422" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function OutfitGlyph({ id, className }: { id: OutfitStyle; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      {id === 'tunic' && (
        <g>
          <path d="M13 9l7 3 7-3 6 5-3 5-3-2v15H13V17l-3 2-3-5z" fill="#7C5CE6" stroke="#2E2422" strokeWidth="2" strokeLinejoin="round" />
          <path d="M13 24h14" stroke="#FFD84D" strokeWidth="2.4" />
        </g>
      )}
      {id === 'robe' && (
        <g>
          <path d="M14 9l6 3 6-3 5 4-2 5-2-1.5V33H13V16.5L11 18l-2-5z" fill="#4C7BE6" stroke="#2E2422" strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 12v21" stroke="#FFD84D" strokeWidth="2.2" />
        </g>
      )}
      {id === 'shepherd' && (
        <g>
          <path d="M13 9l7 3 7-3 6 5-3 5-3-2v15H13V17l-3 2-3-5z" fill="#3BAE8C" stroke="#2E2422" strokeWidth="2" strokeLinejoin="round" />
          <path d="M14 12l12 17" stroke="#FFE45C" strokeWidth="2.4" />
        </g>
      )}
      {id === 'royal' && (
        <g>
          <path d="M13 9l7 3 7-3 6 5-3 5-3-2v15H13V17l-3 2-3-5z" fill="#B44BE0" stroke="#2E2422" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="20" cy="19" r="2.6" fill="#FFD84D" stroke="#2E2422" strokeWidth="1.4" />
          <path d="M15 32h10" stroke="#FFD84D" strokeWidth="2.2" />
        </g>
      )}
      {id === 'scholar' && (
        <g>
          <path d="M14 9l6 3 6-3 5 4-3 6-2-1.5V33H14V17.5L12 19l-3-6z" fill="#2E3A5C" stroke="#2E2422" strokeWidth="2" strokeLinejoin="round" />
          <path d="M16 10l4 5 4-5" stroke="#6EE7F9" strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      )}
      {id === 'armor' && (
        <g>
          <path d="M11 13l5-4 4 3 4-3 5 4 2 4-3 2v14H12V19l-3-2z" fill="#9AA8C7" stroke="#2E2422" strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 12v21M12 22h16" stroke="#2E2422" strokeWidth="1.6" />
          <circle cx="20" cy="22" r="2.4" fill="#FFD84D" stroke="#2E2422" strokeWidth="1.4" />
        </g>
      )}
    </svg>
  );
}

const HAIR_ICONS: Record<HairStyle, React.ComponentType<{ className?: string }>> = {
  curls: ({ className }) => <HairGlyph id="curls" className={className} />,
  short: ({ className }) => <HairGlyph id="short" className={className} />,
  flowing: ({ className }) => <HairGlyph id="flowing" className={className} />,
  braids: ({ className }) => <HairGlyph id="braids" className={className} />,
  tuft: ({ className }) => <HairGlyph id="tuft" className={className} />,
  bald: ({ className }) => <HairGlyph id="bald" className={className} />,
};

const OUTFIT_ICONS: Record<OutfitStyle, React.ComponentType<{ className?: string }>> = {
  tunic: ({ className }) => <OutfitGlyph id="tunic" className={className} />,
  robe: ({ className }) => <OutfitGlyph id="robe" className={className} />,
  shepherd: ({ className }) => <OutfitGlyph id="shepherd" className={className} />,
  royal: ({ className }) => <OutfitGlyph id="royal" className={className} />,
  scholar: ({ className }) => <OutfitGlyph id="scholar" className={className} />,
  armor: ({ className }) => <OutfitGlyph id="armor" className={className} />,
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

function CircleSwatchRow({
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
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <span className="text-sm font-extrabold text-white drop-shadow-[0_2px_1px_rgba(10,6,40,0.55)]">
          {label}
        </span>
        {activeLabel && (
          <span className="text-xs font-bold text-white drop-shadow-[0_1px_1px_rgba(10,6,40,0.5)]">{activeLabel}</span>
        )}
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
              className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-transform duration-150 border-2 ${
                active
                  ? 'border-[#FFD84D] scale-110 ring-2 ring-white shadow-[0_0_0_2px_rgba(46,36,34,0.35)]'
                  : locked
                    ? 'border-white/50 opacity-55 hover:opacity-80'
                    : 'border-white/80 hover:scale-105'
              }`}
              style={{ backgroundColor: item.value }}
            >
              {locked ? (
                <Lock className={`w-4 h-4 ${isLight ? 'text-[#2E2422]' : 'text-white'}`} />
              ) : active ? (
                <Check className={`w-4 h-4 ${isLight ? 'text-[#2E2422]' : 'text-white'}`} />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CircleOptionGrid<T extends string>({
  label,
  items,
  activeId,
  icons,
  unlockCategory,
  bestStreak = 0,
  onLockedPick,
  onPick,
}: {
  label: string;
  items: { id: T; label: string }[];
  activeId: T;
  icons?: Record<T, React.ComponentType<{ className?: string }>>;
  unlockCategory?: UnlockCategory;
  bestStreak?: number;
  onLockedPick?: (itemLabel: string, requiredDays: number) => void;
  onPick: (id: T) => void;
}) {
  return (
    <div>
      <div className="text-sm font-extrabold text-white drop-shadow-[0_2px_1px_rgba(10,6,40,0.55)] mb-2">
        {label}
      </div>
      <div className="grid grid-cols-4 gap-x-2 gap-y-3">
        {items.map((item) => {
          const active = activeId === item.id;
          const Icon: React.ComponentType<{ className?: string }> | undefined = icons?.[item.id];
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
              title={
                locked && lockReq
                  ? `${item.label} (Unlocks at ${lockReq.requiredDays}-day streak)`
                  : item.label
              }
              aria-label={`${label}: ${item.label}${locked && lockReq ? ` (locked, ${lockReq.requiredDays}-day streak)` : ''}`}
              aria-pressed={active}
              className="group flex flex-col items-center gap-1.5 min-w-0 cursor-pointer"
            >
              <span
                className={`relative w-full max-w-[68px] aspect-square rounded-full flex items-center justify-center border-2 transition-all duration-150 ${
                  active
                    ? 'bg-[#FFE45C] border-white scale-105 ring-4 ring-[#FFD84D]/60 shadow-[0_4px_0_rgba(46,36,34,0.35)]'
                    : locked
                      ? 'bg-white/55 border-white/60 border-dashed opacity-70 group-hover:opacity-90'
                      : 'bg-[#FFF8EA] border-white/80 group-hover:scale-105 group-hover:bg-white'
                }`}
              >
                {Icon && (
                  <Icon
                    className={`w-6 h-6 sm:w-8 sm:h-8 transition-transform ${
                      active
                        ? 'text-[#2E2422]'
                        : locked
                          ? 'text-[#2E2422]/45'
                          : 'text-[#2E2422]/85 group-hover:scale-110'
                    }`}
                  />
                )}
                {active && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#2E2422] border-2 border-white flex items-center justify-center">
                    <Check className="w-3 h-3 text-[#FFE45C]" />
                  </span>
                )}
                {locked && lockReq && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center gap-0.5 px-1 py-0.5 rounded-full bg-amber-100 border border-amber-400 text-[8px] font-bold text-amber-800 leading-none">
                    <Lock className="w-2 h-2" />
                    {lockReq.requiredDays}d
                  </span>
                )}
              </span>
              <span
                className={`w-full text-[11px] font-extrabold leading-tight text-center line-clamp-2 transition-colors drop-shadow-[0_1px_1px_rgba(10,6,40,0.55)] ${
                  active
                    ? 'text-[#FFE45C]'
                    : locked
                      ? 'text-white/75'
                      : 'text-white'
                }`}
              >
                {item.label}
              </span>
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

  const handlePrevious = () => {
    playClickSound();
    if (savedBaseline) {
      setLocalAvatar(savedBaseline.config);
      setNameEdited(null);
      setSavedBaseline(null);
      setSavedToast(false);
      return;
    }
    const idx = TABS.findIndex((t) => t.id === tab);
    setTab(TABS[(idx - 1 + TABS.length) % TABS.length].id);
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

  const activePresetName = useMemo(() => {
    return PRESET_AVATARS.find((p) => configsEqual(p.config, avatarConfig))?.name ?? null;
  }, [avatarConfig]);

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

  return (
    <div
      className={
        embedded
          ? 'relative overflow-hidden bg-[linear-gradient(160deg,#4A2BC2_0%,#2F4FC9_55%,#2B2F8F_100%)] text-white px-3 py-4 sm:px-5 sm:py-6'
          : 'relative overflow-hidden bg-[linear-gradient(160deg,#4A2BC2_0%,#2F4FC9_55%,#2B2F8F_100%)] text-white -mt-14 md:-mt-[72px] pt-16 md:pt-[88px] pb-6'
      }
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 top-20 w-72 h-72 rounded-full bg-[#F58BD0]/35 blur-3xl" />
        <div className="absolute -right-16 top-0 w-80 h-80 rounded-full bg-[#6EE7F9]/30 blur-3xl" />
        <div className="absolute left-1/3 bottom-0 w-80 h-56 rounded-full bg-[#FFD84D]/20 blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-6 items-stretch">
        {/* Left: big 3D explorer stage */}
        <div className="lg:col-span-7 relative h-[380px] sm:h-[480px] lg:h-[600px]">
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

          {/* Title */}
          <h1 className="absolute top-3 sm:top-4 left-1/2 -translate-x-1/2 pointer-events-none font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_3px_2px_rgba(10,6,40,0.65)] whitespace-nowrap">
            Choose an Explorer
          </h1>

          {/* Name and current look */}
          <div className="absolute top-14 sm:top-20 left-1/2 -translate-x-1/2 sm:left-2 sm:translate-x-0 w-[86%] sm:w-auto sm:max-w-[55%]">
            <label
              htmlFor="player-display-name"
              className="block text-[11px] font-extrabold uppercase tracking-wider text-white drop-shadow-[0_1px_1px_rgba(10,6,40,0.6)] mb-0.5"
            >
              Player Name
            </label>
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
              placeholder="Enter your name"
              className="w-full px-2 py-1.5 rounded-lg bg-[#110C33]/70 text-white placeholder:text-white/75 text-sm sm:text-base font-bold border-2 border-white/60 focus:outline-none focus:border-[#FFD84D]"
            />
            <div className="mt-1 text-xs font-semibold text-white drop-shadow-[0_1px_1px_rgba(10,6,40,0.6)] truncate">
              {summaryText}
            </div>
          </div>

          {/* Stage action row */}
          <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 max-w-[94%] overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setAutoSpin((s) => !s);
              }}
              title={autoSpin ? 'Pause spin' : 'Spin'}
              aria-label={autoSpin ? 'Pause spin' : 'Spin'}
              className={`p-2.5 rounded-full transition-colors shrink-0 border-2 ${
                autoSpin
                  ? 'bg-[#FFD84D] text-[#2E2422] border-[#2E2422]'
                  : 'bg-[#110C33]/65 text-white border-white/50 hover:bg-[#110C33]/85'
              }`}
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                const idx = CAMERA_PRESETS.indexOf(cameraPreset);
                setCameraPreset(CAMERA_PRESETS[(idx + 1) % CAMERA_PRESETS.length]);
              }}
              title="Change camera angle"
              aria-label="Change camera angle"
              className="p-2.5 rounded-full bg-[#110C33]/65 text-white border-2 border-white/50 hover:bg-[#110C33]/85 transition-colors shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                const idx = THEME_KEYS.indexOf(studioTheme);
                setStudioTheme(THEME_KEYS[(idx + 1) % THEME_KEYS.length]);
              }}
              title="Change backdrop"
              aria-label="Change backdrop"
              className="p-2.5 rounded-full bg-[#110C33]/65 text-white border-2 border-white/50 hover:bg-[#110C33]/85 transition-colors shrink-0"
            >
              <Sparkles className="w-4 h-4" />
            </button>
            {pose !== 'wave' && (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setPose('wave');
                }}
                title="Wave pose"
                aria-label="Wave pose"
                className="p-2.5 rounded-full bg-[#110C33]/65 text-white border-2 border-white/50 hover:bg-[#110C33]/85 transition-colors shrink-0"
              >
                <Hand className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleRandomize}
              title="Random look"
              aria-label="Random look"
              className="p-2.5 rounded-full bg-[#110C33]/65 text-white border-2 border-white/50 hover:bg-[#110C33]/85 transition-colors shrink-0"
            >
              <Shuffle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleSnapshot}
              title="Download PNG portrait"
              aria-label="Download PNG portrait"
              className="p-2.5 rounded-full bg-[#110C33]/65 text-white border-2 border-white/50 hover:bg-[#110C33]/85 transition-colors shrink-0"
            >
              {snapshotDone ? <Check className="w-4 h-4 text-emerald-300" /> : <Camera className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Right: customization controls, floating on the scene */}
        <div className="lg:col-span-5 mt-4 lg:mt-0 flex flex-col gap-4 lg:h-[600px]">
          {/* Tabs */}
          <div className="grid grid-cols-5 gap-1.5">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setLockNotice(null);
                    setTab(t.id);
                  }}
                  className={`flex items-center justify-center gap-1 py-2 px-1 rounded-xl text-[11px] sm:text-sm font-extrabold transition-colors whitespace-nowrap border-2 ${
                    active
                      ? 'bg-[#FFD84D] text-[#2E2422] border-[#2E2422] shadow-[0_3px_0_#2E2422]'
                      : 'bg-[#110C33]/50 text-white border-white/50 hover:bg-[#110C33]/75'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Options */}
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-5 pr-0.5">
            {tab === 'appearance' && (
              <>
                <div>
                  <div className="text-sm font-extrabold text-white drop-shadow-[0_2px_1px_rgba(10,6,40,0.55)] mb-2">
                    Presets
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_AVATARS.map((preset) => {
                      const active = activePresetName === preset.name;
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => handlePreset(preset.config)}
                          title={preset.name}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold transition-colors border-2 ${
                            active
                              ? 'bg-[#FFD84D] text-[#2E2422] border-[#2E2422]'
                              : 'bg-[#110C33]/55 text-white border-white/55 hover:bg-[#110C33]/80'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-white/80"
                            style={{ backgroundColor: preset.config.outfitColor }}
                          />
                          {preset.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <CircleOptionGrid<HairStyle>
                  label="Hair Style"
                  items={HAIR_STYLES}
                  activeId={avatarConfig.hairStyle}
                  icons={HAIR_ICONS}
                  onPick={(v) => updateField('hairStyle', v)}
                />
                <CircleSwatchRow
                  label="Skin Color"
                  items={SKIN_TONES}
                  activeValue={avatarConfig.skinTone}
                  onPick={(v) => updateField('skinTone', v)}
                />
                <CircleSwatchRow
                  label="Hair Color"
                  items={HAIR_COLORS}
                  activeValue={avatarConfig.hairColor}
                  onPick={(v) => updateField('hairColor', v)}
                />
              </>
            )}

            {tab === 'outfit' && (
              <>
                <CircleOptionGrid<OutfitStyle>
                  label="Outfit Style"
                  items={OUTFIT_STYLES}
                  activeId={avatarConfig.outfitStyle}
                  icons={OUTFIT_ICONS}
                  onPick={(v) => updateField('outfitStyle', v)}
                />
                <CircleSwatchRow
                  label="Clothes Color"
                  items={OUTFIT_COLORS}
                  activeValue={avatarConfig.outfitColor}
                  onPick={(v) => updateField('outfitColor', v)}
                />
                <CircleSwatchRow
                  label="Trim Color"
                  items={ACCENT_COLORS}
                  activeValue={avatarConfig.accentColor}
                  onPick={(v) => updateField('accentColor', v)}
                />
              </>
            )}

            {tab === 'headgear' && (
              <CircleOptionGrid<HatStyle>
                label="Crown, Halo & Hats"
                items={HAT_STYLES}
                activeId={avatarConfig.hat}
                icons={HAT_ICONS}
                unlockCategory="hat"
                bestStreak={bestStreak}
                onLockedPick={handleLockedPick}
                onPick={(v) => updateField('hat', v)}
              />
            )}

            {tab === 'accessory' && (
              <>
                <CircleOptionGrid<AccessoryStyle>
                  label="Wearable Gear"
                  items={ACCESSORY_STYLES}
                  activeId={avatarConfig.accessory}
                  icons={ACCESSORY_ICONS}
                  unlockCategory="accessory"
                  bestStreak={bestStreak}
                  onLockedPick={handleLockedPick}
                  onPick={(v) => updateField('accessory', v)}
                />
                <CircleSwatchRow
                  label="Gear Accent Color"
                  items={ACCENT_COLORS}
                  activeValue={avatarConfig.accentColor}
                  onPick={(v) => updateField('accentColor', v)}
                />
              </>
            )}

            {tab === 'props' && (
              <>
                <CircleOptionGrid<PropStyle>
                  label="Held Item"
                  items={PROP_STYLES}
                  activeId={avatarConfig.prop}
                  icons={PROP_ICONS}
                  unlockCategory="prop"
                  bestStreak={bestStreak}
                  onLockedPick={handleLockedPick}
                  onPick={(v) => updateField('prop', v)}
                />
                <CircleSwatchRow
                  label="Pedestal Color"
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
              <div className="rounded-2xl bg-amber-50/95 border border-amber-300 px-3 py-2 text-[11px] text-amber-900 flex flex-wrap items-center justify-between gap-2">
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

          {/* Footer actions */}
          <div className="pt-3 border-t-2 border-white/30 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-white px-0.5">
              <span className="drop-shadow-[0_1px_1px_rgba(10,6,40,0.5)]">
                {isDirty ? 'Unsaved changes' : savedToast ? 'All changes saved' : 'Ready'}
              </span>
              {!user && (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="font-bold text-[#FFE45C] underline decoration-[#FFE45C]/70 hover:decoration-[#FFE45C]"
                >
                  Sign in to sync
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handlePrevious}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-2xl font-display font-extrabold text-base bg-[#32D5EA] text-[#0F3A5C] border-2 border-[#2E2422] shadow-[0_4px_0_#2E2422] hover:bg-[#25C5DB] active:translate-y-0.5 active:shadow-[0_2px_0_#2E2422] transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={saving}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-2xl font-display font-extrabold text-base bg-[#FFD84D] text-[#2E2422] border-2 border-[#2E2422] shadow-[0_4px_0_#2E2422] hover:bg-[#FFE066] active:translate-y-0.5 active:shadow-[0_2px_0_#2E2422] disabled:opacity-60 transition-all"
              >
                {savedToast ? <Check className="w-4 h-4" /> : null}
                {savedToast ? 'Saved' : saving ? 'Saving...' : 'Done'}
              </button>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
