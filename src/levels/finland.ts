import type { LevelDef } from '../types';
import { asleep, item, patrol, put, rug } from './helpers';

export const FINLAND: LevelDef[] = [
  {
    // The lapphund on patrol wakes the spitz and the yorkie if it sees you.
    id: 'finland-2', country: 'finland', house: 2, name: 'Mökki by the Lake', gifts: 2,
    grid: [
      '#############', // 0
      '#,,,,,,#____#', // 1  living room | sauna
      '#,,,,,,#____#', // 2
      '#,,,,,,#____#', // 3
      '#,,,,,,D____#', // 4
      '#,,,,,,#____#', // 5
      '#,,,,,,#____#', // 6
      '###D######D##', // 7
      '#...........#', // 8  main room
      '#...........#', // 9
      '#...........#', // 10
      '#...........#', // 11
      '#...........#', // 12
      '#...........#', // 13
      '#######D#####', // 14
      '#...........#', // 15 porch: chimney
      '#...........#', // 16
      '#...........#', // 17
      '#...........#', // 18
      '#############', // 19
    ],
    floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
    furniture: [
      rug(1, 3, 4, 2), put('tree', 1, 1), put('lamp', 6, 1), put('sofa', 4, 6), put('dogbed', 4, 2),
      put('special', 9, 1), put('cabinet', 11, 1), put('plant', 11, 6),
      rug(4, 10, 4, 3, 1), put('table', 5, 10), put('bookshelf', 5, 8), put('armchair', 1, 12), put('lamp', 1, 8),
      put('dogbed', 10, 12), put('toybox', 8, 12),
      put('fireplace', 2, 15), put('bookshelf', 9, 15), put('coffeetable', 5, 17), put('plant', 11, 18),
    ],
    dogs: [
      patrol('lapphund', 3, 9, [3, 13], [9, 13], [9, 9], [3, 9]),
      asleep('spitz', 10, 12),
      asleep('yorkie', 4, 2),
    ],
    pickups: [item('cookie', 9, 6), item('hat', 11, 16)],
  },
];
