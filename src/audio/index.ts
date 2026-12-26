// Web Audio implementation of AudioApi. File names come from the generated
// manifest.ts (see tools/gen-audio.mjs). Every failure in here is silent: the
// game must stay playable without any sound.
import type { AudioApi, ClothingId, CountryId, MusicId, SfxId } from '../types';
import { MUSIC, SFX, type Lang, type SfxTake } from './manifest';

/** What `variant` can pick: a garment for santa_lostclothes, 'boy' for the child's
 *  herder_spot line, 'first' for a single stroke of clock_midnight, '<houseId>:<moment>'
 *  for bonus_quote (moment = enter, mid, hit or win; 'grinch:<moment>' on Grinch night). */
export type SfxVariant = ClothingId | 'boy' | 'first' | (string & {});

export type BonusMusic = Extract<MusicId, `bonus_${string}`>;

/** play() also takes `variant`. For 'santa_lostclothes' pass the lost ClothingId and
 *  Santa names the piece ("My beard!"). Without it he uses a line that fits any piece. */
export interface GameAudio extends AudioApi {
  play(id: SfxId, opts?: { volume?: number; rate?: number; pan?: number; variant?: SfxVariant }): void;
  /** 'bonus' = effects and voices of the bonus houses and Grinch night. A bonus music id
   *  loads those plus that one track; music() also loads a track on demand. */
  preload(what: CountryId | 'core' | 'bonus' | BonusMusic): Promise<void>;
}

const MUTE_KEY = 'pukki.muted';
const SFX_GAIN = 0.9;
const MUSIC_GAIN = 0.75;
/** Decoded music is about 25 MB per track, so only a few stay in memory (phones). */
const MAX_MUSIC_BUFFERS = 3;
/** A sound that was not loaded yet may still play if it arrives within this time. */
const LATE_MS = 200;
/** A quote may come as a bonus house opens, while its files still load. */
const LATE_QUOTE_MS = 1500;

const LANG: Record<CountryId, Lang> = { usa: 'en', finland: 'fi', switzerland: 'de', japan: 'ja', vietnam: 'vi' };

type Group = 'santa' | 'mom' | 'dog' | 'other';
interface Rule { group: Group; voices: number; gapMs: number }

const DOG_IDS: readonly SfxId[] = [
  'bark_small', 'bark_medium', 'bark_large', 'growl_small', 'growl_large',
  'yap_yorkie', 'whine', 'snore', 'dog_tumble', 'pant', 'howl',
  'husky_whine', 'husky_howl', 'puppy_yip', 'ghost_woo', 'dog_munch', 'dog_huff',
];
const MAX_DOG_VOICES = 6;
/** Grunts never cut off a spoken line; spoken lines cut off anything Santa was saying. */
const GRUNTS: readonly SfxId[] = ['santa_jump', 'santa_land'];

