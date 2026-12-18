import {
  AudioEngineImpl,
  type AudioPlaybackStatus,
  type SfxName,
  computeSfxBaseVolume,
} from './audioCore';
import {MUSIC_TRACKS} from './tracks';

export type {AudioPlaybackStatus, SfxName};
export {AudioEngineImpl, computeSfxBaseVolume};

export const audioEngine = new AudioEngineImpl(MUSIC_TRACKS);
