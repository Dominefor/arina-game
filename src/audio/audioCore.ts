import type {TrackDefinition, TrackId} from './tracks';
import type {AudioSettings} from '../types/game';

export type SfxName =
  | 'tap'
  | 'step'
  | 'portal'
  | 'hit'
  | 'crit'
  | 'superStrike'
  | 'miss'
  | 'shieldBlock'
  | 'defeatEnemy'
  | 'bossRoar'
  | 'chest'
  | 'diamond'
  | 'pet'
  | 'victory';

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
    boss: 0,
  };
  private bgmAudio: HTMLAudioElement | null = null;
  private isPlayingMusic = false;
  private isHidden = false;
  private initializedListeners = false;
  private noiseBuffer: AudioBuffer | null = null;
  private listeners = new Set<(status: AudioPlaybackStatus) => void>();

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
      needsPrompt: this.settings.musicEnabled && !this.isPlayingMusic,
      currentTrack: this.currentTrack,
    };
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

    const orderedTrackIds: TrackId[] = ['wardrobe', 'math-forest', 'boss', 'hub'];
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
      if (this.settings.musicEnabled && !this.isHidden) {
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
        if (this.settings.musicEnabled && this.currentTrack) {
          this.attemptPlayBgm();
        }
      }
    });
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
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
    if (!audio || !this.settings.musicEnabled || this.isHidden) return;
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

    if (this.settings.musicEnabled && !this.isHidden) {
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
    } else if ((!musicWasEnabled || !this.isPlayingMusic) && this.currentTrack && !this.isHidden) {
      this.attemptPlayBgm();
    } else {
      this.emitStatus();
    }
  }

  public playTrack(trackId: TrackId): void {
    const trackChanged = this.currentTrack !== trackId;
    this.currentTrack = trackId;
    if (!this.settings.musicEnabled || this.isHidden) {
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
        osc.frequency.setValueAtTime(freqStart, now + delay);
        if (freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(
            Math.max(30, freqEnd),
            now + delay + duration
          );
        }
        gain.gain.setValueAtTime(0.001, now + delay);
        gain.gain.exponentialRampToValueAtTime(vol * gainScale, now + delay + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + duration + 0.02);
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
      gainScale = 0.8
    ) => {
      const buf = this.getNoiseBuffer(ctx);
      if (!buf) return;
      try {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = filterType;
        filter.Q.value = 1.6;
        filter.frequency.setValueAtTime(filterFreqStart, now + delay);
        if (filterFreqEnd !== filterFreqStart) {
          filter.frequency.exponentialRampToValueAtTime(
            Math.max(80, filterFreqEnd),
            now + delay + duration
          );
        }
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now + delay);
        gain.gain.exponentialRampToValueAtTime(vol * gainScale, now + delay + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(now + delay);
        src.stop(now + delay + duration + 0.02);
      } catch {
        // Ignore noise scheduling errors
      }
    };

    switch (name) {
      case 'tap':
        playTone(620, 820, 0.05, 'sine', 0, 0.45);
        break;
      case 'step':
        playNoiseBurst(420, 180, 0.045, 'lowpass', 0, 0.25);
        playTone(135, 85, 0.045, 'triangle', 0, 0.32);
        break;
      case 'portal':
        playNoiseBurst(900, 2400, 0.25, 'bandpass', 0, 0.35);
        playTone(330, 660, 0.2, 'triangle', 0, 0.75);
        playTone(495, 990, 0.25, 'sine', 0.06, 0.75);
        break;
      case 'hit': {
        const pitchBoost = Math.min(8, comboCount) * 32;
        playNoiseBurst(2200, 700, 0.11, 'bandpass', 0, 0.75);
        playTone(170, 58, 0.12, 'triangle', 0.015, 0.95);
        playTone(480 + pitchBoost, 760 + pitchBoost, 0.12, 'sine', 0.03, 0.75);
        break;
      }
      case 'crit':
        playNoiseBurst(3400, 950, 0.15, 'highpass', 0, 0.8);
        playTone(190, 50, 0.16, 'sawtooth', 0.02, 0.65);
        playTone(659, 987, 0.14, 'triangle', 0.03, 0.85);
        playTone(987, 1318, 0.2, 'sine', 0.07, 0.95);
        break;
      case 'superStrike':
        playNoiseBurst(600, 4200, 0.18, 'bandpass', 0, 0.85);
        playNoiseBurst(1600, 220, 0.28, 'lowpass', 0.12, 0.95);
        playTone(140, 38, 0.28, 'sawtooth', 0.12, 0.85);
        playTone(523, 1046, 0.22, 'triangle', 0.06, 0.85);
        playTone(784, 1568, 0.26, 'sine', 0.14, 0.9);
        playTone(1046, 2093, 0.3, 'sine', 0.2, 0.85);
        break;
      case 'defeatEnemy':
        playNoiseBurst(1400, 320, 0.18, 'bandpass', 0, 0.65);
        playTone(587, 880, 0.14, 'triangle', 0.04, 0.85);
        playTone(880, 1175, 0.22, 'sine', 0.11, 0.9);
        break;
      case 'bossRoar':
        playNoiseBurst(450, 120, 0.38, 'lowpass', 0, 0.95);
        playTone(125, 62, 0.36, 'sawtooth', 0, 0.85);
        playTone(185, 92, 0.32, 'triangle', 0.05, 0.75);
        break;
      case 'shieldBlock':
        playNoiseBurst(2800, 1400, 0.1, 'bandpass', 0, 0.65);
        playTone(920, 580, 0.16, 'triangle', 0, 0.9);
        playTone(1380, 820, 0.18, 'sine', 0.02, 0.7);
        break;
      case 'miss':
        playNoiseBurst(520, 160, 0.16, 'lowpass', 0, 0.55);
        playTone(230, 115, 0.22, 'triangle', 0, 0.75);
        break;
      case 'chest':
        playNoiseBurst(1800, 3600, 0.12, 'highpass', 0, 0.45);
        playTone(440, 554, 0.12, 'triangle', 0, 0.8);
        playTone(554, 659, 0.12, 'triangle', 0.09, 0.85);
        playTone(659, 987, 0.28, 'sine', 0.18, 0.95);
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
    }
  }
}
