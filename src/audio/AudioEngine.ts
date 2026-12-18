import {MUSIC_TRACKS, type TrackId} from './tracks';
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

const SILENT_WAV =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class AudioEngineImpl {
  private ctx: AudioContext | null = null;
  private unlocked = false;
  private settings: AudioSettings = {
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 0.45,
    sfxVolume: 0.75,
  };
  private currentTrack: TrackId | null = null;
  private missingAudioCache = new Set<string>();
  private htmlAudio: HTMLAudioElement | null = null;
  private synthTimer: number | null = null;
  private synthStep = 0;
  private isHidden = false;
  private initializedListeners = false;
  private noiseBuffer: AudioBuffer | null = null;

  constructor() {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      this.bindLifecycle();
    }
  }

  private bindLifecycle(): void {
    if (this.initializedListeners) return;
    this.initializedListeners = true;

    const unlock = () => {
      this.unlockAudio();
    };
    window.addEventListener('pointerdown', unlock, {passive: true});
    window.addEventListener('touchstart', unlock, {passive: true});
    window.addEventListener('keydown', unlock, {passive: true});

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.isHidden = true;
        this.pausePlayback();
      } else {
        this.isHidden = false;
        if (this.settings.musicEnabled && this.currentTrack) {
          this.resumeAudioContext().then(() => {
            if (!this.isHidden && this.settings.musicEnabled && this.currentTrack) {
              this.startTrackInternal(this.currentTrack);
            }
          });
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

  public unlockAudio(): void {
    if (this.unlocked) {
      this.resumeAudioContext();
      return;
    }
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
        osc.stop(ctx.currentTime + 0.01);
      } catch {
        // Ignore
      }
    }
    try {
      const silent = new Audio(SILENT_WAV);
      silent.volume = 0.01;
      silent.play().catch(() => {});
    } catch {
      // Ignore
    }
    this.unlocked = true;
    if (this.settings.musicEnabled && this.currentTrack && !this.isHidden) {
      this.startTrackInternal(this.currentTrack);
    }
  }

  public updateSettings(next: AudioSettings): void {
    const musicWasEnabled = this.settings.musicEnabled;
    this.settings = {...next};

    if (this.htmlAudio) {
      this.htmlAudio.volume = Math.max(0, Math.min(1, next.musicVolume));
    }

    if (!next.musicEnabled) {
      this.pausePlayback();
    } else if (!musicWasEnabled && this.currentTrack && !this.isHidden) {
      this.startTrackInternal(this.currentTrack);
    }
  }

  public playTrack(trackId: TrackId): void {
    if (this.currentTrack === trackId && (this.htmlAudio || this.synthTimer !== null)) {
      return;
    }
    this.currentTrack = trackId;
    if (!this.settings.musicEnabled || this.isHidden) return;
    this.startTrackInternal(trackId);
  }

  private pausePlayback(): void {
    if (this.htmlAudio) {
      try {
        this.htmlAudio.pause();
      } catch {
        // Ignore
      }
    }
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  private async startTrackInternal(trackId: TrackId): Promise<void> {
    if (typeof window === 'undefined') return;
    const track = MUSIC_TRACKS[trackId];
    if (!track) return;

    this.stopCurrentMusicNodes();

    // Check if custom MP3 exists in public/audio/
    if (!this.missingAudioCache.has(track.url)) {
      try {
        const res = await fetch(track.url, {method: 'HEAD'});
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('audio')) {
          if (this.currentTrack !== trackId || !this.settings.musicEnabled || this.isHidden) return;
          const audio = new Audio(track.url);
          audio.loop = true;
          audio.volume = this.settings.musicVolume;
          this.htmlAudio = audio;
          await audio.play();
          return;
        } else {
          this.missingAudioCache.add(track.url);
        }
      } catch {
        this.missingAudioCache.add(track.url);
      }
    }

    // Seamless built-in procedural Web Audio synth fallback
    if (this.currentTrack !== trackId || !this.settings.musicEnabled || this.isHidden) return;
    this.startSynthLoop(trackId);
  }

  private stopCurrentMusicNodes(): void {
    if (this.htmlAudio) {
      try {
        this.htmlAudio.pause();
        this.htmlAudio.src = '';
      } catch {
        // Ignore
      }
      this.htmlAudio = null;
    }
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }

  private startSynthLoop(trackId: TrackId): void {
    const track = MUSIC_TRACKS[trackId];
    const stepMs = Math.round((60 / track.bpm / 2) * 1000);
    this.synthStep = 0;

    const tick = () => {
      if (!this.settings.musicEnabled || this.isHidden || this.currentTrack !== trackId) return;
      const ctx = this.getContext();
      if (!ctx || ctx.state !== 'running') return;

      const midi = track.notes[this.synthStep % track.notes.length];
      this.synthStep++;
      if (midi <= 0) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = track.wave;
      osc.frequency.setValueAtTime(midiToFreq(midi), now);

      const peak = Math.max(0.01, this.settings.musicVolume * (track.wave === 'square' || track.wave === 'sawtooth' ? 0.075 : 0.13));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (stepMs / 1000) * 0.9);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + stepMs / 1000);
    };

    this.synthTimer = window.setInterval(tick, stepMs);
  }

  public playSfx(name: SfxName, comboCount = 1): void {
    if (!this.settings.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const vol = Math.max(0.02, this.settings.sfxVolume * 0.28);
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
          osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + delay + duration);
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
          filter.frequency.exponentialRampToValueAtTime(Math.max(80, filterFreqEnd), now + delay + duration);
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
        // Sword whoosh + meaty punch + bright crystal confirm
        playNoiseBurst(2200, 700, 0.11, 'bandpass', 0, 0.75);
        playTone(170, 58, 0.12, 'triangle', 0.015, 0.95);
        playTone(480 + pitchBoost, 760 + pitchBoost, 0.12, 'sine', 0.03, 0.75);
        break;
      }
      case 'crit':
        // Crisp slash + metallic chime + sub punch
        playNoiseBurst(3400, 950, 0.15, 'highpass', 0, 0.8);
        playTone(190, 50, 0.16, 'sawtooth', 0.02, 0.65);
        playTone(659, 987, 0.14, 'triangle', 0.03, 0.85);
        playTone(987, 1318, 0.2, 'sine', 0.07, 0.95);
        break;
      case 'superStrike':
        // Charge sweep + explosion thud + sparkling chord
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

export const audioEngine = new AudioEngineImpl();
