import type { LevelDef } from '../types';
import { asleep, awake, item, oneStorey, patrol, put, rug } from './helpers';

export const JAPAN: LevelDef[] = [
  {
    // Meet the shiba: it waits in the middle room, then strikes. Or walk the veranda.
    id: 'japan-1', country: 'japan', house: 1, name: 'Sakura Lane 3', gifts: 3,
    ...oneStorey({
      grid: [
        '################', // 0
        '#..............#', // 1  veranda
        '#..............#', // 2
        '#..##d######d###', // 3
        '#..#,,,,#,,,,,,#', // 4  tatami rooms: tree on the right
        '#..#,,,,#,,,,,,#', // 5
        '#..#,,,,d,,,,,,#', // 6
        '#..#,,,,#,,,,,,#', // 7
        '#..#,,,,#,,,,,,#', // 8
        '#..###d#########', // 9
        '#..............#', // 10 middle room: shiba
        '#..............#', // 11
        '#..............#', // 12
        '#..............#', // 13
        '#..##d#####d####', // 14
        '#..#____#......#', // 15 kitchen | entrance: chimney
        '#..d____#......#', // 16
        '#..#____d......#', // 17
        '#..#____#......#', // 18
        '#..#____#......#', // 19
        '################', // 20
      ],
      floors: { '.': 'wood', ',': 'tatami', '_': 'tile' },
      furniture: [
        put('lamp', 1, 1), put('coffeetable', 7, 1), put('plant', 14, 1),
        put('table', 5, 5), put('lamp', 4, 7), put('dogbed', 7, 4),
        put('tree', 12, 5), put('special', 9, 4), put('lamp', 14, 7), rug(11, 6, 4, 2),
        put('coffeetable', 7, 12), put('special', 9, 10), put('lamp', 14, 10), put('plant', 14, 12), rug(6, 11, 5, 2, 1),
        put('kitchen', 4, 18), put('cabinet', 7, 15),
        put('fireplace', 12, 15), put('toybox', 9, 18), put('lamp', 14, 18), put('plant', 14, 17),
      ],
      dogs: [awake('shiba', 9, 12), asleep('yorkie', 7, 4), patrol('yorkie', 9, 1, [4, 2], [12, 2])],
      pickups: [item('cookie', 1, 18), item('gloves', 4, 11)],
    }),
  },
  {
    // Meet the akita: it guards the tree, but only so far. Lure it round the ring.
    id: 'japan-2', country: 'japan', house: 2, name: 'The Old Tea House', gifts: 3,
    ...oneStorey({
      grid: [
        '#################', // 0
        '#...............#', // 1  garden room
        '#...............#', // 2
        '#...............#', // 3
        '##d###########d##', // 4
        '#..#,,,,,,,,,#..#', // 5  veranda | tea room: tree and akita | veranda
        '#..#,,,,,,,,,#..#', // 6
        '#..#,,,,,,,,,#..#', // 7
        '#..d,,,,,,,,,d..#', // 8
        '#..#,,,,,,,,,#..#', // 9
        '#..#,,,,,,,,,#..#', // 10
        '#..#,,,,,,,,,#..#', // 11
        '##d###########d##', // 12
        '#....#______#...#', // 13 bath | entrance: chimney | store
        '#....#______#...#', // 14
        '#....d______d...#', // 15
        '#....#______#...#', // 16
        '#....#______#...#', // 17
        '#....#______#...#', // 18
        '#################', // 19
      ],
      floors: { '.': 'wood', ',': 'tatami', '_': 'stone' },
      furniture: [
        put('special', 5, 1), put('coffeetable', 9, 2), put('lamp', 1, 1), put('lamp', 15, 1), put('plant', 13, 1), put('toybox', 12, 2),
        rug(6, 7, 5, 4), put('tree', 7, 7), put('lamp', 4, 5), put('lamp', 12, 10), put('coffeetable', 5, 10), put('special', 10, 5), put('plant', 4, 10),
        put('fireplace', 8, 13), put('lamp', 6, 17), put('table', 9, 16), put('plant', 11, 13),
        put('cabinet', 1, 13), put('toybox', 1, 17), put('bookshelf', 3, 13), put('dogbed', 3, 17),
        put('cabinet', 15, 13), put('toybox', 13, 17), put('lamp', 15, 17),
      ],
      dogs: [awake('akita', 9, 9), asleep('yorkie', 3, 17), patrol('shiba', 8, 2, [3, 2], [13, 3])],
      pickups: [item('cookie', 15, 6), item('beard', 1, 9)],
    }),
  },
  {
    // The kotatsu hall: low tables to hop, shibas waiting between them.
    id: 'japan-3', country: 'japan', house: 3, name: 'Kotatsu Hall, Bamboo Alley 22', gifts: 3,
    ...oneStorey({
      grid: [
        '##################', // 0
        '#,,,,,,,,,,,#____#', // 1  tree room | kitchen
        '#,,,,,,,,,,,#____#', // 2
        '#,,,,,,,,,,,d____#', // 3
        '#,,,,,,,,,,,#____#', // 4
        '#,,,,,,,,,,,#____#', // 5
        '##d#######d####d##', // 6
        '#,,,,,,,,,,,,,,,,#', // 7  kotatsu hall
        '#,,,,,,,,,,,,,,,,#', // 8
        '#,,,,,,,,,,,,,,,,#', // 9
        '#,,,,,,,,,,,,,,,,#', // 10
        '#,,,,,,,,,,,,,,,,#', // 11
        '#,,,,,,,,,,,,,,,,#', // 12
        '#,,,,,,,,,,,,,,,,#', // 13
        '#,,,,,,,,,,,,,,,,#', // 14
        '####d########d####', // 15
        '#.......#........#', // 16 bedroom | entrance: chimney
        '#.......#........#', // 17
        '#.......d........#', // 18
        '#.......#........#', // 19
        '#.......#........#', // 20
        '##################', // 21
      ],
      floors: { '.': 'wood', ',': 'tatami', '_': 'tile' },
      furniture: [
        put('tree', 4, 1), put('special', 9, 1), put('lamp', 1, 1), put('lamp', 11, 4), put('coffeetable', 6, 4), rug(3, 2, 4, 2),
        put('kitchen', 13, 1), put('plant', 16, 1), put('cabinet', 13, 4),
        put('table', 3, 9), put('table', 8, 9), put('table', 13, 9), put('coffeetable', 5, 12), put('coffeetable', 10, 12), put('special', 5, 7), put('lamp', 1, 7), put('lamp', 16, 7), put('lamp', 1, 13), put('lamp', 16, 13), put('toybox', 6, 9), put('toybox', 11, 10),
        put('bed', 1, 16), put('toybox', 6, 16), put('dogbed', 5, 19), put('lamp', 1, 19),
        put('fireplace', 10, 16), put('coffeetable', 14, 18), put('plant', 16, 16), put('lamp', 16, 19),
      ],
      dogs: [
        awake('shiba', 7, 11), awake('shiba', 12, 8), patrol('akita', 9, 4, [3, 4], [9, 3]), asleep('yorkie', 5, 19), patrol('yorkie', 14, 13, [3, 13], [15, 12]),
      ],
      pickups: [item('cookie', 1, 11), item('hat', 16, 3), item('gloves', 10, 11)],
    }),
  },
  {
    // Nine paper-walled rooms. Listen, pick a door, change your mind.
    id: 'japan-4', country: 'japan', house: 4, name: 'Nine Rooms, Lantern Street 8', gifts: 3,
    ...oneStorey({
      grid: [
        '###################', // 0
        '#,,,,,#.....#,,,,,#', // 1  | tree room |
        '#,,,,,#.....#,,,,,#', // 2
        '#,,,,,d.....d,,,,,#', // 3
        '#,,,,,#.....#,,,,,#', // 4
        '#,,,,,#.....#,,,,,#', // 5
        '#,,,,,#.....#,,,,,#', // 6
        '###d###########d###', // 7
        '#.....#,,,,,#.....#', // 8
        '#.....#,,,,,#.....#', // 9
        '#.....d,,,,,#.....#', // 10
        '#.....#,,,,,d.....#', // 11
        '#.....#,,,,,#.....#', // 12
        '#.....#,,,,,#.....#', // 13
        '###d#####d#####d###', // 14
        '#,,,,,#.....#,,,,,#', // 15 | entrance: chimney |
        '#,,,,,#.....#,,,,,#', // 16
        '#,,,,,d.....d,,,,,#', // 17
        '#,,,,,#.....#,,,,,#', // 18
        '#,,,,,#.....#,,,,,#', // 19
        '#,,,,,#.....#,,,,,#', // 20
        '###################', // 21
      ],
      floors: { '.': 'wood', ',': 'tatami' },
      furniture: [
        put('table', 1, 4), put('lamp', 1, 1), put('special', 3, 1), put('toybox', 5, 5),
        put('tree', 8, 1), put('lamp', 7, 5), put('lamp', 11, 1), put('coffeetable', 9, 5), rug(7, 2, 4, 2),
        put('bed', 16, 1), put('lamp', 13, 1), put('toybox', 13, 5), put('dogbed', 17, 5),
        put('special', 1, 8), put('coffeetable', 1, 11), put('plant', 5, 12), put('lamp', 5, 8),
        put('table', 8, 10), rug(8, 10, 2, 2, 1), put('lamp', 11, 8), put('lamp', 7, 12),
        put('special', 16, 8), put('coffeetable', 15, 11), put('plant', 13, 8), put('lamp', 17, 12),
        put('bed', 1, 15), put('dogbed', 1, 19), put('toybox', 5, 19), put('lamp', 5, 15),
        put('fireplace', 7, 15), put('plant', 11, 15), put('lamp', 7, 19), put('toybox', 10, 19),
        put('table', 15, 18), put('lamp', 17, 15), put('cabinet', 13, 15),
      ],
      dogs: [
        awake('akita', 10, 4), patrol('shiba', 3, 10, [4, 12], [3, 9]), patrol('shiba', 15, 10, [14, 13], [15, 9]), asleep('yorkie', 1, 19), asleep('yorkie', 17, 5),
        patrol('yorkie', 10, 12, [8, 9], [10, 12]),
      ],
      pickups: [item('cookie', 16, 17), item('boots', 5, 2), item('coat', 10, 9)],
    }),
  },
  {
    // The ryokan: a long veranda, or straight through the guest rooms.
    id: 'japan-5', country: 'japan', house: 5, name: 'Golden Carp Ryokan', gifts: 4,
    ...oneStorey({
      grid: [
        '#####################', // 0
        '#...................#', // 1  veranda
        '#...................#', // 2
        '#..####d######d######', // 3
        '#..#,,,,,,#,,,,,,,,,#', // 4  guest room | banquet hall: tree
        '#..#,,,,,,#,,,,,,,,,#', // 5
        '#..#,,,,,,d,,,,,,,,,#', // 6
        '#..#,,,,,,#,,,,,,,,,#', // 7
        '#..#,,,,,,#,,,,,,,,,#', // 8
        '#..d,,,,,,#,,,,,,,,,#', // 9
        '#..#,,,,,,#,,,,,,,,,#', // 10
        '#..##################', // 11
        '#..#______#.........#', // 12 kitchen | bath house
        '#..#______#.........#', // 13
        '#..d______d.........#', // 14
        '#..#______#.........#', // 15
        '#..#______#.........#', // 16
        '#..#####d#######d####', // 17
        '#...................#', // 18 lobby: chimney
        '#...................#', // 19
        '#...................#', // 20
        '#...................#', // 21
        '#####################', // 22
      ],
      floors: { '.': 'wood', ',': 'tatami', '_': 'tile' },
      furniture: [
        put('lamp', 1, 1), put('special', 10, 1), put('coffeetable', 13, 1), put('lamp', 19, 1),
        put('bed', 4, 4), put('coffeetable', 7, 7), put('lamp', 9, 4), put('toybox', 9, 9),
        rug(13, 6, 5, 3), put('tree', 14, 6), put('special', 16, 4), put('lamp', 11, 4), put('lamp', 19, 9), put('table', 17, 7), put('coffeetable', 12, 9),
        put('kitchen', 4, 12), put('cabinet', 7, 12), put('table', 6, 14), put('plant', 9, 15), put('lamp', 4, 15),
        put('special', 13, 12), put('coffeetable', 13, 15), put('plant', 11, 12), put('lamp', 19, 12), put('dogbed', 18, 14), put('toybox', 19, 15),
        put('fireplace', 11, 18), put('special', 4, 18), put('table', 5, 19), put('coffeetable', 14, 20), put('lamp', 1, 20), put('lamp', 19, 20), put('plant', 19, 18), rug(10, 19, 4, 2, 1),
      ],
      dogs: [
        awake('akita', 16, 9), patrol('shiba', 2, 7, [2, 12], [2, 5]), awake('shiba', 7, 9), patrol('yorkie', 8, 1, [4, 2], [15, 1]), asleep('yorkie', 18, 14),
        patrol('akita', 8, 15, [8, 13], [5, 13]), patrol('yorkie', 13, 5, [18, 5], [12, 8]), patrol('spitz', 14, 2, [18, 2], [10, 2]),
      ],
      pickups: [item('cookie', 8, 19), item('coat', 17, 13), item('boots', 5, 8), item('hat', 1, 15)],
    }),
  },
];
