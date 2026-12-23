import test from 'node:test';
import assert from 'node:assert/strict';
import {ALL_WORD_TOWER_TASKS, WORD_BANK_BY_MECHANIC} from './content/wordBank';
import {ROOM_SCENE_CATALOG, TOWER_DECOR_CATALOG} from './content/decorCatalog';
import {
  DAILY_AMBIENT_DIAMOND_LIMIT,
  RECENT_WORD_IDS_LIMIT,
  buildFloorTasks,
  createInitialWordTowerState,
  getBrickRewardDiamonds,
  getFloorCompletionReward,
  getFloorPalette,
  getFloorTargetBricks,
  getFloorWindowScenes,
  getNewlyUnlockedDecor,
  getSkyBiomeForFloor,
  getTaskWordKey,
  getUnlockedMechanics,
  isWindGustFloor,
  normalizeWordTowerState,
  recordAmbientEventCatch,
  splitRuleHighlights,
  toggleDecorItem,
} from './wordTowerEngine';
import {createInitialPlayerState} from '../../state/storage';
import {refreshQuestsIfNeeded} from '../../quests/questGenerator';

test('wordBank has at least 320 unique tasks across all 5 mechanics with valid rules and no duplicate word keys per mechanic', () => {
  assert.ok(
    ALL_WORD_TOWER_TASKS.length >= 320,
    `Expected >= 320 tasks, got ${ALL_WORD_TOWER_TASKS.length}`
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
  assert.ok(WORD_BANK_BY_MECHANIC['missing-letter'].length >= 100);
  assert.ok(WORD_BANK_BY_MECHANIC['find-error'].length >= 70);
  assert.ok(WORD_BANK_BY_MECHANIC['build-word'].length >= 65);
  assert.ok(WORD_BANK_BY_MECHANIC['match-pairs'].length >= 50);
  assert.ok(WORD_BANK_BY_MECHANIC['stress-accent'].length >= 50);

  for (const [mech, list] of Object.entries(WORD_BANK_BY_MECHANIC)) {
    const keys = new Set<string>();
    for (const item of list) {
      const k = getTaskWordKey(item);
      assert.equal(keys.has(k), false, `Duplicate word key '${k}' inside mechanic ${mech}`);
      keys.add(k);
    }
  }
});

test('decor catalog has at least 12 items and room scene catalog has 32 distinct cozy scenes', () => {
  assert.ok(TOWER_DECOR_CATALOG.length >= 12);
  const ids = new Set(TOWER_DECOR_CATALOG.map((d) => d.id));
  assert.equal(ids.size, TOWER_DECOR_CATALOG.length);
  const newly = getNewlyUnlockedDecor(0, 5, ['warm_curtains']);
  assert.ok(newly.some((d) => d.id === 'star_garland'));
  assert.ok(newly.some((d) => d.id === 'flower_boxes'));

  assert.ok(ROOM_SCENE_CATALOG.length >= 32);
  const sceneIds = new Set(ROOM_SCENE_CATALOG.map((s) => s.id));
  assert.equal(sceneIds.size, ROOM_SCENE_CATALOG.length);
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

test('progressive floor brick counts (5 / 7 / 10) and scaled rewards + wind gust floors', () => {
  assert.equal(isWindGustFloor(4), false);
  assert.equal(isWindGustFloor(5), true);
  assert.equal(isWindGustFloor(10), true);

  assert.equal(getFloorTargetBricks(1), 5);
  assert.equal(getFloorTargetBricks(5), 5);
  assert.equal(getFloorTargetBricks(7), 5);
  assert.equal(getFloorTargetBricks(8), 7);
  assert.equal(getFloorTargetBricks(15), 7);
  assert.equal(getFloorTargetBricks(16), 10);
  assert.equal(getFloorTargetBricks(25), 10);

  assert.deepEqual(getFloorCompletionReward(3), {diamonds: 15, wood: 1, isWindGust: false});
  assert.deepEqual(getFloorCompletionReward(5), {diamonds: 25, wood: 2, isWindGust: true});
  assert.deepEqual(getFloorCompletionReward(9), {diamonds: 20, wood: 2, isWindGust: false});
  assert.deepEqual(getFloorCompletionReward(18), {diamonds: 28, wood: 2, isWindGust: false});

  assert.equal(getBrickRewardDiamonds(false, 1), 2);
  assert.equal(getBrickRewardDiamonds(true, 1), 1);
  assert.equal(getBrickRewardDiamonds(false, 8), 1);
  assert.equal(getBrickRewardDiamonds(false, 18), 1);
});

test('buildFloorTasks generates exact 5/7/10 count, distinct words, avoids recentTaskIds, and respects RECENT_WORD_IDS_LIMIT >= 95', () => {
  assert.ok(RECENT_WORD_IDS_LIMIT >= 95);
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

  // Floor 9 -> 7 bricks; Floor 18 -> 10 bricks with no duplicate words
  wt.floor = 9;
  const tasks7 = buildFloorTasks(wt, {rng: () => 0.37});
  assert.equal(tasks7.length, 7);
  assert.equal(new Set(tasks7.map(getTaskWordKey)).size, 7);

  wt.floor = 18;
  const tasks10 = buildFloorTasks(wt, {rng: () => 0.51});
  assert.equal(tasks10.length, 10);
  assert.equal(new Set(tasks10.map(getTaskWordKey)).size, 10);
});

test('normalizeWordTowerState safely upgrades missing fields including ambient catches & toggleDecorItem works', () => {
  const norm = normalizeWordTowerState(undefined);
  assert.equal(norm.floor, 1);
  assert.equal(norm.highestFloor, 0);
  assert.equal(norm.wordTowerIntroSeen, false);
  assert.equal(norm.ambientCaughtToday, 0);
  assert.ok(norm.decorUnlocked.includes('warm_curtains'));

  const legacy = normalizeWordTowerState({floor: 7, highestFloor: 6, decorUnlocked: ['warm_curtains', 'star_garland']});
  assert.equal(legacy.floor, 7);
  assert.equal(legacy.wordTowerIntroSeen, false);

  const toggledOff = toggleDecorItem(norm, 'warm_curtains');
  assert.equal(toggledOff.decorEnabled.includes('warm_curtains'), false);
  const ignoreLocked = toggleDecorItem(norm, 'galaxy_dome');
  assert.equal(ignoreLocked.decorEnabled.includes('galaxy_dome'), false);
});

test('recordAmbientEventCatch awards +1 diamond up to daily limit and resets on new date', () => {
  let wt = createInitialWordTowerState();
  const today = '2026-12-22';
  for (let i = 0; i < DAILY_AMBIENT_DIAMOND_LIMIT; i++) {
    const res = recordAmbientEventCatch(wt, today);
    assert.equal(res.awardedDiamonds, 1);
    wt = res.nextWt;
  }
  const sixth = recordAmbientEventCatch(wt, today);
  assert.equal(sixth.awardedDiamonds, 0);
  assert.equal(sixth.caughtToday, DAILY_AMBIENT_DIAMOND_LIMIT + 1);

  const nextDay = recordAmbientEventCatch(sixth.nextWt, '2026-12-23');
  assert.equal(nextDay.awardedDiamonds, 1);
  assert.equal(nextDay.caughtToday, 1);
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

test('getFloorPalette and getFloorWindowScenes never repeat on adjacent floors and splitRuleHighlights highlights check words', () => {
  for (let f = 1; f <= 35; f++) {
    const p1 = getFloorPalette(f);
    const p2 = getFloorPalette(f + 1);
    assert.notEqual(p1.id, p2.id);
    assert.notEqual(p1.wallTop, p2.wallTop);

    const s1 = getFloorWindowScenes(f);
    const s2 = getFloorWindowScenes(f + 1);
    assert.notEqual(s1.left, s1.right);
    assert.notEqual(s1.left, s2.left);
    assert.notEqual(s1.left, s2.right);
    assert.notEqual(s1.right, s2.left);
    assert.notEqual(s1.right, s2.right);
  }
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
