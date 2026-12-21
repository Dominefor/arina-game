import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {WARDROBE_CATALOG, getItemById, rollLuckyChest} from '../data/wardrobeCatalog';
import {
  DEFAULT_PUSH_MESSAGES,
  NEW_YEAR_PUSH_MESSAGES,
  createInitialPlayerState,
  exportPlayerStateJson,
  previewPlayerStateJson,
} from '../state/storage';
import {
  NEW_YEAR_GIFT_ITEM_ID,
  canShowNewYearGift,
  isNewYearGiftWindow,
  isNewYearThemeDate,
  normalizeSeasonalThemeSetting,
  resolveSeasonalTheme,
} from './seasons';

describe('seasonal theme date resolution', () => {
  it('activates new_year theme from Dec 20 through Jan 10 inclusive in auto mode', () => {
    assert.equal(isNewYearThemeDate(new Date(2026, 11, 19, 12)), false);
    assert.equal(resolveSeasonalTheme('auto', new Date(2026, 11, 19, 12)), 'default');

    assert.equal(isNewYearThemeDate(new Date(2026, 11, 20, 0, 1)), true);
    assert.equal(resolveSeasonalTheme('auto', new Date(2026, 11, 20, 0, 1)), 'new_year');

    assert.equal(isNewYearThemeDate(new Date(2026, 11, 31, 23, 59)), true);
    assert.equal(resolveSeasonalTheme('auto', new Date(2026, 11, 31, 23, 59)), 'new_year');

    assert.equal(isNewYearThemeDate(new Date(2027, 0, 1, 0, 0)), true);
    assert.equal(resolveSeasonalTheme('auto', new Date(2027, 0, 1, 0, 0)), 'new_year');

    assert.equal(isNewYearThemeDate(new Date(2027, 0, 10, 23, 59)), true);
    assert.equal(resolveSeasonalTheme('auto', new Date(2027, 0, 10, 23, 59)), 'new_year');

    assert.equal(isNewYearThemeDate(new Date(2027, 0, 11, 0, 0)), false);
    assert.equal(resolveSeasonalTheme('auto', new Date(2027, 0, 11, 0, 0)), 'default');

    assert.equal(isNewYearThemeDate(new Date(2027, 6, 15, 12)), false);
    assert.equal(resolveSeasonalTheme('auto', new Date(2027, 6, 15, 12)), 'default');
  });

  it('respects manual theme overrides and normalizes unknown values to auto', () => {
    assert.equal(resolveSeasonalTheme('default', new Date(2026, 11, 25)), 'default');
    assert.equal(resolveSeasonalTheme('new_year', new Date(2026, 6, 15)), 'new_year');
    assert.equal(normalizeSeasonalThemeSetting('unknown'), 'auto');
    assert.equal(normalizeSeasonalThemeSetting(undefined), 'auto');
    assert.equal(normalizeSeasonalThemeSetting('new_year'), 'new_year');
    assert.equal(normalizeSeasonalThemeSetting('default'), 'default');
  });
});

