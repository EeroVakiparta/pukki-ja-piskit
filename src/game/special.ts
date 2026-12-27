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
import { type Key, tr } from './i18n';

interface Special {
  /** Lines on the rooftop card. `warn`: from which line on they are red. */
  card: Key[]; warn: number;
  make: (w: World) => Rules;
  /** How the lamps behave, in a house with light switches. */
  lights?: LightPlan;
}
export const SPECIAL: Partial<Record<SpecialHouse, Special>> = {
  traps: { card: ['card.traps.1', 'card.traps.2', 'card.traps.3'], warn: 1, make: (w) => new Traps(w) },
  pet: { card: ['card.pet.1', 'card.pet.2', 'card.pet.3'], warn: 0, make: (w) => new Pets(w), lights: { last: PET.lamp, hall: true } },
  herders: { card: ['card.herders.1', 'card.herders.2', 'card.herders.3'], warn: 1, make: (w) => new Herders(w) },
  outpost: { card: ['card.outpost.1', 'card.outpost.2', 'card.outpost.3'], warn: 2, make: (w) => new Outpost(w), lights: { last: PET.lamp, hall: false } },
  puppies: { card: ['card.puppies.1', 'card.puppies.2', 'card.puppies.3'], warn: 1, make: (w) => new Puppies(w) },
  scissors: { card: ['card.scissors.1', 'card.scissors.2', 'card.scissors.3'], warn: 1, make: (w) => new Scissors(w) },
  ghosts: { card: ['card.ghosts.1', 'card.ghosts.2', 'card.ghosts.3'], warn: 2, make: (w) => new Ghosts(w), lights: { last: PET.lamp, hall: false } },
  hotel: { card: ['card.hotel.1', 'card.hotel.2', 'card.hotel.3'], warn: 2, make: (w) => new Hotel(w) },
  cat: { card: ['card.cat.1', 'card.cat.2', 'card.cat.3'], warn: 1, make: (w) => new Cat(w) },
  castle: { card: ['card.castle.1', 'card.castle.2', 'card.castle.3'], warn: 2, make: (w) => new Castle(w) },
  nightingale: { card: ['card.nightingale.1', 'card.nightingale.2', 'card.nightingale.3'], warn: 2, make: (w) => new Nightingale(w) },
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
  if (w.held) return tr('hint.loose');
  if (w.grinch && !w.exitOpen && w.atTree) return w.placing ? tr('hint.takeAll') : tr('hint.stopTake');
  const own = w.rules?.hint(touch ? tr('use.touch') : tr('use.keys')) ?? null;
  if (own || !w.grinch) return own;
  // A house with rules of its own says its piece first, so his own line stays a little longer there.
  return !w.exitOpen && w.time < (w.rules ? 9 : 5) ? tr('hint.takeTree') : null;
}
