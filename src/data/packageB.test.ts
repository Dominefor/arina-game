import test from 'node:test';
import assert from 'node:assert/strict';
import {COLORING_PAGES} from './coloringPages';
import {
  ART_STICKERS,
  GRADIENT_ART_COLORS,
  SOLID_ART_COLORS,
  STICKER_CATEGORIES,
  countFilledRegions,
  isArtColorUnlocked,
  isArtworkComplete,
} from './coloringPalette';
import {
  GEM_EXCHANGE_DIAMONDS,
  GEM_MASTER_BONUS_DIAMONDS,
  GEM_SET_BONUS_DIAMONDS,
  GEM_SET_BONUS_WOOD,
  URAL_GEMS,
  applyGemFound,
  exchangeDuplicateGem,
  rollGemDrop,
} from './uralGems';
import {
  createInitialPlayerState,
  normalizeArtStudioState,
  normalizeUralGemsState,
} from '../state/storage';

test('coloring pages catalog has 20 detailed unique SVG pages with 14-22 closed regions each', () => {
  assert.equal(COLORING_PAGES.length, 20);
  const ids = new Set<string>();
  for (const page of COLORING_PAGES) {
    assert.ok(!ids.has(page.id), `duplicate page id ${page.id}`);
    ids.add(page.id);
    assert.ok(
      page.regions.length >= 14 && page.regions.length <= 22,
      `${page.id} has ${page.regions.length} regions (expected 14..22)`
    );
    const rIds = new Set(page.regions.map((r) => r.id));
    assert.equal(rIds.size, page.regions.length, `${page.id} has duplicate region ids`);
    for (const r of page.regions) {
      assert.ok(r.d.trim().endsWith('Z'), `${page.id}.${r.id} path must be closed with Z`);
    }
  }
});

test('art stickers catalog has 20 unique stickers grouped into 3 categories', () => {
  assert.equal(STICKER_CATEGORIES.length, 3);
  assert.equal(ART_STICKERS.length, 20);
  const kinds = new Set(ART_STICKERS.map((s) => s.kind));
  assert.equal(kinds.size, 20);
  const counts = ART_STICKERS.reduce<Record<string, number>>((acc, s) => {
    acc[s.category] = (acc[s.category] ?? 0) + 1;
    return acc;
  }, {});
  assert.equal(counts.sky, 8);
  assert.equal(counts.nature, 8);
  assert.equal(counts.magic, 4);
});

