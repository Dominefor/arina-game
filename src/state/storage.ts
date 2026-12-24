import {
  DEFAULT_DAILY_LIMIT_MINUTES,
  createInitialDailySynergy,
  createInitialDailyUsage,
  normalizeDailySynergy,
  normalizeDailyUsage,
} from '../data/dailyLimits';
import {computeUnlockedChronicles} from '../data/forestChronicle';
import {DEFAULT_AVATAR, getDefaultOwnedIds} from '../data/wardrobeCatalog';
import {
  createInitialFocusLabyrinthState,
  normalizeFocusLabyrinthState,
} from '../games/focus-labyrinth/focusEngine';
import {
  createInitialWordTowerState,
  normalizeWordTowerState,
} from '../games/word-tower/wordTowerEngine';
import {getLocalDateKey, refreshQuestsIfNeeded} from '../quests/questGenerator';
import {normalizeSeasonalThemeSetting} from '../theme/seasons';
import {normalizeSrsFacts, normalizeWeeklyLog} from '../games/math-forest/srsLogic';
import {normalizeParentPasswordFields} from './parentPassword';
import {normalizeParentLockFields} from './parentLock';
import {normalizeBirthdayDate} from '../data/birthday';
import {
  isArtStudioUnlocked,
  isValidFtueStage,
  mergeUniquePlayDates,
  resolveInitialFtueStage,
} from './ftue';
import type {ArtStudioState, AvatarConfig, PlayerState, UralGemsState} from '../types/game';

export function createInitialArtStudioState(): ArtStudioState {
  return {
    artworks: {},
    framedPageId: null,
    artSparks: 0,
  };
}

export function normalizeArtStudioState(raw?: Partial<ArtStudioState> | null): ArtStudioState {
  if (!raw || typeof raw !== 'object') return createInitialArtStudioState();
  const safeArtworks: ArtStudioState['artworks'] = {};
  if (raw.artworks && typeof raw.artworks === 'object') {
    for (const [pageId, entry] of Object.entries(raw.artworks)) {
      if (!entry || typeof entry !== 'object') continue;
      const regionColors: Record<string, string> = {};
      if (entry.regionColors && typeof entry.regionColors === 'object') {
        for (const [regId, colId] of Object.entries(entry.regionColors)) {
          if (typeof colId === 'string' && colId.length < 40) {
            regionColors[regId] = colId;
          }
        }
      }
      const stickers = Array.isArray(entry.stickers)
        ? entry.stickers
            .filter(
              (s) =>
                s &&
                typeof s.id === 'string' &&
                typeof s.kind === 'string' &&
                typeof s.x === 'number' &&
                typeof s.y === 'number'
            )
            .slice(0, 60)
            .map((s) => {
              const rawRot = typeof s.rotation === 'number' && Number.isFinite(s.rotation) ? Math.round(s.rotation) : 0;
              return {
                id: s.id,
                kind: s.kind,
                x: Math.max(4, Math.min(96, s.x)),
                y: Math.max(4, Math.min(96, s.y)),
                scale:
                  typeof s.scale === 'number' && Number.isFinite(s.scale)
                    ? Math.max(0.55, Math.min(2.6, s.scale))
                    : 1,
                rotation: ((rawRot % 360) + 360) % 360,
              };
            })
        : [];
      safeArtworks[pageId] = {
        pageId,
        regionColors,
        stickers,
        autoFrame: Boolean(entry.autoFrame),
        rewardClaimed: Boolean(entry.rewardClaimed),
        updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : undefined,
      };
    }
  }
  return {
    artworks: safeArtworks,
    framedPageId: typeof raw.framedPageId === 'string' ? raw.framedPageId : null,
    artSparks: typeof raw.artSparks === 'number' && raw.artSparks >= 0 ? Math.floor(raw.artSparks) : 0,
  };
}

export function createInitialUralGemsState(): UralGemsState {
  return {
    discoveredIds: [],
    counts: {},
    claimedMilestones: [],
    masterTitleUnlocked: false,
    lastFoundGemId: null,
  };
}

