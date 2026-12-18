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