const RULES: Partial<Record<SfxId, Partial<Rule>>> = {
  bark_small: { voices: 3, gapMs: 90 },
  bark_medium: { voices: 2, gapMs: 110 },
  bark_large: { voices: 2, gapMs: 140 },
  yap_yorkie: { voices: 3, gapMs: 90 },
  growl_small: { voices: 2, gapMs: 250 },
  growl_large: { voices: 2, gapMs: 250 },
  whine: { voices: 2, gapMs: 200 },
  snore: { voices: 1, gapMs: 600 },
  pant: { voices: 1, gapMs: 600 },
  howl: { voices: 1, gapMs: 800 },
  dog_tumble: { voices: 2, gapMs: 100 },
  bite: { voices: 2, gapMs: 80 },
  rip: { voices: 2, gapMs: 80 },
  footstep: { voices: 2, gapMs: 90 },
  footstep_snow: { voices: 2, gapMs: 90 },
  footstep_soft: { voices: 2, gapMs: 90 },
  footstep_hard: { voices: 2, gapMs: 90 },
  perch_land: { voices: 1, gapMs: 150 },
  dog_munch: { voices: 2, gapMs: 400 },
  dog_huff: { voices: 1, gapMs: 1500 },
  ladder_climb: { voices: 1, gapMs: 350 },
  roof_wind: { voices: 1, gapMs: 3000 },
  reindeer_snort: { voices: 1, gapMs: 1500 },
  neighbours_wake: { voices: 1, gapMs: 2000 },
  door_open: { voices: 2, gapMs: 120 },
  door_close: { voices: 2, gapMs: 120 },
  door_slide: { voices: 2, gapMs: 120 },
  door_scratch: { voices: 2, gapMs: 350 },
  door_locked_thud: { voices: 2, gapMs: 250 },
  elevator_ding: { voices: 1, gapMs: 400 },
  // Two voices, so a repeat can overlap the end of the previous hum.
  elevator_move: { voices: 2, gapMs: 600 },
  stairs_steps: { voices: 1, gapMs: 350 },
  // Santa's voice is in these, so they share his one mouth.
  trap_slide: { group: 'santa', gapMs: 600 },
  trap_hot: { group: 'santa', gapMs: 600 },
  trap_spider: { group: 'santa', gapMs: 600 },
  grinch_laugh: { group: 'santa', gapMs: 1500 },
  trap_crash: { voices: 2, gapMs: 200 },
  trap_paint: { voices: 2, gapMs: 150 },
  clock_midnight: { voices: 1, gapMs: 500 },
  tree_fall: { voices: 1, gapMs: 1000 },
  pet_coo: { voices: 2, gapMs: 300 },
  pet_split: { voices: 3, gapMs: 80 },
  pet_turn: { voices: 3, gapMs: 150 },
  biter_cackle: { voices: 3, gapMs: 200 },
  biter_hiss: { voices: 2, gapMs: 150 },
  bonus_quote: { group: 'santa', voices: 1, gapMs: 500 },
  puppy_pile: { group: 'santa', gapMs: 800 },
  husky_whine: { voices: 2, gapMs: 300 },
  husky_howl: { voices: 3, gapMs: 250 },
  impostor_reveal: { voices: 1, gapMs: 1500 },
  impostor_screech: { voices: 2, gapMs: 400 },
  generator_on: { voices: 1, gapMs: 1000 },
  puppy_yip: { voices: 4, gapMs: 90 },
  scissors_snip: { voices: 2, gapMs: 150 },
  scissorman_sorry: { voices: 1, gapMs: 1500 },
  ghost_woo: { voices: 2, gapMs: 600 },
  ghost_pass: { voices: 2, gapMs: 250 },
  // Play again every 2 s while it rolls: the takes fade into each other.
  trike_roll: { voices: 2, gapMs: 1000 },
  trike_bell: { voices: 1, gapMs: 500 },
  cat_meow: { voices: 1, gapMs: 600 },
  cat_hiss: { voices: 1, gapMs: 400 },
  cat_pounce: { voices: 1, gapMs: 400 },
  herder_spot: { voices: 2, gapMs: 1200 },
  herder_grab: { voices: 1, gapMs: 1000 },
  herder_lost: { voices: 1, gapMs: 1500 },
  mom_spot: { gapMs: 2500 },
  mom_grab: { gapMs: 1000 },
  mom_lost: { gapMs: 1500 },
  mom_hum: { gapMs: 3000 },
  mom_hush: { voices: 1, gapMs: 1200 },
  santa_shh: { gapMs: 2500 },
  santa_yelp: { gapMs: 700 },
  santa_ouch: { gapMs: 400 },
};

function rule(id: SfxId): Rule {
  const group: Group = id.startsWith('santa_') ? 'santa'
    : id.startsWith('mom_') ? 'mom' : DOG_IDS.includes(id) ? 'dog' : 'other';
  return { group, voices: 2, gapMs: 50, ...RULES[id] };
}

interface Voice { id: SfxId; group: Group; src: AudioBufferSourceNode; gain: GainNode }
interface Track { id: MusicId; src: AudioBufferSourceNode; gain: GainNode }

let ctx: AudioContext | null = null;
let master: GainNode;
let sfxBus: GainNode;
let musicBus: GainNode;
let musicFilter: BiquadFilterNode;

let muted = readMuted();
let unlocked = false;
let intensity = 0;
let lang: Lang = 'en';
let wantedMusic: MusicId | null = null;
let wantedFadeMs = 800;
let track: Track | null = null;

const buffers = new Map<string, AudioBuffer>();
const loading = new Map<string, Promise<AudioBuffer | null>>();
const failedAt = new Map<string, number>();
/** Music urls, least recently used first. */
let musicLru: string[] = [];
const voices = new Set<Voice>();
const lastPlayed = new Map<SfxId, number>();
const lastTake = new Map<string, string>();

