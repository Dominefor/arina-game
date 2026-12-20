import type {ScreenId} from '../types/game';

export interface GameModule {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  status: 'ready' | 'coming_soon';
  portalPosition: {x: number; y: number}; // percentage 0..100 on hub map
  portalColor: string;
  musicTrackId: string;
  targetScreen?: ScreenId;
}

export const GAME_MODULES: GameModule[] = [
  {
    id: 'math-forest',
    title: 'Кристальная Шахта',
    subtitle: 'Устный счёт и внимательность в битве у костра',
    badge: 'Готово к игре',
    status: 'ready',
    portalPosition: {x: 78, y: 31},
    portalColor: '#34d399',
    musicTrackId: 'math-forest',
    targetScreen: 'expedition-setup',
  },
  {
    id: 'word-tower',
    title: 'Башня Слов',
    subtitle: 'Уютная башня Мудрой Совы: орфография, слова и декор комнат',
    badge: 'Готово к игре',
    status: 'ready',
    portalPosition: {x: 22, y: 74},
    portalColor: '#f59e0b',
    musicTrackId: 'word-tower',
    targetScreen: 'word-tower',
  },
  {
    id: 'focus-labyrinth',
    title: 'Лабиринт Внимания',
    subtitle: 'Аква-Трасса и Небесный Верёвочный Парк: память, логика и внимание',
    badge: 'Готово к игре',
    status: 'ready',
    portalPosition: {x: 76, y: 74},
    portalColor: '#38bdf8',
    musicTrackId: 'focus-labyrinth',
    targetScreen: 'focus-labyrinth',
  },
];
