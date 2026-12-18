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
  | 'slime_boss'
  | 'wolf_boss'
  | 'deer_boss'
  | 'dragon_boss'
  | 'titan_boss'
  | 'phoenix_boss'
  | 'mammoth_boss'
  | 'basilisk_boss'
  | 'sphinx_boss'
  | 'shadow_lord';

export type MonsterAccessory = 'none' | 'horns' | 'crown' | 'crystals' | 'spikes' | 'flames' | 'wings';

export interface MonsterDef {
  id: string;
  name: string;
  kind: MonsterArchetype;
  accessory: MonsterAccessory;
  isBoss: boolean;
  baseHp: number;
  taunt: string;
  colors: [string, string, string];
}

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

// 30 distinct regular monster varieties
export const REGULAR_MONSTERS: MonsterDef[] = [
  {id: 'm01', name: 'Кубический Слизень', kind: 'slime', accessory: 'none', isBoss: false, baseHp: 35, taunt: 'Буль-буль!', colors: ['#34d399', '#10b981', '#047857']},
  {id: 'm02', name: 'Лазурный Слизень', kind: 'slime', accessory: 'crystals', isBoss: false, baseHp: 45, taunt: 'Я блестящий!', colors: ['#38bdf8', '#0284c7', '#075985']},
  {id: 'm03', name: 'Ягодный Желейка', kind: 'slime', accessory: 'spikes', isBoss: false, baseHp: 45, taunt: 'Прыг-скок!', colors: ['#f472b6', '#db2777', '#831843']},
  {id: 'm04', name: 'Лесной Волчонок', kind: 'wolf', accessory: 'none', isBoss: false, baseHp: 50, taunt: 'У-у-у!', colors: ['#94a3b8', '#64748b', '#334155']},
  {id: 'm05', name: 'Полярный Волк', kind: 'wolf', accessory: 'crystals', isBoss: false, baseHp: 55, taunt: 'Холодный счёт!', colors: ['#e0f2fe', '#7dd3fc', '#0369a1']},
  {id: 'm06', name: 'Огненный Шакал', kind: 'wolf', accessory: 'flames', isBoss: false, baseHp: 60, taunt: 'Горячо!', colors: ['#fb923c', '#ea580c', '#7c2d12']},
  {id: 'm07', name: 'Грибной Мимик', kind: 'mimic', accessory: 'none', isBoss: false, baseHp: 45, taunt: 'Не спутаешь?', colors: ['#fb7185', '#e11d48', '#fef3c7']},
  {id: 'm08', name: 'Синий Мухоморчик', kind: 'mimic', accessory: 'crystals', isBoss: false, baseHp: 55, taunt: 'Споры знаний!', colors: ['#818cf8', '#4f46e5', '#e0e7ff']},
  {id: 'm09', name: 'Золотой Трюфель', kind: 'mimic', accessory: 'crown', isBoss: false, baseHp: 60, taunt: 'Сосчитай пятна!', colors: ['#fbbf24', '#d97706', '#fef3c7']},
  {id: 'm10', name: 'Обсидиановый Голем', kind: 'golem', accessory: 'none', isBoss: false, baseHp: 65, taunt: 'Крепкий камень!', colors: ['#818cf8', '#4338ca', '#1e1b4b']},
  {id: 'm11', name: 'Изумрудный Голем', kind: 'golem', accessory: 'crystals', isBoss: false, baseHp: 70, taunt: 'Руны светятся!', colors: ['#34d399', '#059669', '#064e3b']},
  {id: 'm12', name: 'Медный Страж', kind: 'golem', accessory: 'spikes', isBoss: false, baseHp: 65, taunt: 'Клац-клац!', colors: ['#fb923c', '#b45309', '#451a03']},
  {id: 'm13', name: 'Моховой Кабанчик', kind: 'boar', accessory: 'none', isBoss: false, baseHp: 50, taunt: 'Хрю-хрю!', colors: ['#4ade80', '#15803d', '#fef08a']},
  {id: 'm14', name: 'Рогатый Вепрь', kind: 'boar', accessory: 'horns', isBoss: false, baseHp: 60, taunt: 'Держись!', colors: ['#a8a29e', '#57534e', '#f8fafc']},
  {id: 'm15', name: 'Кристальный Паучок', kind: 'spider', accessory: 'crystals', isBoss: false, baseHp: 50, taunt: 'Паутинка цифр!', colors: ['#c084fc', '#7e22ce', '#22d3ee']},
  {id: 'm16', name: 'Ночной Ткач', kind: 'spider', accessory: 'spikes', isBoss: false, baseHp: 55, taunt: 'Восемь лапок!', colors: ['#475569', '#1e293b', '#f43f5e']},
  {id: 'm17', name: 'Сова-Озорница', kind: 'owl', accessory: 'none', isBoss: false, baseHp: 45, taunt: 'Угу-угу!', colors: ['#d97706', '#92400e', '#fef3c7']},
  {id: 'm18', name: 'Звёздный Филин', kind: 'owl', accessory: 'wings', isBoss: false, baseHp: 55, taunt: 'Проверь логику!', colors: ['#6366f1', '#312e81', '#fde047']},
  {id: 'm19', name: 'Механический Краб', kind: 'crab', accessory: 'spikes', isBoss: false, baseHp: 55, taunt: 'Щёлк-щёлк!', colors: ['#fb7185', '#be123c', '#94a3b8']},
  {id: 'm20', name: 'Лавовый Краб', kind: 'crab', accessory: 'flames', isBoss: false, baseHp: 65, taunt: 'Огненные клешни!', colors: ['#f97316', '#9a3412', '#fde047']},
  {id: 'm21', name: 'Колючий Кактусик', kind: 'cactus', accessory: 'spikes', isBoss: false, baseHp: 50, taunt: 'Не уколись!', colors: ['#4ade80', '#16a34a', '#fde047']},
  {id: 'm22', name: 'Пустынный Кактус', kind: 'cactus', accessory: 'crown', isBoss: false, baseHp: 55, taunt: 'Цветок на макушке!', colors: ['#2dd4bf', '#0f766e', '#f472b6']},
  {id: 'm23', name: 'Весёлый Призрак', kind: 'ghost', accessory: 'none', isBoss: false, baseHp: 45, taunt: 'У-у-у-у!', colors: ['#e0f2fe', '#93c5fd', '#1e3a8a']},
  {id: 'm24', name: 'Зеркальный Дух', kind: 'ghost', accessory: 'crystals', isBoss: false, baseHp: 60, taunt: 'Угадай ответ!', colors: ['#f0abfc', '#a855f7', '#3b0764']},
  {id: 'm25', name: 'Светлячок-Шалун', kind: 'owl', accessory: 'flames', isBoss: false, baseHp: 50, taunt: 'Искорка!', colors: ['#fde047', '#eab308', '#713f12']},
  {id: 'm26', name: 'Теневой Енот', kind: 'boar', accessory: 'none', isBoss: false, baseHp: 50, taunt: 'Спрячу цифру!', colors: ['#64748b', '#334155', '#e2e8f0']},
  {id: 'm27', name: 'Рубиновый Слизень', kind: 'slime', accessory: 'flames', isBoss: false, baseHp: 60, taunt: 'Жарко!', colors: ['#fb7185', '#e11d48', '#881337']},
  {id: 'm28', name: 'Снежный Големчик', kind: 'golem', accessory: 'none', isBoss: false, baseHp: 55, taunt: 'Морозный счёт!', colors: ['#bae6fd', '#38bdf8', '#0284c7']},
  {id: 'm29', name: 'Лунный Паучок', kind: 'spider', accessory: 'wings', isBoss: false, baseHp: 60, taunt: 'Быстрее ветра!', colors: ['#818cf8', '#3730a3', '#fef08a']},
  {id: 'm30', name: 'Сумеречный Призрак', kind: 'ghost', accessory: 'horns', isBoss: false, baseHp: 65, taunt: 'Свет победит!', colors: ['#a78bfa', '#5b21b6', '#22d3ee']},
];

