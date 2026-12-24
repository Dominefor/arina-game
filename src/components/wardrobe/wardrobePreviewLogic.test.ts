import test from 'node:test';
import assert from 'node:assert/strict';
import {CLASSIC_ARINA_LOOK, WARDROBE_CATALOG} from '../../data/wardrobeCatalog';
import type {AvatarConfig} from '../../types/game';
import {
  applyPreviewItem,
  getPreviewUnownedSummary,
  resetUnownedFromPreview,
} from './wardrobePreviewLogic';

const BASE_LOOK: AvatarConfig = {
  skinTone: CLASSIC_ARINA_LOOK.skinTone ?? 'skin_warm_fair',
  hairStyle: CLASSIC_ARINA_LOOK.hairStyle ?? 'hair_bun',
  hairColor: CLASSIC_ARINA_LOOK.hairColor ?? 'hc_blonde',
  faceExpr: CLASSIC_ARINA_LOOK.faceExpr ?? 'face_happy',
  outfit: CLASSIC_ARINA_LOOK.outfit ?? 'outfit_sport_white_grey',
  headAccessory: CLASSIC_ARINA_LOOK.headAccessory ?? 'head_none',
  backItem: CLASSIC_ARINA_LOOK.backItem ?? 'back_none',
  weapon: CLASSIC_ARINA_LOOK.weapon ?? 'weapon_wand_pink',
  pet: CLASSIC_ARINA_LOOK.pet ?? 'pet_fawn',
};

test('getPreviewUnownedSummary returns empty when all preview items are owned', () => {
  const owned = Object.values(BASE_LOOK);
  const summary = getPreviewUnownedSummary(BASE_LOOK, owned);
  assert.equal(summary.allUnowned.length, 0);
  assert.equal(summary.purchasable.length, 0);
  assert.equal(summary.locked.length, 0);
  assert.equal(summary.totalPrice, 0);
});

test('getPreviewUnownedSummary sums purchasable unowned items and separates quest-locked items', () => {
  const paidItem = WARDROBE_CATALOG.find((it) => !it.unlockHint && it.price > 0 && it.category === 'outfit');
  const paidPet = WARDROBE_CATALOG.find((it) => !it.unlockHint && it.price > 0 && it.category === 'pet');
  const lockedItem = WARDROBE_CATALOG.find((it) => Boolean(it.unlockHint) && it.category === 'weapon');
  assert.ok(paidItem && paidPet && lockedItem);

  let look = applyPreviewItem(BASE_LOOK, paidItem);
  look = applyPreviewItem(look, paidPet);
  look = applyPreviewItem(look, lockedItem);

  const owned = Object.values(BASE_LOOK);
  const summary = getPreviewUnownedSummary(look, owned);
  assert.equal(summary.allUnowned.length, 3);
  assert.equal(summary.purchasable.length, 2);
  assert.equal(summary.locked.length, 1);
  assert.equal(summary.totalPrice, paidItem.price + paidPet.price);
});

test('resetUnownedFromPreview reverts only unowned slots back to equippedAvatar', () => {
  const paidOutfit = WARDROBE_CATALOG.find((it) => !it.unlockHint && it.price > 0 && it.category === 'outfit');
  const ownedPet = WARDROBE_CATALOG.find((it) => !it.unlockHint && it.category === 'pet' && it.id !== BASE_LOOK.pet);
  assert.ok(paidOutfit && ownedPet);

  const owned = [...Object.values(BASE_LOOK), ownedPet.id];
  const equipped: AvatarConfig = {...BASE_LOOK, pet: ownedPet.id};
  const preview: AvatarConfig = {...equipped, outfit: paidOutfit.id};
  const reset = resetUnownedFromPreview(preview, equipped, owned);

  assert.equal(reset.outfit, BASE_LOOK.outfit);
  assert.equal(reset.pet, ownedPet.id);
});
