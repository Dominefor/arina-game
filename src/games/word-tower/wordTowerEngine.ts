import type {WordTowerMechanic, WordTowerState} from '../../types/game';
import {
  ROOM_SCENE_CATALOG,
  TOWER_DECOR_CATALOG,
  type RoomSceneId,
  type TowerDecorItem,
  getDecorUnlockedByFloor,
  getRoomSceneLabel,
} from './content/decorCatalog';
import {WORD_BANK_BY_MECHANIC, type WordTowerTask} from './content/wordBank';

export interface MechanicDescriptor {
  id: WordTowerMechanic;
  title: string;
  shortTitle: string;
  description: string;
  unlockFloor: number;
  emoji: string;
  accent: string;
}

export const WORD_TOWER_MECHANICS: MechanicDescriptor[] = [
  {
    id: 'missing-letter',
    title: 'Буква-Ключ',
    shortTitle: 'Буква',
    description: 'Вставь пропущенную букву по правилу орфографии',
    unlockFloor: 1,
    emoji: '🔑',
    accent: '#f59e0b',
  },
  {
    id: 'find-error',
    title: 'Сыщик Ошибок',
    shortTitle: 'Сыщик',
    description: 'Найди слово с опечаткой среди трёх похожих карточек',
    unlockFloor: 3,
    emoji: '🔍',
    accent: '#f472b6',
  },
  {
    id: 'build-word',
    title: 'Собери Слово',
    shortTitle: 'Слоги',
    description: 'Сложи целое слово из рассыпанных слогов по подсказке',
    unlockFloor: 6,
    emoji: '🧩',
    accent: '#a78bfa',
  },
  {
    id: 'match-pairs',
    title: 'Пары-Магниты',
    shortTitle: 'Пары',
    description: 'Соедини синонимы и антонимы по смыслу',
    unlockFloor: 10,
    emoji: '🧲',
    accent: '#38bdf8',
  },
  {
    id: 'stress-accent',
    title: 'Звонкое Ударение',
    shortTitle: 'Ударение',
    description: 'Выбери, на какой слог правильно падает ударение',
    unlockFloor: 15,
    emoji: '🔔',
    accent: '#34d399',
  },
];

export const NORMAL_FLOOR_BRICKS = 5;
export const MID_TIER_FLOOR_BRICKS = 7;
export const HIGH_TIER_FLOOR_BRICKS = 10;
export const RECENT_WORD_IDS_LIMIT = 95;
export const DAILY_AMBIENT_DIAMOND_LIMIT = 5;

export function pushRecentWordIds(
  recentIds: readonly string[],
  newId: string,
  limit = RECENT_WORD_IDS_LIMIT
): string[] {
  return [newId, ...recentIds.filter((id) => id !== newId)].slice(0, Math.max(1, limit));
}

export function getTaskWordKey(task: WordTowerTask): string {
  if (task.mechanic === 'missing-letter') return task.fullWord.toLowerCase();
  if (task.mechanic === 'find-error') return task.correctedWord.toLowerCase();
  if (task.mechanic === 'build-word') return task.targetWord.toLowerCase();
  if (task.mechanic === 'stress-accent') return task.plainWord.toLowerCase();
  return `${task.pairs[0].left.toLowerCase()}-${task.pairs[0].right.toLowerCase()}`;
}

export const REWARD_BRICK_CLEAN = 2;
export const REWARD_BRICK_FIXED = 1;
export const REWARD_FLOOR_DIAMONDS = 15;
export const REWARD_FLOOR_WOOD = 1;
export const REWARD_MID_FLOOR_DIAMONDS = 20;
export const REWARD_HIGH_FLOOR_DIAMONDS = 28;
export const REWARD_WIND_FLOOR_DIAMONDS = 25;
export const REWARD_WIND_FLOOR_WOOD = 2;

