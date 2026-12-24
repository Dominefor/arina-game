import {BOSS_MILESTONE_BY_NIGHT} from './bossChronicles';
import {EXTENDED_BOSS_MONSTERS, EXTENDED_REGULAR_MONSTERS} from './extendedMonsters';
import {
  MONSTER_ANIM_CLASS,
  MONSTER_ANIM_LABELS,
  MONSTER_TRAITS,
  type BiomeDef,
  type BiomeScenery,
  type MonsterAccessory,
  type MonsterAnimStyle,
  type MonsterArchetype,
  type MonsterDef,
  type MonsterTraitId,
  type MonsterTraitMeta,
} from './monsterTypes';

export {
  MONSTER_ANIM_CLASS,
  MONSTER_ANIM_LABELS,
  MONSTER_TRAITS,
  type BiomeDef,
  type BiomeScenery,
  type MonsterAccessory,
  type MonsterAnimStyle,
  type MonsterArchetype,
  type MonsterDef,
  type MonsterTraitId,
  type MonsterTraitMeta,
};

export const BIOMES: BiomeDef[] = [
  {
    id: 'day_forest',
    name: 'Солнечная опушка',
    scenery: 'meadow',
    skyTop: '#163554',
    skyBottom: '#2d637d',
    hillFar: '#1d4a49',
    hillNear: '#163b36',
    groundTop: '#215c45',
    groundBottom: '#123326',
    accentColor: '#34d399',
  },
  {
    id: 'emerald_cave',
    name: 'Изумрудная пещера',
    scenery: 'crystals',
    skyTop: '#0d2236',
    skyBottom: '#173b4f',
    hillFar: '#143342',
    hillNear: '#102733',
    groundTop: '#174247',
    groundBottom: '#0b2126',
    accentColor: '#2dd4bf',
  },
  {
    id: 'night_forest',
    name: 'Сумеречный лес',
    scenery: 'twilight',
    skyTop: '#120f2b',
    skyBottom: '#2a2161',
    hillFar: '#1d1847',
    hillNear: '#161238',
    groundTop: '#211c52',
    groundBottom: '#0f0c29',
    accentColor: '#a78bfa',
  },
  {
    id: 'crystal_castle',
    name: 'Замок Кристаллов',
    scenery: 'castle',
    skyTop: '#1d0f36',
    skyBottom: '#431e6b',
    hillFar: '#2c154a',
    hillNear: '#210f3b',
    groundTop: '#311854',
    groundBottom: '#170a2b',
    accentColor: '#f472b6',
  },
  {
    id: 'aurora_peak',
    name: 'Пик Полярного Сияния',
    scenery: 'aurora',
    skyTop: '#0b1c36',
    skyBottom: '#16455e',
    hillFar: '#183857',
    hillNear: '#102840',
    groundTop: '#1d405e',
    groundBottom: '#0d1f33',
    accentColor: '#38bdf8',
  },
  {
    id: 'lava_depths',
    name: 'Огненные Недра',
    scenery: 'lava',
    skyTop: '#240b18',
    skyBottom: '#4a1826',
    hillFar: '#36131f',
    hillNear: '#260d17',
    groundTop: '#3b151e',
    groundBottom: '#1b080e',
    accentColor: '#fb923c',
  },
];

