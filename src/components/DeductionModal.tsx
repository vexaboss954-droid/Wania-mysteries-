import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, FileCheck2, X } from 'lucide-react';
import { BADGE_MAP } from '../data/badges';
import { BadgeId, CaseProgress, MysteryCase } from '../types';
import { BadgeEmblem } from './BadgeEmblem';

export interface DeductionSubmissionPayload {
  culpritId: string;
  methodId: string;
  motiveId: string;
  evidenceIds: [string, string];
  summaryText: string;
}

export interface DeductionResult {
  correct: boolean;
  matchedCount: number;
  feedbackText: string;
  pointsEarned: number;
  breakdown?: {
    basePoints: number;
    weeklyBonus: number;
    firstTryBonus: number;
    hintPenalty: number;
    attemptPenalty: number;
  };
  newlyUnlockedBadges: BadgeId[];
}

interface DeductionModalProps {
  mystery: MysteryCase;
  progress: CaseProgress;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: DeductionSubmissionPayload) => DeductionResult;
  onViewProfile: () => void;
  onViewLeaderboard: () => void;
}

export function DeductionModal({
  mystery,
  progress,
  isOpen,
  onClose,
  onSubmit,
  onViewProfile,
  onViewLeaderboard,
}: DeductionModalProps) {
  const [culpritId, setCulpritId] = useState<string>('');
  const [methodId, setMethodId] = useState<string>('');
  const [motiveId, setMotiveId] = useState<string>('');
  const [selectedEvidence, setSelectedEvidence] = useState<string[]>([]);
  const [summaryText, setSummaryText] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');
  const [lastResult, setLastResult] = useState<DeductionResult | null>(null);

  useEffect(() => {
    if (isOpen) {
      setValidationError('');
      setLastResult(null);
      if (!progress.solved) {
        setCulpritId(progress.flaggedSuspectId ?? '');
        setSelectedEvidence(progress.pinnedEvidenceIds.slice(0, 2));
        setMethodId('');
        setMotiveId('');
      }
    }
  }, [isOpen, progress.flaggedSuspectId, progress.pinnedEvidenceIds, progress.solved]);

  if (!isOpen) return null;

  const toggleEvidence = (id: string) => {
    setSelectedEvidence((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!culpritId) {
      setValidationError('Select the primary culprit before filing your report.');
      return;
    }
    if (!methodId) {
      setValidationError('Select the method used in the incident.');
      return;
    }
    if (!motiveId) {
      setValidationError('Select the core motive driving the crime.');
      return;
    }
    if (selectedEvidence.length !== 2) {
      setValidationError('Select exactly two decisive exhibits to substantiate your deduction.');
      return;
    }

    setValidationError('');
    const result = onSubmit({
      culpritId,
      methodId,
      motiveId,
      evidenceIds: [selectedEvidence[0], selectedEvidence[1]],
      summaryText: summaryText.trim(),
    });
    setLastResult(result);
  };

  const solvedState = Boolean(progress.solved || lastResult?.correct);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deduction-modal-title"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden border border-[rgba(237,234,226,0.14)] bg-[#0F1217]">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[rgba(237,234,226,0.09)] px-6 py-5 sm:px-8">
          <div>
            <div className="font-mono-tabular text-xs text-[#C9A25B]">
              Final Deduction Report · Case No. {mystery.caseNumber}
            </div>
            <h2
              id="deduction-modal-title"
              className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#EDEAE2]"
            >
              {solvedState ? 'Case Closed — Rewards Unlocked' : mystery.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close deduction report"
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[rgba(237,234,226,0.12)] text-[#9BA1AE] cursor-pointer hover:text-[#EDEAE2] hover:bg-[#171B22]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto px-6 py-6 sm:px-8">
          {solvedState ? (
            <div className="animate-noir-in space-y-7">
              <div className="flex items-start gap-3 border border-[rgba(108,168,135,0.3)] bg-[#111915] p-5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#6CA887]" />
                <div>
                  <div className="text-sm font-medium text-[#EDEAE2]">
                    Official Deduction Verified
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#C6CCD6]">
                    {mystery.solution.truthReconstruction}
                  </p>
                </div>
              </div>

              {/* Points breakdown */}
              <div className="border border-[rgba(237,234,226,0.09)] bg-[#13171D] p-5">
                <div className="text-xs text-[#9BA1AE]">Reward Breakdown</div>
                <dl className="mt-3 divide-y divide-[rgba(237,234,226,0.07)] text-sm">
                  {lastResult?.breakdown ? (
                    <>
                      <div className="flex justify-between py-2">
                        <dt className="text-[#9BA1AE]">Base Case Reward</dt>
                        <dd className="font-mono-tabular text-[#EDEAE2]">
                          +{lastResult.breakdown.basePoints.toLocaleString()} pts
                        </dd>
                      </div>
                      {lastResult.breakdown.weeklyBonus > 0 && (
                        <div className="flex justify-between py-2">
                          <dt className="text-[#9BA1AE]">Weekly Drop Bonus</dt>
                          <dd className="font-mono-tabular text-[#DEC080]">
                            +{lastResult.breakdown.weeklyBonus.toLocaleString()} pts
                          </dd>
                        </div>
                      )}
                      {lastResult.breakdown.firstTryBonus > 0 && (
                        <div className="flex justify-between py-2">
                          <dt className="text-[#9BA1AE]">First-Attempt Bonus</dt>
                          <dd className="font-mono-tabular text-[#6CA887]">
                            +{lastResult.breakdown.firstTryBonus.toLocaleString()} pts
                          </dd>
                        </div>
                      )}
                      {lastResult.breakdown.hintPenalty > 0 && (
                        <div className="flex justify-between py-2">
                          <dt className="text-[#9BA1AE]">Hints Used</dt>
                          <dd className="font-mono-tabular text-[#C25A58]">
                            −{lastResult.breakdown.hintPenalty.toLocaleString()} pts
                          </dd>
                        </div>
                      )}
                      {lastResult.breakdown.attemptPenalty > 0 && (
                        <div className="flex justify-between py-2">
                          <dt className="text-[#9BA1AE]">Prior Submissions</dt>
                          <dd className="font-mono-tabular text-[#C25A58]">
                            −{lastResult.breakdown.attemptPenalty.toLocaleString()} pts
                          </dd>
                        </div>
                      )}
                    </>
                  ) : null}
                  <div className="flex justify-between pt-3 text-base font-medium">
                    <dt className="text-[#EDEAE2]">Total Credited</dt>
                    <dd className="font-mono-tabular text-[#DEC080]">
                      +{(lastResult?.pointsEarned ?? progress.pointsAwarded ?? 0).toLocaleString()} pts
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Newly unlocked badges */}
              {lastResult && lastResult.newlyUnlockedBadges.length > 0 && (
                <div>
                  <div className="text-xs text-[#C9A25B]">New Profile Badges Unlocked</div>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {lastResult.newlyUnlockedBadges.map((badgeId) => {
                      const badge = BADGE_MAP[badgeId];
                      if (!badge) return null;
                      return (
                        <div
                          key={badgeId}
                          className="flex items-center gap-4 border border-[rgba(201,162,91,0.3)] bg-[#14171D] p-4"
                        >
                          <BadgeEmblem badge={badge} unlocked size="md" />
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#EDEAE2]">
                              {badge.name}
                            </div>
                            <div className="mt-0.5 text-xs text-[#9BA1AE]">
                              {badge.tier} · {badge.criteria}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[rgba(237,234,226,0.08)] pt-5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewLeaderboard();
                  }}
                  className="h-10 rounded-sm border border-[rgba(237,234,226,0.16)] px-4 text-xs font-medium text-[#EDEAE2] cursor-pointer hover:border-[#C9A25B]"
                >
                  View Leaderboard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewProfile();
                  }}
                  className="h-10 rounded-sm bg-[#C9A25B] px-5 text-xs font-semibold text-[#0B0D10] cursor-pointer hover:bg-[#DEC080]"
                >
                  View Badges & Profile
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-7">
              <p className="text-sm leading-relaxed text-[#9BA1AE]">
                Verify all four findings below to unlock this case’s points and profile
                badges. Incorrect submissions deduct 75 points from your eventual payout.
              </p>

              {/* Mismatch feedback */}
              {lastResult && !lastResult.correct && (
                <div className="flex items-start gap-3 border border-[rgba(194,90,88,0.4)] bg-[#1A1213] p-4">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C25A58]" />
                  <div>
                    <div className="text-sm font-medium text-[#EDEAE2]">
                      Report Rejected · {lastResult.matchedCount} of 4 elements verified
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#C9B3B2]">
                      {lastResult.feedbackText}
                    </p>
                  </div>
                </div>
              )}

              {validationError && (
                <div className="flex items-center gap-2.5 border border-[rgba(194,90,88,0.35)] bg-[#1A1213] px-4 py-3 text-xs text-[#E5B8B7]">
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#C25A58]" />
                  {validationError}
                </div>
              )}

              {/* 1. Primary Culprit */}
              <fieldset>
                <legend className="text-sm font-medium text-[#EDEAE2]">
                  1. Primary Culprit
                </legend>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {mystery.suspects.map((suspect) => {
                    const selected = culpritId === suspect.id;
                    return (
                      <button
                        key={suspect.id}
                        type="button"
                        onClick={() => setCulpritId(suspect.id)}
                        className={`flex items-center gap-3 border p-3.5 text-left cursor-pointer transition-colors ${
                          selected
                            ? 'border-[#C9A25B] bg-[#C9A25B]/[0.09]'
                            : 'border-[rgba(237,234,226,0.1)] bg-[#13171D] hover:border-[rgba(237,234,226,0.24)]'
                        }`}
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#1A1F28] font-display text-sm font-semibold text-[#DEC080]">
                          {suspect.monogram}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-[#EDEAE2]">
                            {suspect.name}
                          </span>
                          <span className="block truncate text-xs text-[#9BA1AE]">
                            {suspect.role}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* 2. Method */}
              <fieldset>
                <legend className="text-sm font-medium text-[#EDEAE2]">
                  2. Method of Execution
                </legend>
                <div className="mt-3 space-y-2.5">
                  {mystery.methodOptions.map((option) => {
                    const selected = methodId === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setMethodId(option.id)}
                        className={`block w-full border p-3.5 text-left cursor-pointer transition-colors ${
                          selected
                            ? 'border-[#C9A25B] bg-[#C9A25B]/[0.09]'
                            : 'border-[rgba(237,234,226,0.1)] bg-[#13171D] hover:border-[rgba(237,234,226,0.24)]'
                        }`}
                      >
                        <div className="text-sm font-medium text-[#EDEAE2]">
                          {option.label}
                        </div>
                        <div className="mt-0.5 text-xs text-[#9BA1AE]">{option.detail}</div>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* 3. Motive */}
              <fieldset>
                <legend className="text-sm font-medium text-[#EDEAE2]">
                  3. Core Motive
                </legend>
                <div className="mt-3 space-y-2.5">
                  {mystery.motiveOptions.map((option) => {
                    const selected = motiveId === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setMotiveId(option.id)}
                        className={`block w-full border p-3.5 text-left cursor-pointer transition-colors ${
                          selected
                            ? 'border-[#C9A25B] bg-[#C9A25B]/[0.09]'
                            : 'border-[rgba(237,234,226,0.1)] bg-[#13171D] hover:border-[rgba(237,234,226,0.24)]'
                        }`}
                      >
                        <div className="text-sm font-medium text-[#EDEAE2]">
                          {option.label}
                        </div>
                        <div className="mt-0.5 text-xs text-[#9BA1AE]">{option.detail}</div>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* 4. Two Key Evidence Exhibits */}
              <fieldset>
                <legend className="flex items-center justify-between w-full text-sm font-medium text-[#EDEAE2]">
                  <span>4. Decisive Evidence (Select 2 Exhibits)</span>
                  <span className="font-mono-tabular text-xs font-normal text-[#C9A25B]">
                    {selectedEvidence.length} / 2 selected
                  </span>
                </legend>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {mystery.evidence.map((ev) => {
                    const selected = selectedEvidence.includes(ev.id);
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => toggleEvidence(ev.id)}
                        className={`flex flex-col border p-3.5 text-left cursor-pointer transition-colors ${
                          selected
                            ? 'border-[#C9A25B] bg-[#C9A25B]/[0.09]'
                            : 'border-[rgba(237,234,226,0.1)] bg-[#13171D] hover:border-[rgba(237,234,226,0.24)]'
                        }`}
                      >
                        <span className="font-mono-tabular text-xs text-[#C9A25B]">
                          {ev.exhibitCode} · {ev.category}
                        </span>
                        <span className="mt-1 text-sm font-medium text-[#EDEAE2]">
                          {ev.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* 5. Optional Written Summary */}
              <div>
                <label
                  htmlFor="deduction-summary"
                  className="block text-sm font-medium text-[#EDEAE2]"
                >
                  5. Written Investigator Summary (Optional)
                </label>
                <textarea
                  id="deduction-summary"
                  rows={3}
                  maxLength={500}
                  value={summaryText}
                  onChange={(e) => setSummaryText(e.target.value)}
                  placeholder="Record how the alibi contradiction and forensic exhibits connect..."
                  className="mt-2.5 w-full rounded-xs border border-[rgba(237,234,226,0.12)] bg-[#13171D] p-3.5 text-sm text-[#EDEAE2] placeholder:text-[#6C7380] focus:border-[#C9A25B] focus:outline-none"
                />
                <div className="mt-1 text-right font-mono-tabular text-xs text-[#6C7380]">
                  {summaryText.length} / 500
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(237,234,226,0.09)] pt-5">
                <div className="text-xs text-[#9BA1AE]">
                  Hints used: <span className="font-mono-tabular text-[#EDEAE2]">{progress.hintsRevealed}</span>
                  <span className="mx-2 text-[#6C7380]">·</span>
                  Prior attempts: <span className="font-mono-tabular text-[#EDEAE2]">{progress.attempts}</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-10 rounded-sm border border-[rgba(237,234,226,0.14)] px-4 text-xs font-medium text-[#EDEAE2] cursor-pointer hover:bg-[#171B22]"
                  >
                    Back to Case
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-2 rounded-sm bg-[#C9A25B] px-5 text-xs font-semibold text-[#0B0D10] cursor-pointer transition-colors hover:bg-[#DEC080]"
                  >
                    <FileCheck2 className="h-4 w-4" />
                    Submit Final Report
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
