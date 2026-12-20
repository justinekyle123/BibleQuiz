'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  LogOut,
  Play,
  PlusCircle,
  Share2,
  Trophy,
  User,
  Users,
  Zap,
} from 'lucide-react';
import { useHideOnScroll } from '@/hooks/useHideOnScroll';
import { useAuth } from './AuthProvider';
import LanguageSwitcher from './LanguageSwitcher';
import MultiplayerHub from './MultiplayerHub';

const DESKTOP_LINKS = [
  { href: '/', label: 'Play' },
  { href: '/play?topic=All+Topics', label: 'Quick Play' },
  { href: '/multiplayer', label: 'Multiplayer', active: true },
  { href: '/?view=daily', label: 'Daily' },
  { href: '/?view=leaderboard', label: 'Leaderboard' },
  { href: '/?view=character', label: 'Character' },
];

const MOBILE_LINKS = [
  { href: '/', label: 'Play', icon: Play },
  { href: '/?view=daily', label: 'Daily', icon: Calendar },
  { href: '/multiplayer', label: 'Rooms', icon: Users, active: true },
  { href: '/?view=leaderboard', label: 'Ranks', icon: Trophy },
  { href: '/?view=character', label: 'Avatar', icon: User },
];

const STEPS = [
  {
    icon: PlusCircle,
    title: 'Create or join a room',
    text: 'Host a quiz or enter a friend’s 6-character code.',
  },
  {
    icon: Share2,
    title: 'Share the room code',
    text: 'Friends join from any device in seconds.',
  },
  {
    icon: Play,
    title: 'Start the quiz',
    text: 'Answer fast and climb the live scoreboard.',
  },
];

export default function MultiplayerPage() {
  const router = useRouter();
  const {
    user,
    displayName,
    signingIn,
    signInWithGoogle,
    logOut,
  } = useAuth();
  const [inRoom, setInRoom] = useState(false);
  const scrolledHidden = useHideOnScroll();
  const headerHidden = inRoom || scrolledHidden;

  return (
    <div className="min-h-screen flex flex-col bg-white lg:bg-[#F7F6FB] text-[#18132B]">
      <header
        className={`sticky top-0 z-40 h-14 md:h-[72px] bg-white border-b border-[#E6E3F2] transition-transform duration-300 will-change-transform ${
          headerHidden ? '-translate-y-full pointer-events-none' : 'translate-y-0'
        }`}
        aria-hidden={headerHidden}
      >
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-display text-lg md:text-xl font-extrabold tracking-tight text-[#5B3CE6] whitespace-nowrap shrink-0"
          >
            SelahQuest
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-semibold"
          >
            {DESKTOP_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={link.active ? 'page' : undefined}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  link.active
                    ? 'border-[#5B3CE6] text-[#18132B]'
                    : 'border-transparent text-[#5C5673] hover:text-[#18132B]'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher compact />
            {user ? (
              <button
                type="button"
                onClick={() => void logOut()}
                title={`Signed in as ${displayName}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 md:px-4 md:py-2 rounded-xl text-xs md:text-sm font-semibold bg-[#F3F1FA] text-[#18132B] hover:bg-[#EAE6F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="max-w-[96px] md:max-w-[120px] truncate">{displayName}</span>
                <LogOut className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#5C5673]" />
              </button>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void signInWithGoogle()}
                className="px-3.5 py-1.5 md:px-4 md:py-2 rounded-xl text-xs md:text-sm font-semibold bg-[#5B3CE6] text-white hover:bg-[#4C31C7] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {signingIn ? 'Signing in...' : 'Sign in'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className={`flex-1 ${inRoom ? '' : 'pb-20 lg:pb-0'}`}>
        {!inRoom && (
          <section className="max-w-6xl mx-auto lg:px-6 lg:pt-6">
            <div className="relative overflow-hidden bg-[#1E1742] text-white md:rounded-3xl md:border md:border-[#2F2566] px-5 py-6 sm:py-8 lg:p-9">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#5B3CE6]/35 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 left-1/3 w-56 h-56 rounded-full bg-amber-400/10 blur-3xl"
              />

              <div className="relative">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-200 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Home
                </Link>

                <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-center mt-5">
                  <div className="lg:col-span-7">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/25 text-amber-300 text-[11px] sm:text-xs font-semibold">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                      </span>
                      Live multiplayer mode
                    </div>

                    <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] mt-3 text-balance">
                      Multiplayer Rooms
                    </h1>
                    <p className="text-indigo-200/90 text-sm sm:text-base leading-relaxed mt-3 max-w-xl">
                      Host a live Bible quiz, share a 6-character code, and race your friends to
                      the top of the podium.
                    </p>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 mt-5 text-xs sm:text-sm text-indigo-200">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-amber-300" />
                        Up to 30 players
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-amber-300" />
                        15–30 second rounds
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Trophy className="w-4 h-4 text-amber-300" />
                        Live scoreboard
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-5 rounded-2xl bg-white/[0.06] border border-white/10 p-4 sm:p-5">
                    <div className="text-[11px] uppercase tracking-[0.14em] font-semibold text-amber-300 mb-3">
                      How it works
                    </div>
                    <ol className="space-y-3">
                      {STEPS.map((step, index) => {
                        const Icon = step.icon;
                        return (
                          <li key={step.title} className="flex items-start gap-3">
                            <div className="relative w-8 h-8 rounded-xl bg-white/10 text-amber-300 flex items-center justify-center shrink-0">
                              <Icon className="w-4 h-4" />
                              <span className="absolute -top-1.5 -left-1.5 w-4 h-4 rounded-full bg-amber-400 text-[#18132B] text-[10px] font-mono font-bold flex items-center justify-center">
                                {index + 1}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-white">{step.title}</div>
                              <div className="text-xs text-indigo-200/80 leading-relaxed">
                                {step.text}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        <MultiplayerHub
          showHeading={false}
          onActiveRoomChange={setInRoom}
          onGoHome={() => router.push('/')}
          onViewLeaderboard={() => router.push('/?view=leaderboard')}
        />
      </main>

      <footer className="hidden lg:block border-t border-[#E6E3F2] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-between gap-3 text-xs text-[#5C5673]">
          <Link href="/" className="font-display font-bold text-[#18132B] text-sm">
            SelahQuest
          </Link>
          <span>Multiplayer Rooms · Live Bible Quiz</span>
        </div>
      </footer>

      {!inRoom && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white border-t border-[#E6E3F2] pb-safe"
        >
          <div className="grid grid-cols-5 h-16">
            {MOBILE_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                    item.active ? 'text-[#5B3CE6]' : 'text-[#6E6888]'
                  }`}
                >
                  <div
                    className={`px-3 py-1 rounded-full transition-colors ${
                      item.active ? 'bg-[#5B3CE6]/12' : ''
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[10px] font-semibold leading-none ${
                      item.active ? 'text-[#5B3CE6]' : 'text-[#6E6888]'
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
