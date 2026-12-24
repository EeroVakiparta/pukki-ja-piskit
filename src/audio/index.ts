// PLACEHOLDER (silent). The audio agent replaces this whole file.
import type { AudioApi } from '../types';

let muted = false;
export const audio: AudioApi = {
  async unlock() {},
  async preload() {},
  play() {},
  music() {},
  setIntensity() {},
  setMuted(m) { muted = m; },
  isMuted() { return muted; },
};
