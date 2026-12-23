import type {MonsterDef} from './monsterTypes';

export type BossPowerId =
  | 'none'
  | 'storm'
  | 'shuffle'
  | 'tremble'
  | 'quake'
  | 'fog'
  | 'hide_one'
  | 'frost';

export type ActiveBossPowerId = Exclude<BossPowerId, 'none'>;

export interface BossPowerMeta {
  id: BossPowerId;
  icon: string;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
}

export const BOSS_POWER_META: Record<BossPowerId, BossPowerMeta> = {
  none: {
    id: 'none',
    icon: '🌟',
    label: 'Спокойный бой',
    shortLabel: 'Учебный',
    description: 'Дружелюбный тренировочный босс без помех — спокойно решай примеры!',
    badgeClass: 'bg-emerald-500/25 text-emerald-100 border-emerald-300/45',
  },
  storm: {
    id: 'storm',
    icon: '⛈️',
    label: 'Гроза',
    shortLabel: 'Гроза',
    description: 'Раз в 6–8 сек мягко сверкает молния и на секунду приглушает кристаллы ответов.',
    badgeClass: 'bg-sky-500/30 text-sky-100 border-sky-300/50',
  },
  shuffle: {
    id: 'shuffle',
    icon: '⇄',
    label: 'Перетасовка',
    shortLabel: 'Обмен',
    description: 'Сначала подмигивает золотым значком ⇄, потом плавно меняет два ответа местами!',
    badgeClass: 'bg-amber-500/30 text-amber-100 border-amber-300/55',
  },
  tremble: {
    id: 'tremble',
    icon: '💢',
    label: 'Дрожь кнопок',
    shortLabel: 'Дрожь',
    description: 'От рычания босса варианты ответов слегка подрагивают — цифры остаются чёткими!',
    badgeClass: 'bg-rose-500/30 text-rose-100 border-rose-300/50',
  },
  quake: {
    id: 'quake',
    icon: '🌋',
    label: 'Землетрясение',
    shortLabel: 'Топот',
    description: 'Тяжёлый удар лапы слегка сотрясает арену и осыпает искры с неба!',
    badgeClass: 'bg-orange-500/30 text-orange-100 border-orange-300/50',
  },
  fog: {
    id: 'fog',
    icon: '🌫️',
    label: 'Туман и Рябь',
    shortLabel: 'Туман',
    description: 'Мягкая дымка накрывает 1–2 ответа: смахни её тапом или подожди секунду!',
    badgeClass: 'bg-violet-500/30 text-violet-100 border-violet-300/50',
  },
  hide_one: {
    id: 'hide_one',
    icon: '❓',
    label: 'Украденный вариант',
    shortLabel: 'Тайна',
    description: 'Прячет один ответ под тенью «? Вскрыть!». Нажми, чтобы раскрыть число без штрафа!',
    badgeClass: 'bg-fuchsia-500/30 text-fuchsia-100 border-fuchsia-300/50',
  },
  frost: {
    id: 'frost',
    icon: '❄️',
    label: 'Ледяная корка',
    shortLabel: 'Лёд',
    description: 'Замораживает один кристалл: первый тап раскалывает льдинку, второй выбирает ответ!',
    badgeClass: 'bg-cyan-500/30 text-cyan-100 border-cyan-300/50',
  },
};

/**
 * Explicit assignment for all 40 bosses (b01..b40).
 * Note: b01 (Король Слизней) is calm ('none') specifically on Night 1 tutorial,
 * and gains 'shuffle' on higher encounters.
 */
export const BOSS_POWER_ASSIGNMENTS: Record<string, ActiveBossPowerId> = {
  // Core 15 bosses (b01..b15)
  b01: 'shuffle',   // Король Слизней (Night 1 overrides to 'none')
  b02: 'frost',     // Ледяной Волк
  b03: 'fog',       // Теневой Олень 99 Ночей
  b04: 'storm',     // Кристальный Дракон
  b05: 'storm',     // Король Обсидиана
  b06: 'storm',     // Звёздный Феникс
  b07: 'quake',     // Снежный Мамонт-Король
  b08: 'shuffle',   // Изумрудный Василиск
  b09: 'hide_one',  // Космический Сфинкс
  b10: 'fog',       // Владыка Ночных Теней
  b11: 'quake',     // Древний Лесной Энтыч
  b12: 'tremble',   // Император Лавы
  b13: 'hide_one',  // Повелитель Грибов
  b14: 'fog',       // Олень Полярного Сияния
  b15: 'fog',       // Хранитель 99 Ночи

  // Extended 25 bosses (b16..b40)
  b16: 'storm',     // Грозовой Грифон-Король
  b17: 'quake',     // Архи-Жук Бриллиант
  b18: 'shuffle',   // Император Мотыльков
  b19: 'fog',       // Кракен Глубин
  b20: 'quake',     // Огненный Змей Горыныч
  b21: 'tremble',   // Комета-Странник
  b22: 'hide_one',  // Малиновый Король Жвачек
  b23: 'frost',     // Волк Северного Ветра
  b24: 'fog',       // Золотой Олень Зари
  b25: 'storm',     // Рубиновый Виверн
  b26: 'tremble',   // Мраморный Колосс
  b27: 'shuffle',   // Лунная Королева Мотыльков
  b28: 'fog',       // Осьминог Зеркального Моря
  b29: 'shuffle',   // Нефритовый Змей
  b30: 'quake',     // Астероид-Хранитель
  b31: 'quake',     // Титановый Мамонт
  b32: 'hide_one',  // Сапфировый Василиск
  b33: 'hide_one',  // Фараон-Сфинкс Загадок
  b34: 'frost',     // Лорд Полярных Теней
  b35: 'storm',     // Пламенный Дракон Заката
  b36: 'shuffle',   // Солнечный Мотылёк
  b37: 'fog',       // Царь Глубин Кракенус
  b38: 'shuffle',   // Галактический Змей
  b39: 'tremble',   // Хранитель Комет 99
  b40: 'quake',     // Император Великого Рассвета
};

