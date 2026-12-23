import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PARENT_LOCK_DURATION_OPTIONS,
  PARENT_LOCK_REASON_MAX_LENGTH,
  PARENT_LOCK_REASON_PRESETS,
  applyDisableParentLock,
  applyEnableParentLock,
  computeParentLockUntil,
  formatParentLockUntilRu,
  isParentLockActive,
  isParentLockExpired,
  normalizeParentLockFields,
  sanitizeParentLockReasonInput,
  sanitizeParentLockReasonForSave,
} from './parentLock';

test('parent lock defaults to disabled and preserves clean shape', () => {
  const fields = normalizeParentLockFields(undefined, 1_000_000);
  assert.deepEqual(fields, {
    parentLockEnabled: false,
    parentLockReason: '',
    parentLockUntil: null,
  });
  assert.equal(isParentLockActive(fields, 1_000_000), false);
});

test('duration options and reason presets match expected Russian choices', () => {
  assert.equal(PARENT_LOCK_DURATION_OPTIONS.length, 4);
  assert.deepEqual(
    PARENT_LOCK_DURATION_OPTIONS.map((o) => o.label),
    ['До снятия вручную', '1 час', '3 часа', 'До завтра (07:30)']
  );
  assert.equal(PARENT_LOCK_REASON_PRESETS.length, 4);
  assert.equal(PARENT_LOCK_REASON_PRESETS[0], 'Сначала сделай уроки и дела');
  assert.equal(PARENT_LOCK_REASON_PRESETS[3], 'Вернёмся к игре, когда договоримся');
});

test('computeParentLockUntil calculates manual, 1h, 3h, and next 07:30 properly', () => {
  const base = new Date(2026, 11, 22, 18, 15, 0, 0).getTime();
  assert.equal(computeParentLockUntil('manual', base), null);
  assert.equal(computeParentLockUntil('1h', base), base + 3_600_000);
  assert.equal(computeParentLockUntil('3h', base), base + 3 * 3_600_000);

  const nextMorning = new Date(computeParentLockUntil('tomorrow_0730', base)!);
  assert.equal(nextMorning.getFullYear(), 2026);
  assert.equal(nextMorning.getMonth(), 11);
  assert.equal(nextMorning.getDate(), 23);
  assert.equal(nextMorning.getHours(), 7);
  assert.equal(nextMorning.getMinutes(), 30);

  const earlyMorning = new Date(2026, 11, 22, 2, 0, 0, 0).getTime();
  const sameDay0730 = new Date(computeParentLockUntil('tomorrow_0730', earlyMorning)!);
  assert.equal(sameDay0730.getDate(), 22);
  assert.equal(sameDay0730.getHours(), 7);
  assert.equal(sameDay0730.getMinutes(), 30);
});

test('auto-expiry deactivates lock once parentLockUntil is reached', () => {
  const now = new Date(2026, 11, 22, 18, 0, 0, 0).getTime();
  const locked = applyEnableParentLock(
    {parentLockEnabled: false, parentLockReason: '', parentLockUntil: null},
    {duration: '1h', reason: '  Уроки и чтение  ', nowMs: now}
  );
  assert.equal(locked.parentLockEnabled, true);
  assert.equal(locked.parentLockReason, 'Уроки и чтение');
  assert.equal(isParentLockActive(locked, now + 59 * 60_000), true);
  assert.equal(isParentLockExpired(locked, now + 59 * 60_000), false);

  assert.equal(isParentLockExpired(locked, now + 60 * 60_000), true);
  assert.equal(isParentLockActive(locked, now + 60 * 60_000), false);

  const normalizedAfterExpiry = normalizeParentLockFields(locked, now + 60 * 60_000);
  assert.deepEqual(normalizedAfterExpiry, {
    parentLockEnabled: false,
    parentLockReason: '',
    parentLockUntil: null,
  });
});

test('manual lock never auto-expires and disable clears active lock', () => {
  const now = 1_700_000_000_000;
  const locked = applyEnableParentLock(
    {parentLockEnabled: false, parentLockReason: '', parentLockUntil: null},
    {duration: 'manual', reason: 'Поговорим вечером', nowMs: now}
  );
  assert.equal(locked.parentLockUntil, null);
  assert.equal(isParentLockActive(locked, now + 100 * 86_400_000), true);

  const unlocked = applyDisableParentLock(locked);
  assert.equal(unlocked.parentLockEnabled, false);
  assert.equal(unlocked.parentLockUntil, null);
  assert.equal(unlocked.parentLockReason, 'Поговорим вечером');
});

test('reason sanitization enforces 200-char limit and CRLF normalization', () => {
  const tooLong = 'А'.repeat(250);
  assert.equal(sanitizeParentLockReasonInput(tooLong).length, PARENT_LOCK_REASON_MAX_LENGTH);
  assert.equal(sanitizeParentLockReasonForSave('  Привет\r\nмир  '), 'Привет\nмир');
});

test('formatParentLockUntilRu prints today, tomorrow, or date cleanly', () => {
  const now = new Date(2026, 11, 22, 18, 0, 0, 0).getTime();
  const today19 = new Date(2026, 11, 22, 19, 5, 0, 0).getTime();
  const tomorrow0730 = new Date(2026, 11, 23, 7, 30, 0, 0).getTime();
  const laterDate = new Date(2026, 11, 25, 10, 0, 0, 0).getTime();

  assert.equal(formatParentLockUntilRu(null, now), null);
  assert.equal(formatParentLockUntilRu(today19, now), 'сегодня в 19:05');
  assert.equal(formatParentLockUntilRu(tomorrow0730, now), 'завтра в 07:30');
  assert.equal(formatParentLockUntilRu(laterDate, now), '25.12 в 10:00');
});
