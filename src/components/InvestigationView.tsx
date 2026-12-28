import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  FileCheck2,
  Flag,
  HelpCircle,
} from 'lucide-react';
import { CaseProgress, MysteryCase } from '../types';
import { formatDuration } from '../utils/storage';
import {
  DeductionModal,
  DeductionResult,
  DeductionSubmissionPayload,
} from './DeductionModal';

interface InvestigationViewProps {
  mystery: MysteryCase;
  progress: CaseProgress;
  onBack: () => void;
  onTickElapsed: (caseId: string, secondsDelta: number) => void;
  onTogglePinEvidence: (caseId: string, evidenceId: string) => void;
  onFlagSuspect: (caseId: string, suspectId: string) => void;
  onRevealHint: (caseId: string) => void;
  onUpdateNotes: (caseId: string, notes: string) => void;
  onSubmitDeduction: (
    caseId: string,
    payload: DeductionSubmissionPayload
  ) => DeductionResult;
  onViewProfile: () => void;
  onViewLeaderboard: () => void;
  autoOpenReport?: boolean;
  onAutoOpenHandled?: () => void;
}

type CaseTab = 'briefing' | 'suspects' | 'evidence' | 'notes';

export function InvestigationView({
  mystery,
  progress,
  onBack,
  onTickElapsed,
  onTogglePinEvidence,
  onFlagSuspect,
  onRevealHint,
  onUpdateNotes,
  onSubmitDeduction,
  onViewProfile,
  onViewLeaderboard,
  autoOpenReport,
  onAutoOpenHandled,
}: InvestigationViewProps) {
  const [activeTab, setActiveTab] = useState<CaseTab>('briefing');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string>(
    mystery.evidence[0]?.id ?? ''
  );
  const [reportOpen, setReportOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  // Advance case elapsed timer once per second while unsolved
  useEffect(() => {
    if (progress.solved) return;
    const timer = window.setInterval(() => {
      onTickElapsed(mystery.id, 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mystery.id, progress.solved, onTickElapsed]);

  useEffect(() => {
    if (autoOpenReport) {
      setReportOpen(true);
      onAutoOpenHandled?.();
    }
  }, [autoOpenReport, onAutoOpenHandled]);

  const activeEvidence =
    mystery.evidence.find((e) => e.id === selectedEvidenceId) ?? mystery.evidence[0];

  const potentialPoints = Math.max(
    150,
    mystery.basePoints +
      (mystery.weeklyBonusPoints ?? 0) -
      progress.hintsRevealed * 100 -
      progress.attempts * 75
  );

  return (
    <div className="animate-noir-in mx-auto max-w-7xl px-6 py-8 lg:px-10 lg:py-10">
      {/* Top dossier bar */}
      <div className="flex flex-col gap-5 border-b border-[rgba(237,234,226,0.09)] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA1AE] cursor-pointer hover:text-[#EDEAE2]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Cases
          </button>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#C9A25B]">
            <span className="font-mono-tabular">Case No. {mystery.caseNumber}</span>
            <span aria-hidden="true" className="text-[#6C7380]">·</span>
            <span className="text-[#9BA1AE]">{mystery.difficulty}</span>
            <span aria-hidden="true" className="text-[#6C7380]">·</span>
            <span className="text-[#9BA1AE]">{mystery.category}</span>
            {progress.solved && (
              <>
                <span aria-hidden="true" className="text-[#6C7380]">·</span>
                <span className="inline-flex items-center gap-1 text-[#6CA887] font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Closed
                </span>
              </>
            )}
          </div>

          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#EDEAE2]">
            {mystery.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-6 text-xs">
            <div>
              <div className="text-[#6C7380]">Elapsed</div>
              <div className="mt-0.5 font-mono-tabular text-sm text-[#EDEAE2]">
                {formatDuration(progress.elapsedSeconds)}
              </div>
            </div>
            <div>
              <div className="text-[#6C7380]">Current Payout</div>
              <div className="mt-0.5 font-mono-tabular text-sm text-[#DEC080]">
                {progress.solved
                  ? `${progress.pointsAwarded?.toLocaleString() ?? 0} pts`
                  : `${potentialPoints.toLocaleString()} pts`}
              </div>
            </div>
            <div>
              <div className="text-[#6C7380]">Pinned</div>
              <div className="mt-0.5 font-mono-tabular text-sm text-[#EDEAE2]">
                {progress.pinnedEvidenceIds.length} exhibits
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-sm bg-[#C9A25B] px-5 text-xs font-semibold text-[#0B0D10] whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-[#DEC080]"
          >
            <FileCheck2 className="h-4 w-4" />
            {progress.solved ? 'View Closing Report' : 'Submit Deduction'}
          </button>
        </div>
      </div>

      {/* Sub-navigation workspace tabs */}
      <div
        role="tablist"
        aria-label="Investigation sections"
        className="mt-6 flex items-center gap-6 overflow-x-auto border-b border-[rgba(237,234,226,0.08)]"
      >
        {(
          [
            { id: 'briefing', label: 'Briefing & Timeline' },
            { id: 'suspects', label: `Suspects (${mystery.suspects.length})` },
            { id: 'evidence', label: `Evidence (${mystery.evidence.length})` },
            { id: 'notes', label: 'Notes & Clue Matrix' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-3.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active ? 'text-[#EDEAE2]' : 'text-[#9BA1AE] hover:text-[#EDEAE2]'
              }`}
            >
              {tab.label}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9A25B] transition-opacity ${
                  active ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Active Workspace Tab */}
      <div className="mt-8">
        {activeTab === 'briefing' && (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Editorial reading column */}
            <div className="lg:col-span-7 space-y-8">
              <div className="relative aspect-[16/9] w-full overflow-hidden border border-[rgba(237,234,226,0.09)] bg-[#111419]">
                {!imgFailed ? (
                  <img
                    src={mystery.imageUrl}
                    alt={mystery.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-[#9BA1AE]">
                    Scene Plate · Case No. {mystery.caseNumber}
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B0D10]/70 via-transparent to-transparent"
                />
                <span className="absolute bottom-3 left-4 font-mono-tabular text-xs text-[#EDEAE2]/85">
                  {mystery.location} · {mystery.dateOccurred}
                </span>
              </div>

              <div className="max-w-prose space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#EDEAE2]">
                  Incident Summary
                </h2>
                {mystery.briefing.map((para, i) => (
                  <p
                    key={i}
                    className={`text-[15px] leading-[1.78] text-[#C8CDD6] ${
                      i === 0
                        ? 'first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-display first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#DEC080]'
                        : ''
                    }`}
                  >
                    {para}
                  </p>
                ))}
              </div>

              <div className="border-t border-[rgba(237,234,226,0.08)] pt-6">
                <div className="text-xs text-[#9BA1AE]">Subject / Target</div>
                <div className="mt-1 font-display text-xl text-[#EDEAE2]">
                  {mystery.victimOrTarget.name}
                </div>
                <p className="mt-1 text-sm text-[#9BA1AE]">
                  {mystery.victimOrTarget.description}
                </p>
              </div>
            </div>

            {/* Right margin rail: Timeline + Hints */}
            <aside className="lg:col-span-5 space-y-8">
              <div className="border border-[rgba(237,234,226,0.09)] bg-[#111419] p-6">
                <h2 className="font-display text-2xl font-semibold text-[#EDEAE2]">
                  Official Timeline
                </h2>
                <ol className="mt-5 divide-y divide-[rgba(237,234,226,0.07)]">
                  {mystery.timeline.map((entry, idx) => (
                    <li key={idx} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono-tabular font-medium text-[#DEC080]">
                          {entry.time}
                        </span>
                        <span className="text-[#6C7380]">{entry.source}</span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[#C8CDD6]">
                        {entry.event}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="border border-[rgba(237,234,226,0.09)] bg-[#111419] p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold text-[#EDEAE2]">
                    Investigator Hints
                  </h2>
                  <span className="font-mono-tabular text-xs text-[#9BA1AE]">
                    {progress.hintsRevealed} / {mystery.hints.length} revealed
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#9BA1AE]">
                  Each revealed hint deducts 100 points from your closing reward.
                </p>

                <div className="mt-4 space-y-3">
                  {mystery.hints.slice(0, progress.hintsRevealed).map((hint, idx) => (
                    <div
                      key={idx}
                      className="border border-[rgba(201,162,91,0.25)] bg-[#15181F] p-3.5 text-sm leading-relaxed text-[#D8DCE4]"
                    >
                      <span className="font-mono-tabular text-xs text-[#C9A25B]">
                        Hint {idx + 1}:{' '}
                      </span>
                      {hint}
                    </div>
                  ))}
                </div>

                {!progress.solved && progress.hintsRevealed < mystery.hints.length && (
                  <button
                    type="button"
                    onClick={() => onRevealHint(mystery.id)}
                    className="mt-4 inline-flex h-9 items-center gap-2 rounded-sm border border-[rgba(237,234,226,0.16)] px-3.5 text-xs font-medium text-[#EDEAE2] cursor-pointer hover:border-[#C9A25B]"
                  >
                    <HelpCircle className="h-3.5 w-3.5 text-[#C9A25B]" />
                    Reveal Hint {progress.hintsRevealed + 1} (−100 pts)
                  </button>
                )}
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'suspects' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {mystery.suspects.map((suspect) => {
              const isFlagged = progress.flaggedSuspectId === suspect.id;
              return (
                <article
                  key={suspect.id}
                  className={`flex flex-col justify-between border p-6 transition-colors ${
                    isFlagged
                      ? 'border-[#C9A25B]/60 bg-[#15181F]'
                      : 'border-[rgba(237,234,226,0.09)] bg-[#111419]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-[rgba(201,162,91,0.3)] bg-[#191D24] font-display text-lg font-semibold text-[#DEC080]">
                          {suspect.monogram}
                        </div>
                        <div>
                          <h3 className="font-display text-2xl font-semibold text-[#EDEAE2]">
                            {suspect.name}
                          </h3>
                          <div className="text-xs text-[#9BA1AE]">
                            {suspect.role} · Age {suspect.age}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onFlagSuspect(mystery.id, suspect.id)}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          isFlagged
                            ? 'border-[#C9A25B] bg-[#C9A25B]/15 text-[#DEC080]'
                            : 'border-[rgba(237,234,226,0.12)] text-[#9BA1AE] hover:text-[#EDEAE2]'
                        }`}
                      >
                        <Flag className="h-3 w-3" />
                        {isFlagged ? 'Flagged' : 'Flag Suspect'}
                      </button>
                    </div>

                    <dl className="mt-5 space-y-3 border-t border-[rgba(237,234,226,0.08)] pt-4 text-sm">
                      <div>
                        <dt className="text-xs text-[#6C7380]">Relationship</dt>
                        <dd className="mt-0.5 text-[#C8CDD6]">{suspect.relationship}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#6C7380]">Stated Alibi</dt>
                        <dd className="mt-0.5 text-[#C8CDD6]">{suspect.alibi}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#6C7380]">Potential Motive</dt>
                        <dd className="mt-0.5 text-[#C8CDD6]">{suspect.motive}</dd>
                      </div>
                    </dl>

                    <blockquote className="mt-5 border-t border-[rgba(237,234,226,0.07)] pt-4 font-display text-lg italic leading-snug text-[#EDEAE2]/90">
                      {suspect.statementQuote}
                    </blockquote>
                  </div>

                  <div className="mt-5 text-xs text-[#6C7380]">
                    Linked exhibits:{' '}
                    <span className="font-mono-tabular text-[#9BA1AE]">
                      {suspect.linkedEvidenceIds
                        .map(
                          (eid) =>
                            mystery.evidence.find((e) => e.id === eid)?.exhibitCode ?? eid
                        )
                        .join(', ')}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {activeTab === 'evidence' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Exhibit selector rail */}
            <div className="space-y-2.5 lg:col-span-5">
              {mystery.evidence.map((item) => {
                const selected = activeEvidence?.id === item.id;
                const pinned = progress.pinnedEvidenceIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedEvidenceId(item.id)}
                    className={`flex w-full items-start justify-between gap-3 border p-4 text-left cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#C9A25B]/70 bg-[#161A22]'
                        : 'border-[rgba(237,234,226,0.08)] bg-[#111419] hover:border-[rgba(237,234,226,0.2)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono-tabular text-[#C9A25B]">
                          {item.exhibitCode}
                        </span>
                        <span aria-hidden="true" className="text-[#6C7380]">·</span>
                        <span className="text-[#9BA1AE]">{item.category}</span>
                      </div>
                      <div className="mt-1 truncate text-sm font-medium text-[#EDEAE2]">
                        {item.title}
                      </div>
                      <div className="mt-0.5 text-xs text-[#6C7380]">
                        {item.locationFound}
                      </div>
                    </div>
                    {pinned && (
                      <Bookmark className="h-4 w-4 shrink-0 fill-[#C9A25B] text-[#C9A25B]" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Exhibit Inspection Panel */}
            {activeEvidence && (
              <div className="border border-[rgba(237,234,226,0.09)] bg-[#111419] p-6 sm:p-8 lg:col-span-7">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[rgba(237,234,226,0.08)] pb-5">
                  <div>
                    <div className="font-mono-tabular text-xs text-[#C9A25B]">
                      {activeEvidence.exhibitCode} · {activeEvidence.category}
                      {activeEvidence.timestamp ? ` · ${activeEvidence.timestamp}` : ''}
                    </div>
                    <h2 className="mt-1.5 font-display text-3xl font-semibold text-[#EDEAE2]">
                      {activeEvidence.title}
                    </h2>
                    <div className="mt-1 text-xs text-[#9BA1AE]">
                      Recovered from: {activeEvidence.locationFound}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTogglePinEvidence(mystery.id, activeEvidence.id)}
                    className={`inline-flex h-9 items-center gap-2 rounded-sm border px-3.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      progress.pinnedEvidenceIds.includes(activeEvidence.id)
                        ? 'border-[#C9A25B] bg-[#C9A25B]/15 text-[#DEC080]'
                        : 'border-[rgba(237,234,226,0.16)] text-[#EDEAE2] hover:border-[#C9A25B]'
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${
                        progress.pinnedEvidenceIds.includes(activeEvidence.id)
                          ? 'fill-[#C9A25B]'
                          : ''
                      }`}
                    />
                    {progress.pinnedEvidenceIds.includes(activeEvidence.id)
                      ? 'Pinned for Report'
                      : 'Pin to Report'}
                  </button>
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <div className="text-xs text-[#6C7380]">Initial Observation</div>
                    <p className="mt-1.5 text-base leading-relaxed text-[#EDEAE2]">
                      {activeEvidence.summary}
                    </p>
                  </div>

                  <div className="border-t border-[rgba(237,234,226,0.08)] pt-5">
                    <div className="text-xs text-[#6C7380]">Forensic Analysis</div>
                    <p className="mt-1.5 text-[15px] leading-[1.78] text-[#C8CDD6]">
                      {activeEvidence.detailedFindings}
                    </p>
                  </div>

                  {activeEvidence.implicatesSuspectIds.length > 0 && (
                    <div className="border-t border-[rgba(237,234,226,0.08)] pt-5">
                      <div className="text-xs text-[#6C7380]">Persons of Interest Mentioned</div>
                      <div className="mt-2 flex flex-wrap gap-3 text-sm text-[#DEC080]">
                        {activeEvidence.implicatesSuspectIds.map((sid) => {
                          const s = mystery.suspects.find((item) => item.id === sid);
                          return s ? <span key={sid}>{s.name}</span> : null;
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Private auto-saved notes */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-[#EDEAE2]">
                  Investigator Notes
                </h2>
                <span className="text-xs text-[#6C7380]">Saved automatically</span>
              </div>
              <textarea
                rows={12}
                value={progress.notes}
                onChange={(e) => onUpdateNotes(mystery.id, e.target.value)}
                placeholder="Track alibi gaps, time discrepancies, and linked exhibits..."
                className="w-full rounded-xs border border-[rgba(237,234,226,0.1)] bg-[#111419] p-4 text-sm leading-relaxed text-[#EDEAE2] placeholder:text-[#6C7380] focus:border-[#C9A25B] focus:outline-none"
              />
            </div>

            {/* Evidence x Suspect Clue Matrix */}
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-semibold text-[#EDEAE2]">
                Clue Cross-Reference Matrix
              </h2>
              <p className="mt-1 text-xs text-[#9BA1AE]">
                A quick view of which exhibits connect directly to each person of interest.
              </p>

              <div className="mt-4 overflow-x-auto border border-[rgba(237,234,226,0.09)] bg-[#111419]">
                <table className="w-full min-w-[480px] text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[rgba(237,234,226,0.09)] text-[#9BA1AE]">
                      <th className="py-3 pl-4 pr-3 font-medium">Exhibit</th>
                      {mystery.suspects.map((s) => (
                        <th key={s.id} className="py-3 px-2 text-center font-medium">
                          {s.monogram}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(237,234,226,0.07)]">
                    {mystery.evidence.map((ev) => (
                      <tr key={ev.id}>
                        <td className="py-3 pl-4 pr-3">
                          <div className="font-mono-tabular text-[#C9A25B]">
                            {ev.exhibitCode}
                          </div>
                          <div className="text-[#EDEAE2]">{ev.title}</div>
                        </td>
                        {mystery.suspects.map((s) => {
                          const linked = ev.implicatesSuspectIds.includes(s.id);
                          return (
                            <td key={s.id} className="py-3 px-2 text-center">
                              {linked ? (
                                <span
                                  aria-label={`Linked to ${s.name}`}
                                  className="inline-block font-mono-tabular text-sm text-[#DEC080]"
                                >
                                  ●
                                </span>
                              ) : (
                                <span className="text-[#3C424E]">—</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#6C7380]">
                {mystery.suspects.map((s) => (
                  <span key={s.id}>
                    <span className="font-mono-tabular text-[#9BA1AE]">{s.monogram}</span>{' '}
                    = {s.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <DeductionModal
        mystery={mystery}
        progress={progress}
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        onSubmit={(payload) => onSubmitDeduction(mystery.id, payload)}
        onViewProfile={onViewProfile}
        onViewLeaderboard={onViewLeaderboard}
      />
    </div>
  );
}
