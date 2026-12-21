export type BiomeScenery = 'meadow' | 'crystals' | 'twilight' | 'castle' | 'lava' | 'aurora';

export interface BiomeDef {
  id: string;
  name: string;
  scenery: BiomeScenery;
  skyTop: string;
  skyBottom: string;
  hillFar: string;
  hillNear: string;
  groundTop: string;
  groundBottom: string;
  accentColor: string;
}

export type MonsterArchetype =
  | 'slime'
  | 'wolf'
  | 'mimic'
  | 'golem'
  | 'boar'
  | 'spider'
  | 'owl'
  | 'crab'
  | 'cactus'
  | 'ghost'
  | 'mushroom'
  | 'bat'
  | 'beetle'
  | 'crystal_orb'
  | 'lantern_imp'
  | 'fox_spirit'
  | 'slime_boss'
  | 'wolf_boss'
  | 'deer_boss'
  | 'dragon_boss'
  | 'titan_boss'
  | 'phoenix_boss'
  | 'mammoth_boss'
  | 'basilisk_boss'
  | 'sphinx_boss'
  | 'shadow_lord'
  | 'kraken_boss'
  | 'moth_boss'
  | 'golem_king'
  | 'serpent_boss'
  | 'comet_boss';

export type MonsterAccessory =
  | 'none'
  | 'horns'
  | 'crown'
  | 'crystals'
  | 'spikes'
  | 'flames'
  | 'wings'
  | 'halo'
  | 'rune_ring';

export type MonsterAnimStyle =
  | 'float'
  | 'bounce'
  | 'pulse'
  | 'sway'
  | 'tremble'
  | 'orbit'
  | 'stalk'
  | 'glimmer';

export type MonsterTraitId =
  | 'swift'
  | 'armored'
  | 'trickster'
  | 'ember'
  | 'frost'
  | 'crystal'
  | 'mystic'
  | 'toxic'
  | 'giant'
  | 'mirror'
  | 'thunder'
  | 'shield_phase'
  | 'enrage_fast'
  | 'shadow_veil'
  | 'star_aura';

export type EnemyStatusGroup =
  | 'armored'
  | 'swift'
  | 'trickster'
  | 'frost'
  | 'prize'
  | 'shadow';

export interface EnemyStatusMeta {
  id: EnemyStatusGroup;
  icon: string;
  shortBadge: string;
  label: string;
  battleTooltip: string;
  badgeClass: string;
}

export const ENEMY_STATUS_GROUPS: Record<EnemyStatusGroup, EnemyStatusMeta> = {
  armored: {
    id: 'armored',
    icon: '🛡️',
    shortBadge: 'Броня',
    label: 'Броня',
    battleTooltip:
      'Панцирь гасит половину первого удара. Кирка/топор из Гардероба или Супер-удар пробивают сразу!',
    badgeClass: 'bg-slate-500/35 text-slate-100 border-slate-300/45',
  },
  swift: {
    id: 'swift',
    icon: '💨',
    shortBadge: 'Шустрый',
    label: 'Шустрый',
    battleTooltip: 'Крит требует реакции, но крит-победа дарит +2 💎!',
    badgeClass: 'bg-sky-500/30 text-sky-100 border-sky-400/45',
  },
  trickster: {
    id: 'trickster',
    icon: '🎭',
    shortBadge: 'Хитрюга',
    label: 'Хитрюга',
    battleTooltip: 'Чаще даёт задания на внимание и поиск знака!',
    badgeClass: 'bg-fuchsia-500/30 text-fuchsia-100 border-fuchsia-400/45',
  },
  frost: {
    id: 'frost',
    icon: '❄️',
    shortBadge: 'Ледяной',
    label: 'Ледяной',
    battleTooltip: 'Боится жара: Супер-удар наносит +25% урона!',
    badgeClass: 'bg-cyan-500/30 text-cyan-100 border-cyan-300/50',
  },
  prize: {
    id: 'prize',
    icon: '✨',
    shortBadge: 'Призовой',
    label: 'Призовой',
    battleTooltip: 'Искрится сокровищами: победа даёт ×2 💎 награды!',
    badgeClass: 'bg-amber-400/30 text-amber-100 border-amber-300/55',
  },
  shadow: {
    id: 'shadow',
    icon: '🌑',
    shortBadge: 'Теневой',
    label: 'Теневой',
    battleTooltip: 'Прячется в дымке — первый верный ответ разгонит тень!',
    badgeClass: 'bg-purple-600/35 text-purple-100 border-purple-400/50',
  },
};

export interface MonsterTraitMeta {
  id: MonsterTraitId;
  statusGroup: EnemyStatusGroup;
  label: string;
  shortBadge: string;
  icon: string;
  description: string;
  badgeClass: string;
}

