export interface TowerDecorItem {
  id: string;
  name: string;
  description: string;
  unlockFloor: number;
  emoji: string;
  slot: 'window-left' | 'window-right' | 'center' | 'roof' | 'garland' | 'ledge';
  accent: string;
}

export const TOWER_DECOR_CATALOG: TowerDecorItem[] = [
  {
    id: 'bookshelf',
    name: 'Книжная полка',
    description: 'Уютные томики сказок и словарей у тёплой лампы',
    unlockFloor: 1,
    emoji: '📚',
    slot: 'window-left',
    accent: '#d97706',
  },
  {
    id: 'star_garland',
    name: 'Гирлянда-звёзды',
    description: 'Мягко мерцающие фонарики вдоль окон Башни',
    unlockFloor: 3,
    emoji: '✨',
    slot: 'garland',
    accent: '#fde047',
  },
  {
    id: 'cloud_rug',
    name: 'Коврик-облачко',
    description: 'Пушистый коврик, на котором любит дремать Сова',
    unlockFloor: 5,
    emoji: '☁️',
    slot: 'center',
    accent: '#e0e7ff',
  },
  {
    id: 'window_kitten',
    name: 'Котёнок у окна',
    description: 'Рыжий пушистик следит за летящими кирпичиками',
    unlockFloor: 8,
    emoji: '🐱',
    slot: 'ledge',
    accent: '#fb923c',
  },
  {
    id: 'telescope',
    name: 'Телескоп',
    description: 'Чтобы разглядывать далёкие созвездия и буквы в небе',
    unlockFloor: 10,
    emoji: '🔭',
    slot: 'window-right',
    accent: '#a78bfa',
  },
  {
    id: 'cozy_fireplace',
    name: 'Камин',
    description: 'Тихое тепло согревает каждый этаж на закате',
    unlockFloor: 13,
    emoji: '🔥',
    slot: 'center',
    accent: '#f97316',
  },
  {
    id: 'tea_table',
    name: 'Столик с чаем',
    description: 'Ароматный травяной чай и медовое печенье',
    unlockFloor: 15,
    emoji: '🍵',
    slot: 'window-left',
    accent: '#34d399',
  },
  {
    id: 'crystal_chandelier',
    name: 'Кристальная люстра',
    description: 'Переливается медово-лавандовыми бликами',
    unlockFloor: 20,
    emoji: '💎',
    slot: 'center',
    accent: '#c4b5fd',
  },
  {
    id: 'hanging_lanterns',
    name: 'Бумажные фонарики',
    description: 'Праздничные огоньки под самой крышей',
    unlockFloor: 25,
    emoji: '🏮',
    slot: 'garland',
    accent: '#fb7185',
  },
  {
    id: 'ivy_balcony',
    name: 'Цветы на карнизе',
    description: 'Лавандовые бутоны и мята на подоконнике',
    unlockFloor: 30,
    emoji: '🌸',
    slot: 'ledge',
    accent: '#f472b6',
  },
  {
    id: 'magic_globe',
    name: 'Глобус чудес',
    description: 'Вращается и показывает страны сказочных слов',
    unlockFloor: 35,
    emoji: '🌍',
    slot: 'window-right',
    accent: '#38bdf8',
  },
  {
    id: 'weathervane_gold',
    name: 'Золотой флюгер',
    description: 'Блестящий полумесяц на самой макушке черепицы',
    unlockFloor: 40,
    emoji: '🌙',
    slot: 'roof',
    accent: '#facc15',
  },
  {
    id: 'music_box',
    name: 'Музыкальная шкатулка',
    description: 'Тихий хрустальный перезвон на верхнем этаже',
    unlockFloor: 45,
    emoji: '🎵',
    slot: 'window-left',
    accent: '#f9a8d4',
  },
  {
    id: 'owl_throne',
    name: 'Трон Совы',
    description: 'Бархатное кресло-гнездо главной хранительницы слов',
    unlockFloor: 50,
    emoji: '👑',
    slot: 'center',
    accent: '#fbbf24',
  },
];

export function getDecorById(id: string): TowerDecorItem | undefined {
  return TOWER_DECOR_CATALOG.find((d) => d.id === id);
}

export function getDecorUnlockedByFloor(highestCompletedFloor: number): string[] {
  // First bookshelf opens right away on entry (floor 0) so windows feel alive immediately
  return TOWER_DECOR_CATALOG.filter(
    (d) => d.unlockFloor === 1 || d.unlockFloor <= highestCompletedFloor
  ).map((d) => d.id);
}
