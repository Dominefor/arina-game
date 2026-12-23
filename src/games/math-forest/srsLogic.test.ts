import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {
  generateGateChallenge,
  generateRunPlan,
  getGateSignature,
} from '../focus-labyrinth/focusEngine';
import {WORD_BANK_BY_MECHANIC} from '../word-tower/content/wordBank';
import {
  RECENT_WORD_IDS_LIMIT,
  buildFloorTasks,
  createInitialWordTowerState,
  pushRecentWordIds,
} from '../word-tower/wordTowerEngine';
import {generateProblem} from './mathEngine';
import {
  addDaysToDateKey,
  getDueSrsFacts,
  getTopTrickyFacts,
  getWeeklySummary,
  isFactMasteredSrs,
  normalizeWeeklyLog,
  recordWeeklyActivity,
  updateSrsFact,
} from './srsLogic';

describe('SRS spaced repetition logic', () => {
  it('progresses box 0 -> 1 (+1d) -> 2 (+3d) -> 3 (+7d mastered) and resets on wrong answer', () => {
    const today = '2026-12-21';

    const wrong = updateSrsFact(undefined, false, today);
    assert.equal(wrong.box, 0);
    assert.equal(wrong.streak, 0);
    assert.equal(wrong.wrongCount, 1);
    assert.equal(wrong.nextDueDate, '2026-12-22');

    const b1 = updateSrsFact(wrong, true, '2026-12-22');
    assert.equal(b1.box, 1);
    assert.equal(b1.streak, 1);
    assert.equal(b1.wrongCount, 1);
    assert.equal(b1.nextDueDate, '2026-12-23');

    const b2 = updateSrsFact(b1, true, '2026-12-23');
    assert.equal(b2.box, 2);
    assert.equal(b2.streak, 2);
    assert.equal(b2.nextDueDate, '2026-12-26');

    const b3 = updateSrsFact(b2, true, '2026-12-26');
    assert.equal(b3.box, 3);
    assert.equal(b3.streak, 3);
    assert.equal(b3.nextDueDate, '2027-01-02');
    assert.equal(isFactMasteredSrs({'6x7': b3}, 6, 7), true);
    assert.equal(isFactMasteredSrs({'6x7': b3}, 7, 6), true);

    // Wrong answer drops back to box 0, streak 0, +1 day
    const reset = updateSrsFact(b3, false, '2027-01-02');
    assert.equal(reset.box, 0);
    assert.equal(reset.streak, 0);
    assert.equal(reset.wrongCount, 2);
    assert.equal(reset.nextDueDate, '2027-01-03');
  });

  it('finds due facts sorted by wrongCount and hides mastered items from top tricky list', () => {
    const today = '2026-12-21';
    const srsFacts = {
      '6x7': {box: 0, streak: 0, wrongCount: 4, nextDueDate: '2026-12-20', lastSeenDate: '2026-12-19'},
      '7x8': {box: 1, streak: 1, wrongCount: 2, nextDueDate: '2026-12-21', lastSeenDate: '2026-12-20'},
      '3x4': {box: 2, streak: 2, wrongCount: 1, nextDueDate: '2026-12-25', lastSeenDate: '2026-12-21'},
      '8x9': {box: 3, streak: 4, wrongCount: 5, nextDueDate: '2026-12-28', lastSeenDate: '2026-12-21'},
    };
    const due = getDueSrsFacts(srsFacts, today);
    assert.deepEqual(
      due.map((d) => d.key),
      ['6x7', '7x8']
    );

    const tricky = getTopTrickyFacts(srsFacts, undefined, 3);
    assert.deepEqual(
      tricky.map((t) => t.key),
      ['6x7', '7x8', '3x4']
    );
  });

  it('generates targeted focusFacts problems (+ mirror pairs) and divisionVisual metadata', () => {
    let seed = 17;
    const rng = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const focusCfg = {
      presetId: 'tricky_srs_sprint',
      title: 'Охота на хитрые примеры',
      operations: ['×', '÷'] as Array<'×' | '÷'>,
      tables: [2, 3, 4, 5, 6, 7, 8, 9],
      addSubRange: 100 as const,
      formats: ['classic'] as Array<'classic'>,
      answerMode: 'crystals' as const,
      tempo: 'cozy' as const,
      waveCount: 6 as const,
      focusFacts: ['6x7', '7x8', '8x9'],
    };

    let sawDivVisual = false;
    for (let i = 0; i < 30; i++) {
      const p = generateProblem(focusCfg, {}, [], rng);
      assert.ok(p.factKey && ['6x7', '7x8', '8x9'].includes(p.factKey));
      if (p.operation === '÷') {
        sawDivVisual = true;
        assert.ok(p.divisionVisual);
        assert.equal(
          p.divisionVisual.divisor * p.divisionVisual.quotient,
          p.divisionVisual.dividend
        );
      }
    }
    assert.equal(sawDivVisual, true);
  });
});

