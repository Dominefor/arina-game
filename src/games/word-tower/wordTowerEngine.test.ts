import test from 'node:test';
import assert from 'node:assert/strict';
import {ALL_WORD_TOWER_TASKS, WORD_BANK_BY_MECHANIC} from './content/wordBank';
import {TOWER_DECOR_CATALOG} from './content/decorCatalog';
import {
  buildFloorTasks,
  createInitialWordTowerState,
  getBrickRewardDiamonds,
  getFloorCompletionReward,
  getFloorPalette,
  getFloorTargetBricks,
  getNewlyUnlockedDecor,
  getSkyBiomeForFloor,
  getUnlockedMechanics,
  isWindGustFloor,
  normalizeWordTowerState,
  splitRuleHighlights,
  toggleDecorItem,
} from './wordTowerEngine';
import {createInitialPlayerState} from '../../state/storage';
import {refreshQuestsIfNeeded} from '../../quests/questGenerator';

test('wordBank has at least 180 unique tasks across all 5 mechanics with valid rules', () => {
  assert.ok(
    ALL_WORD_TOWER_TASKS.length >= 180,
    `Expected >= 180 tasks, got ${ALL_WORD_TOWER_TASKS.length}`
  );
  const seenIds = new Set<string>();
  for (const t of ALL_WORD_TOWER_TASKS) {
    assert.equal(seenIds.has(t.id), false, `Duplicate task id: ${t.id}`);
    seenIds.add(t.id);
    assert.ok(t.rule.trim().length > 5, `Task ${t.id} missing rule`);
    if (t.mechanic === 'missing-letter') {
      assert.ok(t.displayWord.includes('_'), `Missing underscore in ${t.id}`);
      assert.ok(t.options.includes(t.correct), `Correct letter missing from options in ${t.id}`);
    } else if (t.mechanic === 'find-error') {
      assert.equal(t.cards.length, 3, `Expected 3 cards in ${t.id}`);
      assert.ok(t.wrongIndex >= 0 && t.wrongIndex <= 2);
      assert.notEqual(t.cards[t.wrongIndex], t.correctedWord, `Typo matches corrected word in ${t.id}`);
    } else if (t.mechanic === 'build-word') {
      assert.equal(t.parts.join(''), t.targetWord, `Parts mismatch targetWord in ${t.id}`);
    } else if (t.mechanic === 'match-pairs') {
      assert.equal(t.pairs.length, 3, `Expected 3 pairs in ${t.id}`);
    } else if (t.mechanic === 'stress-accent') {
      assert.equal(t.options.length, 2, `Expected 2 options in ${t.id}`);
      assert.ok(t.options.includes(t.correctDisplay), `Correct stress missing in ${t.id}`);
    }
  }
  assert.ok(WORD_BANK_BY_MECHANIC['missing-letter'].length >= 50);
  assert.ok(WORD_BANK_BY_MECHANIC['find-error'].length >= 40);
  assert.ok(WORD_BANK_BY_MECHANIC['build-word'].length >= 35);
  assert.ok(WORD_BANK_BY_MECHANIC['match-pairs'].length >= 25);
  assert.ok(WORD_BANK_BY_MECHANIC['stress-accent'].length >= 30);
});

test('decor catalog has at least 12 distinct room items unlocked across floors', () => {
  assert.ok(TOWER_DECOR_CATALOG.length >= 12);
  const ids = new Set(TOWER_DECOR_CATALOG.map((d) => d.id));
  assert.equal(ids.size, TOWER_DECOR_CATALOG.length);
  const newly = getNewlyUnlockedDecor(0, 5, ['bookshelf']);
  assert.ok(newly.some((d) => d.id === 'star_garland'));
  assert.ok(newly.some((d) => d.id === 'cloud_rug'));
});

test('mechanic unlock ladder unlocks progressively at floors 1, 3, 6, 10, 15 and respects parent bypass', () => {
  assert.deepEqual(getUnlockedMechanics({floor: 1}), ['missing-letter']);
  assert.deepEqual(getUnlockedMechanics({floor: 3}), ['missing-letter', 'find-error']);
  assert.deepEqual(getUnlockedMechanics({floor: 6}), ['missing-letter', 'find-error', 'build-word']);
  assert.deepEqual(getUnlockedMechanics({floor: 10}), [
    'missing-letter',
    'find-error',
    'build-word',
    'match-pairs',
  ]);
  assert.equal(getUnlockedMechanics({floor: 15}).length, 5);
  assert.equal(getUnlockedMechanics({floor: 1, unlockAllMechanics: true}).length, 5);
});

