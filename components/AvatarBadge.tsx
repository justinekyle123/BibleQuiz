'use client';

import React from 'react';
import {
  Bird,
  BookOpen,
  Crown,
  Flame,
  Glasses,
  Leaf,
  Music,
  ScrollText,
  Sparkles,
  Sun,
  Wand2,
} from 'lucide-react';
import type { AvatarConfig } from '@/lib/types';

interface AvatarBadgeProps {
  config: AvatarConfig;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'w-9 h-9 rounded-xl', head: 'w-5 h-5', torso: 'w-6 h-3.5', icon: 'w-2.5 h-2.5' },
  md: { box: 'w-12 h-12 rounded-2xl', head: 'w-6 h-6', torso: 'w-8 h-4.5', icon: 'w-3 h-3' },
  lg: { box: 'w-16 h-16 rounded-2xl', head: 'w-8 h-8', torso: 'w-11 h-6', icon: 'w-3.5 h-3.5' },
};

export default function AvatarBadge({ config, size = 'md', className = '' }: AvatarBadgeProps) {
  const s = SIZE_MAP[size];

  const renderHatIcon = () => {
    if (config.hat === 'crown') return <Crown className={`${s.icon} text-amber-300`} />;
    if (config.hat === 'halo') return <Sun className={`${s.icon} text-amber-200`} />;
    if (config.hat === 'laurel') return <Leaf className={`${s.icon} text-amber-300`} />;
    if (config.hat === 'wizard') return <Sparkles className={`${s.icon} text-amber-200`} />;
    if (config.hat === 'celestial') return <Sparkles className={`${s.icon} text-sky-300`} />;
    return null;
  };

  const renderPropIcon = () => {
    if (config.prop === 'bible') return <BookOpen className={`${s.icon} text-white`} />;
    if (config.prop === 'lantern') return <Flame className={`${s.icon} text-amber-300`} />;
    if (config.prop === 'harp') return <Music className={`${s.icon} text-amber-200`} />;
    if (config.prop === 'olive') return <Leaf className={`${s.icon} text-emerald-300`} />;
    if (config.prop === 'dove') return <Bird className={`${s.icon} text-white`} />;
    if (config.prop === 'staff') return <Wand2 className={`${s.icon} text-amber-200`} />;
    if (config.prop === 'scroll') return <ScrollText className={`${s.icon} text-amber-300`} />;
    return null;
  };

  return (
    <div
      className={`relative overflow-hidden shrink-0 flex flex-col items-center justify-end border ${
        config.accessory === 'radiant' ? 'border-amber-300 ring-1 ring-amber-300/60' : 'border-white/15'
      } ${s.box} ${className}`}
      style={{ backgroundColor: config.pedestalColor }}
      aria-hidden="true"
    >
      {/* Headgear icon */}
      {config.hat !== 'none' && config.hat !== 'headwrap' && (
        <div className="absolute top-0.5 left-1/2 -translate-x-1/2 z-20">
          {renderHatIcon()}
        </div>
      )}

      {/* Prop mini badge in bottom-right */}
      {config.prop !== 'none' && (
        <div className="absolute bottom-0.5 right-0.5 z-20 drop-shadow">
          {renderPropIcon()}
        </div>
      )}

      {/* Head */}
      <div
        className={`relative rounded-full z-10 -mb-1 flex items-center justify-center ${s.head}`}
        style={{ backgroundColor: config.skinTone }}
      >
        {/* Hair cap */}
        {config.hairStyle !== 'bald' && (
          <div
            className="absolute inset-x-0 top-0 h-[44%] rounded-t-full"
            style={{ backgroundColor: config.hairColor }}
          />
        )}
        {/* Eyes */}
        <div className="flex items-center gap-[3px] mt-1">
          <span className="w-[2.5px] h-[2.5px] rounded-full bg-[#18132B]" />
          <span className="w-[2.5px] h-[2.5px] rounded-full bg-[#18132B]" />
        </div>
        {config.accessory === 'glasses' && (
          <Glasses className="absolute w-3.5 h-3.5 text-amber-300 mt-1" />
        )}
      </div>

      {/* Torso */}
      <div
        className={`rounded-t-full flex items-start justify-center pt-0.5 ${s.torso}`}
        style={{ backgroundColor: config.outfitColor }}
      >
        <div
          className="w-2 h-full rounded-b-sm opacity-90"
          style={{ backgroundColor: config.accentColor }}
        />
      </div>
    </div>
  );
}
