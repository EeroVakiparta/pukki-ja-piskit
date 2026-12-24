import type { LevelDef } from '../types';
import { asleep, awake, item, patrol, put, rug } from './helpers';

export const VIETNAM: LevelDef[] = [
  {
    // The finale: two routes north, a chihuahua pack and two ridgebacks.
    id: 'vietnam-5', country: 'vietnam', house: 5, name: 'Lantern House, Hoi An', gifts: 4,
    grid: [
      '###############', // 0
      '#,,,,,,,,,,,,,#', // 1  altar room: tree
      '#,,,,,,,,,,,,,#', // 2
      '#,,,,,,,,,,,,,#', // 3
      '#,,,,,,,,,,,,,#', // 4
      '#,,,,,,,,,,,,,#', // 5
      '###D#######D###', // 6
      '#.....#_______#', // 7  bedroom | kitchen
      '#.....#_______#', // 8
      '#.....#_______#', // 9
      '#.....D_______#', // 10
      '#.....#_______#', // 11
      '#.....#_______#', // 12
      '###D######D####', // 13
      '#.............#', // 14 courtyard room
      '#.............#', // 15
      '#.............#', // 16
      '#.............#', // 17
      '#.............#', // 18
      '#.............#', // 19
      '#######D#######', // 20
      '#.............#', // 21 front room: chimney
      '#.............#', // 22
      '#.............#', // 23
      '#.............#', // 24
      '###############', // 25
    ],
    floors: { '.': 'tile', ',': 'wood', '_': 'stone' },
    furniture: [
      rug(5, 3, 5, 2), put('tree', 6, 1), put('lamp', 1, 1), put('lamp', 13, 1), put('special', 10, 1), put('sofa', 2, 1),
      put('coffeetable', 3, 4), put('toybox', 10, 4),
      put('bed', 4, 7), put('cabinet', 1, 7), put('lamp', 1, 12),
      put('kitchen', 9, 7), put('table', 9, 10), put('cabinet', 13, 7), put('plant', 13, 12),
      rug(5, 15, 5, 3, 1), put('table', 6, 16), put('bookshelf', 6, 14), put('plant', 1, 14), put('plant', 13, 14), put('coffeetable', 3, 18), put('lamp', 13, 19), put('dogbed', 11, 17),
      put('fireplace', 2, 21), put('bookshelf', 10, 21), put('armchair', 13, 23), put('lamp', 1, 24), put('toybox', 6, 23),
    ],
    dogs: [
      patrol('ridgeback', 4, 15, [11, 15], [11, 19], [4, 19], [4, 15]),
      asleep('yorkie', 11, 17),
      asleep('yorkie', 3, 11),
      asleep('chihuahua', 8, 12),
      patrol('chihuahua', 12, 9, [12, 12], [8, 9]),
      awake('chihuahua', 11, 3),
      patrol('ridgeback', 3, 5, [11, 5], [3, 5]),
    ],
    pickups: [item('cookie', 13, 16), item('cookie', 2, 9), item('coat', 11, 23), item('beard', 13, 5)],
  },
];
