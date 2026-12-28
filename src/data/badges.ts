import { BadgeDefinition, BadgeId, PersistedState } from '../types';
import { MYSTERY_CASES } from './cases';

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-case',
    name: 'First Case Closed',
    tier: 'Bronze',
    description: 'Submitted a verified final deduction report and sealed your first dossier.',
    criteria: 'Solve 1 mystery',
    motif: 'seal',
  },
  {
    id: 'velvet-key',
    name: 'Velvet Key',
    tier: 'Gold',
    description: 'Unmasked the killer behind The Meridian Velvet during its featured weekly drop.',
    criteria: 'Solve Case No. 047',
    motif: 'key',
  },
  {
    id: 'weekly-sleuth',
    name: 'Weekly Drop Sleuth',
    tier: 'Silver',
    description: 'Cracked the active weekly drop before the dossier rotated out.',
    criteria: 'Solve any weekly drop',
    motif: 'lantern',
  },
  {
    id: 'flawless-report',
    name: 'Flawless Deduction',
    tier: 'Silver',
    description: 'Identified culprit, method, motive, and decisive evidence on your very first submission.',
    criteria: 'Solve a case on Attempt 1',
    motif: 'scales',
  },
  {
    id: 'no-hint-purist',
    name: 'No-Hint Purist',
    tier: 'Gold',
    description: 'Closed an investigation relying solely on raw evidence, timelines, and logic.',
    criteria: 'Solve a case with 0 hints used',
    motif: 'compass',
  },
  {
    id: 'speed-analyst',
    name: 'Swift Examiner',
    tier: 'Silver',
    description: 'Filed a verified final deduction report in under six minutes.',
    criteria: 'Solve a case in < 6:00',
    motif: 'chronometer',
  },
  {
    id: 'master-detective',
    name: 'Master of Shadows',
    tier: 'Gold',
    description: 'Conquered a Master-difficulty dossier from the Wania archive.',
    criteria: 'Solve a Master case',
    motif: 'crown',
  },
  {
    id: 'iron-archive',
    name: 'Complete Archive',
    tier: 'Obsidian',
    description: 'Closed all five cases in the current Wania Mysteries collection.',
    criteria: 'Solve all 5 cases',
    motif: 'dossier',
  },
];

export const BADGE_MAP: Record<BadgeId, BadgeDefinition> = BADGE_DEFINITIONS.reduce(
  (acc, badge) => {
    acc[badge.id] = badge;
    return acc;
  },
  {} as Record<BadgeId, BadgeDefinition>
);

export interface RankTier {
  title: string;
  minPoints: number;
  nextPoints: number | null;
}

export const RANK_TIERS: RankTier[] = [
  { title: 'Junior Examiner', minPoints: 0, nextPoints: 750 },
  { title: 'Field Detective', minPoints: 750, nextPoints: 1800 },
  { title: 'Senior Inspector', minPoints: 1800, nextPoints: 3200 },
  { title: 'Lead Investigator', minPoints: 3200, nextPoints: 5000 },
  { title: 'Grandmaster Sleuth', minPoints: 5000, nextPoints: null },
];

export function getRankForPoints(points: number): RankTier {
  let current = RANK_TIERS[0];
  for (const tier of RANK_TIERS) {
    if (points >= tier.minPoints) {
      current = tier;
    }
  }
  return current;
}

export function evaluateNewlyUnlockedBadges(state: PersistedState): BadgeId[] {
  const unlocked = new Set<BadgeId>(state.unlockedBadgeIds);
  const solvedEntries = Object.values(state.progressByCase).filter((p) => p.solved);
  const earned: BadgeId[] = [];

  const grant = (id: BadgeId, condition: boolean) => {
    if (condition && !unlocked.has(id)) {
      unlocked.add(id);
      earned.push(id);
    }
  };

  grant('first-case', solvedEntries.length >= 1);
  grant(
    'velvet-key',
    solvedEntries.some((p) => p.caseId === 'meridian-velvet')
  );
  grant(
    'weekly-sleuth',
    solvedEntries.some((p) => {
      const c = MYSTERY_CASES.find((item) => item.id === p.caseId);
      return Boolean(c?.isWeeklyDrop);
    })
  );
  grant(
    'flawless-report',
    solvedEntries.some((p) => p.firstTry === true)
  );
  grant(
    'no-hint-purist',
    solvedEntries.some((p) => p.hintsRevealed === 0)
  );
  grant(
    'speed-analyst',
    solvedEntries.some((p) => p.elapsedSeconds > 0 && p.elapsedSeconds < 360)
  );
  grant(
    'master-detective',
    solvedEntries.some((p) => {
      const c = MYSTERY_CASES.find((item) => item.id === p.caseId);
      return c?.difficulty === 'Master';
    })
  );
  grant('iron-archive', solvedEntries.length >= MYSTERY_CASES.length);

  return earned;
}
