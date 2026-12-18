export interface SavedAnimalInfo {
  id: string;
  name: string;
  petId: string;
  unlockLevel: number;
  unlockDesc: string;
  quotes: string[];
  seatPos: {x: number; y: number};
}

export const SAVED_ANIMALS_INFO: SavedAnimalInfo[] = [
  {
    id: 'fawn',
    name: 'Оленёнок Огонёк',
    petId: 'pet_fawn',
    unlockLevel: 1,
    unlockDesc: 'С первых минут у костра',
    quotes: [
      'Тепло у костра! Давай ещё одну ночь!',
      'Мои рожки светятся от твоих успехов!',
      'Пора в шахту за кристаллами!',
    ],
    seatPos: {x: 20, y: 55},
  },
  {
    id: 'bunny',
    name: 'Зайка-Снежок',
    petId: 'pet_bunny',
    unlockLevel: 1,
    unlockDesc: 'Живёт рядом с поляной',
    quotes: [
      'Прыг-скок! Пойдём искать светлячков!',
      'У тебя отлично получается считать в уме!',
      'Тепло у костра, можно и задачку решить!',
    ],
    seatPos: {x: 80, y: 55},
  },
  {
    id: 'owl',
    name: 'Мудрый Совёнок',
    petId: 'pet_owl',
    unlockLevel: 2,
    unlockDesc: 'Уровень костра 2 (3 🪵)',
    quotes: [
      'Угу-угу! Таблица на 6 и 7 тебе нипочём!',
      'Пора в шахту — там ждёт новый босс!',
      'Орлиный глаз поможет не попасться в ловушку!',
    ],
    seatPos: {x: 24, y: 42},
  },
  {
    id: 'fox',
    name: 'Лисичка-Искорка',
    petId: 'pet_fire_fox',
    unlockLevel: 3,
    unlockDesc: 'Уровень костра 3 (6 🪵)',
    quotes: [
      'Мой хвостик согреет всех у костра!',
      'Побеждай 3 боссов — получишь ключ от сундука!',
      'Хитрые монстры нас не обманут!',
    ],
    seatPos: {x: 76, y: 42},
  },
  {
    id: 'panda',
    name: 'Панда Бамбучок',
    petId: 'pet_panda',
    unlockLevel: 4,
    unlockDesc: 'Уровень костра 4 (10 🪵)',
    quotes: [
      'Хрум-хрум! Люблю считать без спешки!',
      'На костре так уютно, Арина!',
      'С тобой даже боссы кажутся добрыми!',
    ],
    seatPos: {x: 16, y: 65},
  },
  {
    id: 'unicorn',
    name: 'Радужный Пони',
    petId: 'pet_unicorn',
    unlockLevel: 5,
    unlockDesc: 'Уровень костра 5 (15 🪵)',
    quotes: [
      'Верь в магию устного счёта!',
      'До 99-й ночи всё ближе и ближе!',
      'Блестяшки сияют ярче с каждой победой!',
    ],
    seatPos: {x: 84, y: 65},
  },
  {
    id: 'dragon',
    name: 'Светлячок-Дракон',
    petId: 'pet_dragon',
    unlockLevel: 6,
    unlockDesc: 'Уровень костра 6 (21 🪵)',
    quotes: [
      'Огонь костра сияет до самых звёзд!',
      'Твой Великий Рассвет уже близко!',
      'Летим покорять Кристальную Шахту!',
    ],
    seatPos: {x: 50, y: 36},
  },
];

export interface CampfireTier {
  level: number;
  title: string;
  totalWoodRequired: number;
  rewardDiamonds: number;
  unlockAnimalId?: string;
}

export const CAMPFIRE_TIERS: CampfireTier[] = [
  {level: 1, title: 'Искорка поляны', totalWoodRequired: 0, rewardDiamonds: 0},
  {level: 2, title: 'Тёплый привал', totalWoodRequired: 3, rewardDiamonds: 8, unlockAnimalId: 'owl'},
  {level: 3, title: 'Лесной маяк', totalWoodRequired: 6, rewardDiamonds: 12, unlockAnimalId: 'fox'},
  {level: 4, title: 'Яркое пламя', totalWoodRequired: 10, rewardDiamonds: 16, unlockAnimalId: 'panda'},
  {level: 5, title: 'Звёздный очаг', totalWoodRequired: 15, rewardDiamonds: 22, unlockAnimalId: 'unicorn'},
  {level: 6, title: 'Сердце 99 Ночей', totalWoodRequired: 21, rewardDiamonds: 30, unlockAnimalId: 'dragon'},
];

export const NIGHT_MILESTONE_ROADMAP = [
  {night: 10, title: 'Тёплый свет', reward: '+10 💎 и Синий Маяк'},
  {night: 20, title: 'Гроза пещер', reward: '+12 💎 и Ледяной Волк'},
  {night: 30, title: 'Храброе сердце', reward: '+15 💎 и Теневой Олень'},
  {night: 50, title: 'Экватор леса', reward: '+25 💎 и Кристальный Дракон'},
  {night: 75, title: 'Страж рассвета', reward: '+40 💎 и Легендарный босс'},
  {night: 99, title: 'Великий Рассвет', reward: '+150 💎 и титул Хранительницы!'},
];

export function computeCampfireStateFromWood(totalWoodSpent: number): {
  level: number;
  tier: CampfireTier;
  nextTier: CampfireTier | null;
  unlockedAnimalIds: string[];
} {
  let current = CAMPFIRE_TIERS[0];
  for (const tier of CAMPFIRE_TIERS) {
    if (totalWoodSpent >= tier.totalWoodRequired) {
      current = tier;
    }
  }
  const nextTier = CAMPFIRE_TIERS.find((t) => t.level === current.level + 1) ?? null;
  const unlockedAnimalIds = SAVED_ANIMALS_INFO.filter((a) => a.unlockLevel <= current.level).map(
    (a) => a.id
  );
  return {
    level: current.level,
    tier: current,
    nextTier,
    unlockedAnimalIds,
  };
}
