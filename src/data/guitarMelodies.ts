import type {PlayerState} from '../types/game';
import {
  getFretNoteInfo,
  guitarStringToIndex,
  type GuitarStringNumber,
} from './guitarChords';

export type MelodyDifficulty = 1 | 2 | 3;

export interface MelodyNoteStep {
  /** Guitar string number: 1 (high e4) .. 6 (low E2) */
  string: GuitarStringNumber;
  /** Fret number in first position: 0..5 */
  fret: number;
  /** Relative beat duration for playback (1 = quarter note) */
  beats?: number;
}

export interface GuitarMelodyDef {
  id: string;
  title: string;
  subtitle: string;
  difficulty: MelodyDifficulty;
  tempoMs: number; // ms per beat during "Послушать"
  notes: MelodyNoteStep[];
}

export const GUITAR_MELODY_REWARD_DIAMONDS = 10;

// Convenient note constructors in standard tuning (first position frets 0..5)
const n = (
  string: GuitarStringNumber,
  fret: number,
  beats = 1
): MelodyNoteStep => ({string, fret, beats});

// Scale palette in first position:
// String 5 (A2): C3=(5,3)
// String 4 (D3): E3=(4,2), F#3=(4,4)
// String 3 (G3): G3=(3,0), G#3=(3,1), A3=(3,2), Bb3=(3,3)
// String 2 (B3): B3=(2,0), C4=(2,1), D4=(2,3), D#4=(2,4)
// String 1 (e4): E4=(1,0), F4=(1,1), F#4=(1,2), G4=(1,3), A4=(1,5)

const C3 = (b = 1) => n(5, 3, b);
const E3 = (b = 1) => n(4, 2, b);
const Fs3 = (b = 1) => n(4, 4, b);
const G3 = (b = 1) => n(3, 0, b);
const Gs3 = (b = 1) => n(3, 1, b);
const A3 = (b = 1) => n(3, 2, b);
const Bb3 = (b = 1) => n(3, 3, b);
const B3 = (b = 1) => n(2, 0, b);
const C4 = (b = 1) => n(2, 1, b);
const D4 = (b = 1) => n(2, 3, b);
const Ds4 = (b = 1) => n(2, 4, b);
const E4 = (b = 1) => n(1, 0, b);
const F4 = (b = 1) => n(1, 1, b);
const Fs4 = (b = 1) => n(1, 2, b);
const G4 = (b = 1) => n(1, 3, b);
const A4 = (b = 1) => n(1, 5, b);