export function normalizeUralGemsState(raw?: Partial<UralGemsState> | null): UralGemsState {
  if (!raw || typeof raw !== 'object') return createInitialUralGemsState();
  const discoveredIds = Array.isArray(raw.discoveredIds)
    ? Array.from(new Set(raw.discoveredIds.filter((id): id is string => typeof id === 'string')))
    : [];
  const counts: Record<string, number> = {};
  if (raw.counts && typeof raw.counts === 'object') {
    for (const [k, v] of Object.entries(raw.counts)) {
      if (typeof v === 'number' && v > 0) {
        counts[k] = Math.floor(v);
      }
    }
  }
  const claimedMilestones = Array.isArray(raw.claimedMilestones)
    ? Array.from(new Set(raw.claimedMilestones.filter((m): m is number => typeof m === 'number')))
    : [];
  return {
    discoveredIds,
    counts,
    claimedMilestones,
    masterTitleUnlocked: Boolean(raw.masterTitleUnlocked),
    lastFoundGemId: typeof raw.lastFoundGemId === 'string' ? raw.lastFoundGemId : null,
  };
}

export const STORAGE_KEY = 'arina_forest_99_nights_v1';

export const DEFAULT_PUSH_MESSAGES = [
  'Костёр скучает, Арина! Лисичка ждёт тебя на ещё одну ночь!',
  'Мудрая Сова принесла новое письмо на Доску Квестов — заглянешь?',
  'В Кристальных Шахтах заблестели свежие Уральские самоцветы!',
  'На поляне зажглись золотые светлячки — пора собрать алмазы!',
  'Оленёнок Огонёк греет лапки у костра и очень ждёт историю!',
  'В Башне Слов выросли новые облачка — построишь ещё один этаж?',
  'Парк Приключений открыл горки! Проверим скорость и внимание?',
  'Пора подкинуть дров в Костёр — скоро выйдет новый лесной друг!',
  'Загадочный Теневой Олень оставил след — загляни в Лесную Хронику.',
  'У Совиной Почты есть свежие квесты на сегодня и целую неделю!',
  'Сундук удачи в Домике Стиля уже ждёт бесплатного открытия!',
  'Кролик-изобретатель ищет помощницу в Кристальных Шахтах!',
  'Как насчёт 5 минут в Башне Слов? Сова приготовила добрые загадки.',
  'В Аква-Трассе Парка Приключений сегодня особенно весёлая волна!',
  'В Творческой Мастерской можно дораскрасить картину или сыграть мелодию на гитаре!',
  'Ещё чуть-чуть до нового самоцвета — Уральская коллекция растёт!',
  'Твой питомец соскучился по прогулке по звёздной поляне!',
  'Тройной Сундук Дня ждёт: Шахты, Башня и Парк зовут в поход!',
  'Сегодня отличный вечер для маленькой победы и пары звёздочек!',
  'Ёжик-повар уже варит лесной чай у Костра — забегай на огонёк!',
];

export const NEW_YEAR_PUSH_MESSAGES = [
  '🎄 С Новым годом, Арина! Под ёлкой у Костра тебя ждёт праздничный сюрприз!',
  '❄️ Снежинки шепчут: загляни на зимнюю поляну за подарком и самоцветами!',
  '✨ Волшебные каникулы продолжаются — зверята у ёлочки очень ждут тебя!',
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
    savedAnimals: [],
    campfireFriends: undefined,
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
      'order-ops': {attempts: 0, correct: 0},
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
    introSeen: false,
    mathForestIntroSeen: false,
    bossDefenseIntroSeen: false,
    artStudioIntroSeen: false,
    hubTourDone: false,
    welcomeGiftClaimed: false,
    ftueStage: 'mine',
    starterQuestClaimed: false,
    starterWardrobeGiftClaimed: false,
    uniquePlayDates: [todayKey],
    unlockAllLocations: false,
    artStudioUnlockedNotified: false,
    announcedUnlocks: ['sunny_warmup'],
    unlockAllModes: false,
    recentBossIds: [],
    unlockedChronicles: [],
    heroOath: undefined,
    wordTower: createInitialWordTowerState(),
    artStudio: createInitialArtStudioState(),
    uralGems: createInitialUralGemsState(),
    focusLabyrinth: createInitialFocusLabyrinthState(todayKey),
    dailyLimitEnabled: true,
    dailyLimitMinutes: DEFAULT_DAILY_LIMIT_MINUTES,
    dailyUsage: createInitialDailyUsage(todayKey),
    dailySynergy: createInitialDailySynergy(todayKey),
    bossesDefeatedCount: 0,
    bossEnragedWinCount: 0,
    seasonalTheme: 'auto',
    newYearGiftClaimed: false,
    srsFacts: {},
    weeklyLog: {},
    claimedAchievements: [],
    lastPetFeedDate: '',
    sniperWinCount: 0,
    triadCompletedCount: 0,
    sleepyEveningCount: 0,
    lastSleepyEveningDate: '',
    owlLettersReadCount: 0,
    completedGuitarMelodies: [],
    bossPowersEnabled: true,
    ...normalizeParentPasswordFields({}),
    ...normalizeParentLockFields(undefined, now.getTime()),
    stats: {
      totalProblemsSolved: 0,
      bestStreak: 0,
      expeditionsWon: 0,
      firefliesCaught: 0,
      revanchesWon: 0,
    },
  };
}