describe('New Year gift box eligibility', () => {
  const base = createInitialPlayerState(new Date(2027, 0, 2));

  it('checks Jan 1–10 gift window strictly', () => {
    assert.equal(isNewYearGiftWindow(new Date(2026, 11, 31)), false);
    assert.equal(isNewYearGiftWindow(new Date(2027, 0, 1)), true);
    assert.equal(isNewYearGiftWindow(new Date(2027, 0, 10)), true);
    assert.equal(isNewYearGiftWindow(new Date(2027, 0, 11)), false);
  });

  it('hides gift for brand new players and before Jan 1 in auto mode', () => {
    assert.equal(canShowNewYearGift(base, new Date(2027, 0, 2)), false);

    const wonOnce = {
      ...base,
      stats: {...base.stats, expeditionsWon: 1},
    };
    assert.equal(canShowNewYearGift(wonOnce, new Date(2026, 11, 25)), false);
    assert.equal(canShowNewYearGift(wonOnce, new Date(2027, 0, 1)), true);
    assert.equal(canShowNewYearGift(wonOnce, new Date(2027, 0, 10)), true);
    assert.equal(canShowNewYearGift(wonOnce, new Date(2027, 0, 11)), false);
  });

  it('shows gift after Word Tower floor 2 or Focus Park run completion', () => {
    const towerState = {
      ...base,
      wordTower: {...base.wordTower!, floor: 2},
    };
    assert.equal(canShowNewYearGift(towerState, new Date(2027, 0, 3)), true);

    const parkState = {
      ...base,
      focusLabyrinth: {...base.focusLabyrinth!, totalRunsCompleted: 1},
    };
    assert.equal(canShowNewYearGift(parkState, new Date(2027, 0, 3)), true);
  });

  it('allows manual new_year preview mode anytime and hides once claimed or set to default', () => {
    const active = {
      ...base,
      stats: {...base.stats, expeditionsWon: 1},
    };
    assert.equal(
      canShowNewYearGift({...active, seasonalTheme: 'new_year'}, new Date(2026, 6, 15)),
      true
    );
    assert.equal(
      canShowNewYearGift({...active, seasonalTheme: 'default'}, new Date(2027, 0, 3)),
      false
    );
    assert.equal(
      canShowNewYearGift(
        {...active, seasonalTheme: 'new_year', newYearGiftClaimed: true},
        new Date(2027, 0, 3)
      ),
      false
    );
  });
});

describe('New Year exclusive wardrobe item', () => {
  it('exists as seasonalExclusive with zero price and is excluded from lucky chest rolls', () => {
    const item = getItemById(NEW_YEAR_GIFT_ITEM_ID);
    assert.ok(item, 'head_new_year_crown must exist in WARDROBE_CATALOG');
    assert.equal(item.seasonalExclusive, true);
    assert.equal(item.price, 0);
    assert.equal(item.defaultOwned, false);

    // Own every item except head_new_year_crown — lucky chest must never roll it
    const ownedExceptCrown = WARDROBE_CATALOG.filter((i) => i.id !== NEW_YEAR_GIFT_ITEM_ID).map(
      (i) => i.id
    );
    for (let i = 0; i < 20; i++) {
      const roll = rollLuckyChest(ownedExceptCrown, () => i / 20, {nightsSurvived: 50});
      assert.notEqual(roll.item?.id, NEW_YEAR_GIFT_ITEM_ID);
      assert.equal(roll.type, 'diamonds');
    }
  });
});

describe('push messages and backup preview validation', () => {
  it('provides 20 unique regular push messages and 3 unique New Year push messages', () => {
    assert.equal(DEFAULT_PUSH_MESSAGES.length, 20);
    assert.equal(new Set(DEFAULT_PUSH_MESSAGES).size, 20);
    assert.equal(NEW_YEAR_PUSH_MESSAGES.length, 3);
    assert.equal(new Set(NEW_YEAR_PUSH_MESSAGES).size, 3);
  });

  it('validates JSON backups and returns accurate summary without throwing', () => {
    assert.equal(previewPlayerStateJson('not-json'), null);
    assert.equal(previewPlayerStateJson('{}'), null);
    assert.equal(previewPlayerStateJson('{"diamonds":"abc","nightsSurvived":2}'), null);

    const sample = createInitialPlayerState(new Date(2026, 11, 22));
    sample.nightsSurvived = 17;
    sample.diamonds = 420;
    sample.wood = 9;
    sample.savedAnimals = ['fox', 'owl', 'deer'];

    const preview = previewPlayerStateJson(exportPlayerStateJson(sample));
    assert.ok(preview);
    assert.equal(preview.summary.nightsSurvived, 17);
    assert.equal(preview.summary.diamonds, 420);
    assert.equal(preview.summary.wood, 9);
    assert.equal(preview.summary.friendsCount, 3);
    assert.equal(preview.summary.ownedItemsCount, sample.ownedItems.length);
  });
});
