// Every number that affects feel lives here.
import { TILE, type BreedId, type ClothingId, type FloorKind, type LatchSpot, type SfxId } from '../types';

export const STEP = 1 / 120;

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
  /** A smart dog paws at a closed door: seconds to its first try, then one more
   *  every `tryEvery`, each with this chance to work. */
  firstTry: 2, tryEvery: 1, tryChance: 0.5,
  /** ...until it has not seen Santa for this long. */
  tryQuit: 6,
  /** Dogs that cannot open doors scratch this long, then go home. */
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
  slow: 0.5,
  /** Hushed dogs (hush.ts): seconds a dog sits outside before it goes home, seconds it then takes no notice of him, least seconds between two "Shh!", its trot out (world units a second), how long her gesture lasts. */
  sit: 2.5, shooCalm: 6, hushGap: 1.6, trot: 190, shhTime: 0.9,
};
/** The Trap House. World units and seconds. */
export const TRAPS = { period: 2.4, /** The can only hits this near the middle of its swing... */ low: 30, /** ...and this close to him. */ can: 26, slide: 340, crawl: 44 };
export const NEIGHBOURS = { crashes: 3, time: 40 };
/** The Trap House's kid: he sees Santa this many tiles off (nothing in between) and screams for `scream` seconds, once. That is one
 *  crash; with the neighbours already up it takes `cut` seconds off their way instead, but never leaves less than `floor`. */
export const KID = { see: 4.5, scream: 1.5, cut: 10, floor: 12 };
/** ...and its two burglars, out cold on the floor: how thick and how long they lie (world units), and how often one groans when walked into. */
export const BURGLAR = { r: 15, long: 104, short: 84, groan: 3.5 };
/** Grinch night: after the last gift the tree wobbles, then falls. */
export const GRINCH = { fallAfter: 0.5, fall: 0.9 };
/** The pet house. Speeds in world units, distances in tiles. */
export const PET = {
  r: 12, midnight: 14,
  /** How many wake in the box, and how many the house can come to (the 3D game builds that many of each form behind the loading card). */
  litter: 3, max: 16,
  /** A biter with nothing to chase goes for a swim: water within this many tiles, and this long before it wants another. One comes out as two, so a house left to itself fills up. */
  thirst: 12, swim: 4,
  follow: 205, run: 250, split: 0.6, eat: 1.4, turn: 2, dry: 3, smell: 3.2, stairs: 4,
  see: 6.5, range: 1.6, windup: 0.4, lungeV: 520, lungeT: 0.32, bait: 2.6, snack: 2.5,
  /** Awake biters this close to the way out keep it shut (awake pets always do). */
  exit: 7,
  /** An old fuse: a lamp Santa switches on goes out again after this long, blinking first. */
  lamp: 12, blink: 2.5,
};
/** The herders: old man, big son, boy. */
export const HERDER = {
  r: 18, reach: 42, walk: 1.35 * TILE, run: [160, 192, 226],
  see: 6, fov: 74, /** Outside the lantern light. */ dim: 1.9, hear: 4.6,
  spot: 0.7, hold: 1, stun: 2, safe: 2, calm: 2.2, lose: 4.5, /** Lost him for less than this: he saw which stairs. */ follow: 2.5,
  /** How far from home they patrol. */
  beat: 7,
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
  /** 'bark' = never touches him, only makes noise. */
  attack: 'bite' | 'latch' | 'bark';
  /** Smart enough to open a closed door (see DOOR.tryChance)... */
  opensDoors: boolean;
  /** ...and its own time to the first try. */
  firstTry?: number;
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
  attack: 'bite', opensDoors: false, windup: 0.45, lungeV: 540, lungeT: 0.36, range: 1.9, pad: 0, lead: 0.55,
  cooldown: 1.4, lose: 3,
};

