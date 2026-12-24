import test from 'node:test';
import assert from 'node:assert/strict';
import {getLuckyChestStatus} from './luckyChestLogic';

const TODAY = '2026-12-24';

function makeQuests(overrides: Record<string, unknown> = {}) {
  return {
    dailyDateKey: TODAY,
    weeklyKey: '2026-W52',
    loginStreak: 1,
    lastLoginDate: TODAY,
    claimedLoginDays: [] as number[],
    items: [],
    recentTemplateIds: [] as string[],
    chestOpensToday: 0,
    chestLastDate: '',
    freeChestLastDate: TODAY,
    bossWinsTowardKey: 0,
    luckyKeys: 0,
    ...overrides,
  };
}

test('free daily chest takes top priority and triggers red dot', () => {
  const s = getLuckyChestStatus({diamonds: 0, quests: makeQuests({freeChestLastDate: '2026-12-23'})}, TODAY);
  assert.equal(s.hasFreeDailyChest, true);
  assert.equal(s.showRedDot, true);
  assert.equal(s.primaryAction, 'free');
});

test('boss key triggers red dot when luckyKeys > 0 or bossWinsTowardKey >= 3', () => {
  const s1 = getLuckyChestStatus({diamonds: 0, quests: makeQuests({luckyKeys: 2})}, TODAY);
  assert.equal(s1.hasLuckyKeyReady, true);
  assert.equal(s1.totalReadyKeys, 2);
  assert.equal(s1.showRedDot, true);
  assert.equal(s1.primaryAction, 'key');

  const s2 = getLuckyChestStatus({diamonds: 0, quests: makeQuests({bossWinsTowardKey: 3})}, TODAY);
  assert.equal(s2.hasLuckyKeyReady, true);
  assert.equal(s2.totalReadyKeys, 1);
  assert.equal(s2.showRedDot, true);
  assert.equal(s2.primaryAction, 'key');
});

test('paid chest shows paid when available with >= 150 diamonds and no red dot', () => {
  const s = getLuckyChestStatus({diamonds: 150, quests: makeQuests()}, TODAY);
  assert.equal(s.paidOpenedToday, false);
  assert.equal(s.canOpenPaid, true);
  assert.equal(s.showRedDot, false);
  assert.equal(s.primaryAction, 'paid');
});

test('paid chest shows not_enough_diamonds when under 150', () => {
  const s = getLuckyChestStatus({diamonds: 149, quests: makeQuests()}, TODAY);
  assert.equal(s.paidOpenedToday, false);
  assert.equal(s.canOpenPaid, false);
  assert.equal(s.showRedDot, false);
  assert.equal(s.primaryAction, 'not_enough_diamonds');
});

test('paid chest becomes paid_locked once opened today (max 1/day)', () => {
  const s = getLuckyChestStatus(
    {diamonds: 500, quests: makeQuests({chestLastDate: TODAY, chestOpensToday: 1})},
    TODAY
  );
  assert.equal(s.paidOpenedToday, true);
  assert.equal(s.canOpenPaid, false);
  assert.equal(s.showRedDot, false);
  assert.equal(s.primaryAction, 'paid_locked');
});

test('paid chest resets on a new day', () => {
  const s = getLuckyChestStatus(
    {diamonds: 200, quests: makeQuests({chestLastDate: '2026-12-23', chestOpensToday: 1})},
    TODAY
  );
  assert.equal(s.paidOpenedToday, false);
  assert.equal(s.canOpenPaid, true);
  assert.equal(s.primaryAction, 'paid');
});
