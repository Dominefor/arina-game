import type {AvatarConfig, CatalogItem, ItemCategory} from '../types/game';

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  outfit: 'Наряды',
  hairStyle: 'Причёски',
  hairColor: 'Цвет волос',
  headAccessory: 'Голова',
  backItem: 'Крылья / Спина',
  weapon: 'Оружие',
  pet: 'Питомцы',
  faceExpr: 'Лицо',
  skinTone: 'Тон кожи',
};

export const WARDROBE_CATALOG: CatalogItem[] = [
  // Skin tones (all owned)
  {
    id: 'skin_fair',
    category: 'skinTone',
    name: 'Светлый персик',
    description: 'Тёплый нежный оттенок',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#ffe0cc', '#f4bfa1'],
  },
  {
    id: 'skin_warm',
    category: 'skinTone',
    name: 'Медовый',
    description: 'Золотистый летний загар',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#f1c27d', '#d99b52'],
  },
  {
    id: 'skin_tan',
    category: 'skinTone',
    name: 'Карамельный',
    description: 'Тёплый ореховый тон',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#c68642', '#9b6027'],
  },
  {
    id: 'skin_berry',
    category: 'skinTone',
    name: 'Лунный свет',
    description: 'Сказочный сияющий тон',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#fff0e6', '#ecc9bc'],
  },

  // Face expressions
  {
    id: 'face_smile',
    category: 'faceExpr',
    name: 'Милая улыбка',
    description: 'Приветливый взгляд искательницы',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#fde68a', '#f472b6'],
  },
  {
    id: 'face_starry',
    category: 'faceExpr',
    name: 'Звёздные глаза',
    description: 'Искрятся от магии леса',
    price: 15,
    rarity: 'rare',
    previewColors: ['#60a5fa', '#fef08a'],
  },
  {
    id: 'face_brave',
    category: 'faceExpr',
    name: 'Решительная воительница',
    description: 'Смелый взгляд перед боем с боссом',
    price: 20,
    rarity: 'rare',
    previewColors: ['#fb7185', '#f59e0b'],
  },
  {
    id: 'face_wink',
    category: 'faceExpr',
    name: 'Подмигивание',
    description: 'Игривое настроение!',
    price: 18,
    rarity: 'rare',
    previewColors: ['#c084fc', '#f472b6'],
  },

  // Hair styles
  {
    id: 'hair_long',
    category: 'hairStyle',
    name: 'Длинные локоны',
    description: 'Струящиеся волны до плеч',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#a855f7', '#ec4899'],
  },
  {
    id: 'hair_twin',
    category: 'hairStyle',
    name: 'Два хвостика',
    description: 'Задорные хвостики на резинках',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#f472b6', '#fb7185'],
  },
  {
    id: 'hair_bob',
    category: 'hairStyle',
    name: 'Стильное каре',
    description: 'Ровная чёлка и аккуратные края',
    price: 18,
    rarity: 'rare',
    previewColors: ['#38bdf8', '#818cf8'],
  },
  {
    id: 'hair_buns',
    category: 'hairStyle',
    name: 'Пучки-ушки',
    description: 'Два пушистых космических пучка',
    price: 25,
    rarity: 'epic',
    previewColors: ['#c084fc', '#f472b6'],
  },

  // Hair colors
  {
    id: 'hcol_chestnut',
    category: 'hairColor',
    name: 'Каштановый',
    description: 'Тёплый лесной орех',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#7c3f23', '#4b2312'],
  },
  {
    id: 'hcol_pink',
    category: 'hairColor',
    name: 'Розовый зефир',
    description: 'Нежный пастельно-розовый',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#f472b6', '#db2777'],
  },
  {
    id: 'hcol_lavender',
    category: 'hairColor',
    name: 'Лавандовый',
    description: 'Сиреневый сумрак',
    price: 15,
    rarity: 'rare',
    previewColors: ['#c084fc', '#7e22ce'],
  },
  {
    id: 'hcol_sky',
    category: 'hairColor',
    name: 'Небесно-голубой',
    description: 'Лёгкий как утренний туман',
    price: 15,
    rarity: 'rare',
    previewColors: ['#38bdf8', '#0284c7'],
  },
  {
    id: 'hcol_gold',
    category: 'hairColor',
    name: 'Золотистый',
    description: 'Сияние солнечных зайчиков',
    price: 18,
    rarity: 'rare',
    previewColors: ['#fde047', '#eab308'],
  },
  {
    id: 'hcol_neon',
    category: 'hairColor',
    name: 'Неоновый микс',
    description: 'Перелив бирюзы и фуксии',
    price: 30,
    rarity: 'epic',
    previewColors: ['#22d3ee', '#ec4899'],
  },

  // Outfits
  {
    id: 'outfit_ranger',
    category: 'outfit',
    name: 'Лесная следопытка',
    description: 'Удобная туника с золотым поясом',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#10b981', '#065f46'],
  },
  {
    id: 'outfit_cat_hoodie',
    category: 'outfit',
    name: 'Худи с кошачьими ушками',
    description: 'Уютная толстовка с лапками',
    price: 22,
    rarity: 'rare',
    previewColors: ['#f472b6', '#be185d'],
  },
  {
    id: 'outfit_star_dress',
    category: 'outfit',
    name: 'Платье Звёздной Принцессы',
    description: 'Пышный подол со звёздной пылью',
    price: 35,
    rarity: 'epic',
    previewColors: ['#818cf8', '#4338ca'],
  },
  {
    id: 'outfit_diamond_armor',
    category: 'outfit',
    name: 'Алмазная броня',
    description: 'Крепкая пиксельная защита из шахты',
    price: 45,
    rarity: 'legendary',
    previewColors: ['#22d3ee', '#0e7490'],
  },
  {
    id: 'outfit_unicorn',
    category: 'outfit',
    name: 'Пижама-единорог',
    description: 'Мягкий радужный комбинезон',
    price: 28,
    rarity: 'rare',
    previewColors: ['#f9a8d4', '#a78bfa'],
  },
  {
    id: 'outfit_gamer',
    category: 'outfit',
    name: 'Неоновая куртка геймера',
    description: 'Для ночных рейдов в Roblox',
    price: 38,
    rarity: 'epic',
    previewColors: ['#a855f7', '#06b6d4'],
  },

  // Wings & Back items
  {
    id: 'back_none',
    category: 'backItem',
    name: 'Без украшений',
    description: 'Свободная спина',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#475569', '#334155'],
  },
  {
    id: 'back_fairy_wings',
    category: 'backItem',
    name: 'Крылья феи',
    description: 'Полупрозрачные переливающиеся крылышки',
    price: 24,
    rarity: 'rare',
    previewColors: ['#f0abfc', '#38bdf8'],
  },
  {
    id: 'back_frog_bag',
    category: 'backItem',
    name: 'Рюкзак-лягушка',
    description: 'Смешной зелёный рюкзачок с глазками',
    price: 20,
    rarity: 'rare',
    previewColors: ['#4ade80', '#16a34a'],
  },
  {
    id: 'back_night_cape',
    category: 'backItem',
    name: 'Плащ ночи',
    description: 'Тёмно-звёздная мантия хранительницы',
    price: 32,
    rarity: 'epic',
    previewColors: ['#4338ca', '#1e1b4b'],
  },
  {
    id: 'back_pixel_wings',
    category: 'backItem',
    name: 'Пиксельные крылья',
    description: 'Легендарные кристалльные элитры!',
    price: 48,
    rarity: 'legendary',
    previewColors: ['#22d3ee', '#c084fc'],
  },

  // Head accessories
  {
    id: 'head_none',
    category: 'headAccessory',
    name: 'Без аксессуара',
    description: 'Только любимая причёска',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#475569', '#334155'],
  },
  {
    id: 'head_cat_ears',
    category: 'headAccessory',
    name: 'Ободок-ушки',
    description: 'Милые кошачьи ушки с бантиком',
    price: 16,
    rarity: 'rare',
    previewColors: ['#fb7185', '#f43f5e'],
  },
  {
    id: 'head_flower_wreath',
    category: 'headAccessory',
    name: 'Цветочный венок',
    description: 'Венок из ночных лесных цветов',
    price: 20,
    rarity: 'rare',
    previewColors: ['#f472b6', '#4ade80'],
  },
  {
    id: 'head_pixel_glasses',
    category: 'headAccessory',
    name: 'Пиксельные очки',
    description: 'Крутые тёмные очки для победы',
    price: 26,
    rarity: 'epic',
    previewColors: ['#0f172a', '#22d3ee'],
  },
  {
    id: 'head_crystal_crown',
    category: 'headAccessory',
    name: 'Корона кристаллов',
    description: 'Сияющая диадема владычицы леса',
    price: 42,
    rarity: 'legendary',
    previewColors: ['#34d399', '#fde047'],
  },

  // Weapons / Tools
  {
    id: 'weapon_wand',
    category: 'weapon',
    name: 'Волшебная палочка',
    description: 'Выпускает звёздные лучи знаний',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#f472b6', '#fde047'],
  },
  {
    id: 'weapon_lantern',
    category: 'weapon',
    name: 'Фонарь 99 ночей',
    description: 'Отпугивает тени тёплым светом',
    price: 22,
    rarity: 'rare',
    previewColors: ['#fb923c', '#fef08a'],
  },
  {
    id: 'weapon_pickaxe',
    category: 'weapon',
    name: 'Кристальная кирка',
    description: 'Добывает кристаллы одним взмахом',
    price: 30,
    rarity: 'epic',
    previewColors: ['#a78bfa', '#38bdf8'],
  },
  {
    id: 'weapon_diamond_sword',
    category: 'weapon',
    name: 'Алмазный меч',
    description: 'Легендарный клинок из алмазной шахты',
    price: 44,
    rarity: 'legendary',
    previewColors: ['#22d3ee', '#0284c7'],
  },

  // Pets
  {
    id: 'pet_fawn',
    category: 'pet',
    name: 'Маленький Оленёнок',
    description: 'Пятнистый хранитель костра',
    price: 0,
    rarity: 'common',
    defaultOwned: true,
    previewColors: ['#d97706', '#fef3c7'],
  },
  {
    id: 'pet_cube_cat',
    category: 'pet',
    name: 'Кубический Котик',
    description: 'Мурлычет и прыгает по пикселям',
    price: 25,
    rarity: 'rare',
    previewColors: ['#f9a8d4', '#f472b6'],
  },
  {
    id: 'pet_bee',
    category: 'pet',
    name: 'Волшебная Пчёлка',
    description: 'Жужжит над поляной и приносит удачу',
    price: 22,
    rarity: 'rare',
    previewColors: ['#fde047', '#451a03'],
  },
  {
    id: 'pet_fire_fox',
    category: 'pet',
    name: 'Лисичка-огонёк',
    description: 'Пушистый хвостик светится в темноте',
    price: 36,
    rarity: 'epic',
    previewColors: ['#fb923c', '#ea580c'],
  },
  {
    id: 'pet_dragon',
    category: 'pet',
    name: 'Светлячок-дракончик',
    description: 'Редкий питомец из Кристального замка',
    price: 55,
    rarity: 'legendary',
    previewColors: ['#34d399', '#818cf8'],
  },
];

export const DEFAULT_AVATAR: AvatarConfig = {
  skinTone: 'skin_fair',
  faceExpr: 'face_smile',
  hairStyle: 'hair_long',
  hairColor: 'hcol_pink',
  outfit: 'outfit_ranger',
  backItem: 'back_none',
  headAccessory: 'head_none',
  weapon: 'weapon_wand',
  pet: 'pet_fawn',
};

export function getDefaultOwnedIds(): string[] {
  return WARDROBE_CATALOG.filter((item) => item.defaultOwned).map((item) => item.id);
}

export function getItemById(id: string): CatalogItem | undefined {
  return WARDROBE_CATALOG.find((item) => item.id === id);
}

export const CHEST_COST = 20;

export function rollLuckyChest(ownedItems: string[], rng: () => number = Math.random): {
  type: 'item' | 'diamonds';
  item?: CatalogItem;
  bonusDiamonds: number;
} {
  const locked = WARDROBE_CATALOG.filter((item) => !ownedItems.includes(item.id) && item.price > 0);
  if (locked.length === 0) {
    return {type: 'diamonds', bonusDiamonds: 35};
  }
  const index = Math.floor(rng() * locked.length);
  return {type: 'item', item: locked[index], bonusDiamonds: 0};
}