export const BREEDS: Record<BreedId, Breed> = {
  yorkie: { ...base, label: 'Yorkshire Terrier', tip: 'Hangs on to your clothes. Jump!', size: 'small', r: 13, walk: 70, run: 256, see: 5, hear: 4.5, attack: 'latch', windup: 0.4, lungeV: 540, lungeT: 0.34, range: 1.7, cooldown: 1.2 },
  chihuahua: { ...base, label: 'Chihuahua', tip: 'All bark, no bite. Calls the others.', size: 'small', r: 12, walk: 75, run: 262, see: 5.5, hear: 5, attack: 'bark' },
  labrador: { ...base, label: 'Labrador', tip: 'Forgets you if it finds a cookie.', r: 20, run: 248, cooldown: 1.5, opensDoors: true, firstTry: 1 },
  bulldog: { ...base, label: 'Bulldog', tip: 'Let it sleep. Fast, but tires quickly.', r: 19, walk: 55, run: 285, see: 4, hear: 3, windup: 0.45, range: 1.7, lead: 0.4, cooldown: 1.4 },
  lapphund: { ...base, label: 'Lapphund', tip: 'Its bark wakes the whole room.', r: 18, run: 228, see: 6.5, fov: 120, hear: 5.5, windup: 0.5, range: 1.7, cooldown: 1.7, opensDoors: true },
  spitz: { ...base, label: 'Finnish Spitz', tip: 'Zig-zags. Watch when it stops.', r: 16, run: 268, hear: 5.5, windup: 0.4, cooldown: 1.3 },
  bernese: { ...base, label: 'Bernese', tip: 'Slow, but drags like an anchor.', size: 'large', r: 25, walk: 50, run: 150, see: 5.5, hear: 4.5, attack: 'latch', windup: 0.6, lungeV: 440, lungeT: 0.38, pad: 4, lead: 0.5, cooldown: 2, opensDoors: true },
  stbernard: { ...base, label: 'St. Bernard', tip: 'Slow, with a very wide bite.', size: 'large', r: 27, walk: 45, run: 140, see: 5.5, hear: 4, windup: 0.65, lungeV: 430, lungeT: 0.4, range: 2, pad: 16, cooldown: 2 },
  shiba: { ...base, label: 'Shiba', tip: 'Waits... then strikes like lightning.', r: 16, walk: 65, run: 165, windup: 0.62, lungeV: 860, lungeT: 0.3, range: 3.3, lead: 0.3, cooldown: 2.2, opensDoors: true },
  akita: { ...base, label: 'Akita', tip: 'Guards the tree. Lure it away.', size: 'large', r: 22, run: 240, windup: 0.48, cooldown: 1.4 },
  ridgeback: { ...base, label: 'Phu Quoc Ridgeback', tip: 'The fastest. Leaps over low furniture.', r: 19, walk: 90, run: 285, see: 6.5, windup: 0.42, lungeV: 540, range: 2, cooldown: 1.5, opensDoors: true },
};

/** Sleeping dogs notice noise this much faster than normal. */
export const WAKE = { rate: 1 };

/** The chihuahua. Distances in world units, times in seconds. */
export const YAP = {
  /** Keeps about this far from Santa. */
  keep: 1.5 * TILE, slack: 18,
  /** A yap every so often, and quiet again after this long without seeing him. */
  gap: [0.35, 0.65], quiet: 3, calm: 3,
  /** How far it carries for a dog with average ears (scaled by theirs), and for the mum. */
  carry: 7 * TILE,
  /** How much each yap wakes a sleeper, or the mum (1 = fully). */
  wake: 0.34, mom: 0.3,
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
/** Santa's footstep for the floor he walks on. */
export function stepSfx(f: FloorKind | undefined): SfxId {
  return f === 'carpet' || f === 'tatami' || f === 'straw' ? 'footstep_soft' : f === 'snow' || f === 'garden' ? 'footstep_snow' : f === 'tile' || f === 'stone' || f === 'terrace' || f === 'earth' ? 'footstep_hard' : 'footstep';
}

export function growlSfx(b: BreedId): SfxId {
  return BREEDS[b].size === 'small' ? 'growl_small' : 'growl_large';
}

/** Die Hard mode (development menu only). Factors, or new values for the mum. */
const DIEHARD = {
  dogs: { run: 1.15, senses: 1.25, wake: 1.7 },
  tryChance: 0.65,
  tug: 2.2,
  cookie: 0.75,
  /** Pieces of clothing he can pick up in one house. */
  clothes: 1,
  mom: { run: 3.4 * TILE * 1.04, see: 9, fov: 170, hear: 4.5, spot: 0.35, hug: 3, loose: 1.2, dizzy: 1.5, lose: 12, calm: 3, slow: 0.4 },
};
export const MODE = { diehard: false, clothesPerHouse: Infinity, /** Grinch night in every normal house (dev menu). */ grinch: false };

/** Scales the numbers above. Once, at startup. */
export function applyDieHard() {
  if (MODE.diehard) return;
  const H = DIEHARD;
  MODE.diehard = true; MODE.clothesPerHouse = H.clothes;
  for (const b of Object.values(BREEDS)) { b.run *= H.dogs.run; b.see *= H.dogs.senses; b.hear *= H.dogs.senses; }
  WAKE.rate = H.dogs.wake;
  DOOR.tryChance = H.tryChance;
  LATCH.tug = H.tug;
  SANTA.boostTime *= H.cookie;
  Object.assign(MOM, H.mom);
}
