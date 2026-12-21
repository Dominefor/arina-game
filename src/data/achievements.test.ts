import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ACHIEVEMENTS,
  claimAchievementReward,
  evaluateAchievements,
  getTotalMedalsCount,
  getUnclaimedAchievements,
} from './achievements';
import {createInitialPlayerState} from '../state/storage';
import {getHubTimeOfDay} from '../components/hub/timeOfDay';
import {rollPetTreatReward} from './petCare';
import {GUITAR_CHORDS} from './guitarChords';

test('defines exactly 18 unique achievements with rewards in 25..60 diamonds', () => {
  assert.equal(getTotalMedalsCount(), 18);
  assert.equal(ACHIEVEMENTS.length, 18);
  const ids = new Set(ACHIEVEMENTS.map((a) => a.id));
  assert.equal(ids.size, 18);
  for (const def of ACHIEVEMENTS) {
    assert.ok(def.rewardDiamonds >= 25 && def.rewardDiamonds <= 60, `${def.id} reward out of range`);
    assert.ok(def.target >= 1, `${def.id} target must be >= 1`);
  }
});

test('claimAchievementReward grants reward once and blocks duplicate claims', () => {
  const base = createInitialPlayerState(new Date('2026-12-21T12:00:00'));
  base.stats.expeditionsWon = 1;
  base.sniperWinCount = 1;
  base.stats.bestStreak = 12;

  const unclaimed = getUnclaimedAchievements(base);
  const ids = unclaimed.map((u) => u.def.id);
  assert.ok(ids.includes('first_mine_win'));
  assert.ok(ids.includes('sniper_win'));
  assert.ok(ids.includes('streak_10'));

  const beforeDiamonds = base.diamonds;
  const claim1 = claimAchievementReward(base, 'first_mine_win');
  assert.equal(claim1.rewardDiamonds, 25);
  assert.equal(claim1.nextState.diamonds, beforeDiamonds + 25);
  assert.ok(claim1.nextState.claimedAchievements?.includes('first_mine_win'));

  // Second claim must be a strict no-op
  const claim2 = claimAchievementReward(claim1.nextState, 'first_mine_win');
  assert.equal(claim2.rewardDiamonds, 0);
  assert.equal(claim2.claimedDef, null);
  assert.equal(claim2.nextState.diamonds, beforeDiamonds + 25);

  // Locked medal cannot be claimed
  const locked = claimAchievementReward(claim1.nextState, 'solved_100');
  assert.equal(locked.rewardDiamonds, 0);
  assert.equal(locked.claimedDef, null);
});

test('evaluateAchievements reads focus stroop traps, tower floor, gems, real-life, evening, and triad', () => {
  const s = createInitialPlayerState(new Date('2026-12-21T12:00:00'));
  s.wordTower!.highestFloor = 10;
  s.focusLabyrinth!.totalRunsCompleted = 2;
  s.focusLabyrinth!.ruleStats.stroop = {attempts: 12, correct: 10};
  s.uralGems!.discoveredIds = ['emerald', 'amethyst', 'topaz'];
  s.realLifeQuests = {guitarCount: 3, artSparks: 1, walkSportCount: 1};
  s.sleepyEveningCount = 5;
  s.triadCompletedCount = 3;

  const map = new Map(evaluateAchievements(s).map((a) => [a.def.id, a]));
  assert.equal(map.get('tower_floor_3')?.unlocked, true);
  assert.equal(map.get('tower_floor_10')?.unlocked, true);
  assert.equal(map.get('park_first_run')?.unlocked, true);
  assert.equal(map.get('stroop_10')?.unlocked, true);
  assert.equal(map.get('ural_gems_3')?.unlocked, true);
  assert.equal(map.get('ural_gems_12')?.unlocked, false);
  assert.equal(map.get('real_life_5')?.unlocked, true);
  assert.equal(map.get('sleepy_guardian_5')?.unlocked, true);
  assert.equal(map.get('triad_3')?.unlocked, true);
});

test('getHubTimeOfDay handles exact time boundaries cleanly', () => {
  const make = (h: number, m: number) => new Date(2026, 11, 21, h, m, 0);
  assert.equal(getHubTimeOfDay(make(7, 29)), 'midnight');
  assert.equal(getHubTimeOfDay(make(7, 30)), 'morning');
  assert.equal(getHubTimeOfDay(make(11, 59)), 'morning');
  assert.equal(getHubTimeOfDay(make(12, 0)), 'day');
  assert.equal(getHubTimeOfDay(make(17, 29)), 'day');
  assert.equal(getHubTimeOfDay(make(17, 30)), 'evening');
  assert.equal(getHubTimeOfDay(make(19, 59)), 'evening');
  assert.equal(getHubTimeOfDay(make(20, 0)), 'midnight');
  assert.equal(getHubTimeOfDay(make(23, 30)), 'midnight');
  assert.equal(getHubTimeOfDay(make(3, 0)), 'midnight');
});

test('rollPetTreatReward yields diamonds (+5), wood (+1), or artSparks (+1)', () => {
  const d = rollPetTreatReward(() => 0.1);
  assert.equal(d.kind, 'diamonds');
  assert.equal(d.amount, 5);

  const w = rollPetTreatReward(() => 0.6);
  assert.equal(w.kind, 'wood');
  assert.equal(w.amount, 1);

  const a = rollPetTreatReward(() => 0.95);
  assert.equal(a.kind, 'artSparks');
  assert.equal(a.amount, 1);
});

test('GUITAR_CHORDS defines Am, C, G, Em, Dm, F, D, E with 6 string entries', () => {
  assert.deepEqual(
    GUITAR_CHORDS.map((c) => c.id),
    ['Am', 'C', 'G', 'Em', 'Dm', 'F', 'D', 'E']
  );
  for (const chord of GUITAR_CHORDS) {
    assert.equal(chord.frets.length, 6);
    assert.equal(chord.frequencies.length, 6);
    const activeFreqs = chord.frequencies.filter((f) => f > 0);
    assert.ok(activeFreqs.length >= 4, `${chord.id} should have at least 4 sounding strings`);
  }
});
