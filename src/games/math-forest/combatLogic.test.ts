import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_DASH_TIMELIMIT_MS,
  BOSS_RAGE_SHIELD_HP,
  BOSS_ZONE_START,
  MAX_SHIELDS,
  PET_SHORT_BADGE,
  WEAPON_SHORT_BADGE,
  advanceBossDefenseZone,
  applyCarryoverToNextMonster,
  applyShieldGain,
  calculatePlayerAttack,
  computeOverkillCarryover,
  getCritWindowMs,
  getEnemyEnterAnimKind,
  getEnemyExitAnimKind,
  getInitialArmorPips,
  getInitialShadowVeil,
  getMonsterStatusMeta,
  getPetShortLabel,
  getWeaponShortLabel,
  resolveBossDashOutcome,
  resolveBossRageShieldHit,
} from './combatLogic';
import {WARDROBE_CATALOG} from '../../data/wardrobeCatalog';
import {BOSS_MONSTERS, REGULAR_MONSTERS} from './content/biomesAndMonsters';
import {generateProblem} from './mathEngine';
import type {ExpeditionConfig} from '../../types/game';

const FORBIDDEN_ADJECTIVE_LABELS = new Set([
  'Маленький',
  'Добрый',
  'Сахарный',
  'Шоколадный',
  'Сиреневый',
  'Волшебная',
  'Мятный',
  'Голубая',
  'Кубический',
  'Бамбуковая',
  'Серебряный',
  'Красная',
  'Белый',
  'Полярная',
  'Розовый',
  'Звёздный',
  'Космический',
  'Лавандовый',
  'Малыш',
  'Голубой',
  'Рубиновый',
  'Кристальный',
  'Птенец',
]);

test('getPetShortLabel returns concrete animal nouns for all 35 pets (never bare adjectives)', () => {
  const pets = WARDROBE_CATALOG.filter((i) => i.category === 'pet');
  assert.equal(pets.length, 35);
  assert.equal(getPetShortLabel('Маленький Оленёнок', 'pet_fawn'), 'Оленёнок');
  assert.equal(getPetShortLabel('Лисичка-огонёк'), 'Лисичка');
  assert.equal(getPetShortLabel('Дзен-Капибара'), 'Капибара');
  for (const pet of pets) {
    const short = getPetShortLabel(pet.name, pet.id);
    assert.ok(short.length >= 2, `Too short label for ${pet.id}: "${short}"`);
    assert.ok(
      !FORBIDDEN_ADJECTIVE_LABELS.has(short),
      `Pet ${pet.id} ("${pet.name}") returned adjective "${short}"`
    );
  }
});

test('getWeaponShortLabel returns crisp short weapon nouns for all 21 weapons', () => {
  const weapons = WARDROBE_CATALOG.filter((i) => i.category === 'weapon');
  assert.equal(weapons.length, 21);
  for (const w of weapons) {
    const short = getWeaponShortLabel(w.name, w.id);
    assert.ok(short.length >= 3, `Too short weapon label for ${w.id}: "${short}"`);
  }
  assert.equal(Object.keys(PET_SHORT_BADGE).length, 8);
  assert.equal(Object.keys(WEAPON_SHORT_BADGE).length, 5);
});

