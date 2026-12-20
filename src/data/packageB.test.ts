import test from 'node:test';
import assert from 'node:assert/strict';
import {COLORING_PAGES} from './coloringPages';
import {
  GRADIENT_ART_COLORS,
  SOLID_ART_COLORS,
  countFilledRegions,
  isArtColorUnlocked,
  isArtworkComplete,
} from './coloringPalette';
import {
  GEM_MASTER_BONUS_DIAMONDS,
  GEM_SET_BONUS_DIAMONDS,
  GEM_SET_BONUS_WOOD,
  URAL_GEMS,
  applyGemFound,
  rollGemDrop,
} from './uralGems';
import {
  createInitialPlayerState,
  normalizeArtStudioState,
  normalizeUralGemsState,
} from '../state/storage';

test('coloring pages catalog has 10 detailed unique SVG pages with 12-20 regions each', () => {
  assert.equal(COLORING_PAGES.length, 10);
  const ids = new Set<string>();
  for (const page of COLORING_PAGES) {
    assert.ok(!ids.has(page.id), `duplicate page id ${page.id}`);
    ids.add(page.id);
    assert.ok(
      page.regions.length >= 12 && page.regions.length <= 20,
      `${page.id} has ${page.regions.length} regions (expected 12..20)`
    );
    const rIds = new Set(page.regions.map((r) => r.id));
    assert.equal(rIds.size, page.regions.length, `${page.id} has duplicate region ids`);
  }
});

test('coloring page unlocks respond to nights, guitar count, word tower floor, and bosses', () => {
  const base = createInitialPlayerState();
  const find = (id: string) => COLORING_PAGES.find((p) => p.id === id)!;

  assert.equal(find('fawn_campfire').isUnlocked(base), true);
  assert.equal(find('owl_book').isUnlocked(base), true);
  assert.equal(find('crystal_dragon').isUnlocked(base), false);
  assert.equal(find('magic_guitar').isUnlocked(base), false);
  assert.equal(find('aqua_slide').isUnlocked(base), false);

  assert.equal(
    find('magic_guitar').isUnlocked({...base, realLifeQuests: {guitarCount: 1}}),
    true
  );
  assert.equal(find('magic_guitar').isUnlocked({...base, nightsSurvived: 3}), true);
  assert.equal(find('crystal_dragon').isUnlocked({...base, nightsSurvived: 5}), true);
  assert.equal(find('crystal_castle').isUnlocked({...base, nightsSurvived: 10}), true);
  assert.equal(find('dawn_deer').isUnlocked({...base, nightsSurvived: 20}), true);
  assert.equal(find('guardian_portrait').isUnlocked({...base, nightsSurvived: 30}), true);
  assert.equal(find('aqua_slide').isUnlocked({...base, bossesDefeatedCount: 5}), true);
  assert.equal(
    find('word_tower_sunset').isUnlocked({
      ...base,
      wordTower: {...base.wordTower!, highestFloor: 3},
    }),
    true
  );
  assert.equal(
    find('cozy_cat').isUnlocked({
      ...base,
      wordTower: {...base.wordTower!, highestFloor: 6},
    }),
    true
  );
});

test('coloring palette has 16 solid colors and 4 gradients unlockable via artSparks or campfire', () => {
  assert.equal(SOLID_ART_COLORS.length, 16);
  assert.equal(GRADIENT_ART_COLORS.length, 4);

  const lockedState = {campfireLevel: 1, artStudio: {artworks: {}, framedPageId: null, artSparks: 0}};
  for (const col of SOLID_ART_COLORS) {
    assert.equal(isArtColorUnlocked(col, lockedState), true);
  }
  for (const grad of GRADIENT_ART_COLORS) {
    assert.equal(isArtColorUnlocked(grad, lockedState), false);
  }

  assert.equal(
    isArtColorUnlocked(GRADIENT_ART_COLORS[0], {
      campfireLevel: 2,
      artStudio: {artworks: {}, framedPageId: null, artSparks: 0},
    }),
    true
  );
  assert.equal(
    isArtColorUnlocked(GRADIENT_ART_COLORS[3], {
      campfireLevel: 1,
      realLifeQuests: {artSparks: 4},
    }),
    true
  );
});

