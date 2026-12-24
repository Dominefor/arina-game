import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildNumberDistractors,
  generateOrderOpsProblem,
  generateProblem,
  generateUniqueProblem,
  getStoryKeypadTargetRatio,
  normalizePromptKey,
  parseCustomPackLines,
  pickSmartTables,
  scheduleRevanche,
  shouldUseKeypadForProblem,
} from './mathEngine';
import {parseFactKey} from './srsLogic';
import {getBiomeForExpedition, pickMonstersForRun} from './content/biomesAndMonsters';
import {LOGIC_PROBLEMS_BANK} from './content/logicProblems';
import type {ExpeditionConfig} from '../../types/game';

const baseConfig: ExpeditionConfig = {
  title: 'Test',
  operations: ['×'],
  tables: [6, 7],
  addSubRange: 100,
  formats: ['classic'],
  answerMode: 'crystals',
  tempo: 'cozy',
  waveCount: 4,
};

test('generates classic multiplication within selected tables and 4 unique choices', () => {
  const problem = generateProblem(baseConfig, {}, [], () => 0.35);
  assert.equal(problem.operation, '×');
  assert.equal(problem.choices.length, 4);
  assert.equal(new Set(problem.choices).size, 4);
  assert.ok(problem.choices.includes(problem.correctAnswer));
});

test('buildNumberDistractors generates lookalike twins and adjacent table traps', () => {
  const choices = buildNumberDistractors(42, () => 0.5, true, 6, 7);
  assert.equal(choices.length, 4);
  assert.equal(new Set(choices).size, 4);
  assert.ok(choices.includes('42'));
  const hasTwinOrNeighbor = choices.some((c) => ['24', '48', '36', '35', '49'].includes(c));
  assert.ok(hasTwinOrNeighbor, `Expected lookalike trap in ${choices.join(', ')}`);
});

test('pickMonstersForRun scales monster and boss HP tiers smoothly and getBiomeForExpedition maps 1 biome per trail', () => {
  const early = pickMonstersForRun(3, 'sunny_warmup', 1);
  assert.equal(early.length, 3);
  assert.equal(early.at(-1)?.name, 'Король Слизней');
  assert.equal(early.at(-1)?.baseHp, 280);
  for (const reg of early.slice(0, -1)) {
    assert.ok(reg.baseHp >= 85 && reg.baseHp <= 110, `Warmup regular HP ${reg.baseHp}`);
  }

  const standard = pickMonstersForRun(4, 'mul_hunt', 2);
  assert.equal(standard.length, 4);
  assert.ok((standard.at(-1)?.baseHp ?? 0) >= 240 && (standard.at(-1)?.baseHp ?? 0) <= 270);
  for (const reg of standard.slice(0, -1)) {
    assert.ok(reg.baseHp >= 85 && reg.baseHp <= 110, `Standard regular HP ${reg.baseHp}`);
  }

  const raid = pickMonstersForRun(5, 'night_deer_boss', 12);
  assert.equal(raid.length, 5);
  assert.equal(raid.at(-1)?.baseHp, 300);
  for (const reg of raid.slice(0, -1)) {
    assert.ok(reg.baseHp >= 85 && reg.baseHp <= 110, `Raid regular HP ${reg.baseHp}`);
  }

  const highRun = pickMonstersForRun(12, 'custom', 55);
  const boss = highRun.at(-1);
  assert.ok(boss?.isBoss);
  assert.ok((boss?.baseHp ?? 0) >= 280 && (boss?.baseHp ?? 0) <= 340);

  assert.equal(getBiomeForExpedition('sunny_warmup').id, 'day_forest');
  assert.equal(getBiomeForExpedition('mul_hunt').id, 'emerald_cave');
  assert.equal(getBiomeForExpedition('div_mystery').id, 'night_forest');
  assert.equal(getBiomeForExpedition('keen_eye').id, 'crystal_castle');
  assert.equal(getBiomeForExpedition('logic_stories').id, 'aurora_peak');
  assert.equal(getBiomeForExpedition('night_deer_boss').id, 'lava_depths');
});

