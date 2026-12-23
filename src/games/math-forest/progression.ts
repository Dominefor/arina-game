import type {MathOperation, PlayerState, QuestionFormat} from '../../types/game';

export interface UnlockDescriptor {
  id: string;
  kind: 'preset' | 'format' | 'table';
  title: string;
  description: string;
  emoji: string;
  requireWins: number;
  requireNight: number;
  requirementLabel: string;
}

export const MODE_UNLOCK_LADDER: UnlockDescriptor[] = [
  {
    id: 'sunny_warmup',
    kind: 'preset',
    title: 'Солнечная разминка',
    description: 'Сложение и вычитание в уютном темпе.',
    emoji: '☀️',
    requireWins: 0,
    requireNight: 1,
    requirementLabel: 'Открыто с 1-й ночи',
  },
  {
    id: 'mul_hunt',
    kind: 'preset',
    title: 'Охота на умножение',
    description: 'Таблица умножения 2–5 (а с 5-й ночи — 2–9!).',
    emoji: '⚡',
    requireWins: 1,
    requireNight: 2,
    requirementLabel: 'Победи 1 раз или дойди до Ночи 2',
  },
  {
    id: 'format_missing',
    kind: 'format',
    title: 'Пропущенное число',
    description: 'Новый формат загадок вроде «6 × ? = 42»!',
    emoji: '🧩',
    requireWins: 2,
    requireNight: 3,
    requirementLabel: 'Победи 2 раза или дойди до Ночи 3',
  },
  {
    id: 'div_mystery',
    kind: 'preset',
    title: 'Тайна деления',
    description: 'Деление без остатка и обратное умножение.',
    emoji: '💠',
    requireWins: 3,
    requireNight: 4,
    requirementLabel: 'Победи 3 раза или дойди до Ночи 4',
  },
  {
    id: 'tables_full',
    kind: 'table',
    title: 'Полная таблица 2–9',
    description: 'Теперь в «Охоте на умножение» открыты все числа до 9!',
    emoji: '👑',
    requireWins: 999,
    requireNight: 5,
    requirementLabel: 'Откроется на Ночи 5',
  },
  {
    id: 'keen_eye',
    kind: 'preset',
    title: 'Зоркий Глаз',
    description: 'Ловушки «Найди знак» и «Верно / Ловушка!».',
    emoji: '👁️',
    requireWins: 5,
    requireNight: 6,
    requirementLabel: 'Победи 5 раз или дойди до Ночи 6',
  },
  {
    id: 'logic_stories',
    kind: 'preset',
    title: 'Тайны и Логика',
    description: 'Сюжетные задачи в 2–3 действия из жизни леса.',
    emoji: '📜',
    requireWins: 7,
    requireNight: 8,
    requirementLabel: 'Победи 7 раз или дойди до Ночи 8',
  },
  {
    id: 'night_deer_boss',
    kind: 'preset',
    title: 'Ночной Босс Олень',
    description: 'Двойная награда ×2 и ручной ввод ответа на боссе!',
    emoji: '🦌',
    requireWins: 9,
    requireNight: 10,
    requirementLabel: 'Победи 9 раз или дойди до Ночи 10',
  },
  {
    id: 'order_ops',
    kind: 'preset',
    title: 'Порядок действий',
    description: 'Примеры в 2 действия со скобками, умножением и делением!',
    emoji: '🧮',
    requireWins: 12,
    requireNight: 13,
    requirementLabel: 'Победи 12 раз или дойди до Ночи 13',
  },
];

export interface UnlockState {
  unlockedPresets: string[];
  unlockedOps: MathOperation[];
  unlockedFormats: QuestionFormat[];
  unlockedIds: string[];
  maxTable: 5 | 9;
  isBypassed: boolean;
}

export function isDescriptorUnlocked(
  desc: UnlockDescriptor,
  nightsSurvived: number,
  totalWins: number,
  bypass = false
): boolean {
  if (bypass) return true;
  return totalWins >= desc.requireWins || nightsSurvived >= desc.requireNight;
}

export function getUnlockState(state: Pick<PlayerState, 'nightsSurvived' | 'stats' | 'unlockAllModes'>): UnlockState {
  const nights = Math.max(1, state.nightsSurvived || 1);
  const wins = Math.max(0, state.stats?.expeditionsWon || 0);
  const bypass = Boolean(state.unlockAllModes);

  const unlockedIds = MODE_UNLOCK_LADDER.filter((d) =>
    isDescriptorUnlocked(d, nights, wins, bypass)
  ).map((d) => d.id);

  const has = (id: string) => unlockedIds.includes(id);

  const unlockedPresets: string[] = ['sunny_warmup'];
  if (has('mul_hunt')) unlockedPresets.push('mul_hunt');
  if (has('div_mystery')) unlockedPresets.push('div_mystery');
  if (has('keen_eye')) unlockedPresets.push('keen_eye');
  if (has('logic_stories')) unlockedPresets.push('logic_stories');
  if (has('night_deer_boss')) unlockedPresets.push('night_deer_boss');
  if (has('order_ops')) unlockedPresets.push('order_ops');

  const unlockedOps: MathOperation[] = ['+', '-'];
  if (has('mul_hunt')) unlockedOps.push('×');
  if (has('div_mystery')) unlockedOps.push('÷');

  const unlockedFormats: QuestionFormat[] = ['classic'];
  if (has('format_missing')) unlockedFormats.push('missing');
  if (has('keen_eye')) unlockedFormats.push('find-operator', 'true-false');
  if (has('logic_stories')) unlockedFormats.push('logic-life');
  if (has('order_ops')) unlockedFormats.push('order-ops');

  const maxTable: 5 | 9 = has('tables_full') ? 9 : 5;

  return {
    unlockedPresets,
    unlockedOps,
    unlockedFormats,
    unlockedIds,
    maxTable,
    isBypassed: bypass,
  };
}

export function getUnlockDescriptorById(id: string): UnlockDescriptor | undefined {
  return MODE_UNLOCK_LADDER.find((d) => d.id === id);
}

export function getNewlyUnlockedItems(
  state: Pick<PlayerState, 'nightsSurvived' | 'stats' | 'unlockAllModes' | 'announcedUnlocks'>
): UnlockDescriptor[] {
  const unlockState = getUnlockState(state);
  const announced = new Set(state.announcedUnlocks ?? ['sunny_warmup']);
  // Prefer celebrating preset unlocks first so players immediately notice new trails
  return MODE_UNLOCK_LADDER.filter(
    (d) => d.id !== 'sunny_warmup' && unlockState.unlockedIds.includes(d.id) && !announced.has(d.id)
  );
}
