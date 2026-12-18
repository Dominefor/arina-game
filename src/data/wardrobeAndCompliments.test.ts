import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMPFIRE_COMPLIMENTS,
  pickNextCompliment,
  resetComplimentDeckForTest,
} from './compliments';
import {
  WARDROBE_CATALOG,
  getCatalogItemsForCategory,
} from './wardrobeCatalog';
import {computeCampfireStateFromWood} from './campfireProgress';
import {createInitialPlayerState, syncDailyLogin} from '../state/storage';
import type {ItemCategory} from '../types/game';

test('campfire compliments contain at least 100 unique encouraging phrases', () => {
  assert.ok(CAMPFIRE_COMPLIMENTS.length >= 100);
  const unique = new Set(CAMPFIRE_COMPLIMENTS);
  assert.equal(unique.size, CAMPFIRE_COMPLIMENTS.length);
});

test('pickNextCompliment cycles through all compliments without immediate repeats', () => {
  resetComplimentDeckForTest();
  const seen = new Set<string>();
  for (let i = 0; i < CAMPFIRE_COMPLIMENTS.length; i++) {
    seen.add(pickNextCompliment());
  }
  assert.equal(seen.size, CAMPFIRE_COMPLIMENTS.length);

  // Next draw from fresh bag should not match the previous draw
  const lastOfFirstBag = Array.from(seen).at(-1);
  // Reset and draw deterministic check across boundary
  resetComplimentDeckForTest();
  let prev = '';
  for (let i = 0; i < CAMPFIRE_COMPLIMENTS.length * 2; i++) {
    const next = pickNextCompliment();
    assert.notEqual(next, prev);
    prev = next;
  }
  assert.ok(typeof lastOfFirstBag === 'string');
});

test('wardrobe catalog contains 20 items in every wearable category, 35 pets, weapon perks, and ascending price sort', () => {
  const wearableCategories: ItemCategory[] = [
    'skinTone',
    'faceExpr',
    'hairStyle',
    'hairColor',
    'outfit',
    'backItem',
    'headAccessory',
    'weapon',
  ];

  for (const cat of wearableCategories) {
    const items = getCatalogItemsForCategory(cat);
    assert.ok(items.length >= 20, `Expected >= 20 items for ${cat}, got ${items.length}`);
    for (let i = 1; i < items.length; i++) {
      assert.ok(
        items[i].price >= items[i - 1].price,
        `Category ${cat} not sorted ascending at index ${i}`
      );
    }
  }

  const weapons = getCatalogItemsForCategory('weapon');
  for (const w of weapons) {
    assert.ok(w.weaponEffect, `Weapon ${w.id} missing weaponEffect`);
    assert.ok(w.weaponBonus, `Weapon ${w.id} missing weaponBonus`);
  }

  const petItems = getCatalogItemsForCategory('pet');
  assert.ok(petItems.length >= 35, `Expected >= 35 pets, got ${petItems.length}`);
  for (const pet of petItems) {
    assert.ok(pet.petEffect, `Pet ${pet.id} is missing petEffect`);
    assert.ok(pet.petBonus, `Pet ${pet.id} is missing petBonus`);
  }
  assert.ok(WARDROBE_CATALOG.length > 180);
});

test('campfire wood progression unlocks animals and storage preserves legacy save fields', () => {
  assert.equal(computeCampfireStateFromWood(0).level, 1);
  const lv3 = computeCampfireStateFromWood(6);
  assert.equal(lv3.level, 3);
  assert.ok(lv3.unlockedAnimalIds.includes('owl'));
  assert.ok(lv3.unlockedAnimalIds.includes('fox'));

  const legacyState = createInitialPlayerState();
  delete legacyState.campfireLevel;
  delete legacyState.campfireWoodSpent;
  delete legacyState.encounteredMonsters;
  delete legacyState.quests.freeChestLastDate;
  delete legacyState.quests.bossWinsTowardKey;
  delete legacyState.quests.luckyKeys;

  const hydrated = syncDailyLogin(legacyState);
  assert.equal(hydrated.campfireLevel, 1);
  assert.equal(hydrated.campfireWoodSpent, 0);
  assert.deepEqual(hydrated.encounteredMonsters, []);
  assert.equal(hydrated.quests.bossWinsTowardKey, 0);
  assert.equal(hydrated.quests.luckyKeys, 0);
});