test('coloring page unlocks respond to nights, guitar/walk quests, tower floor, labyrinth, gems, and bosses', () => {
  const base = createInitialPlayerState();
  const find = (id: string) => COLORING_PAGES.find((p) => p.id === id)!;

  assert.equal(find('fawn_campfire').isUnlocked(base), true);
  assert.equal(find('owl_book').isUnlocked(base), true);
  assert.equal(find('new_year_tree').isUnlocked(base), true);
  assert.equal(find('crystal_dragon').isUnlocked(base), false);
  assert.equal(find('magic_guitar').isUnlocked(base), false);
  assert.equal(find('aqua_slide').isUnlocked(base), false);
  assert.equal(find('cloud_unicorn').isUnlocked(base), false);
  assert.equal(find('fox_lantern').isUnlocked(base), false);
  assert.equal(find('magic_book_candles').isUnlocked(base), false);
  assert.equal(find('flower_bike').isUnlocked(base), false);
  assert.equal(find('malachite_box').isUnlocked(base), false);
  assert.equal(find('mountain_balloon').isUnlocked(base), false);
  assert.equal(find('pine_rope_bridge').isUnlocked(base), false);
  assert.equal(find('crystal_fountain').isUnlocked(base), false);
  assert.equal(find('crown_99_nights').isUnlocked(base), false);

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

  // New 10 pages unlock checks
  assert.equal(find('cloud_unicorn').isUnlocked({...base, nightsSurvived: 4}), true);
  assert.equal(
    find('cloud_unicorn').isUnlocked({
      ...base,
      wordTower: {...base.wordTower!, highestFloor: 2},
    }),
    true
  );
  assert.equal(find('fox_lantern').isUnlocked({...base, nightsSurvived: 6}), true);
  assert.equal(
    find('magic_book_candles').isUnlocked({
      ...base,
      wordTower: {...base.wordTower!, highestFloor: 4},
    }),
    true
  );
  assert.equal(
    find('flower_bike').isUnlocked({...base, realLifeQuests: {walkSportCount: 1}}),
    false
  );
  assert.equal(find('flower_bike').isUnlocked({...base, nightsSurvived: 7}), true);
  assert.equal(
    find('malachite_box').isUnlocked({
      ...base,
      uralGems: {...base.uralGems!, discoveredIds: ['g1', 'g2', 'g3']},
    }),
    true
  );
  assert.equal(
    find('mountain_balloon').isUnlocked({
      ...base,
      focusLabyrinth: {...base.focusLabyrinth!, highestStage: 5},
    }),
    true
  );
  assert.equal(
    find('pine_rope_bridge').isUnlocked({
      ...base,
      focusLabyrinth: {...base.focusLabyrinth!, highestStage: 8},
    }),
    true
  );
  assert.equal(
    find('crystal_fountain').isUnlocked({
      ...base,
      stats: {...base.stats, expeditionsWon: 10},
    }),
    true
  );
  assert.equal(find('crystal_fountain').isUnlocked({...base, nightsSurvived: 12}), true);
  assert.equal(find('crown_99_nights').isUnlocked({...base, nightsSurvived: 25}), true);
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
    false
  );
  assert.equal(
    isArtColorUnlocked(GRADIENT_ART_COLORS[3], {
      campfireLevel: 1,
      artStudio: {artworks: {}, framedPageId: null, artSparks: 4},
    }),
    true
  );

  const firstPage = COLORING_PAGES[0];
  const fullRegionColors: Record<string, string> = {};
  for (const r of firstPage.regions) fullRegionColors[r.id] = 'c_amber';
  assert.equal(
    isArtColorUnlocked(GRADIENT_ART_COLORS[0], {
      campfireLevel: 1,
      artStudio: {
        artworks: {
          [firstPage.id]: {
            pageId: firstPage.id,
            regionColors: fullRegionColors,
            stickers: [],
          },
        },
        framedPageId: null,
        artSparks: 0,
      },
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

test('ural gems catalog has 12 distinct minerals with 4-5 facts, manual duplicate exchange, and milestones', () => {
  assert.equal(URAL_GEMS.length, 12);
  const ids = new Set(URAL_GEMS.map((g) => g.id));
  assert.equal(ids.size, 12);
  for (const gem of URAL_GEMS) {
    assert.ok(gem.facts.length >= 4 && gem.facts.length <= 5, `${gem.id} should have 4-5 facts`);
    assert.equal(gem.duplicateDiamonds, GEM_EXCHANGE_DIAMONDS[gem.rarity]);
  }
  assert.equal(GEM_EXCHANGE_DIAMONDS.common, 12);
  assert.equal(GEM_EXCHANGE_DIAMONDS.rare, 20);
  assert.equal(GEM_EXCHANGE_DIAMONDS.epic, 30);
  assert.equal(GEM_EXCHANGE_DIAMONDS.legendary, 45);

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

  // Last copy cannot be exchanged
  assert.equal(exchangeDuplicateGem(state, URAL_GEMS[11].id), null);

  // Duplicate roll adds +1 count with ZERO auto-awarded diamonds and no double milestones
  const dup = applyGemFound(state, URAL_GEMS[11]);
  assert.equal(dup.isNew, false);
  assert.equal(dup.duplicateBonusDiamonds, 0);
  assert.equal(dup.milestoneDiamonds, 0);
  assert.equal(dup.unlockedMilestones.length, 0);
  assert.equal(dup.nextGemsState.counts[URAL_GEMS[11].id], 2);

  // Manual exchange sells 1 extra copy for legendary value (+45) and leaves 1st copy in collection
  const exchanged = exchangeDuplicateGem(dup.nextGemsState, URAL_GEMS[11].id);
  assert.ok(exchanged !== null);
  assert.equal(exchanged.diamondsEarned, 45);
  assert.equal(exchanged.remainingCount, 1);
  assert.equal(exchangeDuplicateGem(exchanged.nextGemsState, URAL_GEMS[11].id), null);

  // Common exchange pays +12
  const dupCommon = applyGemFound(exchanged.nextGemsState, URAL_GEMS[0]);
  const exCommon = exchangeDuplicateGem(dupCommon.nextGemsState, URAL_GEMS[0].id);
  assert.ok(exCommon !== null);
  assert.equal(exCommon.diamondsEarned, 12);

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
        stickers: [
          {id: 's1', kind: 'star', x: 150, y: -10, scale: 5, rotation: -30},
          {id: 's2', kind: 'heart', x: 50, y: 50, scale: 0.1},
        ],
      },
    },
    framedPageId: 'fawn_campfire',
  });
  assert.equal(art.framedPageId, 'fawn_campfire');
  assert.equal(art.artworks.fawn_campfire.stickers[0].x, 96);
  assert.equal(art.artworks.fawn_campfire.stickers[0].y, 4);
  assert.equal(art.artworks.fawn_campfire.stickers[0].scale, 2.6);
  assert.equal(art.artworks.fawn_campfire.stickers[0].rotation, 330);
  assert.equal(art.artworks.fawn_campfire.stickers[1].scale, 0.55);
  assert.equal(art.artworks.fawn_campfire.stickers[1].rotation, 0);
});