export const GUITAR_MELODIES: GuitarMelodyDef[] = [
  {
    id: 'twinkle_star',
    title: 'Сияй, звёздочка',
    subtitle: 'Twinkle Twinkle Little Star',
    difficulty: 1,
    tempoMs: 420,
    notes: [
      C4(), C4(), G4(), G4(), A4(), A4(), G4(2),
      F4(), F4(), E4(), E4(), D4(), D4(), C4(2),
    ],
  },
  {
    id: 'ode_to_joy',
    title: 'Ода к радости',
    subtitle: 'Л. ван Бетховен',
    difficulty: 1,
    tempoMs: 400,
    notes: [
      E4(), E4(), F4(), G4(),
      G4(), F4(), E4(), D4(),
      C4(), C4(), D4(), E4(),
      E4(1.5), D4(0.5), D4(2),
    ],
  },
  {
    id: 'two_geese',
    title: 'Два весёлых гуся',
    subtitle: 'Народная',
    difficulty: 1,
    tempoMs: 535, // bpm: 112
    notes: [
      F4(0.5), E4(0.5), D4(0.5), C4(0.5), G4(1), G4(1),
      F4(0.5), E4(0.5), D4(0.5), C4(0.5), G4(1), G4(1),
      F4(0.5), A4(0.5), A4(0.5), F4(0.5), E4(0.5), G4(0.5), G4(0.5), E4(0.5),
      D4(0.5), E4(0.5), F4(0.5), D4(0.5), C4(1), C4(1),
    ],
  },
  {
    id: 'forest_fir_tree',
    title: 'В лесу родилась ёлочка',
    subtitle: 'Новогодняя мелодия',
    difficulty: 1,
    tempoMs: 520, // 2/4: eighth notes = 0.5 beats
    notes: [
      G3(0.5), E4(0.5), E4(0.5), D4(0.5), E4(0.5), C4(0.5), G3(0.5), G3(0.5), G3(1.5),
      G3(0.5), E4(0.5), E4(0.5), E4(0.5), F4(0.5), D4(0.5), G4(1),
      G4(0.5), A4(0.5), A4(0.5), F4(0.5), F4(0.5), E4(0.5), D4(0.5), G3(1),
      G3(0.5), E4(0.5), E4(0.5), D4(0.5), E4(0.5), C4(1.5),
    ],
  },
  {
    id: 'jingle_bells',
    title: 'Jingle Bells (Бубенцы)',
    subtitle: 'Новогодняя классика',
    difficulty: 1,
    tempoMs: 340,
    notes: [
      E4(), E4(), E4(2),
      E4(), E4(), E4(2),
      E4(), G4(), C4(1.5), D4(0.5), E4(4),
      F4(), F4(), F4(1.5), F4(0.5),
      F4(), E4(), E4(), E4(0.5), E4(0.5),
      E4(), D4(), D4(), E4(), D4(2), G4(2),
    ],
  },
  {
    id: 'little_fir_cold',
    title: 'Маленькой ёлочке холодно зимой',
    subtitle: 'М. Красев · Новогодняя',
    difficulty: 2,
    tempoMs: 520, // 2/4: quarter = 1, eighth = 0.5
    notes: [
      G4(1), E4(0.5), E4(0.5), G4(1), E4(0.5), E4(0.5),
      G4(0.5), F4(0.5), E4(0.5), D4(0.5), C4(2),
      A4(1), F4(0.5), F4(0.5), G4(1), E4(0.5), E4(0.5),
      F4(0.5), E4(0.5), D4(0.5), B3(0.5), C4(2),
    ],
  },
  {
    id: 'happy_birthday',
    title: 'С Днём Рождения',
    subtitle: 'Happy Birthday',
    difficulty: 2,
    tempoMs: 390,
    notes: [
      G3(0.75), G3(0.25), A3(), G3(), C4(), B3(2),
      G3(0.75), G3(0.25), A3(), G3(), D4(), C4(2),
      G3(0.75), G3(0.25), G4(), E4(), C4(), B3(), A3(2),
      F4(0.75), F4(0.25), E4(), C4(), D4(), C4(2),
    ],
  },
  {
    id: 'birch_tree',
    title: 'Во поле берёза стояла',
    subtitle: 'Народная',
    difficulty: 2,
    tempoMs: 460, // 2/4: 8 beats per 4-bar phrase
    notes: [
      E4(1), E4(0.5), E4(0.5), E4(0.5), D4(0.5), C4(1), C4(1), B3(1), A3(2),
      E4(1), E4(0.5), E4(0.5), E4(0.5), D4(0.5), C4(1), C4(1), B3(1), A3(2),
      E4(1), D4(1), C4(1), B3(1), C4(1), B3(1), A3(2),
    ],
  },
  {
    id: 'brahms_lullaby',
    title: 'Колыбельная',
    subtitle: 'И. Брамс',
    difficulty: 2,
    tempoMs: 460, // 3/4 waltz
    notes: [
      B3(0.5), B3(0.5), D4(2),
      B3(0.5), B3(0.5), D4(2),
      B3(0.5), D4(0.5), G4(), Fs4(1.5), E4(0.5), E4(), D4(),
      A3(0.5), B3(0.5), C4(), A3(),
      A3(0.5), B3(0.5), C4(), A3(),
      A3(0.5), C4(0.5), Fs4(0.5), E4(0.5), D4(), Fs4(), G4(2),
    ],
  },
  {
    id: 'kalinka',
    title: 'Калинка',
    subtitle: 'Народная, куплет',
    difficulty: 2,
    tempoMs: 560, // 2/4: 8 beats per 4-bar phrase
    notes: [
      E4(1), D4(0.5), B3(0.5), C4(0.5), D4(0.5), B3(1), C4(0.5), D4(0.5), B3(0.5), C4(0.5), A3(2),
      E4(0.25), E4(0.25), E4(0.5), D4(0.5), D4(0.25), B3(0.25), C4(0.5), D4(0.5), B3(1), C4(0.5), D4(0.5), B3(0.5), C4(0.5), A3(2),
    ],
  },
  {
    id: 'dog_waltz',
    title: 'Собачий вальс',
    subtitle: 'Соль мажор · Популярная пьеса',
    difficulty: 2,
    tempoMs: 420,
    notes: [
      E4(0.5), D4(0.5), G4(1), G4(1),
      E4(0.5), D4(0.5), G4(1), G4(1),
      E4(0.5), D4(0.5), G4(1), E4(0.5), D4(0.5), Fs4(1),
      E4(0.5), D4(0.5), Fs4(1), Fs4(1),
      E4(0.5), D4(0.5), Fs4(1), Fs4(1),
      E4(0.5), D4(0.5), Fs4(1), E4(0.5), D4(0.5), G4(2),
    ],
  },
  {
    id: 'korobeiniki',
    title: 'Коробейники',
    subtitle: 'Народная · Тема из Тетриса',
    difficulty: 3,
    tempoMs: 390,
    notes: [
      E4(1), B3(0.5), C4(0.5), D4(1), C4(0.5), B3(0.5),
      A3(1), A3(0.5), C4(0.5), E4(1), D4(0.5), C4(0.5),
      B3(1.5), C4(0.5), D4(1), E4(1),
      C4(1), A3(1), A3(2),
      D4(1.5), F4(0.5), A4(1), G4(0.5), F4(0.5),
      E4(1.5), C4(0.5), E4(1), D4(0.5), C4(0.5),
      B3(1), B3(0.5), C4(0.5), D4(1), E4(1),
      C4(1), A3(1), A3(2),
    ],
  },
  {
    id: 'mountain_king',
    title: 'В пещере горного короля',
    subtitle: 'Э. Григ · Сказочная',
    difficulty: 3,
    tempoMs: 460,
    notes: [
      A3(0.5), B3(0.5), C4(0.5), D4(0.5), E4(0.5), C4(0.5), E4(1),
      Ds4(0.5), B3(0.5), Ds4(1),
      D4(0.5), Bb3(0.5), D4(1),
      A3(0.5), B3(0.5), C4(0.5), D4(0.5), E4(0.5), C4(0.5), E4(1),
      A4(0.5), F4(0.5), D4(0.5), F4(0.5), E4(2),
    ],
  },
  {
    id: 'fur_elise',
    title: 'К Элизе',
    subtitle: 'Л. ван Бетховен · Главная тема',
    difficulty: 3,
    tempoMs: 280,
    notes: [
      E4(), Ds4(), E4(), Ds4(), E4(), B3(), D4(), C4(), A3(2),
      C3(), E3(), A3(), B3(2),
      E3(), Gs3(), B3(), C4(2),
      E4(), Ds4(), E4(), Ds4(), E4(), B3(), D4(), C4(), A3(3),
    ],
  },
  {
    id: 'greensleeves',
    title: 'Зелёные рукава',
    subtitle: 'Greensleeves · Старинная баллада',
    difficulty: 3,
    tempoMs: 520, // 6/8: 3 beats per bar
    notes: [
      A3(0.5),
      C4(1), D4(0.5), E4(0.75), F4(0.25), E4(0.5),
      D4(1), B3(0.5), G3(0.75), A3(0.25), B3(0.5),
      C4(1), A3(0.5), A3(0.75), Gs3(0.25), A3(0.5),
      B3(1), Gs3(0.5), A3(1.5),
    ],
  },
];

export function getMelodyStepInfo(step: MelodyNoteStep) {
  return getFretNoteInfo(guitarStringToIndex(step.string), step.fret);
}

export function completeGuitarMelody(
  state: PlayerState,
  melodyId: string
): {nextState: PlayerState; awardedDiamonds: number; isFirstCompletion: boolean} {
  const valid = GUITAR_MELODIES.some((m) => m.id === melodyId);
  if (!valid) {
    return {nextState: state, awardedDiamonds: 0, isFirstCompletion: false};
  }
  const completed = state.completedGuitarMelodies ?? [];
  if (completed.includes(melodyId)) {
    return {nextState: state, awardedDiamonds: 0, isFirstCompletion: false};
  }
  return {
    nextState: {
      ...state,
      diamonds: state.diamonds + GUITAR_MELODY_REWARD_DIAMONDS,
      completedGuitarMelodies: [...completed, melodyId],
    },
    awardedDiamonds: GUITAR_MELODY_REWARD_DIAMONDS,
    isFirstCompletion: true,
  };
}
