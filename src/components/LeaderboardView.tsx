import { Fragment, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { BADGE_MAP } from '../data/badges';
import { LeaderboardEntry } from '../types';
import { formatDuration } from '../utils/storage';
import { BadgeEmblem } from './BadgeEmblem';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  onOpenProfile: () => void;
}

type BoardTab = 'all-time' | 'weekly' | 'master';

export function LeaderboardView({ entries, onOpenProfile }: LeaderboardViewProps) {
  const [tab, setTab] = useState<BoardTab>('all-time');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const sorted = useMemo(() => {
    const copy = [...entries];
    if (tab === 'weekly') {
      return copy.sort((a, b) => b.weeklyPoints - a.weeklyPoints);
    }
    if (tab === 'master') {
      return copy
        .filter((e) => e.masterSolved > 0 || e.isCurrentUser)
        .sort((a, b) => {
          if (b.masterSolved !== a.masterSolved) return b.masterSolved - a.masterSolved;
          return b.totalPoints - a.totalPoints;
        });
    }
    return copy.sort((a, b) => b.totalPoints - a.totalPoints);
  }, [entries, tab]);

  const topThree = sorted.slice(0, 3);

  return (
    <div className="animate-noir-in mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      <div className="flex flex-col gap-6 border-b border-[rgba(237,234,226,0.09)] pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs text-[#C9A25B]">Season 04 Rankings</div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#EDEAE2]">
            Detective Leaderboard
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#9BA1AE]">
            Standings update automatically as you submit verified final deduction reports.
            Benchmark detectives reflect seasonal house scores alongside your local session.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Leaderboard timeframe"
          className="flex items-center gap-1 rounded-sm border border-[rgba(237,234,226,0.1)] bg-[#111419] p-1 self-start md:self-auto"
        >
          {(
            [
              { id: 'all-time', label: 'All Time' },
              { id: 'weekly', label: 'Weekly Drop' },
              { id: 'master', label: 'Master Tier' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-xs px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tab === item.id
                  ? 'bg-[#1F2530] text-[#EDEAE2]'
                  : 'text-[#9BA1AE] hover:text-[#EDEAE2]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Editorial Podium */}
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {topThree.map((entry, idx) => {
          const displayedPoints = tab === 'weekly' ? entry.weeklyPoints : entry.totalPoints;
          return (
            <div
              key={entry.id}
              className={`flex flex-col justify-between border p-6 ${
                entry.isCurrentUser
                  ? 'border-[#C9A25B]/55 bg-[#15181F]'
                  : 'border-[rgba(237,234,226,0.09)] bg-[#111419]'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-sm border border-[rgba(201,162,91,0.35)] bg-[#1A1D24] font-display text-lg font-semibold text-[#DEC080]">
                  {entry.monogram}
                </div>
                <span className="font-mono-tabular text-xs text-[#C9A25B]">
                  No. 0{idx + 1}
                </span>
              </div>

              <div className="mt-5">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-2xl font-semibold text-[#EDEAE2]">
                    {entry.name}
                  </h2>
                  {entry.isCurrentUser && (
                    <span className="text-xs text-[#C9A25B]">(You)</span>
                  )}
                </div>
                <div className="mt-0.5 text-xs text-[#9BA1AE]">
                  {entry.rankTitle} · {entry.badges.length} badges
                </div>
              </div>

              <div className="mt-6 flex items-baseline justify-between border-t border-[rgba(237,234,226,0.08)] pt-4">
                <span className="font-mono-tabular text-2xl font-medium text-[#EDEAE2]">
                  {displayedPoints.toLocaleString()}
                  <span className="ml-1.5 text-xs font-normal text-[#9BA1AE]">pts</span>
                </span>
                <span className="font-mono-tabular text-xs text-[#9BA1AE]">
                  {entry.accuracy}% accuracy
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Rankings Table */}
      <div className="mt-12 overflow-x-auto border border-[rgba(237,234,226,0.09)] bg-[#111419]">
        <table className="w-full min-w-[680px] text-left border-collapse">
          <thead>
            <tr className="border-b border-[rgba(237,234,226,0.09)] text-xs font-medium text-[#9BA1AE]">
              <th className="py-3.5 pl-6 pr-3">Rank</th>
              <th className="py-3.5 px-3">Investigator</th>
              <th className="py-3.5 px-3">Rank Title</th>
              <th className="py-3.5 px-3 text-right">Closed</th>
              <th className="py-3.5 px-3 text-right">Accuracy</th>
              <th className="py-3.5 px-3 text-right">Best Time</th>
              <th className="py-3.5 pl-3 pr-6 text-right">
                {tab === 'weekly' ? 'Weekly Pts' : 'Total Pts'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(237,234,226,0.07)] text-sm">
            {sorted.map((entry, idx) => {
              const isExpanded = expandedId === entry.id;
              const score = tab === 'weekly' ? entry.weeklyPoints : entry.totalPoints;
              return (
                <Fragment key={entry.id}>
                  <tr
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                    className={`cursor-pointer transition-colors duration-150 ${
                      entry.isCurrentUser
                        ? 'bg-[#C9A25B]/[0.07] hover:bg-[#C9A25B]/[0.11]'
                        : 'hover:bg-[#171B22]'
                    }`}
                  >
                    <td className="py-4 pl-6 pr-3 font-mono-tabular text-xs text-[#9BA1AE]">
                      #{idx + 1}
                    </td>
                    <td className="py-4 px-3">
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-[#EDEAE2]">
                          {entry.name}
                          {entry.isCurrentUser && (
                            <span className="ml-2 text-xs font-normal text-[#C9A25B]">
                              You
                            </span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-3 text-[#9BA1AE]">{entry.rankTitle}</td>
                    <td className="py-4 px-3 text-right font-mono-tabular text-[#EDEAE2]">
                      {entry.casesSolved}
                    </td>
                    <td className="py-4 px-3 text-right font-mono-tabular text-[#9BA1AE]">
                      {entry.accuracy}%
                    </td>
                    <td className="py-4 px-3 text-right font-mono-tabular text-[#9BA1AE]">
                      {entry.bestTimeSeconds > 0 ? formatDuration(entry.bestTimeSeconds) : '—'}
                    </td>
                    <td className="py-4 pl-3 pr-6 text-right">
                      <div className="inline-flex items-center gap-2 font-mono-tabular font-medium text-[#DEC080]">
                        {score.toLocaleString()}
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5 text-[#9BA1AE]" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 text-[#6C7380]" />
                        )}
                      </div>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="bg-[#0E1116]">
                      <td colSpan={7} className="px-6 py-5">
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <div className="text-xs text-[#9BA1AE]">
                              Callsign: <span className="text-[#EDEAE2]">{entry.callsign}</span>
                              <span className="mx-2 text-[#6C7380]">·</span>
                              Recent Case:{' '}
                              <span className="text-[#EDEAE2]">{entry.recentCase}</span>
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-3">
                              {entry.badges.length > 0 ? (
                                entry.badges.map((bId) => {
                                  const badge = BADGE_MAP[bId];
                                  return badge ? (
                                    <div key={bId} className="flex items-center gap-2">
                                      <BadgeEmblem badge={badge} unlocked size="sm" />
                                      <span className="text-xs text-[#B6BCC8]">
                                        {badge.name}
                                      </span>
                                    </div>
                                  ) : null;
                                })
                              ) : (
                                <span className="text-xs text-[#6C7380]">
                                  No badges unlocked yet. Close a mystery to earn your first seal.
                                </span>
                              )}
                            </div>
                          </div>
                          {entry.isCurrentUser && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenProfile();
                              }}
                              className="h-9 rounded-sm border border-[rgba(237,234,226,0.16)] px-4 text-xs font-medium text-[#EDEAE2] whitespace-nowrap shrink-0 cursor-pointer hover:border-[#C9A25B]"
                            >
                              Edit Profile
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
