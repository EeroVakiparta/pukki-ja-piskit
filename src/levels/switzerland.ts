import type { LevelDef } from '../types';
import { asleep, awake, item, oneStorey, patrol, put, rug } from './helpers';

export const SWITZERLAND: LevelDef[] = [
  {
    // Meet the St. Bernard: slow, so run rings around the big tables.
    id: 'switzerland-1', country: 'switzerland', house: 1, name: 'Edelweissweg 8', gifts: 2,
    ...oneStorey({
      grid: [
        '###############', // 0
        '#,,,,,,#______#', // 1  parlour: tree | kitchen
        '#,,,,,,#______#', // 2
        '#,,,,,,#______#', // 3
        '#,,,,,,d______#', // 4
        '#,,,,,,#______#', // 5
        '#,,,,,,#______#', // 6
        '###d#######d###', // 7
        '#.............#', // 8  dining hall: St. Bernard
        '#.............#', // 9
        '#.............#', // 10
        '#.............#', // 11
        '#.............#', // 12
        '#.............#', // 13
        '#.............#', // 14
        '#.............#', // 15
        '######d########', // 16
        '#.............#', // 17 hall: chimney
        '#.............#', // 18
        '#.............#', // 19
        '#.............#', // 20
        '###############', // 21
      ],
      floors: { '.': 'stone', ',': 'carpet', '_': 'wood' },
      furniture: [
        rug(1, 3, 4, 3), put('tree', 2, 1), put('special', 4, 1), put('lamp', 1, 1), put('armchair', 6, 5), put('plant', 1, 5), put('lamp', 6, 1),
        put('kitchen', 9, 1), put('cabinet', 12, 1), put('table', 10, 3), put('plant', 13, 5), put('lamp', 8, 5),
        rug(4, 10, 7, 4, 1), put('table', 5, 11), put('table', 8, 11), put('bookshelf', 6, 8), put('lamp', 1, 8), put('lamp', 13, 8), put('plant', 13, 14), put('armchair', 1, 14),
        put('fireplace', 10, 17), put('bookshelf', 2, 17), put('coffeetable', 3, 19), put('lamp', 13, 19), rug(9, 18, 4, 2),
      ],
      dogs: [awake('stbernard', 7, 14), patrol('yorkie', 9, 5, [12, 5], [8, 3])],
      pickups: [item('cookie', 12, 13), item('hat', 2, 12)],
    }),
  },
  {
    // Meet the Bernese in the clock room; the long way round has a sleeper.
    id: 'switzerland-2', country: 'switzerland', house: 2, name: 'Cuckoo Clock House', gifts: 3,
    ...oneStorey({
      grid: [
        '################', // 0
        '#.....#,,,,,,,,#', // 1  study: chimney | parlour: tree
        '#.....#,,,,,,,,#', // 2
        '#.....#,,,,,,,,#', // 3
        '#.....#,,,,,,,,#', // 4
        '#.....#,,,,,,,,#', // 5
        '#.....#,,,,,,,,#', // 6
        '###d######d##d##', // 7
        '#......#____#..#', // 8  hall | clock room | passage
        '#......#____#..#', // 9
        '#......#____#..#', // 10
        '#......d____#..#', // 11
        '#......#____#..#', // 12
        '#......#____#..#', // 13
        '###d######d##d##', // 14
        '#..............#', // 15 cheese cellar
        '#..............#', // 16
        '#..............#', // 17
        '#..............#', // 18
        '################', // 19
      ],
      floors: { '.': 'stone', ',': 'carpet', '_': 'wood' },
      furniture: [
        put('fireplace', 2, 1), put('cabinet', 5, 1), put('armchair', 1, 5), put('lamp', 5, 5), rug(1, 3, 4, 2, 1),
        rug(8, 3, 5, 3), put('tree', 10, 2), put('bookshelf', 7, 1), put('special', 12, 1), put('sofa', 7, 5), put('lamp', 14, 1), put('plant', 14, 5),
        put('bookshelf', 5, 8), put('table', 2, 10), put('lamp', 1, 8), put('toybox', 1, 12),
        put('special', 8, 8), put('cabinet', 11, 8), put('plant', 8, 12),
        put('cabinet', 14, 8), put('toybox', 14, 11),
        put('kitchen', 5, 15), put('cabinet', 8, 15), put('table', 3, 16), put('dogbed', 11, 17), put('lamp', 14, 17), put('plant', 1, 17),
      ],
      dogs: [patrol('bernese', 10, 12, [9, 10], [10, 12]), asleep('stbernard', 11, 17), patrol('yorkie', 12, 5, [8, 4], [13, 3])],
      pickups: [item('cookie', 1, 16), item('beard', 11, 12)],
    }),
  },
  {
    // A barricade of benches: hop over it and the big dogs are stuck behind.
    id: 'switzerland-3', country: 'switzerland', house: 3, name: 'Fondue Platz 2', gifts: 3,
    ...oneStorey({
      grid: [
        '#################', // 0
        '#,,,,,,,,,,#____#', // 1  parlour: tree | larder
        '#,,,,,,,,,,#____#', // 2
        '#,,,,,,,,,,d____#', // 3
        '#,,,,,,,,,,#____#', // 4
        '#,,,,,,,,,,#____#', // 5
        '##d##########d###', // 6
        '#....#......#___#', // 7  bench hall | fondue room | pantry
        '#....#......#___#', // 8
        '#....#......#___#', // 9
        '#....d......#___#', // 10
        '#....#......d___#', // 11
        '#....#......#___#', // 12
        '#....#......#___#', // 13
        '##d#####d####d###', // 14
        '#...............#', // 15 hall: chimney
        '#...............#', // 16
        '#...............#', // 17
        '#...............#', // 18
        '#################', // 19
      ],
      floors: { '.': 'stone', ',': 'carpet', '_': 'wood' },
      furniture: [
        rug(3, 2, 5, 3), put('tree', 5, 1), put('lamp', 1, 1), put('bookshelf', 8, 1), put('sofa', 7, 4), put('plant', 10, 1), put('armchair', 1, 4),
        put('cabinet', 12, 1), put('cabinet', 15, 1), put('table', 14, 3), put('lamp', 12, 4),
        put('coffeetable', 1, 8), put('coffeetable', 3, 8), put('bookshelf', 3, 7), put('lamp', 1, 12),
        put('special', 7, 7), put('table', 8, 10), rug(7, 9, 4, 4, 1), put('lamp', 11, 7), put('plant', 6, 12),
        put('cabinet', 15, 7), put('dogbed', 15, 9), put('toybox', 15, 12),
        put('fireplace', 10, 15), put('bookshelf', 4, 15), put('table', 6, 16), put('lamp', 15, 17), put('armchair', 1, 15),
      ],
      dogs: [
        awake('bernese', 3, 11), patrol('stbernard', 10, 9, [10, 12], [7, 12], [7, 9]), asleep('yorkie', 15, 9), patrol('labrador', 9, 3, [3, 4], [9, 3]),
      ],
      pickups: [item('cookie', 14, 12), item('gloves', 12, 3), item('trousers', 4, 12), item('cookie', 14, 16)],
    }),
  },
  {
    // Two giants, two doors. Whichever one you wake, use the other door.
    id: 'switzerland-4', country: 'switzerland', house: 4, name: 'Matterhornblick 14', gifts: 3,
    ...oneStorey({
      grid: [
        '##################', // 0
        '#....#,,,,,,#....#', // 1  west wing | parlour: tree | east wing
        '#....#,,,,,,#....#', // 2
        '#....d,,,,,,d....#', // 3
        '#....#,,,,,,#....#', // 4
        '#....#,,,,,,#....#', // 5
        '#....########....#', // 6
        '#................#', // 7  gallery
        '#................#', // 8
        '#................#', // 9
        '#................#', // 10
        '###d##########d###', // 11
        '#______#.........#', // 12 kitchen | hall: chimney
        '#______#.........#', // 13
        '#______#.........#', // 14
        '#______d.........#', // 15
        '#______#.........#', // 16
        '#______#.........#', // 17
        '#______#.........#', // 18
        '##################', // 19
      ],
      floors: { '.': 'stone', ',': 'carpet', '_': 'wood' },
      furniture: [
        put('bed', 1, 1), put('lamp', 4, 1), put('plant', 1, 6),
        rug(7, 2, 4, 3), put('tree', 8, 2), put('lamp', 6, 1), put('bookshelf', 10, 1), put('armchair', 6, 4), put('dogbed', 10, 4), put('plant', 11, 4),
        put('bookshelf', 13, 1), put('cabinet', 16, 1), put('toybox', 16, 5),
        put('special', 8, 7), put('coffeetable', 6, 9), put('coffeetable', 10, 9), put('bookshelf', 5, 7), put('bookshelf', 11, 7), put('lamp', 1, 9), put('lamp', 16, 9),
        put('kitchen', 4, 12), put('cabinet', 1, 12), put('table', 2, 15), put('dogbed', 5, 17), put('plant', 1, 17),
        put('fireplace', 10, 12), put('bookshelf', 15, 12), put('sofa', 10, 16), put('coffeetable', 14, 16), put('lamp', 16, 17), put('lamp', 8, 17), rug(9, 13, 4, 2, 1),
      ],
      dogs: [
        awake('bernese', 3, 4), awake('stbernard', 14, 4), patrol('spitz', 8, 9, [3, 9], [14, 9]), asleep('yorkie', 5, 17), asleep('bulldog', 10, 4),
      ],
      pickups: [item('cookie', 2, 8), item('boots', 16, 3), item('cookie', 15, 4)],
    }),
  },
  {
    // The chalet: every breed of the Alps and a crossroads gallery.
    id: 'switzerland-5', country: 'switzerland', house: 5, name: 'Grand Chalet Alpenrose', gifts: 3,
    ...oneStorey({
      grid: [
        '###################', // 0
        '#,,,,,,,,,#_______#', // 1  parlour: tree | kitchen
        '#,,,,,,,,,#_______#', // 2
        '#,,,,,,,,,d_______#', // 3
        '#,,,,,,,,,#_______#', // 4
        '#,,,,,,,,,#_______#', // 5
        '#,,,,,,,,,#_______#', // 6
        '####d########d##d##', // 7
        '#.................#', // 8  gallery
        '#.................#', // 9
        '#.................#', // 10
        '#.................#', // 11
        '##d#####d######d###', // 12
        '#...#_______#.....#', // 13 passage | clock room | bedroom
        '#...#_______d.....#', // 14
        '#...#_______#.....#', // 15
        '#...d_______#.....#', // 16
        '#...#_______#.....#', // 17
        '##d#####d######d###', // 18
        '#.................#', // 19 hall: chimney
        '#.................#', // 20
        '#.................#', // 21
        '#.................#', // 22
        '###################', // 23
      ],
      floors: { '.': 'stone', ',': 'carpet', '_': 'wood' },
      furniture: [
        rug(1, 2, 5, 4), put('tree', 3, 2), put('lamp', 1, 1), put('bookshelf', 6, 1), put('sofa', 6, 5), put('plant', 9, 1), put('armchair', 1, 5),
        put('kitchen', 11, 1), put('kitchen', 14, 1), put('table', 14, 3), put('cabinet', 17, 1), put('lamp', 11, 5), put('plant', 17, 5),
        put('special', 7, 8), put('bookshelf', 10, 8), put('coffeetable', 6, 10), put('coffeetable', 11, 10), put('lamp', 1, 8), put('lamp', 17, 10), put('dogbed', 9, 10), rug(5, 9, 9, 2, 1),
        put('cabinet', 1, 13), put('toybox', 3, 15), put('plant', 1, 16),
        put('special', 5, 13), put('table', 7, 15), put('cabinet', 10, 13), put('lamp', 5, 16), put('dogbed', 10, 16),
        put('bed', 16, 13), put('lamp', 13, 16), put('toybox', 14, 13),
        put('fireplace', 11, 19), put('bookshelf', 5, 19), put('table', 3, 20), put('armchair', 17, 21), put('lamp', 1, 21), rug(10, 20, 4, 2, 1),
      ],
      dogs: [
        asleep('stbernard', 9, 10), patrol('bernese', 15, 5, [12, 5], [16, 5]), patrol('stbernard', 6, 14, [10, 14], [6, 17]), patrol('yorkie', 2, 14, [2, 17], [2, 13]),
        asleep('yorkie', 10, 16), patrol('yorkie', 7, 3, [6, 4], [2, 5]), awake('bernese', 4, 5),
      ],
      pickups: [item('cookie', 15, 16), item('coat', 11, 16), item('cookie', 2, 10), item('trousers', 5, 9)],
    }),
  },
];
