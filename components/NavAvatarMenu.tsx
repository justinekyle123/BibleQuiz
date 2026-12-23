'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { LogOut } from 'lucide-react';
import type { AvatarConfig } from '@/lib/types';
import { getLevelProgress } from '@/lib/levels';
import AvatarBadge from './AvatarBadge';
import LevelBadge from './LevelBadge';

export interface NavMenuItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  onSelect?: () => void;
}

interface NavAvatarMenuProps {
  displayName: string;
  avatarConfig: AvatarConfig;
  totalScore?: number;
  items: NavMenuItem[];
  onSignOut: () => void;
}

export default function NavAvatarMenu({
  displayName,
  avatarConfig,
  totalScore,
  items,
  onSignOut,
}: NavAvatarMenuProps) {
  const [open, setOpen] = useState(false);
  const levelProgress = typeof totalScore === 'number' ? getLevelProgress(totalScore) : null;
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (e: MouseEvent | TouchEvent) => {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('touchstart', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('touchstart', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${displayName}`}
        title={`Signed in as ${displayName}`}
        className="relative flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full overflow-hidden bg-[#EFECF7] ring-2 ring-[#E6E3F2] hover:ring-[#5B3CE6] transition-colors cursor-pointer shrink-0"
      >
        <span className="flex items-center justify-center scale-[1.25]" aria-hidden="true">
          <AvatarBadge config={avatarConfig} size="sm" />
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-60 rounded-2xl bg-white border border-[#2E2422]/20 shadow-xl shadow-black/10 overflow-hidden z-50"
        >
          <div className="px-4 py-3 border-b border-[#2E2422]/12">
            <div className="font-display font-bold text-sm text-[#2E2422] truncate">
              {displayName}
            </div>
            {levelProgress ? (
              <div className="mt-1.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <LevelBadge xp={levelProgress.totalXp} size="sm" />
                  <span className="text-[10px] font-mono text-[#2E2422]/60 tabular-nums shrink-0">
                    {levelProgress.isMaxLevel
                      ? 'MAX'
                      : `${levelProgress.xpRemaining.toLocaleString()} XP`}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#EEF0F6] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${levelProgress.progressPct}%`,
                      background: 'linear-gradient(90deg,#5B2BE0 0%,#D93A86 55%,#FFD84D 100%)',
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="text-[11px] text-[#2E2422]/60 mt-0.5">Signed in</div>
            )}
          </div>

          <div className="py-1.5">
            {items.map((item) => {
              const Icon = item.icon;
              const itemClass =
                'w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#2E2422] hover:bg-[#FFF6FB] active:bg-[#FFE9F5] transition-colors text-left cursor-pointer';
              if (item.href) {
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className={itemClass}
                  >
                    <Icon className="w-4 h-4 text-[#5B2BE0] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              }
              return (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    item.onSelect?.();
                  }}
                  className={itemClass}
                >
                  <Icon className="w-4 h-4 text-[#5B2BE0] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="border-t border-[#2E2422]/12 p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSignOut();
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-700 hover:bg-rose-50 transition-colors text-left cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
