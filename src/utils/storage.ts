import { CaseProgress, PersistedState } from '../types';

const STORAGE_KEY = 'wania_mysteries_state_v1';

export function getDefaultState(): PersistedState {
  return {
    profile: {
      name: 'Wania Investigator',
      callsign: 'Case File 01',
      monogram: 'WI',
      sealColor: 'brass',
      joinedAt: new Date().toISOString(),
      soundEnabled: true,
    },
    progressByCase: {},
    unlockedBadgeIds: [],
    badgeUnlockedAt: {},
    reports: [],
  };
}

export function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultState();
    return {
      profile: {
        ...defaults.profile,
        ...(parsed.profile ?? {}),
      },
      progressByCase: parsed.progressByCase ?? {},
      unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds) ? parsed.unlockedBadgeIds : [],
      badgeUnlockedAt: parsed.badgeUnlockedAt ?? {},
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
    };
  } catch {
    return getDefaultState();
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or restricted iframe fallback — safely ignore
  }
}

export function clearPersistedState(): PersistedState {
  const fresh = getDefaultState();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return fresh;
}

export function createEmptyProgress(caseId: string): CaseProgress {
  return {
    caseId,
    startedAt: new Date().toISOString(),
    elapsedSeconds: 0,
    hintsRevealed: 0,
    pinnedEvidenceIds: [],
    flaggedSuspectId: null,
    notes: '',
    attempts: 0,
    solved: false,
  };
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getNextWeeklyResetMs(): number {
  const now = new Date();
  const nextSunday = new Date(now);
  const day = now.getUTCDay(); // 0 = Sun
  const daysUntilSunday = day === 0 ? 7 : 7 - day;
  nextSunday.setUTCDate(now.getUTCDate() + daysUntilSunday);
  nextSunday.setUTCHours(0, 0, 0, 0);
  return nextSunday.getTime();
}

export function formatCountdown(targetMs: number): {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
} {
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return {
    days: days.toString().padStart(2, '0'),
    hours: hours.toString().padStart(2, '0'),
    minutes: minutes.toString().padStart(2, '0'),
    seconds: seconds.toString().padStart(2, '0'),
  };
}

// Gentle noir Web Audio cues (brass chime on solve, muted thud on mismatch)
export function playNoirChime(type: 'solve' | 'miss' | 'pin', enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (type === 'solve') {
      const freqs = [293.66, 369.99, 440.0, 587.33]; // D major warm chord
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.08);
        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.08 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.08 + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.95);
      });
    } else if (type === 'miss') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(118, now + 0.25);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    }
  } catch {
    // Audio playback blocked or unavailable
  }
}
