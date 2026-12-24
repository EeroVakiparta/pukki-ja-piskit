import type { LevelDef } from '../types';
import { asleep, item, patrol, put, rug } from './helpers';

export const USA: LevelDef[] = [
  {
    // Tutorial: walk, tiptoe past the bulldog, shake off one yorkie.
    id: 'usa-1', country: 'usa', house: 1, name: 'Maple Street 12', gifts: 1,
    grid: [
      '###########', // 0
      '#,,,,,,,,,#', // 1  living room: tree and yorkie
      '#,,,,,,,,,#', // 2
      '#,,,,,,,,,#', // 3
      '#,,,,,,,,,#', // 4
      '#,,,,,,,,,#', // 5
      '#####D#####', // 6
      '#.........#', // 7  den: sleeping bulldog
      '#.........#', // 8
      '#.........#', // 9
      '#.........#', // 10
      '#.........#', // 11
      '##D########', // 12
      '#.........#', // 13 hall: chimney
      '#.........#', // 14
      '#.........#', // 15
      '#.........#', // 16
      '###########', // 17
    ],
    floors: { '.': 'wood', ',': 'carpet' },
    furniture: [
      rug(3, 2, 5, 3),
      put('tree', 4, 1), put('lamp', 1, 1), put('bookshelf', 7, 1), put('armchair', 1, 4), put('plant', 9, 5),
      put('special', 7, 7), put('dogbed', 8, 10), put('coffeetable', 5, 9), put('plant', 1, 7), put('lamp', 9, 7),
      rug(4, 14, 4, 2, 1),
      put('fireplace', 5, 13), put('cabinet', 8, 13), put('armchair', 9, 15), put('toybox', 1, 16),
    ],
    dogs: [asleep('bulldog', 8, 10), patrol('yorkie', 7, 4, [2, 4], [8, 4])],
    pickups: [item('cookie', 1, 9)],
  },
];
