import { useState } from 'react';
import { Check, Pencil, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { BADGE_DEFINITIONS, getRankForPoints } from '../data/badges';
import { MYSTERY_CASES } from '../data/cases';
import { PersistedState, PlayerProfile } from '../types';
import { formatDuration } from '../utils/storage';
import { BadgeEmblem } from './BadgeEmblem';

interface ProfileViewProps {
  state: PersistedState;
  totalPoints: number;
  solvedCount: number;
  accuracyPercent: number;
  currentRankPosition: number;
  onUpdateProfile: (patch: Partial<PlayerProfile>) => void;
  onOpenCase: (caseId: string) => void;
  onResetAll: () => void;
}

const SEAL_COLORS: Record<PlayerProfile['sealColor'], string> = {
  brass: 'border-[#C9A25B]/60 text-[#DEC080] bg-[#1D1912]',
  slate: 'border-[#8A94A6]/60 text-[#D1D7E2] bg-[#161920]',
  crimson: 'border-[#C25A58]/60 text-[#E5A3A2] bg-[#1E1415]',
  emerald: 'border-[#6CA887]/60 text-[#A7D6BC] bg-[#131C17]',
};

export function ProfileView({
  state,
  totalPoints,
  solvedCount,
  accuracyPercent,
  currentRankPosition,
  onUpdateProfile,
  onOpenCase,
  onResetAll,
}: ProfileViewProps) {
  const { profile, unlockedBadgeIds, badgeUnlockedAt, reports } = state;
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftCallsign, setDraftCallsign] = useState(profile.callsign);
  const [confirmReset, setConfirmReset] = useState(false);

  const rank = getRankForPoints(totalPoints);
  const progressRatio = rank.nextPoints
    ? Math.min(100, ((totalPoints - rank.minPoints) / (rank.nextPoints - rank.minPoints)) * 100)
    : 100;

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim() || 'Wania Investigator';
    const cleanCallsign = draftCallsign.trim() || 'Case File 01';
    const initials = cleanName
      .split(/\s+/)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2) || 'WI';
    onUpdateProfile({
      name: cleanName.slice(0, 32),
      callsign: cleanCallsign.slice(0, 24),
      monogram: initials,
    });
    setEditing(false);
  };

  return (
    <div className="animate-noir-in mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      {/* Identity Header */}
      <section className="border border-[rgba(237,234,226,0.09)] bg-[#111419] p-7 sm:p-9">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-5">
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-sm border font-display text-2xl font-semibold ${SEAL_COLORS[profile.sealColor]}`}
            >
              {profile.monogram}
            </div>
            <div>
              {!editing ? (
                <>
                  <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#EDEAE2]">
                    {profile.name}
                  </h1>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#9BA1AE]">
                    <span className="text-[#C9A25B]">{rank.title}</span>
                    <span aria-hidden="true">·</span>
                    <span>{profile.callsign}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">Rank #{currentRankPosition}</span>
                  </div>
                </>
              ) : (
                <form onSubmit={saveEdit} className="space-y-3">
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <input
                      type="text"
                      maxLength={32}
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      placeholder="Detective name"
                      className="h-9 rounded-xs border border-[rgba(237,234,226,0.16)] bg-[#0E1116] px-3 text-sm text-[#EDEAE2] focus:border-[#C9A25B] focus:outline-none"
                    />
                    <input
                      type="text"
                      maxLength={24}
                      value={draftCallsign}
                      onChange={(e) => setDraftCallsign(e.target.value)}
                      placeholder="Callsign"
                      className="h-9 rounded-xs border border-[rgba(237,234,226,0.16)] bg-[#0E1116] px-3 text-sm text-[#EDEAE2] focus:border-[#C9A25B] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="inline-flex h-8 items-center gap-1.5 rounded-sm bg-[#C9A25B] px-3 text-xs font-semibold text-[#0B0D10] cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="h-8 rounded-sm border border-[rgba(237,234,226,0.14)] px-3 text-xs text-[#9BA1AE] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Seal tint selector */}
              <div className="mt-4 flex items-center gap-2.5">
                <span className="text-xs text-[#6C7380]">Seal Finish</span>
                {(['brass', 'slate', 'crimson', 'emerald'] as const).map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Select ${color} seal finish`}
                    onClick={() => onUpdateProfile({ sealColor: color })}
                    className={`h-5 w-5 rounded-xs border cursor-pointer transition-transform ${
                      profile.sealColor === color ? 'scale-110 ring-1 ring-[#EDEAE2]' : 'opacity-65 hover:opacity-100'
                    } ${
                      color === 'brass'
                        ? 'bg-[#C9A25B] border-[#DEC080]'
                        : color === 'slate'
                          ? 'bg-[#6F7B90] border-[#9AA5B8]'
                          : color === 'crimson'
                            ? 'bg-[#A64A48] border-[#C86E6C]'
                            : 'bg-[#548B6E] border-[#78AE91]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!editing && (
              <button
                type="button"
                onClick={() => {
                  setDraftName(profile.name);
                  setDraftCallsign(profile.callsign);
                  setEditing(true);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[rgba(237,234,226,0.14)] px-3.5 text-xs font-medium text-[#EDEAE2] cursor-pointer hover:border-[#C9A25B]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Profile
              </button>
            )}
            <button
              type="button"
              onClick={() => onUpdateProfile({ soundEnabled: !profile.soundEnabled })}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[rgba(237,234,226,0.14)] px-3.5 text-xs font-medium text-[#EDEAE2] cursor-pointer hover:border-[#C9A25B]"
            >
              {profile.soundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#C9A25B]" />
                  Audio On
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-[#6C7380]" />
                  Audio Off
                </>
              )}
            </button>
          </div>
        </div>

        {/* Rank progress bar */}
        <div className="mt-8 border-t border-[rgba(237,234,226,0.08)] pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#9BA1AE]">
              Rank Progress · <span className="text-[#EDEAE2]">{rank.title}</span>
            </span>
            <span className="font-mono-tabular text-[#DEC080]">
              {rank.nextPoints
                ? `${totalPoints.toLocaleString()} / ${rank.nextPoints.toLocaleString()} pts`
                : `${totalPoints.toLocaleString()} pts (Max Tier)`}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden bg-[#1D222B]">
            <div
              className="h-full bg-[#C9A25B] transition-all duration-300"
              style={{ width: `${progressRatio}%` }}
            />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div>
              <div className="text-xs text-[#6C7380]">Total Points</div>
              <div className="mt-1 font-mono-tabular text-xl font-medium text-[#DEC080]">
                {totalPoints.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6C7380]">Cases Closed</div>
              <div className="mt-1 font-mono-tabular text-xl font-medium text-[#EDEAE2]">
                {solvedCount} / {MYSTERY_CASES.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6C7380]">Report Accuracy</div>
              <div className="mt-1 font-mono-tabular text-xl font-medium text-[#EDEAE2]">
                {reports.length > 0 ? `${accuracyPercent}%` : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6C7380]">Badges Earned</div>
              <div className="mt-1 font-mono-tabular text-xl font-medium text-[#EDEAE2]">
                {unlockedBadgeIds.length} / {BADGE_DEFINITIONS.length}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Badges Gallery */}
      <section className="mt-12">
        <div className="flex items-end justify-between border-b border-[rgba(237,234,226,0.08)] pb-4">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#EDEAE2]">
              Profile Badges
            </h2>
            <p className="mt-1 text-sm text-[#9BA1AE]">
              Engraved honors unlocked by closing cases, solving weekly drops, and filing flawless deduction reports.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = unlockedBadgeIds.includes(badge.id);
            const dateUnlocked = badgeUnlockedAt[badge.id];
            return (
              <div
                key={badge.id}
                className={`flex flex-col border p-5 ${
                  unlocked
                    ? 'border-[rgba(201,162,91,0.35)] bg-[#14171E]'
                    : 'border-[rgba(237,234,226,0.07)] bg-[#0F1217]'
                }`}
              >
                <div className="flex items-start justify-between">
                  <BadgeEmblem badge={badge} unlocked={unlocked} size="md" />
                  <span
                    className={`text-xs font-medium ${
                      unlocked ? 'text-[#6CA887]' : 'text-[#6C7380]'
                    }`}
                  >
                    {unlocked ? 'Earned' : 'Locked'}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-[#EDEAE2]">
                  {badge.name}
                </h3>
                <div className="mt-0.5 text-xs text-[#C9A25B]">{badge.tier} Tier</div>
                <p className="mt-2 text-xs leading-relaxed text-[#9BA1AE] flex-1">
                  {badge.description}
                </p>
                <div className="mt-4 border-t border-[rgba(237,234,226,0.07)] pt-3 text-xs text-[#6C7380]">
                  {unlocked && dateUnlocked
                    ? `Unlocked ${new Date(dateUnlocked).toLocaleDateString()}`
                    : badge.criteria}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Submitted Deduction Reports Archive */}
      <section className="mt-14">
        <div className="border-b border-[rgba(237,234,226,0.08)] pb-4">
          <h2 className="font-display text-3xl font-semibold text-[#EDEAE2]">
            Submitted Deduction Reports
          </h2>
          <p className="mt-1 text-sm text-[#9BA1AE]">
            A chronological record of every official deduction filed from your desk.
          </p>
        </div>

        {reports.length === 0 ? (
          <div className="mt-6 border border-[rgba(237,234,226,0.08)] bg-[#111419] px-6 py-12 text-center">
            <p className="font-display text-2xl text-[#EDEAE2]">No reports filed yet</p>
            <p className="mt-1.5 text-sm text-[#9BA1AE]">
              Open any mystery in the Case Archive and submit your final deduction report to unlock points and badges.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {reports.map((report) => (
              <div
                key={report.id}
                className="border border-[rgba(237,234,226,0.09)] bg-[#111419] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-tabular text-[#C9A25B]">
                        Case No. {report.caseNumber}
                      </span>
                      <span aria-hidden="true" className="text-[#6C7380]">·</span>
                      <span
                        className={
                          report.correct ? 'text-[#6CA887] font-medium' : 'text-[#C25A58]'
                        }
                      >
                        {report.correct ? 'Verified' : `Rejected (${report.scoreMatched}/4)`}
                      </span>
                      <span aria-hidden="true" className="text-[#6C7380]">·</span>
                      <span className="font-mono-tabular text-[#9BA1AE]">
                        Attempt {report.attemptNumber}
                      </span>
                      <span aria-hidden="true" className="text-[#6C7380]">·</span>
                      <span className="font-mono-tabular text-[#6C7380]">
                        {formatDuration(report.elapsedSeconds)}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-2xl text-[#EDEAE2]">
                      {report.caseTitle}
                    </h3>
                  </div>

                  <div className="flex items-center gap-4">
                    {report.pointsEarned > 0 && (
                      <span className="font-mono-tabular text-sm font-medium text-[#DEC080]">
                        +{report.pointsEarned.toLocaleString()} pts
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenCase(report.caseId)}
                      className="h-8 rounded-sm border border-[rgba(237,234,226,0.14)] px-3 text-xs text-[#EDEAE2] cursor-pointer hover:border-[#C9A25B]"
                    >
                      Open Dossier
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[rgba(237,234,226,0.07)] pt-4 text-xs sm:grid-cols-3">
                  <div>
                    <span className="text-[#6C7380]">Accused: </span>
                    <span className="text-[#EDEAE2]">{report.culpritName}</span>
                  </div>
                  <div>
                    <span className="text-[#6C7380]">Exhibits: </span>
                    <span className="text-[#EDEAE2]">
                      {report.evidenceTitles.join(' · ')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#6C7380]">Filed: </span>
                    <span className="text-[#9BA1AE]">
                      {new Date(report.submittedAt).toLocaleString()}
                    </span>
                  </div>
                </div>
                {report.summaryText && (
                  <p className="mt-3 text-sm italic text-[#B6BCC8]">
                    “{report.summaryText}”
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Safe local progress reset */}
      <section className="mt-14 border-t border-[rgba(237,234,226,0.08)] pt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#6C7380]">
          Progress, notes, submitted deduction reports, and unlocked badges are stored locally in your browser.
        </p>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[rgba(237,234,226,0.14)] px-3.5 text-xs text-[#9BA1AE] cursor-pointer hover:border-[#C25A58] hover:text-[#E5A3A2]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Progress
          </button>
        ) : (
          <div className="flex items-center gap-2.5">
            <span className="text-xs text-[#E5A3A2]">Clear all saved progress?</span>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onResetAll();
              }}
              className="h-8 rounded-sm bg-[#B94A48] px-3 text-xs font-medium text-white cursor-pointer hover:bg-[#C95C5A]"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-8 rounded-sm border border-[rgba(237,234,226,0.14)] px-3 text-xs text-[#9BA1AE] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
