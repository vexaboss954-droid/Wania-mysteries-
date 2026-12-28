import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArchiveView } from './components/ArchiveView';
import {
  DeductionResult,
  DeductionSubmissionPayload,
} from './components/DeductionModal';
import { InvestigationView } from './components/InvestigationView';
import { LeaderboardView } from './components/LeaderboardView';
import { ProfileView } from './components/ProfileView';
import { TopNav } from './components/TopNav';
import { WeeklyDropView } from './components/WeeklyDropView';
import {
  evaluateNewlyUnlockedBadges,
  getRankForPoints,
} from './data/badges';
import { MYSTERY_CASES, WEEKLY_DROP_CASE } from './data/cases';
import { BENCHMARK_DETECTIVES } from './data/leaderboard';
import {
  AppView,
  LeaderboardEntry,
  PersistedState,
  PlayerProfile,
  SubmittedReport,
} from './types';
import {
  clearPersistedState,
  createEmptyProgress,
  formatCountdown,
  getNextWeeklyResetMs,
  loadPersistedState,
  playNoirChime,
  savePersistedState,
} from './utils/storage';

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [currentView, setCurrentView] = useState<AppView>('cases');
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [autoOpenReport, setAutoOpenReport] = useState(false);

  const [weeklyResetMs] = useState<number>(() => getNextWeeklyResetMs());
  const [countdown, setCountdown] = useState(() => formatCountdown(weeklyResetMs));

  // Persist every meaningful state change to localStorage
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  // Live weekly drop countdown timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(formatCountdown(weeklyResetMs));
    }, 1000);
    return () => window.clearInterval(id);
  }, [weeklyResetMs]);

  const activeCase = useMemo(
    () => MYSTERY_CASES.find((c) => c.id === activeCaseId) ?? null,
    [activeCaseId]
  );

  // Derived player stats
  const playerStats = useMemo(() => {
    const entries = Object.values(state.progressByCase);
    const solvedEntries = entries.filter((p) => p.solved);
    const totalPoints = solvedEntries.reduce(
      (sum, p) => sum + (p.pointsAwarded ?? 0),
      0
    );
    const weeklyPoints = solvedEntries
      .filter((p) => {
        const c = MYSTERY_CASES.find((item) => item.id === p.caseId);
        return Boolean(c?.isWeeklyDrop);
      })
      .reduce((sum, p) => sum + (p.pointsAwarded ?? 0), 0);

    const masterSolved = solvedEntries.filter((p) => {
      const c = MYSTERY_CASES.find((item) => item.id === p.caseId);
      return c?.difficulty === 'Master';
    }).length;

    const bestTimeSeconds = solvedEntries.length
      ? Math.min(...solvedEntries.map((p) => Math.max(1, p.elapsedSeconds)))
      : 0;

    const totalReports = state.reports.length;
    const avgAccuracy = totalReports
      ? Math.round(
          (state.reports.reduce((sum, r) => sum + r.scoreMatched / 4, 0) /
            totalReports) *
            100
        )
      : 0;

    const recentSolved = [...solvedEntries].sort((a, b) =>
      (b.solvedAt ?? '').localeCompare(a.solvedAt ?? '')
    )[0];
    const recentCaseTitle = recentSolved
      ? MYSTERY_CASES.find((c) => c.id === recentSolved.caseId)?.title ?? '—'
      : 'No cases closed yet';

    return {
      solvedCount: solvedEntries.length,
      masterSolved,
      totalPoints,
      weeklyPoints,
      bestTimeSeconds,
      accuracyPercent: avgAccuracy,
      recentCaseTitle,
    };
  }, [state.progressByCase, state.reports]);

  // Dynamic merged leaderboard
  const leaderboardEntries = useMemo<LeaderboardEntry[]>(() => {
    const rankInfo = getRankForPoints(playerStats.totalPoints);
    const playerEntry: LeaderboardEntry = {
      id: 'current-user',
      name: state.profile.name,
      callsign: state.profile.callsign,
      monogram: state.profile.monogram,
      rankTitle: rankInfo.title,
      casesSolved: playerStats.solvedCount,
      masterSolved: playerStats.masterSolved,
      accuracy: playerStats.accuracyPercent,
      bestTimeSeconds: playerStats.bestTimeSeconds,
      totalPoints: playerStats.totalPoints,
      weeklyPoints: playerStats.weeklyPoints,
      badges: state.unlockedBadgeIds,
      recentCase: playerStats.recentCaseTitle,
      isCurrentUser: true,
    };
    return [...BENCHMARK_DETECTIVES, playerEntry].sort(
      (a, b) => b.totalPoints - a.totalPoints
    );
  }, [playerStats, state.profile, state.unlockedBadgeIds]);

  const currentRankPosition = useMemo(() => {
    const idx = leaderboardEntries.findIndex((e) => e.isCurrentUser);
    return idx >= 0 ? idx + 1 : leaderboardEntries.length;
  }, [leaderboardEntries]);

  const openCase = useCallback((caseId: string) => {
    setState((prev) => {
      if (prev.progressByCase[caseId]) return prev;
      return {
        ...prev,
        progressByCase: {
          ...prev.progressByCase,
          [caseId]: createEmptyProgress(caseId),
        },
      };
    });
    setActiveCaseId(caseId);
    setCurrentView('investigate');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigate = useCallback((view: AppView) => {
    setCurrentView(view);
    if (view !== 'investigate') {
      setAutoOpenReport(false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePrimaryAction = useCallback(() => {
    if (currentView === 'investigate' && activeCase) {
      setAutoOpenReport(true);
      return;
    }
    openCase(WEEKLY_DROP_CASE.id);
  }, [currentView, activeCase, openCase]);

  const primaryActionLabel =
    currentView === 'investigate' && activeCase
      ? state.progressByCase[activeCase.id]?.solved
        ? 'Closing Report'
        : 'Submit Deduction'
      : state.progressByCase[WEEKLY_DROP_CASE.id]?.solved
        ? 'Review Weekly Case'
        : 'Open Weekly Case';

  const handleTickElapsed = useCallback((caseId: string, delta: number) => {
    setState((prev) => {
      const existing = prev.progressByCase[caseId];
      if (!existing || existing.solved) return prev;
      return {
        ...prev,
        progressByCase: {
          ...prev.progressByCase,
          [caseId]: {
            ...existing,
            elapsedSeconds: existing.elapsedSeconds + delta,
          },
        },
      };
    });
  }, []);

  const handleTogglePinEvidence = useCallback(
    (caseId: string, evidenceId: string) => {
      playNoirChime('pin', state.profile.soundEnabled);
      setState((prev) => {
        const existing = prev.progressByCase[caseId] ?? createEmptyProgress(caseId);
        const already = existing.pinnedEvidenceIds.includes(evidenceId);
        const nextPinned = already
          ? existing.pinnedEvidenceIds.filter((id) => id !== evidenceId)
          : [...existing.pinnedEvidenceIds, evidenceId];
        return {
          ...prev,
          progressByCase: {
            ...prev.progressByCase,
            [caseId]: { ...existing, pinnedEvidenceIds: nextPinned },
          },
        };
      });
    },
    [state.profile.soundEnabled]
  );

  const handleFlagSuspect = useCallback(
    (caseId: string, suspectId: string) => {
      playNoirChime('pin', state.profile.soundEnabled);
      setState((prev) => {
        const existing = prev.progressByCase[caseId] ?? createEmptyProgress(caseId);
        const nextFlag =
          existing.flaggedSuspectId === suspectId ? null : suspectId;
        return {
          ...prev,
          progressByCase: {
            ...prev.progressByCase,
            [caseId]: { ...existing, flaggedSuspectId: nextFlag },
          },
        };
      });
    },
    [state.profile.soundEnabled]
  );

  const handleRevealHint = useCallback(
    (caseId: string) => {
      const mystery = MYSTERY_CASES.find((c) => c.id === caseId);
      if (!mystery) return;
      playNoirChime('pin', state.profile.soundEnabled);
      setState((prev) => {
        const existing = prev.progressByCase[caseId] ?? createEmptyProgress(caseId);
        if (existing.hintsRevealed >= mystery.hints.length) return prev;
        return {
          ...prev,
          progressByCase: {
            ...prev.progressByCase,
            [caseId]: {
              ...existing,
              hintsRevealed: existing.hintsRevealed + 1,
            },
          },
        };
      });
    },
    [state.profile.soundEnabled]
  );

  const handleUpdateNotes = useCallback((caseId: string, notes: string) => {
    setState((prev) => {
      const existing = prev.progressByCase[caseId] ?? createEmptyProgress(caseId);
      return {
        ...prev,
        progressByCase: {
          ...prev.progressByCase,
          [caseId]: { ...existing, notes },
        },
      };
    });
  }, []);

  const handleSubmitDeduction = useCallback(
    (caseId: string, payload: DeductionSubmissionPayload): DeductionResult => {
      const mystery = MYSTERY_CASES.find((c) => c.id === caseId);
      if (!mystery) {
        return {
          correct: false,
          matchedCount: 0,
          feedbackText: 'Case dossier could not be located.',
          pointsEarned: 0,
          newlyUnlockedBadges: [],
        };
      }

      const existing =
        state.progressByCase[caseId] ?? createEmptyProgress(caseId);
      const culpritMatch = payload.culpritId === mystery.solution.culpritId;
      const methodMatch = payload.methodId === mystery.solution.methodId;
      const motiveMatch = payload.motiveId === mystery.solution.motiveId;

      const reqSet = new Set(mystery.solution.requiredEvidenceIds);
      const evidenceMatches = payload.evidenceIds.filter((id) =>
        reqSet.has(id)
      ).length;
      const evidenceMatch = evidenceMatches === 2;

      const matchedCount = [
        culpritMatch,
        methodMatch,
        motiveMatch,
        evidenceMatch,
      ].filter(Boolean).length;
      const correct = matchedCount === 4;
      const attemptNumber = existing.attempts + 1;

      const suspectName =
        mystery.suspects.find((s) => s.id === payload.culpritId)?.name ??
        'Unknown';
      const methodLabel =
        mystery.methodOptions.find((m) => m.id === payload.methodId)?.label ??
        '';
      const motiveLabel =
        mystery.motiveOptions.find((m) => m.id === payload.motiveId)?.label ??
        '';
      const evidenceTitles = payload.evidenceIds.map(
        (id) => mystery.evidence.find((e) => e.id === id)?.exhibitCode ?? id
      );

      let pointsEarned = 0;
      let breakdown: DeductionResult['breakdown'] | undefined;
      let feedbackText = '';

      if (correct) {
        const weeklyBonus = mystery.weeklyBonusPoints ?? 0;
        const firstTryBonus = existing.attempts === 0 ? 200 : 0;
        const hintPenalty = existing.hintsRevealed * 100;
        const attemptPenalty = existing.attempts * 75;
        pointsEarned = Math.max(
          150,
          mystery.basePoints +
            weeklyBonus +
            firstTryBonus -
            hintPenalty -
            attemptPenalty
        );
        breakdown = {
          basePoints: mystery.basePoints,
          weeklyBonus,
          firstTryBonus,
          hintPenalty,
          attemptPenalty,
        };
        playNoirChime('solve', state.profile.soundEnabled);
      } else {
        const cluesToCheck: string[] = [];
        if (!culpritMatch) cluesToCheck.push('primary culprit');
        if (!methodMatch) cluesToCheck.push('execution method');
        if (!motiveMatch) cluesToCheck.push('core motive');
        if (!evidenceMatch) cluesToCheck.push('paired decisive exhibits');
        feedbackText = `Re-examine the evidence regarding the ${cluesToCheck.join(
          ', '
        )}. Return to the suspect statements and timeline for contradictions.`;
        playNoirChime('miss', state.profile.soundEnabled);
      }

      const newReport: SubmittedReport = {
        id: `rep-${Date.now()}`,
        caseId,
        caseNumber: mystery.caseNumber,
        caseTitle: mystery.title,
        submittedAt: new Date().toISOString(),
        culpritId: payload.culpritId,
        culpritName: suspectName,
        methodLabel,
        motiveLabel,
        evidenceTitles,
        summaryText: payload.summaryText,
        scoreMatched: matchedCount,
        pointsEarned,
        correct,
        hintsUsed: existing.hintsRevealed,
        elapsedSeconds: existing.elapsedSeconds,
        attemptNumber,
      };

      const nextProgress = {
        ...existing,
        attempts: attemptNumber,
        solved: existing.solved || correct,
        solvedAt: correct ? new Date().toISOString() : existing.solvedAt,
        pointsAwarded: correct ? pointsEarned : existing.pointsAwarded,
        firstTry: correct ? existing.attempts === 0 : existing.firstTry,
        accuracyPercent: Math.round((matchedCount / 4) * 100),
      };

      const candidateState: PersistedState = {
        ...state,
        progressByCase: {
          ...state.progressByCase,
          [caseId]: nextProgress,
        },
        reports: [newReport, ...state.reports].slice(0, 40),
      };

      const newlyUnlockedBadges = correct
        ? evaluateNewlyUnlockedBadges(candidateState)
        : [];

      const nowIso = new Date().toISOString();
      const nextBadgeDates = { ...candidateState.badgeUnlockedAt };
      newlyUnlockedBadges.forEach((bId) => {
        nextBadgeDates[bId] = nowIso;
      });

      const finalState: PersistedState = {
        ...candidateState,
        unlockedBadgeIds: [
          ...candidateState.unlockedBadgeIds,
          ...newlyUnlockedBadges,
        ],
        badgeUnlockedAt: nextBadgeDates,
      };

      setState(finalState);

      return {
        correct,
        matchedCount,
        feedbackText,
        pointsEarned,
        breakdown,
        newlyUnlockedBadges,
      };
    },
    [state]
  );

  const handleUpdateProfile = useCallback((patch: Partial<PlayerProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
      },
    }));
  }, []);

  const handleResetAll = useCallback(() => {
    const fresh = clearPersistedState();
    setState(fresh);
    setActiveCaseId(null);
    setCurrentView('cases');
  }, []);

  return (
    <div className="noir-grain flex min-h-screen flex-col bg-[#0B0D10] text-[#EDEAE2]">
      <TopNav
        currentView={currentView}
        onNavigate={handleNavigate}
        onPrimaryAction={handlePrimaryAction}
        primaryActionLabel={primaryActionLabel}
      />

      <main className="flex-1">
        {currentView === 'cases' && (
          <ArchiveView
            progressByCase={state.progressByCase}
            totalPoints={playerStats.totalPoints}
            solvedCount={playerStats.solvedCount}
            currentRankPosition={currentRankPosition}
            unlockedBadgeCount={state.unlockedBadgeIds.length}
            countdown={countdown}
            onOpenCase={openCase}
            onGoWeekly={() => handleNavigate('weekly')}
          />
        )}

        {currentView === 'weekly' && (
          <WeeklyDropView
            progress={state.progressByCase[WEEKLY_DROP_CASE.id]}
            unlockedBadgeIds={state.unlockedBadgeIds}
            countdown={countdown}
            onOpenCase={openCase}
          />
        )}

        {currentView === 'leaderboard' && (
          <LeaderboardView
            entries={leaderboardEntries}
            onOpenProfile={() => handleNavigate('profile')}
          />
        )}

        {currentView === 'profile' && (
          <ProfileView
            state={state}
            totalPoints={playerStats.totalPoints}
            solvedCount={playerStats.solvedCount}
            accuracyPercent={playerStats.accuracyPercent}
            currentRankPosition={currentRankPosition}
            onUpdateProfile={handleUpdateProfile}
            onOpenCase={openCase}
            onResetAll={handleResetAll}
          />
        )}

        {currentView === 'investigate' && activeCase && (
          <InvestigationView
            mystery={activeCase}
            progress={
              state.progressByCase[activeCase.id] ??
              createEmptyProgress(activeCase.id)
            }
            onBack={() => handleNavigate('cases')}
            onTickElapsed={handleTickElapsed}
            onTogglePinEvidence={handleTogglePinEvidence}
            onFlagSuspect={handleFlagSuspect}
            onRevealHint={handleRevealHint}
            onUpdateNotes={handleUpdateNotes}
            onSubmitDeduction={handleSubmitDeduction}
            onViewProfile={() => handleNavigate('profile')}
            onViewLeaderboard={() => handleNavigate('leaderboard')}
            autoOpenReport={autoOpenReport}
            onAutoOpenHandled={() => setAutoOpenReport(false)}
          />
        )}
      </main>

      <footer className="mt-auto border-t border-[rgba(237,234,226,0.08)] bg-[#0A0C0F]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-xs text-[#6C7380] sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-base font-semibold text-[#EDEAE2]">
              Wania Mysteries
            </span>
            <span aria-hidden="true">·</span>
            <span>Noir Case Archive & Deduction Platform</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('cases')}
              className="hover:text-[#EDEAE2] cursor-pointer transition-colors"
            >
              Cases
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('weekly')}
              className="hover:text-[#EDEAE2] cursor-pointer transition-colors"
            >
              Weekly Drop
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('leaderboard')}
              className="hover:text-[#EDEAE2] cursor-pointer transition-colors"
            >
              Leaderboard
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('profile')}
              className="hover:text-[#EDEAE2] cursor-pointer transition-colors"
            >
              Profile
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
