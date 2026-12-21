import type {
  FocusLabyrinthState,
  FocusRuleKind,
  FocusRuleStat,
  FocusTubeId,
} from '../../types/game';

export const GATES_PER_RUN = 8;

export type FocusTrailStyle =
  | 'foam'
  | 'bubbles'
  | 'seeds'
  | 'sparkles'
  | 'stars'
  | 'frost'
  | 'rainbow'
  | 'flames'
  | 'leaves';

export interface FocusTubeDef {
  id: FocusTubeId;
  name: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockStage?: number;
  priceDiamonds?: number;
  unlockCombo?: number;
  colors: [string, string, string];
  badge: string;
  trailStyle: FocusTrailStyle;
}

export const FOCUS_TUBES: FocusTubeDef[] = [
  {
    id: 'orange_ring',
    name: 'Классический круг',
    rarity: 'common',
    unlockStage: 1,
    colors: ['#fb923c', '#f97316', '#ffffff'],
    badge: 'Старт',
    trailStyle: 'foam',
  },
  {
    id: 'yellow_duck',
    name: 'Жёлтая Уточка',
    rarity: 'common',
    unlockStage: 2,
    colors: ['#fde047', '#facc15', '#fb923c'],
    badge: 'Этап 2',
    trailStyle: 'bubbles',
  },
  {
    id: 'watermelon_slice',
    name: 'Арбузная Долька',
    rarity: 'common',
    unlockStage: 4,
    colors: ['#fb7185', '#22c55e', '#15803d'],
    badge: 'Этап 4',
    trailStyle: 'seeds',
  },
  {
    id: 'pink_flamingo',
    name: 'Розовый Фламинго',
    rarity: 'rare',
    unlockStage: 6,
    colors: ['#f472b6', '#ec4899', '#fbcfe8'],
    badge: 'Этап 6',
    trailStyle: 'sparkles',
  },
  {
    id: 'strawberry_lime',
    name: 'Клубничный Лайм',
    rarity: 'rare',
    priceDiamonds: 160,
    colors: ['#f43f5e', '#84cc16', '#fef08a'],
    badge: '160 💎',
    trailStyle: 'bubbles',
  },
  {
    id: 'star_donut',
    name: 'Звёздный Пончик',
    rarity: 'rare',
    unlockStage: 8,
    colors: ['#c084fc', '#f472b6', '#fde047'],
    badge: 'Этап 8',
    trailStyle: 'stars',
  },
  {
    id: 'aqua_wave',
    name: 'Бирюзовая Волна',
    rarity: 'rare',
    priceDiamonds: 220,
    colors: ['#22d3ee', '#0ea5e9', '#a5f3fc'],
    badge: '220 💎',
    trailStyle: 'foam',
  },
  {
    id: 'rainbow_turtle',
    name: 'Радужная Черепашка',
    rarity: 'epic',
    unlockStage: 11,
    colors: ['#34d399', '#38bdf8', '#facc15'],
    badge: 'Этап 11',
    trailStyle: 'rainbow',
  },
  {
    id: 'mint_cat',
    name: 'Мятный Котик-Плот',
    rarity: 'epic',
    priceDiamonds: 320,
    colors: ['#6ee7b7', '#2dd4bf', '#fbcfe8'],
    badge: '320 💎',
    trailStyle: 'sparkles',
  },
  {
    id: 'cloud_raft',
    name: 'Облачный Плот',
    rarity: 'epic',
    unlockStage: 14,
    colors: ['#e0f2fe', '#bae6fd', '#fde68a'],
    badge: 'Этап 14',
    trailStyle: 'foam',
  },
  {
    id: 'fox_boat',
    name: 'Лисичка-Лодка',
    rarity: 'epic',
    priceDiamonds: 420,
    colors: ['#fb923c', '#ea580c', '#fef3c7'],
    badge: '420 💎',
    trailStyle: 'leaves',
  },
  {
    id: 'ice_snowflake',
    name: 'Ледяная Снежинка',
    rarity: 'epic',
    unlockCombo: 10,
    colors: ['#7dd3fc', '#38bdf8', '#e0f2fe'],
    badge: 'Комбо ×10',
    trailStyle: 'frost',
  },
  {
    id: 'neon_shark',
    name: 'Неоновая Акула',
    rarity: 'epic',
    priceDiamonds: 520,
    colors: ['#22d3ee', '#3b82f6', '#e879f9'],
    badge: '520 💎',
    trailStyle: 'bubbles',
  },
  {
    id: 'unicorn_glider',
    name: 'Единорог-Глайдер',
    rarity: 'legendary',
    unlockStage: 18,
    colors: ['#f9a8d4', '#c084fc', '#fde047'],
    badge: 'Этап 18',
    trailStyle: 'rainbow',
  },
  {
    id: 'cosmic_comet',
    name: 'Космическая Комета',
    rarity: 'legendary',
    priceDiamonds: 680,
    colors: ['#6366f1', '#a855f7', '#fde047'],
    badge: '680 💎',
    trailStyle: 'stars',
  },
  {
    id: 'golden_dragon',
    name: 'Золотой Дракон 99 Ночей',
    rarity: 'legendary',
    unlockStage: 25,
    priceDiamonds: 950,
    colors: ['#fbbf24', '#f97316', '#fef08a'],
    badge: 'Этап 25 / 950 💎',
    trailStyle: 'flames',
  },
];