test('generates exact integer division without remainder', () => {
  const divConfig: ExpeditionConfig = {
    ...baseConfig,
    operations: ['÷'],
    tables: [4, 7],
  };
  for (let i = 0; i < 10; i++) {
    const p = generateProblem(divConfig, {}, []);
    assert.equal(p.operation, '÷');
    const ans = Number(p.correctAnswer);
    assert.ok(Number.isInteger(ans) && ans >= 2 && ans <= 9);
  }
});

test('generates true-false and find-operator attention challenges', () => {
  const tf = generateProblem({...baseConfig, formats: ['true-false']}, {}, [], () => 0.2);
  assert.equal(tf.inputKind, 'boolean');
  assert.deepEqual(tf.choices, ['Верно!', 'Ловушка!']);

  const fo = generateProblem({...baseConfig, formats: ['find-operator']}, {}, [], () => 0.6);
  assert.equal(fo.inputKind, 'operator');
  assert.deepEqual(fo.choices, ['+', '-', '×', '÷']);
});

test('pickSmartTables prioritizes tables with lowest accuracy', () => {
  const picked = pickSmartTables({
    '7x8': {attempts: 10, correct: 2, totalTimeMs: 40000},
    '6x7': {attempts: 10, correct: 3, totalTimeMs: 30000},
    '2x3': {attempts: 10, correct: 10, totalTimeMs: 10000},
  });
  assert.ok(picked.includes(7));
  assert.ok(picked.includes(6));
});

test('parseCustomPackLines parses arithmetic and Russian word problems', () => {
  const items = parseCustomPackLines([
    '7*8=56',
    'У Арины 3 корзинки по 6 яблок. Сколько яблок?=18',
    'invalid line without equals',
  ]);
  assert.equal(items.length, 2);
  assert.equal(items[0].prompt, '7×8 = ?');
  assert.equal(items[0].answer, '56');
  assert.equal(items[1].isWordProblem, true);
  assert.equal(items[1].answer, '18');
});

test('scheduleRevanche inserts missed problem 2 turns later with isRevanche flag', () => {
  const p1 = generateProblem(baseConfig, {}, [], () => 0.1);
  const p2 = generateProblem(baseConfig, {}, [], () => 0.4);
  const p3 = generateProblem(baseConfig, {}, [], () => 0.7);
  const updated = scheduleRevanche([p2, p3], p1);
  assert.equal(updated.length, 3);
  assert.equal(updated[2].isRevanche, true);
  assert.equal(updated[2].prompt, p1.prompt);
});

test('LOGIC_PROBLEMS_BANK contains at least 100 unique multi-step and logic problems', () => {
  assert.ok(LOGIC_PROBLEMS_BANK.length >= 100, `Expected >= 100, got ${LOGIC_PROBLEMS_BANK.length}`);
  const prompts = new Set(LOGIC_PROBLEMS_BANK.map((p) => p.prompt));
  assert.equal(prompts.size, LOGIC_PROBLEMS_BANK.length);
  const prob = generateProblem({...baseConfig, formats: ['logic-life']}, {}, []);
  assert.equal(prob.format, 'logic-life');
  assert.equal(prob.choices.length, 4);
  assert.ok(prob.choices.includes(prob.correctAnswer));
});

