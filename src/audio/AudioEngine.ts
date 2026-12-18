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
        // Resume cleanly on return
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

      const peak = Math.max(0.01, this.settings.musicVolume * (track.wave === 'square' || track.wave === 'sawtooth' ? 0.08 : 0.14));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + stepMs / 1000 * 0.9);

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

    const vol = Math.max(0.02, this.settings.sfxVolume * 0.25);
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
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + delay + duration);
        }
        gain.gain.setValueAtTime(0.001, now + delay);
        gain.gain.exponentialRampToValueAtTime(vol * gainScale, now + delay + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + duration + 0.02);
      } catch {
        // Ignore audio scheduling errors
      }
    };

    switch (name) {
      case 'tap':
        playTone(540, 720, 0.06, 'sine', 0, 0.55);
        break;
      case 'step':
        playTone(170, 110, 0.05, 'triangle', 0, 0.35);
        break;
      case 'portal':
        playTone(330, 660, 0.18, 'triangle', 0, 0.8);
        playTone(495, 990, 0.22, 'sine', 0.07, 0.7);
        break;
      case 'hit': {
        const pitchBoost = Math.min(8, comboCount) * 35;
        playTone(380 + pitchBoost, 620 + pitchBoost, 0.11, 'triangle', 0, 0.85);
        playTone(570 + pitchBoost, 860 + pitchBoost, 0.12, 'sine', 0.04, 0.7);
        break;
      }
      case 'crit':
        playTone(523, 784, 0.1, 'triangle', 0, 0.9);
        playTone(784, 1046, 0.16, 'sine', 0.06, 0.95);
        break;
      case 'superStrike':
        playTone(440, 880, 0.14, 'sawtooth', 0, 0.6);
        playTone(659, 1318, 0.22, 'triangle', 0.08, 0.85);
        playTone(880, 1760, 0.28, 'sine', 0.16, 0.9);
        break;
      case 'miss':
        playTone(280, 190, 0.18, 'triangle', 0, 0.65);
        break;
      case 'chest':
        playTone(440, 554, 0.12, 'triangle', 0, 0.8);
        playTone(554, 659, 0.12, 'triangle', 0.1, 0.85);
        playTone(659, 880, 0.26, 'sine', 0.2, 0.95);
        break;
      case 'diamond':
        playTone(987, 1318, 0.12, 'sine', 0, 0.75);
        playTone(1318, 1760, 0.18, 'sine', 0.06, 0.7);
        break;
      case 'pet':
        playTone(680, 920, 0.09, 'sine', 0, 0.65);
        playTone(840, 1080, 0.1, 'sine', 0.09, 0.65);
        break;
      case 'victory':
        [523, 659, 784, 1046].forEach((f, idx) => {
          playTone(f, f * 1.02, 0.18, 'triangle', idx * 0.09, 0.85);
        });
        break;
    }
  }
}

export const audioEngine = new AudioEngineImpl();