// Core 30 regular monsters (m01..m30)
const BASE_REGULAR_MONSTERS: MonsterDef[] = [
  {id: 'm01', name: 'Кубический Слизень', kind: 'slime', accessory: 'none', animStyle: 'bounce', trait: 'swift', isBoss: false, baseHp: 30, taunt: 'Буль-буль!', colors: ['#34d399', '#10b981', '#047857']},
  {id: 'm02', name: 'Лазурный Слизень', kind: 'slime', accessory: 'crystals', animStyle: 'glimmer', trait: 'crystal', isBoss: false, baseHp: 30, taunt: 'Я блестящий!', colors: ['#38bdf8', '#0284c7', '#075985']},
  {id: 'm03', name: 'Ягодный Желейка', kind: 'slime', accessory: 'spikes', animStyle: 'bounce', trait: 'trickster', isBoss: false, baseHp: 30, taunt: 'Прыг-скок!', colors: ['#f472b6', '#db2777', '#831843']},
  {id: 'm04', name: 'Лесной Волчонок', kind: 'wolf', accessory: 'none', animStyle: 'stalk', trait: 'swift', isBoss: false, baseHp: 30, taunt: 'У-у-у!', colors: ['#94a3b8', '#64748b', '#334155']},
  {id: 'm05', name: 'Полярный Волк', kind: 'wolf', accessory: 'crystals', animStyle: 'glimmer', trait: 'frost', isBoss: false, baseHp: 55, taunt: 'Холодный счёт!', colors: ['#e0f2fe', '#7dd3fc', '#0369a1']},
  {id: 'm06', name: 'Огненный Шакал', kind: 'wolf', accessory: 'flames', animStyle: 'pulse', trait: 'ember', isBoss: false, baseHp: 60, taunt: 'Горячо!', colors: ['#fb923c', '#ea580c', '#7c2d12']},
  {id: 'm07', name: 'Грибной Мимик', kind: 'mimic', accessory: 'none', animStyle: 'sway', trait: 'trickster', isBoss: false, baseHp: 30, taunt: 'Не спутаешь?', colors: ['#fb7185', '#e11d48', '#fef3c7']},
  {id: 'm08', name: 'Синий Мухоморчик', kind: 'mimic', accessory: 'crystals', animStyle: 'pulse', trait: 'toxic', isBoss: false, baseHp: 55, taunt: 'Споры знаний!', colors: ['#818cf8', '#4f46e5', '#e0e7ff']},
  {id: 'm09', name: 'Золотой Трюфель', kind: 'mimic', accessory: 'crown', animStyle: 'glimmer', trait: 'star_aura', isBoss: false, baseHp: 55, taunt: 'Сосчитай пятна!', colors: ['#fbbf24', '#d97706', '#fef3c7']},
  {id: 'm10', name: 'Обсидиановый Голем', kind: 'golem', accessory: 'none', animStyle: 'stalk', trait: 'armored', isBoss: false, baseHp: 60, taunt: 'Крепкий камень!', colors: ['#818cf8', '#4338ca', '#1e1b4b']},
  {id: 'm11', name: 'Изумрудный Голем', kind: 'golem', accessory: 'crystals', animStyle: 'pulse', trait: 'crystal', isBoss: false, baseHp: 60, taunt: 'Руны светятся!', colors: ['#34d399', '#059669', '#064e3b']},
  {id: 'm12', name: 'Медный Страж', kind: 'golem', accessory: 'spikes', animStyle: 'tremble', trait: 'giant', isBoss: false, baseHp: 60, taunt: 'Клац-клац!', colors: ['#fb923c', '#b45309', '#451a03']},
  {id: 'm13', name: 'Моховой Кабанчик', kind: 'boar', accessory: 'none', animStyle: 'stalk', trait: 'toxic', isBoss: false, baseHp: 30, taunt: 'Хрю-хрю!', colors: ['#4ade80', '#15803d', '#fef08a']},
  {id: 'm14', name: 'Рогатый Вепрь', kind: 'boar', accessory: 'horns', animStyle: 'tremble', trait: 'giant', isBoss: false, baseHp: 60, taunt: 'Держись!', colors: ['#a8a29e', '#57534e', '#f8fafc']},
  {id: 'm15', name: 'Кристальный Паучок', kind: 'spider', accessory: 'crystals', animStyle: 'orbit', trait: 'crystal', isBoss: false, baseHp: 30, taunt: 'Паутинка цифр!', colors: ['#c084fc', '#7e22ce', '#22d3ee']},
  {id: 'm16', name: 'Ночной Ткач', kind: 'spider', accessory: 'spikes', animStyle: 'stalk', trait: 'shadow_veil', isBoss: false, baseHp: 55, taunt: 'Восемь лапок!', colors: ['#475569', '#1e293b', '#f43f5e']},
  {id: 'm17', name: 'Сова-Озорница', kind: 'owl', accessory: 'none', animStyle: 'sway', trait: 'mystic', isBoss: false, baseHp: 30, taunt: 'Угу-угу!', colors: ['#d97706', '#92400e', '#fef3c7']},
  {id: 'm18', name: 'Звёздный Филин', kind: 'owl', accessory: 'wings', animStyle: 'float', trait: 'star_aura', isBoss: false, baseHp: 55, taunt: 'Проверь логику!', colors: ['#6366f1', '#312e81', '#fde047']},
  {id: 'm19', name: 'Механический Краб', kind: 'crab', accessory: 'spikes', animStyle: 'sway', trait: 'armored', isBoss: false, baseHp: 55, taunt: 'Щёлк-щёлк!', colors: ['#fb7185', '#be123c', '#94a3b8']},
  {id: 'm20', name: 'Лавовый Краб', kind: 'crab', accessory: 'flames', animStyle: 'tremble', trait: 'ember', isBoss: false, baseHp: 60, taunt: 'Огненные клешни!', colors: ['#f97316', '#9a3412', '#fde047']},
  {id: 'm21', name: 'Колючий Кактусик', kind: 'cactus', accessory: 'spikes', animStyle: 'sway', trait: 'armored', isBoss: false, baseHp: 30, taunt: 'Не уколись!', colors: ['#4ade80', '#16a34a', '#fde047']},
  {id: 'm22', name: 'Пустынный Кактус', kind: 'cactus', accessory: 'crown', animStyle: 'pulse', trait: 'mystic', isBoss: false, baseHp: 55, taunt: 'Цветок на макушке!', colors: ['#2dd4bf', '#0f766e', '#f472b6']},
  {id: 'm23', name: 'Весёлый Призрак', kind: 'ghost', accessory: 'none', animStyle: 'float', trait: 'swift', isBoss: false, baseHp: 30, taunt: 'У-у-у-у!', colors: ['#e0f2fe', '#93c5fd', '#1e3a8a']},
  {id: 'm24', name: 'Зеркальный Дух', kind: 'ghost', accessory: 'crystals', animStyle: 'orbit', trait: 'mirror', isBoss: false, baseHp: 55, taunt: 'Угадай ответ!', colors: ['#f0abfc', '#a855f7', '#3b0764']},
  {id: 'm25', name: 'Светлячок-Шалун', kind: 'owl', accessory: 'flames', animStyle: 'bounce', trait: 'ember', isBoss: false, baseHp: 30, taunt: 'Искорка!', colors: ['#fde047', '#eab308', '#713f12']},
  {id: 'm26', name: 'Теневой Енот', kind: 'boar', accessory: 'none', animStyle: 'stalk', trait: 'shadow_veil', isBoss: false, baseHp: 30, taunt: 'Спрячу цифру!', colors: ['#64748b', '#334155', '#e2e8f0']},
  {id: 'm27', name: 'Рубиновый Слизень', kind: 'slime', accessory: 'flames', animStyle: 'pulse', trait: 'ember', isBoss: false, baseHp: 30, taunt: 'Жарко!', colors: ['#fb7185', '#e11d48', '#881337']},
  {id: 'm28', name: 'Снежный Големчик', kind: 'golem', accessory: 'none', animStyle: 'sway', trait: 'frost', isBoss: false, baseHp: 55, taunt: 'Морозный счёт!', colors: ['#bae6fd', '#38bdf8', '#0284c7']},
  {id: 'm29', name: 'Лунный Паучок', kind: 'spider', accessory: 'wings', animStyle: 'orbit', trait: 'mystic', isBoss: false, baseHp: 30, taunt: 'Быстрее ветра!', colors: ['#818cf8', '#3730a3', '#fef08a']},
  {id: 'm30', name: 'Сумеречный Призрак', kind: 'ghost', accessory: 'horns', animStyle: 'float', trait: 'shadow_veil', isBoss: false, baseHp: 55, taunt: 'Свет победит!', colors: ['#a78bfa', '#5b21b6', '#22d3ee']},
];