/** iPhone: with the ring/silent switch on silent, Safari mutes Web Audio unless
 *  the page declares itself a media player (Safari 16.4+). */
function playThroughSilentSwitch(): void {
  try {
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session && session.type !== 'playback') session.type = 'playback';
  } catch { /* older browsers */ }
}
playThroughSilentSwitch();

function readMuted(): boolean {
  try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; }
}

function getCtx(): AudioContext | null {
  if (ctx) return ctx;
  try {
    const Ctor = window.AudioContext
      ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    const c = new Ctor({ latencyHint: 'interactive' });
    master = c.createGain();
    master.gain.value = muted ? 0 : 1;
    // Gentle glue, then a hard limiter, so a whole pack of dogs cannot clip.
    const glue = c.createDynamicsCompressor();
    glue.threshold.value = -16;
    glue.knee.value = 12;
    glue.ratio.value = 3;
    glue.attack.value = 0.005;
    glue.release.value = 0.18;
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -4;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.08;
    // Browsers add make-up gain to a compressor (about +6.4 dB and +2.3 dB with these
    // settings). Take most of it back, or quiet sounds like footsteps come out loud.
    const glueTrim = c.createGain();
    glueTrim.gain.value = 0.5;
    const limiterTrim = c.createGain();
    limiterTrim.gain.value = 1.45;
    glue.connect(glueTrim);
    glueTrim.connect(limiter);
    limiter.connect(limiterTrim);
    limiterTrim.connect(master);
    master.connect(c.destination);
    sfxBus = c.createGain();
    sfxBus.gain.value = SFX_GAIN;
    sfxBus.connect(glue);
    musicFilter = c.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.Q.value = 0.5;
    musicFilter.frequency.value = 18000;
    musicBus = c.createGain();
    musicBus.gain.value = MUSIC_GAIN;
    musicFilter.connect(musicBus);
    musicBus.connect(glue);
    ctx = c;
    document.addEventListener('visibilitychange', syncRunning);
    window.addEventListener('pagehide', () => { void c.suspend().catch(() => {}); });
    window.addEventListener('pageshow', syncRunning);
    // iOS may refuse to resume after a call or an app switch until the next touch.
    for (const ev of ['touchend', 'pointerdown', 'keydown']) {
      window.addEventListener(ev, syncRunning, { passive: true, capture: true });
    }
    return c;
  } catch {
    return null;
  }
}

function syncRunning(): void {
  if (!ctx || !unlocked) return;
  if (document.hidden) {
    if (ctx.state === 'running') void ctx.suspend().catch(() => {});
  } else if (ctx.state !== 'running') {
    void ctx.resume().catch(() => {});
  }
}

// ------------------------------------------------------------- loading ----

function load(url: string, isMusic = false): Promise<AudioBuffer | null> {
  const have = buffers.get(url);
  if (have) {
    if (isMusic) touchMusic(url);
    return Promise.resolve(have);
  }
  const busy = loading.get(url);
  if (busy) return busy;
  if (performance.now() - (failedAt.get(url) ?? -1e9) < 10000) return Promise.resolve(null);
  const c = getCtx();
  if (!c) return Promise.resolve(null);
  const p = (async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const buf = await c.decodeAudioData(await res.arrayBuffer());
      buffers.set(url, buf);
      if (isMusic) touchMusic(url);
      return buf;
    } catch {
      failedAt.set(url, performance.now());
      return null;
    } finally {
      loading.delete(url);
    }
  })();
  loading.set(url, p);
  return p;
}

function touchMusic(url: string): void {
  musicLru = musicLru.filter((u) => u !== url);
  musicLru.push(url);
  const keep = [track?.id, wantedMusic].map((id) => (id ? MUSIC[id]?.url : undefined));
  for (const old of [...musicLru]) {
    if (musicLru.length <= MAX_MUSIC_BUFFERS) break;
    if (old === url || keep.includes(old)) continue;
    buffers.delete(old);
    musicLru = musicLru.filter((u) => u !== old);
  }
}

function loadMusic(id: MusicId): Promise<AudioBuffer | null> {
  const m = MUSIC[id];
  return m ? load(m.url, true) : Promise.resolve(null);
}

// --------------------------------------------------------------- music ----

