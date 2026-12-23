'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Crown, Flame, RefreshCw, Trophy, Target } from 'lucide-react';
import { fetchGlobalLeaderboard } from '@/lib/quizService';
import type { LeaderboardEntry } from '@/lib/types';
import { useAuth } from './AuthProvider';
import AvatarBadge from './AvatarBadge';
import LevelProgressCard from './LevelProgressCard';
import RankBadge from './RankBadge';
import RankLadder from './RankLadder';
import RankProgressCard from './RankProgressCard';

type SortMode = 'score' | 'streak' | 'accuracy' | 'wins';

const SORT_TABS: { id: SortMode; label: string }[] = [
  { id: 'score', label: 'Score' },
  { id: 'streak', label: 'Streak' },
  { id: 'accuracy', label: 'Accuracy' },
  { id: 'wins', label: 'Wins' },
];

export default function GlobalLeaderboard() {
  const { user, profile, signInWithGoogle } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortMode>('score');

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchGlobalLeaderboard();
      setEntries(data);
    } catch {
      setError('Unable to load the leaderboard right now. Please try refreshing.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchGlobalLeaderboard()
      .then((data) => {
        if (active) setEntries(data);
      })
      .catch(() => {
        if (active) {
          setError('Unable to load the leaderboard right now. Please try refreshing.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sorted = useMemo(() => {
    const copy = entries.slice();
    if (sortBy === 'streak') {
      copy.sort((a, b) => b.dailyStreak - a.dailyStreak || b.totalScore - a.totalScore);
    } else if (sortBy === 'accuracy') {
      copy.sort((a, b) => b.accuracy - a.accuracy || b.totalScore - a.totalScore);
    } else if (sortBy === 'wins') {
      copy.sort((a, b) => b.gamesWon - a.gamesWon || b.totalScore - a.totalScore);
    } else {
      copy.sort((a, b) => b.totalScore - a.totalScore || b.dailyStreak - a.dailyStreak);
    }
    return copy;
  }, [entries, sortBy]);

  const top3 = sorted.slice(0, 3);
  const myEntry = user ? entries.find((entry) => entry.userId === user.uid) : undefined;
  const myScore = user ? Math.max(profile?.totalScore ?? 0, myEntry?.totalScore ?? 0) : null;

  return (
    <div className="max-w-5xl mx-auto md:px-6 md:py-10 bg-transparent">
      {/* Header + Filter Row */}
      <div className="px-4 pt-5 pb-4 md:p-0 md:mb-6 bg-[#D93A86] md:bg-transparent text-white md:text-[#2E2422]">
        <div className="flex items-start sm:items-end justify-between gap-3 mb-4">
          <div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              Leaderboard
            </h1>
            <p className="text-white/85 md:text-[#2E2422]/70 mt-0.5 text-xs sm:text-base">
              Earn points, climb from Seeker to Champion, and see who leads worldwide.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadLeaderboard()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white/12 md:bg-white md:border md:border-[#2E2422]/20 text-white md:text-[#2E2422] hover:border-[#5B3CE6] transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Sort Filter Tabs */}
        <div className="grid grid-cols-4 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-white/10 md:bg-white/70">
          {SORT_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSortBy(t.id)}
              className={`px-2 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                sortBy === t.id
                  ? 'bg-[#FFD84D] text-[#2E2422] border-2 border-[#2E2422] shadow-[0_3px_0_#2E2422] md:bg-white md:text-[#5B2BE0] md:shadow-sm'
                  : 'text-white/90 md:text-[#2E2422]/70 hover:text-white md:hover:text-[#2E2422]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mx-4 md:mx-0 mt-4 md:mt-0 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 text-sm md:mb-6">
          {error}
        </div>
      )}

      {!loading || entries.length > 0 ? (
        <div className="px-4 md:px-0 mt-4 md:mt-0 md:mb-3 grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
          {myScore !== null ? (
            <>
              <RankProgressCard score={myScore} title="Your Rank" />
              <LevelProgressCard totalScore={myScore} title="Level Progress" />
            </>
          ) : (
            <div className="lg:col-span-2 rounded-3xl bg-white/95 border-[3px] border-[#2E2422] shadow-[0_5px_0_0_#2E2422] p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2E2422]/70">
                  Your Rank
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2E2422] mt-1">
                  Your rank grows with every point
                </h2>
                <p className="text-sm text-[#2E2422]/70 mt-1.5 leading-relaxed">
                  Each correct answer adds to your total score. Reach a new score threshold to
                  advance from Seeker to Champion.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="w-full sm:w-auto sm:self-start px-5 py-2.5 rounded-xl bg-[#5B2BE0] text-white font-semibold text-sm hover:bg-[#4A1FC4] transition-colors"
              >
                Sign in to start climbing
              </button>
            </div>
          )}
        </div>
      ) : null}

      {(myScore !== null || (!loading || entries.length > 0)) && (
        <div className="px-4 md:px-0 mt-3 md:mt-0 md:mb-6">
          <RankLadder score={myScore} />
        </div>
      )}

      {loading && entries.length === 0 ? (
        <div className="md:rounded-3xl bg-white/95 md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] p-12 text-center text-[#2E2422]/70 text-sm">
          Loading global rankings...
        </div>
      ) : sorted.length === 0 ? (
        <div className="md:rounded-3xl bg-white/95 md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] px-6 py-12 text-center space-y-4">
          <Trophy className="w-10 h-10 text-amber-400 mx-auto" />
          <div>
            <h2 className="font-display text-xl font-bold text-[#2E2422]">
              Be the first on the leaderboard
            </h2>
            <p className="text-sm text-[#2E2422]/70 mt-1 max-w-md mx-auto">
              Sign in with Google and complete a quiz or Daily Challenge to claim the #1 spot.
            </p>
          </div>
          {!user && (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="px-5 py-2.5 rounded-xl bg-[#5B2BE0] text-white font-semibold text-sm hover:bg-[#4A1FC4] transition-colors"
            >
              Sign in with Google
            </button>
          )}
        </div>
      ) : (
        <div className="md:space-y-6">
          {/* Top 3 Podium: Side-by-side compact stage on mobile, elevated cards on desktop */}
          <div className="bg-[#D93A86] md:bg-transparent px-3 pb-6 pt-2 md:p-0 grid grid-cols-3 gap-2 sm:gap-4 items-end">
            {[top3[1], top3[0], top3[2]].map((player, slotIdx) => {
              if (!player) return <div key={`empty-${slotIdx}`} />;
              const rank = slotIdx === 1 ? 1 : slotIdx === 0 ? 2 : 3;
              const isFirst = rank === 1;
              return (
                <div
                  key={player.userId}
                  className={`rounded-2xl md:rounded-3xl px-2 py-4 sm:p-6 text-center md:border flex flex-col items-center gap-2 sm:gap-3 ${
                    isFirst
                      ? 'bg-[#B52A6D] md:bg-[#D93A86] text-white border border-amber-400/50 pb-6 sm:pb-9'
                      : 'bg-white/10 md:bg-white text-white md:text-[#2E2422] md:border-[#2E2422]/20'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1 text-[11px] sm:text-xs font-mono font-bold ${
                      isFirst
                        ? 'text-[#FFE45C]'
                        : rank === 2
                          ? 'text-slate-200 md:text-slate-500'
                          : 'text-orange-200 md:text-amber-700'
                    }`}
                  >
                    <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>#{rank}</span>
                  </div>
                  <AvatarBadge config={player.avatarConfig} size={isFirst ? 'md' : 'sm'} />
                  <div className="min-w-0 w-full">
                    <div className="font-display font-bold text-xs sm:text-lg truncate">
                      {player.displayName}
                    </div>
                    <div
                      className={`hidden sm:block text-xs font-mono tabular-nums mt-0.5 ${
                        isFirst ? 'text-white/85' : 'text-[#2E2422]/70'
                      }`}
                    >
                      {player.gamesPlayed} games · {player.accuracy}% acc
                    </div>
                  </div>
                  <div className="mt-0.5">
                    <span className="md:hidden">
                      <RankBadge score={player.totalScore} size="sm" onDark />
                    </span>
                    <span className="hidden md:inline-flex">
                      <RankBadge score={player.totalScore} size="sm" onDark={isFirst} />
                    </span>
                  </div>
                  <div
                    className={`font-mono text-sm sm:text-2xl font-bold tabular-nums ${
                      isFirst ? 'text-[#FFE45C]' : 'text-white md:text-[#5B2BE0]'
                    }`}
                  >
                    {player.totalScore.toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Full Rankings: Crisp flat list on mobile, clean table on desktop */}
          <div className="bg-white/95 md:rounded-3xl md:border-[3px] md:border-[#2E2422] md:shadow-[0_5px_0_0_#2E2422] overflow-hidden">
            {/* Mobile Flat List Rows */}
            <div className="md:hidden divide-y divide-[#2E2422]/12">
              {sorted.map((entry, idx) => {
                const isMe = user?.uid === entry.userId;
                return (
                  <div
                    key={entry.userId}
                    className={`flex items-center gap-3 px-4 py-3.5 ${
                      isMe ? 'bg-[#FFE9F5]' : 'bg-white'
                    }`}
                  >
                    <span className="w-7 font-mono text-xs font-bold tabular-nums text-[#2E2422]/70 shrink-0">
                      #{idx + 1}
                    </span>
                    <AvatarBadge config={entry.avatarConfig} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[#2E2422] truncate">
                        {entry.displayName}
                        {isMe && (
                          <span className="ml-1.5 text-xs font-normal text-[#5B2BE0]">(You)</span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <RankBadge score={entry.totalScore} size="sm" />
                        <span className="text-[11px] text-[#2E2422]/65 font-mono tabular-nums">
                          {entry.dailyStreak}d · {entry.accuracy}%
                        </span>
                      </div>
                    </div>
                    <div className="font-mono text-sm font-bold tabular-nums text-[#2E2422] shrink-0">
                      {entry.totalScore.toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#2E2422]/20 text-xs font-semibold text-[#2E2422]/70">
                    <th className="py-3.5 px-5 w-16">Pos.</th>
                    <th className="py-3.5 px-4">Player</th>
                    <th className="py-3.5 px-4 text-right">Total Score</th>
                    <th className="py-3.5 px-4 text-right">Streak</th>
                    <th className="py-3.5 px-4 text-right">Accuracy</th>
                    <th className="py-3.5 px-5 text-right">Wins</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2E2422]/12 text-sm">
                  {sorted.map((entry, idx) => {
                    const isMe = user?.uid === entry.userId;
                    return (
                      <tr
                        key={entry.userId}
                        className={isMe ? 'bg-[#FFE9F5]' : 'hover:bg-[#FFF6FB] transition-colors'}
                      >
                        <td className="py-3.5 px-5 font-mono font-bold tabular-nums text-[#2E2422]/70">
                          #{idx + 1}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <AvatarBadge config={entry.avatarConfig} size="sm" />
                            <div className="min-w-0">
                              <div className="font-semibold text-[#2E2422] truncate max-w-[200px]">
                                {entry.displayName}
                                {isMe && (
                                  <span className="ml-2 text-xs font-normal text-[#5B2BE0]">
                                    (You)
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                <RankBadge score={entry.totalScore} size="sm" />
                                <span className="text-xs text-[#2E2422]/70 font-mono tabular-nums">
                                  Best: {entry.bestScore.toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-[#2E2422]">
                          {entry.totalScore.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#2E2422]/80">
                          <span className="inline-flex items-center gap-1 justify-end">
                            <Flame className="w-3.5 h-3.5 text-amber-500" />
                            {entry.dailyStreak}d
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#2E2422]/80">
                          <span className="inline-flex items-center gap-1 justify-end">
                            <Target className="w-3.5 h-3.5 text-emerald-600" />
                            {entry.accuracy}%
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono tabular-nums text-[#2E2422]/80">
                          {entry.gamesWon}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