export function createInitialWordTowerState(): WordTowerState {
  const starterDecor = getDecorUnlockedByFloor(0);
  return {
    visited: false,
    floor: 1,
    highestFloor: 0,
    decorUnlocked: starterDecor,
    decorEnabled: [...starterDecor],
    bestCombo: 0,
    completedWordsCount: 0,
    totalAttempts: 0,
    correctFirstTry: 0,
    recentTaskIds: [],
    topicStats: {},
    mechanicStats: {
      'missing-letter': {attempts: 0, correct: 0},
      'find-error': {attempts: 0, correct: 0},
      'build-word': {attempts: 0, correct: 0},
      'match-pairs': {attempts: 0, correct: 0},
      'stress-accent': {attempts: 0, correct: 0},
    },
    unlockAllMechanics: false,
    announcedMechanics: ['missing-letter'],
    wordTowerIntroSeen: false,
    ambientDateKey: '',
    ambientCaughtToday: 0,
    ambientCaughtTotal: 0,
    cleanFloorsCount: 0,
  };
}

export function normalizeWordTowerState(raw?: Partial<WordTowerState>): WordTowerState {
  const base = createInitialWordTowerState();
  if (!raw || typeof raw !== 'object') return base;
  const highestFloor = Math.max(0, Number(raw.highestFloor ?? 0) || 0);
  const autoDecor = getDecorUnlockedByFloor(highestFloor);
  const decorUnlocked = Array.from(
    new Set([...autoDecor, ...(Array.isArray(raw.decorUnlocked) ? raw.decorUnlocked : [])])
  );
  const validEnabled = Array.isArray(raw.decorEnabled)
    ? raw.decorEnabled.filter((id) => decorUnlocked.includes(id))
    : [...decorUnlocked];
  return {
    visited: Boolean(raw.visited),
    floor: Math.max(1, Number(raw.floor ?? highestFloor + 1) || 1),
    highestFloor,
    decorUnlocked,
    decorEnabled: validEnabled,
    bestCombo: Math.max(0, Number(raw.bestCombo ?? 0) || 0),
    completedWordsCount: Math.max(0, Number(raw.completedWordsCount ?? 0) || 0),
    totalAttempts: Math.max(0, Number(raw.totalAttempts ?? 0) || 0),
    correctFirstTry: Math.max(0, Number(raw.correctFirstTry ?? 0) || 0),
    recentTaskIds: Array.isArray(raw.recentTaskIds) ? raw.recentTaskIds.slice(0, 100) : [],
    topicStats: raw.topicStats && typeof raw.topicStats === 'object' ? {...raw.topicStats} : {},
    mechanicStats: {
      ...base.mechanicStats,
      ...(raw.mechanicStats && typeof raw.mechanicStats === 'object' ? raw.mechanicStats : {}),
    },
    unlockAllMechanics: Boolean(raw.unlockAllMechanics),
    announcedMechanics: Array.isArray(raw.announcedMechanics)
      ? Array.from(new Set(['missing-letter' as WordTowerMechanic, ...raw.announcedMechanics]))
      : ['missing-letter'],
    wordTowerIntroSeen: Boolean(raw.wordTowerIntroSeen),
    ambientDateKey: typeof raw.ambientDateKey === 'string' ? raw.ambientDateKey : '',
    ambientCaughtToday: Math.max(0, Number(raw.ambientCaughtToday ?? 0) || 0),
    ambientCaughtTotal: Math.max(
      Math.max(0, Number(raw.ambientCaughtToday ?? 0) || 0),
      Math.max(0, Number(raw.ambientCaughtTotal ?? 0) || 0)
    ),
    cleanFloorsCount: Math.max(0, Number(raw.cleanFloorsCount ?? 0) || 0),
  };
}

export function isWindGustFloor(floor: number): boolean {
  return floor > 0 && floor % 5 === 0;
}

/**
 * Floors 1-7: 5 bricks
 * Floors 8-15: 7 bricks
 * Floors 16+: 10 bricks
 */
export function getFloorTargetBricks(floor: number): number {
  const f = Math.max(1, floor);
  if (f >= 16) return HIGH_TIER_FLOOR_BRICKS;
  if (f >= 8) return MID_TIER_FLOOR_BRICKS;
  return NORMAL_FLOOR_BRICKS;
}

export function getUnlockedMechanics(
  wt: Pick<WordTowerState, 'floor' | 'unlockAllMechanics'>
): WordTowerMechanic[] {
  if (wt.unlockAllMechanics) {
    return WORD_TOWER_MECHANICS.map((m) => m.id);
  }
  return WORD_TOWER_MECHANICS.filter((m) => wt.floor >= m.unlockFloor).map((m) => m.id);
}

