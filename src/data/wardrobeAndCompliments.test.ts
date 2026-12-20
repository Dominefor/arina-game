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
  getDefaultOwnedIds,
  rollLuckyChest,
} from './wardrobeCatalog';
import {computeCampfireStateFromWood} from './campfireProgress';
import {
  createInitialPlayerState,
  hasExistingProgress,
  syncDailyLogin,
} from '../state/storage';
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

test('wardrobe catalog rebalanced prices fall within target ranges and 36k-42k total', () => {
  const paidItems = WARDROBE_CATALOG.filter((i) => i.price > 0);
  const total = paidItems.reduce((sum, i) => sum + i.price, 0);
  assert.ok(total >= 36000 && total <= 42000, `Expected total in [36000, 42000], got ${total}`);

  const accCats: ItemCategory[] = ['skinTone', 'faceExpr', 'hairStyle', 'hairColor', 'headAccessory'];
  for (const cat of accCats) {
    for (const item of getCatalogItemsForCategory(cat)) {
      if (item.price === 0) continue;
      assert.ok(item.price >= 50 && item.price <= 260, `${item.id} price ${item.price} outside 50..260`);
    }
  }
  for (const cat of ['outfit', 'backItem'] as ItemCategory[]) {
    const paid = getCatalogItemsForCategory(cat).filter((i) => i.price > 0);
    assert.ok(paid[0].price >= 120, `${cat} min ${paid[0].price} < 120`);
    assert.ok(paid.at(-1)!.price <= 1100, `${cat} max ${paid.at(-1)!.price} > 1100`);
  }
  const paidWeapons = getCatalogItemsForCategory('weapon').filter((i) => i.price > 0);
  assert.ok(paidWeapons[0].price >= 150 && paidWeapons.at(-1)!.price <= 1400);
  const paidPets = getCatalogItemsForCategory('pet').filter((i) => i.price > 0);
  assert.ok(paidPets[0].price >= 200 && paidPets.at(-1)!.price <= 2200);
});

test('campfire wood progression unlocks animals, perks, and preserves legacy save fields', async () => {
  const {getCampfirePerks} = await import('./campfireProgress');
  assert.equal(computeCampfireStateFromWood(0).level, 1);
  assert.equal(computeCampfireStateFromWood(7).level, 1);
  assert.equal(computeCampfireStateFromWood(8).level, 2);
  const lv3 = computeCampfireStateFromWood(24);
  assert.equal(lv3.level, 3);
  assert.ok(lv3.unlockedAnimalIds.includes('owl'));
  assert.ok(lv3.unlockedAnimalIds.includes('fox'));
  assert.equal(computeCampfireStateFromWood(55).level, 4);
  assert.equal(computeCampfireStateFromWood(105).level, 5);
  assert.equal(computeCampfireStateFromWood(180).level, 6);

  assert.deepEqual(getCampfirePerks(1), {diamondMult: 1.0, woodMult: 1.0, bossShield: 0});
  assert.deepEqual(getCampfirePerks(3), {diamondMult: 1.1, woodMult: 1.0, bossShield: 0});
  assert.deepEqual(getCampfirePerks(4), {diamondMult: 1.1, woodMult: 1.0, bossShield: 1});
  assert.deepEqual(getCampfirePerks(5), {diamondMult: 1.15, woodMult: 1.15, bossShield: 1});

  const legacyState = createInitialPlayerState();
  delete legacyState.campfireLevel;
  delete legacyState.campfireWoodSpent;
  delete legacyState.encounteredMonsters;
  delete legacyState.announcedUnlocks;
  delete legacyState.unlockAllModes;
  delete legacyState.recentBossIds;
  delete legacyState.unlockedChronicles;
  delete legacyState.quests.freeChestLastDate;
  delete legacyState.quests.bossWinsTowardKey;
  delete legacyState.quests.luckyKeys;

  const hydrated = syncDailyLogin(legacyState);
  assert.equal(hydrated.campfireLevel, 1);
  assert.equal(hydrated.campfireWoodSpent, 0);
  assert.deepEqual(hydrated.encounteredMonsters, []);
  assert.deepEqual(hydrated.recentBossIds, []);
  assert.deepEqual(hydrated.unlockedChronicles, []);
  assert.equal(hydrated.unlockAllModes, false);
  assert.equal(hydrated.quests.bossWinsTowardKey, 0);
  assert.equal(hydrated.quests.luckyKeys, 0);
});

test('rollLuckyChest uses 150 cost, 1/day limit, 60/27/10/3 weights, and 75 diamond fallback', async () => {
  const {CHEST_COST, DAILY_CHEST_LIMIT, RARITY_CHEST_WEIGHTS} = await import('./wardrobeCatalog');
  assert.equal(CHEST_COST, 150);
  assert.equal(DAILY_CHEST_LIMIT, 1);
  assert.deepEqual(RARITY_CHEST_WEIGHTS, {common: 60, rare: 27, epic: 10, legendary: 3});

  const defaultOwned = getDefaultOwnedIds();
  const counts: Record<string, number> = {common: 0, rare: 0, epic: 0, legendary: 0};

  // Deterministic pseudo-random sweep across [0, 1)
  for (let i = 0; i < 400; i++) {
    const r = ((i * 73) % 400) / 400;
    const roll = rollLuckyChest(defaultOwned, () => r, {nightsSurvived: 1, mode: 'free'});
    assert.equal(roll.type, 'item');
    assert.ok(roll.item);
    assert.notEqual(roll.item.rarity, 'legendary', `Legendary item dropped on night 1: ${roll.item.id}`);
    assert.ok(roll.item.price < 1000, `Top-tier item (>=1000) dropped on night 1: ${roll.item.id}`);
    counts[roll.item.rarity] += 1;
  }

  assert.ok(counts.common > counts.rare, `Expected common (${counts.common}) > rare (${counts.rare})`);
  assert.ok(counts.rare > counts.epic, `Expected rare (${counts.rare}) > epic (${counts.epic})`);
  assert.equal(counts.legendary, 0);

  // Night 15+ allows legendary at 3% probability (top 3% of roll)
  const lateRoll = rollLuckyChest(defaultOwned, () => 0.99, {nightsSurvived: 20, mode: 'diamonds'});
  assert.equal(lateRoll.type, 'item');
  assert.equal(lateRoll.item?.rarity, 'legendary');

  // If all eligible items are owned, return 75 bonus diamonds
  const allNonLegendaryOwned = WARDROBE_CATALOG.filter(
    (item) => item.rarity !== 'legendary' && item.price < 1000
  ).map((item) => item.id);
  const fallbackEarly = rollLuckyChest(allNonLegendaryOwned, () => 0.5, {nightsSurvived: 5});
  assert.equal(fallbackEarly.type, 'diamonds');
  assert.equal(fallbackEarly.bonusDiamonds, 75);
});

test('onboarding defaults preserve legacy saves and detect returning players accurately', () => {
  const fresh = createInitialPlayerState();
  assert.equal(fresh.introSeen, false);
  assert.equal(fresh.hubTourDone, false);
  assert.equal(fresh.welcomeGiftClaimed, false);
  assert.equal(hasExistingProgress(fresh), false);

  const returningNight = {...fresh, nightsSurvived: 3};
  assert.equal(hasExistingProgress(returningNight), true);

  const returningSolved = {...fresh, stats: {...fresh.stats, totalProblemsSolved: 5}};
  assert.equal(hasExistingProgress(returningSolved), true);

  const returningItem = {...fresh, ownedItems: [...fresh.ownedItems, 'outfit_sport']};
  assert.equal(hasExistingProgress(returningItem), true);
});