export const FOCUS_RULE_ORDER: FocusRuleKind[] = [
  'color-shape',
  'stroop',
  'numbers',
  'words',
  'memory',
  'double-rule',
];

export interface FocusRuleMeta {
  kind: FocusRuleKind;
  label: string;
  shortLabel: string;
  icon: string;
  unlockStage: number;
  description: string;
}

export const FOCUS_RULE_META: Record<FocusRuleKind, FocusRuleMeta> = {
  'color-shape': {
    kind: 'color-shape',
    label: 'Цвет и Форма',
    shortLabel: 'Цвет/Форма',
    icon: '🔷',
    unlockStage: 1,
    description: 'Ищи нужную фигуру и цвет или обходи лишнее',
  },
  stroop: {
    kind: 'stroop',
    label: 'Эффект Струпа',
    shortLabel: 'Струп',
    icon: '🎨',
    unlockStage: 3,
    description: 'Читай слово или смотри только на цвет букв!',
  },
  numbers: {
    kind: 'numbers',
    label: 'Хитрые Числа',
    shortLabel: 'Числа',
    icon: '🔢',
    unlockStage: 5,
    description: 'Чётные, больше 50, делятся на 3 или оканчиваются на 5',
  },
  words: {
    kind: 'words',
    label: 'Зоркий Словоход',
    shortLabel: 'Слова',
    icon: '📝',
    unlockStage: 8,
    description: 'Выбирай слово без опечатки или нужную категорию',
  },
  memory: {
    kind: 'memory',
    label: 'Вспышка Памяти',
    shortLabel: 'Память',
    icon: '✨',
    unlockStage: 11,
    description: 'Запомни маячки за 2 секунды и найди их на воротах',
  },
  'double-rule': {
    kind: 'double-rule',
    label: 'Двойное Правило',
    shortLabel: 'Двойное',
    icon: '⚡',
    unlockStage: 14,
    description: 'Если над воротами молния ⚡ — правило меняется!',
  },
};

export type FocusBiome = 'aqua' | 'rope';
export type FocusShapeKind = 'circle' | 'triangle' | 'square' | 'star';

export interface FocusColorDef {
  id: string;
  label: string; // мужской род: КРАСНЫЙ
  labelFem: string; // женский род: КРАСНАЯ
  labelNeut: string; // средний род: КРАСНОЕ
  hex: string;
  textHex?: string; // высококонтрастный цвет текста на белом фоне (Струп)
  bgClass: string;
}

export const FOCUS_COLORS: FocusColorDef[] = [
  {id: 'red', label: 'КРАСНЫЙ', labelFem: 'КРАСНАЯ', labelNeut: 'КРАСНОЕ', hex: '#ef4444', textHex: '#ef4444', bgClass: 'from-rose-500 to-red-600'},
  {id: 'blue', label: 'СИНИЙ', labelFem: 'СИНЯЯ', labelNeut: 'СИНЕЕ', hex: '#2563eb', textHex: '#2563eb', bgClass: 'from-blue-500 to-blue-700'},
  {id: 'green', label: 'ЗЕЛЁНЫЙ', labelFem: 'ЗЕЛЁНАЯ', labelNeut: 'ЗЕЛЁНОЕ', hex: '#16a34a', textHex: '#16a34a', bgClass: 'from-green-500 to-green-700'},
  {id: 'yellow', label: 'ЖЁЛТЫЙ', labelFem: 'ЖЁЛТАЯ', labelNeut: 'ЖЁЛТОЕ', hex: '#eab308', textHex: '#d97706', bgClass: 'from-amber-400 to-yellow-500'},
  {id: 'purple', label: 'ФИОЛЕТОВЫЙ', labelFem: 'ФИОЛЕТОВАЯ', labelNeut: 'ФИОЛЕТОВОЕ', hex: '#9333ea', textHex: '#9333ea', bgClass: 'from-violet-500 to-purple-600'},
];

const SHAPE_LABELS: Record<
  FocusShapeKind,
  {nom: string; gender: 'm' | 'f' | 'n'; emoji: string}
> = {
  circle: {nom: 'КРУГ', gender: 'm', emoji: '●'},
  triangle: {nom: 'ТРЕУГОЛЬНИК', gender: 'm', emoji: '▲'},
  square: {nom: 'КВАДРАТ', gender: 'm', emoji: '■'},
  star: {nom: 'ЗВЕЗДА', gender: 'f', emoji: '★'},
};

export function formatColorShapePhrase(color: FocusColorDef, shape: FocusShapeKind): string {
  const meta = SHAPE_LABELS[shape];
  const adj =
    meta.gender === 'f' ? color.labelFem : meta.gender === 'n' ? color.labelNeut : color.label;
  return `${adj} ${meta.nom}`;
}

const TYPO_WORDS: Array<{correct: string; typos: string[]}> = [
  {correct: 'молоко', typos: ['малоко', 'молако']},
  {correct: 'собака', typos: ['сабака', 'собока']},
  {correct: 'корова', typos: ['карова', 'корофа']},
  {correct: 'машина', typos: ['мошина', 'машына']},
  {correct: 'берёза', typos: ['бирёза', 'берёса']},
  {correct: 'ворона', typos: ['варона', 'воронна']},
  {correct: 'яблоко', typos: ['яблако', 'яблыко']},
  {correct: 'тетрадь', typos: ['титрадь', 'тетрать']},
  {correct: 'пенал', typos: ['пинал', 'пенол']},
  {correct: 'медведь', typos: ['мидведь', 'медветь']},
  {correct: 'дорога', typos: ['дарога', 'дорага']},
  {correct: 'хорошо', typos: ['харашо', 'хорошё']},
  {correct: 'огород', typos: ['агород', 'огарод']},
  {correct: 'мороз', typos: ['мароз', 'морос']},
  {correct: 'лисица', typos: ['лесица', 'лиситса']},
  {correct: 'стакан', typos: ['стокан', 'стакон']},
];