test('calculatePlayerAttack computes round numbers, armor pierce, frost bonus, and carryover', () => {
  // Normal hit: 30
  const norm = calculatePlayerAttack({
    isCrit: false,
    isSuper: false,
    isBoss: false,
    weaponEffect: 'wand',
    petEffect: 'shield',
    streak: 1,
    statusGroup: 'prize',
    enemyArmorPips: 0,
    enemyCurrentHp: 30,
  });
  assert.equal(norm.damage, 30);
  assert.equal(norm.carryoverDamage, 0);

  // Bard guitar: 30 + 12 = 42
  const bardHit = calculatePlayerAttack({
    isCrit: false,
    isSuper: false,
    isBoss: false,
    weaponEffect: 'bard',
    petEffect: 'shield',
    streak: 4,
    statusGroup: 'prize',
    enemyArmorPips: 0,
    enemyCurrentHp: 50,
  });
  assert.equal(bardHit.damage, 42);

  // Crit + diamond sword + crit pet: 45 + 10 + 10 = 65; vs 30 HP => 35 overkill => 17 carryover
  const critSword = calculatePlayerAttack({
    isCrit: true,
    isSuper: false,
    isBoss: false,
    weaponEffect: 'diamond_sword',
    petEffect: 'crit',
    streak: 2,
    statusGroup: 'swift',
    enemyArmorPips: 0,
    enemyCurrentHp: 30,
  });
  assert.equal(critSword.damage, 65);
  assert.equal(critSword.overkillRaw, 35);
  assert.equal(critSword.carryoverDamage, 17);

  // Armored monster: normal hit halved (30 -> 15) & breaks armor; pickaxe pierces & gets +20
  const vsArmorNormal = calculatePlayerAttack({
    isCrit: false,
    isSuper: false,
    isBoss: false,
    weaponEffect: 'wand',
    petEffect: 'shield',
    streak: 1,
    statusGroup: 'armored',
    enemyArmorPips: 1,
    enemyCurrentHp: 55,
  });
  assert.equal(vsArmorNormal.damage, 15);
  assert.equal(vsArmorNormal.armorBroken, true);
  assert.equal(vsArmorNormal.armorPierced, false);

  const vsArmorPickaxe = calculatePlayerAttack({
    isCrit: false,
    isSuper: false,
    isBoss: false,
    weaponEffect: 'pickaxe',
    petEffect: 'shield',
    streak: 1,
    statusGroup: 'armored',
    enemyArmorPips: 1,
    enemyCurrentHp: 55,
  });
  assert.equal(vsArmorPickaxe.damage, 50);
  assert.equal(vsArmorPickaxe.armorBroken, true);
  assert.equal(vsArmorPickaxe.armorPierced, true);

  // Super-Strike: 60 regular, 75 boss, +25% vs frost
  const superBossFrost = calculatePlayerAttack({
    isCrit: false,
    isSuper: true,
    isBoss: true,
    weaponEffect: 'wand',
    petEffect: 'dragon',
    streak: 4,
    statusGroup: 'frost',
    enemyArmorPips: 1,
    enemyCurrentHp: 180,
  });
  assert.equal(superBossFrost.damage, 106); // Math.round((75 + 10) * 1.25)
  assert.equal(superBossFrost.frostBonusApplied, true);
  assert.equal(superBossFrost.armorPierced, true);
});

test('computeOverkillCarryover caps at 30 and applyCarryoverToNextMonster keeps at least 5 HP', () => {
  assert.equal(computeOverkillCarryover(0), 0);
  assert.equal(computeOverkillCarryover(21), 10);
  assert.equal(computeOverkillCarryover(90), 30);
  assert.equal(applyCarryoverToNextMonster(30, 15), 15);
  assert.equal(applyCarryoverToNextMonster(30, 30), 5);
});

test('status helpers, crit window, boss zones, and entrance/exit animations behave consistently', () => {
  assert.equal(getCritWindowMs('wand', 'prize'), 4200);
  assert.equal(getCritWindowMs('diamond_sword', 'prize'), 5200);
  assert.equal(getCritWindowMs('wand', 'swift'), 3300);

  assert.equal(getInitialArmorPips('armored'), 1);
  assert.equal(getInitialArmorPips('frost'), 0);
  assert.equal(getInitialShadowVeil('shadow'), true);
  assert.equal(getInitialShadowVeil('prize'), false);

  assert.equal(getMonsterStatusMeta('armored').id, 'armored');
  assert.equal(getMonsterStatusMeta('crystal').id, 'prize');
  assert.equal(getMonsterStatusMeta('shadow_veil').id, 'shadow');

  assert.equal(BOSS_ZONE_START, 2);
  assert.equal(advanceBossDefenseZone(2, 'hit'), 3);
  assert.equal(advanceBossDefenseZone(3, 'hit'), 4);
  assert.equal(advanceBossDefenseZone(4, 'hit'), 4);
  assert.equal(advanceBossDefenseZone(2, 'miss'), 1);
  assert.equal(advanceBossDefenseZone(1, 'miss'), 0);
  assert.equal(advanceBossDefenseZone(0, 'miss'), 0);
  assert.equal(advanceBossDefenseZone(0, 'super'), 2);
  assert.equal(advanceBossDefenseZone(2, 'super'), 4);
  assert.equal(advanceBossDefenseZone(3, 'super'), 4);

  assert.equal(getEnemyExitAnimKind('slime'), 'slime');
  assert.equal(getEnemyExitAnimKind('golem'), 'shatter');
  assert.equal(getEnemyExitAnimKind('ghost'), 'spirit');
  assert.equal(getEnemyExitAnimKind('wolf'), 'hop');

  assert.equal(getEnemyEnterAnimKind('slime'), 'drop');
  assert.equal(getEnemyEnterAnimKind('ghost'), 'portal');
  assert.equal(getEnemyEnterAnimKind('owl'), 'fly');
  assert.equal(getEnemyEnterAnimKind('wolf'), 'bush');
});

