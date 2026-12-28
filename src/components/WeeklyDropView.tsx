import { useState } from 'react';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { BADGE_MAP } from '../data/badges';
import { WEEKLY_DROP_CASE } from '../data/cases';
import { CaseProgress } from '../types';
import { BadgeEmblem } from './BadgeEmblem';

interface WeeklyDropViewProps {
  progress?: CaseProgress;
  unlockedBadgeIds: string[];
  countdown: { days: string; hours: string; minutes: string; seconds: string };
  onOpenCase: (caseId: string) => void;
}

export function WeeklyDropView({
  progress,
  unlockedBadgeIds,
  countdown,
  onOpenCase,
}: WeeklyDropViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const rewardBadge = BADGE_MAP['velvet-key'];
  const sleuthBadge = BADGE_MAP['weekly-sleuth'];
  const totalReward = WEEKLY_DROP_CASE.basePoints + (WEEKLY_DROP_CASE.weeklyBonusPoints ?? 0);

  return (
    <div className="animate-noir-in mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      <div className="flex flex-col gap-4 border-b border-[rgba(237,234,226,0.09)] pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs text-[#C9A25B]">Weekly Case Drop · Rotation 47</div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#EDEAE2]">
            {WEEKLY_DROP_CASE.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9BA1AE]">
            Every week, Wania Mysteries unlocks a high-stakes dossier with bonus ranking
            points and a limited edition engraved badge awarded upon filing a verified
            final deduction report.
          </p>
        </div>

        <div className="shrink-0">
          <div className="text-xs text-[#9BA1AE] md:text-right">Rotation Closes In</div>
          <div className="mt-1 font-mono-tabular text-2xl font-medium text-[#EDEAE2]">
            {countdown.days}:{countdown.hours}:{countdown.minutes}:{countdown.seconds}
          </div>
          <div className="mt-0.5 text-xs text-[#6C7380] md:text-right">
            Days · Hours · Minutes · Seconds
          </div>
        </div>
      </div>

      {/* Main Spotlight Split */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
        <div className="relative overflow-hidden border border-[rgba(237,234,226,0.09)] bg-[#111419] lg:col-span-7 min-h-[300px]">
          {!imgFailed ? (
            <img
              src={WEEKLY_DROP_CASE.imageUrl}
              alt={WEEKLY_DROP_CASE.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#171B22] text-sm text-[#9BA1AE]">
              Case No. {WEEKLY_DROP_CASE.caseNumber}
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B0D10]/90 via-transparent to-transparent"
          />
          <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono-tabular text-xs text-[#C9A25B]">
                Case No. {WEEKLY_DROP_CASE.caseNumber} · {WEEKLY_DROP_CASE.difficulty}
              </div>
              <div className="mt-1 text-sm text-[#EDEAE2]">
                {WEEKLY_DROP_CASE.location} · {WEEKLY_DROP_CASE.dateOccurred}
              </div>
            </div>
            {progress?.solved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6CA887]">
                <CheckCircle2 className="h-4 w-4" />
                Completed ({progress.pointsAwarded?.toLocaleString()} pts)
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between border border-[rgba(237,234,226,0.09)] bg-[#111419] p-8 lg:col-span-5">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#EDEAE2]">
              Drop Rewards
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#9BA1AE]">
              Crack all four elements of the final deduction report—culprit, method,
              motive, and two decisive exhibits—to unlock these rewards.
            </p>

            <dl className="mt-6 divide-y divide-[rgba(237,234,226,0.08)] border-y border-[rgba(237,234,226,0.08)]">
              <div className="flex items-center justify-between py-3.5 text-sm">
                <dt className="text-[#9BA1AE]">Base Case Reward</dt>
                <dd className="font-mono-tabular text-[#EDEAE2]">
                  {WEEKLY_DROP_CASE.basePoints.toLocaleString()} pts
                </dd>
              </div>
              <div className="flex items-center justify-between py-3.5 text-sm">
                <dt className="text-[#9BA1AE]">Weekly Drop Bonus</dt>
                <dd className="font-mono-tabular text-[#DEC080]">
                  +{WEEKLY_DROP_CASE.weeklyBonusPoints?.toLocaleString()} pts
                </dd>
              </div>
              <div className="flex items-center justify-between py-3.5 text-sm">
                <dt className="text-[#9BA1AE]">First-Attempt Bonus</dt>
                <dd className="font-mono-tabular text-[#6CA887]">+200 pts</dd>
              </div>
              <div className="flex items-center justify-between py-3.5 text-sm font-medium">
                <dt className="text-[#EDEAE2]">Maximum Possible</dt>
                <dd className="font-mono-tabular text-[#DEC080]">
                  {(totalReward + 200).toLocaleString()} pts
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-4">
              {[rewardBadge, sleuthBadge].map((badge) => {
                const earned = unlockedBadgeIds.includes(badge.id);
                return (
                  <div key={badge.id} className="flex items-center gap-4">
                    <BadgeEmblem badge={badge} unlocked={earned} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm font-medium text-[#EDEAE2]">
                        <span>{badge.name}</span>
                        {earned && (
                          <span className="text-xs text-[#6CA887]">Earned</span>
                        )}
                      </div>
                      <div className="text-xs text-[#9BA1AE]">{badge.criteria}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenCase(WEEKLY_DROP_CASE.id)}
            className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-sm bg-[#C9A25B] px-5 text-sm font-semibold text-[#0B0D10] cursor-pointer transition-colors hover:bg-[#DEC080]"
          >
            {progress?.solved ? 'Inspect Solved Case' : 'Open Weekly Case'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Upcoming Weekly Drop Teaser */}
      <div className="mt-14 border-t border-[rgba(237,234,226,0.09)] pt-10">
        <h2 className="font-display text-2xl font-semibold text-[#EDEAE2]">
          Upcoming Rotations
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {[
            {
              number: '048',
              title: 'The Amber Telegraph',
              location: 'Lisbon Harbor Exchange',
              tier: 'Master · 1,350 pts',
              note: 'A coded shipping cable arrives twelve minutes after the sender’s office burns clean.',
            },
            {
              number: '049',
              title: 'Nocturne in Cedar',
              location: 'Kyoto Private Conservatory',
              tier: 'Hard · 950 pts',
              note: 'An antique koto disappears during a lantern recital watched by eleven guests.',
            },
          ].map((item) => (
            <div
              key={item.number}
              className="flex flex-col justify-between border border-[rgba(237,234,226,0.08)] bg-[#111419]/60 p-6"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#6C7380]">
                  <span className="font-mono-tabular">Case No. {item.number}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5" />
                    Sealed
                  </span>
                </div>
                <h3 className="mt-3 font-display text-2xl text-[#EDEAE2]/80">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[#9BA1AE]">{item.note}</p>
              </div>
              <div className="mt-5 flex items-center gap-2 text-xs text-[#6C7380]">
                <span>{item.location}</span>
                <span aria-hidden="true">·</span>
                <span>{item.tier}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