export function getMechanicDescriptor(id: WordTowerMechanic): MechanicDescriptor {
  return WORD_TOWER_MECHANICS.find((m) => m.id === id) ?? WORD_TOWER_MECHANICS[0];
}

export function getBrickRewardDiamonds(hadMistake: boolean, floor = 1): number {
  if (floor >= 8) {
    return REWARD_BRICK_FIXED;
  }
  return hadMistake ? REWARD_BRICK_FIXED : REWARD_BRICK_CLEAN;
}

export function getFloorCompletionReward(floor: number): {
  diamonds: number;
  wood: number;
  isWindGust: boolean;
} {
  const f = Math.max(1, floor);
  const wind = isWindGustFloor(f);
  if (f >= 16) {
    return {
      diamonds: REWARD_HIGH_FLOOR_DIAMONDS,
      wood: 2,
      isWindGust: wind,
    };
  }
  if (f >= 8) {
    return {
      diamonds: REWARD_MID_FLOOR_DIAMONDS,
      wood: 2,
      isWindGust: wind,
    };
  }
  return {
    diamonds: wind ? REWARD_WIND_FLOOR_DIAMONDS : REWARD_FLOOR_DIAMONDS,
    wood: wind ? REWARD_WIND_FLOOR_WOOD : REWARD_FLOOR_WOOD,
    isWindGust: wind,
  };
}

export function recordAmbientEventCatch(
  wt: WordTowerState,
  todayKey: string,
  maxDaily = DAILY_AMBIENT_DIAMOND_LIMIT
): {
  nextWt: WordTowerState;
  awardedDiamonds: number;
  caughtToday: number;
} {
  const prevCount = wt.ambientDateKey === todayKey ? Math.max(0, wt.ambientCaughtToday ?? 0) : 0;
  const awardedDiamonds = prevCount < maxDaily ? 1 : 0;
  const caughtToday = prevCount + 1;
  const prevTotal = Math.max(prevCount, wt.ambientCaughtTotal ?? 0);
  return {
    nextWt: {
      ...wt,
      ambientDateKey: todayKey,
      ambientCaughtToday: caughtToday,
      ambientCaughtTotal: prevTotal + 1,
    },
    awardedDiamonds,
    caughtToday,
  };
}

export function getNewlyUnlockedDecor(
  prevHighestFloor: number,
  nextHighestFloor: number,
  existingUnlocked: string[]
): TowerDecorItem[] {
  return TOWER_DECOR_CATALOG.filter(
    (item) =>
      item.unlockFloor > prevHighestFloor &&
      item.unlockFloor <= nextHighestFloor &&
      !existingUnlocked.includes(item.id)
  );
}

export function getNextDecorTarget(
  highestCompletedFloor: number,
  decorUnlocked: string[] = []
): TowerDecorItem | null {
  const upcoming = TOWER_DECOR_CATALOG.find(
    (item) => item.unlockFloor > highestCompletedFloor && !decorUnlocked.includes(item.id)
  );
  return upcoming ?? null;
}

export function getWordTowerAccuracy(wt: WordTowerState): number | null {
  if (wt.totalAttempts <= 0) return null;
  return Math.round((wt.correctFirstTry / wt.totalAttempts) * 100);
}

export function getTopicBreakdown(
  wt: WordTowerState
): {
  strongest: Array<{topic: string; pct: number; attempts: number}>;
  tricky: Array<{topic: string; pct: number; attempts: number}>;
} {
  const entries = Object.entries(wt.topicStats)
    .filter(([, st]) => st.attempts > 0)
    .map(([topic, st]) => ({
      topic,
      pct: Math.round((st.correct / st.attempts) * 100),
      attempts: st.attempts,
    }));
  const sortedAsc = [...entries].sort((a, b) => a.pct - b.pct || b.attempts - a.attempts);
  const sortedDesc = [...entries].sort((a, b) => b.pct - a.pct || b.attempts - a.attempts);
  return {
    tricky: sortedAsc.filter((e) => e.pct < 80).slice(0, 3),
    strongest: sortedDesc.filter((e) => e.pct >= 80).slice(0, 3),
  };
}

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates tasks for a floor (5 for floors 1-7, 7 for floors 8-15, 10 for floors 16+)
 * or for a dedicated single-mechanic training session.
 * Strongly avoids tasks present in recentTaskIds and avoids duplicate words inside a floor.
 */