test('completion helpers count regions accurately without raster storage', () => {
  const page = COLORING_PAGES[0];
  const allIds = page.regions.map((r) => r.id);
  const partialColors: Record<string, string> = {};
  partialColors[allIds[0]] = 'c_amber';
  assert.equal(countFilledRegions(allIds, {pageId: page.id, regionColors: partialColors, stickers: []}), 1);
  assert.equal(isArtworkComplete(allIds, {pageId: page.id, regionColors: partialColors, stickers: []}), false);

  const fullColors: Record<string, string> = {};
  for (const id of allIds) fullColors[id] = 'c_emerald';
  assert.equal(isArtworkComplete(allIds, {pageId: page.id, regionColors: fullColors, stickers: []}), true);
});

test('ural gems catalog has 12 distinct minerals with facts and proper duplicate/milestone rewards', () => {
  assert.equal(URAL_GEMS.length, 12);
  const ids = new Set(URAL_GEMS.map((g) => g.id));
  assert.equal(ids.size, 12);
  for (const gem of URAL_GEMS) {
    assert.ok(gem.facts.length >= 1 && gem.facts.length <= 2);
    assert.ok(gem.duplicateDiamonds >= 8 && gem.duplicateDiamonds <= 15);
  }

  let state = normalizeUralGemsState(undefined);
  for (let i = 0; i < 12; i++) {
    const res = applyGemFound(state, URAL_GEMS[i]);
    assert.equal(res.isNew, true);
    assert.equal(res.duplicateBonusDiamonds, 0);
    if (i === 2 || i === 5 || i === 8) {
      assert.deepEqual(res.unlockedMilestones, [i + 1]);
      assert.equal(res.milestoneDiamonds, GEM_SET_BONUS_DIAMONDS);
      assert.equal(res.milestoneWood, GEM_SET_BONUS_WOOD);
      assert.equal(res.unlockedMasterTitle, false);
    }
    if (i === 11) {
      assert.deepEqual(res.unlockedMilestones, [12]);
      assert.equal(res.milestoneDiamonds, GEM_SET_BONUS_DIAMONDS + GEM_MASTER_BONUS_DIAMONDS);
      assert.equal(res.milestoneWood, GEM_SET_BONUS_WOOD);
      assert.equal(res.unlockedMasterTitle, true);
    }
    state = res.nextGemsState;
  }

  // Duplicate roll gives bonus diamonds without double-granting milestones
  const dup = applyGemFound(state, URAL_GEMS[11]);
  assert.equal(dup.isNew, false);
  assert.equal(dup.duplicateBonusDiamonds, 15);
  assert.equal(dup.milestoneDiamonds, 0);
  assert.equal(dup.unlockedMilestones.length, 0);

  // Guaranteed drop never returns null
  const dropped = rollGemDrop(state, {guaranteed: true, rng: () => 0.42});
  assert.ok(dropped !== null);
});

test('normalizers sanitize invalid/missing fields safely without crashing', () => {
  const art = normalizeArtStudioState({
    artworks: {
      fawn_campfire: {
        pageId: 'fawn_campfire',
        regionColors: {sky: 'c_indigo'},
        stickers: [{id: 's1', kind: 'star', x: 150, y: -10, scale: 5}],
      },
    },
    framedPageId: 'fawn_campfire',
  });
  assert.equal(art.framedPageId, 'fawn_campfire');
  assert.equal(art.artworks.fawn_campfire.stickers[0].x, 96);
  assert.equal(art.artworks.fawn_campfire.stickers[0].y, 4);
  assert.equal(art.artworks.fawn_campfire.stickers[0].scale, 1.8);
});
