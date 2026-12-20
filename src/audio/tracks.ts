import boss1Mp3 from './boss-1.mp3';
import bossMp3 from './boss.mp3';
import focusLabyrinth1Mp3 from './focus-labyrinth-1.mp3';
import focusLabyrinthMp3 from './focus-labyrinth.mp3';
import hubMp3 from './hub.mp3';
import mathForest1Mp3 from './math-forest-1.mp3';
import mathForestMp3 from './math-forest.mp3';
import wardrobe1Mp3 from './wardrobe-1.mp3';
import wardrobeMp3 from './wardrobe.mp3';
import wordTower1Mp3 from './word-tower-1.mp3';
import wordTowerMp3 from './word-tower.mp3';

export type TrackId = 'hub' | 'math-forest' | 'boss' | 'wardrobe' | 'word-tower' | 'focus-labyrinth';

export interface TrackDefinition {
  id: TrackId;
  urls: string[];
  title: string;
}

export const MUSIC_TRACKS: Record<TrackId, TrackDefinition> = {
  hub: {
    id: 'hub',
    urls: [hubMp3],
    title: 'Костёр под звёздами',
  },
  wardrobe: {
    id: 'wardrobe',
    urls: [wardrobeMp3, wardrobe1Mp3],
    title: 'Домик стиля',
  },
  'math-forest': {
    id: 'math-forest',
    urls: [mathForestMp3, mathForest1Mp3],
    title: 'Кристальная тропа',
  },
  'word-tower': {
    id: 'word-tower',
    urls: [wordTowerMp3, wordTower1Mp3],
    title: 'Башня Слов',
  },
  'focus-labyrinth': {
    id: 'focus-labyrinth',
    urls: [focusLabyrinthMp3, focusLabyrinth1Mp3],
    title: 'Аква-Трасса и Парк',
  },
  boss: {
    id: 'boss',
    urls: [bossMp3, boss1Mp3],
    title: 'Битва с Боссом',
  },
};