// Core 15 towering bosses (b01..b15)
const BASE_BOSS_MONSTERS: MonsterDef[] = [
  {id: 'b01', name: 'Король Слизней', kind: 'slime_boss', accessory: 'crown', animStyle: 'bounce', trait: 'giant', isBoss: true, baseHp: 150, taunt: 'Мой желейный замок непобедим!', colors: ['#34d399', '#059669', '#fde047']},
  {id: 'b02', name: 'Ледяной Волк', kind: 'wolf_boss', accessory: 'crystals', animStyle: 'stalk', trait: 'frost', isBoss: true, baseHp: 165, taunt: 'Морозный ветер проверит твой счёт!', colors: ['#7dd3fc', '#0369a1', '#e0f2fe']},
  {id: 'b03', name: 'Теневой Олень 99 Ночей', kind: 'deer_boss', accessory: 'horns', animStyle: 'glimmer', trait: 'shadow_veil', isBoss: true, baseHp: 180, taunt: 'Докажи силу у костра!', colors: ['#6366f1', '#312e81', '#fbbf24']},
  {id: 'b04', name: 'Кристальный Дракон', kind: 'dragon_boss', accessory: 'wings', animStyle: 'float', trait: 'shield_phase', isBoss: true, baseHp: 195, taunt: 'Сокровища под защитой!', colors: ['#ec4899', '#7e22ce', '#22d3ee']},
  {id: 'b05', name: 'Король Обсидиана', kind: 'titan_boss', accessory: 'crown', animStyle: 'pulse', trait: 'armored', isBoss: true, baseHp: 190, taunt: 'Моя броня — тысячи рун!', colors: ['#4f46e5', '#1e1b4b', '#38bdf8']},
  {id: 'b06', name: 'Звёздный Феникс', kind: 'phoenix_boss', accessory: 'flames', animStyle: 'float', trait: 'ember', isBoss: true, baseHp: 175, taunt: 'Ярче всех комет!', colors: ['#fb923c', '#e11d48', '#fef08a']},
  {id: 'b07', name: 'Снежный Мамонт-Король', kind: 'mammoth_boss', accessory: 'horns', animStyle: 'stalk', trait: 'giant', isBoss: true, baseHp: 210, taunt: 'Топ-топ по сугробам!', colors: ['#93c5fd', '#1d4ed8', '#f8fafc']},
  {id: 'b08', name: 'Изумрудный Василиск', kind: 'basilisk_boss', accessory: 'crystals', animStyle: 'sway', trait: 'trickster', isBoss: true, baseHp: 185, taunt: 'Хитрые задачи ждут!', colors: ['#34d399', '#065f46', '#fde047']},
  {id: 'b09', name: 'Космический Сфинкс', kind: 'sphinx_boss', accessory: 'crown', animStyle: 'orbit', trait: 'mystic', isBoss: true, baseHp: 200, taunt: 'Разгадай мою загадку!', colors: ['#fbbf24', '#92400e', '#a78bfa']},
  {id: 'b10', name: 'Владыка Ночных Теней', kind: 'shadow_lord', accessory: 'wings', animStyle: 'float', trait: 'shadow_veil', isBoss: true, baseHp: 215, taunt: 'Только знания зажгут свет!', colors: ['#a855f7', '#2e1065', '#f472b6']},
  {id: 'b11', name: 'Древний Лесной Энтыч', kind: 'titan_boss', accessory: 'crystals', animStyle: 'sway', trait: 'shield_phase', isBoss: true, baseHp: 185, taunt: 'Корни держат тайну!', colors: ['#22c55e', '#14532d', '#fbbf24']},
  {id: 'b12', name: 'Император Лавы', kind: 'dragon_boss', accessory: 'flames', animStyle: 'tremble', trait: 'enrage_fast', isBoss: true, baseHp: 215, taunt: 'Не обожгись в счёте!', colors: ['#f97316', '#991b1b', '#fde047']},
  {id: 'b13', name: 'Повелитель Грибов', kind: 'mammoth_boss', accessory: 'crown', animStyle: 'bounce', trait: 'toxic', isBoss: true, baseHp: 165, taunt: 'Грибное войско вперёд!', colors: ['#fb7185', '#9f1239', '#fef3c7']},
  {id: 'b14', name: 'Олень Полярного Сияния', kind: 'deer_boss', accessory: 'crystals', animStyle: 'glimmer', trait: 'star_aura', isBoss: true, baseHp: 215, taunt: 'Северное сияние зовёт!', colors: ['#2dd4bf', '#0f766e', '#e0f2fe']},
  {id: 'b15', name: 'Хранитель 99 Ночи', kind: 'shadow_lord', accessory: 'crown', animStyle: 'orbit', trait: 'star_aura', isBoss: true, baseHp: 220, taunt: 'Финальное испытание костра!', colors: ['#f472b6', '#312e81', '#fde047']},
];