function startMusic(): void {
  const id = wantedMusic;
  if (!ctx || track?.id === id) return;
  if (id === null) {
    fadeOutTrack(wantedFadeMs);
    return;
  }
  const m = MUSIC[id];
  if (!m) {
    fadeOutTrack(wantedFadeMs);
    return;
  }
  const buf = buffers.get(m.url);
  if (!buf) {
    // The old track keeps playing until the new one is ready.
    void loadMusic(id).then((b) => {
      if (wantedMusic !== id) return;
      if (b) startMusic();
      else fadeOutTrack(wantedFadeMs);
    });
    return;
  }
  touchMusic(m.url);
  fadeOutTrack(wantedFadeMs);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  if (m.loopEnd && m.loopEnd <= buf.duration) {
    src.loopStart = m.loopStart ?? 0;
    src.loopEnd = m.loopEnd;
  }
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(1, now + Math.max(0.02, wantedFadeMs / 1000));
  src.connect(gain);
  gain.connect(musicFilter);
  src.onended = () => gain.disconnect();
  src.start(now, src.loopStart);
  track = { id, src, gain };
  applyIntensity(0.3);
}

function fadeOutTrack(fadeMs: number): void {
  const t = track;
  track = null;
  if (!t || !ctx) return;
  const now = ctx.currentTime;
  const sec = Math.max(0.02, fadeMs / 1000);
  const g = t.gain.gain;
  const v = g.value;
  g.cancelScheduledValues(now);
  g.setValueAtTime(v, now);
  g.linearRampToValueAtTime(0, now + sec);
  t.src.stop(now + sec + 0.05);
}

/** Calm = slightly muffled and quieter (sneaking). Chased = open and louder.
 *  Only house music reacts; menu, rooftop and win always play open. */
function applyIntensity(tau: number): void {
  if (!ctx) return;
  const inHouse = track !== null && track.id !== 'menu' && track.id !== 'rooftop' && track.id !== 'win';
  const v = inHouse ? intensity : 1;
  const now = ctx.currentTime;
  musicFilter.frequency.setTargetAtTime(2600 * (18000 / 2600) ** v, now, tau);
  musicBus.gain.setTargetAtTime(MUSIC_GAIN * (inHouse ? 0.85 + 0.35 * intensity : 1), now, tau);
}

// ----------------------------------------------------------------- sfx ----

/** Takes for the current language (or without words); English when a line is missing. */
function takesFor(id: SfxId, variant?: string): SfxTake[] {
  const all = (SFX[id]?.takes ?? []).filter((t) => t.variant === variant);
  // A file that just failed to load counts as missing.
  const ok = all.filter((t) => performance.now() - (failedAt.get(t.url) ?? -1e9) > 10000);
  const local = ok.filter((t) => !t.lang || t.lang === lang);
  return local.length ? local : ok.filter((t) => t.lang === 'en');
}

function pickTake(id: SfxId, variant?: string): string | null {
  let pool = variant ? takesFor(id, variant) : [];
  if (!pool.length) pool = takesFor(id);
  if (!pool.length) return null;
  const fresh = pool.filter((t) => t.url !== lastTake.get(id));
  if (fresh.length) pool = fresh;
  const url = pool[Math.floor(Math.random() * pool.length)].url;
  lastTake.set(id, url);
  return url;
}

function stopVoice(v: Voice): void {
  if (!ctx) return;
  voices.delete(v);
  const now = ctx.currentTime;
  v.gain.gain.setTargetAtTime(0, now, 0.015);
  v.src.stop(now + 0.08);
}

