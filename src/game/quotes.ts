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
  'bonus-outpost': { enter: 'First dog I see without breath gets the kennel.', mid: 'You\'ve got to be kidding me.', hit: 'Nobody trusts any dog now.', win: 'Why don\'t we just wait here a while... see what happens.' },
  'bonus-puppies': { enter: 'Fifteen? I counted a hundred and one.', mid: 'Too many spots!', win: 'Not one for a coat, thank you.' },
  'bonus-scissors': { enter: 'Hello? Anybody home?', mid: 'Now that is a haircut.', hit: 'I know. You didn\'t mean it.', win: 'Hold my sack? ...Never mind.' },
  'bonus-ghosts': { enter: 'I ain\'t afraid of no dogs.', mid: 'He chilled me.', hit: 'Who am I gonna call?', win: 'I came, I saw, I delivered.' },
  'bonus-hotel': { enter: 'Heeere\'s Santa!', mid: 'All work and no cookies...', hit: 'Come and play with us? No thanks.', win: 'Never staying in room 237.' },
  'bonus-castle': { enter: 'Third floor. The one corridor I was told to skip.', mid: 'One tune, and it\'s a puppy.', hit: 'Three heads. One coat. Bad odds.', win: 'Good boy. Good boy. Good boy.' },
  'bonus-cat': { enter: 'Hello, kitty.', mid: 'Nine lives. Eight now.', hit: 'Bad kitty.', win: 'Meow.' },
  'bonus-herders': { enter: 'Korvatunturi. Koti.', mid: 'Ne luulevat, että minä olen se pukki.', hit: 'Varovasti, pojat!', win: 'Kiltit lapset saavat lahjat.' },
  grinch: { enter: 'My heart is two sizes too small tonight.', mid: 'Oops.', win: 'Maybe Christmas doesn\'t come from a sack.' },
};

/** The film houses speak English, whatever their walls look like; Korvatunturi is Finnish. */
export const tongueOf = (L: LevelDef): CountryId => (L.special === 'herders' || L.special === 'nightingale' ? L.country : L.special || L.bonus || MODE.grinch ? 'usa' : L.country);