test('progressive mode unlock ladder unlocks trails by wins/nights and respects parent bypass', async () => {
  const {getUnlockState, getNewlyUnlockedItems} = await import('./progression');
  const s1 = getUnlockState({nightsSurvived: 1, stats: {expeditionsWon: 0} as any, unlockAllModes: false});
  assert.deepEqual(s1.unlockedPresets, ['sunny_warmup']);
  assert.deepEqual(s1.unlockedOps, ['+', '-']);
  assert.deepEqual(s1.unlockedFormats, ['classic']);
  assert.equal(s1.maxTable, 5);

  const s2 = getUnlockState({nightsSurvived: 1, stats: {expeditionsWon: 1} as any, unlockAllModes: false});
  assert.ok(s2.unlockedPresets.includes('mul_hunt'));
  assert.equal(s2.maxTable, 5);

  const s5 = getUnlockState({nightsSurvived: 5, stats: {expeditionsWon: 4} as any, unlockAllModes: false});
  assert.ok(s5.unlockedPresets.includes('div_mystery'));
  assert.ok(s5.unlockedFormats.includes('missing'));
  assert.equal(s5.maxTable, 9);

  const s10 = getUnlockState({nightsSurvived: 10, stats: {expeditionsWon: 0} as any, unlockAllModes: false});
  assert.ok(s10.unlockedPresets.includes('night_deer_boss'));
  assert.ok(s10.unlockedFormats.includes('logic-life'));

  const bypassed = getUnlockState({nightsSurvived: 1, stats: {expeditionsWon: 0} as any, unlockAllModes: true});
  assert.equal(bypassed.unlockedPresets.length, 7);
  assert.equal(bypassed.maxTable, 9);

  const freshUnlocks = getNewlyUnlockedItems({
    nightsSurvived: 2,
    stats: {expeditionsWon: 1} as any,
    announcedUnlocks: ['sunny_warmup'],
  });
  assert.ok(freshUnlocks.some((u) => u.id === 'mul_hunt'));
});

test('smart 50/30/20 mix blends unlocked formats while strict warmup stays classic +/-', () => {
  const warmupConfig: ExpeditionConfig = {
    presetId: 'sunny_warmup',
    title: 'Солнечная разминка',
    operations: ['+', '-'],
    tables: [2, 3, 4, 5],
    addSubRange: 100,
    formats: ['classic'],
    answerMode: 'crystals',
    tempo: 'cozy',
    waveCount: 8,
  };
  for (let i = 0; i < 20; i++) {
    const p = generateProblem(warmupConfig, {}, [], () => ((i * 37) % 100) / 100, {
      unlockedOps: ['+', '-', '×', '÷'],
      unlockedFormats: ['classic', 'missing', 'find-operator', 'true-false'],
      isStrictWarmup: true,
      maxTable: 5,
    });
    assert.equal(p.format, 'classic');
    assert.ok(p.operation === '+' || p.operation === '-');
  }

  // When smart mix is active and bucketRoll lands in [0.5, 0.8), unlocked ops/formats are mixed in
  let seenUnlockedFormat = false;
  for (let i = 0; i < 40; i++) {
    const p = generateProblem(warmupConfig, {}, [], () => 0.65, {
      unlockedOps: ['+', '-', '×', '÷'],
      unlockedFormats: ['classic', 'missing', 'find-operator', 'true-false'],
      isStrictWarmup: false,
      maxTable: 9,
    });
    if (p.format !== 'classic') seenUnlockedFormat = true;
  }
  assert.equal(seenUnlockedFormat, true);
});

test('all 13 story boss milestones match required IDs and avoid immediate repeats in bands', async () => {
  const {BOSS_MONSTERS, pickBossForNight} = await import('./content/biomesAndMonsters');
  const expected: Record<number, string> = {
    1: 'b01',
    5: 'b02',
    10: 'b03',
    15: 'b08',
    20: 'b04',
    25: 'b05',
    30: 'b06',
    40: 'b07',
    50: 'b09',
    60: 'b10',
    75: 'b14',
    85: 'b15',
    99: 'b40',
  };
  for (const [nightStr, expectedId] of Object.entries(expected)) {
    const boss = pickBossForNight(Number(nightStr), 'mul_hunt');
    assert.equal(boss.id, expectedId, `Night ${nightStr} expected ${expectedId}, got ${boss.id}`);
  }
  assert.equal(BOSS_MONSTERS.length, 40);

  // Repeat avoidance in night 2..4 band
  const avoided = pickBossForNight(2, 'mul_hunt', ['b22', 'b13', 'b02']);
  assert.ok(!['b22', 'b13', 'b02'].includes(avoided.id));
});