const ANIMAL_WORDS = ['ЛИСА', 'ЗАЯЦ', 'БЕЛКА', 'ЁЖИК', 'ОЛЕНЬ', 'СОВА', 'ПАНДА', 'РЫБКА', 'ВОЛК', 'ЖИРАФ'];
const FOOD_WORDS = ['ЯБЛОКО', 'ГРУША', 'БАНАН', 'СЫР', 'БЛИН', 'ТОРТ', 'ХЛЕБ', 'МЁД', 'ЯГОДА', 'СУП'];
const OBJECT_WORDS = ['КАМЕНЬ', 'СТОЛ', 'ЛОЖКА', 'ОБЛАКО', 'КНИГА', 'ЗОНТИК', 'КЛЮЧ', 'МЯЧИК', 'ЛАМПА', 'ЛОДКА'];

const MEMORY_BEACONS = ['🦋', '⭐', '💎', '🌸', '🍄', '🔥', '❄️', '🎈', '🐚', '🍀'];

export function getBiomeForStage(stage: number): FocusBiome {
  return Math.max(1, Math.floor(stage)) % 2 === 1 ? 'aqua' : 'rope';
}

export type FocusBackgroundKind = 'aqua' | 'rope' | 'twilight';

export function getFocusBackgroundKind(stage: number): FocusBackgroundKind {
  const s = Math.max(1, Math.floor(stage));
  if (s >= 10) {
    const cycle: FocusBackgroundKind[] = ['twilight', 'aqua', 'rope'];
    return cycle[(s - 10) % cycle.length];
  }
  return s % 2 === 1 ? 'aqua' : 'rope';
}

export function getTubeDef(tubeId: FocusTubeId): FocusTubeDef {
  return FOCUS_TUBES.find((t) => t.id === tubeId) ?? FOCUS_TUBES[0];
}

export function getUnlockedTubes(highestStage: number, bestCombo = 0): FocusTubeId[] {
  const effectiveStage = Math.max(1, highestStage + 1);
  return FOCUS_TUBES.filter(
    (t) =>
      (t.unlockStage !== undefined && effectiveStage >= t.unlockStage) ||
      (t.unlockCombo !== undefined && bestCombo >= t.unlockCombo)
  ).map((t) => t.id);
}

export function getUnlockedRulesForStage(stage: number, unlockAll = false): FocusRuleKind[] {
  if (unlockAll) return [...FOCUS_RULE_ORDER];
  const s = Math.max(1, Math.floor(stage));
  return FOCUS_RULE_ORDER.filter((k) => s >= FOCUS_RULE_META[k].unlockStage);
}

export function getSpeedMultiplierForCombo(combo: number): number {
  if (combo >= 6) return 1.6;
  if (combo >= 3) return 1.3;
  return 1.0;
}

function createEmptyRuleStats(): Record<FocusRuleKind, FocusRuleStat> {
  return {
    'color-shape': {attempts: 0, correct: 0},
    stroop: {attempts: 0, correct: 0},
    numbers: {attempts: 0, correct: 0},
    words: {attempts: 0, correct: 0},
    memory: {attempts: 0, correct: 0},
    'double-rule': {attempts: 0, correct: 0},
  };
}

export function createInitialFocusLabyrinthState(todayKey: string): FocusLabyrinthState {
  return {
    visited: false,
    focusIntroSeen: false,
    stage: 1,
    highestStage: 0,
    selectedTube: 'orange_ring',
    unlockedTubes: ['orange_ring'],
    runsDateKey: todayKey,
    aquaRunsToday: 0,
    noTimer: false,
    unlockAllRules: false,
    totalRunsCompleted: 0,
    totalGatesPassed: 0,
    bestCombo: 0,
    ruleStats: createEmptyRuleStats(),
  };
}

