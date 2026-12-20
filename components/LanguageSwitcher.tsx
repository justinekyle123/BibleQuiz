'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '@/lib/i18n';
import type { AppLanguage } from '@/lib/types';
import { useLanguage } from './LanguageProvider';

interface LanguageSwitcherProps {
  tone?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

export default function LanguageSwitcher({
  tone = 'light',
  compact = false,
  className = '',
}: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (code: AppLanguage) => {
    setLanguage(code);
    setOpen(false);
  };

  const buttonClasses =
    tone === 'dark'
      ? 'bg-white/10 hover:bg-white/18 text-white border border-[#2E2422]'
      : 'bg-[#F4F2FA] hover:bg-[#FFE9F5] text-[#2E2422] border border-[#2E2422]/20';

  const menuClasses =
    tone === 'dark'
      ? 'bg-[#21194A] text-white border border-[#2E2422] shadow-2xl shadow-black/40'
      : 'bg-white text-[#2E2422] border border-[#2E2422]/20 shadow-xl shadow-[#18132B]/10';

  return (
    <div ref={containerRef} className={`relative shrink-0 ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t.languageLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${buttonClasses}`}
      >
        <Globe className="w-4 h-4 shrink-0" />
        <span>{compact ? activeOption.shortLabel : activeOption.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 opacity-70 transition-transform shrink-0 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.languageLabel}
          className={`absolute right-0 mt-2 w-48 rounded-2xl p-1.5 z-50 ${menuClasses}`}
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const isSelected = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(opt.code)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-xs sm:text-sm transition-colors cursor-pointer ${
                  isSelected
                    ? tone === 'dark'
                      ? 'bg-[#5B2BE0] text-white'
                      : 'bg-[#EDE9FE] text-[#4329BD]'
                    : tone === 'dark'
                      ? 'hover:bg-white/10 text-white/90'
                      : 'hover:bg-[#F4F2FA] text-[#2E2422]'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold leading-tight truncate">{opt.nativeName}</div>
                  <div
                    className={`text-[11px] leading-tight truncate mt-0.5 ${
                      isSelected
                        ? tone === 'dark'
                          ? 'text-white/90'
                          : 'text-[#5B2BE0]/80'
                        : tone === 'dark'
                          ? 'text-indigo-300'
                          : 'text-[#2E2422]/70'
                    }`}
                  >
                    {opt.regionHint}
                  </div>
                </div>
                {isSelected && <Check className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
