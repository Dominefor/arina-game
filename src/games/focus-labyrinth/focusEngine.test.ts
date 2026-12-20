import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAILY_SYNERGY_REWARD,
  DEFAULT_DAILY_LIMIT_MINUTES,
  addDailyActiveSeconds,
  addDailyBonusMinutes,
  applyPortalMultiplier,
  getDailyLimitStatus,
  getPortalChargesStatus,
  normalizeDailySynergy,
  normalizeDailyUsage,
  recordDailyRunSummary,
  recordWorldActivity,
} from '../../data/dailyLimits';
import {
  FOCUS_COLORS,
  FOCUS_RULE_ORDER,
  FOCUS_TUBES,
  GATES_PER_RUN,
  computeAquaRunReward,
  formatColorShapePhrase,
  generateGateChallenge,
  generateRunPlan,
  getBiomeForStage,
  getFocusBackgroundKind,
  getFocusRuleAccuracyBreakdown,
  getSpeedMultiplierForCombo,
  getUnlockedRulesForStage,
  getUnlockedTubes,
  normalizeFocusLabyrinthState,
} from './focusEngine';

function makeRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

test('biomes alternate between aqua slide (odd stages) and rope park (even stages)', () => {
  assert.equal(getBiomeForStage(1), 'aqua');
  assert.equal(getBiomeForStage(2), 'rope');
  assert.equal(getBiomeForStage(3), 'aqua');
  assert.equal(getBiomeForStage(14), 'rope');

  assert.equal(getFocusBackgroundKind(1), 'aqua');
  assert.equal(getFocusBackgroundKind(2), 'rope');
  assert.equal(getFocusBackgroundKind(9), 'aqua');
  assert.equal(getFocusBackgroundKind(10), 'twilight');
  assert.equal(getFocusBackgroundKind(11), 'aqua');
  assert.equal(getFocusBackgroundKind(12), 'rope');
  assert.equal(getFocusBackgroundKind(13), 'twilight');
});

test('progressive unlock stages unlock all 6 rules and 16-tube catalog cleanly', () => {
  assert.deepEqual(getUnlockedRulesForStage(1), ['color-shape']);
  assert.deepEqual(getUnlockedRulesForStage(3), ['color-shape', 'stroop']);
  assert.deepEqual(getUnlockedRulesForStage(5), ['color-shape', 'stroop', 'numbers']);
  assert.deepEqual(getUnlockedRulesForStage(8), ['color-shape', 'stroop', 'numbers', 'words']);
  assert.deepEqual(getUnlockedRulesForStage(11), ['color-shape', 'stroop', 'numbers', 'words', 'memory']);
  assert.deepEqual(getUnlockedRulesForStage(14), FOCUS_RULE_ORDER);
  assert.deepEqual(getUnlockedRulesForStage(1, true), FOCUS_RULE_ORDER);

  assert.equal(FOCUS_TUBES.length, 16);
  assert.equal(getUnlockedTubes(0).length, 1);
  assert.equal(getUnlockedTubes(1).length, 2);
  assert.ok(getUnlockedTubes(0, 10).includes('ice_snowflake'));
  assert.ok(getUnlockedTubes(25, 10).includes('golden_dragon'));
  assert.ok(!getUnlockedTubes(25, 10).includes('strawberry_lime')); // shop-only tube
});

test('formatColorShapePhrase and combo speed scaling behave cleanly', () => {
  const red = FOCUS_COLORS.find((c) => c.id === 'red')!;
  const yellow = FOCUS_COLORS.find((c) => c.id === 'yellow')!;
  const purple = FOCUS_COLORS.find((c) => c.id === 'purple')!;
  assert.equal(formatColorShapePhrase(red, 'circle'), 'КРАСНЫЙ КРУГ');
  assert.equal(formatColorShapePhrase(yellow, 'star'), 'ЖЁЛТАЯ ЗВЕЗДА');
  assert.equal(formatColorShapePhrase(purple, 'star'), 'ФИОЛЕТОВАЯ ЗВЕЗДА');

  assert.equal(getSpeedMultiplierForCombo(0), 1.0);
  assert.equal(getSpeedMultiplierForCombo(3), 1.3);
  assert.equal(getSpeedMultiplierForCombo(6), 1.6);
});

