export type GuitarChordId = 'Am' | 'C' | 'G' | 'Em' | 'Dm' | 'F' | 'D' | 'E';

/** Classical guitar string numbering: 1 = highest/thinnest (e4), 6 = lowest/thickest (E2) */
export type GuitarStringNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type NoteLabelMode = 'solfege' | 'latin' | 'hidden';

export interface GuitarChordDef {
  id: GuitarChordId;
  label: string;
  /** Fret positions from low E (index 0, string 6) to high e (index 5, string 1). -1 = muted, 0 = open */
  frets: [number, number, number, number, number, number];
  /** Frequencies (Hz) for string indices 0..5 (low E2 -> high e4) tuned to this chord */
  frequencies: [number, number, number, number, number, number];
  /** Friendly tip shown below chord picker */
  tip: string;
}

export interface FretNoteInfo {
  stringIndex: number; // 0..5 (E2..e4)
  stringNumber: GuitarStringNumber; // 6..1
  fret: number; // 0..5
  freq: number;
  midi: number;
  latin: string; // e.g. 'G3'
  latinShort: string; // e.g. 'G'
  solfege: string; // e.g. 'Соль'
  displayFull: string; // e.g. 'Соль (G3)'
}

export const GUITAR_STRING_NAMES = ['E', 'A', 'D', 'G', 'B', 'e'] as const;

export const OPEN_STRING_FREQS = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63] as const;

/** Standard MIDI note numbers for open strings 0..5: E2(40), A2(45), D3(50), G3(55), B3(59), E4(64) */
export const OPEN_STRING_MIDI = [40, 45, 50, 55, 59, 64] as const;

const CHROMATIC_LATIN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const CHROMATIC_SOLFEGE = [
  'До',
  'До♯',
  'Ре',
  'Ре♯',
  'Ми',
  'Фа',
  'Фа♯',
  'Соль',
  'Соль♯',
  'Ля',
  'Ля♯',
  'Си',
] as const;

export function guitarStringToIndex(stringNum: GuitarStringNumber): number {
  return 6 - stringNum;
}

export function indexToGuitarString(stringIndex: number): GuitarStringNumber {
  const clamped = Math.max(0, Math.min(5, Math.floor(stringIndex)));
  return (6 - clamped) as GuitarStringNumber;
}

export function getFretFrequency(stringIndex: number, fret: number): number {
  const idx = Math.max(0, Math.min(5, Math.floor(stringIndex)));
  const baseFreq = OPEN_STRING_FREQS[idx];
  if (fret <= 0) return baseFreq;
  return Number((baseFreq * Math.pow(2, fret / 12)).toFixed(2));
}

export function getFretNoteInfo(stringIndex: number, fret: number): FretNoteInfo {
  const idx = Math.max(0, Math.min(5, Math.floor(stringIndex)));
  const safeFret = Math.max(0, Math.min(12, Math.floor(fret)));
  const midi = OPEN_STRING_MIDI[idx] + safeFret;
  const noteIdx = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  const latinShort = CHROMATIC_LATIN[noteIdx];
  const latin = `${latinShort}${octave}`;
  const solfege = CHROMATIC_SOLFEGE[noteIdx];
  return {
    stringIndex: idx,
    stringNumber: indexToGuitarString(idx),
    fret: safeFret,
    freq: getFretFrequency(idx, safeFret),
    midi,
    latin,
    latinShort,
    solfege,
    displayFull: `${solfege} (${latin})`,
  };
}

export function formatFretLabel(info: FretNoteInfo, mode: NoteLabelMode): string {
  if (mode === 'hidden') return '';
  if (mode === 'latin') return info.latinShort;
  return info.solfege;
}

function buildChord(
  id: GuitarChordId,
  frets: [number, number, number, number, number, number],
  tip: string
): GuitarChordDef {
  const frequencies = frets.map((f, idx) =>
    f < 0 ? 0 : getFretFrequency(idx, f)
  ) as [number, number, number, number, number, number];
  return {
    id,
    label: id,
    frets,
    frequencies,
    tip,
  };
}

export const GUITAR_CHORDS: GuitarChordDef[] = [
  buildChord('Am', [-1, 0, 2, 2, 1, 0], 'Ля минор — нежный и сказочный'),
  buildChord('C', [-1, 3, 2, 0, 1, 0], 'До мажор — светлый и радостный'),
  buildChord('G', [3, 2, 0, 0, 0, 3], 'Соль мажор — широкий и тёплый'),
  buildChord('Em', [0, 2, 2, 0, 0, 0], 'Ми минор — самый уютный аккорд'),
  buildChord('Dm', [-1, -1, 0, 2, 3, 1], 'Ре минор — лесной и задумчивый'),
  buildChord('F', [1, 3, 3, 2, 1, 1], 'Фа мажор — звонкий и уверенный'),
  buildChord('D', [-1, -1, 0, 2, 3, 2], 'Ре мажор — солнечный и звонкий'),
  buildChord('E', [0, 2, 2, 1, 0, 0], 'Ми мажор — яркий и торжественный'),
];

export const DEFAULT_GUITAR_CHORD_ID: GuitarChordId = 'Am';