export function normalizeFocusLabyrinthState(
  raw: Partial<FocusLabyrinthState> | null | undefined,
  todayKey: string
): FocusLabyrinthState {
  const base = createInitialFocusLabyrinthState(todayKey);
  if (!raw || typeof raw !== 'object') return base;

  const highestStage =
    typeof raw.highestStage === 'number' && Number.isFinite(raw.highestStage) && raw.highestStage >= 0
      ? Math.floor(raw.highestStage)
      : 0;
  const stage =
    typeof raw.stage === 'number' && Number.isFinite(raw.stage) && raw.stage >= 1
      ? Math.floor(raw.stage)
      : Math.max(1, highestStage + 1);
  const bestCombo =
    typeof raw.bestCombo === 'number' && raw.bestCombo > 0 ? Math.floor(raw.bestCombo) : 0;
  const autoUnlocked = getUnlockedTubes(highestStage, bestCombo);
  const validTubeIds = new Set<FocusTubeId>([
    ...FOCUS_TUBES.map((t) => t.id),
    'rainbow_raft',
    'crystal_dragon',
  ]);
  const rawUnlocked = Array.isArray(raw.unlockedTubes)
    ? raw.unlockedTubes.filter((id): id is FocusTubeId => validTubeIds.has(id as FocusTubeId))
    : [];
  const unlockedTubes = Array.from(new Set<FocusTubeId>([...autoUnlocked, ...rawUnlocked]));
  const selectedTube: FocusTubeId =
    raw.selectedTube && unlockedTubes.includes(raw.selectedTube) ? raw.selectedTube : 'orange_ring';

  const ruleStats = createEmptyRuleStats();
  if (raw.ruleStats && typeof raw.ruleStats === 'object') {
    for (const kind of FOCUS_RULE_ORDER) {
      const entry = raw.ruleStats[kind];
      if (entry && typeof entry === 'object') {
        ruleStats[kind] = {
          attempts:
            typeof entry.attempts === 'number' && entry.attempts > 0 ? Math.floor(entry.attempts) : 0,
          correct:
            typeof entry.correct === 'number' && entry.correct > 0 ? Math.floor(entry.correct) : 0,
        };
      }
    }
  }

  const sameDay = raw.runsDateKey === todayKey;

  return {
    visited: Boolean(raw.visited),
    focusIntroSeen: Boolean(raw.focusIntroSeen),
    stage,
    highestStage,
    selectedTube,
    unlockedTubes,
    runsDateKey: todayKey,
    aquaRunsToday:
      sameDay && typeof raw.aquaRunsToday === 'number' && raw.aquaRunsToday > 0
        ? Math.floor(raw.aquaRunsToday)
        : 0,
    noTimer: Boolean(raw.noTimer),
    unlockAllRules: Boolean(raw.unlockAllRules),
    totalRunsCompleted:
      typeof raw.totalRunsCompleted === 'number' && raw.totalRunsCompleted > 0
        ? Math.floor(raw.totalRunsCompleted)
        : 0,
    totalGatesPassed:
      typeof raw.totalGatesPassed === 'number' && raw.totalGatesPassed > 0
        ? Math.floor(raw.totalGatesPassed)
        : 0,
    bestCombo,
    ruleStats,
  };
}

export interface FocusGateChoice {
  id: string;
  label: string;
  isCorrect: boolean;
  shapeKind?: FocusShapeKind;
  colorHex?: string;
  wordColorHex?: string;
  isStroopWord?: boolean;
  memoryIcons?: string[];
  subLabel?: string;
}

export interface FocusGateChallenge {
  id: string;
  ruleKind: FocusRuleKind;
  biome: FocusBiome;
  ruleText: string;
  ruleBadge: string;
  subHint?: string;
  hasLightningFlip?: boolean;
  memorySequence?: string[];
  memoryDurationMs?: number;
  choices: FocusGateChoice[];
  correctIndex: number;
  wrongExplanation: string;
  hasFirefly: boolean;
  isRevanche?: boolean;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)] ?? arr[0];
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildColorShapeGate(
  id: string,
  biome: FocusBiome,
  stage: number,
  rng: () => number,
  isRevanche: boolean
): FocusGateChallenge {
  const choiceCount = stage === 1 ? 2 : 3;
  const shapes: FocusShapeKind[] = ['circle', 'triangle', 'square', 'star'];
  const useNegation = stage >= 2 && rng() < 0.35;

  if (useNegation) {
    const forbiddenColor = pick(FOCUS_COLORS, rng);
    const allowedColors = FOCUS_COLORS.filter((c) => c.id !== forbiddenColor.id);
    const correctColor = pick(allowedColors, rng);
    const correctShape = pick(shapes, rng);
    const rawChoices: FocusGateChoice[] = [
      {
        id: `${id}-ok`,
        label: SHAPE_LABELS[correctShape].nom,
        shapeKind: correctShape,
        colorHex: correctColor.hex,
        isCorrect: true,
      },
    ];
    for (let i = 1; i < choiceCount; i++) {
      const sh = pick(shapes, rng);
      rawChoices.push({
        id: `${id}-bad-${i}`,
        label: SHAPE_LABELS[sh].nom,
        shapeKind: sh,
        colorHex: forbiddenColor.hex,
        isCorrect: false,
      });
    }
    const choices = shuffle(rawChoices, rng);
    return {
      id,
      ruleKind: 'color-shape',
      biome,
      ruleText: `Выбирай: НЕ ${forbiddenColor.label}!`,
      ruleBadge: 'Цвет и Форма',
      choices,
      correctIndex: choices.findIndex((c) => c.isCorrect),
      wrongExplanation: `Ловушка! Нужно было выбрать НЕ ${forbiddenColor.label} цвет!`,
      hasFirefly: rng() < 0.28,
      isRevanche,
    };
  }

  const targetColor = pick(FOCUS_COLORS, rng);
  const targetShape = pick(shapes, rng);
  const targetPhrase = formatColorShapePhrase(targetColor, targetShape);

  const rawChoices: FocusGateChoice[] = [
    {
      id: `${id}-ok`,
      label: SHAPE_LABELS[targetShape].nom,
      shapeKind: targetShape,
      colorHex: targetColor.hex,
      isCorrect: true,
    },
  ];
  const otherColors = FOCUS_COLORS.filter((c) => c.id !== targetColor.id);
  const otherShapes = shapes.filter((s) => s !== targetShape);

  // Distractor 1: same shape, wrong color
  const wrongColor = pick(otherColors, rng);
  rawChoices.push({
    id: `${id}-d1`,
    label: SHAPE_LABELS[targetShape].nom,
    shapeKind: targetShape,
    colorHex: wrongColor.hex,
    isCorrect: false,
  });

  if (choiceCount === 3) {
    // Distractor 2: same color, wrong shape
    const wrongShape = pick(otherShapes, rng);
    rawChoices.push({
      id: `${id}-d2`,
      label: SHAPE_LABELS[wrongShape].nom,
      shapeKind: wrongShape,
      colorHex: targetColor.hex,
      isCorrect: false,
    });
  }

  const choices = shuffle(rawChoices, rng);
  return {
    id,
    ruleKind: 'color-shape',
    biome,
    ruleText: `Только: ${targetPhrase}!`,
    ruleBadge: 'Цвет и Форма',
    choices,
    correctIndex: choices.findIndex((c) => c.isCorrect),
    wrongExplanation: `Почти! Искали именно: ${targetPhrase}!`,
    hasFirefly: rng() < 0.28,
    isRevanche,
  };
}

