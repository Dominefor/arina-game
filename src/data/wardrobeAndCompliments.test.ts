import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMPFIRE_COMPLIMENTS,
  pickNextCompliment,
  resetComplimentDeckForTest,
} from './compliments';
import {WARDROBE_CATALOG} from './wardrobeCatalog';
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

test('wardrobe catalog contains 20 items in every wearable category and 35 pets', () => {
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
    const count = WARDROBE_CATALOG.filter((i) => i.category === cat).length;
    assert.ok(count >= 20, `Expected >= 20 items for ${cat}, got ${count}`);
  }

  const petItems = WARDROBE_CATALOG.filter((i) => i.category === 'pet');
  assert.ok(petItems.length >= 35, `Expected >= 35 pets, got ${petItems.length}`);
  for (const pet of petItems) {
    assert.ok(pet.petEffect, `Pet ${pet.id} is missing petEffect`);
    assert.ok(pet.petBonus, `Pet ${pet.id} is missing petBonus`);
  }
});
