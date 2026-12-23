import type {DailySynergyState, DailyUsageState, PlayerState} from '../types/game';

export const DEFAULT_DAILY_LIMIT_MINUTES = 30;
export const DAILY_LIMIT_OPTIONS = [15, 20, 30, 45, 60, 90] as const;
export const DAILY_WARN_SECONDS = 5 * 60;
export const DAILY_SYNERGY_REWARD = {
  diamonds: 40,
  wood: 3,
} as const;

export const PORTAL_DAILY_FULL_CHARGES = {
  math: 2,
  word: 2,
  focus: 3,
} as const;

export const PORTAL_REDUCED_MULTIPLIER = 0.35;

export function createInitialDailyUsage(todayKey: string): DailyUsageState {
  return {
    date: todayKey,
    secondsUsed: 0,
    bonusMinutes: 0,
    todayRuns: 0,
    todayEarnedDiamonds: 0,
    todayEarnedWood: 0,
    todayProblemsSolved: 0,
    mathRunsToday: 0,
    wordFloorsToday: 0,
    focusRunsToday: 0,
  };
}

export function normalizeDailyUsage(
  raw: Partial<DailyUsageState> | null | undefined,
  todayKey: string
): DailyUsageState {
  if (!raw || typeof raw !== 'object' || raw.date !== todayKey) {
    return createInitialDailyUsage(todayKey);
  }
  return {
    date: todayKey,
    secondsUsed:
      typeof raw.secondsUsed === 'number' && Number.isFinite(raw.secondsUsed) && raw.secondsUsed > 0
        ? Math.floor(raw.secondsUsed)
        : 0,
    bonusMinutes:
      typeof raw.bonusMinutes === 'number' && Number.isFinite(raw.bonusMinutes) && raw.bonusMinutes > 0
        ? Math.floor(raw.bonusMinutes)
        : 0,
    todayRuns:
      typeof raw.todayRuns === 'number' && Number.isFinite(raw.todayRuns) && raw.todayRuns > 0
        ? Math.floor(raw.todayRuns)
        : 0,
    todayEarnedDiamonds:
      typeof raw.todayEarnedDiamonds === 'number' &&
      Number.isFinite(raw.todayEarnedDiamonds) &&
      raw.todayEarnedDiamonds > 0
        ? Math.floor(raw.todayEarnedDiamonds)
        : 0,
    todayEarnedWood:
      typeof raw.todayEarnedWood === 'number' &&
      Number.isFinite(raw.todayEarnedWood) &&
      raw.todayEarnedWood > 0
        ? Math.floor(raw.todayEarnedWood)
        : 0,
    todayProblemsSolved:
      typeof raw.todayProblemsSolved === 'number' &&
      Number.isFinite(raw.todayProblemsSolved) &&
      raw.todayProblemsSolved > 0
        ? Math.floor(raw.todayProblemsSolved)
        : 0,
    mathRunsToday:
      typeof raw.mathRunsToday === 'number' && Number.isFinite(raw.mathRunsToday) && raw.mathRunsToday > 0
        ? Math.floor(raw.mathRunsToday)
        : 0,
    wordFloorsToday:
      typeof raw.wordFloorsToday === 'number' &&
      Number.isFinite(raw.wordFloorsToday) &&
      raw.wordFloorsToday > 0
        ? Math.floor(raw.wordFloorsToday)
        : 0,
    focusRunsToday:
      typeof raw.focusRunsToday === 'number' &&
      Number.isFinite(raw.focusRunsToday) &&
      raw.focusRunsToday > 0
        ? Math.floor(raw.focusRunsToday)
        : 0,
  };
}

export interface DailyLimitStatus {
  enabled: boolean;
  baseMinutes: number;
  bonusMinutes: number;
  totalMinutes: number;
  limitSeconds: number;
  usedSeconds: number;
  usedMinutes: number;
  remainingSeconds: number;
  warn5Min: boolean;
  limitReached: boolean;
}

export function getDailyLimitStatus(
  state: Pick<PlayerState, 'dailyLimitEnabled' | 'dailyLimitMinutes' | 'dailyUsage'>,
  todayKey: string
): DailyLimitStatus {
  const enabled = state.dailyLimitEnabled ?? true;
  const rawBase = state.dailyLimitMinutes;
  const baseMinutes =
    typeof rawBase === 'number' && Number.isFinite(rawBase) && rawBase >= 5
      ? Math.round(rawBase)
      : DEFAULT_DAILY_LIMIT_MINUTES;
  const usage = normalizeDailyUsage(state.dailyUsage, todayKey);
  const totalMinutes = baseMinutes + usage.bonusMinutes;
  const limitSeconds = totalMinutes * 60;
  const usedSeconds = usage.secondsUsed;
  const remainingSeconds = Math.max(0, limitSeconds - usedSeconds);

  return {
    enabled,
    baseMinutes,
    bonusMinutes: usage.bonusMinutes,
    totalMinutes,
    limitSeconds,
    usedSeconds,
    usedMinutes: Math.floor(usedSeconds / 60),
    remainingSeconds,
    warn5Min: enabled && remainingSeconds > 0 && remainingSeconds <= DAILY_WARN_SECONDS,
    limitReached: enabled && usedSeconds >= limitSeconds,
  };
}