export function hasExistingProgress(state: PlayerState): boolean {
  return (
    state.nightsSurvived > 1 ||
    state.stats.totalProblemsSolved > 0 ||
    state.ownedItems.length > getDefaultOwnedIds().length
  );
}

export function getCalendarDayDiff(fromDateKey: string, toDateKey: string): number | null {
  const parse = (k: string): number | null => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(k);
    if (!m) return null;
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  };
  const a = parse(fromDateKey);
  const b = parse(toDateKey);
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86400000);
}

export function syncDailyLogin(state: PlayerState, now: Date = new Date()): PlayerState {
  const todayKey = getLocalDateKey(now);
  const wt = normalizeWordTowerState(state.wordTower);
  const fl = normalizeFocusLabyrinthState(state.focusLabyrinth, todayKey);
  const refreshed = refreshQuestsIfNeeded(state.quests, now, wt.visited, fl.visited);

  let loginStreak = state.quests.loginStreak;
  let claimedLoginDays = [...state.quests.claimedLoginDays];

  if (state.quests.lastLoginDate !== todayKey) {
    const diff = getCalendarDayDiff(state.quests.lastLoginDate, todayKey);
    if (diff === 1) {
      loginStreak = loginStreak >= 7 ? 1 : loginStreak + 1;
      if (loginStreak === 1) {
        claimedLoginDays = [];
      }
    } else if (diff === 2) {
      // Soft freeze: missing exactly 1 calendar day keeps the current streak intact
      loginStreak = Math.max(1, Math.min(7, loginStreak));
    } else {
      loginStreak = 1;
      claimedLoginDays = [];
    }
  }

  const chestReset = state.quests.chestLastDate !== todayKey;
  const uniquePlayDates = mergeUniquePlayDates(
    state.uniquePlayDates,
    [state.quests.lastLoginDate, ...Object.keys(state.weeklyLog || {})],
    todayKey
  );
  const resolvedFtueStage = resolveInitialFtueStage(state);

  return {
    ...state,
    campfireLevel: Math.max(1, state.campfireLevel ?? 1),
    campfireWoodSpent: state.campfireWoodSpent ?? 0,
    encounteredMonsters: Array.isArray(state.encounteredMonsters) ? state.encounteredMonsters : [],
    campfireFriends: Array.isArray(state.campfireFriends)
      ? state.campfireFriends.filter((id): id is string => typeof id === 'string').slice(0, 5)
      : undefined,
    ftueStage: resolvedFtueStage,
    starterQuestClaimed: Boolean(state.starterQuestClaimed),
    starterWardrobeGiftClaimed: Boolean(state.starterWardrobeGiftClaimed),
    uniquePlayDates,
    unlockAllLocations: Boolean(state.unlockAllLocations),
    artStudioUnlockedNotified: Boolean(state.artStudioUnlockedNotified),
    announcedUnlocks: Array.isArray(state.announcedUnlocks)
      ? state.announcedUnlocks
      : ['sunny_warmup'],
    unlockAllModes: state.unlockAllModes ?? false,
    recentBossIds: Array.isArray(state.recentBossIds) ? state.recentBossIds : [],
    unlockedChronicles: computeUnlockedChronicles(
      state.nightsSurvived,
      Array.isArray(state.unlockedChronicles) ? state.unlockedChronicles : []
    ),
    heroOath: typeof state.heroOath === 'string' && state.heroOath.trim() ? state.heroOath : undefined,
    wordTower: wt,
    artStudio: normalizeArtStudioState(state.artStudio),
    uralGems: normalizeUralGemsState(state.uralGems),
    focusLabyrinth: fl,
    dailyLimitEnabled: state.dailyLimitEnabled ?? true,
    dailyLimitMinutes:
      typeof state.dailyLimitMinutes === 'number' && state.dailyLimitMinutes >= 5
        ? Math.round(state.dailyLimitMinutes)
        : DEFAULT_DAILY_LIMIT_MINUTES,
    dailyUsage: normalizeDailyUsage(state.dailyUsage, todayKey),
    dailySynergy: normalizeDailySynergy(state.dailySynergy, todayKey),
    bossesDefeatedCount: Math.max(0, state.bossesDefeatedCount ?? 0),
    bossEnragedWinCount: Math.max(0, Math.floor(state.bossEnragedWinCount ?? 0)),
    seasonalTheme: normalizeSeasonalThemeSetting(state.seasonalTheme),
    newYearGiftClaimed: Boolean(state.newYearGiftClaimed),
    claimedAchievements: Array.isArray(state.claimedAchievements)
      ? Array.from(new Set(state.claimedAchievements.filter((id): id is string => typeof id === 'string')))
      : [],
    lastPetFeedDate: typeof state.lastPetFeedDate === 'string' ? state.lastPetFeedDate : '',
    sniperWinCount: Math.max(0, Math.floor(state.sniperWinCount ?? 0)),
    triadCompletedCount: Math.max(0, Math.floor(state.triadCompletedCount ?? 0)),
    sleepyEveningCount: Math.max(0, Math.floor(state.sleepyEveningCount ?? 0)),
    lastSleepyEveningDate: typeof state.lastSleepyEveningDate === 'string' ? state.lastSleepyEveningDate : '',
    owlLettersReadCount: Math.max(0, Math.floor(state.owlLettersReadCount ?? 0)),
    completedGuitarMelodies: Array.isArray(state.completedGuitarMelodies)
      ? Array.from(new Set(state.completedGuitarMelodies.filter((id): id is string => typeof id === 'string')))
      : [],
    bossPowersEnabled: state.bossPowersEnabled ?? true,
    ...normalizeParentPasswordFields(state),
    ...normalizeParentLockFields(state, now.getTime()),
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

const BACKUP_IDB_NAME = 'arina_backup_db';
const BACKUP_IDB_STORE = 'backups';
const BACKUP_IDB_KEY = 'latest';
let localStorageBootWasEmptyOrCorrupt = false;

export function wasLocalStorageEmptyOrCorruptOnBoot(): boolean {
  return localStorageBootWasEmptyOrCorrupt;
}

function openMirrorDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(BACKUP_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(BACKUP_IDB_STORE)) {
        db.createObjectStore(BACKUP_IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open failed'));
  });
}

export async function mirrorStateToIndexedDb(json: string): Promise<void> {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') return;
  try {
    const db = await openMirrorDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(BACKUP_IDB_STORE, 'readwrite');
      tx.objectStore(BACKUP_IDB_STORE).put(json, BACKUP_IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB write failed'));
    });
    db.close();
  } catch {
    // Non-blocking mirror: ignore IndexedDB errors
  }
}