// 15 powerful, towering Boss varieties
export const BOSS_MONSTERS: MonsterDef[] = [
  {id: 'b01', name: 'Король Слизней', kind: 'slime_boss', accessory: 'crown', isBoss: true, baseHp: 150, taunt: 'Мой желейный замок непобедим!', colors: ['#34d399', '#059669', '#fde047']},
  {id: 'b02', name: 'Ледяной Волк', kind: 'wolf_boss', accessory: 'crystals', isBoss: true, baseHp: 170, taunt: 'Морозный ветер проверит твой счёт!', colors: ['#7dd3fc', '#0369a1', '#e0f2fe']},
  {id: 'b03', name: 'Теневой Олень 99 Ночей', kind: 'deer_boss', accessory: 'horns', isBoss: true, baseHp: 185, taunt: 'Докажи силу у костра!', colors: ['#6366f1', '#312e81', '#fbbf24']},
  {id: 'b04', name: 'Кристальный Дракон', kind: 'dragon_boss', accessory: 'wings', isBoss: true, baseHp: 210, taunt: 'Сокровища под защитой!', colors: ['#ec4899', '#7e22ce', '#22d3ee']},
  {id: 'b05', name: 'Король Обсидиана', kind: 'titan_boss', accessory: 'crown', isBoss: true, baseHp: 200, taunt: 'Моя броня — тысячи рун!', colors: ['#4f46e5', '#1e1b4b', '#38bdf8']},
  {id: 'b06', name: 'Звёздный Феникс', kind: 'phoenix_boss', accessory: 'flames', isBoss: true, baseHp: 180, taunt: 'Ярче всех комет!', colors: ['#fb923c', '#e11d48', '#fef08a']},
  {id: 'b07', name: 'Снежный Мамонт-Король', kind: 'mammoth_boss', accessory: 'horns', isBoss: true, baseHp: 210, taunt: 'Топ-топ по сугробам!', colors: ['#93c5fd', '#1d4ed8', '#f8fafc']},
  {id: 'b08', name: 'Изумрудный Василиск', kind: 'basilisk_boss', accessory: 'crystals', isBoss: true, baseHp: 195, taunt: 'Хитрые задачи ждут!', colors: ['#34d399', '#065f46', '#fde047']},
  {id: 'b09', name: 'Космический Сфинкс', kind: 'sphinx_boss', accessory: 'crown', isBoss: true, baseHp: 205, taunt: 'Разгадай мою загадку!', colors: ['#fbbf24', '#92400e', '#a78bfa']},
  {id: 'b10', name: 'Владыка Ночных Теней', kind: 'shadow_lord', accessory: 'wings', isBoss: true, baseHp: 225, taunt: 'Только знания зажгут свет!', colors: ['#a855f7', '#2e1065', '#f472b6']},
  {id: 'b11', name: 'Древний Лесной Энтыч', kind: 'titan_boss', accessory: 'crystals', isBoss: true, baseHp: 195, taunt: 'Корни держат тайну!', colors: ['#22c55e', '#14532d', '#fbbf24']},
  {id: 'b12', name: 'Император Лавы', kind: 'dragon_boss', accessory: 'flames', isBoss: true, baseHp: 230, taunt: 'Не обожгись в счёте!', colors: ['#f97316', '#991b1b', '#fde047']},
  {id: 'b13', name: 'Повелитель Грибов', kind: 'mammoth_boss', accessory: 'crown', isBoss: true, baseHp: 185, taunt: 'Грибное войско вперёд!', colors: ['#fb7185', '#9f1239', '#fef3c7']},
  {id: 'b14', name: 'Олень Полярного Сияния', kind: 'deer_boss', accessory: 'crystals', isBoss: true, baseHp: 215, taunt: 'Северное сияние зовёт!', colors: ['#2dd4bf', '#0f766e', '#e0f2fe']},
  {id: 'b15', name: 'Хранитель 99 Ночи', kind: 'shadow_lord', accessory: 'crown', isBoss: true, baseHp: 245, taunt: 'Финальное испытание костра!', colors: ['#f472b6', '#312e81', '#fde047']},
];