export function buildFloorTasks(
  wt: WordTowerState,
  options?: {
    focusMechanic?: WordTowerMechanic | 'mix';
    floorOverride?: number;
    countOverride?: number;
    avoidIds?: Iterable<string>;
    rng?: () => number;
  }
): WordTowerTask[] {
  const rng = options?.rng ?? Math.random;
  const floor = options?.floorOverride ?? wt.floor;
  const count = options?.countOverride ?? getFloorTargetBricks(floor);
  const unlocked = getUnlockedMechanics(wt);
  const focus = options?.focusMechanic ?? 'mix';

  const mechanicSequence: WordTowerMechanic[] = [];
  if (focus !== 'mix' && unlocked.includes(focus)) {
    for (let i = 0; i < count; i++) mechanicSequence.push(focus);
  } else {
    const newlyAvailable = WORD_TOWER_MECHANICS.find(
      (m) => m.unlockFloor === floor && unlocked.includes(m.id)
    );
    if (newlyAvailable && floor > 1) {
      mechanicSequence.push(newlyAvailable.id);
    }
    const pool = unlocked.length > 0 ? unlocked : (['missing-letter'] as WordTowerMechanic[]);
    while (mechanicSequence.length < count) {
      const prevMech = mechanicSequence[mechanicSequence.length - 1];
      const diverse = pool.length > 1 ? pool.filter((m) => m !== prevMech) : pool;
      const pick = diverse[Math.floor(rng() * diverse.length)];
      mechanicSequence.push(pick);
    }
    const shuffledSeq = shuffleArray(mechanicSequence, rng);
    mechanicSequence.splice(0, mechanicSequence.length, ...shuffledSeq);
  }

  const recentSet = new Set<string>(wt.recentTaskIds);
  if (options?.avoidIds) {
    for (const id of options.avoidIds) recentSet.add(id);
  }
  const chosenIds = new Set<string>();
  const chosenWords = new Set<string>();
  const tasks: WordTowerTask[] = [];
  const preferHard = floor >= 10;

  for (let i = 0; i < mechanicSequence.length; i++) {
    const mech = mechanicSequence[i];
    const bank = WORD_BANK_BY_MECHANIC[mech];
    const freshDistinctWord = bank.filter(
      (t) =>
        !recentSet.has(t.id) &&
        !chosenIds.has(t.id) &&
        !chosenWords.has(getTaskWordKey(t))
    );
    const fresh = bank.filter((t) => !recentSet.has(t.id) && !chosenIds.has(t.id));
    const distinctWordFallback = bank.filter(
      (t) => !chosenIds.has(t.id) && !chosenWords.has(getTaskWordKey(t))
    );
    const fallback = bank.filter((t) => !chosenIds.has(t.id));

    let pool =
      freshDistinctWord.length > 0
        ? freshDistinctWord
        : fresh.length > 0
        ? fresh
        : distinctWordFallback.length > 0
        ? distinctWordFallback
        : fallback.length > 0
        ? fallback
        : bank;

    if (preferHard) {
      const challengePool = pool.filter((t) => t.difficulty === 'challenge');
      if (challengePool.length > 0 && rng() < 0.68) {
        pool = challengePool;
      }
    }

    const picked = pool[Math.floor(rng() * pool.length)];
    chosenIds.add(picked.id);
    chosenWords.add(getTaskWordKey(picked));
    tasks.push(picked);
  }

  return tasks;
}

export function getNewlyUnlockedMechanics(wt: WordTowerState): MechanicDescriptor[] {
  if (wt.unlockAllMechanics) return [];
  const announced = new Set(wt.announcedMechanics ?? ['missing-letter']);
  return WORD_TOWER_MECHANICS.filter((m) => wt.floor >= m.unlockFloor && !announced.has(m.id));
}

export function toggleDecorItem(wt: WordTowerState, decorId: string): WordTowerState {
  if (!wt.decorUnlocked.includes(decorId)) return wt;
  const enabled = wt.decorEnabled.includes(decorId)
    ? wt.decorEnabled.filter((id) => id !== decorId)
    : [...wt.decorEnabled, decorId];
  return {
    ...wt,
    decorEnabled: enabled,
  };
}

export type SkyBiomeId = 'sunset' | 'lilac' | 'starry' | 'aurora' | 'cosmos';