function buildStroopGate(
  id: string,
  biome: FocusBiome,
  stage: number,
  rng: () => number,
  isRevanche: boolean
): FocusGateChallenge {
  const choiceCount = stage < 4 ? 2 : 3;
  const modeByInk = rng() < 0.55; // true = pick ink color, false = pick written word
  const pool = FOCUS_COLORS.slice(0, 4);
  const target = pick(pool, rng);
  const decoyWordPool = pool.filter((c) => c.id !== target.id);

  const rawChoices: FocusGateChoice[] = [];
  if (modeByInk) {
    // Correct card: word text says decoy, ink color IS target
    const decoyText = pick(decoyWordPool, rng);
    rawChoices.push({
      id: `${id}-ok`,
      label: decoyText.label,
      wordColorHex: target.textHex ?? target.hex,
      isStroopWord: true,
      isCorrect: true,
    });
    // Distractor 1: word text says target, ink color is WRONG
    const badInk = pick(decoyWordPool, rng);
    rawChoices.push({
      id: `${id}-d1`,
      label: target.label,
      wordColorHex: badInk.textHex ?? badInk.hex,
      isStroopWord: true,
      isCorrect: false,
    });
    if (choiceCount === 3) {
      const otherInk = decoyWordPool.find((c) => c.id !== badInk.id) ?? decoyWordPool[0];
      rawChoices.push({
        id: `${id}-d2`,
        label: pick(pool.filter((c) => c.id !== otherInk.id), rng).label,
        wordColorHex: otherInk.textHex ?? otherInk.hex,
        isStroopWord: true,
        isCorrect: false,
      });
    }
    const choices = shuffle(rawChoices, rng);
    return {
      id,
      ruleKind: 'stroop',
      biome,
      ruleText: `Смотри на ЦВЕТ букв: ${target.label}!`,
      ruleBadge: 'Ловушка цвета',
      subHint: 'Не читай слово — ищи цвет краски!',
      choices,
      correctIndex: choices.findIndex((c) => c.isCorrect),
      wrongExplanation: `Хитро! Нужно было смотреть на ЦВЕТ букв (${target.label}), а не читать слово!`,
      hasFirefly: rng() < 0.3,
      isRevanche,
    };
  }

  // Pick by written WORD regardless of ink color
  const okInk = pick(decoyWordPool, rng);
  rawChoices.push({
    id: `${id}-ok`,
    label: target.label,
    wordColorHex: okInk.textHex ?? okInk.hex,
    isStroopWord: true,
    isCorrect: true,
  });
  const d1Word = pick(decoyWordPool, rng);
  rawChoices.push({
    id: `${id}-d1`,
    label: d1Word.label,
    wordColorHex: target.textHex ?? target.hex,
    isStroopWord: true,
    isCorrect: false,
  });
  if (choiceCount === 3) {
    const d2Word = decoyWordPool.find((c) => c.id !== d1Word.id) ?? decoyWordPool[0];
    const d2Ink = pick(decoyWordPool, rng);
    rawChoices.push({
      id: `${id}-d2`,
      label: d2Word.label,
      wordColorHex: d2Ink.textHex ?? d2Ink.hex,
      isStroopWord: true,
      isCorrect: false,
    });
  }
  const choices = shuffle(rawChoices, rng);
  return {
    id,
    ruleKind: 'stroop',
    biome,
    ruleText: `Читай само СЛОВО: «${target.label}»!`,
    ruleBadge: 'Ловушка цвета',
    subHint: 'Не отвлекайся на цвет краски!',
    choices,
    correctIndex: choices.findIndex((c) => c.isCorrect),
    wrongExplanation: `Хитро! Нужно было прочитать слово «${target.label}», цвет букв тут обманывает!`,
    hasFirefly: rng() < 0.3,
    isRevanche,
  };
}

