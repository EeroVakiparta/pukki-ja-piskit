// The houses with rules of their own, and Grinch night. A new house: one module with a
// Rules class, and one entry here.
import type { LevelDef, MusicId, SpecialHouse } from '../types';
import { MUSIC } from '../audio/manifest';
import { MODE, PET } from './config';
import { Cat } from './cat';
import { Castle } from './castle';
import { Pets } from './critters';
import { Ghosts } from './ghosts';
import { Herders } from './herders';
import { Hotel } from './hotel';
import type { LightPlan } from './lights';
import { Nightingale } from './nightingale';
import { Outpost } from './outpost';
import { Puppies } from './puppies';
import type { Rules } from './rules';
import { Scissors } from './scissors';
import { Traps } from './traps';
import type { World } from './world';

interface Special {
  /** Lines on the rooftop card. `warn`: from which line on they are red. */
  card: string[]; warn: number;
  make: (w: World) => Rules;
  /** How the lamps behave, in a house with light switches. */
  lights?: LightPlan;
}
export const SPECIAL: Partial<Record<SpecialHouse, Special>> = {
  traps: { card: ['No dogs. A kid at home, with ideas!', 'Tiptoe past toys, time the paint cans.', 'Three crashes wake the neighbours.'], warn: 1, make: (w) => new Traps(w) },
  pet: { card: ['Bright light puts it to sleep.', 'Water makes one into two.', 'No food after midnight!'], warn: 0, make: (w) => new Pets(w), lights: { last: PET.lamp, hall: true } },
  herders: { card: ['No dogs. Three herders are waiting!', 'Keep out of their lantern light.', 'Caught? Jump to get loose.'], warn: 1, make: (w) => new Herders(w) },
  outpost: { card: ['Six huskies. One is no dog: no breath!', 'Shut that one in the kennel.', 'A real dog in there? It howls.'], warn: 2, make: (w) => new Outpost(w), lights: { last: PET.lamp, hall: false } },
  puppies: { card: ['Fifteen puppies who love you.', 'Five at your feet: you trip!', 'Cookies are for throwing.'], warn: 1, make: (w) => new Puppies(w) },
  scissors: { card: ['No dogs. A shy man with scissors.', 'He wants to help. Snip!', 'Hedges and ice keep him busy.'], warn: 1, make: (w) => new Scissors(w) },
  ghosts: { card: ['Four ghost dogs go through walls.', 'Shut doors and lamps stop them.', 'Two chills cost you your clothes.'], warn: 2, make: (w) => new Ghosts(w), lights: { last: PET.lamp, hall: false } },
  hotel: { card: ['Something rides in the corridors.', 'Loud on wood, silent on carpet.', 'You may have to leave another way.'], warn: 2, make: (w) => new Hotel(w) },
  cat: { card: ['No dogs. One cat.', 'It owns all the furniture.', 'Jump when it leaps at you!'], warn: 1, make: (w) => new Cat(w) },
  castle: { card: ['Three heads guard the corridor.', 'A music box sings them to sleep.', 'Then tiptoe: running wakes a head!'], warn: 2, make: (w) => new Castle(w) },
  nightingale: { card: ['The old corridor floors sing.', 'Jump the pale boards. Tatami is silent.', 'Three chirps wake every dog!'], warn: 2, make: (w) => new Nightingale(w) },
};
export const specialOf = (L: LevelDef): Special | null => (L.special && SPECIAL[L.special]) || null;

/** Grinch night, or a whole run as the Grinch: every house, the ones with rules of their own too. */
export const isGrinch = (_L: LevelDef) => MODE.grinch;

/** The film houses and Grinch night have their own tune; the country's until it is there. */
export function trackOf(L: LevelDef): MusicId {
  // A house with rules of its own keeps its own tune, also for the Grinch.
  const id: MusicId = L.special ? `bonus_${L.special}` : isGrinch(L) ? 'bonus_grinch' : L.bonus ? 'bonus_tower' : L.country;
  return MUSIC[id] ? id : L.country;
}

/** One line for the hint box, most urgent first. */
export function specialHint(w: World, touch: boolean): string | null {
  if (w.held) return 'Jump to get loose!';
  if (w.grinch && !w.exitOpen && w.atTree) return w.placing ? 'Take them all...' : 'Stop by the tree to take the gifts';
  const own = w.rules?.hint(touch ? 'Tap USE' : 'Press E') ?? null;
  if (own || !w.grinch) return own;
  // A house with rules of its own says its piece first, so his own line stays a little longer there.
  return !w.exitOpen && w.time < (w.rules ? 9 : 5) ? 'Take the gifts from the tree!' : null;
}
