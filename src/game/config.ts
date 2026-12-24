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

/** Doors and the lift's sliding doors. */
export const DOOR = {
  /** Seconds to swing open or shut. */
  time: 0.25,
  /** USE reaches a door tile this far away (world units from Santa's middle). */
  reach: 50,
  /** A door told to shut waits this long for the doorway to clear. */
  queue: 0.9,
  /** How loud, on the scale where running is 1. */
  noise: 0.95, quietNoise: 0.35,
  /** Seconds a dog needs to get a closed door open. */
  labrador: 1, large: 1.5, medium: 3, sliding: 1.5,
  /** Small dogs scratch this long, then go home. */
  giveUp: 4,
  /** A closed door on the way costs a dog as much as this many tiles. */
  cost: 5,
  liftTime: 0.4, liftNear: 78,
};
export const TRAVEL = {
  stairs: 0.6,
  /** Lift: seconds per storey, plus the doors. */
  perStorey: 1,
  /** Bites miss for this long after arriving. */
  grace: 0.6,
  /** Dogs left behind bark at the foot of the stairs for about this long. */
  foot: 3.2,
};
/** The mum (easter egg). Distances in tiles unless noted. */
export const MOM = {
  /** Body radius and hugging distance, world units. */
  r: 18, reach: 40,
  /** 0.88 of Santa's running speed. */
  run: 3.4 * TILE * 0.88, walk: 1.5 * TILE,
  see: 5.5, fov: 100, hear: 1.7,
  /** Seconds: calling out before she comes, the hug, two jumps within `loose`. */
  spot: 0.8, hug: 4, loose: 2, dizzy: 3, happy: 2.5,
  /** Out of sight this long: she gives up. After taking a keepsake she lets him be. */
  lose: 5, calm: 9,
  slow: 0.5, hush: 2.5,
};
/** Storeys without Santa are simulated at this step; roused sleepers stay up this long. */
export const FAR = { step: 1 / 15, roused: 12 };
export const TILE_WAKE = 6 * TILE;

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

/** Sleeping dogs notice noise this much faster than normal. */
export const WAKE = { rate: 1 };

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

/** Hardcore mode (development menu only). Factors, or new values for the mum. */
const HARDCORE = {
  dogs: { run: 1.15, senses: 1.25, wake: 1.7, doors: 0.7 },
  tug: 2.2,
  cookie: 0.75,
  /** Pieces of clothing he can pick up in one house. */
  clothes: 1,
  mom: { run: 3.4 * TILE * 1.04, see: 9, fov: 170, hear: 4.5, spot: 0.35, hug: 3, loose: 1.2, dizzy: 1.5, lose: 12, calm: 3, slow: 0.4 },
};
export const MODE = { hardcore: false, clothesPerHouse: Infinity };

/** Scales the numbers above. Once, at startup. */
export function applyHardcore() {
  if (MODE.hardcore) return;
  const H = HARDCORE;
  MODE.hardcore = true; MODE.clothesPerHouse = H.clothes;
  for (const b of Object.values(BREEDS)) { b.run *= H.dogs.run; b.see *= H.dogs.senses; b.hear *= H.dogs.senses; }
  WAKE.rate = H.dogs.wake;
  DOOR.labrador *= H.dogs.doors; DOOR.large *= H.dogs.doors; DOOR.medium *= H.dogs.doors; DOOR.sliding *= H.dogs.doors;
  LATCH.tug = H.tug;
  SANTA.boostTime *= H.cookie;
  Object.assign(MOM, H.mom);
}