test('smart mix 50/30/20 blends ~30% unlocked ops/formats and custom runs keep chosen tables > 5', () => {
  const mulPreset: ExpeditionConfig = {
    presetId: 'mul_hunt',
    title: 'Охота на умножение',
    operations: ['×'],
    tables: [2, 3, 4, 5, 6, 7, 8, 9],
    addSubRange: 100,
    formats: ['classic'],
    answerMode: 'crystals',
    tempo: 'crit-bonus',
    waveCount: 12,
  };
  let seed = 1234567;
  const rng = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  let nonPresetCount = 0;
  const N = 1000;
  for (let i = 0; i < N; i++) {
    const p = generateProblem(mulPreset, {}, [], rng, {
      unlockedOps: ['+', '-', '×', '÷'],
      unlockedFormats: ['classic', 'missing', 'find-operator', 'true-false'],
      isStrictWarmup: false,
      isCustom: false,
      maxTable: 9,
    });
    if (p.operation !== '×' || p.format !== 'classic') {
      nonPresetCount++;
    }
  }
  const ratio = nonPresetCount / N;
  // Bucket 'unlocked' is 30%; within it 15/16 of (op, format) pairs differ from ('×', 'classic') => ~28.1%
  assert.ok(ratio >= 0.22 && ratio <= 0.36, `Expected ~0.28 mixed ratio, got ${ratio}`);

  // Custom run with tables [7, 8] stays on [7, 8] even when maxTable is 5
  const customRun: ExpeditionConfig = {
    title: 'Свой заход',
    operations: ['×'],
    tables: [7, 8],
    addSubRange: 100,
    formats: ['classic'],
    answerMode: 'crystals',
    tempo: 'cozy',
    waveCount: 8,
  };
  for (let i = 0; i < 30; i++) {
    const p = generateProblem(customRun, {}, [], rng, {
      unlockedOps: ['+', '-'],
      unlockedFormats: ['classic'],
      isCustom: true,
      maxTable: 5,
    });
    assert.ok(p.tableNumber === 7 || p.tableNumber === 8, `Got unexpected table ${p.tableNumber}`);
  }
});

test('non-milestone nights never spawn reserved milestone bosses and hide wolf_boss before Night 5', async () => {
  const {pickBossForNight} = await import('./content/biomesAndMonsters');
  const {BOSS_MILESTONE_BY_NIGHT} = await import('./content/bossChronicles');
  const reserved = new Set(Object.values(BOSS_MILESTONE_BY_NIGHT).map((m) => m.bossId));
  const nonMilestoneNights = [2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19];

  for (const night of nonMilestoneNights) {
    for (let i = 0; i < 40; i++) {
      const boss = pickBossForNight(night, 'mul_hunt');
      assert.ok(
        !reserved.has(boss.id),
        `Night ${night} spawned reserved milestone boss ${boss.id} (${boss.name})`
      );
      if (night < 5) {
        assert.notEqual(
          boss.kind,
          'wolf_boss',
          `Night ${night} spawned wolf_boss ${boss.id} before Night 5 milestone`
        );
      }
    }
  }
});

test('generateUniqueProblem avoids repeating recent prompts back-to-back', () => {
  const first = generateProblem(baseConfig, {}, [], () => 0.35);
  let calls = 0;
  // First 3 rolls return exact same prompt as `first`, then move on
  const riggedRng = () => {
    calls++;
    return calls <= 6 ? 0.35 : 0.72;
  };
  const second = generateUniqueProblem(baseConfig, {}, [], [first.prompt], riggedRng);
  assert.notEqual(
    normalizePromptKey(second.prompt),
    normalizePromptKey(first.prompt),
    `Expected unique prompt different from "${first.prompt}"`
  );
});

