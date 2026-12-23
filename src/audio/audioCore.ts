import type {TrackDefinition, TrackId} from './tracks';
import type {AudioSettings, WeaponEffectKind} from '../types/game';
import type {MonsterArchetype} from '../games/math-forest/content/monsterTypes';

export type SfxName =
  | 'tap'
  | 'step'
  | 'portal'
  | 'hit'
  | 'hitWand'
  | 'hitSword'
  | 'hitPickaxe'
  | 'hitLantern'
  | 'hitBard'
  | 'crit'
  | 'superStrike'
  | 'miss'
  | 'shieldBlock'
  | 'defeatEnemy'
  | 'defeatSlime'
  | 'defeatStone'
  | 'defeatSpirit'
  | 'bossRoar'
  | 'bossAlarm'
  | 'campfireWood'
  | 'pageFlip'
  | 'brickDrop'
  | 'brickPlace'
  | 'brickWobble'
  | 'owlHoot'
  | 'chest'
  | 'chestCrack'
  | 'chestOpen'
  | 'equipItem'
  | 'diamond'
  | 'pet'
  | 'victory'
  | 'brushFill'
  | 'gemFind'
  | 'splash'
  | 'ropeBounce'
  | 'ruleBell'
  | 'foamPlop'
  | 'creatureFrog'
  | 'creatureUfo'
  | 'creatureSpider'
  | 'creatureBird'
  | 'creatureDragon'
  | 'creatureChime'
  | 'introHarp'
  | 'shadowHorn'
  | 'sparkFlight'
  | 'sparkSpiral'
  | 'logoFanfare'
  | 'slimePop'
  | 'thunder'
  | 'quake'
  | 'iceCrack'
  | 'fogWhoosh'
  | 'shuffleTick'
  | 'veilPop';

export const PENTATONIC_COMBO_FREQS = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0, // A5
  1046.5, // C6
  1174.66, // D6
  1318.51, // E6
  1567.98, // G6
  1760.0, // A6
] as const;

export function getPentatonicComboFreq(comboCount: number): number {
  const idx = Math.max(0, Math.min(PENTATONIC_COMBO_FREQS.length - 1, Math.floor(comboCount) - 1));
  return PENTATONIC_COMBO_FREQS[idx];
}

export function pickPitchJitter(rng: () => number = Math.random, spread = 0.08): number {
  return 1 + (rng() * 2 - 1) * spread;
}

export function getWeaponHitSfxName(weaponEffect?: WeaponEffectKind): SfxName {
  switch (weaponEffect) {
    case 'diamond_sword':
      return 'hitSword';
    case 'pickaxe':
      return 'hitPickaxe';
    case 'lantern':
      return 'hitLantern';
    case 'bard':
      return 'hitBard';
    case 'wand':
    default:
      return 'hitWand';
  }
}

export function getDefeatSfxName(kind?: MonsterArchetype): SfxName {
  switch (kind) {
    case 'slime':
    case 'mushroom':
    case 'slime_boss':
      return 'defeatSlime';
    case 'golem':
    case 'cactus':
    case 'beetle':
    case 'crab':
    case 'golem_king':
    case 'titan_boss':
    case 'mammoth_boss':
      return 'defeatStone';
    case 'ghost':
    case 'fox_spirit':
    case 'bat':
    case 'moth_boss':
    case 'shadow_lord':
      return 'defeatSpirit';
    default:
      return 'defeatEnemy';
  }
}

export interface AudioPlaybackStatus {
  unlocked: boolean;
  isPlaying: boolean;
  needsPrompt: boolean;
  currentTrack: TrackId | null;
}

export function computeSfxBaseVolume(sfxVolume: number): number {
  return Math.max(0.02, sfxVolume * 0.62);
}

export class AudioEngineImpl {
  private readonly tracks: Record<TrackId, TrackDefinition>;
  private ctx: AudioContext | null = null;
  private unlocked = false;
  private settings: AudioSettings = {
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 0.45,
    sfxVolume: 0.75,
  };
  private currentTrack: TrackId | null = null;
  private currentTrackUrl: string | null = null;
  private pendingPlayUrl: string | null = null;
  private isSwitchingTrack = false;
  private bgPreloadStarted = false;
  private bgPreloadTimer: ReturnType<typeof setTimeout> | null = null;
  private trackIndices: Record<TrackId, number> = {
    hub: 0,
    wardrobe: 0,
    'math-forest': 0,
    'word-tower': 0,
    'focus-labyrinth': 0,
    boss: 0,
  };
  private bgmAudio: HTMLAudioElement | null = null;
  private isPlayingMusic = false;
  private isHidden = false;
  private tempMusicMuted = false;
  private initializedListeners = false;
  private noiseBuffer: AudioBuffer | null = null;
  private lastVariantMap: Partial<Record<SfxName, number>> = {};
  private listeners = new Set<(status: AudioPlaybackStatus) => void>();

