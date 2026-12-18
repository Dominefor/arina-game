import test from 'node:test';
import assert from 'node:assert/strict';
import {AudioEngineImpl, computeSfxBaseVolume} from './audioCore';
import type {TrackDefinition, TrackId} from './tracks';

const MOCK_TRACKS: Record<TrackId, TrackDefinition> = {
  hub: {id: 'hub', urls: ['/mock/hub.mp3'], title: 'Hub'},
  wardrobe: {id: 'wardrobe', urls: ['/mock/wardrobe.mp3'], title: 'Wardrobe'},
  'math-forest': {id: 'math-forest', urls: ['/mock/math.mp3'], title: 'Math'},
  boss: {id: 'boss', urls: ['/mock/boss.mp3'], title: 'Boss'},
};

test('computeSfxBaseVolume uses 0.62x multiplier for clear iOS SFX over BGM', () => {
  assert.ok(Math.abs(computeSfxBaseVolume(1) - 0.62) < 1e-6);
  assert.ok(Math.abs(computeSfxBaseVolume(0.75) - 0.465) < 1e-6);
  assert.equal(computeSfxBaseVolume(0), 0.02);
});

test('AudioEngine prevents stale AbortError from clobbering active track status and deduplicates unlockAudio', async () => {
  const prevWindow = (globalThis as {window?: unknown}).window;
  const prevDocument = (globalThis as {document?: unknown}).document;
  const prevAudio = (globalThis as {Audio?: unknown}).Audio;

  let playCalls = 0;
  const deferred: {
    rejectFirst?: (err: Error) => void;
    resolveSecond?: () => void;
  } = {};

  class MockAudio {
    public src = '';
    public loop = false;
    public volume = 1;
    public paused = true;
    public preload = 'auto';
    private listeners = new Map<string, Array<() => void>>();

    setAttribute() {}
    load() {
      // Simulate browser firing pause when switching source
      this.paused = true;
      for (const cb of this.listeners.get('pause') || []) cb();
    }
    addEventListener(type: string, cb: () => void) {
      const list = this.listeners.get(type) || [];
      list.push(cb);
      this.listeners.set(type, list);
    }
    play() {
      playCalls += 1;
      this.paused = false;
      if (playCalls === 1) {
        return new Promise<void>((_, reject) => {
          deferred.rejectFirst = reject;
        });
      }
      return new Promise<void>((resolve) => {
        deferred.resolveSecond = resolve;
      });
    }
    pause() {
      this.paused = true;
      for (const cb of this.listeners.get('pause') || []) cb();
    }
  }

  (globalThis as {window?: unknown}).window = {
    addEventListener: () => {},
    setTimeout: globalThis.setTimeout,
  };
  (globalThis as {document?: unknown}).document = {
    hidden: false,
    addEventListener: () => {},
  };
  (globalThis as {Audio?: unknown}).Audio = MockAudio;

  let engine: AudioEngineImpl | null = null;
  try {
    engine = new AudioEngineImpl(MOCK_TRACKS);
    engine.playTrack('hub');
    assert.equal(playCalls, 1);

    // Unlock while hub play promise is already pending -> should NOT call play() again
    engine.unlockAudio();
    assert.equal(playCalls, 1);

    // Switch immediately to wardrobe before hub resolves
    engine.playTrack('wardrobe');
    assert.equal(playCalls, 2);

    // Wardrobe succeeds first
    deferred.resolveSecond?.();
    await Promise.resolve();
    assert.equal(engine.getStatus().isPlaying, true);
    assert.equal(engine.getStatus().currentTrack, 'wardrobe');

    // Stale hub AbortError rejects afterwards -> MUST NOT overwrite wardrobe's isPlaying: true
    deferred.rejectFirst?.(new Error('AbortError'));
    await Promise.resolve();
    assert.equal(engine.getStatus().isPlaying, true);
    assert.equal(engine.getStatus().needsPrompt, false);

    // Unlock while already playing -> MUST NOT re-trigger play()
    engine.unlockAudio();
    assert.equal(playCalls, 2);
  } finally {
    engine?.dispose();
    (globalThis as {window?: unknown}).window = prevWindow;
    (globalThis as {document?: unknown}).document = prevDocument;
    (globalThis as {Audio?: unknown}).Audio = prevAudio;
  }
});