function buildNumberGate(
  id: string,
  biome: FocusBiome,
  rng: () => number,
  isRevanche: boolean
): FocusGateChallenge {
  const mode = pick(['even', 'odd', 'gt50', 'div3', 'ends5'] as const, rng);
  let ruleText = '';
  let wrongExplanation = '';
  let isMatch: (n: number) => boolean;

  switch (mode) {
    case 'even':
      ruleText = 'Только ЧЁТНОЕ число!';
      wrongExplanation = 'Чётное число делится на 2 (оканчивается на 0, 2, 4, 6 или 8)!';
      isMatch = (n) => n % 2 === 0;
      break;
    case 'odd':
      ruleText = 'Только НЕЧЁТНОЕ число!';
      wrongExplanation = 'Нечётное число оканчивается на 1, 3, 5, 7 или 9!';
      isMatch = (n) => n % 2 === 1;
      break;
    case 'gt50':
      ruleText = 'Только число БОЛЬШЕ 50!';
      wrongExplanation = 'Нужно было выбрать число строго больше 50!';
      isMatch = (n) => n > 50;
      break;
    case 'div3':
      ruleText = 'Только число, которое делится на 3!';
      wrongExplanation = 'Подсказка: сумма цифр у числа, делящегося на 3, тоже делится на 3!';
      isMatch = (n) => n % 3 === 0;
      break;
    case 'ends5':
      ruleText = 'Оканчивается на 5!';
      wrongExplanation = 'Смотри на последнюю цифру — нужна пятёрка (5)!';
      isMatch = (n) => n % 10 === 5;
      break;
  }

  const pickNum = (wantMatch: boolean, used: Set<number>): number => {
    for (let tries = 0; tries < 200; tries++) {
      const n = 12 + Math.floor(rng() * 82);
      if (used.has(n)) continue;
      if (isMatch(n) === wantMatch) {
        used.add(n);
        return n;
      }
    }
    return wantMatch ? 60 : 13;
  };

  const used = new Set<number>();
  const okNum = pickNum(true, used);
  const d1 = pickNum(false, used);
  const d2 = pickNum(false, used);

  const choices = shuffle(
    [
      {id: `${id}-ok`, label: String(okNum), isCorrect: true},
      {id: `${id}-d1`, label: String(d1), isCorrect: false},
      {id: `${id}-d2`, label: String(d2), isCorrect: false},
    ],
    rng
  );

  return {
    id,
    ruleKind: 'numbers',
    biome,
    ruleText,
    ruleBadge: 'Хитрые Числа',
    choices,
    correctIndex: choices.findIndex((c) => c.isCorrect),
    wrongExplanation,
    hasFirefly: rng() < 0.25,
    isRevanche,
  };
}

function buildWordsGate(
  id: string,
  biome: FocusBiome,
  rng: () => number,
  isRevanche: boolean
): FocusGateChallenge {
  const useSpelling = rng() < 0.55;
  if (useSpelling) {
    const entry = pick(TYPO_WORDS, rng);
    const t1 = entry.typos[0];
    const t2 = entry.typos[1] ?? `${entry.correct}о`;
    const choices = shuffle(
      [
        {id: `${id}-ok`, label: entry.correct.toUpperCase(), isCorrect: true},
        {id: `${id}-d1`, label: t1.toUpperCase(), isCorrect: false},
        {id: `${id}-d2`, label: t2.toUpperCase(), isCorrect: false},
      ],
      rng
    );
    return {
      id,
      ruleKind: 'words',
      biome,
      ruleText: 'Выбирай слово БЕЗ ОШИБКИ!',
      ruleBadge: 'Зоркий Словоход',
      choices,
      correctIndex: choices.findIndex((c) => c.isCorrect),
      wrongExplanation: `Верное написание: «${entry.correct.toUpperCase()}»!`,
      hasFirefly: rng() < 0.25,
      isRevanche,
    };
  }

  const isAnimal = rng() < 0.5;
  if (isAnimal) {
    const ok = pick(ANIMAL_WORDS, rng);
    const badPool = shuffle([...FOOD_WORDS, ...OBJECT_WORDS], rng);
    const choices = shuffle(
      [
        {id: `${id}-ok`, label: ok, isCorrect: true},
        {id: `${id}-d1`, label: badPool[0], isCorrect: false},
        {id: `${id}-d2`, label: badPool[1], isCorrect: false},
      ],
      rng
    );
    return {
      id,
      ruleKind: 'words',
      biome,
      ruleText: 'Только ЖИВОТНОЕ!',
      ruleBadge: 'Зоркий Словоход',
      choices,
      correctIndex: choices.findIndex((c) => c.isCorrect),
      wrongExplanation: `Животное здесь — «${ok}»!`,
      hasFirefly: rng() < 0.25,
      isRevanche,
    };
  }

  const ok = pick(FOOD_WORDS, rng);
  const badPool = shuffle([...ANIMAL_WORDS, ...OBJECT_WORDS], rng);
  const choices = shuffle(
    [
      {id: `${id}-ok`, label: ok, isCorrect: true},
      {id: `${id}-d1`, label: badPool[0], isCorrect: false},
      {id: `${id}-d2`, label: badPool[1], isCorrect: false},
    ],
    rng
  );
  return {
    id,
    ruleKind: 'words',
    biome,
    ruleText: 'Только СЪЕДОБНОЕ!',
    ruleBadge: 'Зоркий Словоход',
    choices,
    correctIndex: choices.findIndex((c) => c.isCorrect),
    wrongExplanation: `Съедобное здесь — «${ok}»!`,
    hasFirefly: rng() < 0.25,
    isRevanche,
  };
}

