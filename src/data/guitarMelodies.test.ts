import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GUITAR_CHORDS,
  OPEN_STRING_FREQS,
  formatFretLabel,
  getFretFrequency,
  getFretNoteInfo,
  guitarStringToIndex,
  indexToGuitarString,
} from './guitarChords';
import {
  GUITAR_MELODIES,
  GUITAR_MELODY_REWARD_DIAMONDS,
  completeGuitarMelody,
  getMelodyStepInfo,
} from './guitarMelodies';
import {createInitialPlayerState} from '../state/storage';

test('guitar standard tuning open string frequencies and conversions match standard E2-A2-D3-G3-B3-e4', () => {
  assert.deepEqual([...OPEN_STRING_FREQS], [82.41, 110.0, 146.83, 196.0, 246.94, 329.63]);
  assert.equal(guitarStringToIndex(6), 0);
  assert.equal(guitarStringToIndex(1), 5);
  assert.equal(indexToGuitarString(0), 6);
  assert.equal(indexToGuitarString(5), 1);
  assert.equal(getFretFrequency(0, 0), 82.41);
  // 5th fret on 6th string (E2) = A2 (110 Hz)
  assert.ok(Math.abs(getFretFrequency(0, 5) - 110.0) < 0.05);
  // 5th fret on 1st string (e4) = A4 (440 Hz)
  assert.ok(Math.abs(getFretFrequency(5, 5) - 440.0) < 0.25);
});

test('getFretNoteInfo and formatFretLabel return accurate note names in solfege and latin', () => {
  const g3 = getFretNoteInfo(guitarStringToIndex(3), 0);
  assert.equal(g3.latin, 'G3');
  assert.equal(g3.solfege, 'Соль');
  assert.equal(g3.displayFull, 'Соль (G3)');
  assert.equal(formatFretLabel(g3, 'solfege'), 'Соль');
  assert.equal(formatFretLabel(g3, 'latin'), 'G');
  assert.equal(formatFretLabel(g3, 'hidden'), '');

  const c4 = getFretNoteInfo(guitarStringToIndex(2), 1);
  assert.equal(c4.latin, 'C4');
  assert.equal(c4.solfege, 'До');

  const a4 = getFretNoteInfo(guitarStringToIndex(1), 5);
  assert.equal(a4.latin, 'A4');
  assert.equal(a4.solfege, 'Ля');
});

test('GUITAR_CHORDS includes all 8 required chords with valid 6-string fingerings', () => {
  const ids = GUITAR_CHORDS.map((c) => c.id);
  assert.deepEqual(ids, ['Am', 'C', 'G', 'Em', 'Dm', 'F', 'D', 'E']);
  for (const chord of GUITAR_CHORDS) {
    assert.equal(chord.frets.length, 6);
    assert.equal(chord.frequencies.length, 6);
    chord.frets.forEach((fret, idx) => {
      assert.ok(fret >= -1 && fret <= 5, `${chord.id} fret out of 0..5 range`);
      if (fret === -1) {
        assert.equal(chord.frequencies[idx], 0);
      } else {
        assert.ok(chord.frequencies[idx] > 75);
      }
    });
  }
});

test('GUITAR_MELODIES provides 15 unique melodies across all 3 difficulty levels within frets 0..5', () => {
  assert.equal(GUITAR_MELODIES.length, 15);
  const ids = new Set(GUITAR_MELODIES.map((m) => m.id));
  assert.equal(ids.size, 15);

  const difficulties = new Set(GUITAR_MELODIES.map((m) => m.difficulty));
  assert.deepEqual([...difficulties].sort(), [1, 2, 3]);

  for (const melody of GUITAR_MELODIES) {
    assert.ok(melody.notes.length >= 10, `${melody.id} should have a playable phrase`);
    assert.ok(melody.tempoMs >= 200 && melody.tempoMs <= 600);
    for (const step of melody.notes) {
      assert.ok(step.string >= 1 && step.string <= 6, `${melody.id} invalid string`);
      assert.ok(step.fret >= 0 && step.fret <= 5, `${melody.id} fret ${step.fret} outside 0..5`);
    }
  }
});

test('featured melodies open with recognizable note pitches', () => {
  const twinkle = GUITAR_MELODIES.find((m) => m.id === 'twinkle_star')!;
  assert.deepEqual(
    twinkle.notes.slice(0, 7).map((s) => getMelodyStepInfo(s).latin),
    ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4']
  );

  const ode = GUITAR_MELODIES.find((m) => m.id === 'ode_to_joy')!;
  assert.deepEqual(
    ode.notes.slice(0, 8).map((s) => getMelodyStepInfo(s).latin),
    ['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4']
  );

  const jingle = GUITAR_MELODIES.find((m) => m.id === 'jingle_bells')!;
  assert.deepEqual(
    jingle.notes.slice(0, 6).map((s) => getMelodyStepInfo(s).latin),
    ['E4', 'E4', 'E4', 'E4', 'E4', 'E4']
  );

  const elise = GUITAR_MELODIES.find((m) => m.id === 'fur_elise')!;
  assert.deepEqual(
    elise.notes.slice(0, 9).map((s) => getMelodyStepInfo(s).latin),
    ['E4', 'D#4', 'E4', 'D#4', 'E4', 'B3', 'D4', 'C4', 'A3']
  );
});

