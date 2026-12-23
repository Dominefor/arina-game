import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canShowBirthdayGift,
  formatBirthdayRu,
  isBirthdayToday,
  normalizeBirthdayDate,
} from './birthday';

test('normalizeBirthdayDate validates MM-DD strictly', () => {
  assert.equal(normalizeBirthdayDate('04-15'), '04-15');
  assert.equal(normalizeBirthdayDate(' 02-29 '), '02-29');
  assert.equal(normalizeBirthdayDate('02-30'), undefined);
  assert.equal(normalizeBirthdayDate('13-01'), undefined);
  assert.equal(normalizeBirthdayDate('4-5'), undefined);
  assert.equal(normalizeBirthdayDate(''), undefined);
  assert.equal(normalizeBirthdayDate(undefined), undefined);
});

test('isBirthdayToday compares against local month and day', () => {
  const d = new Date(2026, 4, 12, 10, 30); // May 12, 2026
  assert.equal(isBirthdayToday('05-12', d), true);
  assert.equal(isBirthdayToday('05-13', d), false);
  assert.equal(isBirthdayToday(undefined, d), false);
});

test('canShowBirthdayGift triggers once per calendar year on birthday', () => {
  const d = new Date(2026, 11, 22, 14, 0); // Dec 22, 2026
  assert.equal(canShowBirthdayGift({birthdayDate: '12-22'}, d), true);
  assert.equal(
    canShowBirthdayGift({birthdayDate: '12-22', lastBirthdayClaimedYear: 2025}, d),
    true
  );
  assert.equal(
    canShowBirthdayGift({birthdayDate: '12-22', lastBirthdayClaimedYear: 2026}, d),
    false
  );
  assert.equal(canShowBirthdayGift({birthdayDate: '12-21'}, d), false);
});

test('formatBirthdayRu formats cleanly in Russian', () => {
  assert.equal(formatBirthdayRu('01-05'), '5 января');
  assert.equal(formatBirthdayRu('12-22'), '22 декабря');
  assert.equal(formatBirthdayRu(undefined), 'Не указан');
});