export const MONSTER_TRAITS: Record<MonsterTraitId, MonsterTraitMeta> = {
  swift: {
    id: 'swift',
    statusGroup: 'swift',
    label: 'Шустрый',
    shortBadge: 'Шустрый',
    icon: '💨',
    description: 'Очень подвижный — крит поймать сложнее, зато крит-победа дарит +2 💎!',
    badgeClass: 'bg-sky-500/25 text-sky-200 border-sky-400/40',
  },
  armored: {
    id: 'armored',
    statusGroup: 'armored',
    label: 'Бронированный',
    shortBadge: 'Броня',
    icon: '🛡️',
    description: 'Начинает бой с панцирем (50% от первого удара). Кирка и Супер-удар ломают броню сразу!',
    badgeClass: 'bg-slate-500/30 text-slate-100 border-slate-300/40',
  },
  trickster: {
    id: 'trickster',
    statusGroup: 'trickster',
    label: 'Хитрюга',
    shortBadge: 'Хитрюга',
    icon: '🎭',
    description: 'Чаще подбрасывает задания на знак и проверку «Верно / Ловушка»!',
    badgeClass: 'bg-fuchsia-500/25 text-fuchsia-200 border-fuchsia-400/40',
  },
  ember: {
    id: 'ember',
    statusGroup: 'prize',
    label: 'Огненный',
    shortBadge: 'Призовой',
    icon: '🔥',
    description: 'Несёт огненные самоцветы — победа приносит ×2 алмазов!',
    badgeClass: 'bg-orange-500/25 text-orange-200 border-orange-400/45',
  },
  frost: {
    id: 'frost',
    statusGroup: 'frost',
    label: 'Ледяной',
    shortBadge: 'Ледяной',
    icon: '❄️',
    description: 'Морозные кристаллы тают от огня: Супер-удар бьёт на +25% сильнее!',
    badgeClass: 'bg-cyan-500/25 text-cyan-100 border-cyan-300/45',
  },
  crystal: {
    id: 'crystal',
    statusGroup: 'prize',
    label: 'Кристальный',
    shortBadge: 'Призовой',
    icon: '💎',
    description: 'Хранит блеск пещеры — победа над ним удваивает 💎 за этап!',
    badgeClass: 'bg-teal-500/25 text-teal-100 border-teal-300/45',
  },
  mystic: {
    id: 'mystic',
    statusGroup: 'trickster',
    label: 'Загадочный',
    shortBadge: 'Хитрюга',
    icon: '🔮',
    description: 'Любит загадки на внимание — проверяй знаки и условия!',
    badgeClass: 'bg-violet-500/25 text-violet-200 border-violet-400/40',
  },
  toxic: {
    id: 'toxic',
    statusGroup: 'shadow',
    label: 'Споровый',
    shortBadge: 'Теневой',
    icon: '🍃',
    description: 'Напускает туман из спор — первый верный ответ сразу его рассеет!',
    badgeClass: 'bg-lime-500/25 text-lime-200 border-lime-400/40',
  },
  giant: {
    id: 'giant',
    statusGroup: 'armored',
    label: 'Великан',
    shortBadge: 'Броня',
    icon: '⛰️',
    description: 'Толстая шкура защищает от первого удара, но боится Кирки и Супер-удара!',
    badgeClass: 'bg-amber-500/25 text-amber-200 border-amber-400/45',
  },
  mirror: {
    id: 'mirror',
    statusGroup: 'trickster',
    label: 'Зеркальный',
    shortBadge: 'Хитрюга',
    icon: '🪞',
    description: 'Любит ловушки «Верно/Ложь» — будь внимательна к деталям!',
    badgeClass: 'bg-indigo-400/25 text-indigo-100 border-indigo-300/45',
  },
  thunder: {
    id: 'thunder',
    statusGroup: 'frost',
    label: 'Грозовой',
    shortBadge: 'Ледяной',
    icon: '⚡',
    description: 'Заряжен стихией — Супер-удар наносит ему +25% урона!',
    badgeClass: 'bg-yellow-400/25 text-yellow-200 border-yellow-300/45',
  },
  shield_phase: {
    id: 'shield_phase',
    statusGroup: 'armored',
    label: 'Фаза щита',
    shortBadge: 'Броня',
    icon: '🔷',
    description: 'Прикрыт панцирем — Кирка или Супер-удар пробивают его насквозь!',
    badgeClass: 'bg-blue-500/30 text-blue-100 border-blue-300/50',
  },
  enrage_fast: {
    id: 'enrage_fast',
    statusGroup: 'swift',
    label: 'Яростный',
    shortBadge: 'Шустрый',
    icon: '💢',
    description: 'Очень быстрый! Решай уверенно, а крит-победа даст +2 💎.',
    badgeClass: 'bg-rose-500/30 text-rose-100 border-rose-400/50',
  },
  shadow_veil: {
    id: 'shadow_veil',
    statusGroup: 'shadow',
    label: 'Теневая вуаль',
    shortBadge: 'Теневой',
    icon: '🌑',
    description: 'Прячется в мягкой дымке — первый точный удар сразу зажжёт свет!',
    badgeClass: 'bg-purple-600/30 text-purple-100 border-purple-400/45',
  },
  star_aura: {
    id: 'star_aura',
    statusGroup: 'prize',
    label: 'Звёздная аура',
    shortBadge: 'Призовой',
    icon: '✨',
    description: 'Легендарное сияние — победа приносит ×2 💎 награды!',
    badgeClass: 'bg-amber-400/30 text-amber-100 border-amber-300/60',
  },
};

export const MONSTER_ANIM_CLASS: Record<MonsterAnimStyle, string> = {
  float: 'animate-float-slow',
  bounce: 'animate-monster-bounce',
  pulse: 'animate-monster-pulse',
  sway: 'animate-monster-sway',
  tremble: 'animate-monster-tremble',
  orbit: 'animate-monster-orbit',
  stalk: 'animate-monster-stalk',
  glimmer: 'animate-monster-glimmer',
};

export const MONSTER_ANIM_LABELS: Record<MonsterAnimStyle, string> = {
  float: 'Парение',
  bounce: 'Прыжки',
  pulse: 'Пульсация',
  sway: 'Покачивание',
  tremble: 'Дрожь',
  orbit: 'Кружит',
  stalk: 'Крадётся',
  glimmer: 'Мерцание',
};

export interface MonsterDef {
  id: string;
  name: string;
  kind: MonsterArchetype;
  accessory: MonsterAccessory;
  animStyle: MonsterAnimStyle;
  trait: MonsterTraitId;
  isBoss: boolean;
  baseHp: number;
  taunt: string;
  colors: [string, string, string];
}
