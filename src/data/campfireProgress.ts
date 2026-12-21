import {
  SAVED_ANIMALS_INFO,
  type FriendStoryPage,
  type SavedAnimalInfo,
  computeUnlockedFriends,
  getCampfireSeatedFriends,
  getNextLockedFriend,
} from './savedFriends';

export {
  SAVED_ANIMALS_INFO,
  type FriendStoryPage,
  type SavedAnimalInfo,
  computeUnlockedFriends,
  getCampfireSeatedFriends,
  getNextLockedFriend,
};

export interface CampfireTier {
  level: number;
  title: string;
  totalWoodRequired: number;
  rewardDiamonds: number;
  unlockAnimalId?: string;
  perkLabel?: string;
}

export const CAMPFIRE_TIERS: CampfireTier[] = [
  {level: 1, title: 'Искорка поляны', totalWoodRequired: 0, rewardDiamonds: 0},
  {
    level: 2,
    title: 'Тёплый привал',
    totalWoodRequired: 8,
    rewardDiamonds: 15,
    unlockAnimalId: 'owl',
    perkLabel: 'Открывает Мудрого Совёнка',
  },
  {
    level: 3,
    title: 'Лесной маяк',
    totalWoodRequired: 24,
    rewardDiamonds: 30,
    unlockAnimalId: 'fox',
    perkLabel: '+10% к алмазам за походы',
  },
  {
    level: 4,
    title: 'Яркое пламя',
    totalWoodRequired: 55,
    rewardDiamonds: 60,
    unlockAnimalId: 'panda',
    perkLabel: '+1 🛡️ щит на боссе',
  },
  {
    level: 5,
    title: 'Звёздный очаг',
    totalWoodRequired: 105,
    rewardDiamonds: 120,
    unlockAnimalId: 'unicorn',
    perkLabel: '+15% к алмазам и дровам за походы',
  },
  {
    level: 6,
    title: 'Сердце 99 Ночей',
    totalWoodRequired: 180,
    rewardDiamonds: 250,
    unlockAnimalId: 'dragon',
    perkLabel: 'Открывает Дракончика и высшую ауру костра',
  },
];

export interface CampfirePerks {
  diamondMult: number;
  woodMult: number;
  bossShield: number;
}

export function getCampfirePerks(level: number): CampfirePerks {
  return {
    diamondMult: level >= 5 ? 1.15 : level >= 3 ? 1.1 : 1.0,
    woodMult: level >= 5 ? 1.15 : 1.0,
    bossShield: level >= 4 ? 1 : 0,
  };
}

export const NIGHT_MILESTONE_ROADMAP: Array<{
  night: number;
  title: string;
  reward: string;
  hiddenReward?: string;
}> = [
  {night: 1, title: 'Первая искра', reward: 'Король Слизней'},
  {
    night: 5,
    title: 'Морозная тропа',
    reward: 'Ледяной Волк · Таблицы × 2–9',
    hiddenReward: 'Страж: ??? · Таблицы × 2–9',
  },
  {night: 10, title: 'Испытание костра', reward: 'Теневой Олень 99 Ночей'},
  {night: 15, title: 'Пещерные огни', reward: 'Изумрудный Василиск'},
  {night: 20, title: 'Гроза кристаллов', reward: 'Кристальный Дракон'},
  {night: 25, title: 'Тёмные руны', reward: 'Король Обсидиана'},
  {night: 30, title: 'Искра комет', reward: 'Звёздный Феникс'},
  {night: 40, title: 'Снежные вершины', reward: 'Снежный Мамонт-Король'},
  {night: 50, title: 'Экватор леса', reward: 'Космический Сфинкс'},
  {night: 60, title: 'Царство теней', reward: 'Владыка Ночных Теней'},
  {night: 75, title: 'Северный венец', reward: 'Олень Полярного Сияния'},
  {night: 85, title: 'Порог рассвета', reward: 'Хранитель 99 Ночи'},
  {night: 99, title: 'Великий Рассвет', reward: 'Император Великого Рассвета!'},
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
  const unlockedAnimalIds = SAVED_ANIMALS_INFO.filter(
    (a) => a.unlockLevel !== undefined && a.unlockLevel <= current.level
  ).map((a) => a.id);
  return {
    level: current.level,
    tier: current,
    nextTier,
    unlockedAnimalIds,
  };
}
