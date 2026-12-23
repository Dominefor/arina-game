import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTRO_1_ACTS,
  INTRO_1_DURATION_MS,
  INTRO_2_ACTS,
  INTRO_2_DURATION_MS,
  getActAtTime,
  getDressUpLookIndex,
  sampleSparkFlightPath,
} from './introTimeline';

test('INTRO_1_ACTS cover 0..19000ms continuously with 5 acts', () => {
  assert.equal(INTRO_1_ACTS.length, 5);
  assert.equal(INTRO_1_ACTS[0].startMs, 0);
  assert.equal(INTRO_1_ACTS[INTRO_1_ACTS.length - 1].endMs, INTRO_1_DURATION_MS);
  for (let i = 1; i < INTRO_1_ACTS.length; i++) {
    assert.equal(INTRO_1_ACTS[i].startMs, INTRO_1_ACTS[i - 1].endMs);
  }
  assert.equal(getActAtTime(INTRO_1_ACTS, 0).act.index, 0);
  assert.equal(getActAtTime(INTRO_1_ACTS, 5000).act.index, 1);
  assert.equal(getActAtTime(INTRO_1_ACTS, 9000).act.index, 2);
  assert.equal(getActAtTime(INTRO_1_ACTS, 14000).act.index, 3);
  assert.equal(getActAtTime(INTRO_1_ACTS, 19000).act.index, 4);
  assert.equal(getActAtTime(INTRO_1_ACTS, 19000).localT, 1);
});

test('INTRO_2_ACTS cover 0..13000ms continuously with 4 visual scenes', () => {
  assert.equal(INTRO_2_ACTS.length, 4);
  assert.equal(INTRO_2_ACTS[0].startMs, 0);
  assert.equal(INTRO_2_ACTS[INTRO_2_ACTS.length - 1].endMs, INTRO_2_DURATION_MS);
  for (let i = 1; i < INTRO_2_ACTS.length; i++) {
    assert.equal(INTRO_2_ACTS[i].startMs, INTRO_2_ACTS[i - 1].endMs);
  }
  assert.equal(getActAtTime(INTRO_2_ACTS, 1000).act.index, 0);
  assert.equal(getActAtTime(INTRO_2_ACTS, 4500).act.index, 1);
  assert.equal(getActAtTime(INTRO_2_ACTS, 8000).act.index, 2);
  assert.equal(getActAtTime(INTRO_2_ACTS, 12000).act.index, 3);
});

test('sampleSparkFlightPath stays bounded inside viewport and lands at clearing center', () => {
  for (let i = 0; i <= 20; i++) {
    const pt = sampleSparkFlightPath(i / 20);
    assert.ok(pt.x >= 0 && pt.x <= 1, `x out of bounds: ${pt.x}`);
    assert.ok(pt.y >= 0 && pt.y <= 1, `y out of bounds: ${pt.y}`);
  }
  const end = sampleSparkFlightPath(1);
  assert.ok(Math.abs(end.x - 0.5) < 0.001);
  assert.ok(Math.abs(end.y - 0.56) < 0.001);
});

test('getDressUpLookIndex cycles cleanly across 3 outfits', () => {
  assert.equal(getDressUpLookIndex(0), 0);
  assert.equal(getDressUpLookIndex(0.5), 1);
  assert.equal(getDressUpLookIndex(0.9), 2);
});