test('rebalanced monster roster has ~55% 30-HP regulars and 150-220 HP bosses', () => {
  assert.equal(REGULAR_MONSTERS.length, 130);
  assert.equal(BOSS_MONSTERS.length, 40);

  const count30 = REGULAR_MONSTERS.filter((m) => m.baseHp === 30).length;
  const countHeavy = REGULAR_MONSTERS.filter((m) => m.baseHp === 55 || m.baseHp === 60).length;
  assert.equal(count30 + countHeavy, REGULAR_MONSTERS.length);
  const ratio30 = count30 / REGULAR_MONSTERS.length;
  assert.ok(ratio30 >= 0.5 && ratio30 <= 0.62, `Expected ~55% 30-HP monsters, got ${ratio30}`);

  for (const boss of BOSS_MONSTERS) {
    assert.ok(
      boss.baseHp >= 150 && boss.baseHp <= 220,
      `Boss ${boss.id} HP ${boss.baseHp} out of 150..220 band`
    );
  }
});

test('generateProblem favors attention formats when preferAttentionChance is 1 (Trickster trait)', () => {
  const cfg: ExpeditionConfig = {
    title: 'Mix',
    operations: ['+', '-', '×'],
    tables: [2, 3, 4, 5],
    addSubRange: 100,
    formats: ['classic', 'missing', 'find-operator', 'true-false'],
    answerMode: 'crystals',
    tempo: 'cozy',
    waveCount: 8,
  };
  let attentionCount = 0;
  for (let i = 0; i < 30; i++) {
    const p = generateProblem(cfg, {}, [], () => ((i * 19) % 100) / 100, {
      unlockedOps: ['+', '-', '×'],
      unlockedFormats: ['classic', 'missing', 'find-operator', 'true-false'],
      isCustom: true,
      maxTable: 9,
      preferAttentionChance: 1,
    });
    if (p.format === 'find-operator' || p.format === 'true-false' || p.format === 'missing') {
      attentionCount++;
    }
  }
  assert.equal(attentionCount, 30);
});

test('applyShieldGain caps player shields at MAX_SHIELDS (3) and converts excess to bonus diamonds', () => {
  assert.equal(MAX_SHIELDS, 3);
  assert.deepEqual(applyShieldGain(0, 1), {nextShields: 1, bonusDiamonds: 0});
  assert.deepEqual(applyShieldGain(2, 1), {nextShields: 3, bonusDiamonds: 0});
  assert.deepEqual(applyShieldGain(3, 1), {nextShields: 3, bonusDiamonds: 1});
  assert.deepEqual(applyShieldGain(2, 3), {nextShields: 3, bonusDiamonds: 2});
});

test('resolveBossRageShieldHit absorbs damage cleanly, breaks at 0, and overflows remaining damage to boss HP', () => {
  assert.equal(BOSS_RAGE_SHIELD_HP, 50);

  const partial = resolveBossRageShieldHit(50, 140, 30);
  assert.deepEqual(partial, {
    nextRageShieldHp: 20,
    nextBossHp: 140,
    shieldAbsorbed: 30,
    shieldBroken: false,
    overflowDamage: 0,
  });

  const broken = resolveBossRageShieldHit(20, 140, 45);
  assert.deepEqual(broken, {
    nextRageShieldHp: 0,
    nextBossHp: 115,
    shieldAbsorbed: 20,
    shieldBroken: true,
    overflowDamage: 25,
  });

  const noShield = resolveBossRageShieldHit(0, 80, 35);
  assert.deepEqual(noShield, {
    nextRageShieldHp: 0,
    nextBossHp: 45,
    shieldAbsorbed: 0,
    shieldBroken: false,
    overflowDamage: 35,
  });
});

test('resolveBossDashOutcome interrupts on fast correct answer and strikes on slow or wrong answer', () => {
  assert.equal(BOSS_DASH_TIMELIMIT_MS, 10000);
  assert.equal(
    resolveBossDashOutcome({dashArmed: false, isCorrect: true, elapsedMs: 12000}),
    'none'
  );
  assert.equal(
    resolveBossDashOutcome({dashArmed: true, isCorrect: true, elapsedMs: 4500}),
    'interrupted'
  );
  assert.equal(
    resolveBossDashOutcome({dashArmed: true, isCorrect: true, elapsedMs: 10000}),
    'interrupted'
  );
  assert.equal(
    resolveBossDashOutcome({dashArmed: true, isCorrect: true, elapsedMs: 10001}),
    'struck'
  );
  assert.equal(
    resolveBossDashOutcome({dashArmed: true, isCorrect: false, elapsedMs: 1800}),
    'struck'
  );
});

