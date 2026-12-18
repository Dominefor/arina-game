import {DEFAULT_AVATAR, getDefaultOwnedIds} from '../data/wardrobeCatalog';
import {getLocalDateKey, refreshQuestsIfNeeded} from '../quests/questGenerator';
import type {AvatarConfig, PlayerState} from '../types/game';

export const STORAGE_KEY = 'arina_forest_99_nights_v1';

export const DEFAULT_PUSH_MESSAGES = [
  'Костёр скучает, Арина! Лисичка ждёт тебя на ещё одну ночь!',
  'Сова принесла новое задание! Загляни в Кристальный Лес на 5 минут.',
  'В лагере зажглись светлячки — пора собрать алмазы для нового образа!',
  'Ночная тропа зовёт! Закрепим таблицу умножения и спасём зверят.',
];

export function hashOutfit(avatar: AvatarConfig): string {
  return [
    avatar.outfit,
    avatar.backItem,
    avatar.headAccessory,
    avatar.weapon,
    avatar.pet,
    avatar.hairStyle,
    avatar.hairColor,
  ].join('|');
}

export function createInitialPlayerState(now: Date = new Date()): PlayerState {
  const todayKey = getLocalDateKey(now);
  const refreshedQuests = refreshQuestsIfNeeded(
    {
      dailyDateKey: '',
      weeklyKey: '',
      items: [],
      recentTemplateIds: [],
    },
    now
  );

  return {
    version: 1,
    name: 'Арина',
    nightsSurvived: 1,
    campfireWarmth: 65,
    campfireLevel: 1,
    campfireWoodSpent: 0,
    diamonds: 15,
    wood: 4,
    savedAnimals: ['fawn', 'bunny'],
    encounteredMonsters: [],
    ownedItems: getDefaultOwnedIds(),
    avatar: {...DEFAULT_AVATAR},
    lastBattleOutfitHash: hashOutfit(DEFAULT_AVATAR),
    outfitChangedSinceLastBattle: false,
    factStats: {},
    opStats: {
      '+': {attempts: 0, correct: 0},
      '-': {attempts: 0, correct: 0},
      '×': {attempts: 0, correct: 0},
      '÷': {attempts: 0, correct: 0},
      attention: {attempts: 0, correct: 0},
    },
    contentPacks: [
      {
        id: 'pack_school_3_grade',
        name: '3 класс: Хитрые примеры',
        description: 'Любимые примеры на умножение 4–8 и внимательность',
        createdAt: todayKey,
        mode: 'rules',
        rules: {
          operations: ['×', '÷'],
          tables: [4, 6, 7, 8],
          addSubRange: 100,
          formats: ['classic', 'missing', 'find-operator'],
        },
      },
    ],
    quests: {
      ...refreshedQuests,
      loginStreak: 1,
      lastLoginDate: todayKey,
      claimedLoginDays: [],
      chestOpensToday: 0,
      chestLastDate: todayKey,
      freeChestLastDate: '',
      bossWinsTowardKey: 0,
      luckyKeys: 0,
    },
    audio: {
      musicEnabled: true,
      sfxEnabled: true,
      musicVolume: 0.45,
      sfxVolume: 0.75,
    },
    push: {
      serverUrl: '',
      reminderTime: '17:30',
      daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
      selectedPresetIndex: 0,
      customMessage: DEFAULT_PUSH_MESSAGES[0],
      subscribedEndpoint: null,
    },
    stats: {
      totalProblemsSolved: 0,
      bestStreak: 0,
      expeditionsWon: 0,
      firefliesCaught: 0,
      revanchesWon: 0,
    },
  };
}

