import type {PlayerState, SeasonalThemeSetting} from '../types/game';

/**
 * Active visual theme resolved from user setting and device local date.
 * To add a new holiday (e.g. 'march8'), extend SeasonalThemeSetting &
 * ActiveSeasonalTheme and append a definition to SEASONAL_THEME_REGISTRY.
 */
export type ActiveSeasonalTheme = Exclude<SeasonalThemeSetting, 'auto'>;

export interface SeasonalThemeDefinition {
  id: ActiveSeasonalTheme;
  label: string;
  shortLabel: string;
  emoji: string;
  description: string;
  isDateActive: (date: Date) => boolean;
}

export function isNewYearThemeDate(date: Date): boolean {
  const month = date.getMonth() + 1; // 1..12
  const day = date.getDate(); // 1..31
  return (month === 12 && day >= 20) || (month === 1 && day <= 10);
}

export function isNewYearGiftWindow(date: Date): boolean {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return month === 1 && day >= 1 && day <= 10;
}

export const SEASONAL_THEME_REGISTRY: SeasonalThemeDefinition[] = [
  {
    id: 'new_year',
    label: 'Новогоднее',
    shortLabel: 'Новый год',
    emoji: '🎄',
    description: 'Снегопад, тёплая гирлянда, мини-ёлочка и праздничный подарок (20 дек — 10 янв).',
    isDateActive: isNewYearThemeDate,
  },
  {
    id: 'default',
    label: 'Обычное',
    shortLabel: 'Обычное',
    emoji: '🌲',
    description: 'Классический уютный сумеречный лес со светлячками.',
    isDateActive: () => true,
  },
];

export const SEASONAL_THEME_OPTIONS: Array<{
  id: SeasonalThemeSetting;
  label: string;
  emoji: string;
}> = [
  {id: 'auto', label: 'Авто по дате', emoji: '📅'},
  {id: 'default', label: 'Обычное', emoji: '🌲'},
  {id: 'new_year', label: 'Новогоднее', emoji: '🎄'},
];

export function normalizeSeasonalThemeSetting(raw: unknown): SeasonalThemeSetting {
  if (raw === 'default' || raw === 'new_year' || raw === 'auto') {
    return raw;
  }
  return 'auto';
}

export function resolveSeasonalTheme(
  setting?: SeasonalThemeSetting | null,
  now: Date = new Date()
): ActiveSeasonalTheme {
  const normalized = normalizeSeasonalThemeSetting(setting);
  if (normalized !== 'auto') {
    return normalized;
  }
  for (const def of SEASONAL_THEME_REGISTRY) {
    if (def.id !== 'default' && def.isDateActive(now)) {
      return def.id;
    }
  }
  return 'default';
}

export function hasCompletedFirstActivity(
  state: Pick<PlayerState, 'stats' | 'wordTower' | 'focusLabyrinth'>
): boolean {
  const totalWins = state.stats?.expeditionsWon ?? 0;
  const wordTowerFloor = state.wordTower?.floor ?? 1;
  const focusRuns = state.focusLabyrinth?.totalRunsCompleted ?? 0;
  return totalWins >= 1 || wordTowerFloor >= 2 || focusRuns >= 1;
}

export function canShowNewYearGift(
  state: Pick<PlayerState, 'seasonalTheme' | 'newYearGiftClaimed' | 'stats' | 'wordTower' | 'focusLabyrinth'>,
  now: Date = new Date()
): boolean {
  if (state.newYearGiftClaimed) return false;
  if (!hasCompletedFirstActivity(state)) return false;
  const setting = normalizeSeasonalThemeSetting(state.seasonalTheme);
  if (setting === 'default') return false;
  if (setting === 'new_year') return true;
  return isNewYearGiftWindow(now);
}

export const NEW_YEAR_GIFT_ITEM_ID = 'head_new_year_crown';
export const NEW_YEAR_GIFT_DIAMONDS = 60;
export const NEW_YEAR_GIFT_WOOD = 3;

export const NEW_YEAR_GIFT_GREETING =
  'С Новым годом, Арина! Пусть в этом году будет море приключений, верных друзей и ярких открытий!';

export const NEW_YEAR_STORY_PARAGRAPH_START =
  '🎄 А в волшебную новогоднюю ночь с 31 декабря на 1 января пушистый снег накрыл поляну, и прямо под самой красивой звёздной ёлкой проснулась Искра — она ждала именно Арину!';

export const NEW_YEAR_STORY_PARAGRAPH_END =
  '🎄 Пусть этот Новый год принесёт тебе, Арина, море тёплых открытий, верных друзей и самых ярких побед у звёздного Костра!';
