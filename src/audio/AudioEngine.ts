import {
  AudioEngineImpl,
  type AudioPlaybackStatus,
  type SfxName,
  computeSfxBaseVolume,
  getDefeatSfxName,
  getWeaponHitSfxName,
} from './audioCore';
import {MUSIC_TRACKS} from './tracks';

export type {AudioPlaybackStatus, SfxName};
export {
  AudioEngineImpl,
  computeSfxBaseVolume,
  getDefeatSfxName,
  getWeaponHitSfxName,
};

export const audioEngine = new AudioEngineImpl(MUSIC_TRACKS);
