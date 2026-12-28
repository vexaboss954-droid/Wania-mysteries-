import { useMemo, useState } from 'react';
import { ArrowRight, FileSearch } from 'lucide-react';
import { MYSTERY_CASES, WEEKLY_DROP_CASE } from '../data/cases';
import { CaseDifficulty, CaseProgress } from '../types';
import { CaseCard } from './CaseCard';

interface ArchiveViewProps {
  progressByCase: Record<string, CaseProgress>;
  totalPoints: number;
  solvedCount: number;
  currentRankPosition: number;
  unlockedBadgeCount: number;
  countdown: { days: string; hours: string; minutes: string; seconds: string };
  onOpenCase: (caseId: string) => void;
  onGoWeekly: () => void;
}

type StatusFilter = 'all' | 'weekly' | 'unsolved' | 'solved';

export function ArchiveView({
  progressByCase,
  totalPoints,
  solvedCount,
  currentRankPosition,
  unlockedBadgeCount,
  countdown,
  onOpenCase,
  onGoWeekly,
}: ArchiveViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | CaseDifficulty>('All');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const weeklyProgress = progressByCase[WEEKLY_DROP_CASE.id];

  const filteredCases = useMemo(() => {
    return MYSTERY_CASES.filter((item) => {
      const isSolved = Boolean(progressByCase[item.id]?.solved);
      if (statusFilter === 'weekly' && !item.isWeeklyDrop) return false;
      if (statusFilter === 'unsolved' && isSolved) return false;
      if (statusFilter === 'solved' && !isSolved) return false;
      if (difficultyFilter !== 'All' && item.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [statusFilter, difficultyFilter, progressByCase]);

  const weeklyReward = WEEKLY_DROP_CASE.basePoints + (WEEKLY_DROP_CASE.weeklyBonusPoints ?? 0);

  return (
    <div className="animate-noir-in">
      {/* Featured Weekly Case Drop Hero */}
      <section className="relative overflow-hidden border-b border-[rgba(237,234,226,0.09)]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left editorial dossier copy */}
          <div className="flex flex-col justify-center px-6 py-14 lg:col-span-6 lg:px-10 lg:py-20">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#C9A25B]">
              <span>Weekly Drop</span>
              <span aria-hidden="true" className="text-[#6C7380]">·</span>
              <span className="font-mono-tabular">Case No. {WEEKLY_DROP_CASE.caseNumber}</span>
              <span aria-hidden="true" className="text-[#6C7380]">·</span>
              <span className="text-[#9BA1AE]">{WEEKLY_DROP_CASE.difficulty} Tier</span>
            </div>

            <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.06] tracking-tight text-[#EDEAE2] headline-balance">
              {WEEKLY_DROP_CASE.title}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B6BCC8]">
              {WEEKLY_DROP_CASE.subtitle} Examine forensic exhibits, cross-check suspect
              alibis, and submit your final deduction report to unlock the{' '}
              <span className="text-[#EDEAE2]">Velvet Key</span> badge and{' '}
              <span className="font-mono-tabular text-[#DEC080]">
                {weeklyReward.toLocaleString()}
              </span>{' '}
              ranking points.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenCase(WEEKLY_DROP_CASE.id)}
                className="inline-flex h-11 items-center gap-2.5 rounded-sm bg-[#C9A25B] px-6 text-sm font-semibold text-[#0B0D10] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[#DEC080] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A25B]"
              >
                {weeklyProgress?.solved
                  ? 'Review Solved Dossier'
                  : weeklyProgress
                    ? 'Resume Investigation'
                    : 'Open Case'}
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onGoWeekly}
                className="inline-flex h-11 items-center rounded-sm border border-[rgba(237,234,226,0.16)] px-5 text-sm font-medium text-[#EDEAE2] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:border-[#C9A25B]/60 hover:text-[#DEC080] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A25B]"
              >
                Weekly Drop Schedule
              </button>
            </div>
          </div>

          {/* Right full-bleed atmospheric photograph */}
          <div className="relative min-h-[280px] sm:min-h-[360px] lg:col-span-6 lg:min-h-full bg-[#111419]">
            {!heroImgFailed ? (
              <img
                src={WEEKLY_DROP_CASE.imageUrl}
                alt={WEEKLY_DROP_CASE.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div className="flex h-full min-h-[300px] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#171B22] to-[#0B0D10]">
                <FileSearch className="h-10 w-10 text-[#C9A25B]/50" />
                <span className="font-mono-tabular text-xs text-[#9BA1AE]">
                  Case No. {WEEKLY_DROP_CASE.caseNumber}
                </span>
              </div>
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0B0D10] via-[#0B0D10]/25 to-transparent hidden lg:block"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-transparent to-transparent"
            />
            <figcaption className="absolute bottom-5 right-6 text-right font-mono-tabular text-xs text-[#EDEAE2]/80">
              {WEEKLY_DROP_CASE.location}
            </figcaption>
          </div>
        </div>
      </section>

      {/* Full-width 4-column unboxed metrics strip */}
      <section
        aria-label="Investigation summary"
        className="border-b border-[rgba(237,234,226,0.09)] bg-[#0E1116]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[rgba(237,234,226,0.08)]">
          <div className="px-6 py-5 lg:px-10">
            <div className="text-xs text-[#9BA1AE]">Next Weekly Drop</div>
            <div className="mt-1.5 font-mono-tabular text-lg font-medium text-[#EDEAE2]">
              {countdown.days}d : {countdown.hours}h : {countdown.minutes}m : {countdown.seconds}s
            </div>
          </div>
          <div className="px-6 py-5 lg:px-10">
            <div className="text-xs text-[#9BA1AE]">Cases Closed</div>
            <div className="mt-1.5 font-mono-tabular text-lg font-medium text-[#EDEAE2]">
              {solvedCount} <span className="text-[#6C7380]">/ {MYSTERY_CASES.length}</span>
            </div>
          </div>
          <div className="px-6 py-5 lg:px-10">
            <div className="text-xs text-[#9BA1AE]">Total Points</div>
            <div className="mt-1.5 font-mono-tabular text-lg font-medium text-[#DEC080]">
              {totalPoints.toLocaleString()}
            </div>
          </div>
          <div className="px-6 py-5 lg:px-10">
            <div className="text-xs text-[#9BA1AE]">Leaderboard & Badges</div>
            <div className="mt-1.5 font-mono-tabular text-lg font-medium text-[#EDEAE2]">
              Rank #{currentRankPosition} <span className="text-[#6C7380]">·</span>{' '}
              {unlockedBadgeCount} badges
            </div>
          </div>
        </div>
      </section>

      {/* Case Archive Section */}
      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10 lg:py-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-[rgba(237,234,226,0.08)] pb-6">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#EDEAE2]">
              Case Archive
            </h2>
            <p className="mt-1.5 text-sm text-[#9BA1AE]">
              Select any active dossier to inspect evidence and file a final deduction report.
            </p>
          </div>

          {/* Interactive filter controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Filter cases by status"
              className="flex items-center gap-1 rounded-sm border border-[rgba(237,234,226,0.1)] bg-[#111419] p-1"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'weekly', label: 'Weekly' },
                  { id: 'unsolved', label: 'Unsolved' },
                  { id: 'solved', label: 'Closed' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-xs px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                    statusFilter === tab.id
                      ? 'bg-[#1F2530] text-[#EDEAE2]'
                      : 'text-[#9BA1AE] hover:text-[#EDEAE2]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by difficulty"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'All' | CaseDifficulty)}
              className="h-9 rounded-sm border border-[rgba(237,234,226,0.1)] bg-[#111419] px-3 text-xs font-medium text-[#EDEAE2] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A25B]"
            >
              <option value="All">All Tiers</option>
              <option value="Standard">Standard</option>
              <option value="Hard">Hard</option>
              <option value="Master">Master</option>
            </select>
          </div>
        </div>

        {filteredCases.length === 0 ? (
          <div className="mt-12 border border-[rgba(237,234,226,0.08)] bg-[#111419] px-6 py-16 text-center">
            <p className="font-display text-2xl text-[#EDEAE2]">No matching case files</p>
            <p className="mt-2 text-sm text-[#9BA1AE]">
              Adjust your status or difficulty filter to view available mysteries.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setDifficultyFilter('All');
              }}
              className="mt-5 h-9 rounded-sm border border-[rgba(237,234,226,0.16)] px-4 text-xs font-medium text-[#EDEAE2] cursor-pointer hover:border-[#C9A25B]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredCases.map((mystery) => (
              <CaseCard
                key={mystery.id}
                mystery={mystery}
                progress={progressByCase[mystery.id]}
                onOpen={onOpenCase}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