test('rebuilt folk/classic melodies have exact pitches, bar-accurate beat durations, and valid tempos', () => {
  const sig = (id: string) => {
    const m = GUITAR_MELODIES.find((x) => x.id === id)!;
    return {
      tempoMs: m.tempoMs,
      seq: m.notes.map((s) => `${getMelodyStepInfo(s).latin}(${s.beats ?? 1})`),
    };
  };

  assert.deepEqual(sig('two_geese'), {
    tempoMs: 535,
    seq: [
      'F4(0.5)', 'E4(0.5)', 'D4(0.5)', 'C4(0.5)', 'G4(1)', 'G4(1)',
      'F4(0.5)', 'E4(0.5)', 'D4(0.5)', 'C4(0.5)', 'G4(1)', 'G4(1)',
      'F4(0.5)', 'A4(0.5)', 'A4(0.5)', 'F4(0.5)', 'E4(0.5)', 'G4(0.5)', 'G4(0.5)', 'E4(0.5)',
      'D4(0.5)', 'E4(0.5)', 'F4(0.5)', 'D4(0.5)', 'C4(1)', 'C4(1)',
    ],
  });

  assert.deepEqual(sig('little_fir_cold'), {
    tempoMs: 520,
    seq: [
      'G4(1)', 'E4(0.5)', 'E4(0.5)', 'G4(1)', 'E4(0.5)', 'E4(0.5)',
      'G4(0.5)', 'F4(0.5)', 'E4(0.5)', 'D4(0.5)', 'C4(2)',
      'A4(1)', 'F4(0.5)', 'F4(0.5)', 'G4(1)', 'E4(0.5)', 'E4(0.5)',
      'F4(0.5)', 'E4(0.5)', 'D4(0.5)', 'B3(0.5)', 'C4(2)',
    ],
  });

  assert.deepEqual(sig('birch_tree'), {
    tempoMs: 460,
    seq: [
      'E4(1)', 'E4(0.5)', 'E4(0.5)', 'E4(0.5)', 'D4(0.5)', 'C4(1)', 'C4(1)', 'B3(1)', 'A3(2)',
      'E4(1)', 'E4(0.5)', 'E4(0.5)', 'E4(0.5)', 'D4(0.5)', 'C4(1)', 'C4(1)', 'B3(1)', 'A3(2)',
      'E4(1)', 'D4(1)', 'C4(1)', 'B3(1)', 'C4(1)', 'B3(1)', 'A3(2)',
    ],
  });

  assert.deepEqual(sig('kalinka'), {
    tempoMs: 560,
    seq: [
      'E4(1)', 'D4(0.5)', 'B3(0.5)', 'C4(0.5)', 'D4(0.5)', 'B3(1)', 'C4(0.5)', 'D4(0.5)', 'B3(0.5)', 'C4(0.5)', 'A3(2)',
      'E4(0.25)', 'E4(0.25)', 'E4(0.5)', 'D4(0.5)', 'D4(0.25)', 'B3(0.25)', 'C4(0.5)', 'D4(0.5)', 'B3(1)', 'C4(0.5)', 'D4(0.5)', 'B3(0.5)', 'C4(0.5)', 'A3(2)',
    ],
  });

  assert.deepEqual(sig('dog_waltz'), {
    tempoMs: 420,
    seq: [
      'E4(0.5)', 'D4(0.5)', 'G4(1)', 'G4(1)',
      'E4(0.5)', 'D4(0.5)', 'G4(1)', 'G4(1)',
      'E4(0.5)', 'D4(0.5)', 'G4(1)', 'E4(0.5)', 'D4(0.5)', 'F#4(1)',
      'E4(0.5)', 'D4(0.5)', 'F#4(1)', 'F#4(1)',
      'E4(0.5)', 'D4(0.5)', 'F#4(1)', 'F#4(1)',
      'E4(0.5)', 'D4(0.5)', 'F#4(1)', 'E4(0.5)', 'D4(0.5)', 'G4(2)',
    ],
  });

  const allowedBeats = new Set([0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4]);
  for (const m of GUITAR_MELODIES) {
    for (const step of m.notes) {
      const b = step.beats ?? 1;
      assert.ok(allowedBeats.has(b), `${m.id} has non-musical beat value ${b}`);
    }
  }
});

test('completeGuitarMelody awards +10 diamonds once per melody and ignores duplicates or invalid IDs', () => {
  const initial = createInitialPlayerState();
  const first = completeGuitarMelody(initial, 'twinkle_star');
  assert.equal(first.isFirstCompletion, true);
  assert.equal(first.awardedDiamonds, GUITAR_MELODY_REWARD_DIAMONDS);
  assert.equal(first.awardedDiamonds, 10);
  assert.equal(first.nextState.diamonds, initial.diamonds + 10);
  assert.deepEqual(first.nextState.completedGuitarMelodies, ['twinkle_star']);

  const duplicate = completeGuitarMelody(first.nextState, 'twinkle_star');
  assert.equal(duplicate.isFirstCompletion, false);
  assert.equal(duplicate.awardedDiamonds, 0);
  assert.equal(duplicate.nextState.diamonds, first.nextState.diamonds);
  assert.deepEqual(duplicate.nextState.completedGuitarMelodies, ['twinkle_star']);

  const second = completeGuitarMelody(first.nextState, 'ode_to_joy');
  assert.equal(second.isFirstCompletion, true);
  assert.equal(second.awardedDiamonds, 10);
  assert.equal(second.nextState.diamonds, initial.diamonds + 20);
  assert.deepEqual(second.nextState.completedGuitarMelodies, ['twinkle_star', 'ode_to_joy']);

  const invalid = completeGuitarMelody(initial, 'unknown_song');
  assert.equal(invalid.isFirstCompletion, false);
  assert.equal(invalid.awardedDiamonds, 0);
  assert.equal(invalid.nextState, initial);
});
