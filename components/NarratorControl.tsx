'use client';

import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ChevronDown, Database, Headphones, VolumeX } from 'lucide-react';
import { NARRATOR_VOICES, type NarratorVoiceId } from '@/lib/ttsClient';

interface NarratorControlProps {
  enabled: boolean;
  voice: NarratorVoiceId;
  open: boolean;
  savedClipsCount: number;
  configured: boolean | null;
  onToggleOpen: () => void;
  onClose: () => void;
  onToggleEnabled: () => void;
  onSelectVoice: (voice: NarratorVoiceId) => void;
}

export default function NarratorControl({
  enabled,
  voice,
  open,
  savedClipsCount,
  configured,
  onToggleOpen,
  onClose,
  onToggleEnabled,
  onSelectVoice,
}: NarratorControlProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const activeVoiceMeta = NARRATOR_VOICES.find((v) => v.id === voice) ?? NARRATOR_VOICES[0];

  return (
    <div ref={containerRef} className="relative flex items-center shrink-0">
      <div
        className={`inline-flex items-center rounded-xl border overflow-hidden transition-colors ${
          enabled
            ? 'bg-sky-500/18 border-sky-400/45 text-sky-200'
            : 'bg-white/10 border-white/10 text-indigo-200/70'
        }`}
      >
        <button
          type="button"
          onClick={onToggleEnabled}
          aria-pressed={enabled}
          aria-label={enabled ? 'Turn off voice narrator' : 'Turn on voice narrator'}
          title={
            enabled
              ? `Voice narrator on (${activeVoiceMeta.label})`
              : 'Voice narrator off (click to enable)'
          }
          className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 sm:pr-2 py-2 text-xs font-semibold hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {enabled ? <Headphones className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{enabled ? activeVoiceMeta.label : 'Voice Off'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label="Choose narrator voice"
          title="Choose narrator voice"
          className="pl-1 pr-2 py-2 border-l border-white/12 hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
        >
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-[#241C4A] border border-white/15 shadow-2xl p-3 z-50 text-left"
          >
            <div className="flex items-center justify-between gap-2 px-1.5 pb-2.5 border-b border-white/10">
              <div>
                <div className="text-xs font-display font-bold text-white">Voice Narrator</div>
                <div className="text-[11px] text-indigo-200/75 mt-0.5">
                  Saved once to conserve credits
                </div>
              </div>
              <div
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/8 border border-white/10 text-[11px] font-mono tabular-nums text-emerald-300 shrink-0"
                title="Questions already saved and ready for free replay"
              >
                <Database className="w-3 h-3" />
                <span>{savedClipsCount}</span>
              </div>
            </div>

            {configured === false && (
              <div className="mt-2.5 px-2.5 py-2 rounded-xl bg-amber-400/12 border border-amber-300/30 text-[11px] leading-snug text-amber-200">
                Add <span className="font-mono font-semibold">GEMINI_VOICE_API_KEY</span> in Settings
                &gt; Secrets to generate new voice clips.
              </div>
            )}

            <div className="mt-2.5 space-y-1">
              {NARRATOR_VOICES.map((item) => {
                const isSelected = item.id === voice;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => onSelectVoice(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#5B3CE6]/55 border border-sky-300/45 text-white'
                        : 'border border-transparent text-indigo-100 hover:bg-white/8'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-tight">{item.label}</div>
                      <div className="text-[11px] text-indigo-200/75 truncate mt-0.5">
                        {item.tone}
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-sky-300 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleEnabled}
              className="mt-2.5 w-full flex items-center justify-between px-2.5 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <span>Auto-read questions</span>
              <span
                className={`font-mono text-[11px] ${
                  enabled ? 'text-emerald-300' : 'text-indigo-200/65'
                }`}
              >
                {enabled ? 'ON' : 'OFF'}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