test('generateGateChallenge creates exactly 1 valid answer and clean nominative grammar', () => {
  const rng = makeRng(12345);
  for (const kind of FOCUS_RULE_ORDER) {
    for (let i = 0; i < 16; i++) {
      const gate = generateGateChallenge(kind, i, 15, rng);
      assert.equal(gate.ruleKind, kind);
      assert.ok(gate.choices.length >= 2 && gate.choices.length <= 3);
      const correctChoices = gate.choices.filter((c) => c.isCorrect);
      assert.equal(correctChoices.length, 1, `expected 1 correct choice for ${kind}`);
      assert.equal(gate.choices[gate.correctIndex]?.isCorrect, true);
      assert.ok(gate.ruleText.length > 4);
      assert.ok(gate.wrongExplanation.length > 4);
      assert.ok(!gate.ruleText.includes('ЗВЕЗДУ'), `found bad grammar in: ${gate.ruleText}`);
      assert.ok(!gate.wrongExplanation.includes('ЗВЕЗДУ'), `found bad grammar in: ${gate.wrongExplanation}`);
      if (kind === 'color-shape') {
        assert.ok(
          gate.ruleText.startsWith('Только: ') || gate.ruleText.startsWith('Выбирай: НЕ '),
          `expected colon format in: ${gate.ruleText}`
        );
      }
      if (kind === 'memory') {
        assert.ok(Array.isArray(gate.memorySequence) && gate.memorySequence.length >= 2);
        assert.equal(gate.memoryDurationMs, 2200);
      }
      if (kind === 'stroop') {
        assert.ok(gate.choices.every((c) => c.isStroopWord && typeof c.wordColorHex === 'string'));
      }
    }
  }
});

test('generateRunPlan returns 8 gates and switches rules at higher stages', () => {
  const rng = makeRng(777);
  const p1 = generateRunPlan(1, false, rng);
  assert.equal(p1.length, GATES_PER_RUN);
  assert.ok(p1.every((k) => k === 'color-shape'));

  const p5 = generateRunPlan(5, false, rng);
  assert.equal(p5.length, GATES_PER_RUN);
  assert.ok(new Set(p5).size >= 2);
});

test('computeAquaRunReward enforces strict daily soft decay (100% / 35% / +2 souvenir)', () => {
  const full = computeAquaRunReward({
    correctFirstTry: 8,
    totalGates: 8,
    comboPairs: 4,
    runsTodayBefore: 0,
    stage: 1,
  });
  assert.equal(full.tier, 'full');
  assert.equal(full.wood, 1);
  assert.equal(full.accuracyBonus, 4);
  assert.equal(full.totalDiamonds, 18);
  assert.equal(full.decayTip, null);

  const reduced = computeAquaRunReward({
    correctFirstTry: 8,
    totalGates: 8,
    comboPairs: 4,
    runsTodayBefore: 3,
    stage: 1,
  });
  assert.equal(reduced.tier, 'half');
  assert.equal(reduced.wood, 0);
  assert.equal(reduced.totalDiamonds, 6);
  assert.ok(reduced.decayTip && reduced.decayTip.includes('35%'));

  const rec = computeAquaRunReward({
    correctFirstTry: 8,
    totalGates: 8,
    comboPairs: 4,
    runsTodayBefore: 6,
    stage: 1,
  });
  assert.equal(rec.tier, 'record');
  assert.equal(rec.wood, 0);
  assert.equal(rec.totalDiamonds, 2);
});