function startSfx(id: SfxId, buf: AudioBuffer, o: { volume?: number; rate?: number; pan?: number }): void {
  if (!ctx) return;
  const entry = SFX[id];
  const r = rule(id);
  const all = [...voices];
  const same = all.filter((v) => v.id === id);
  if (same.length >= r.voices) {
    if (r.group === 'dog') return;
    stopVoice(same[0]);
  }
  let duck = 1;
  if (r.group === 'dog') {
    const dogs = all.filter((v) => v.group === 'dog').length;
    if (dogs >= MAX_DOG_VOICES) return;
    duck = 1 / (1 + 0.2 * dogs);
  } else if (r.group === 'santa' || r.group === 'mom') {
    // One mouth each, one line at a time.
    for (const v of all.filter((x) => x.group === r.group)) {
      if (GRUNTS.includes(id) && !GRUNTS.includes(v.id)) return;
      if (v.id === 'bonus_quote' && id !== 'bonus_quote') return; // let him finish the joke
      if (voices.has(v)) stopVoice(v);
    }
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const spread = entry?.pitchVar ?? 0;
  src.playbackRate.value = (o.rate ?? 1) * (1 + (Math.random() * 2 - 1) * spread);
  const gain = ctx.createGain();
  gain.gain.value = (o.volume ?? 1) * (entry?.volume ?? 1) * duck;
  src.connect(gain);
  let tail: AudioNode = gain;
  if (o.pan && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, o.pan));
    gain.connect(p);
    tail = p;
  }
  tail.connect(sfxBus);
  const voice: Voice = { id, group: r.group, src, gain };
  voices.add(voice);
  src.onended = () => {
    voices.delete(voice);
    tail.disconnect();
  };
  src.start();
}

function isBonusMusic(id: string): id is BonusMusic {
  return id.startsWith('bonus_');
}

function loadBonus(): Promise<unknown> {
  return Promise.all(Object.values(SFX).flatMap((e) => e.takes).filter((t) => t.group === 'bonus').map((t) => load(t.url)));
}

function loadVoices(l: Lang): Promise<unknown> {
  const urls = Object.values(SFX).flatMap((e) => e.takes).filter((t) => t.lang === l).map((t) => t.url);
  return Promise.all(urls.map((u) => load(u)));
}

// ----------------------------------------------------------------- api ----

export const audio: GameAudio = {
  async unlock() {
    const c = getCtx();
    if (!c) return;
    unlocked = true;
    playThroughSilentSwitch();
    try {
      // Safari only opens the output when a source starts inside the gesture.
      const s = c.createBufferSource();
      s.buffer = c.createBuffer(1, 1, 22050);
      s.connect(c.destination);
      s.start();
      startMusic();
      if (c.state !== 'running') await c.resume();
    } catch { /* stays silent */ }
  },

  async preload(what: CountryId | 'core' | 'bonus' | BonusMusic) {
    const jobs: Promise<unknown>[] = [];
    if (what === 'core') {
      for (const e of Object.values(SFX)) for (const t of e.takes) if (!t.lang && !t.group) jobs.push(load(t.url));
      jobs.push(loadMusic('menu'), loadMusic('rooftop'));
    } else if (what === 'bonus') {
      jobs.push(loadBonus());
    } else if (isBonusMusic(what)) {
      jobs.push(loadBonus(), loadMusic(what));
    } else {
      jobs.push(loadMusic(what), loadVoices(LANG[what]));
    }
    await Promise.all(jobs);
  },

  play(id, opts = {}) {
    try {
      if (muted || !unlocked || !ctx || document.hidden) return;
      const now = performance.now();
      if (now - (lastPlayed.get(id) ?? -1e9) < rule(id).gapMs) return;
      const url = pickTake(id, opts.variant);
      if (!url) return;
      lastPlayed.set(id, now);
      const buf = buffers.get(url);
      if (buf) {
        startSfx(id, buf, opts);
        return;
      }
      void load(url).then((b) => {
        if (b && !muted && performance.now() - now < (id === 'bonus_quote' ? LATE_QUOTE_MS : LATE_MS)) startSfx(id, b, opts);
      }).catch(() => {});
    } catch { /* sound must never break the game */ }
  },

  music(id, opts) {
    try {
      wantedMusic = id;
      wantedFadeMs = opts?.fadeMs ?? 800;
      if (unlocked) startMusic();
      else if (id) void loadMusic(id);
    } catch { /* ignore */ }
  },

  setIntensity(v) {
    const next = Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
    // Called every frame: only touch the audio graph when it really changed.
    if (Math.abs(next - intensity) < 0.02 && !(next !== intensity && (next === 0 || next === 1))) return;
    const rising = next > intensity;
    intensity = next;
    applyIntensity(rising ? 0.25 : 1.2);
  },

  setLanguage(country) {
    lang = LANG[country] ?? 'en';
    void loadVoices(lang).catch(() => {});
  },

  setMuted(m) {
    muted = m;
    try { localStorage.setItem(MUTE_KEY, m ? '1' : '0'); } catch { /* private mode */ }
    if (ctx) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.02);
  },

  isMuted() { return muted; },
};
