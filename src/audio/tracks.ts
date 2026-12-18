export type TrackId = 'hub' | 'math-forest' | 'boss' | 'wardrobe';

export interface TrackDefinition {
  id: TrackId;
  url: string;
  title: string;
  bpm: number;
  wave: OscillatorType;
  notes: number[]; // MIDI note numbers, 0 = rest
}

export const MUSIC_TRACKS: Record<TrackId, TrackDefinition> = {
  hub: {
    id: 'hub',
    url: './audio/hub.mp3',
    title: 'Костёр под звёздами',
    bpm: 108,
    wave: 'triangle',
    // Cozy pentatonic kalimba/harp melody (A minor / C major pentatonic)
    notes: [69, 72, 76, 79, 76, 72, 67, 72, 65, 69, 72, 76, 74, 72, 69, 0],
  },
  wardrobe: {
    id: 'wardrobe',
    url: './audio/wardrobe.mp3',
    title: 'Домик стиля',
    bpm: 116,
    wave: 'sine',
    notes: [72, 76, 79, 84, 79, 76, 74, 79, 77, 74, 72, 76, 74, 71, 72, 0],
  },
  'math-forest': {
    id: 'math-forest',
    url: './audio/math-forest.mp3',
    title: 'Кристальная тропа',
    bpm: 136,
    wave: 'square',
    // Upbeat adventure chiptune
    notes: [64, 67, 71, 76, 74, 71, 69, 67, 64, 67, 72, 76, 79, 76, 74, 71],
  },
  boss: {
    id: 'boss',
    url: './audio/boss.mp3',
    title: 'Битва с Теневым Оленем',
    bpm: 152,
    wave: 'sawtooth',
    notes: [57, 60, 64, 69, 67, 64, 60, 64, 53, 57, 60, 65, 64, 60, 59, 64],
  },
};