export function addDailyActiveSeconds(
  raw: Partial<DailyUsageState> | null | undefined,
  deltaSeconds: number,
  todayKey: string
): DailyUsageState {
  const base = normalizeDailyUsage(raw, todayKey);
  if (deltaSeconds <= 0) return base;
  return {
    ...base,
    secondsUsed: base.secondsUsed + Math.floor(deltaSeconds),
  };
}

export function addDailyBonusMinutes(
  raw: Partial<DailyUsageState> | null | undefined,
  addMinutes: number,
  todayKey: string
): DailyUsageState {
  const base = normalizeDailyUsage(raw, todayKey);
  if (addMinutes <= 0) return base;
  return {
    ...base,
    bonusMinutes: base.bonusMinutes + Math.round(addMinutes),
  };
}

export function recordDailyRunSummary(
  raw: Partial<DailyUsageState> | null | undefined,
  addDiamonds: number,
  todayKey: string,
  addRuns = 1,
  world?: 'math' | 'word' | 'focus',
  extras?: {addWood?: number; addProblemsSolved?: number}
): DailyUsageState {
  const base = normalizeDailyUsage(raw, todayKey);
  const inc = Math.max(0, Math.floor(addRuns));
  return {
    ...base,
    todayRuns: base.todayRuns + inc,
    todayEarnedDiamonds: base.todayEarnedDiamonds + Math.max(0, Math.floor(addDiamonds)),
    todayEarnedWood: (base.todayEarnedWood ?? 0) + Math.max(0, Math.floor(extras?.addWood ?? 0)),
    todayProblemsSolved:
      (base.todayProblemsSolved ?? 0) + Math.max(0, Math.floor(extras?.addProblemsSolved ?? 0)),
    mathRunsToday: (base.mathRunsToday ?? 0) + (world === 'math' ? inc : 0),
    wordFloorsToday: (base.wordFloorsToday ?? 0) + (world === 'word' ? inc : 0),
    focusRunsToday: (base.focusRunsToday ?? 0) + (world === 'focus' ? inc : 0),
  };
}

export interface PortalChargeEntry {
  used: number;
  maxFull: number;
  remainingFull: number;
  hasFullCharge: boolean;
  multiplier: number;
}

export function getPortalChargesStatus(
  state: Pick<PlayerState, 'dailyUsage' | 'focusLabyrinth'>,
  todayKey: string
): Record<'math' | 'word' | 'focus', PortalChargeEntry> {
  const usage = normalizeDailyUsage(state.dailyUsage, todayKey);
  const mathUsed = usage.mathRunsToday ?? 0;
  const wordUsed = usage.wordFloorsToday ?? 0;
  const focusUsed =
    state.focusLabyrinth?.runsDateKey === todayKey && typeof state.focusLabyrinth.aquaRunsToday === 'number'
      ? Math.max(0, Math.floor(state.focusLabyrinth.aquaRunsToday))
      : 0;

  const makeEntry = (used: number, maxFull: number): PortalChargeEntry => {
    const remainingFull = Math.max(0, maxFull - used);
    return {
      used,
      maxFull,
      remainingFull,
      hasFullCharge: remainingFull > 0,
      multiplier: remainingFull > 0 ? 1 : PORTAL_REDUCED_MULTIPLIER,
    };
  };

  return {
    math: makeEntry(mathUsed, PORTAL_DAILY_FULL_CHARGES.math),
    word: makeEntry(wordUsed, PORTAL_DAILY_FULL_CHARGES.word),
    focus: makeEntry(focusUsed, PORTAL_DAILY_FULL_CHARGES.focus),
  };
}

export function applyPortalMultiplier(amount: number, multiplier: number, minIfPositive = 1): number {
  if (amount <= 0) return 0;
  if (multiplier >= 1) return Math.round(amount);
  return Math.max(minIfPositive, Math.round(amount * multiplier));
}

export function formatMinutesRu(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  if (mins >= 1) {
    return secs > 0 && mins < 5 ? `${mins} мин ${secs} сек` : `${mins} мин`;
  }
  return `${secs} сек`;
}

export function createInitialDailySynergy(todayKey: string): DailySynergyState {
  return {
    date: todayKey,
    mathDone: false,
    wordDone: false,
    focusDone: false,
    bonusClaimed: false,
  };
}

export function normalizeDailySynergy(
  raw: Partial<DailySynergyState> | null | undefined,
  todayKey: string
): DailySynergyState {
  if (!raw || typeof raw !== 'object' || raw.date !== todayKey) {
    return createInitialDailySynergy(todayKey);
  }
  return {
    date: todayKey,
    mathDone: Boolean(raw.mathDone),
    wordDone: Boolean(raw.wordDone),
    focusDone: Boolean(raw.focusDone),
    bonusClaimed: Boolean(raw.bonusClaimed),
  };
}

export function recordWorldActivity(
  raw: Partial<DailySynergyState> | null | undefined,
  world: 'math' | 'word' | 'focus',
  todayKey: string
): {next: DailySynergyState; justCompletedThreeWorlds: boolean} {
  const cur = normalizeDailySynergy(raw, todayKey);
  const updated: DailySynergyState = {
    ...cur,
    mathDone: cur.mathDone || world === 'math',
    wordDone: cur.wordDone || world === 'word',
    focusDone: cur.focusDone || world === 'focus',
  };
  const allThree = updated.mathDone && updated.wordDone && updated.focusDone;
  if (allThree && !cur.bonusClaimed) {
    return {
      next: {...updated, bonusClaimed: true},
      justCompletedThreeWorlds: true,
    };
  }
  return {next: updated, justCompletedThreeWorlds: false};
}