export interface SkyBiomeConfig {
  id: SkyBiomeId;
  label: string;
  gradient: string;
  cloudColor: string;
  starsOpacity: number;
  showPines: boolean;
  showMoon: boolean;
  showAurora: boolean;
  showPlanets: boolean;
  hillFar: string;
  hillNear: string;
}

export function getSkyBiomeForFloor(floor: number): SkyBiomeConfig {
  const f = Math.max(1, floor);
  if (f <= 4) {
    return {
      id: 'sunset',
      label: 'Медовый закат',
      gradient: 'linear-gradient(180deg, #321b54 0%, #6b346c 42%, #c96f6b 76%, #f4b26a 100%)',
      cloudColor: 'rgba(255, 237, 213, 0.34)',
      starsOpacity: 0.45,
      showPines: true,
      showMoon: true,
      showAurora: false,
      showPlanets: false,
      hillFar: '#4c265c',
      hillNear: '#271738',
    };
  }
  if (f <= 9) {
    return {
      id: 'lilac',
      label: 'Сиреневые облака',
      gradient: 'linear-gradient(180deg, #2b1d5e 0%, #5b3a8e 48%, #a66fb5 82%, #e6b8d8 100%)',
      cloudColor: 'rgba(243, 232, 255, 0.42)',
      starsOpacity: 0.65,
      showPines: false,
      showMoon: true,
      showAurora: false,
      showPlanets: false,
      hillFar: '#432c75',
      hillNear: '#28194a',
    };
  }
  if (f <= 19) {
    return {
      id: 'starry',
      label: 'Звёздная ночь',
      gradient: 'linear-gradient(180deg, #0d1236 0%, #1d2260 52%, #372d78 88%, #4c3b8a 100%)',
      cloudColor: 'rgba(199, 210, 254, 0.2)',
      starsOpacity: 1,
      showPines: false,
      showMoon: true,
      showAurora: false,
      showPlanets: false,
      hillFar: '#1e1b4b',
      hillNear: '#131032',
    };
  }
  if (f <= 34) {
    return {
      id: 'aurora',
      label: 'Полярное сияние',
      gradient: 'linear-gradient(180deg, #07192b 0%, #113a4d 45%, #1d5762 78%, #2e2f6e 100%)',
      cloudColor: 'rgba(167, 243, 208, 0.16)',
      starsOpacity: 0.95,
      showPines: false,
      showMoon: true,
      showAurora: true,
      showPlanets: false,
      hillFar: '#0f2f45',
      hillNear: '#0b1e30',
    };
  }
  return {
    id: 'cosmos',
    label: 'Сказочный космос',
    gradient: 'linear-gradient(180deg, #050516 0%, #120d36 48%, #2b1457 86%, #451e6e 100%)',
    cloudColor: 'rgba(216, 180, 254, 0.16)',
    starsOpacity: 1,
    showPines: false,
    showMoon: false,
    showAurora: true,
    showPlanets: true,
    hillFar: '#1b1140',
    hillNear: '#0e0824',
  };
}

export interface TowerFloorPalette {
  id: string;
  wallTop: string;
  wallBottom: string;
  brickAlt: string;
  trim: string;
  stroke: string;
  roofMain: string;
  roofShade: string;
  balcony: string;
  flowerColor: string;
  hasIvy: boolean;
}