describe('weekly log and summary', () => {
  it('prunes old days beyond 14 days and calculates active days, totals, and avg accuracy', () => {
    const today = '2026-12-21';
    const oldDay = addDaysToDateKey(today, -20);
    let log = normalizeWeeklyLog(
      {
        [oldDay]: {mathSolved: 5, mathCorrect: 5, wordSolved: 0, wordCorrect: 0, focusSolved: 0, focusCorrect: 0},
      },
      today
    );
    assert.equal(log[oldDay], undefined);

    log = recordWeeklyActivity(log, today, {mathSolved: 10, mathCorrect: 8});
    log = recordWeeklyActivity(log, addDaysToDateKey(today, -2), {wordSolved: 5, wordCorrect: 5});
    log = recordWeeklyActivity(log, addDaysToDateKey(today, -5), {focusSolved: 5, focusCorrect: 3});

    const summary = getWeeklySummary(log, today);
    assert.equal(summary.days.length, 7);
    assert.equal(summary.activeDays, 3);
    assert.equal(summary.mathSolved, 10);
    assert.equal(summary.wordSolved, 5);
    assert.equal(summary.focusSolved, 5);
    assert.equal(summary.totalSolved, 20);
    assert.equal(summary.avgAccuracyPct, 80); // 16 / 20
  });
});

describe('Word Tower and Focus Park anti-repeat upgrades', () => {
  it('keeps sliding recentWordIds capped at RECENT_WORD_IDS_LIMIT and avoids wind-gust avoidIds', () => {
    let ids: string[] = [];
    for (let i = 0; i < 110; i++) {
      ids = pushRecentWordIds(ids, `ml_${i}`);
    }
    assert.equal(ids.length, RECENT_WORD_IDS_LIMIT);
    assert.equal(ids[0], 'ml_109');

    const wt = createInitialWordTowerState();
    const blocked = WORD_BANK_BY_MECHANIC['missing-letter'].slice(0, 10).map((t) => t.id);
    const tasks = buildFloorTasks(wt, {avoidIds: blocked, rng: () => 0.25});
    for (const t of tasks) {
      assert.equal(blocked.includes(t.id), false);
    }
  });

  it('alternates rules on multi-rule Focus Park runs and avoids duplicate adjacent gate signatures', () => {
    let seed = 91;
    const rng = () => {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const plan = generateRunPlan(8, false, rng);
    assert.equal(plan.length, 8);
    for (let i = 1; i < plan.length; i++) {
      assert.notEqual(plan[i], plan[i - 1]);
    }

    const first = generateGateChallenge('color-shape', 0, 2, rng);
    const firstSig = getGateSignature(first);
    const second = generateGateChallenge('color-shape', 1, 2, rng, false, [firstSig]);
    assert.notEqual(getGateSignature(second), firstSig);
  });
});
