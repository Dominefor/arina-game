import {BOSS_WINS_FOR_KEY, CHEST_COST, DAILY_CHEST_LIMIT} from '../../data/wardrobeCatalog';
import type {PlayerState} from '../../types/game';

export type LuckyChestPrimaryAction =
  | 'free'
  | 'key'
  | 'paid'
  | 'paid_locked'
  | 'not_enough_diamonds';

export interface LuckyChestStatus {
  hasFreeDailyChest: boolean;
  bossWinsTowardKey: number;
  luckyKeys: number;
  totalReadyKeys: number;
  hasLuckyKeyReady: boolean;
  paidOpenedToday: boolean;
  canOpenPaid: boolean;
  showRedDot: boolean;
  primaryAction: LuckyChestPrimaryAction;
}

export function getLuckyChestStatus(
  state: Pick<PlayerState, 'diamonds' | 'quests'>,
  todayKey: string
): LuckyChestStatus {
  const hasFreeDailyChest = state.quests.freeChestLastDate !== todayKey;
  const bossWinsTowardKey = Math.max(0, state.quests.bossWinsTowardKey ?? 0);
  const luckyKeys = Math.max(0, state.quests.luckyKeys ?? 0);
  const keysFromWins = Math.floor(bossWinsTowardKey / BOSS_WINS_FOR_KEY);
  const totalReadyKeys = luckyKeys + keysFromWins;
  const hasLuckyKeyReady = totalReadyKeys > 0;

  const chestOpensToday =
    state.quests.chestLastDate === todayKey ? state.quests.chestOpensToday || 0 : 0;
  const paidOpenedToday = chestOpensToday >= DAILY_CHEST_LIMIT;
  const canOpenPaid = !paidOpenedToday && state.diamonds >= CHEST_COST;

  let primaryAction: LuckyChestPrimaryAction;
  if (hasFreeDailyChest) {
    primaryAction = 'free';
  } else if (hasLuckyKeyReady) {
    primaryAction = 'key';
  } else if (paidOpenedToday) {
    primaryAction = 'paid_locked';
  } else if (state.diamonds >= CHEST_COST) {
    primaryAction = 'paid';
  } else {
    primaryAction = 'not_enough_diamonds';
  }

  return {
    hasFreeDailyChest,
    bossWinsTowardKey,
    luckyKeys,
    totalReadyKeys,
    hasLuckyKeyReady,
    paidOpenedToday,
    canOpenPaid,
    showRedDot: hasFreeDailyChest || hasLuckyKeyReady,
    primaryAction,
  };
}