export async function readStateFromIndexedDb(): Promise<string | null> {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') return null;
  try {
    const db = await openMirrorDb();
    const result = await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(BACKUP_IDB_STORE, 'readonly');
      const req = tx.objectStore(BACKUP_IDB_STORE).get(BACKUP_IDB_KEY);
      req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => reject(req.error ?? new Error('IndexedDB read failed'));
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

export function loadPlayerState(): PlayerState {
  const fallback = createInitialPlayerState();
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorageBootWasEmptyOrCorrupt = true;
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
      introSeen: parsed.introSeen ?? false,
      mathForestIntroSeen: parsed.mathForestIntroSeen ?? false,
      bossDefenseIntroSeen: parsed.bossDefenseIntroSeen ?? false,
      artStudioIntroSeen: parsed.artStudioIntroSeen ?? false,
      hubTourDone: parsed.hubTourDone ?? false,
      welcomeGiftClaimed: parsed.welcomeGiftClaimed ?? false,
      ftueStage: isValidFtueStage(parsed.ftueStage)
        ? parsed.ftueStage
        : resolveInitialFtueStage(parsed as Partial<PlayerState>),
      starterQuestClaimed: Boolean(parsed.starterQuestClaimed),
      starterWardrobeGiftClaimed: Boolean(parsed.starterWardrobeGiftClaimed),
      uniquePlayDates: mergeUniquePlayDates(
        parsed.uniquePlayDates,
        [parsed.quests?.lastLoginDate, ...Object.keys(parsed.weeklyLog || {})],
        getLocalDateKey()
      ),
      unlockAllLocations: Boolean(parsed.unlockAllLocations),
      artStudioUnlockedNotified:
        parsed.artStudioUnlockedNotified !== undefined
          ? Boolean(parsed.artStudioUnlockedNotified)
          : parsed.ftueStage === undefined &&
            isArtStudioUnlocked({
              unlockAllLocations: Boolean(parsed.unlockAllLocations),
              uniquePlayDates: mergeUniquePlayDates(
                parsed.uniquePlayDates,
                [parsed.quests?.lastLoginDate, ...Object.keys(parsed.weeklyLog || {})],
                getLocalDateKey()
              ),
              nightsSurvived: parsed.nightsSurvived ?? 1,
            }),
      announcedUnlocks: Array.isArray(parsed.announcedUnlocks)
        ? parsed.announcedUnlocks
        : undefined,
      unlockAllModes: parsed.unlockAllModes ?? false,
      recentBossIds: Array.isArray(parsed.recentBossIds) ? parsed.recentBossIds : [],
      unlockedChronicles: Array.isArray(parsed.unlockedChronicles) ? parsed.unlockedChronicles : [],
      heroOath: typeof parsed.heroOath === 'string' && parsed.heroOath.trim() ? parsed.heroOath : undefined,
      wordTower: normalizeWordTowerState(parsed.wordTower),
      artStudio: normalizeArtStudioState(parsed.artStudio),
      uralGems: normalizeUralGemsState(parsed.uralGems),
      focusLabyrinth: normalizeFocusLabyrinthState(parsed.focusLabyrinth, getLocalDateKey()),
      dailyLimitEnabled: parsed.dailyLimitEnabled ?? true,
      dailyLimitMinutes:
        typeof parsed.dailyLimitMinutes === 'number' && parsed.dailyLimitMinutes >= 5
          ? Math.round(parsed.dailyLimitMinutes)
          : DEFAULT_DAILY_LIMIT_MINUTES,
      dailyUsage: normalizeDailyUsage(parsed.dailyUsage, getLocalDateKey()),
      dailySynergy: normalizeDailySynergy(parsed.dailySynergy, getLocalDateKey()),
      bossesDefeatedCount: Math.max(0, parsed.bossesDefeatedCount ?? 0),
      bossEnragedWinCount: Math.max(0, Math.floor(parsed.bossEnragedWinCount ?? 0)),
      seasonalTheme: normalizeSeasonalThemeSetting(parsed.seasonalTheme),
      newYearGiftClaimed: Boolean(parsed.newYearGiftClaimed),
      srsFacts: normalizeSrsFacts(parsed.srsFacts),
      weeklyLog: normalizeWeeklyLog(parsed.weeklyLog, getLocalDateKey()),
      claimedAchievements: Array.isArray(parsed.claimedAchievements)
        ? Array.from(new Set(parsed.claimedAchievements.filter((id): id is string => typeof id === 'string')))
        : [],
      lastPetFeedDate: typeof parsed.lastPetFeedDate === 'string' ? parsed.lastPetFeedDate : '',
      sniperWinCount: Math.max(0, Math.floor(parsed.sniperWinCount ?? 0)),
      triadCompletedCount: Math.max(0, Math.floor(parsed.triadCompletedCount ?? 0)),
      sleepyEveningCount: Math.max(0, Math.floor(parsed.sleepyEveningCount ?? 0)),
      lastSleepyEveningDate: typeof parsed.lastSleepyEveningDate === 'string' ? parsed.lastSleepyEveningDate : '',
      owlLettersReadCount: Math.max(0, Math.floor(parsed.owlLettersReadCount ?? 0)),
      completedGuitarMelodies: Array.isArray(parsed.completedGuitarMelodies)
        ? Array.from(new Set(parsed.completedGuitarMelodies.filter((id): id is string => typeof id === 'string')))
        : [],
      bossPowersEnabled: parsed.bossPowersEnabled ?? true,
      ...normalizeParentPasswordFields(parsed),
      ...normalizeParentLockFields(parsed),
      quests: {
        ...fallback.quests,
        ...(parsed.quests || {}),
      },
      ownedItems: Array.from(
        new Set([
          ...(Array.isArray(parsed.ownedItems)
            ? [...getDefaultOwnedIds(), ...parsed.ownedItems]
            : fallback.ownedItems),
          ...(Math.max(0, Math.floor(parsed.realLifeQuests?.guitarCount ?? 0)) >= 5
            ? ['weapon_bard_guitar']
            : []),
        ])
      ),
      savedAnimals: Array.isArray(parsed.savedAnimals)
        ? parsed.savedAnimals
        : fallback.savedAnimals,
      campfireFriends: Array.isArray(parsed.campfireFriends)
        ? parsed.campfireFriends.filter((id): id is string => typeof id === 'string').slice(0, 5)
        : undefined,
      contentPacks: Array.isArray(parsed.contentPacks)
        ? parsed.contentPacks
        : fallback.contentPacks,
    };
    const synced = syncDailyLogin(merged);
    savePlayerState(synced);
    return synced;
  } catch {
    localStorageBootWasEmptyOrCorrupt = true;
    return fallback;
  }
}