test('normalizeFocusLabyrinthState resets daily run counter on new date without losing progress', () => {
  const raw = {
    visited: true,
    stage: 6,
    highestStage: 5,
    runsDateKey: '2026-12-19',
    aquaRunsToday: 5,
    selectedTube: 'pink_flamingo' as const,
  };
  const next = normalizeFocusLabyrinthState(raw, '2026-12-20');
  assert.equal(next.visited, true);
  assert.equal(next.stage, 6);
  assert.equal(next.highestStage, 5);
  assert.equal(next.selectedTube, 'pink_flamingo');
  assert.equal(next.aquaRunsToday, 0);
  assert.equal(next.runsDateKey, '2026-12-20');

  const breakdown = getFocusRuleAccuracyBreakdown({
    ...next,
    ruleStats: {
      'color-shape': {attempts: 10, correct: 8},
      stroop: {attempts: 5, correct: 4},
      numbers: {attempts: 0, correct: 0},
      words: {attempts: 0, correct: 0},
      memory: {attempts: 0, correct: 0},
      'double-rule': {attempts: 0, correct: 0},
    },
  });
  assert.equal(breakdown.length, 6);
  assert.equal(breakdown[0].pct, 80);
  assert.equal(breakdown[2].pct, null);
});

test('dailyLimits tracks active seconds, 5-min warning, +15/+30 bonus, and date rollover', () => {
  const d1 = '2026-12-20';
  let usage = normalizeDailyUsage(undefined, d1);
  usage = addDailyActiveSeconds(usage, 25 * 60, d1);
  let status = getDailyLimitStatus({dailyUsage: usage}, d1);
  assert.equal(status.baseMinutes, DEFAULT_DAILY_LIMIT_MINUTES);
  assert.equal(status.warn5Min, true);
  assert.equal(status.limitReached, false);

  usage = addDailyActiveSeconds(usage, 5 * 60, d1);
  status = getDailyLimitStatus({dailyUsage: usage}, d1);
  assert.equal(status.limitReached, true);

  usage = addDailyBonusMinutes(usage, 15, d1);
  status = getDailyLimitStatus({dailyUsage: usage}, d1);
  assert.equal(status.bonusMinutes, 15);
  assert.equal(status.limitReached, false);

  // Next day resets counters cleanly
  const rolled = normalizeDailyUsage(usage, '2026-12-21');
  assert.equal(rolled.secondsUsed, 0);
  assert.equal(rolled.bonusMinutes, 0);
});

test('3-world daily synergy grants +40 diamonds & +3 wood once per day and portal charges decay smoothly to 35%', () => {
  const today = '2026-12-20';
  assert.equal(DAILY_SYNERGY_REWARD.diamonds, 40);
  assert.equal(DAILY_SYNERGY_REWARD.wood, 3);

  let syn = normalizeDailySynergy(undefined, today);
  let r = recordWorldActivity(syn, 'math', today);
  assert.equal(r.justCompletedThreeWorlds, false);
  syn = r.next;

  r = recordWorldActivity(syn, 'word', today);
  assert.equal(r.justCompletedThreeWorlds, false);
  syn = r.next;

  r = recordWorldActivity(syn, 'focus', today);
  assert.equal(r.justCompletedThreeWorlds, true);
  syn = r.next;

  // Repeating does not re-grant on the same day
  r = recordWorldActivity(syn, 'focus', today);
  assert.equal(r.justCompletedThreeWorlds, false);

  // Next day resets
  const nextDay = recordWorldActivity(syn, 'math', '2026-12-21');
  assert.equal(nextDay.next.wordDone, false);
  assert.equal(nextDay.justCompletedThreeWorlds, false);

  // Portal charges check (2 math, 2 word, 3 focus -> 35%)
  let usage = normalizeDailyUsage(undefined, today);
  let charges = getPortalChargesStatus({dailyUsage: usage}, today);
  assert.equal(charges.math.remainingFull, 2);
  assert.equal(charges.math.multiplier, 1);
  assert.equal(charges.word.remainingFull, 2);
  assert.equal(charges.focus.remainingFull, 3);

  usage = recordDailyRunSummary(usage, 5, today, 1, 'math');
  usage = recordDailyRunSummary(usage, 5, today, 1, 'math');
  usage = recordDailyRunSummary(usage, 10, today, 1, 'word');
  charges = getPortalChargesStatus({dailyUsage: usage}, today);
  assert.equal(charges.math.remainingFull, 0);
  assert.equal(charges.math.hasFullCharge, false);
  assert.equal(charges.math.multiplier, 0.35);
  assert.equal(charges.word.remainingFull, 1);
  assert.equal(applyPortalMultiplier(20, charges.math.multiplier), 7);
});
