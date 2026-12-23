import type {FtueStage, PlayerState} from '../types/game';

export const STARTER_QUEST_ID = 'ftue_starter_first_mine';
export const STARTER_QUEST_REWARD = {
  diamonds: 35,
  wood: 1,
} as const;

export const STARTER_WARDROBE_GIFT_ITEM_ID = 'head_cat_ears';
export const ART_STUDIO_REQUIRED_DAYS = 5;
export const ART_STUDIO_REQUIRED_NIGHTS = 5;

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidFtueStage(value: unknown): value is FtueStage {
  return value === 'mine' || value === 'quests' || value === 'wardrobe' || value === 'complete';
}

export function resolveInitialFtueStage(
  raw?: Partial<Pick<PlayerState, 'ftueStage' | 'stats' | 'nightsSurvived'>> | null
): FtueStage {
  if (!raw || typeof raw !== 'object') return 'mine';
  if (isValidFtueStage(raw.ftueStage)) {
    return raw.ftueStage;
  }
  const totalWins = Math.max(0, raw.stats?.expeditionsWon ?? 0);
  const nightsSurvived = Math.max(1, raw.nightsSurvived ?? 1);
  if (totalWins >= 1 || nightsSurvived >= 2) {
    return 'complete';
  }
  return 'mine';
}

export function mergeUniquePlayDates(
  existing?: unknown,
  extraDates?: Array<string | undefined | null>,
  todayKey?: string
): string[] {
  const set = new Set<string>();
  if (Array.isArray(existing)) {
    for (const item of existing) {
      if (typeof item === 'string' && DATE_KEY_RE.test(item)) {
        set.add(item);
      }
    }
  }
  if (Array.isArray(extraDates)) {
    for (const item of extraDates) {
      if (typeof item === 'string' && DATE_KEY_RE.test(item)) {
        set.add(item);
      }
    }
  }
  if (typeof todayKey === 'string' && DATE_KEY_RE.test(todayKey)) {
    set.add(todayKey);
  }
  return Array.from(set).sort();
}

export function getEffectiveFtueStage(
  state: Pick<PlayerState, 'ftueStage' | 'unlockAllLocations' | 'stats' | 'nightsSurvived'>
): FtueStage {
  if (state.unlockAllLocations) return 'complete';
  return resolveInitialFtueStage(state);
}

export function isFtueActive(
  state: Pick<PlayerState, 'ftueStage' | 'unlockAllLocations' | 'stats' | 'nightsSurvived'>
): boolean {
  return getEffectiveFtueStage(state) !== 'complete';
}

export function isArtStudioUnlocked(
  state: Pick<PlayerState, 'unlockAllLocations' | 'uniquePlayDates' | 'nightsSurvived'>
): boolean {
  if (state.unlockAllLocations) return true;
  const uniqueDays = Array.isArray(state.uniquePlayDates) ? state.uniquePlayDates.length : 1;
  const nights = Math.max(1, state.nightsSurvived ?? 1);
  return uniqueDays >= ART_STUDIO_REQUIRED_DAYS || nights >= ART_STUDIO_REQUIRED_NIGHTS;
}

export function getArtStudioProgress(
  state: Pick<PlayerState, 'unlockAllLocations' | 'uniquePlayDates' | 'nightsSurvived'>
): {
  unlocked: boolean;
  currentDays: number;
  requiredDays: number;
  nightsSurvived: number;
  requiredNights: number;
} {
  const currentDays = Math.max(
    1,
    Array.isArray(state.uniquePlayDates) ? state.uniquePlayDates.length : 1
  );
  const nightsSurvived = Math.max(1, state.nightsSurvived ?? 1);
  return {
    unlocked: isArtStudioUnlocked(state),
    currentDays,
    requiredDays: ART_STUDIO_REQUIRED_DAYS,
    nightsSurvived,
    requiredNights: ART_STUDIO_REQUIRED_NIGHTS,
  };
}

export function shouldSuppressDistractingPopups(
  state: Pick<PlayerState, 'ftueStage' | 'unlockAllLocations' | 'stats' | 'nightsSurvived'>
): boolean {
  return isFtueActive(state);
}

export function getArtStudioLockedMessage(
  state: Pick<PlayerState, 'unlockAllLocations' | 'uniquePlayDates' | 'nightsSurvived'>
): string {
  const p = getArtStudioProgress(state);
  return `Тайная Мастерская с рисунками и музыкой откроется на 5-й игровой день (или на Ночи 5)! Сейчас день ${p.currentDays}/${p.requiredDays}`;
}