// Combined rosters: 130 regular monsters + 40 bosses
export const REGULAR_MONSTERS: MonsterDef[] = [
  ...BASE_REGULAR_MONSTERS,
  ...EXTENDED_REGULAR_MONSTERS,
];

export const BOSS_MONSTERS: MonsterDef[] = [
  ...BASE_BOSS_MONSTERS,
  ...EXTENDED_BOSS_MONSTERS,
];

export function getBiomeForWave(waveIndex: number, totalWaves: number): BiomeDef {
  const ratio = waveIndex / Math.max(1, totalWaves);
  const idx = Math.min(BIOMES.length - 1, Math.floor(ratio * BIOMES.length));
  return BIOMES[idx];
}

export function getBiomeForExpedition(
  presetId?: string,
  randomSeed = 0,
  isRandomBiome = false
): BiomeDef {
  if (isRandomBiome || !presetId || presetId === 'random' || presetId === 'custom') {
    const idx = Math.abs(Math.floor(randomSeed)) % BIOMES.length;
    return BIOMES[idx];
  }
  switch (presetId) {
    case 'sunny_warmup':
      return BIOMES[0]; // Солнечная опушка
    case 'mul_hunt':
      return BIOMES[1]; // Изумрудная пещера
    case 'div_mystery':
      return BIOMES[2]; // Сумеречный лес
    case 'keen_eye':
      return BIOMES[3]; // Замок Кристаллов
    case 'logic_stories':
      return BIOMES[4]; // Пик Полярного Сияния
    case 'night_deer_boss':
      return BIOMES[5]; // Огненные Недра
    case 'order_ops':
      return BIOMES[3]; // Замок Кристаллов
    default: {
      const idx = Math.abs(Math.floor(randomSeed)) % BIOMES.length;
      return BIOMES[idx];
    }
  }
}