export function getBiomeForWave(waveIndex: number, totalWaves: number): BiomeDef {
  const ratio = waveIndex / Math.max(1, totalWaves);
  const idx = Math.min(BIOMES.length - 1, Math.floor(ratio * BIOMES.length));
  return BIOMES[idx];
}

export function pickBossForNight(nightsSurvived: number, presetId?: string): MonsterDef {
  if (presetId === 'night_deer_boss') {
    return BOSS_MONSTERS.find((b) => b.id === 'b03') || BOSS_MONSTERS[0];
  }
  if (presetId === 'sunny_warmup') {
    return BOSS_MONSTERS[0]; // Король Слизней
  }
  if (nightsSurvived < 10) {
    const early = BOSS_MONSTERS.filter((b) => ['b01', 'b02', 'b13', 'b06'].includes(b.id));
    return early[Math.floor(Math.random() * early.length)];
  }
  if (nightsSurvived < 25) {
    const mid = BOSS_MONSTERS.filter((b) => ['b02', 'b03', 'b08', 'b11', 'b05'].includes(b.id));
    return mid[Math.floor(Math.random() * mid.length)];
  }
  if (nightsSurvived < 50) {
    const high = BOSS_MONSTERS.filter((b) => ['b03', 'b04', 'b07', 'b09', 'b14'].includes(b.id));
    return high[Math.floor(Math.random() * high.length)];
  }
  const legend = BOSS_MONSTERS.filter((b) => ['b04', 'b10', 'b12', 'b14', 'b15'].includes(b.id));
  return legend[Math.floor(Math.random() * legend.length)];
}

export function pickMonstersForRun(
  totalWaves: number,
  presetId?: string,
  nightsSurvived = 1
): MonsterDef[] {
  const pool = [...REGULAR_MONSTERS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const stageCount = Math.max(2, totalWaves);
  const list: MonsterDef[] = [];
  for (let i = 0; i < stageCount - 1; i++) {
    list.push(pool[i % pool.length]);
  }
  list.push(pickBossForNight(nightsSurvived, presetId));
  return list;
}
