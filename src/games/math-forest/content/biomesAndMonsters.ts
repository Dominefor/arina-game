export interface BiomeDef {
  id: string;
  name: string;
  skyTop: string;
  skyBottom: string;
  groundTop: string;
  groundBottom: string;
  accentColor: string;
}

export interface MonsterDef {
  id: string;
  name: string;
  kind: 'slime' | 'wolf' | 'mimic' | 'golem' | 'deer_boss' | 'dragon_boss';
  isBoss: boolean;
  hpMultiplier: number;
  taunt: string;
  colors: [string, string, string];
}

export const BIOMES: BiomeDef[] = [
  {
    id: 'day_forest',
    name: 'Солнечная опушка',
    skyTop: '#1e3a5f',
    skyBottom: '#2d5a7b',
    groundTop: '#1f4e3d',
    groundBottom: '#133127',
    accentColor: '#34d399',
  },
  {
    id: 'emerald_cave',
    name: 'Изумрудная пещера',
    skyTop: '#132a3e',
    skyBottom: '#1b3b4b',
    groundTop: '#1a3c40',
    groundBottom: '#0f2428',
    accentColor: '#2dd4bf',
  },
  {
    id: 'night_forest',
    name: 'Сумеречный лес',
    skyTop: '#13112c',
    skyBottom: '#272059',
    groundTop: '#1e1b4b',
    groundBottom: '#0f0d26',
    accentColor: '#a78bfa',
  },
  {
    id: 'crystal_castle',
    name: 'Замок Кристаллов',
    skyTop: '#1f1135',
    skyBottom: '#3b1d5e',
    groundTop: '#2a1647',
    groundBottom: '#170b2b',
    accentColor: '#f472b6',
  },
];

export const REGULAR_MONSTERS: MonsterDef[] = [
  {
    id: 'slime',
    name: 'Кубический Слизень',
    kind: 'slime',
    isBoss: false,
    hpMultiplier: 1,
    taunt: 'Буль-буль! Попробуй сосчитать!',
    colors: ['#34d399', '#10b981', '#047857'],
  },
  {
    id: 'wolf',
    name: 'Лесной Волчонок',
    kind: 'wolf',
    isBoss: false,
    hpMultiplier: 1.1,
    taunt: 'У-у-у! Быстрый счёт мне не страшен!',
    colors: ['#94a3b8', '#64748b', '#334155'],
  },
  {
    id: 'mimic',
    name: 'Грибной Мимик',
    kind: 'mimic',
    isBoss: false,
    hpMultiplier: 1.15,
    taunt: 'Спорим, ты не заметишь подвох?',
    colors: ['#fb7185', '#e11d48', '#fef3c7'],
  },
  {
    id: 'golem',
    name: 'Обсидиановый Голем',
    kind: 'golem',
    isBoss: false,
    hpMultiplier: 1.25,
    taunt: 'Моя броня крепка, как задача со звёздочкой!',
    colors: ['#818cf8', '#4338ca', '#1e1b4b'],
  },
];

export const BOSS_MONSTERS: MonsterDef[] = [
  {
    id: 'shadow_deer',
    name: 'Теневой Олень 99 Ночей',
    kind: 'deer_boss',
    isBoss: true,
    hpMultiplier: 2.2,
    taunt: 'Свет твоего костра проверит настоящую силу знаний!',
    colors: ['#6366f1', '#312e81', '#fbbf24'],
  },
  {
    id: 'crystal_dragon',
    name: 'Кристальный Дракон',
    kind: 'dragon_boss',
    isBoss: true,
    hpMultiplier: 2.5,
    taunt: 'Я храню сундук сокровищ! Реши финальные примеры!',
    colors: ['#ec4899', '#7e22ce', '#22d3ee'],
  },
];

export function getBiomeForWave(waveIndex: number, totalWaves: number): BiomeDef {
  const ratio = waveIndex / Math.max(1, totalWaves);
  if (ratio < 0.28) return BIOMES[0];
  if (ratio < 0.56) return BIOMES[1];
  if (ratio < 0.85) return BIOMES[2];
  return BIOMES[3];
}
