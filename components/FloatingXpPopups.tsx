'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Flame, Sparkles, Trophy, Zap } from 'lucide-react';

export type FloatingPopupTone = 'xp' | 'streak' | 'victory' | 'boost';

export interface FloatingPopupItem {
  id: string;
  label: string;
  sublabel?: string;
  tone: FloatingPopupTone;
  /** Horizontal offset percent relative to center (e.g. -10 to +10) */
  offsetX?: number;
}

interface FloatingXpPopupsProps {
  items: FloatingPopupItem[];
  /** Vertical placement class */
  positionClass?: string;
}

const TONE_STYLES: Record<
  FloatingPopupTone,
  { wrapper: string; iconColor: string; textColor: string; subColor: string }
> = {
  xp: {
    wrapper: 'bg-[#18132B]/94 border-emerald-400/70 shadow-[0_10px_28px_rgba(16,185,129,0.35)]',
    iconColor: 'text-emerald-300',
    textColor: 'text-emerald-300',
    subColor: 'text-white/90',
  },
  streak: {
    wrapper: 'bg-[#18132B]/95 border-amber-400 shadow-[0_12px_34px_rgba(251,191,36,0.45)]',
    iconColor: 'text-amber-300',
    textColor: 'text-amber-300',
    subColor: 'text-white',
  },
  victory: {
    wrapper: 'bg-[#5B3CE6] border-amber-300 shadow-[0_14px_40px_rgba(91,60,230,0.55)]',
    iconColor: 'text-amber-300',
    textColor: 'text-white',
    subColor: 'text-amber-200',
  },
  boost: {
    wrapper: 'bg-[#18132B]/94 border-sky-400/80 shadow-[0_10px_26px_rgba(56,189,248,0.35)]',
    iconColor: 'text-sky-300',
    textColor: 'text-sky-300',
    subColor: 'text-white/90',
  },
};

function PopupIcon({ tone, className }: { tone: FloatingPopupTone; className: string }) {
  if (tone === 'streak') return <Flame className={className} />;
  if (tone === 'victory') return <Trophy className={className} />;
  if (tone === 'boost') return <Zap className={className} />;
  return <Sparkles className={className} />;
}

export default function FloatingXpPopups({
  items,
  positionClass = 'top-[22%] sm:top-[20%]',
}: FloatingXpPopupsProps) {
  return (
    <div
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-0 ${positionClass} z-[75] flex flex-col items-center gap-2 px-4`}
    >
      <AnimatePresence>
        {items.map((item) => {
          const style = TONE_STYLES[item.tone];
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 26, scale: 0.72, x: item.offsetX ?? 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                y: [26, -12, -38, -74],
                scale: [0.72, 1.12, 1.0, 0.94],
                x: item.offsetX ?? 0,
              }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{
                duration: item.tone === 'victory' ? 2.4 : item.tone === 'streak' ? 2.0 : 1.65,
                times: [0, 0.16, 0.68, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl border-2 ${style.wrapper}`}
            >
              <PopupIcon tone={item.tone} className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${style.iconColor}`} />
              <div className="flex items-baseline gap-2 whitespace-nowrap">
                <span className={`font-mono text-base sm:text-xl font-extrabold tabular-nums tracking-tight ${style.textColor}`}>
                  {item.label}
                </span>
                {item.sublabel && (
                  <span className={`font-display text-xs sm:text-sm font-bold uppercase tracking-wide ${style.subColor}`}>
                    {item.sublabel}
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
