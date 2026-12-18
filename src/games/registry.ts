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
    subtitle: 'Магия орфографии и словарных заклинаний',
    badge: 'Скоро откроется',
    status: 'coming_soon',
    portalPosition: {x: 22, y: 74},
    portalColor: '#a78bfa',
    musicTrackId: 'hub',
  },
  {
    id: 'focus-labyrinth',
    title: 'Лабиринт Внимания',
    subtitle: 'Секретные тропы памяти, логики и скорости',
    badge: 'Скоро откроется',
    status: 'coming_soon',
    portalPosition: {x: 76, y: 74},
    portalColor: '#38bdf8',
    musicTrackId: 'hub',
  },
];