const RESERVED_MILESTONE_BOSS_IDS = new Set(
  Object.values(BOSS_MILESTONE_BY_NIGHT).map((m) => m.bossId)
);

const LIGHT_EARLY_BOSS_IDS = ['b22', 'b13', 'b18', 'b11', 'b16', 'b29', 'b36'];

// Partition non-milestone bosses across night bands so every boss (b01..b40) appears in progression
const BOSS_BAND_1_14 = ['b22', 'b13', 'b18', 'b11', 'b16', 'b23', 'b29', 'b36'];
const BOSS_BAND_15_34 = ['b17', 'b21', 'b27', 'b29', 'b32', 'b36', 'b23', 'b18'];
const BOSS_BAND_35_59 = ['b12', 'b19', 'b20', 'b24', 'b26', 'b28', 'b33', 'b37'];
const BOSS_BAND_60_98 = ['b25', 'b30', 'b31', 'b34', 'b35', 'b38', 'b39'];

export function pickBossForNight(
  nightsSurvived: number,
  presetId?: string,
  recentBossIds: string[] = []
): MonsterDef {
  // Exact story milestone nights always feature their canonical boss
  const milestone = BOSS_MILESTONE_BY_NIGHT[nightsSurvived];
  if (milestone && presetId !== 'night_deer_boss') {
    const found = BOSS_MONSTERS.find((b) => b.id === milestone.bossId);
    if (found) return found;
  }

  if (presetId === 'night_deer_boss') {
    return BOSS_MONSTERS.find((b) => b.id === 'b03') || BOSS_MONSTERS[0];
  }

  if (nightsSurvived === 1 && presetId === 'sunny_warmup') {
    return BOSS_MONSTERS.find((b) => b.id === 'b01') || BOSS_MONSTERS[0];
  }

  let candidateIds: string[];
  if (nightsSurvived >= 2 && nightsSurvived <= 4) {
    candidateIds = LIGHT_EARLY_BOSS_IDS;
  } else if (nightsSurvived <= 14) {
    candidateIds = BOSS_BAND_1_14;
  } else if (nightsSurvived <= 34) {
    candidateIds = BOSS_BAND_15_34;
  } else if (nightsSurvived <= 59) {
    candidateIds = BOSS_BAND_35_59;
  } else {
    candidateIds = BOSS_BAND_60_98;
  }

  const isAllowedRegularBoss = (b: MonsterDef) =>
    !RESERVED_MILESTONE_BOSS_IDS.has(b.id) &&
    !(nightsSurvived < 5 && b.kind === 'wolf_boss');

  const bandPool = BOSS_MONSTERS.filter(
    (b) => candidateIds.includes(b.id) && isAllowedRegularBoss(b)
  );
  const allNonReserved = BOSS_MONSTERS.filter(isAllowedRegularBoss);
  const nonRepeat = bandPool.filter((b) => !recentBossIds.includes(b.id));
  const fallbackNonRepeat = allNonReserved.filter((b) => !recentBossIds.includes(b.id));
  const activePool =
    nonRepeat.length > 0
      ? nonRepeat
      : bandPool.length > 0
      ? bandPool
      : fallbackNonRepeat.length > 0
      ? fallbackNonRepeat
      : allNonReserved;
  return activePool[Math.floor(Math.random() * activePool.length)];
}