test('generateOrderOpsProblem covers all templates safely, unlocks tpl 6 at Night 20+, and stays out of SRS grid', () => {
  const seenKeysBefore20 = new Set<string>();
  for (let tpl = 0; tpl < 5; tpl++) {
    let calls = 0;
    const rng = () => {
      calls++;
      if (calls === 1) return (tpl + 0.1) / 5;
      return 0.4;
    };
    const p = generateOrderOpsProblem(10, rng);
    assert.equal(p.format, 'order-ops');
    assert.ok(p.factKey?.startsWith('order:'));
    assert.equal(parseFactKey(p.factKey!), null);
    assert.ok(p.orderOpsSteps?.ruleNote && p.orderOpsSteps?.step1 && p.orderOpsSteps?.step2);
    const ans = Number(p.correctAnswer);
    assert.ok(Number.isInteger(ans) && ans > 0, `Invalid answer ${p.correctAnswer} for ${p.prompt}`);
    assert.equal(p.choices.length, 4);
    assert.equal(new Set(p.choices).size, 4);
    assert.ok(p.choices.includes(p.correctAnswer));
    for (const c of p.choices) {
      assert.ok(Number.isInteger(Number(c)) && Number(c) > 0, `Choice ${c} must be positive integer`);
    }
    seenKeysBefore20.add(p.factKey!);
  }
  assert.equal(seenKeysBefore20.size, 5);
  assert.equal(seenKeysBefore20.has('order:paren_add_div'), false);

  // Verify mandatory naive left-to-right distractor (a + b) × c on a + b × c
  let c0 = 0;
  const tpl0 = generateOrderOpsProblem(5, () => {
    c0++;
    if (c0 === 1) return 0.01; // tpl 0
    return 0.25;
  });
  const m = tpl0.prompt.match(/^(\d+) \+ (\d+) × (\d+) = \?$/);
  assert.ok(m, `Expected a + b × c prompt, got ${tpl0.prompt}`);
  const [a, b, c] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const naive = String((a + b) * c);
  assert.ok(tpl0.choices.includes(naive), `Expected naive trap ${naive} in ${tpl0.choices.join(', ')}`);

  // Night 20+ unlocks 6th template (a + b) ÷ c with exact integer quotient
  let c6 = 0;
  const tpl6 = generateOrderOpsProblem(20, () => {
    c6++;
    if (c6 === 1) return 0.99; // tpl 5
    return 0.5;
  });
  assert.equal(tpl6.factKey, 'order:paren_add_div');
  assert.ok(Number.isInteger(Number(tpl6.correctAnswer)) && Number(tpl6.correctAnswer) >= 2);
});

test('story keypad auto-transition ratios and manual override work as specified', () => {
  assert.equal(getStoryKeypadTargetRatio(1, 0), 0);
  assert.equal(getStoryKeypadTargetRatio(3, 2), 0);
  assert.equal(getStoryKeypadTargetRatio(4, 2), 0.2);
  assert.equal(getStoryKeypadTargetRatio(1, 3), 0.2);
  assert.equal(getStoryKeypadTargetRatio(7, 5), 0.35);
  assert.equal(getStoryKeypadTargetRatio(15, 10), 0.5);
  assert.equal(getStoryKeypadTargetRatio(8, 15), 0.5);

  const sampleProblem = {
    id: 'p_123',
    prompt: '7 × 8 = ?',
    inputKind: 'number' as const,
    operation: '×' as const,
    format: 'classic' as const,
  };

  // Manual override is respected 100%
  assert.equal(
    shouldUseKeypadForProblem(sampleProblem, {answerMode: 'crystals', isManualAnswerMode: true}, 25, 30, true),
    false
  );
  assert.equal(
    shouldUseKeypadForProblem(sampleProblem, {answerMode: 'keypad', isManualAnswerMode: true}, 1, 0, false),
    true
  );

  // Story Nights 1-3 never use keypad
  for (let i = 0; i < 40; i++) {
    assert.equal(
      shouldUseKeypadForProblem(
        {...sampleProblem, id: `n1_${i}`, prompt: `3 × ${2 + (i % 8)} = ?`},
        {answerMode: 'crystals', isManualAnswerMode: false},
        2,
        1,
        true
      ),
      false
    );
  }

  // Story Night 15+ boss uses keypad >= 50% of the time on priority ops
  let keypadHits = 0;
  for (let i = 0; i < 100; i++) {
    if (
      shouldUseKeypadForProblem(
        {...sampleProblem, id: `n20_${i}`, prompt: `${2 + (i % 8)} × ${2 + ((i * 3) % 8)} = ?`},
        {answerMode: 'crystals', isManualAnswerMode: false},
        20,
        20,
        true
      )
    ) {
      keypadHits++;
    }
  }
  assert.ok(keypadHits >= 45 && keypadHits <= 80, `Expected ~62% keypad hits on boss at Night 20, got ${keypadHits}`);
});


