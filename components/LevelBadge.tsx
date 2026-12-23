import React from 'react';
import { Star } from 'lucide-react';
import { getLevelProgress, MAX_LEVEL } from '@/lib/levels';

interface LevelBadgeProps {
  xp: number;
  size?: 'sm' | 'md' | 'lg';
  onDark?: boolean;
  showTitle?: boolean;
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

export function getLevelColor(level: number): string {
  if (level >= 40) return '#B45309';
  if (level >= 30) return '#A21CAF';
  if (level >= 20) return '#6D28D9';
  if (level >= 12) return '#4338CA';
  if (level >= 6) return '#0F766E';
  if (level >= 2) return '#0369A1';
  return '#475569';
}

export default function LevelBadge({
  xp,
  size = 'sm',
  onDark = false,
  showTitle = true,
  className = '',
}: LevelBadgeProps) {
  const progress = getLevelProgress(xp);
  const color = getLevelColor(progress.level);
  const iconColor = onDark ? '#FFE45C' : color;

  return (
    <span
      title={`Level ${progress.level} of ${MAX_LEVEL} · ${progress.title}`}
      className={`inline-flex items-center rounded-full border font-bold whitespace-nowrap ${SIZE_CLASSES[size]} ${className}`}
      style={{
        color: onDark ? '#FFE45C' : color,
        backgroundColor: onDark ? 'rgba(255, 255, 255, 0.1)' : '#F5F3FF',
        borderColor: onDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(91, 60, 230, 0.25)',
      }}
    >
      <Star className={`${ICON_CLASSES[size]} shrink-0`} style={{ color: iconColor }} fill="currentColor" />
      <span className="font-mono">Lv {progress.level}</span>
      {showTitle && <span className="opacity-90">{progress.title}</span>}
    </span>
  );
}
