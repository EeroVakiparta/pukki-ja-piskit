// Every number that affects feel lives here.
import { TILE, type BreedId, type ClothingId, type LatchSpot, type SfxId } from '../types';

export const STEP = 1 / 120;
export const TOTAL_HOUSES = 25;

export const SANTA = {
  r: 17,
  run: 3.4 * TILE,
  boost: 5 * TILE,
  sneakMax: 1.55 * TILE,
  accel: 1900,
  decel: 2600,
  airControl: 0.7,
  airSpeed: 1.12,
  jumpTime: 0.45,
  jumpHeight: 48,
  jumpCooldown: 0.25,
  jumpBuffer: 0.16,
  /** Bites miss while he is higher than this. */
  dodgeZ: 8,
  invulnerable: 1.2,
  boostTime: 5,
  minSpeedFactor: 0.4,
};

export const GIFT = { time: 0.6, reach: 42, maxSpeed: 130 };
export const LATCH = { tug: 3, smallSlow: 0.15, heavySlow: 0.45, maxDogs: 3 };
/** Standing on furniture. */
export const PERCH = {
  /** Walking speed on top. */
  speed: 0.7,
  /** How far ahead (world units) a jump looks for a platform to land on. */
  reach: 84,
  /** Safe seconds on a piece before small dogs scramble up... */
  safe: 2.5,
  /** ...and before medium dogs jump up to nip at the edge. */
  nip: 5,
  scramble: 1,
  mount: 0.24,
  paws: 0.65,
  /** Reach of a dog with its paws on the edge, beyond the two bodies. */
  pawReach: 22,
  hopHeight: 8,
  hopTime: 0.2,
};
/** Can leap on to a platform at any time. */
export const LEAPERS: ReadonlySet<BreedId> = new Set<BreedId>(['ridgeback', 'shiba']);
/** Rest their paws on low seats and bite whoever stands near that edge. */
export const PAWS: ReadonlySet<BreedId> = new Set<BreedId>(['bernese', 'stbernard']);

export const TUMBLE = 1.5;
export const TROPHY = 4;
export const HITSTOP = 0.06;
/** Dogs that may telegraph/lunge at the same time. */
export const MAX_ATTACKERS = 2;

export type Size = 'small' | 'medium' | 'large';
export interface Breed {
  label: string;
  tip: string;
  size: Size;
  /** Body radius, world units. */
  r: number;
  walk: number;
  run: number;
  /** Sight distance (tiles) and cone (degrees). */
  see: number;
  fov: number;
  /** Distance (tiles) at which a RUNNING Santa is heard. */
  hear: number;
  attack: 'bite' | 'latch';
  windup: number;
  lungeV: number;
  lungeT: number;
  /** Distance (tiles) at which it starts the telegraph. */
  range: number;
  /** Extra hit radius. */
  pad: number;
  /** 0..1 how well it aims ahead of a moving Santa. */
  lead: number;
  cooldown: number;
  /** Seconds without sight or sound before it gives up. */
  lose: number;
}

const base: Breed = {
  label: '', tip: '', size: 'medium', r: 18, walk: 80, run: 225, see: 6, fov: 105, hear: 5,
  attack: 'bite', windup: 0.45, lungeV: 540, lungeT: 0.36, range: 1.9, pad: 0, lead: 0.55,
  cooldown: 1.4, lose: 3,
};

export const BREEDS: Record<BreedId, Breed> = {
  yorkie: { ...base, label: 'Yorkshire Terrier', tip: 'Hangs on to your clothes. Jump!', size: 'small', r: 13, walk: 70, run: 256, see: 5, hear: 4.5, attack: 'latch', windup: 0.4, lungeV: 540, lungeT: 0.34, range: 1.7, cooldown: 1.2 },
  chihuahua: { ...base, label: 'Chihuahua', tip: 'Never comes alone.', size: 'small', r: 12, walk: 75, run: 262, see: 5.5, hear: 5, attack: 'latch', windup: 0.38, lungeV: 540, lungeT: 0.32, range: 1.6, cooldown: 1.1 },
  labrador: { ...base, label: 'Labrador', tip: 'Forgets you if it finds a cookie.', r: 20, run: 248, cooldown: 1.5 },
  bulldog: { ...base, label: 'Bulldog', tip: 'Let it sleep. Fast, but tires quickly.', r: 19, walk: 55, run: 285, see: 4, hear: 3, windup: 0.45, range: 1.7, lead: 0.4, cooldown: 1.4 },
  lapphund: { ...base, label: 'Lapphund', tip: 'Its bark wakes the whole room.', r: 18, run: 228, see: 6.5, fov: 120, hear: 5.5, windup: 0.5, range: 1.7, cooldown: 1.7 },
  spitz: { ...base, label: 'Finnish Spitz', tip: 'Zig-zags. Watch when it stops.', r: 16, run: 268, hear: 5.5, windup: 0.4, cooldown: 1.3 },
  bernese: { ...base, label: 'Bernese', tip: 'Slow, but drags like an anchor.', size: 'large', r: 25, walk: 50, run: 150, see: 5.5, hear: 4.5, attack: 'latch', windup: 0.6, lungeV: 440, lungeT: 0.38, pad: 4, lead: 0.5, cooldown: 2 },
  stbernard: { ...base, label: 'St. Bernard', tip: 'Slow, with a very wide bite.', size: 'large', r: 27, walk: 45, run: 140, see: 5.5, hear: 4, windup: 0.65, lungeV: 430, lungeT: 0.4, range: 2, pad: 16, cooldown: 2 },
  shiba: { ...base, label: 'Shiba', tip: 'Waits... then strikes like lightning.', r: 16, walk: 65, run: 165, windup: 0.62, lungeV: 860, lungeT: 0.3, range: 3.3, lead: 0.3, cooldown: 2.2 },
  akita: { ...base, label: 'Akita', tip: 'Guards the tree. Lure it away.', size: 'large', r: 22, run: 240, windup: 0.48, cooldown: 1.4 },
  ridgeback: { ...base, label: 'Phu Quoc Ridgeback', tip: 'The fastest. Leaps over low furniture.', r: 19, walk: 90, run: 285, see: 6.5, windup: 0.42, lungeV: 540, range: 2, cooldown: 1.5 },
};

export const BULLDOG = { burst: 1.7, rest: 1.5, bursts: 3 };
export const AKITA_LEASH = 7 * TILE;
export const LABRADOR_COOKIE = 4.5 * TILE;

export const SPOT_CLOTHING: Record<LatchSpot, ClothingId> = {
  beard: 'beard', hat: 'hat', coat: 'coat', glove: 'gloves', boot: 'boots', trousers: 'trousers',
};

export function barkSfx(b: BreedId): SfxId {
  if (b === 'yorkie') return 'yap_yorkie';
  const s = BREEDS[b].size;
  return s === 'small' ? 'bark_small' : s === 'large' ? 'bark_large' : 'bark_medium';
}
export function growlSfx(b: BreedId): SfxId {
  return BREEDS[b].size === 'small' ? 'growl_small' : 'growl_large';
}
