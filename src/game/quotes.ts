// Santa's winks at the films, one per moment and visit (docs/DESIGN.md, "Film-wink lines").
// The voice is audio.play('bonus_quote', { variant: '<row>:<moment>' }). A new house: a new row.
import type { CountryId, LevelDef } from '../types';
import { MODE } from './config';

/** Dropping in, a house event, the first piece lost (or what the house makes of it), leaving. */
export type Moment = 'enter' | 'mid' | 'hit' | 'win';

export const QUOTES: Record<string, Partial<Record<Moment, string>>> = {
  'diehard-1': { enter: 'Come out to the roof, have a few cookies...', mid: 'Now I have boots. Ho, ho, ho.', hit: 'Nine million dogs in the world, and I get these.', win: 'Yippee-ki-yay, Mr. Barker.' },
  'bonus-traps': { enter: 'This is my chimney. I have to deliver it.', mid: 'Aaaaah!', hit: 'Keep the coat, ya fluffy animal.', win: 'Merry Christmas, ya fluffy animal.' },
  'bonus-pet': { enter: 'No light, no water, no snacks. Easy.', mid: 'Uh-oh. After midnight.', hit: 'Bright light! Bright light!', win: 'He\'s a keeper. Mostly.' },
  'bonus-herders': { enter: 'Korvatunturi. Koti.', mid: 'Ne luulevat, että minä olen se pukki.', hit: 'Varovasti, pojat!', win: 'Kiltit lapset saavat lahjat.' },
  grinch: { enter: 'My heart is two sizes too small tonight.', mid: 'Oops.', win: 'Maybe Christmas doesn\'t come from a sack.' },
};

/** The film houses speak English, whatever their walls look like; Korvatunturi is Finnish. */
export const tongueOf = (L: LevelDef): CountryId => (L.special === 'herders' ? L.country : L.special || L.bonus || MODE.grinch ? 'usa' : L.country);