test('wind gust triggers every 5th floor with 4 bricks and boosted rewards', () => {
  assert.equal(isWindGustFloor(4), false);
  assert.equal(isWindGustFloor(5), true);
  assert.equal(isWindGustFloor(10), true);
  assert.equal(getFloorTargetBricks(3), 5);
  assert.equal(getFloorTargetBricks(5), 4);
  assert.deepEqual(getFloorCompletionReward(3), {diamonds: 15, wood: 1, isWindGust: false});
  assert.deepEqual(getFloorCompletionReward(5), {diamonds: 25, wood: 2, isWindGust: true});
  assert.equal(getBrickRewardDiamonds(false), 2);
  assert.equal(getBrickRewardDiamonds(true), 1);
});

test('buildFloorTasks generates exact count, mixes unlocked mechanics, and avoids recentTaskIds', () => {
  const wt = createInitialWordTowerState();
  wt.floor = 6;
  wt.recentTaskIds = WORD_BANK_BY_MECHANIC['missing-letter'].slice(0, 50).map((t) => t.id);
  const tasks = buildFloorTasks(wt, {rng: () => 0.42});
  assert.equal(tasks.length, 5);
  const uniqueIds = new Set(tasks.map((t) => t.id));
  assert.equal(uniqueIds.size, 5);
  for (const t of tasks) {
    assert.ok(
      ['missing-letter', 'find-error', 'build-word'].includes(t.mechanic),
      `Unexpected locked mechanic ${t.mechanic}`
    );
  }
});

test('normalizeWordTowerState safely upgrades missing fields including wordTowerIntroSeen and toggleDecorItem works only for unlocked decor', () => {
  const norm = normalizeWordTowerState(undefined);
  assert.equal(norm.floor, 1);
  assert.equal(norm.highestFloor, 0);
  assert.equal(norm.wordTowerIntroSeen, false);
  assert.ok(norm.decorUnlocked.includes('bookshelf'));

  const legacy = normalizeWordTowerState({floor: 7, highestFloor: 6, decorUnlocked: ['bookshelf', 'star_garland']});
  assert.equal(legacy.floor, 7);
  assert.equal(legacy.wordTowerIntroSeen, false);

  const toggledOff = toggleDecorItem(norm, 'bookshelf');
  assert.equal(toggledOff.decorEnabled.includes('bookshelf'), false);
  const ignoreLocked = toggleDecorItem(norm, 'owl_throne');
  assert.equal(ignoreLocked.decorEnabled.includes('owl_throne'), false);
});

test('getSkyBiomeForFloor transitions cleanly across sunset, lilac, starry, aurora, and cosmos', () => {
  assert.equal(getSkyBiomeForFloor(1).id, 'sunset');
  assert.equal(getSkyBiomeForFloor(4).showPines, true);
  assert.equal(getSkyBiomeForFloor(7).id, 'lilac');
  assert.equal(getSkyBiomeForFloor(12).id, 'starry');
  assert.equal(getSkyBiomeForFloor(24).id, 'aurora');
  assert.equal(getSkyBiomeForFloor(24).showAurora, true);
  assert.equal(getSkyBiomeForFloor(38).id, 'cosmos');
  assert.equal(getSkyBiomeForFloor(38).showPlanets, true);
});

test('getFloorPalette cycles distinct warm palettes and splitRuleHighlights highlights check words', () => {
  assert.notEqual(getFloorPalette(1).wallTop, getFloorPalette(2).wallTop);
  assert.notEqual(getFloorPalette(2).roofMain, getFloorPalette(3).roofMain);
  const segs = splitRuleHighlights('Проверь словом: пОле → пишем пОляна!');
  assert.ok(segs.some((s) => s.highlight && s.text.includes('пОле')));
  assert.ok(segs.some((s) => s.highlight && s.text.includes('пОляна')));
});

test('Word Tower quests appear only after player has visited the tower', () => {
  const initial = createInitialPlayerState(new Date('2026-12-19T12:00:00Z'));
  assert.equal(initial.wordTower?.visited, false);
  const beforeVisit = refreshQuestsIfNeeded(
    {dailyDateKey: '', weeklyKey: '', items: [], recentTemplateIds: []},
    new Date('2026-12-19T12:00:00Z'),
    false
  );
  assert.equal(
    beforeVisit.items.some((q) => q.metric.startsWith('wt_')),
    false
  );
});
