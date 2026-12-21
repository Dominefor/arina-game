import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAVED_ANIMALS_INFO,
  computeUnlockedFriends,
  getCampfireSeatedFriends,
} from './savedFriends';
import {WARDROBE_CATALOG} from './wardrobeCatalog';
import {
  BOSS_MONSTERS,
  MONSTER_ANIM_CLASS,
  MONSTER_TRAITS,
  REGULAR_MONSTERS,
  pickBossForNight,
  pickMonstersForRun,
} from '../games/math-forest/content/biomesAndMonsters';

test('saved forest friends roster has 24 unique friends with valid pets and multi-screen stories', () => {
  assert.equal(SAVED_ANIMALS_INFO.length, 24);
  const ids = new Set<string>();
  const petIdsInCatalog = new Set(
    WARDROBE_CATALOG.filter((i) => i.category === 'pet').map((i) => i.id)
  );

  for (const friend of SAVED_ANIMALS_INFO) {
    assert.ok(!ids.has(friend.id), `Duplicate friend id: ${friend.id}`);
    ids.add(friend.id);
    assert.ok(
      petIdsInCatalog.has(friend.petId),
      `Unknown petId ${friend.petId} for friend ${friend.id}`
    );
    assert.ok(
      friend.storyPages.length >= 2,
      `Friend ${friend.id} should have at least 2 story screens`
    );
    assert.ok(friend.lifeLesson.trim().length > 10, `Missing lifeLesson for ${friend.id}`);
    assert.ok(friend.advice.trim().length > 10, `Missing advice for ${friend.id}`);
  }

  // Preserves original 7 IDs
  for (const legacyId of ['fawn', 'bunny', 'owl', 'fox', 'panda', 'unicorn', 'dragon']) {
    assert.ok(ids.has(legacyId), `Legacy friend id missing: ${legacyId}`);
  }
});

test('computeUnlockedFriends starts at 0, enforces strictly unique milestones, preserves legacy saves, and caps campfire seating at 5', () => {
  const brandNew = computeUnlockedFriends(1, 1, []);
  assert.equal(brandNew.length, 0);
  assert.equal(getCampfireSeatedFriends(brandNew).length, 0);

  // Legacy saves keep their rescued friends
  const legacyStart = computeUnlockedFriends(1, 1, ['fawn', 'bunny']);
  assert.ok(legacyStart.includes('fawn') && legacyStart.includes('bunny'));

  // Every friend has a strictly unique unlockLevel or unlockNight
  const levelTriggers = new Set<number>();
  const nightTriggers = new Set<number>();
  for (const f of SAVED_ANIMALS_INFO) {
    if (f.unlockLevel !== undefined) {
      assert.ok(!levelTriggers.has(f.unlockLevel), `Duplicate unlockLevel ${f.unlockLevel} on ${f.id}`);
      levelTriggers.add(f.unlockLevel);
    }
    if (f.unlockNight !== undefined) {
      assert.ok(!nightTriggers.has(f.unlockNight), `Duplicate unlockNight ${f.unlockNight} on ${f.id}`);
      nightTriggers.add(f.unlockNight);
    }
    assert.ok(
      f.unlockLevel !== undefined || f.unlockNight !== undefined,
      `Friend ${f.id} must have a milestone trigger`
    );
  }

  const night2 = computeUnlockedFriends(1, 2, []);
  assert.deepEqual(night2, ['fawn']);

  const night10 = computeUnlockedFriends(2, 10, ['fawn']);
  assert.ok(night10.includes('owl'));
  assert.ok(night10.includes('slime'));
  assert.ok(night10.includes('mint_cat'));
  assert.ok(!night10.includes('dawn_phoenix'));

  const night99 = computeUnlockedFriends(6, 99, []);
  assert.equal(night99.length, 24);

  const seated = getCampfireSeatedFriends(night99);
  assert.equal(seated.length, 5);
  const customSeated = getCampfireSeatedFriends(night99, ['fawn', 'owl', 'dragon']);
  assert.deepEqual(
    customSeated.map((s) => s.id),
    ['fawn', 'owl', 'dragon']
  );
});

test('monsters roster has 130 unique regular monsters and 40 unique bosses with valid traits and animations', () => {
  assert.equal(REGULAR_MONSTERS.length, 130);
  assert.equal(BOSS_MONSTERS.length, 40);

  const seenIds = new Set<string>();
  const seenNames = new Set<string>();

  for (const m of [...REGULAR_MONSTERS, ...BOSS_MONSTERS]) {
    assert.ok(!seenIds.has(m.id), `Duplicate monster id: ${m.id}`);
    seenIds.add(m.id);
    assert.ok(!seenNames.has(m.name), `Duplicate monster name: ${m.name}`);
    seenNames.add(m.name);
    assert.ok(m.trait in MONSTER_TRAITS, `Invalid trait ${m.trait} on ${m.id}`);
    assert.ok(m.animStyle in MONSTER_ANIM_CLASS, `Invalid animStyle ${m.animStyle} on ${m.id}`);
    assert.ok(m.baseHp > 0);
    assert.ok(m.taunt.trim().length > 0);
  }
});

test('pickMonstersForRun and pickBossForNight return valid enemies across night tiers', () => {
  for (const night of [1, 15, 35, 80]) {
    const run = pickMonstersForRun(5, undefined, night);
    assert.equal(run.length, 5);
    assert.equal(run[4].isBoss, true);
    for (let i = 0; i < 4; i++) {
      assert.equal(run[i].isBoss, false);
    }
    const boss = pickBossForNight(night);
    assert.equal(boss.isBoss, true);
  }
});
