import type { LevelDef } from '../types';
import { asleep, awake, item, oneStorey, patrol, put, rug } from './helpers';

export const FINLAND: LevelDef[] = [
  {
    // Meet the zig-zagging spitz in the lounge, or take the long hallway.
    id: 'finland-1', country: 'finland', house: 1, name: 'Birch House, Koivutie 5', gifts: 2,
    ...oneStorey({
      grid: [
        '#############', // 0
        '#...#_______#', // 1  hallway | kitchen: chimney
        '#...#_______#', // 2
        '#...#_______#', // 3
        '#...d_______#', // 4
        '#...#_______#', // 5
        '#...######d##', // 6
        '#...#,,,,,,,#', // 7  lounge: spitz
        '#...#,,,,,,,#', // 8
        '#...#,,,,,,,#', // 9
        '#...d,,,,,,,#', // 10
        '#...#,,,,,,,#', // 11
        '#...#,,,,,,,#', // 12
        '##d####d#####', // 13
        '#...........#', // 14 tree room
        '#...........#', // 15
        '#...........#', // 16
        '#...........#', // 17
        '#...........#', // 18
        '#############', // 19
      ],
      floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
      furniture: [
        put('fireplace', 9, 1), put('kitchen', 5, 1), put('table', 6, 3), put('lamp', 11, 4), rug(9, 2, 2, 2, 1),
        put('cabinet', 1, 1), put('plant', 1, 6), put('toybox', 3, 8), put('lamp', 1, 11),
        put('bookshelf', 6, 7), put('sofa', 7, 10), put('coffeetable', 8, 8), put('plant', 11, 11), put('lamp', 5, 11), rug(7, 8, 4, 2),
        rug(7, 15, 4, 3), put('tree', 8, 15), put('bookshelf', 10, 14), put('sofa', 3, 14), put('plant', 11, 17), put('lamp', 1, 17), put('dogbed', 4, 17),
      ],
      dogs: [patrol('spitz', 10, 11, [6, 11], [6, 9], [10, 11]), asleep('yorkie', 4, 17)],
      pickups: [item('cookie', 1, 3), item('gloves', 11, 9)],
    }),
  },
  {
    // The lapphund on patrol wakes the spitz and the yorkie if it sees you.
    id: 'finland-2', country: 'finland', house: 2, name: 'Mökki by the Lake', gifts: 2,
    ...oneStorey({
      grid: [
        '#############', // 0
        '#,,,,,,#____#', // 1  living room | sauna
        '#,,,,,,#____#', // 2
        '#,,,,,,#____#', // 3
        '#,,,,,,d____#', // 4
        '#,,,,,,#____#', // 5
        '#,,,,,,#____#', // 6
        '###d######d##', // 7
        '#...........#', // 8  main room
        '#...........#', // 9
        '#...........#', // 10
        '#...........#', // 11
        '#...........#', // 12
        '#...........#', // 13
        '#######d#####', // 14
        '#...........#', // 15 porch: chimney
        '#...........#', // 16
        '#...........#', // 17
        '#...........#', // 18
        '#############', // 19
      ],
      floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
      furniture: [
        rug(1, 3, 4, 2), put('tree', 1, 1), put('lamp', 6, 1), put('sofa', 4, 5), put('dogbed', 4, 2),
        put('special', 9, 1), put('cabinet', 11, 1), put('plant', 11, 5),
        rug(4, 10, 4, 3, 1), put('table', 5, 10), put('bookshelf', 5, 8), put('armchair', 1, 12), put('lamp', 1, 8),
        put('dogbed', 10, 12), put('toybox', 8, 12),
        put('fireplace', 2, 15), put('bookshelf', 9, 15), put('coffeetable', 5, 17), put('plant', 11, 17),
      ],
      dogs: [patrol('lapphund', 3, 9, [3, 13], [9, 13], [9, 9], [3, 9]), asleep('spitz', 10, 12), asleep('yorkie', 4, 2)],
      pickups: [item('cookie', 9, 5), item('hat', 9, 17)],
    }),
  },
  {
    // The sauna shortcut: through the hot rooms, or across the lapphund's hall.
    id: 'finland-3', country: 'finland', house: 3, name: 'Sauna Shore 9', gifts: 2,
    ...oneStorey({
      grid: [
        '#################', // 0
        '#,,,,,,,,#______#', // 1  living room: tree | sauna
        '#,,,,,,,,#______#', // 2
        '#,,,,,,,,#______#', // 3
        '#,,,,,,,,d______#', // 4
        '#,,,,,,,,#______#', // 5
        '#,,,,,,,,###d####', // 6
        '#,,,,,,,,#______#', // 7  washroom
        '####d#####______#', // 8
        '#........#______#', // 9  hall
        '#........d______#', // 10
        '#........#______#', // 11
        '#........#______#', // 12
        '#........###d####', // 13
        '#........#......#', // 14 porch: chimney
        '#........d......#', // 15
        '#........#......#', // 16
        '#........#......#', // 17
        '#################', // 18
      ],
      floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
      furniture: [
        rug(1, 3, 5, 3), put('tree', 2, 2), put('lamp', 1, 1), put('bookshelf', 5, 1), put('sofa', 5, 4), put('plant', 1, 6), put('toybox', 7, 6),
        put('special', 11, 1), put('special', 13, 1), put('cabinet', 15, 1), put('plant', 10, 4), put('coffeetable', 13, 4),
        put('cabinet', 15, 7), put('table', 12, 9), put('dogbed', 14, 11), put('plant', 10, 7),
        put('bookshelf', 1, 9), put('lamp', 7, 9), put('table', 3, 12), put('armchair', 1, 15), put('coffeetable', 5, 16), rug(2, 11, 4, 4, 1), put('dogbed', 7, 13), put('lamp', 8, 16),
        put('fireplace', 13, 14), put('armchair', 15, 16), put('lamp', 10, 16),
      ],
      dogs: [
        patrol('lapphund', 6, 11, [6, 14], [1, 14], [2, 11], [6, 11]), asleep('yorkie', 7, 13), asleep('spitz', 14, 11), patrol('yorkie', 7, 3, [3, 6], [7, 3]),
      ],
      pickups: [item('cookie', 11, 3), item('boots', 8, 11), item('cookie', 11, 11)],
    }),
  },
  {
    // The alarm room: one lapphund, three sleepers. Or the slow way round it.
    id: 'finland-4', country: 'finland', house: 4, name: 'The Alarm Room, Porotie 21', gifts: 3,
    ...oneStorey({
      grid: [
        '#################', // 0
        '#,,,,,,,,,,,,,,,#', // 1  living room: tree
        '#,,,,,,,,,,,,,,,#', // 2
        '#,,,,,,,,,,,,,,,#', // 3
        '#,,,,,,,,,,,,,,,#', // 4
        '#,,,,,,,,,,,,,,,#', // 5
        '##d######d#######', // 6
        '#...#...........#', // 7  pantry | alarm room
        '#...#...........#', // 8
        '#...#...........#', // 9
        '#...d...........#', // 10
        '#...#...........#', // 11
        '##d##...........#', // 12
        '#___#...........#', // 13 sauna
        '#___#...........#', // 14
        '#___d...........#', // 15
        '#___#...........#', // 16
        '##d######d#######', // 17
        '#...............#', // 18 hall: chimney
        '#...............#', // 19
        '#...............#', // 20
        '#...............#', // 21
        '#################', // 22
      ],
      floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
      furniture: [
        rug(10, 2, 5, 3), put('tree', 12, 1), put('bookshelf', 4, 1), put('sofa', 5, 4), put('lamp', 1, 1), put('plant', 15, 1), put('lamp', 10, 1), put('armchair', 15, 4),
        put('cabinet', 1, 7), put('cabinet', 3, 7), put('toybox', 1, 10),
        put('special', 1, 13), put('plant', 3, 15),
        rug(7, 10, 5, 4, 1), put('table', 8, 11), put('bookshelf', 6, 7), put('bookshelf', 12, 7), put('dogbed', 13, 9), put('dogbed', 13, 14), put('dogbed', 6, 13), put('lamp', 15, 7), put('lamp', 10, 7), put('plant', 15, 15), put('coffeetable', 11, 15),
        put('fireplace', 12, 18), put('bookshelf', 5, 18), put('coffeetable', 6, 20), put('lamp', 1, 20), put('armchair', 15, 20), rug(11, 19, 4, 2),
      ],
      dogs: [
        patrol('lapphund', 10, 9, [10, 14], [7, 14], [7, 9], [10, 9]), asleep('spitz', 13, 9), asleep('yorkie', 13, 14), asleep('yorkie', 6, 13),
        patrol('yorkie', 8, 3, [3, 3], [13, 4]),
      ],
      pickups: [item('cookie', 2, 8), item('gloves', 11, 12), item('cookie', 2, 19)],
    }),
  },
  {
    // Tree in the middle of the lodge; the short way in is through the sauna.
    id: 'finland-5', country: 'finland', house: 5, name: 'Aurora Lodge', gifts: 3,
    ...oneStorey({
      grid: [
        '###################', // 0
        '#........#........#', // 1  bunk room | trophy room
        '#........#........#', // 2
        '#........d........#', // 3
        '#........#........#', // 4
        '#........#........#', // 5
        '##d####d####d###d##', // 6
        '#...#,,,,,,,,,#___#', // 7  hallway | great room: tree | sauna
        '#...#,,,,,,,,,#___#', // 8
        '#...#,,,,,,,,,#___#', // 9
        '#...#,,,,,,,,,#___#', // 10
        '#...#,,,,,,,,,d___#', // 11
        '#...#,,,,,,,,,#___#', // 12
        '#...#,,,,,,,,,#___#', // 13
        '#...#,,,,,,,,,#___#', // 14
        '##d#############d##', // 15
        '#.................#', // 16 front hall: chimney
        '#.................#', // 17
        '#.................#', // 18
        '#.................#', // 19
        '###################', // 20
      ],
      floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
      furniture: [
        put('bed', 4, 1), put('bed', 7, 1), put('lamp', 1, 1), put('toybox', 1, 4), put('cabinet', 2, 1),
        put('bookshelf', 11, 1), put('bookshelf', 14, 1), put('table', 13, 3), put('lamp', 17, 1), put('plant', 10, 4), rug(12, 3, 4, 2, 1),
        put('plant', 1, 7), put('toybox', 3, 10), put('lamp', 1, 13), put('cabinet', 1, 11),
        rug(7, 9, 5, 4), put('tree', 8, 9), put('bookshelf', 9, 7), put('sofa', 6, 13), put('lamp', 5, 7), put('lamp', 13, 7), put('armchair', 12, 13), put('plant', 5, 13),
        put('special', 15, 7), put('dogbed', 17, 13),
        put('fireplace', 8, 16), put('bookshelf', 4, 16), put('special', 12, 16), put('coffeetable', 12, 18), put('armchair', 1, 18), put('lamp', 17, 18), rug(6, 17, 6, 2, 1),
      ],
      dogs: [
        patrol('spitz', 3, 12, [2, 8], [2, 13]), patrol('lapphund', 11, 12, [12, 8], [6, 8], [6, 12]), asleep('yorkie', 17, 13),
        patrol('yorkie', 4, 4, [7, 5], [2, 3]), patrol('spitz', 15, 4, [11, 3], [16, 3]), awake('yorkie', 12, 11),
      ],
      pickups: [item('cookie', 17, 9), item('coat', 17, 3), item('cookie', 3, 3), item('hat', 6, 10)],
    }),
  },
];
