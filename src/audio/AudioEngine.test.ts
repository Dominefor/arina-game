import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AudioEngineImpl,
  computeSfxBaseVolume,
  getDefeatSfxName,
  getPentatonicComboFreq,
  getWeaponHitSfxName,
  pickPitchJitter,
  type SfxName,
} from './audioCore';
import type {TrackDefinition, TrackId} from './tracks';

const MOCK_TRACKS: Record<TrackId, TrackDefinition> = {
  hub: {id: 'hub', urls: ['/mock/hub.mp3'], title: 'Hub'},
  wardrobe: {id: 'wardrobe', urls: ['/mock/wardrobe.mp3'], title: 'Wardrobe'},
  'math-forest': {id: 'math-forest', urls: ['/mock/math.mp3'], title: 'Math'},
  'word-tower': {id: 'word-tower', urls: ['/mock/word-tower.mp3', '/mock/word-tower-1.mp3'], title: 'Word Tower'},
  'focus-labyrinth': {
    id: 'focus-labyrinth',
    urls: ['/mock/focus-labyrinth.mp3', '/mock/focus-labyrinth-1.mp3'],
    title: 'Focus Labyrinth',
  },
  boss: {id: 'boss', urls: ['/mock/boss.mp3'], title: 'Boss'},
};

test('computeSfxBaseVolume uses 0.62x multiplier for clear iOS SFX over BGM', () => {
  assert.ok(Math.abs(computeSfxBaseVolume(1) - 0.62) < 1e-6);
  assert.ok(Math.abs(computeSfxBaseVolume(0.75) - 0.465) < 1e-6);
  assert.equal(computeSfxBaseVolume(0), 0.02);
});

test('pentatonic combo frequency ascends and clamps smoothly', () => {
  const f1 = getPentatonicComboFreq(1);
  const f3 = getPentatonicComboFreq(3);
  const f6 = getPentatonicComboFreq(6);
  const f20 = getPentatonicComboFreq(20);
  assert.ok(f1 < f3 && f3 < f6 && f6 < f20);
  assert.equal(getPentatonicComboFreq(0), f1);
  assert.equal(f20, getPentatonicComboFreq(10));
});

test('pickPitchJitter stays within ±8% bounds', () => {
  assert.ok(Math.abs(pickPitchJitter(() => 0, 0.08) - 0.92) < 1e-6);
  assert.ok(Math.abs(pickPitchJitter(() => 0.5, 0.08) - 1.0) < 1e-6);
  assert.ok(Math.abs(pickPitchJitter(() => 1, 0.08) - 1.08) < 1e-6);
});

test('weapon hit and monster defeat SFX mappers select thematic sounds', () => {
  assert.equal(getWeaponHitSfxName('wand'), 'hitWand');
  assert.equal(getWeaponHitSfxName('diamond_sword'), 'hitSword');
  assert.equal(getWeaponHitSfxName('pickaxe'), 'hitPickaxe');
  assert.equal(getWeaponHitSfxName('lantern'), 'hitLantern');
  assert.equal(getWeaponHitSfxName('bard'), 'hitBard');
  assert.equal(getWeaponHitSfxName(undefined), 'hitWand');

  assert.equal(getDefeatSfxName('slime'), 'defeatSlime');
  assert.equal(getDefeatSfxName('mushroom'), 'defeatSlime');
  assert.equal(getDefeatSfxName('golem'), 'defeatStone');
  assert.equal(getDefeatSfxName('golem_king'), 'defeatStone');
  assert.equal(getDefeatSfxName('ghost'), 'defeatSpirit');
  assert.equal(getDefeatSfxName('shadow_lord'), 'defeatSpirit');
  assert.equal(getDefeatSfxName('wolf'), 'defeatEnemy');
});

