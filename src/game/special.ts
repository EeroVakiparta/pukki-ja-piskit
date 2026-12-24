// The houses with rules of their own, and Grinch night. A new house: one module with a
// Rules class, and one entry here.
import type { LevelDef, MusicId, SpecialHouse } from '../types';
import { MUSIC } from '../audio/manifest';
import { MODE, PET } from './config';
import { Pets } from './critters';
import { Herders } from './herders';
import type { LightPlan } from './lights';
import type { Rules } from './rules';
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
  traps: { card: ['No dogs. A kid with ideas instead!', 'Tiptoe past toys, time the paint cans.', 'Three crashes wake the neighbours.'], warn: 1, make: (w) => new Traps(w) },
  pet: { card: ['Bright light puts it to sleep.', 'Water makes one into two.', 'No food after midnight!'], warn: 0, make: (w) => new Pets(w), lights: { last: PET.lamp, hall: true } },
  herders: { card: ['No dogs. Three herders are waiting!', 'Keep out of their lantern light.', 'Caught? Jump to get loose.'], warn: 1, make: (w) => new Herders(w) },
};
export const specialOf = (L: LevelDef): Special | null => (L.special && SPECIAL[L.special]) || null;

/** Grinch night does not touch the houses with rules of their own. */
export const isGrinch = (L: LevelDef) => MODE.grinch && !L.special;

/** The film houses and Grinch night have their own tune; the country's until it is there. */
export function trackOf(L: LevelDef): MusicId {
  const id: MusicId = isGrinch(L) ? 'bonus_grinch' : L.special ? `bonus_${L.special}` : L.bonus ? 'bonus_tower' : L.country;
  return MUSIC[id] ? id : L.country;
}

/** One line for the hint box, most urgent first. */
export function specialHint(w: World, touch: boolean): string | null {
  if (w.held) return 'Jump to get loose!';
  if (w.grinch) return w.exitOpen ? null : w.atTree ? (w.placing ? 'Take them all...' : 'Stop by the tree to take the gifts') : w.time < 5 ? 'Take the gifts from the tree!' : null;
  return w.rules?.hint(touch ? 'Tap USE' : 'Press E') ?? null;
}