const FLOOR_PALETTES: TowerFloorPalette[] = [
  {
    id: 'sandstone',
    wallTop: '#f6d5b0',
    wallBottom: '#db9e6e',
    brickAlt: '#cf8c5c',
    trim: '#fde68a',
    stroke: '#5b3319',
    roofMain: '#6d28d9',
    roofShade: '#4c1d95',
    balcony: '#92400e',
    flowerColor: '#fb7185',
    hasIvy: true,
  },
  {
    id: 'honey-wood',
    wallTop: '#f0dfbe',
    wallBottom: '#cfb082',
    brickAlt: '#be9a6b',
    trim: '#fed7aa',
    stroke: '#593d20',
    roofMain: '#7c2d6e',
    roofShade: '#581c4f',
    balcony: '#78350f',
    flowerColor: '#facc15',
    hasIvy: false,
  },
  {
    id: 'lavender-stone',
    wallTop: '#e7d7f4',
    wallBottom: '#bfa1d8',
    brickAlt: '#aa89c6',
    trim: '#fef08a',
    stroke: '#43255f',
    roofMain: '#1e3a8a',
    roofShade: '#172554',
    balcony: '#5b21b6',
    flowerColor: '#f9a8d4',
    hasIvy: true,
  },
  {
    id: 'mint-brick',
    wallTop: '#d7ebe2',
    wallBottom: '#9fc5b6',
    brickAlt: '#87b0a0',
    trim: '#fef3c7',
    stroke: '#1e463a',
    roofMain: '#9a3412',
    roofShade: '#7c2d12',
    balcony: '#065f46',
    flowerColor: '#c4b5fd',
    hasIvy: true,
  },
  {
    id: 'dusty-rose',
    wallTop: '#f8d7da',
    wallBottom: '#d99aa5',
    brickAlt: '#c4838f',
    trim: '#fef08a',
    stroke: '#5c2635',
    roofMain: '#4338ca',
    roofShade: '#312e81',
    balcony: '#831843',
    flowerColor: '#67e8f9',
    hasIvy: false,
  },
  {
    id: 'starry-sapphire',
    wallTop: '#cfe2f7',
    wallBottom: '#89add6',
    brickAlt: '#7599c4',
    trim: '#fde68a',
    stroke: '#1e3a5f',
    roofMain: '#7e22ce',
    roofShade: '#581c87',
    balcony: '#1e40af',
    flowerColor: '#fda4af',
    hasIvy: false,
  },
];

export function getFloorPaletteIndex(floorNumber: number): number {
  const f = Math.max(1, floorNumber);
  return (f - 1) % FLOOR_PALETTES.length;
}

export function getFloorPalette(floorNumber: number): TowerFloorPalette {
  return FLOOR_PALETTES[getFloorPaletteIndex(floorNumber)];
}

/**
 * Deterministically assigns 2 distinct window mini-scenes per floor from the 32-scene pool
 * such that no adjacent floors (floor-1, floor, floor+1) ever share the same scene.
 */
export function getFloorWindowScenes(
  floorNumber: number,
  options?: {
    hasFramedArt?: boolean;
    framedArtTitle?: string;
    artFloor?: number;
  }
): {
  left: RoomSceneId;
  right: RoomSceneId;
  hasArtFrame: boolean;
  summaryText: string;
} {
  const f = Math.max(1, floorNumber);
  const totalScenes = ROOM_SCENE_CATALOG.length; // 32 (divisible by 2 -> 16 completely disjoint pairs)
  const pairCount = Math.floor(totalScenes / 2); // 16 pairs
  // Step by 5 (coprime to 16) so consecutive floors jump cleanly across all 32 scenes without adjacent repeats!
  const pairIndex = ((f - 1) * 5) % pairCount;
  const leftIdx = pairIndex * 2;
  const rightIdx = (pairIndex * 2 + 1) % totalScenes;
  const left = ROOM_SCENE_CATALOG[leftIdx].id;
  const right = ROOM_SCENE_CATALOG[rightIdx].id;

  const artFloor = options?.artFloor ?? 1;
  const hasArtFrame = Boolean(options?.hasFramedArt && f === artFloor);
  const leftLabel = getRoomSceneLabel(left);
  const rightLabel = getRoomSceneLabel(right);
  const summaryText = hasArtFrame
    ? `${leftLabel}, ${rightLabel} и картина «${options?.framedArtTitle ?? 'из Мастерской'}»`
    : `${leftLabel} и ${rightLabel}`;

  return {
    left,
    right,
    hasArtFrame,
    summaryText,
  };
}

export interface RuleTextSegment {
  text: string;
  highlight: boolean;
}

/**
 * Splits a rule string into normal and highlighted segments,
 * emphasizing words with uppercase stressed/check letters (e.g., "пОле", "пОляна").
 */
export function splitRuleHighlights(rule: string): RuleTextSegment[] {
  const tokens = rule.split(/(\s+)/);
  return tokens.map((tok) => {
    const clean = tok.replace(/[.,!?:;«»"'()—–-]/g, '');
    const hasInnerUpper = clean.length >= 2 && /[А-ЯЁ]/.test(clean.slice(1));
    return {
      text: tok,
      highlight: hasInnerUpper,
    };
  });
}