export const SOFT_BOSS_POWERS: readonly ActiveBossPowerId[] = ['storm', 'quake', 'frost'];
export const HARD_BOSS_POWERS: readonly ActiveBossPowerId[] = [
  'hide_one',
  'fog',
  'shuffle',
  'tremble',
];

export function isSoftBossPower(id: BossPowerId): boolean {
  return id === 'storm' || id === 'quake' || id === 'frost';
}

const SOFT_FALLBACK_MAP: Record<ActiveBossPowerId, ActiveBossPowerId> = {
  storm: 'storm',
  quake: 'quake',
  frost: 'frost',
  fog: 'frost',
  hide_one: 'storm',
  shuffle: 'storm',
  tremble: 'quake',
};

const SOFT_SECONDARY_MAP: Record<'storm' | 'quake' | 'frost', ActiveBossPowerId> = {
  storm: 'quake',
  quake: 'frost',
  frost: 'storm',
};

const SECONDARY_POWER_MAP: Record<ActiveBossPowerId, ActiveBossPowerId> = {
  storm: 'tremble',
  shuffle: 'hide_one',
  tremble: 'quake',
  quake: 'tremble',
  fog: 'storm',
  hide_one: 'shuffle',
  frost: 'fog',
};

export interface BossPowerConfig {
  primary: BossPowerId;
  secondary: ActiveBossPowerId | null;
  isTutorialCalm: boolean;
}

export function getBossBasePower(boss: Pick<MonsterDef, 'id' | 'kind'>): ActiveBossPowerId {
  const mapped = BOSS_POWER_ASSIGNMENTS[boss.id];
  if (mapped) return mapped;
  switch (boss.kind) {
    case 'deer_boss':
    case 'shadow_lord':
    case 'kraken_boss':
      return 'fog';
    case 'wolf_boss':
      return 'frost';
    case 'dragon_boss':
    case 'phoenix_boss':
      return 'storm';
    case 'mammoth_boss':
    case 'titan_boss':
    case 'golem_king':
    case 'serpent_boss':
      return 'quake';
    case 'sphinx_boss':
    case 'basilisk_boss':
      return 'hide_one';
    case 'moth_boss':
    case 'slime_boss':
      return 'shuffle';
    case 'comet_boss':
      return 'tremble';
    default:
      return 'tremble';
  }
}

export function getBossPowerConfig(
  boss: Pick<MonsterDef, 'id' | 'kind'>,
  options?: {
    milestoneNight?: number;
    nightsSurvived?: number;
    bossPowersEnabled?: boolean;
  }
): BossPowerConfig {
  const enabled = options?.bossPowersEnabled ?? true;
  if (!enabled) {
    return {primary: 'none', secondary: null, isTutorialCalm: false};
  }
  const night = options?.milestoneNight ?? options?.nightsSurvived ?? 1;

  // Nights 1-24: all boss obstruction abilities are completely disabled
  if (night < 25) {
    return {
      primary: 'none',
      secondary: null,
      isTutorialCalm: boss.id === 'b01' && night <= 1,
    };
  }

  const basePrimary = getBossBasePower(boss);

  // Nights 25-39: ONLY soft boss powers ('storm', 'quake', 'frost')
  if (night < 40) {
    const softPrimary = SOFT_FALLBACK_MAP[basePrimary] as 'storm' | 'quake' | 'frost';
    const softSecondary = SOFT_SECONDARY_MAP[softPrimary];
    return {
      primary: softPrimary,
      secondary: softSecondary,
      isTutorialCalm: false,
    };
  }

  // Night 40+ (including Night 99): full primary + secondary abilities including hard powers
  const secondary = SECONDARY_POWER_MAP[basePrimary];
  return {primary: basePrimary, secondary, isTutorialCalm: false};
}

export function pickBossPowerForQuestion(
  config: BossPowerConfig,
  turnIndex: number
): BossPowerId {
  if (config.primary === 'none') return 'none';
  if (!config.secondary) return config.primary;
  return turnIndex % 2 === 1 ? config.secondary : config.primary;
}

export function shouldAwardFirstPowerBonus(
  seenBossPowers: string[] | undefined,
  powerId: BossPowerId
): boolean {
  if (powerId === 'none') return false;
  return !(seenBossPowers ?? []).includes(powerId);
}

/**
 * Pure helper to swap two distinct indices in a 4-item choice array safely.
 */
export function swapChoiceIndices<T>(arr: readonly T[], idxA: number, idxB: number): T[] {
  if (
    idxA === idxB ||
    idxA < 0 ||
    idxB < 0 ||
    idxA >= arr.length ||
    idxB >= arr.length
  ) {
    return [...arr];
  }
  const next = [...arr];
  const tmp = next[idxA];
  next[idxA] = next[idxB];
  next[idxB] = tmp;
  return next;
}
