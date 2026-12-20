import test from 'node:test';
import assert from 'node:assert/strict';
import {applyQuestEvent, refreshQuestsIfNeeded} from './questGenerator';

test('refreshQuestsIfNeeded creates 3 daily, 1 owl, and 3 weekly quests', () => {
  const res = refreshQuestsIfNeeded(
    {
      dailyDateKey: '',
      weeklyKey: '',
      items: [],
      recentTemplateIds: [],
    },
    new Date('2026-12-18T12:00:00Z')
  );
  assert.equal(res.items.filter((q) => q.scope === 'daily').length, 3);
  assert.equal(res.items.filter((q) => q.scope === 'owl').length, 1);
  assert.equal(res.items.filter((q) => q.scope === 'weekly').length, 3);
  assert.ok(res.recentTemplateIds.length > 0 && res.recentTemplateIds.length <= 20);
});

test('anti-repeat avoids immediately repeating templateIds from recent history', () => {
  const first = refreshQuestsIfNeeded(
    {dailyDateKey: '', weeklyKey: '', items: [], recentTemplateIds: []},
    new Date('2026-12-18T12:00:00Z')
  );
  const firstDailyIds = new Set(
    first.items.filter((q) => q.scope === 'daily').map((q) => q.templateId)
  );
  const second = refreshQuestsIfNeeded(first, new Date('2026-12-19T12:00:00Z'));
  const secondDailyIds = second.items
    .filter((q) => q.scope === 'daily')
    .map((q) => q.templateId);
  // All 3 next-day daily quests should avoid the first day's templates
  for (const id of secondDailyIds) {
    assert.equal(firstDailyIds.has(id), false);
  }
});

test('applyQuestEvent increments matching metrics and respects table filter', () => {
  const res = refreshQuestsIfNeeded(
    {dailyDateKey: '', weeklyKey: '', items: [], recentTemplateIds: []},
    new Date('2026-12-18T12:00:00Z')
  );
  const withCustom = [
    ...res.items,
    {
      id: 'test_q',
      templateId: 'mul_table_master:7',
      scope: 'daily' as const,
      title: 'Table 7',
      description: 'Solve 5',
      metric: 'solve_mul_table' as const,
      target: 5,
      progress: 0,
      rewardDiamonds: 15,
      rewardWood: 2,
      claimed: false,
      filterValue: 7,
    },
  ];
  const afterWrongTable = applyQuestEvent(withCustom, {
    type: 'solve_mul_table',
    amount: 2,
    tableNumber: 3,
  });
  assert.equal(afterWrongTable.find((q) => q.id === 'test_q')?.progress, 0);

  const afterRightTable = applyQuestEvent(afterWrongTable, {
    type: 'solve_mul_table',
    amount: 3,
    tableNumber: 7,
  });
  assert.equal(afterRightTable.find((q) => q.id === 'test_q')?.progress, 3);
});

test('CAMPFIRE_CALENDAR and QUEST_TEMPLATES follow rebalanced reward economy and Day 7 gives a key', async () => {
  const {CAMPFIRE_CALENDAR, QUEST_TEMPLATES} = await import('./questGenerator');
  assert.equal(CAMPFIRE_CALENDAR.length, 7);
  assert.deepEqual(
    CAMPFIRE_CALENDAR.map((c) => c.diamonds),
    [15, 20, 25, 35, 45, 60, 120]
  );
  assert.equal(CAMPFIRE_CALENDAR[6].bonusLuckyKey, 1);
  assert.equal(CAMPFIRE_CALENDAR[6].bonusItemId, undefined);

  for (const tpl of QUEST_TEMPLATES) {
    for (const target of tpl.targets) {
      const d = tpl.rewardDiamonds(target);
      const w = tpl.rewardWood(target);
      if (tpl.scope === 'daily') {
        assert.ok(d >= 25 && d <= 40, `Daily ${tpl.id} diamonds ${d} outside 25..40`);
        assert.equal(w, 2, `Daily ${tpl.id} wood ${w} != 2`);
      } else if (tpl.scope === 'owl') {
        assert.ok(d >= 45 && d <= 70, `Owl ${tpl.id} diamonds ${d} outside 45..70`);
        assert.ok(w >= 3 && w <= 4, `Owl ${tpl.id} wood ${w} outside 3..4`);
      } else {
        assert.ok(d >= 90 && d <= 150, `Weekly ${tpl.id} diamonds ${d} outside 90..150`);
        assert.ok(w >= 6 && w <= 10, `Weekly ${tpl.id} wood ${w} outside 6..10`);
      }
    }
  }
});

test('syncDailyLogin applies soft 1-day streak freeze and resets only after 2+ missed days', async () => {
  const {createInitialPlayerState, syncDailyLogin} = await import('../state/storage');
  const base = createInitialPlayerState(new Date('2026-12-10T12:00:00Z'));
  base.quests.loginStreak = 4;
  base.quests.lastLoginDate = '2026-12-10';
  base.quests.claimedLoginDays = [1, 2, 3, 4];

  // Next day (diff = 1): streak increments to 5
  const d1 = syncDailyLogin(base, new Date('2026-12-11T12:00:00Z'));
  assert.equal(d1.quests.loginStreak, 5);

  // Missed exactly 1 day (diff = 2): streak stays frozen at 4!
  const d2 = syncDailyLogin(base, new Date('2026-12-12T12:00:00Z'));
  assert.equal(d2.quests.loginStreak, 4);
  assert.deepEqual(d2.quests.claimedLoginDays, [1, 2, 3, 4]);

  // Missed 2+ days (diff = 3): streak resets to 1
  const d3 = syncDailyLogin(base, new Date('2026-12-13T12:00:00Z'));
  assert.equal(d3.quests.loginStreak, 1);
  assert.deepEqual(d3.quests.claimedLoginDays, []);
});