test('playSfx schedules all SFX names cleanly with a mocked Web AudioContext', () => {
  const prevWindow = (globalThis as {window?: unknown}).window;
  const prevDocument = (globalThis as {document?: unknown}).document;

  let oscCount = 0;
  let noiseCount = 0;

  class MockAudioParam {
    value = 0;
    setValueAtTime() {}
    exponentialRampToValueAtTime() {}
  }

  class MockAudioContext {
    state = 'running';
    currentTime = 1.0;
    sampleRate = 44100;
    destination = {};
    resume() {
      return Promise.resolve();
    }
    suspend() {
      return Promise.resolve();
    }
    close() {
      return Promise.resolve();
    }
    createOscillator() {
      oscCount += 1;
      return {
        type: 'sine',
        frequency: new MockAudioParam(),
        connect() {},
        start() {},
        stop() {},
      };
    }
    createGain() {
      return {
        gain: new MockAudioParam(),
        connect() {},
      };
    }
    createBiquadFilter() {
      return {
        type: 'bandpass',
        Q: new MockAudioParam(),
        frequency: new MockAudioParam(),
        connect() {},
      };
    }
    createBuffer(_ch: number, len: number) {
      const data = new Float32Array(len);
      return {getChannelData: () => data};
    }
    createBufferSource() {
      noiseCount += 1;
      return {
        buffer: null,
        connect() {},
        start() {},
        stop() {},
      };
    }
  }

  (globalThis as {window?: unknown}).window = {
    AudioContext: MockAudioContext,
    addEventListener: () => {},
  };
  (globalThis as {document?: unknown}).document = {
    hidden: false,
    addEventListener: () => {},
  };

  const engine = new AudioEngineImpl(MOCK_TRACKS);
  const allSfx: SfxName[] = [
    'tap', 'step', 'portal', 'hit', 'hitWand', 'hitSword', 'hitPickaxe', 'hitLantern', 'hitBard',
    'crit', 'superStrike', 'miss', 'shieldBlock', 'defeatEnemy', 'defeatSlime',
    'defeatStone', 'defeatSpirit', 'bossRoar', 'bossAlarm', 'campfireWood', 'pageFlip',
    'brickDrop', 'brickPlace', 'brickWobble', 'owlHoot', 'chest', 'chestCrack',
    'chestOpen', 'equipItem', 'diamond', 'pet', 'victory', 'brushFill', 'gemFind',
    'splash', 'ropeBounce', 'ruleBell', 'foamPlop',
  ];

  try {
    for (const sfx of allSfx) {
      engine.playSfx(sfx, 4);
    }
    assert.ok(oscCount >= allSfx.length);
    assert.ok(noiseCount > 10);
  } finally {
    engine.dispose();
    (globalThis as {window?: unknown}).window = prevWindow;
    (globalThis as {document?: unknown}).document = prevDocument;
  }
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

test('setTempMusicMuted pauses only BGM without suspending AudioContext and blocks auto-resume until unmuted', async () => {
  const prevWindow = (globalThis as {window?: unknown}).window;
  const prevDocument = (globalThis as {document?: unknown}).document;
  const prevAudio = (globalThis as {Audio?: unknown}).Audio;

  let playCalls = 0;
  let loadCalls = 0;
  let suspendCalls = 0;
  const visibilityListeners: Array<() => void> = [];

  class MockAudioParam {
    value = 0;
    setValueAtTime() {}
    exponentialRampToValueAtTime() {}
  }

  class MockAudioContext {
    state = 'running';
    currentTime = 0.5;
    destination = {};
    resume() {
      this.state = 'running';
      return Promise.resolve();
    }
    suspend() {
      suspendCalls += 1;
      this.state = 'suspended';
      return Promise.resolve();
    }
    createOscillator() {
      return {
        type: 'sine',
        frequency: new MockAudioParam(),
        connect() {},
        start() {},
        stop() {},
      };
    }
    createGain() {
      return {gain: new MockAudioParam(), connect() {}};
    }
  }

  let audioInst: MockAudio | null = null;
  class MockAudio {
    public src = '';
    public loop = false;
    public volume = 1;
    public paused = true;
    public currentTime = 0;
    public preload = 'auto';
    private listeners = new Map<string, Array<() => void>>();

    constructor() {
      audioInst = this;
    }
    setAttribute() {}
    load() {
      loadCalls += 1;
      this.paused = true;
    }
    addEventListener(type: string, cb: () => void) {
      const list = this.listeners.get(type) || [];
      list.push(cb);
      this.listeners.set(type, list);
    }
    play() {
      playCalls += 1;
      this.paused = false;
      for (const cb of this.listeners.get('playing') || []) cb();
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
      for (const cb of this.listeners.get('pause') || []) cb();
    }
  }

  const docObj = {
    hidden: false,
    addEventListener(type: string, cb: () => void) {
      if (type === 'visibilitychange') visibilityListeners.push(cb);
    },
  };

  (globalThis as {window?: unknown}).window = {
    AudioContext: MockAudioContext,
    addEventListener: () => {},
    setTimeout: globalThis.setTimeout,
  };
  (globalThis as {document?: unknown}).document = docObj;
  (globalThis as {Audio?: unknown}).Audio = MockAudio;

  let engine: AudioEngineImpl | null = null;
  try {
    engine = new AudioEngineImpl(MOCK_TRACKS);
    engine.playTrack('hub');
    await Promise.resolve();
    assert.equal(playCalls, 1);
    assert.equal(loadCalls, 1);
    assert.equal(engine.getStatus().isPlaying, true);
    audioInst!.currentTime = 42.5;

    // Entering Guitar: pause ONLY bgmAudio, keep AudioContext running and currentTime/currentTrack intact
    engine.setTempMusicMuted(true);
    assert.equal(engine.isTempMusicMuted(), true);
    assert.equal(audioInst!.paused, true);
    assert.equal(audioInst!.currentTime, 42.5);
    assert.equal(suspendCalls, 0);
    assert.equal(engine.getStatus().isPlaying, false);
    assert.equal(engine.getStatus().needsPrompt, false);
    assert.equal(engine.getStatus().currentTrack, 'hub');

    // First tap / unlockAudio or tab visibilitychange MUST NOT restart BGM while temp-muted
    engine.unlockAudio();
    docObj.hidden = false;
    for (const cb of visibilityListeners) cb();
    assert.equal(playCalls, 1);
    assert.equal(audioInst!.paused, true);

    // Track switch while muted stores next track without starting playback
    engine.playTrack('wardrobe');
    assert.equal(engine.getStatus().currentTrack, 'wardrobe');
    assert.equal(playCalls, 1);
    assert.equal(audioInst!.paused, true);

    // Restore back to hub before unmuting to also verify seamless resume without reload
    engine.playTrack('hub');
    assert.equal(playCalls, 1);

    // Leaving Guitar: unmuting resumes BGM cleanly from preserved position without reloading
    engine.setTempMusicMuted(false);
    await Promise.resolve();
    assert.equal(engine.isTempMusicMuted(), false);
    assert.equal(playCalls, 2);
    assert.equal(loadCalls, 1);
    assert.equal(audioInst!.currentTime, 42.5);
    assert.equal(engine.getStatus().isPlaying, true);
    assert.equal(engine.getStatus().currentTrack, 'hub');

    // Verify switching track while muted then unmuting loads & plays the new track
    engine.setTempMusicMuted(true);
    engine.playTrack('word-tower');
    assert.equal(playCalls, 2);
    engine.setTempMusicMuted(false);
    await Promise.resolve();
    assert.equal(playCalls, 3);
    assert.equal(loadCalls, 2);
    assert.equal(engine.getStatus().currentTrack, 'word-tower');
    assert.equal(engine.getStatus().isPlaying, true);
  } finally {
    engine?.dispose();
    (globalThis as {window?: unknown}).window = prevWindow;
    (globalThis as {document?: unknown}).document = prevDocument;
    (globalThis as {Audio?: unknown}).Audio = prevAudio;
  }
});