export function savePlayerState(state: PlayerState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const json = JSON.stringify(state);
    window.localStorage.setItem(STORAGE_KEY, json);
    void mirrorStateToIndexedDb(json);
  } catch {
    // Ignore quota errors
  }
}

export function exportPlayerStateJson(state: PlayerState): string {
  return JSON.stringify(state, null, 2);
}

export interface ImportBackupSummary {
  nightsSurvived: number;
  diamonds: number;
  wood: number;
  friendsCount: number;
  artworksCount: number;
  ownedItemsCount: number;
}

export interface ImportBackupPreview {
  state: PlayerState;
  summary: ImportBackupSummary;
}

function buildMergedImportedState(parsed: Partial<PlayerState>): PlayerState {
  const fallback = createInitialPlayerState();
  const todayKey = getLocalDateKey();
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
    introSeen: parsed.introSeen ?? false,
    mathForestIntroSeen: parsed.mathForestIntroSeen ?? false,
    bossDefenseIntroSeen: parsed.bossDefenseIntroSeen ?? false,
    artStudioIntroSeen: parsed.artStudioIntroSeen ?? false,
    hubTourDone: parsed.hubTourDone ?? false,
    welcomeGiftClaimed: parsed.welcomeGiftClaimed ?? false,
    ftueStage: isValidFtueStage(parsed.ftueStage)
      ? parsed.ftueStage
      : resolveInitialFtueStage(parsed as Partial<PlayerState>),
    starterQuestClaimed: Boolean(parsed.starterQuestClaimed),
    starterWardrobeGiftClaimed: Boolean(parsed.starterWardrobeGiftClaimed),
    uniquePlayDates: mergeUniquePlayDates(
      parsed.uniquePlayDates,
      [parsed.quests?.lastLoginDate, ...Object.keys(parsed.weeklyLog || {})],
      todayKey
    ),
    unlockAllLocations: Boolean(parsed.unlockAllLocations),
    artStudioUnlockedNotified:
      parsed.artStudioUnlockedNotified !== undefined
        ? Boolean(parsed.artStudioUnlockedNotified)
        : parsed.ftueStage === undefined &&
          isArtStudioUnlocked({
            unlockAllLocations: Boolean(parsed.unlockAllLocations),
            uniquePlayDates: mergeUniquePlayDates(
              parsed.uniquePlayDates,
              [parsed.quests?.lastLoginDate, ...Object.keys(parsed.weeklyLog || {})],
              todayKey
            ),
            nightsSurvived: parsed.nightsSurvived ?? 1,
          }),
    announcedUnlocks: Array.isArray(parsed.announcedUnlocks)
      ? parsed.announcedUnlocks
      : undefined,
    unlockAllModes: parsed.unlockAllModes ?? false,
    recentBossIds: Array.isArray(parsed.recentBossIds) ? parsed.recentBossIds : [],
    unlockedChronicles: Array.isArray(parsed.unlockedChronicles) ? parsed.unlockedChronicles : [],
    heroOath: typeof parsed.heroOath === 'string' && parsed.heroOath.trim() ? parsed.heroOath : undefined,
    wordTower: normalizeWordTowerState(parsed.wordTower),
    artStudio: normalizeArtStudioState(parsed.artStudio),
    uralGems: normalizeUralGemsState(parsed.uralGems),
    focusLabyrinth: normalizeFocusLabyrinthState(parsed.focusLabyrinth, todayKey),
    dailyLimitEnabled: parsed.dailyLimitEnabled ?? true,
    dailyLimitMinutes:
      typeof parsed.dailyLimitMinutes === 'number' && parsed.dailyLimitMinutes >= 5
        ? Math.round(parsed.dailyLimitMinutes)
        : DEFAULT_DAILY_LIMIT_MINUTES,
    dailyUsage: normalizeDailyUsage(parsed.dailyUsage, todayKey),
    dailySynergy: normalizeDailySynergy(parsed.dailySynergy, todayKey),
    bossesDefeatedCount: Math.max(0, parsed.bossesDefeatedCount ?? 0),
    bossEnragedWinCount: Math.max(0, Math.floor(parsed.bossEnragedWinCount ?? 0)),
    seasonalTheme: normalizeSeasonalThemeSetting(parsed.seasonalTheme),
    newYearGiftClaimed: Boolean(parsed.newYearGiftClaimed),
    srsFacts: normalizeSrsFacts(parsed.srsFacts),
    weeklyLog: normalizeWeeklyLog(parsed.weeklyLog, todayKey),
    claimedAchievements: Array.isArray(parsed.claimedAchievements)
      ? Array.from(new Set(parsed.claimedAchievements.filter((id): id is string => typeof id === 'string')))
      : [],
    lastPetFeedDate: typeof parsed.lastPetFeedDate === 'string' ? parsed.lastPetFeedDate : '',
    sniperWinCount: Math.max(0, Math.floor(parsed.sniperWinCount ?? 0)),
    triadCompletedCount: Math.max(0, Math.floor(parsed.triadCompletedCount ?? 0)),
    sleepyEveningCount: Math.max(0, Math.floor(parsed.sleepyEveningCount ?? 0)),
    lastSleepyEveningDate: typeof parsed.lastSleepyEveningDate === 'string' ? parsed.lastSleepyEveningDate : '',
    owlLettersReadCount: Math.max(0, Math.floor(parsed.owlLettersReadCount ?? 0)),
    completedGuitarMelodies: Array.isArray(parsed.completedGuitarMelodies)
      ? Array.from(new Set(parsed.completedGuitarMelodies.filter((id): id is string => typeof id === 'string')))
      : [],
    bossPowersEnabled: parsed.bossPowersEnabled ?? true,
    ...normalizeParentPasswordFields(parsed),
    ...normalizeParentLockFields(parsed),
    birthdayDate: normalizeBirthdayDate(parsed.birthdayDate),
    lastBirthdayClaimedYear:
      typeof parsed.lastBirthdayClaimedYear === 'number' &&
      Number.isFinite(parsed.lastBirthdayClaimedYear)
        ? Math.floor(parsed.lastBirthdayClaimedYear)
        : undefined,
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
    campfireFriends: Array.isArray(parsed.campfireFriends)
      ? parsed.campfireFriends.filter((id): id is string => typeof id === 'string').slice(0, 5)
      : undefined,
    contentPacks: Array.isArray(parsed.contentPacks)
      ? parsed.contentPacks
      : fallback.contentPacks,
  };
  return syncDailyLogin(merged);
}

export function previewPlayerStateJson(jsonStr: string): ImportBackupPreview | null {
  try {
    const parsed = JSON.parse(jsonStr) as Partial<PlayerState>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.diamonds !== 'number' ||
      !Number.isFinite(parsed.diamonds) ||
      typeof parsed.nightsSurvived !== 'number' ||
      !Number.isFinite(parsed.nightsSurvived)
    ) {
      return null;
    }
    const synced = buildMergedImportedState(parsed);
    return {
      state: synced,
      summary: {
        nightsSurvived: synced.nightsSurvived,
        diamonds: synced.diamonds,
        wood: synced.wood,
        friendsCount: synced.savedAnimals.length,
        artworksCount: Object.keys(synced.artStudio?.artworks ?? {}).length,
        ownedItemsCount: synced.ownedItems.length,
      },
    };
  } catch {
    return null;
  }
}

export function importPlayerStateJson(jsonStr: string): PlayerState | null {
  const preview = previewPlayerStateJson(jsonStr);
  if (!preview) return null;
  savePlayerState(preview.state);
  return preview.state;
}