function buildMemoryGate(
  id: string,
  biome: FocusBiome,
  stage: number,
  rng: () => number,
  isRevanche: boolean
): FocusGateChallenge {
  const len = stage >= 14 ? 3 : 2;
  const pool = shuffle([...MEMORY_BEACONS], rng);
  const seq = pool.slice(0, len);

  const makeWrong = (variant: number): string[] => {
    const copy = [...seq];
    if (variant === 0) {
      // swap order
      return copy.reverse();
    }
    const spare = pool[len + 1] ?? '🎁';
    copy[copy.length - 1] = spare;
    return copy;
  };

  const w1 = makeWrong(0);
  const w2 = makeWrong(1);
  const choices = shuffle(
    [
      {id: `${id}-ok`, label: seq.join(' '), memoryIcons: seq, isCorrect: true},
      {id: `${id}-d1`, label: w1.join(' '), memoryIcons: w1, isCorrect: false},
      {id: `${id}-d2`, label: w2.join(' '), memoryIcons: w2, isCorrect: false},
    ],
    rng
  );

  return {
    id,
    ruleKind: 'memory',
    biome,
    ruleText: 'Найди маячки В ТОМ ЖЕ ПОРЯДКЕ!',
    ruleBadge: 'Вспышка Памяти',
    memorySequence: seq,
    memoryDurationMs: 2200,
    choices,
    correctIndex: choices.findIndex((c) => c.isCorrect),
    wrongExplanation: `Правильный порядок был: ${seq.join(' ')}!`,
    hasFirefly: rng() < 0.25,
    isRevanche,
  };
}

function buildDoubleRuleGate(
  id: string,
  biome: FocusBiome,
  rng: () => number,
  isRevanche: boolean
): FocusGateChallenge {
  const shapes: FocusShapeKind[] = ['circle', 'triangle', 'square', 'star'];
  const pickedShapes = shuffle([...shapes], rng);
  const baseShape = pickedShapes[0];
  const altShape = pickedShapes[1];
  const thirdShape = pickedShapes[2];
  const hasLightning = rng() < 0.5;
  const targetShape = hasLightning ? altShape : baseShape;
  const targetColor = pick(FOCUS_COLORS, rng);

  const rawChoices: FocusGateChoice[] = [
    {
      id: `${id}-ok`,
      label: SHAPE_LABELS[targetShape].nom,
      shapeKind: targetShape,
      colorHex: targetColor.hex,
      isCorrect: true,
    },
    {
      id: `${id}-d1`,
      label: SHAPE_LABELS[hasLightning ? baseShape : altShape].nom,
      shapeKind: hasLightning ? baseShape : altShape,
      colorHex: pick(FOCUS_COLORS, rng).hex,
      isCorrect: false,
    },
    {
      id: `${id}-d2`,
      label: SHAPE_LABELS[thirdShape].nom,
      shapeKind: thirdShape,
      colorHex: pick(FOCUS_COLORS, rng).hex,
      isCorrect: false,
    },
  ];
  const choices = shuffle(rawChoices, rng);

  return {
    id,
    ruleKind: 'double-rule',
    biome,
    ruleText: `Ищи: ${SHAPE_LABELS[baseShape].nom} · если ⚡ → ${SHAPE_LABELS[altShape].nom}!`,
    ruleBadge: hasLightning ? 'Двойное · ⚡ СМЕНА!' : 'Двойное Правило',
    hasLightningFlip: hasLightning,
    subHint: hasLightning ? 'Над воротами МОЛНИЯ — правило сменилось!' : 'Молнии нет — обычное правило!',
    choices,
    correctIndex: choices.findIndex((c) => c.isCorrect),
    wrongExplanation: hasLightning
      ? `Над воротами была ⚡ — нужно было: ${SHAPE_LABELS[altShape].nom}!`
      : `Молнии не было — нужно было: ${SHAPE_LABELS[baseShape].nom}!`,
    hasFirefly: rng() < 0.3,
    isRevanche,
  };
}

export function getGateSignature(gate: Pick<FocusGateChallenge, 'ruleKind' | 'ruleText' | 'choices' | 'correctIndex' | 'memorySequence'>): string {
  const correctChoice = gate.choices[gate.correctIndex];
  const mem = gate.memorySequence ? gate.memorySequence.join('') : '';
  return [
    gate.ruleKind,
    gate.ruleText.trim().toLowerCase(),
    (correctChoice?.label ?? '').trim().toLowerCase(),
    correctChoice?.colorHex ?? '',
    correctChoice?.wordColorHex ?? '',
    mem,
  ].join('|');
}

export function generateRunPlan(
  stage: number,
  unlockAllRules = false,
  rng: () => number = Math.random
): FocusRuleKind[] {
  const unlocked = getUnlockedRulesForStage(stage, unlockAllRules);
  if (unlocked.length === 1) {
    return Array.from({length: GATES_PER_RUN}, () => unlocked[0]);
  }
  const plan: FocusRuleKind[] = [];
  const newest = unlocked[unlocked.length - 1];
  let prev: FocusRuleKind | null = null;
  let newestInserted = false;

  for (let i = 0; i < GATES_PER_RUN; i++) {
    let picked: FocusRuleKind;
    if (!newestInserted && i === 1 && unlocked.includes(newest) && prev !== newest) {
      picked = newest;
      newestInserted = true;
    } else {
      const candidates = unlocked.filter((k) => k !== prev);
      picked = pick(candidates.length > 0 ? candidates : unlocked, rng);
      if (picked === newest) newestInserted = true;
    }
    plan.push(picked);
    prev = picked;
  }
  return plan;
}

