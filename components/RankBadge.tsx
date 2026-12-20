import React from 'react';
import {
  BookOpen,
  Compass,
  GraduationCap,
  Shield,
  Sparkles,
  Sun,
  Trophy,
} from 'lucide-react';
import { getRankProgress, type RankTierId } from '@/lib/ranks';

type IconComponent = React.ComponentType<{ className?: string }>;

const RANK_ICONS: Record<RankTierId, IconComponent> = {
  seeker: Compass,
  scribe: BookOpen,
  disciple: Sparkles,
  teacher: GraduationCap,
  elder: Shield,
  luminary: Sun,
  champion: Trophy,
};

export function getRankIcon(tierId: RankTierId): IconComponent {
  return RANK_ICONS[tierId];
}

interface RankBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  onDark?: boolean;
  showLevel?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'gap-1 px-2 py-0.5 text-[10px]',
  md: 'gap-1.5 px-2.5 py-1 text-[11px]',
  lg: 'gap-1.5 px-3 py-1.5 text-xs',
} as const;

const ICON_CLASSES = {
  sm: 'w-3 h-3',
  md: 'w-3.5 h-3.5',
  lg: 'w-4 h-4',
} as const;

export default function RankBadge({
  score,
  size = 'sm',
  onDark = false,
  showLevel = true,
  className = '',
}: RankBadgeProps) {
  const { tier, level, nextTier } = getRankProgress(score);
  const Icon = getRankIcon(tier.id);

  return (
    <span
      title={
        nextTier
          ? `${tier.name} · Rank ${level} · Next: ${nextTier.name} at ${nextTier.minScore.toLocaleString()} pts`
          : `${tier.name} · Top rank reached`
      }
      className={`inline-flex items-center rounded-full border font-bold whitespace-nowrap ${SIZE_CLASSES[size]} ${className}`}
      style={{
        color: onDark ? tier.lightColor : tier.color,
        backgroundColor: onDark ? 'rgba(255, 255, 255, 0.1)' : tier.softColor,
        borderColor: onDark ? 'rgba(255, 255, 255, 0.18)' : tier.borderColor,
      }}
    >
      <Icon className={`${ICON_CLASSES[size]} shrink-0`} />
      {showLevel && <span className="font-mono opacity-70">R{level}</span>}
      <span>{tier.name}</span>
    </span>
  );
}