export function syncDailyLogin(state: PlayerState, now: Date = new Date()): PlayerState {
  const todayKey = getLocalDateKey(now);
  const refreshed = refreshQuestsIfNeeded(state.quests, now);

  let loginStreak = state.quests.loginStreak;
  let claimedLoginDays = [...state.quests.claimedLoginDays];

  if (state.quests.lastLoginDate !== todayKey) {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = getLocalDateKey(yesterday);
    if (state.quests.lastLoginDate === yesterdayKey) {
      loginStreak = loginStreak >= 7 ? 1 : loginStreak + 1;
      if (loginStreak === 1) {
        claimedLoginDays = [];
      }
    } else {
      loginStreak = 1;
      claimedLoginDays = [];
    }
  }

  const chestReset = state.quests.chestLastDate !== todayKey;

  return {
    ...state,
    campfireLevel: Math.max(1, state.campfireLevel ?? 1),
    campfireWoodSpent: state.campfireWoodSpent ?? 0,
    encounteredMonsters: Array.isArray(state.encounteredMonsters) ? state.encounteredMonsters : [],
    quests: {
      ...state.quests,
      ...refreshed,
      loginStreak,
      lastLoginDate: todayKey,
      claimedLoginDays,
      chestOpensToday: chestReset ? 0 : (state.quests.chestOpensToday || 0),
      chestLastDate: todayKey,
      freeChestLastDate: state.quests.freeChestLastDate ?? '',
      bossWinsTowardKey: state.quests.bossWinsTowardKey ?? 0,
      luckyKeys: state.quests.luckyKeys ?? 0,
    },
  };
}

export function loadPlayerState(): PlayerState {
  const fallback = createInitialPlayerState();
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      savePlayerState(fallback);
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    const merged: PlayerState = {
      ...fallback,
      ...parsed,
      campfireLevel: Math.max(1, parsed.campfireLevel ?? fallback.campfireLevel ?? 1),
      campfireWoodSpent: parsed.campfireWoodSpent ?? fallback.campfireWoodSpent ?? 0,
      encounteredMonsters: Array.isArray(parsed.encounteredMonsters)
        ? parsed.encounteredMonsters
        : fallback.encounteredMonsters,
      avatar: {...fallback.avatar, ...(parsed.avatar || {})},
      opStats: {...fallback.opStats, ...(parsed.opStats || {})},
      audio: {...fallback.audio, ...(parsed.audio || {})},
      push: {...fallback.push, ...(parsed.push || {})},
      stats: {...fallback.stats, ...(parsed.stats || {})},
      quests: {
        ...fallback.quests,
        ...(parsed.quests || {}),
      },
      ownedItems: Array.isArray(parsed.ownedItems)
        ? Array.from(new Set([...getDefaultOwnedIds(), ...parsed.ownedItems]))
        : fallback.ownedItems,
      savedAnimals: Array.isArray(parsed.savedAnimals)
        ? parsed.savedAnimals
        : fallback.savedAnimals,
      contentPacks: Array.isArray(parsed.contentPacks)
        ? parsed.contentPacks
        : fallback.contentPacks,
    };
    const synced = syncDailyLogin(merged);
    savePlayerState(synced);
    return synced;
  } catch {
    return fallback;
  }
}

export function savePlayerState(state: PlayerState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function exportPlayerStateJson(state: PlayerState): string {
  return JSON.stringify(state, null, 2);
}

export function importPlayerStateJson(jsonStr: string): PlayerState | null {
  try {
    const parsed = JSON.parse(jsonStr) as Partial<PlayerState>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.diamonds !== 'number') {
      return null;
    }
    const fallback = createInitialPlayerState();
    const merged: PlayerState = {
      ...fallback,
      ...parsed,
      campfireLevel: Math.max(1, parsed.campfireLevel ?? fallback.campfireLevel ?? 1),
      campfireWoodSpent: parsed.campfireWoodSpent ?? fallback.campfireWoodSpent ?? 0,
      encounteredMonsters: Array.isArray(parsed.encounteredMonsters)
        ? parsed.encounteredMonsters
        : fallback.encounteredMonsters,
      avatar: {...fallback.avatar, ...(parsed.avatar || {})},
      opStats: {...fallback.opStats, ...(parsed.opStats || {})},
      audio: {...fallback.audio, ...(parsed.audio || {})},
      push: {...fallback.push, ...(parsed.push || {})},
      stats: {...fallback.stats, ...(parsed.stats || {})},
      quests: {
        ...fallback.quests,
        ...(parsed.quests || {}),
      },
      ownedItems: Array.isArray(parsed.ownedItems)
        ? Array.from(new Set([...getDefaultOwnedIds(), ...parsed.ownedItems]))
        : fallback.ownedItems,
      savedAnimals: Array.isArray(parsed.savedAnimals)
        ? parsed.savedAnimals
        : fallback.savedAnimals,
      contentPacks: Array.isArray(parsed.contentPacks)
        ? parsed.contentPacks
        : fallback.contentPacks,
    };
    const synced = syncDailyLogin(merged);
    savePlayerState(synced);
    return synced;
  } catch {
    return null;
  }
}
