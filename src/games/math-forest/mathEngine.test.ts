import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildNumberDistractors,
  generateProblem,
  parseCustomPackLines,
  pickSmartTables,
  scheduleRevanche,
} from './mathEngine';
import {pickMonstersForRun} from './content/biomesAndMonsters';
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
  waveCount: 8,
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

test('pickMonstersForRun scales boss tier smoothly by nightsSurvived', () => {
  const early = pickMonstersForRun(8, 'sunny_warmup', 1);
  assert.equal(early.at(-1)?.name, 'Король Слизней');

  const highRun = pickMonstersForRun(12, 'custom', 55);
  const boss = highRun.at(-1);
  assert.ok(boss?.isBoss);
  assert.ok((boss?.baseHp ?? 0) >= 210);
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
