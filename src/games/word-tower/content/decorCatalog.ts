export interface TowerDecorItem {
  id: string;
  name: string;
  description: string;
  unlockFloor: number;
  emoji: string;
}

export const TOWER_DECOR_CATALOG: TowerDecorItem[] = [
  {
    id: 'warm_curtains',
    name: 'Тёплые шторки',
    description: 'Уютные золотые шторки на окошках башни',
    unlockFloor: 0,
    emoji: '🪟',
  },
  {
    id: 'lantern_glow',
    name: 'Фонарики',
    description: 'Тёплые огоньки вдоль резного балкона',
    unlockFloor: 1,
    emoji: '🏮',
  },
  {
    id: 'flower_boxes',
    name: 'Цветочные кадки',
    description: 'Пышные цветы на подоконниках этажа',
    unlockFloor: 2,
    emoji: '🌸',
  },
  {
    id: 'bookshelf_nook',
    name: 'Книжный шкаф',
    description: 'Стопки сказок видны прямо в окне',
    unlockFloor: 4,
    emoji: '📚',
  },
  {
    id: 'star_garland',
    name: 'Звёздная гирлянда',
    description: 'Мерцающие звёздные нити под крышей',
    unlockFloor: 5,
    emoji: '✨',
  },
  {
    id: 'sleeping_cat',
    name: 'Спящий котик',
    description: 'Пушистый котик дремлет на подоконнике',
    unlockFloor: 6,
    emoji: '🐱',
  },
  {
    id: 'fireplace_window',
    name: 'Уютный камин',
    description: 'В окнах пляшет мягкий огонёк камина',
    unlockFloor: 8,
    emoji: '🔥',
  },
  {
    id: 'telescope_balcony',
    name: 'Телескоп Совы',
    description: 'Блестящий телескоп для разглядывания комет',
    unlockFloor: 10,
    emoji: '🔭',
  },
  {
    id: 'crystal_chime',
    name: 'Хрустальный звон',
    description: 'Подвесные кристаллы ловят звёздный свет',
    unlockFloor: 12,
    emoji: '💠',
  },
  {
    id: 'hanging_ivy',
    name: 'Волшебный плющ',
    description: 'Вьющиеся светящиеся листочки на стене',
    unlockFloor: 15,
    emoji: '🌿',
  },
  {
    id: 'tea_samovar',
    name: 'Самовар с мёдом',
    description: 'Душистый чаёк ждёт строителей внутри',
    unlockFloor: 18,
    emoji: '🫖',
  },
  {
    id: 'aurora_banner',
    name: 'Флаг Сияния',
    description: 'Вышитый штандарт на самом шпиле',
    unlockFloor: 20,
    emoji: '🚩',
  },
  {
    id: 'moon_weathervane',
    name: 'Лунный флюгер',
    description: 'Серебряный полумесяц вместо обычного шпиля',
    unlockFloor: 25,
    emoji: '🌙',
  },
  {
    id: 'galaxy_dome',
    name: 'Звёздный купол',
    description: 'Сияющие созвездия вокруг всей вершины башни',
    unlockFloor: 30,
    emoji: '🌌',
  },
];

export type RoomSceneId =
  | 'aquarium'
  | 'fireplace_window'
  | 'sleeping_cat'
  | 'telescope_balcony'
  | 'bookshelf_nook'
  | 'cocoon_chair'
  | 'lantern_garland'
  | 'snow_window'
  | 'blooming_cacti'
  | 'easel_paints'
  | 'guitar_window'
  | 'gramophone'
  | 'tea_samovar'
  | 'cuckoo_clock'
  | 'travel_globe'
  | 'plush_bear'
  | 'firefly_jar'
  | 'floating_candles'
  | 'potion_bottles'
  | 'cozy_scarf'
  | 'mini_fountain'
  | 'rainbow_curtain'
  | 'cloud_hammock'
  | 'paper_cranes'
  | 'chess_table'
  | 'donut_pillow'
  | 'sleeping_fox'
  | 'reading_owlet'
  | 'bird_feeder'
  | 'craft_chest'
  | 'star_wreath'
  | 'star_mirror';

export interface RoomSceneDescriptor {
  id: RoomSceneId;
  label: string;
}

export const ROOM_SCENE_CATALOG: RoomSceneDescriptor[] = [
  {id: 'aquarium', label: 'Аквариум с рыбками'},
  {id: 'fireplace_window', label: 'Тёплый камин'},
  {id: 'sleeping_cat', label: 'Рыжий котик на подушке'},
  {id: 'telescope_balcony', label: 'Телескоп у окна'},
  {id: 'bookshelf_nook', label: 'Книжный шкаф с лесенкой'},
  {id: 'cocoon_chair', label: 'Подвесное кресло-кокон'},
  {id: 'lantern_garland', label: 'Гирлянда с фонариками'},
  {id: 'snow_window', label: 'Снежное окно и снежки'},
  {id: 'blooming_cacti', label: 'Цветущие кактусы'},
  {id: 'easel_paints', label: 'Мольберт и краски'},
  {id: 'guitar_window', label: 'Гитара у окошка'},
  {id: 'gramophone', label: 'Волшебный граммофон'},
  {id: 'tea_samovar', label: 'Самовар с чашками'},
  {id: 'cuckoo_clock', label: 'Часы с кукушкой'},
  {id: 'travel_globe', label: 'Глобус путешественника'},
  {id: 'plush_bear', label: 'Плюшевый мишка'},
  {id: 'firefly_jar', label: 'Баночка со светлячками'},
  {id: 'floating_candles', label: 'Парящие свечки'},
  {id: 'potion_bottles', label: 'Колбочки с зельем'},
  {id: 'cozy_scarf', label: 'Тёплый шарфик на крючке'},
  {id: 'mini_fountain', label: 'Мини-фонтанчик'},
  {id: 'rainbow_curtain', label: 'Радужная шторка'},
  {id: 'cloud_hammock', label: 'Гамак-облачко'},
  {id: 'paper_cranes', label: 'Бумажные журавлики'},
  {id: 'chess_table', label: 'Шахматный столик'},
  {id: 'donut_pillow', label: 'Подушка-пончик'},
  {id: 'sleeping_fox', label: 'Спящий лисёнок'},
  {id: 'reading_owlet', label: 'Совёнок с книжкой'},
  {id: 'bird_feeder', label: 'Кормушка с синичкой'},
  {id: 'craft_chest', label: 'Сундучок с нитками'},
  {id: 'star_wreath', label: 'Венок из звёздочек'},
  {id: 'star_mirror', label: 'Зеркальце со звёздами'},
];

const SCENE_LABEL_MAP = new Map<RoomSceneId, string>(
  ROOM_SCENE_CATALOG.map((item) => [item.id, item.label])
);

export function getRoomSceneLabel(sceneId: RoomSceneId): string {
  return SCENE_LABEL_MAP.get(sceneId) ?? 'Уютная комнатка';
}

export function getDecorUnlockedByFloor(highestFloor: number): string[] {
  return TOWER_DECOR_CATALOG.filter((item) => item.unlockFloor <= highestFloor).map(
    (item) => item.id
  );
}
