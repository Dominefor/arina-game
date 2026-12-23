import assert from 'node:assert/strict';
import test from 'node:test';
import {BOSS_MONSTERS} from './biomesAndMonsters';
import {
  BOSS_POWER_ASSIGNMENTS,
  BOSS_POWER_META,
  getBossPowerConfig,
  pickBossPowerForQuestion,
  shouldAwardFirstPowerBonus,
  swapChoiceIndices,
} from './bossPowers';

test('all 40 bosses have explicit valid bossPower assignments', () => {
  assert.equal(BOSS_MONSTERS.length, 40);
  const usedPowers = new Set<string>();
  for (const boss of BOSS_MONSTERS) {
    const power = BOSS_POWER_ASSIGNMENTS[boss.id];
    assert.ok(power, `Missing bossPower assignment for ${boss.id} (${boss.name})`);
    assert.ok(BOSS_POWER_META[power], `Unknown bossPower meta for ${power}`);
    usedPowers.add(power);
  }
  assert.deepEqual(
    ['storm', 'shuffle', 'tremble', 'quake', 'fog', 'hide_one', 'frost'].every((p) =>
      usedPowers.has(p)
    ),
    true,
    'All 7 boss abilities must be used across the 40-boss roster'
  );
});

test('Nights 1-24 keep all boss powers disabled and Night 1 is calm tutorial', () => {
  const b01 = BOSS_MONSTERS.find((b) => b.id === 'b01')!;
  const night1 = getBossPowerConfig(b01, {nightsSurvived: 1, bossPowersEnabled: true});
  assert.equal(night1.primary, 'none');
  assert.equal(night1.secondary, null);
  assert.equal(night1.isTutorialCalm, true);

  const night3 = getBossPowerConfig(b01, {nightsSurvived: 3, bossPowersEnabled: true});
  assert.equal(night3.primary, 'none');
  assert.equal(night3.secondary, null);
  assert.equal(night3.isTutorialCalm, false);

  const night24 = getBossPowerConfig(b01, {nightsSurvived: 24, bossPowersEnabled: true});
  assert.equal(night24.primary, 'none');
  assert.equal(night24.secondary, null);
});

test('parent toggle bossPowersEnabled=false cleanly disables all boss abilities', () => {
  const deer = BOSS_MONSTERS.find((b) => b.id === 'b03')!;
  const disabled = getBossPowerConfig(deer, {
    nightsSurvived: 50,
    milestoneNight: 99,
    bossPowersEnabled: false,
  });
  assert.equal(disabled.primary, 'none');
  assert.equal(disabled.secondary, null);
});

test('Nights 25-39 use only soft boss powers across all 40 bosses', () => {
  const softSet = new Set(['storm', 'quake', 'frost']);
  const deer = BOSS_MONSTERS.find((b) => b.id === 'b03')!;
  const cfg25 = getBossPowerConfig(deer, {nightsSurvived: 25, bossPowersEnabled: true});
  assert.equal(cfg25.primary, 'frost');
  assert.equal(cfg25.secondary, 'storm');
  assert.equal(pickBossPowerForQuestion(cfg25, 0), cfg25.primary);
  assert.equal(pickBossPowerForQuestion(cfg25, 1), cfg25.secondary);
  assert.equal(pickBossPowerForQuestion(cfg25, 2), cfg25.primary);

  for (const boss of BOSS_MONSTERS) {
    for (const night of [25, 39]) {
      const cfg = getBossPowerConfig(boss, {nightsSurvived: night, bossPowersEnabled: true});
      assert.ok(softSet.has(cfg.primary), `${boss.id} night ${night} primary=${cfg.primary} must be soft`);
      assert.ok(cfg.secondary && softSet.has(cfg.secondary), `${boss.id} night ${night} secondary=${cfg.secondary} must be soft`);
      assert.notEqual(cfg.secondary, cfg.primary);
    }
  }
});

test('Night 40+ and Night 99 milestones unlock full hard + secondary boss powers', () => {
  const deer = BOSS_MONSTERS.find((b) => b.id === 'b03')!;
  const cfg40 = getBossPowerConfig(deer, {nightsSurvived: 40, bossPowersEnabled: true});
  assert.equal(cfg40.primary, 'fog');
  assert.equal(cfg40.secondary, 'storm');

  const night99 = getBossPowerConfig(deer, {milestoneNight: 99, bossPowersEnabled: true});
  assert.equal(night99.primary, 'fog');
  assert.ok(night99.secondary && night99.secondary !== night99.primary);
});

test('first power encounter bonus and safe choice swap helper', () => {
  assert.equal(shouldAwardFirstPowerBonus([], 'fog'), true);
  assert.equal(shouldAwardFirstPowerBonus(['fog'], 'fog'), false);
  assert.equal(shouldAwardFirstPowerBonus([], 'none'), false);

  const swapped = swapChoiceIndices(['10', '20', '30', '40'], 1, 3);
  assert.deepEqual(swapped, ['10', '40', '30', '20']);
  assert.deepEqual(swapChoiceIndices(['10', '20'], 0, 9), ['10', '20']);
});
