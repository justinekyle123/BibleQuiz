'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Home,
  Play,
  Sparkles,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { GAME_MODES, UPCOMING_GAME_MODES, type GameModeAccent } from '@/lib/gameModes';
import { useAuth } from './AuthProvider';
import LanguageSwitcher from './LanguageSwitcher';
import NavAvatarMenu from './NavAvatarMenu';

const ACCENT_STYLES: Record<
  GameModeAccent,
  { bg: string; border: string; badge: string; shadow: string }
> = {
  yellow: {
    bg: 'bg-[#FFD84D]',
    border: 'border-[#9BE8F5]',
    badge: 'bg-white/85',
    shadow: 'shadow-[0_8px_0_0_rgba(46,36,34,0.3)]',
  },
  blue: {
    bg: 'bg-[#35BDF5]',
    border: 'border-[#9BE8F5]',
    badge: 'bg-white/85',
    shadow: 'shadow-[0_8px_0_0_rgba(46,36,34,0.3)]',
  },
  green: {
    bg: 'bg-[#12C26B]',
    border: 'border-[#9BE8F5]',
    badge: 'bg-white/85',
    shadow: 'shadow-[0_8px_0_0_rgba(46,36,34,0.3)]',
  },
  purple: {
    bg: 'bg-[#5B2BE0]',
    border: 'border-[#9BE8F5]',
    badge: 'bg-white/85',
    shadow: 'shadow-[0_8px_0_0_rgba(46,36,34,0.3)]',
  },
  pink: {
    bg: 'bg-[#D93A86]',
    border: 'border-[#9BE8F5]',
    badge: 'bg-white/85',
    shadow: 'shadow-[0_8px_0_0_rgba(46,36,34,0.3)]',
  },
};

const MODE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  classic: Play,
  daily: Calendar,
  multiplayer: Users,
};

export default function GameModePage() {
  const router = useRouter();
  const { user, displayName, avatarConfig, signingIn, signInWithGoogle, logOut } = useAuth();

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-[linear-gradient(135deg,#FFF6B8_0%,#FFE9C9_35%,#FFD6EC_70%,#F7C6F0_100%)] text-[#2E2422]">
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#FFE45C]/45 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-20 w-80 h-80 rounded-full bg-[#F58BD8]/40 blur-3xl" />

      <header className="relative z-10">
        <div className="max-w-6xl mx-auto h-14 md:h-[72px] px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-display text-lg md:text-xl font-extrabold tracking-tight text-[#2E2422] whitespace-nowrap shrink-0"
          >
            SelahQuest
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher compact />
            {user ? (
              <NavAvatarMenu
                displayName={displayName}
                avatarConfig={avatarConfig}
                onSignOut={() => void logOut()}
                items={[
                  { label: 'Daily Challenge', icon: Calendar, href: '/?view=daily' },
                  { label: 'Leaderboard', icon: Trophy, href: '/?view=leaderboard' },
                  { label: 'Character Studio', icon: User, href: '/?view=character' },
                ]}
              />
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void signInWithGoogle()}
                className="px-3.5 py-1.5 md:px-4 md:py-2 rounded-xl text-xs md:text-sm font-bold bg-[#5B2BE0] text-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] hover:bg-[#4A1FC4] active:translate-y-0.5 active:shadow-none disabled:opacity-60 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                {signingIn ? 'Signing in...' : 'Sign in'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/85 hover:bg-white border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] active:translate-y-0.5 active:shadow-none transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>

        <div className="mt-4 sm:mt-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 border-2 border-[#2E2422] text-[11px] sm:text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#D93A86]" />
            Pick a game mode
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] mt-3 text-outline">
            Game Modes
          </h1>
          <p className="text-sm sm:text-base text-[#2E2422]/75 mt-2 max-w-xl">
            Choose how you want to play. More modes will be added here soon.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mt-6 sm:mt-8">
          {GAME_MODES.map((mode) => {
            const accent = ACCENT_STYLES[mode.accent];
            const Icon = MODE_ICONS[mode.id] ?? Play;
            const cardInner = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 border-[#2E2422] font-display text-lg sm:text-2xl font-extrabold text-[#2E2422] shrink-0 ${accent.badge}`}
                  >
                    {mode.badge}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/85 border-2 border-[#2E2422] text-[11px] font-bold text-[#2E2422]">
                    <Icon className="w-3.5 h-3.5" />
                    {mode.tagline}
                  </span>
                </div>

                <div className="space-y-1">
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-outline leading-tight">
                    {mode.name}
                  </h2>
                  <p className="text-sm font-semibold text-[#2E2422]/80 leading-relaxed">
                    {mode.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {mode.highlights.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 border border-[#2E2422]/20 text-[11px] font-bold text-[#2E2422]"
                    >
                      <Check className="w-3 h-3" />
                      {item}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 border-[#2E2422] transition-colors ${
                      mode.available
                        ? 'bg-white text-[#2E2422]'
                        : 'bg-white/60 text-[#2E2422]/60'
                    }`}
                  >
                    {mode.available ? 'Play now' : 'Coming soon'}
                    {mode.available && <ArrowRight className="w-4 h-4" />}
                  </span>
                  <Clock className="w-4 h-4 text-[#2E2422]/50" />
                </div>
              </>
            );

            const cardClass = `group relative text-left rounded-[24px] border-[3px] border-l-[3px] p-5 sm:p-6 flex flex-col gap-4 transition-all duration-200 ${accent.bg} ${accent.border} ${accent.shadow} ${
              mode.available
                ? 'hover:-translate-y-1 hover:brightness-105 cursor-pointer'
                : 'opacity-70 cursor-not-allowed'
            }`;

            if (!mode.available) {
              return (
                <div key={mode.id} className={cardClass} aria-disabled="true">
                  {cardInner}
                </div>
              );
            }

            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => router.push(mode.href)}
                className={cardClass}
              >
                {cardInner}
              </button>
            );
          })}
        </div>

        {UPCOMING_GAME_MODES.length > 0 && (
          <div className="mt-6 sm:mt-8 rounded-[24px] bg-white/80 border-[3px] border-[#2E2422] shadow-[0_6px_0_0_#2E2422] p-4 sm:p-5">
            {UPCOMING_GAME_MODES.map((item) => (
              <div key={item.name} className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#D93A86] border-2 border-[#2E2422] text-white shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[#2E2422]">{item.name}</div>
                  <div className="text-xs text-[#2E2422]/65">{item.text}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="relative z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-5 sm:pb-7 flex items-center justify-center gap-3 text-xs font-semibold text-[#2E2422]/65">
          <Link href="/" className="inline-flex items-center gap-1.5 hover:text-[#2E2422]">
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/?view=leaderboard" className="inline-flex items-center gap-1.5 hover:text-[#2E2422]">
            <Trophy className="w-3.5 h-3.5" />
            Leaderboard
          </Link>
        </div>
      </footer>
    </div>
  );
}
