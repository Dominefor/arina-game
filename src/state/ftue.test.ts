import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ART_STUDIO_REQUIRED_DAYS,
  ART_STUDIO_REQUIRED_NIGHTS,
  getArtStudioLockedMessage,
  getArtStudioProgress,
  getEffectiveFtueStage,
  isArtStudioUnlocked,
  isFtueActive,
  mergeUniquePlayDates,
  resolveInitialFtueStage,
  shouldSuppressDistractingPopups,
} from './ftue';

test('resolveInitialFtueStage migrates returning saves without ftueStage to complete', () => {
  assert.equal(
    resolveInitialFtueStage({stats: {expeditionsWon: 1, totalProblemsSolved: 5, bestStreak: 3, firefliesCaught: 0, revanchesWon: 0}, nightsSurvived: 1}),
    'complete'
  );
  assert.equal(
    resolveInitialFtueStage({stats: {expeditionsWon: 0, totalProblemsSolved: 0, bestStreak: 0, firefliesCaught: 0, revanchesWon: 0}, nightsSurvived: 2}),
    'complete'
  );
  assert.equal(
    resolveInitialFtueStage({stats: {expeditionsWon: 0, totalProblemsSolved: 0, bestStreak: 0, firefliesCaught: 0, revanchesWon: 0}, nightsSurvived: 1}),
    'mine'
  );
  // Explicit ftueStage (e.g. parent replaying FTUE on existing account) is respected
  assert.equal(
    resolveInitialFtueStage({
      ftueStage: 'mine',
      stats: {expeditionsWon: 5, totalProblemsSolved: 50, bestStreak: 10, firefliesCaught: 2, revanchesWon: 1},
      nightsSurvived: 6,
    }),
    'mine'
  );
});

test('getEffectiveFtueStage and isFtueActive respect unlockAllLocations bypass', () => {
  const lockedState = {
    ftueStage: 'quests' as const,
    unlockAllLocations: false,
    stats: {expeditionsWon: 1, totalProblemsSolved: 5, bestStreak: 3, firefliesCaught: 0, revanchesWon: 0},
    nightsSurvived: 2,
  };
  assert.equal(getEffectiveFtueStage(lockedState), 'quests');
  assert.equal(isFtueActive(lockedState), true);
  assert.equal(shouldSuppressDistractingPopups(lockedState), true);

  const bypassed = {...lockedState, unlockAllLocations: true};
  assert.equal(getEffectiveFtueStage(bypassed), 'complete');
  assert.equal(isFtueActive(bypassed), false);
  assert.equal(shouldSuppressDistractingPopups(bypassed), false);
});

test('mergeUniquePlayDates deduplicates, validates YYYY-MM-DD, and sorts chronologically', () => {
  const merged = mergeUniquePlayDates(
    ['2026-01-03', 'bad-date', '2026-01-01'],
    ['2026-01-02', '2026-01-03', undefined, null],
    '2026-01-04'
  );
  assert.deepEqual(merged, ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04']);
});

test('isArtStudioUnlocked opens on Day 5, Night 5, or parent unlockAllLocations', () => {
  assert.equal(
    isArtStudioUnlocked({
      unlockAllLocations: false,
      uniquePlayDates: ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04'],
      nightsSurvived: 4,
    }),
    false
  );
  assert.equal(
    isArtStudioUnlocked({
      unlockAllLocations: false,
      uniquePlayDates: ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05'],
      nightsSurvived: 1,
    }),
    true
  );
  assert.equal(
    isArtStudioUnlocked({
      unlockAllLocations: false,
      uniquePlayDates: ['2026-01-01'],
      nightsSurvived: ART_STUDIO_REQUIRED_NIGHTS,
    }),
    true
  );
  assert.equal(
    isArtStudioUnlocked({
      unlockAllLocations: true,
      uniquePlayDates: ['2026-01-01'],
      nightsSurvived: 1,
    }),
    true
  );

  const progress = getArtStudioProgress({
    unlockAllLocations: false,
    uniquePlayDates: ['2026-01-01', '2026-01-02'],
    nightsSurvived: 1,
  });
  assert.equal(progress.unlocked, false);
  assert.equal(progress.currentDays, 2);
  assert.equal(progress.requiredDays, ART_STUDIO_REQUIRED_DAYS);
  assert.ok(getArtStudioLockedMessage({
    unlockAllLocations: false,
    uniquePlayDates: ['2026-01-01', '2026-01-02'],
    nightsSurvived: 1,
  }).includes('2/5'));
});