function buildGateChallengeOnce(
  ruleKind: FocusRuleKind,
  gateIndex: number,
  stage: number,
  rng: () => number,
  isRevanche: boolean
): FocusGateChallenge {
  const biome = getBiomeForStage(stage);
  const id = `fl-s${stage}-g${gateIndex}-${ruleKind}-${Math.floor(rng() * 100000)}`;
  switch (ruleKind) {
    case 'color-shape':
      return buildColorShapeGate(id, biome, stage, rng, isRevanche);
    case 'stroop':
      return buildStroopGate(id, biome, stage, rng, isRevanche);
    case 'numbers':
      return buildNumberGate(id, biome, rng, isRevanche);
    case 'words':
      return buildWordsGate(id, biome, rng, isRevanche);
    case 'memory':
      return buildMemoryGate(id, biome, stage, rng, isRevanche);
    case 'double-rule':
      return buildDoubleRuleGate(id, biome, rng, isRevanche);
  }
}

export function generateGateChallenge(
  ruleKind: FocusRuleKind,
  gateIndex: number,
  stage: number,
  rng: () => number = Math.random,
  isRevanche = false,
  avoidSignatures?: Iterable<string>
): FocusGateChallenge {
  const blocked = new Set<string>();
  if (avoidSignatures) {
    for (const sig of avoidSignatures) blocked.add(sig);
  }
  let candidate = buildGateChallengeOnce(ruleKind, gateIndex, stage, rng, isRevanche);
  if (blocked.size === 0) return candidate;

  for (let attempt = 0; attempt < 20; attempt++) {
    if (!blocked.has(getGateSignature(candidate))) {
      return candidate;
    }
    candidate = buildGateChallengeOnce(ruleKind, gateIndex, stage, rng, isRevanche);
  }
  return candidate;
}

export interface AquaRunRewardResult {
  tier: 'full' | 'half' | 'record';
  comboDiamonds: number;
  finishDiamonds: number;
  accuracyBonus: number;
  totalDiamonds: number;
  wood: number;
  accuracyPct: number;
  decayTip: string | null;
}

export function computeAquaRunReward(params: {
  correctFirstTry: number;
  totalGates: number;
  comboPairs: number;
  runsTodayBefore: number;
  stage: number;
}): AquaRunRewardResult {
  const totalGates = Math.max(1, params.totalGates);
  const accuracyPct = Math.round((params.correctFirstTry / totalGates) * 100);
  const comboDiamonds = Math.min(4, Math.max(0, Math.floor(params.comboPairs)));
  const finishBase = Math.min(14, 10 + (params.stage >= 5 ? 2 : 0) + (params.stage >= 10 ? 2 : 0));
  const accuracyBonus = accuracyPct >= 85 ? 4 : 0;
  const fullTotal = comboDiamonds + finishBase + accuracyBonus;

  if (params.runsTodayBefore < 3) {
    return {
      tier: 'full',
      comboDiamonds,
      finishDiamonds: finishBase,
      accuracyBonus,
      totalDiamonds: fullTotal,
      wood: 1,
      accuracyPct,
      decayTip: null,
    };
  }

  if (params.runsTodayBefore < 6) {
    return {
      tier: 'half',
      comboDiamonds: Math.round(comboDiamonds * 0.35),
      finishDiamonds: Math.round(finishBase * 0.35),
      accuracyBonus: Math.round(accuracyBonus * 0.35),
      totalDiamonds: Math.max(1, Math.round(fullTotal * 0.35)),
      wood: 0,
      accuracyPct,
      decayTip:
        'Фонтан устал (35% награды)! Загляни в Кристальные Шахты или Башню Слов за полной наградой!',
    };
  }

  return {
    tier: 'record',
    comboDiamonds: 0,
    finishDiamonds: 2,
    accuracyBonus: 0,
    totalDiamonds: 2,
    wood: 0,
    accuracyPct,
    decayTip:
      'Режим рекорда (+2 💎 сувенир). За полной наградой загляни в Кристальные Шахты или Башню Слов!',
  };
}

export interface FocusRuleBreakdownEntry {
  kind: FocusRuleKind;
  label: string;
  shortLabel: string;
  icon: string;
  unlockStage: number;
  unlocked: boolean;
  attempts: number;
  correct: number;
  pct: number | null;
}

export function getFocusRuleAccuracyBreakdown(
  state?: Partial<FocusLabyrinthState> | null
): FocusRuleBreakdownEntry[] {
  const highestStage = Math.max(0, state?.highestStage ?? 0);
  const currentStage = Math.max(1, state?.stage ?? highestStage + 1);
  const unlockAll = Boolean(state?.unlockAllRules);
  const unlockedSet = new Set(getUnlockedRulesForStage(Math.max(currentStage, highestStage + 1), unlockAll));

  return FOCUS_RULE_ORDER.map((kind) => {
    const meta = FOCUS_RULE_META[kind];
    const stat = state?.ruleStats?.[kind] ?? {attempts: 0, correct: 0};
    const pct = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : null;
    return {
      kind,
      label: meta.label,
      shortLabel: meta.shortLabel,
      icon: meta.icon,
      unlockStage: meta.unlockStage,
      unlocked: unlockedSet.has(kind),
      attempts: stat.attempts,
      correct: stat.correct,
      pct,
    };
  });
}
