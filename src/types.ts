export type CaseDifficulty = 'Standard' | 'Hard' | 'Master';

export type CaseCategory = 'Poisoning' | 'Heist' | 'Locked Room' | 'Disappearance' | 'Forgery';

export interface Suspect {
  id: string;
  name: string;
  role: string;
  age: number;
  monogram: string;
  relationship: string;
  alibi: string;
  motive: string;
  statementQuote: string;
  linkedEvidenceIds: string[];
}

export interface EvidenceItem {
  id: string;
  exhibitCode: string;
  title: string;
  category: 'Physical' | 'Document' | 'Forensic' | 'Digital Log' | 'Testimony';
  locationFound: string;
  summary: string;
  detailedFindings: string;
  timestamp?: string;
  implicatesSuspectIds: string[];
}

export interface TimelineEntry {
  time: string;
  event: string;
  source: string;
}

export interface DeductionOption {
  id: string;
  label: string;
  detail: string;
}

export interface CaseSolution {
  culpritId: string;
  methodId: string;
  motiveId: string;
  requiredEvidenceIds: [string, string];
  truthReconstruction: string;
}

export interface MysteryCase {
  id: string;
  caseNumber: string;
  title: string;
  subtitle: string;
  location: string;
  dateOccurred: string;
  difficulty: CaseDifficulty;
  category: CaseCategory;
  basePoints: number;
  weeklyBonusPoints?: number;
  isWeeklyDrop?: boolean;
  weeklyDropLabel?: string;
  estimatedMinutes: number;
  imageUrl: string;
  imageAlt: string;
  rewardBadgeId: string;
  briefing: string[];
  victimOrTarget: {
    name: string;
    description: string;
  };
  timeline: TimelineEntry[];
  suspects: Suspect[];
  evidence: EvidenceItem[];
  hints: string[];
  methodOptions: DeductionOption[];
  motiveOptions: DeductionOption[];
  solution: CaseSolution;
}

export type BadgeId =
  | 'first-case'
  | 'weekly-sleuth'
  | 'flawless-report'
  | 'no-hint-purist'
  | 'master-detective'
  | 'velvet-key'
  | 'iron-archive'
  | 'speed-analyst';

export interface BadgeDefinition {
  id: BadgeId;
  name: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Obsidian';
  description: string;
  criteria: string;
  motif:
    | 'key'
    | 'scales'
    | 'seal'
    | 'lantern'
    | 'compass'
    | 'crown'
    | 'dossier'
    | 'chronometer';
}

export interface CaseProgress {
  caseId: string;
  startedAt: string;
  elapsedSeconds: number;
  hintsRevealed: number;
  pinnedEvidenceIds: string[];
  flaggedSuspectId: string | null;
  notes: string;
  attempts: number;
  solved: boolean;
  solvedAt?: string;
  pointsAwarded?: number;
  firstTry?: boolean;
  accuracyPercent?: number;
}

export interface SubmittedReport {
  id: string;
  caseId: string;
  caseNumber: string;
  caseTitle: string;
  submittedAt: string;
  culpritId: string;
  culpritName: string;
  methodLabel: string;
  motiveLabel: string;
  evidenceTitles: string[];
  summaryText: string;
  scoreMatched: number; // out of 4
  pointsEarned: number;
  correct: boolean;
  hintsUsed: number;
  elapsedSeconds: number;
  attemptNumber: number;
}

export interface PlayerProfile {
  name: string;
  callsign: string;
  monogram: string;
  sealColor: 'brass' | 'slate' | 'crimson' | 'emerald';
  joinedAt: string;
  soundEnabled: boolean;
}

export interface PersistedState {
  profile: PlayerProfile;
  progressByCase: Record<string, CaseProgress>;
  unlockedBadgeIds: BadgeId[];
  badgeUnlockedAt: Partial<Record<BadgeId, string>>;
  reports: SubmittedReport[];
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  callsign: string;
  monogram: string;
  rankTitle: string;
  casesSolved: number;
  masterSolved: number;
  accuracy: number;
  bestTimeSeconds: number;
  totalPoints: number;
  weeklyPoints: number;
  badges: BadgeId[];
  recentCase: string;
  isCurrentUser?: boolean;
}

export type AppView = 'cases' | 'weekly' | 'leaderboard' | 'profile' | 'investigate';