function scaleRegularMonsterHp(monster: MonsterDef, stageCount: number, index: number): number {
  const stepBump = (index % 2) * 5;
  const isHeavy = monster.baseHp >= 55;
  if (isHeavy) {
    if (stageCount <= 3) {
      return monster.baseHp >= 60 ? 105 : 100;
    }
    if (stageCount === 4) {
      return monster.baseHp >= 60 ? 110 : 105;
    }
    return 110;
  }
  if (stageCount <= 3) {
    return 85 + stepBump;
  }
  if (stageCount === 4) {
    return 90 + stepBump;
  }
  return 95 + stepBump;
}

function scaleBossHp(
  boss: MonsterDef,
  stageCount: number,
  presetId?: string,
  nightsSurvived = 1
): number {
  const norm = Math.max(0, Math.min(1, (boss.baseHp - 150) / 70));
  const isMilestoneOrLate =
    RESERVED_MILESTONE_BOSS_IDS.has(boss.id) ||
    nightsSurvived >= 35 ||
    presetId === 'night_deer_boss';

  if (isMilestoneOrLate) {
    if (presetId === 'night_deer_boss') {
      return 300;
    }
    const nightBump = nightsSurvived >= 75 ? 25 : nightsSurvived >= 35 ? 15 : stageCount >= 5 ? 10 : 0;
    const raw = Math.round((280 + norm * 40 + nightBump) / 5) * 5;
    return Math.max(280, Math.min(340, raw));
  }

  const stageBump = stageCount >= 5 ? 10 : stageCount === 4 ? 5 : 0;
  const raw = Math.round((240 + norm * 20 + stageBump) / 5) * 5;
  return Math.max(240, Math.min(270, raw));
}

export function pickMonstersForRun(
  totalWaves: number,
  presetId?: string,
  nightsSurvived = 1,
  recentBossIds: string[] = []
): MonsterDef[] {
  const pool = [...REGULAR_MONSTERS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const stageCount = Math.max(2, totalWaves);
  const list: MonsterDef[] = [];
  for (let i = 0; i < stageCount - 1; i++) {
    const chosen = pool[i % pool.length];
    list.push({
      ...chosen,
      baseHp: scaleRegularMonsterHp(chosen, stageCount, i),
    });
  }
  const boss = pickBossForNight(nightsSurvived, presetId, recentBossIds);
  list.push({
    ...boss,
    baseHp: scaleBossHp(boss, stageCount, presetId, nightsSurvived),
  });
  return list;
}
