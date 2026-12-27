// Santa's winks at the films, one per moment and visit (docs/DESIGN.md, "Film-wink lines").
// The voice is audio.play('bonus_quote', { variant: '<row>:<moment>' }). A new house: a new row.
import type { CountryId, LevelDef } from '../types';
import { MODE } from './config';
import { type Key } from './i18n';

/** Dropping in, a house event, the first piece lost (or what the house makes of it), leaving. */
export type Moment = 'enter' | 'mid' | 'hit' | 'win';

export const QUOTES: Record<string, Partial<Record<Moment, Key>>> = {
  'diehard-1': { enter: 'q.diehard.enter', mid: 'q.diehard.mid', hit: 'q.diehard.hit', win: 'q.diehard.win' },
  'bonus-traps': { enter: 'q.traps.enter', mid: 'q.traps.mid', hit: 'q.traps.hit', win: 'q.traps.win' },
  'bonus-pet': { enter: 'q.pet.enter', mid: 'q.pet.mid', hit: 'q.pet.hit', win: 'q.pet.win' },
  'bonus-outpost': { enter: 'q.outpost.enter', mid: 'q.outpost.mid', hit: 'q.outpost.hit', win: 'q.outpost.win' },
  'bonus-puppies': { enter: 'q.puppies.enter', mid: 'q.puppies.mid', win: 'q.puppies.win' },
  'bonus-scissors': { enter: 'q.scissors.enter', mid: 'q.scissors.mid', hit: 'q.scissors.hit', win: 'q.scissors.win' },
  'bonus-ghosts': { enter: 'q.ghosts.enter', mid: 'q.ghosts.mid', hit: 'q.ghosts.hit', win: 'q.ghosts.win' },
  'bonus-hotel': { enter: 'q.hotel.enter', mid: 'q.hotel.mid', hit: 'q.hotel.hit', win: 'q.hotel.win' },
  'bonus-castle': { enter: 'q.castle.enter', mid: 'q.castle.mid', hit: 'q.castle.hit', win: 'q.castle.win' },
  'bonus-cat': { enter: 'q.cat.enter', mid: 'q.cat.mid', hit: 'q.cat.hit', win: 'q.cat.win' },
  'bonus-herders': { enter: 'q.herders.enter', mid: 'q.herders.mid', hit: 'q.herders.hit', win: 'q.herders.win' },
  grinch: { enter: 'q.grinch.enter', mid: 'q.grinch.mid', win: 'q.grinch.win' },
};

/** The film houses speak English, whatever their walls look like; Korvatunturi is Finnish. */
export const tongueOf = (L: LevelDef): CountryId => (L.special === 'herders' || L.special === 'nightingale' ? L.country : L.special || L.bonus || MODE.grinch ? 'usa' : L.country);
