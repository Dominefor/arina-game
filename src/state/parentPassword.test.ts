import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  DEFAULT_PARENT_PASSWORD,
  DEFAULT_PARENT_PASSWORD_HINT,
  applyParentPasswordChange,
  getEffectiveParentPasswordHint,
  hashParentPassword,
  isParentPasswordNumeric,
  normalizeParentPasswordFields,
  sha256Hex,
  validateParentPasswordChange,
  verifyParentPassword,
} from './parentPassword';
import {
  createInitialPlayerState,
  exportPlayerStateJson,
  previewPlayerStateJson,
} from './storage';

test('sha256Hex matches standard NIST vectors and node:crypto SHA-256 including UTF-8', () => {
  assert.equal(
    sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
  for (const sample of ['091264', 'arina2026', 'кидается сметаной']) {
    assert.equal(sha256Hex(sample), createHash('sha256').update(sample, 'utf8').digest('hex'));
  }
});

test('legacy saves without password fields fall back to 091264 and default hint', () => {
  const legacyLike = {};
  assert.equal(verifyParentPassword(DEFAULT_PARENT_PASSWORD, legacyLike), true);
  assert.equal(verifyParentPassword('91264', legacyLike), false);
  assert.equal(verifyParentPassword('000000', legacyLike), false);
  assert.equal(getEffectiveParentPasswordHint(legacyLike), DEFAULT_PARENT_PASSWORD_HINT);
  assert.equal(isParentPasswordNumeric(legacyLike), true);

  const normalized = normalizeParentPasswordFields({});
  assert.equal(normalized.parentPassword, hashParentPassword('091264'));
  assert.equal(normalized.parentPasswordHint, 'кидается сметаной');
  assert.equal(normalized.parentPasswordNumeric, true);
});

test('validateParentPasswordChange and applyParentPasswordChange enforce length, match, and hint rules', () => {
  const tooShort = validateParentPasswordChange('123', '123', 'подсказка');
  assert.equal(tooShort.ok, false);

  const mismatch = validateParentPasswordChange('1234', '1235', 'подсказка');
  assert.equal(mismatch.ok, false);

  const leakHint = validateParentPasswordChange('Luna99', 'Luna99', 'пароль luna99 дома');
  assert.equal(leakHint.ok, false);

  const initial = createInitialPlayerState();
  const alphaUpdate = applyParentPasswordChange(initial, '  arina2026  ', 'arina2026', '  имя дочки и год ');
  assert.equal(alphaUpdate.ok, true);
  if (!alphaUpdate.ok) return;

  assert.equal(isParentPasswordNumeric(alphaUpdate.nextState), false);
  assert.equal(verifyParentPassword('arina2026', alphaUpdate.nextState), true);
  assert.equal(verifyParentPassword('091264', alphaUpdate.nextState), false);
  assert.equal(getEffectiveParentPasswordHint(alphaUpdate.nextState), 'имя дочки и год');

  // Empty hint is preserved intentionally rather than reverting to default
  const emptyHintUpdate = applyParentPasswordChange(alphaUpdate.nextState, '24680', '24680', '   ');
  assert.equal(emptyHintUpdate.ok, true);
  if (!emptyHintUpdate.ok) return;
  assert.equal(isParentPasswordNumeric(emptyHintUpdate.nextState), true);
  assert.equal(verifyParentPassword('24680', emptyHintUpdate.nextState), true);
  assert.equal(getEffectiveParentPasswordHint(emptyHintUpdate.nextState), '');
});

test('backup export and preview import preserve custom password hash, numeric flag, and hint', () => {
  const base = createInitialPlayerState();
  const updated = applyParentPasswordChange(base, '778899', '778899', 'счастливые числа');
  assert.equal(updated.ok, true);
  if (!updated.ok) return;

  const json = exportPlayerStateJson(updated.nextState);
  assert.equal(json.includes('778899'), false, 'exported JSON should not store plaintext password');
  const preview = previewPlayerStateJson(json);
  assert.ok(preview);
  assert.equal(verifyParentPassword('778899', preview.state), true);
  assert.equal(isParentPasswordNumeric(preview.state), true);
  assert.equal(getEffectiveParentPasswordHint(preview.state), 'счастливые числа');

  // Old backup missing parentPassword fields still imports cleanly with defaults
  const parsedRaw = JSON.parse(json) as Record<string, unknown>;
  delete parsedRaw.parentPassword;
  delete parsedRaw.parentPasswordHint;
  delete parsedRaw.parentPasswordNumeric;
  const legacyPreview = previewPlayerStateJson(JSON.stringify(parsedRaw));
  assert.ok(legacyPreview);
  assert.equal(verifyParentPassword('091264', legacyPreview.state), true);
  assert.equal(getEffectiveParentPasswordHint(legacyPreview.state), 'кидается сметаной');
});