  private nextTimbreVariant(name: SfxName, count = 3): number {
    const prev = this.lastVariantMap[name];
    const candidates: number[] = [];
    for (let i = 0; i < count; i++) {
      if (i !== prev) candidates.push(i);
    }
    const picked = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
    this.lastVariantMap[name] = picked;
    return picked;
  }

  constructor(tracks: Record<TrackId, TrackDefinition>) {
    this.tracks = tracks;
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      this.bindLifecycle();
    }
  }

  public dispose(): void {
    if (this.bgPreloadTimer !== null) {
      clearTimeout(this.bgPreloadTimer);
      this.bgPreloadTimer = null;
    }
    this.pausePlayback();
  }

  public getStatus(): AudioPlaybackStatus {
    return {
      unlocked: this.unlocked,
      isPlaying: this.isPlayingMusic,
      needsPrompt: this.settings.musicEnabled && !this.isPlayingMusic && !this.tempMusicMuted,
      currentTrack: this.currentTrack,
    };
  }

  public isTempMusicMuted(): boolean {
    return this.tempMusicMuted;
  }

  public subscribeStatus(cb: (status: AudioPlaybackStatus) => void): () => void {
    this.listeners.add(cb);
    cb(this.getStatus());
    return () => {
      this.listeners.delete(cb);
    };
  }

  private emitStatus(): void {
    const snap = this.getStatus();
    for (const cb of this.listeners) {
      cb(snap);
    }
  }

  private scheduleBackgroundPreload(): void {
    if (this.bgPreloadStarted || typeof window === 'undefined' || typeof fetch === 'undefined') {
      return;
    }
    this.bgPreloadStarted = true;

    const orderedTrackIds: TrackId[] = [
      'wardrobe',
      'math-forest',
      'word-tower',
      'focus-labyrinth',
      'boss',
      'hub',
    ];
    const urls: string[] = [];
    for (const id of orderedTrackIds) {
      for (const u of this.tracks[id].urls) {
        if (u && u !== this.currentTrackUrl && !urls.includes(u)) {
          urls.push(u);
        }
      }
    }
    if (urls.length === 0) return;

    let idx = 0;
    const step = () => {
      this.bgPreloadTimer = null;
      if (typeof window === 'undefined' || idx >= urls.length) return;
      const nextUrl = urls[idx++];
      try {
        fetch(nextUrl, {cache: 'force-cache', priority: 'low'} as RequestInit)
          .catch(() => {})
          .finally(() => {
            if (idx < urls.length && typeof window !== 'undefined') {
              this.bgPreloadTimer = setTimeout(step, 1400);
            }
          });
      } catch {
        if (idx < urls.length && typeof window !== 'undefined') {
          this.bgPreloadTimer = setTimeout(step, 1400);
        }
      }
    };

    const ric = (
      window as unknown as {
        requestIdleCallback?: (cb: () => void, opts?: {timeout: number}) => void;
      }
    ).requestIdleCallback;
    if (typeof ric === 'function') {
      ric(() => {
        if (typeof window !== 'undefined') {
          this.bgPreloadTimer = setTimeout(step, 900);
        }
      }, {timeout: 3000});
    } else {
      this.bgPreloadTimer = setTimeout(step, 1200);
    }
  }

  private ensureBgmAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (this.bgmAudio) return this.bgmAudio;

    const audio = new Audio();
    audio.preload = 'auto';
    audio.setAttribute('playsinline', 'true');
    audio.setAttribute('webkit-playsinline', 'true');
    audio.volume = Math.max(0, Math.min(1, this.settings.musicVolume));

    audio.addEventListener('playing', () => {
      this.unlocked = true;
      this.isPlayingMusic = true;
      if (this.pendingPlayUrl === this.currentTrackUrl) {
        this.pendingPlayUrl = null;
      }
      this.emitStatus();
      this.scheduleBackgroundPreload();
    });

    audio.addEventListener('pause', () => {
      if (
        this.isSwitchingTrack ||
        (this.pendingPlayUrl !== null && this.pendingPlayUrl === this.currentTrackUrl)
      ) {
        return;
      }
      this.isPlayingMusic = false;
      this.emitStatus();
    });

    audio.addEventListener('ended', () => {
      if (this.bgmAudio !== audio || !this.currentTrack) return;
      const track = this.tracks[this.currentTrack];
      if (!track || track.urls.length === 0) return;
      this.trackIndices[this.currentTrack] =
        (this.trackIndices[this.currentTrack] + 1) % track.urls.length;
      if (this.settings.musicEnabled && !this.isHidden && !this.tempMusicMuted) {
        this.startTrackInternal(this.currentTrack);
      }
    });

    audio.addEventListener('error', () => {
      if (this.bgmAudio !== audio || !this.currentTrack) return;
      const track = this.tracks[this.currentTrack];
      if (track && track.urls.length > 1) {
        const nextIdx = (this.trackIndices[this.currentTrack] + 1) % track.urls.length;
        if (nextIdx !== this.trackIndices[this.currentTrack]) {
          this.trackIndices[this.currentTrack] = nextIdx;
          this.startTrackInternal(this.currentTrack);
        }
      }
    });

    this.bgmAudio = audio;
    return audio;
  }

  private bindLifecycle(): void {
    if (this.initializedListeners) return;
    this.initializedListeners = true;

    const unlock = () => {
      this.unlockAudio();
    };
    window.addEventListener('click', unlock, {passive: true});
    window.addEventListener('touchend', unlock, {passive: true});
    window.addEventListener('pointerdown', unlock, {passive: true});
    window.addEventListener('keydown', unlock, {passive: true});

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.isHidden = true;
        this.pausePlayback();
      } else {
        this.isHidden = false;
        this.resumeAudioContext();
        if (this.settings.musicEnabled && this.currentTrack && !this.tempMusicMuted) {
          this.attemptPlayBgm();
        }
      }
    });
  }

  private ensurePlaybackAudioSession(): void {
    if (typeof navigator !== 'undefined' && 'audioSession' in navigator) {
      try {
        (navigator as unknown as {audioSession: {type: string}}).audioSession.type = 'playback';
      } catch {
        // Ignore on unsupported browsers
      }
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    this.ensurePlaybackAudioSession();
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          return null;
        }
      }
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
    if (this.noiseBuffer) return this.noiseBuffer;
    try {
      const sampleRate = ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.6);
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
      return buffer;
    } catch {
      return null;
    }
  }

  private async resumeAudioContext(): Promise<void> {
    this.ensurePlaybackAudioSession();
    const ctx = this.getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore
      }
    }
  }

  private attemptPlayBgm(): void {
    const audio = this.ensureBgmAudio();
    if (!audio || !this.settings.musicEnabled || this.isHidden || this.tempMusicMuted) return;
    if (!this.currentTrack) {
      this.currentTrack = 'hub';
    }
    const track = this.tracks[this.currentTrack];
    if (!track || track.urls.length === 0) return;
    const idx = this.trackIndices[this.currentTrack] % track.urls.length;
    const targetUrl = track.urls[idx];

    if (this.currentTrackUrl !== targetUrl) {
      this.isSwitchingTrack = true;
      this.pendingPlayUrl = targetUrl;
      this.currentTrackUrl = targetUrl;
      audio.src = targetUrl;
      audio.load();
      this.isSwitchingTrack = false;
    } else {
      this.pendingPlayUrl = targetUrl;
    }
    audio.loop = track.urls.length === 1;
    audio.volume = Math.max(0, Math.min(1, this.settings.musicVolume));

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (this.currentTrackUrl !== targetUrl) return;
          if (this.pendingPlayUrl === targetUrl) {
            this.pendingPlayUrl = null;
          }
          this.unlocked = true;
          this.isPlayingMusic = true;
          this.emitStatus();
          this.scheduleBackgroundPreload();
        })
        .catch(() => {
          if (this.currentTrackUrl !== targetUrl) return;
          if (this.pendingPlayUrl === targetUrl) {
            this.pendingPlayUrl = null;
          }
          this.isPlayingMusic = false;
          this.emitStatus();
        });
    }
  }

  public unlockAudio(): void {
    const ctx = this.getContext();
    if (ctx) {
      try {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        gain.gain.value = 0.0001;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.015);
      } catch {
        // Ignore
      }
    }

    if (this.settings.musicEnabled && !this.isHidden && !this.tempMusicMuted) {
      const audio = this.ensureBgmAudio();
      if (audio) {
        if (!audio.src && !this.currentTrack) {
          this.currentTrack = 'hub';
        }
        if (
          this.isPlayingMusic ||
          (this.pendingPlayUrl !== null && this.pendingPlayUrl === this.currentTrackUrl) ||
          !audio.paused
        ) {
          return;
        }
        this.attemptPlayBgm();
      }
    } else {
      this.unlocked = true;
      this.emitStatus();
    }
  }

  public setTempMusicMuted(muted: boolean): void {
    this.tempMusicMuted = muted;
    if (muted) {
      this.pendingPlayUrl = null;
      this.isSwitchingTrack = false;
      if (this.bgmAudio) {
        try {
          this.bgmAudio.pause();
        } catch {
          // Ignore
        }
      }
      this.isPlayingMusic = false;
      this.emitStatus();
      return;
    }

    if (this.settings.musicEnabled && !this.isHidden && this.currentTrack) {
      this.attemptPlayBgm();
    }
    this.emitStatus();
  }

  public updateSettings(next: AudioSettings): void {
    const musicWasEnabled = this.settings.musicEnabled;
    this.settings = {...next};

    const audio = this.bgmAudio;
    if (audio) {
      audio.volume = Math.max(0, Math.min(1, next.musicVolume));
    }

    if (!next.musicEnabled) {
      this.pausePlayback();
      this.emitStatus();
    } else if (
      (!musicWasEnabled || !this.isPlayingMusic) &&
      this.currentTrack &&
      !this.isHidden &&
      !this.tempMusicMuted
    ) {
      this.attemptPlayBgm();
    } else {
      this.emitStatus();
    }
  }

  public playTrack(trackId: TrackId): void {
    const trackChanged = this.currentTrack !== trackId;
    this.currentTrack = trackId;
    if (!this.settings.musicEnabled || this.isHidden || this.tempMusicMuted) {
      this.emitStatus();
      return;
    }
    if (!trackChanged && this.bgmAudio && !this.bgmAudio.paused) {
      return;
    }
    this.startTrackInternal(trackId);
  }

  private pausePlayback(): void {
    this.pendingPlayUrl = null;
    this.isSwitchingTrack = false;
    if (this.bgmAudio) {
      try {
        this.bgmAudio.pause();
      } catch {
        // Ignore
      }
    }
    this.isPlayingMusic = false;
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
    this.emitStatus();
  }

  private startTrackInternal(trackId: TrackId): void {
    if (typeof window === 'undefined') return;
    const track = this.tracks[trackId];
    if (!track || track.urls.length === 0) return;

    const audio = this.ensureBgmAudio();
    if (!audio) return;

    const idx = this.trackIndices[trackId] % track.urls.length;
    const url = track.urls[idx];
    this.currentTrack = trackId;
    audio.loop = track.urls.length === 1;
    audio.volume = Math.max(0, Math.min(1, this.settings.musicVolume));

    if (this.currentTrackUrl !== url) {
      this.isSwitchingTrack = true;
      this.pendingPlayUrl = url;
      this.currentTrackUrl = url;
      audio.src = url;
      audio.load();
      this.isSwitchingTrack = false;
    }

    this.attemptPlayBgm();
  }

  public playSfx(name: SfxName, comboCount = 1): void {
    if (!this.settings.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const vol = computeSfxBaseVolume(this.settings.sfxVolume);
    const now = ctx.currentTime;

    const playTone = (
      freqStart: number,
      freqEnd: number,
      duration: number,
      type: OscillatorType = 'sine',
      delay = 0,
      gainScale = 1
    ) => {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(30, freqStart), now + delay);
        if (freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(
            Math.max(30, freqEnd),
            now + delay + duration
          );
        }
        gain.gain.setValueAtTime(0.001, now + delay);
        gain.gain.exponentialRampToValueAtTime(
          Math.max(0.002, vol * gainScale),
          now + delay + 0.012
        );
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + duration + 0.025);
      } catch {
        // Ignore audio scheduling errors
      }
    };

    const playNoiseBurst = (
      filterFreqStart: number,
      filterFreqEnd: number,
      duration: number,
      filterType: BiquadFilterType = 'bandpass',
      delay = 0,
      gainScale = 0.8,
      qValue = 1.6
    ) => {
      const buf = this.getNoiseBuffer(ctx);
      if (!buf) return;
      try {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = filterType;
        filter.Q.value = qValue;
        filter.frequency.setValueAtTime(Math.max(60, filterFreqStart), now + delay);
        if (filterFreqEnd !== filterFreqStart) {
          filter.frequency.exponentialRampToValueAtTime(
            Math.max(60, filterFreqEnd),
            now + delay + duration
          );
        }
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now + delay);
        gain.gain.exponentialRampToValueAtTime(
          Math.max(0.002, vol * gainScale),
          now + delay + 0.01
        );
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(now + delay);
        src.stop(now + delay + duration + 0.025);
      } catch {
        // Ignore noise scheduling errors
      }
    };

    const playComboChime = (delay = 0.04, gainScale = 0.52) => {
      if (comboCount < 1) return;
      const baseNote = getPentatonicComboFreq(comboCount);
      playTone(baseNote, baseNote * 1.015, 0.16, 'triangle', delay, gainScale);
      if (comboCount >= 3) {
        playTone(baseNote * 1.5, baseNote * 1.52, 0.18, 'sine', delay + 0.035, gainScale * 0.72);
      }
    };

    const jitter = () => pickPitchJitter(Math.random, 0.08);

    switch (name) {
      case 'tap': {
        const v = this.nextTimbreVariant('tap', 3);
        const j = jitter();
        const waves: OscillatorType[] = ['sine', 'triangle', 'sine'];
        const f0 = (v === 2 ? 680 : 610) * j;
        playTone(f0, f0 * 1.32, 0.048, waves[v], 0, 0.42);
        if (v === 1) {
          playTone(f0 * 1.5, f0 * 1.75, 0.035, 'sine', 0.01, 0.22);
        }
        break;
      }
      case 'step': {
        const v = this.nextTimbreVariant('step', 3);
        const j = jitter();
        playNoiseBurst((380 + v * 70) * j, 160 * j, 0.048, 'lowpass', 0, 0.26);
        playTone((132 + v * 12) * j, 78 * j, 0.05, v === 2 ? 'sine' : 'triangle', 0, 0.34);
        break;
      }
      case 'portal':
        playNoiseBurst(880, 2600, 0.26, 'bandpass', 0, 0.36);
        playTone(330, 660, 0.2, 'triangle', 0, 0.72);
        playTone(495, 990, 0.25, 'sine', 0.06, 0.75);
        playTone(740, 1480, 0.22, 'sine', 0.11, 0.45);
        break;
      case 'hit':
      case 'hitWand': {
        const v = this.nextTimbreVariant('hitWand', 3);
        const j = jitter();
        const shimmerWave: OscillatorType = v === 1 ? 'triangle' : 'sine';
        playNoiseBurst(2600 * j, 1100 * j, 0.11, 'bandpass', 0, 0.55, 2.2);
        playTone(185 * j, 75 * j, 0.11, 'triangle', 0, 0.75);
        playTone((640 + v * 45) * j, (1080 + v * 65) * j, 0.14, shimmerWave, 0.02, 0.72);
        playTone(1320 * j, 1760 * j, 0.14, 'sine', 0.05, 0.45);
        playComboChime(0.04, 0.52);
        break;
      }
      case 'hitSword': {
        const v = this.nextTimbreVariant('hitSword', 3);
        const j = jitter();
        playNoiseBurst(3800 * j, 900 * j, 0.12, 'highpass', 0, 0.78, 1.4);
        playTone((165 + v * 12) * j, 52 * j, 0.13, 'sawtooth', 0.01, 0.78);
        playTone(980 * j, 1480 * j, 0.1, 'triangle', 0.015, 0.65);
        playTone(1540 * j, 1120 * j, 0.11, 'sine', 0.025, 0.48);
        playComboChime(0.045, 0.55);
        break;
      }
      case 'hitPickaxe': {
        const v = this.nextTimbreVariant('hitPickaxe', 3);
        const j = jitter();
        playNoiseBurst(1600 * j, 360 * j, 0.14, 'bandpass', 0, 0.9, 1.8);
        playTone((142 + v * 10) * j, 46 * j, 0.15, 'triangle', 0, 0.98);
        playTone(740 * j, 490 * j, 0.09, 'square', 0.015, 0.36);
        playTone(1240 * j, 1660 * j, 0.12, 'sine', 0.05, 0.46);
        playComboChime(0.05, 0.52);
        break;
      }
      case 'hitLantern': {
        const v = this.nextTimbreVariant('hitLantern', 3);
        const j = jitter();
        playNoiseBurst(520 * j, 1650 * j, 0.15, 'bandpass', 0, 0.62, 1.2);
        playTone((220 + v * 15) * j, 110 * j, 0.13, 'sine', 0, 0.78);
        playTone(587 * j, 880 * j, 0.16, 'triangle', 0.025, 0.66);
        playComboChime(0.045, 0.55);
        break;
      }
      case 'hitBard': {
        const v = this.nextTimbreVariant('hitBard', 3);
        const j = jitter();
        const root = (v === 1 ? 392 : v === 2 ? 440 : 330) * j;
        const fifth = root * 1.498;
        const third = root * 1.26;
        const octave = root * 2;
        playNoiseBurst(1800 * j, 900 * j, 0.08, 'bandpass', 0, 0.28, 1.6);
        playTone(root, root * 0.99, 0.26, 'triangle', 0, 0.72);
        playTone(third, third * 0.99, 0.26, 'triangle', 0.028, 0.66);
        playTone(fifth, fifth * 0.99, 0.28, 'sine', 0.056, 0.64);
        playTone(octave, octave * 1.01, 0.24, 'sine', 0.084, 0.48);
        playComboChime(0.06, 0.55);
        break;
      }
      case 'crit': {
        const j = jitter();
        playNoiseBurst(3400 * j, 950 * j, 0.16, 'highpass', 0, 0.82);
        playTone(195 * j, 52 * j, 0.16, 'sawtooth', 0.015, 0.68);
        playTone(659 * j, 987 * j, 0.14, 'triangle', 0.03, 0.85);
        playTone(987 * j, 1318 * j, 0.21, 'sine', 0.07, 0.95);
        playComboChime(0.08, 0.62);
        break;
      }
      case 'superStrike':
        playNoiseBurst(600, 4200, 0.18, 'bandpass', 0, 0.85);
        playNoiseBurst(1600, 220, 0.28, 'lowpass', 0.12, 0.95);
        playTone(140, 38, 0.28, 'sawtooth', 0.12, 0.85);
        playTone(523, 1046, 0.22, 'triangle', 0.06, 0.85);
        playTone(784, 1568, 0.26, 'sine', 0.14, 0.9);
        playTone(1046, 2093, 0.3, 'sine', 0.2, 0.85);
        break;
      case 'defeatEnemy':
        playNoiseBurst(1400, 320, 0.18, 'bandpass', 0, 0.62);
        playTone(587, 880, 0.14, 'triangle', 0.04, 0.82);
        playTone(880, 1175, 0.22, 'sine', 0.11, 0.88);
        break;
      case 'defeatSlime':
        playNoiseBurst(900, 2200, 0.1, 'bandpass', 0.02, 0.48, 2.4);
        playTone(230, 560, 0.12, 'sine', 0, 0.82);
        playTone(370, 820, 0.13, 'sine', 0.07, 0.78);
        playTone(620, 1080, 0.12, 'triangle', 0.14, 0.55);
        break;
      case 'defeatStone':
        playNoiseBurst(1300, 240, 0.22, 'lowpass', 0, 0.85, 1.3);
        playNoiseBurst(900, 180, 0.18, 'bandpass', 0.09, 0.65, 1.8);
        playTone(185, 70, 0.12, 'triangle', 0, 0.9);
        playTone(145, 55, 0.14, 'triangle', 0.08, 0.75);
        playTone(440, 587, 0.15, 'sine', 0.15, 0.55);
        break;
      case 'defeatSpirit':
        playNoiseBurst(1500, 3800, 0.22, 'bandpass', 0, 0.5, 2.6);
        playTone(988, 1480, 0.16, 'sine', 0.03, 0.72);
        playTone(1318, 1976, 0.24, 'sine', 0.09, 0.68);
        break;
      case 'bossRoar':
        playNoiseBurst(450, 120, 0.38, 'lowpass', 0, 0.95);
        playTone(125, 62, 0.36, 'sawtooth', 0, 0.85);
        playTone(185, 92, 0.32, 'triangle', 0.05, 0.75);
        break;
      case 'bossAlarm':
        // Velvet 2-tone forest horn (D3 -> A3) with warm brass harmonics
        playNoiseBurst(380, 920, 0.28, 'bandpass', 0, 0.38, 1.4);
        playTone(146.83, 152, 0.22, 'sawtooth', 0, 0.58);
        playTone(293.66, 296, 0.22, 'triangle', 0, 0.65);
        playTone(220.0, 224, 0.34, 'sawtooth', 0.2, 0.62);
        playTone(440.0, 444, 0.34, 'triangle', 0.2, 0.72);
        break;
      case 'campfireWood':
        // Warm log thump + soft crackle pops + glowing flame burst
        playTone(145, 66, 0.14, 'triangle', 0, 0.85);
        playNoiseBurst(1800, 3400, 0.045, 'bandpass', 0.05, 0.45, 3.2);
        playNoiseBurst(2400, 4200, 0.04, 'highpass', 0.11, 0.42, 3.0);
        playNoiseBurst(320, 1250, 0.24, 'bandpass', 0.06, 0.55, 1.1);
        playTone(523.25, 659.25, 0.18, 'sine', 0.12, 0.68);
        playTone(783.99, 1046.5, 0.22, 'sine', 0.18, 0.62);
        break;
      case 'pageFlip':
        playNoiseBurst(2200, 4400, 0.085, 'bandpass', 0, 0.42, 1.8);
        playTone(420, 560, 0.05, 'sine', 0.015, 0.24);
        break;
      case 'brickDrop':
      case 'brickPlace': {
        const v = this.nextTimbreVariant('brickDrop', 3);
        const j = jitter();
        playNoiseBurst((900 + v * 150) * j, 320 * j, 0.08, 'lowpass', 0, 0.55);
        playTone((195 + v * 16) * j, 92 * j, 0.1, 'triangle', 0, 0.85);
        playTone((520 + v * 35) * j, (760 + v * 45) * j, 0.09, 'sine', 0.035, 0.62);
        if (comboCount >= 2) {
          playComboChime(0.05, 0.48);
        }
        break;
      }
      case 'brickWobble':
        playTone(230, 390, 0.1, 'triangle', 0, 0.72);
        playTone(390, 200, 0.12, 'triangle', 0.09, 0.65);
        playTone(200, 310, 0.12, 'sine', 0.19, 0.5);
        break;
      case 'owlHoot':
        // Soft fairytale owl "у-гу!" two-note flute sine
        playTone(784, 735, 0.11, 'sine', 0, 0.68);
        playTone(659, 608, 0.21, 'sine', 0.14, 0.75);
        break;
      case 'shieldBlock':
        playNoiseBurst(2800, 1400, 0.1, 'bandpass', 0, 0.65);
        playTone(920, 580, 0.16, 'triangle', 0, 0.9);
        playTone(1380, 820, 0.18, 'sine', 0.02, 0.7);
        break;
      case 'miss': {
        const v = this.nextTimbreVariant('miss', 2);
        const j = jitter();
        playNoiseBurst((500 + v * 60) * j, 160 * j, 0.15, 'lowpass', 0, 0.52);
        playTone((228 + v * 16) * j, 115 * j, 0.21, 'triangle', 0, 0.72);
        break;
      }
      case 'chestCrack': {
        const j = jitter();
        playNoiseBurst(2100 * j, 820 * j, 0.095, 'bandpass', 0, 0.68, 2.0);
        playTone(460 * j, 290 * j, 0.11, 'triangle', 0, 0.8);
        playTone(740 * j, 920 * j, 0.09, 'sine', 0.04, 0.45);
        break;
      }
      case 'chest':
      case 'chestOpen':
        playNoiseBurst(1800, 4400, 0.18, 'highpass', 0.04, 0.48);
        playTone(523.25, 659.25, 0.13, 'triangle', 0, 0.82);
        playTone(659.25, 783.99, 0.13, 'triangle', 0.08, 0.86);
        playTone(783.99, 1046.5, 0.22, 'sine', 0.16, 0.92);
        playTone(1318.51, 1567.98, 0.26, 'sine', 0.24, 0.78);
        break;
      case 'equipItem':
        playTone(659.25, 783.99, 0.09, 'sine', 0, 0.65);
        playTone(830.61, 987.77, 0.09, 'sine', 0.055, 0.7);
        playTone(987.77, 1318.51, 0.16, 'triangle', 0.11, 0.75);
        break;
      case 'diamond':
        playTone(1046, 1568, 0.12, 'sine', 0, 0.75);
        playTone(1318, 2093, 0.18, 'sine', 0.05, 0.75);
        break;
      case 'pet':
        playTone(680, 960, 0.09, 'sine', 0, 0.65);
        playTone(880, 1180, 0.11, 'sine', 0.08, 0.65);
        break;
      case 'victory':
        playNoiseBurst(2200, 4800, 0.25, 'highpass', 0.22, 0.4);
        [523, 659, 784, 1046].forEach((f, idx) => {
          playTone(f, f * 1.02, 0.22, 'triangle', idx * 0.09, 0.85);
        });
        break;
      case 'brushFill': {
        const j = jitter();
        playNoiseBurst(1600 * j, 3400 * j, 0.075, 'bandpass', 0, 0.36, 2.2);
        playTone(540 * j, 820 * j, 0.095, 'sine', 0, 0.48);
        playTone(980 * j, 1280 * j, 0.11, 'triangle', 0.025, 0.26);
        break;
      }
      case 'gemFind': {
        playNoiseBurst(2400, 5200, 0.22, 'bandpass', 0.05, 0.34, 2.8);
        [784, 1046.5, 1318.5, 1568, 2093].forEach((f, idx) => {
          playTone(f, f * 1.01, 0.24, idx % 2 === 0 ? 'sine' : 'triangle', idx * 0.065, 0.62);
        });
        break;
      }
      case 'splash': {
        const j = jitter();
        playNoiseBurst(1200 * j, 3600 * j, 0.16, 'bandpass', 0, 0.56, 1.5);
        playNoiseBurst(2600 * j, 900 * j, 0.14, 'highpass', 0.04, 0.38, 1.2);
        playTone(420 * j, 760 * j, 0.09, 'sine', 0, 0.55);
        playTone(640 * j, 980 * j, 0.08, 'triangle', 0.05, 0.4);
        playComboChime(0.06, 0.48);
        break;
      }
      case 'ropeBounce': {
        const j = jitter();
        playNoiseBurst(420 * j, 980 * j, 0.07, 'bandpass', 0, 0.34, 2.2);
        playTone(170 * j, 310 * j, 0.09, 'triangle', 0, 0.72);
        playTone(310 * j, 240 * j, 0.08, 'sine', 0.07, 0.52);
        playTone(540 * j, 720 * j, 0.09, 'sine', 0.09, 0.38);
        playComboChime(0.06, 0.46);
        break;
      }
      case 'ruleBell': {
        playTone(880, 884, 0.28, 'sine', 0, 0.68);
        playTone(1318.5, 1324, 0.28, 'triangle', 0.05, 0.52);
        playTone(1760, 1768, 0.32, 'sine', 0.09, 0.38);
        break;
      }
      case 'foamPlop': {
        const j = jitter();
        playNoiseBurst(680 * j, 260 * j, 0.12, 'lowpass', 0, 0.44, 1.8);
        playTone(290 * j, 150 * j, 0.13, 'sine', 0, 0.65);
        playTone(195 * j, 135 * j, 0.11, 'triangle', 0.06, 0.42);
        break;
      }
      case 'creatureFrog': {
        // Two-syllable playful frog "kva-kva!" ribbit
        playTone(185, 340, 0.075, 'triangle', 0, 0.72);
        playTone(220, 410, 0.095, 'triangle', 0.09, 0.76);
        break;
      }
      case 'creatureUfo': {
        // Warbling sci-fi saucer "beep-boop-wee!"
        playTone(620, 1180, 0.09, 'sine', 0, 0.6);
        playTone(1180, 520, 0.11, 'sine', 0.09, 0.6);
        playTone(760, 1420, 0.12, 'triangle', 0.2, 0.55);
        break;
      }
      case 'creatureSpider': {
        // Tiny playful silk-drop squeak + bounce
        playTone(980, 1560, 0.06, 'sine', 0, 0.52);
        playTone(1240, 880, 0.07, 'triangle', 0.065, 0.46);
        break;
      }
      case 'creatureBird': {
        // Cheerful titmouse double chirp
        playTone(1480, 2120, 0.06, 'sine', 0, 0.55);
        playTone(1640, 2360, 0.075, 'sine', 0.085, 0.58);
        break;
      }
      case 'creatureDragon': {
        // Tiny fiery puff + bright chime
        playNoiseBurst(700, 2600, 0.14, 'bandpass', 0, 0.48, 1.4);
        playTone(320, 680, 0.11, 'triangle', 0.02, 0.6);
        break;
      }
      case 'creatureChime': {
        // Twinkling starlight chime
        playTone(1046.5, 1318.5, 0.11, 'sine', 0, 0.56);
        playTone(1567.98, 2093, 0.14, 'sine', 0.055, 0.52);
        break;
      }
      case 'introHarp': {
        // Warm golden sunlit harp arpeggio (C major 9)
        [261.63, 329.63, 392.0, 493.88, 587.33, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          playTone(f, f * 1.003, 0.95, 'triangle', idx * 0.11, 0.34);
          playTone(f * 2, f * 2, 0.55, 'sine', idx * 0.11, 0.11);
        });
        break;
      }
      case 'shadowHorn': {
        // Soft low mysterious forest horn + gentle dusk wind
        playNoiseBurst(260, 720, 1.35, 'bandpass', 0, 0.24, 1.3);
        playTone(110.0, 103.83, 1.65, 'sawtooth', 0.08, 0.11);
        playTone(164.81, 155.56, 1.55, 'triangle', 0.14, 0.19);
        playTone(82.41, 77.78, 1.8, 'sine', 0.05, 0.26);
        break;
      }
      case 'sparkFlight': {
        // Soaring crystalline melody following the golden spark arc
        playNoiseBurst(1600, 4200, 0.75, 'bandpass', 0, 0.18, 2.4);
        [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98].forEach((f, idx) => {
          playTone(f, f * 1.015, 0.42, idx % 2 === 0 ? 'sine' : 'triangle', idx * 0.13, 0.34);
        });
        break;
      }
      case 'thunder': {
        // Safe, velvety distant storm rumble + gentle crisp spark
        playNoiseBurst(2600, 520, 0.22, 'bandpass', 0, 0.26, 1.5);
        playNoiseBurst(420, 75, 0.78, 'lowpass', 0.04, 0.75, 0.9);
        playTone(92, 46, 0.65, 'triangle', 0.05, 0.55);
        break;
      }
      case 'quake': {
        // Heavy footstep thud + tumbling stone pebbles
        playTone(112, 38, 0.28, 'triangle', 0, 0.9);
        playTone(76, 34, 0.34, 'sine', 0.06, 0.78);
        playNoiseBurst(620, 140, 0.32, 'lowpass', 0.02, 0.68, 1.2);
        playNoiseBurst(1600, 700, 0.14, 'bandpass', 0.16, 0.32, 2.0);
        break;
      }
      case 'iceCrack': {
        // Crisp sparkling frost shatter
        playNoiseBurst(3800, 6200, 0.09, 'highpass', 0, 0.45, 2.2);
        playTone(1396.9, 1760, 0.09, 'sine', 0, 0.52);
        playTone(2093, 1568, 0.11, 'triangle', 0.04, 0.44);
        break;
      }
      case 'fogWhoosh': {
        // Airy velvet mist sweep
        playNoiseBurst(320, 1100, 0.52, 'bandpass', 0, 0.34, 1.6);
        playTone(246.9, 196.0, 0.38, 'sine', 0.04, 0.22);
        break;
      }
      case 'shuffleTick': {
        // Playful soft wooden swap click
        playTone(520, 680, 0.07, 'triangle', 0, 0.5);
        playTone(740, 560, 0.07, 'triangle', 0.08, 0.5);
        break;
      }
      case 'veilPop': {
        // Soft shimmering reveal pop
        playNoiseBurst(1400, 3200, 0.1, 'bandpass', 0, 0.4, 2.4);
        playTone(587.3, 1046.5, 0.16, 'sine', 0, 0.58);
        playTone(880, 1318.5, 0.18, 'triangle', 0.05, 0.45);
        break;
      }
      case 'sparkSpiral': {
        // Rising golden shimmer bells as the spark spirals around Arina
        [440, 554.37, 659.25, 880, 1108.73, 1318.51, 1760].forEach((f, idx) => {
          playTone(f, f * 1.01, 0.62, 'sine', idx * 0.1, 0.32);
        });
        playTone(220, 440, 0.9, 'triangle', 0, 0.14);
        break;
      }
      case 'logoFanfare': {
        // Celebratory warm glowing chord + twinkle dust
        playNoiseBurst(2200, 5400, 0.55, 'highpass', 0.1, 0.2);
        [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          playTone(f, f * 1.005, 1.2, idx < 3 ? 'triangle' : 'sine', idx * 0.055, 0.32);
        });
        [1318.51, 1567.98, 2093].forEach((f, idx) => {
          playTone(f, f * 1.01, 0.48, 'sine', 0.38 + idx * 0.09, 0.22);
        });
        break;
      }
      case 'slimePop': {
        // Playful cartoon "бульк!" pop into sparkling loot
        playTone(210, 620, 0.11, 'sine', 0, 0.58);
        playTone(540, 190, 0.12, 'triangle', 0.06, 0.42);
        playNoiseBurst(900, 2800, 0.09, 'bandpass', 0.04, 0.3, 2.2);
        [1046.5, 1318.51, 1567.98].forEach((f, idx) => {
          playTone(f, f * 1.02, 0.24, 'sine', 0.11 + idx * 0.045, 0.3);
        });
        break;
      }
    }
  }
}
