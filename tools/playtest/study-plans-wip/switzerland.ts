// Switzerland. Floor plans: docs/layouts/switzerland.md (house N here = house N there).
import type { LevelDef } from '../types';
import { asleep, entry, item, patrol, put, rug, sized } from './helpers';

/** The tiled stove with its bench, 2x2. */
const kachelofen = (x: number, y: number) => sized('stove', x, y, 2, 2);

export const SWITZERLAND: LevelDef[] = [
  {
    // Walliserhaus: one small ring of four rooms. Meet the St. Bernard: slow, but what a bite.
    id: 'switzerland-1', country: 'switzerland', house: 1, name: 'Walliserhaus, Blitzingen 9', gifts: 2,
    grid: [
      '############', // 0
      '#,,,#,,,,,,#', // 1  small parlour | Stube (tree)
      '#,,,#,,,,,,#', // 2
      '#,,,D,,,,,,#', // 3
      '###D#,,,,,,#', // 4
      '#...D,,,,,,#', // 5  passage
      '#...#,,,,,,#', // 6
      '#...#,,,,,,#', // 7
      '##D######D##', // 8
      '#.....#,,,,#', // 9  kitchen (hearth) | bedroom
      '#.....#,,,,#', // 10
      '#.....D,,,,#', // 11
      '#.....#,,,,#', // 12
      '############', // 13
    ],
    floors: { '.': 'stone', ',': 'wood' },
    furniture: [
      rug(6, 3, 3, 2),
      put('bed', 1, 1), put('lamp', 5, 1), put('bookshelf', 6, 1), put('tree', 9, 1), put('table', 9, 5), kachelofen(5, 6),
      put('cabinet', 1, 6), entry('range', 4, 9), put('cabinet', 1, 11), put('kitchen', 3, 11),
      put('cabinet', 7, 9), put('bed', 9, 10),
    ],
    dogs: [patrol('stbernard', 7, 4, [6, 5], [8, 3]), patrol('yorkie', 2, 6, [2, 5], [3, 7]), asleep('yorkie', 8, 11)],
    pickups: [item('cookie', 7, 10), item('hat', 3, 1)],
  },
  {
    // Oberland chalet: the outside gallery (Laube) is the way round the kitchen.
    // Meet the Bernese: it hangs on like an anchor.
    id: 'switzerland-2', country: 'switzerland', house: 2, name: 'Oberland Chalet, Frutigen 21', gifts: 3,
    grid: [
      '################', // 0
      '#__#,,,,,,#,,,,#', // 1  gallery | Stube (tree) | Nebenstube
      '#__#,,,,,,#,,,,#', // 2
      '#__#,,,,,,D,,,,#', // 3
      '#__#,,,,,,#,,,,#', // 4
      '#__D,,,,,,#,,,,#', // 5
      '#__#,,,,,,#,,,,#', // 6
      '####D#######D###', // 7
      '#__#...........#', // 8  kitchen (hearth)
      '#__D...........#', // 9
      '#__#...........#', // 10
      '#__###D#...#D###', // 11
      '#__#,,,#...#...#', // 12 bedroom | under the hood | store
      '#__#,,,#...#...#', // 13
      '#__#,,,#...#...#', // 14
      '#__#,,,#...#...#', // 15
      '################', // 16
    ],
    floors: { '.': 'stone', ',': 'wood', '_': 'plank' },
    furniture: [
      rug(5, 3, 3, 2),
      put('hay', 1, 1), put('cabinet', 1, 14),
      put('table', 4, 1), put('bookshelf', 6, 1), put('tree', 8, 1), kachelofen(8, 5),
      put('cabinet', 11, 1), put('bed', 13, 1), put('special', 11, 5), put('lamp', 14, 5),
      entry('range', 8, 8), put('bench', 4, 10), put('kitchen', 8, 15), put('bed', 4, 13), put('cabinet', 12, 14), put('cabinet', 14, 14),
    ],
    dogs: [
      patrol('stbernard', 13, 9, [11, 9], [13, 10]), patrol('bernese', 6, 5, [5, 4], [7, 4]), asleep('yorkie', 12, 4),
      patrol('yorkie', 2, 12, [1, 9], [2, 14]),
    ],
    pickups: [item('cookie', 13, 13), item('beard', 1, 3), item('gloves', 5, 12)],
  },
  {
    // Jura farmhouse: a hearth in the middle of the kitchen to run rings around, cows next door.
    id: 'switzerland-3', country: 'switzerland', house: 3, name: 'Clockmaker\'s Farm, La Sagne 5', gifts: 3,
    grid: [
      '###################', // 0
      '#,,,#.....#___#___#', // 1  chamber | larder | cart hall | stable
      '#,,,#.....#___#___#', // 2
      '#,,,#.....#___#___#', // 3
      '#,,,#.....#___#___#', // 4
      '##D####D###___#___#', // 5
      '#.........#___#___#', // 6  kitchen (hearth)
      '#.........#___#___#', // 7
      '#.........D___D___#', // 8
      '#.........#___#___#', // 9
      '#.........#___#___#', // 10
      '#.........#___#___#', // 11
      '#########D##D###D##', // 12
      '#,,,,,,,D.........#', // 13 parlour (tree) | entrance hall
      '#,,,,,,,#.........#', // 14
      '#,,,,,,,#.........#', // 15
      '#,,,,,,,D.........#', // 16
      '#,,,,,,,#.........#', // 17
      '###################', // 18
    ],
    floors: { '.': 'stone', ',': 'wood', '_': 'straw' },
    furniture: [
      rug(3, 14, 3, 2),
      put('bed', 1, 1), put('cabinet', 5, 1), put('bookshelf', 6, 1), put('cabinet', 9, 1),
      put('hay', 11, 1), put('hay', 12, 1), put('hay', 13, 1), put('hay', 11, 2), put('cow', 16, 1), put('cow', 16, 3), put('cow', 16, 5), put('hay', 17, 10),
      put('kitchen', 3, 6), entry('range', 4, 8), put('cabinet', 1, 10), put('special', 5, 10, 1),
      put('tree', 1, 13), kachelofen(5, 13), put('table', 4, 16), put('bench', 2, 17), put('lamp', 1, 17), put('armchair', 1, 16),
      put('special', 13, 16, 2), put('cabinet', 17, 16),
    ],
    dogs: [
      patrol('labrador', 12, 6, [12, 10], [12, 4]), asleep('stbernard', 11, 15), asleep('yorkie', 7, 2),
      patrol('bernese', 14, 15, [10, 14], [15, 14]), patrol('yorkie', 3, 15, [6, 15], [2, 15]),
    ],
    pickups: [item('cookie', 8, 3), item('gloves', 12, 3), item('trousers', 16, 14)],
  },
  {
    // Engadinerhaus: everything opens on to the Suler, one huge hall for hay wagons.
    id: 'switzerland-4', country: 'switzerland', house: 4, name: 'Engadinerhaus, Guarda 46', gifts: 3,
    grid: [
      '##################', // 0
      '#,,,,,,#.........#', // 1  Stuva (tree) | Suler
      '#,,,,,,#.........#', // 2
      '#,,,,,,D.........#', // 3
      '#,,,,,,#.........#', // 4
      '#,,,,,,D.........#', // 5
      '########.........#', // 6
      '#......#.........#', // 7  kitchen (hearth)
      '#......D.........#', // 8
      '#......#.........#', // 9
      '#......#.........#', // 10
      '##D#####.........#', // 11
      '#......#.........#', // 12 larder
      '#......#.........#', // 13
      '#......D.........#', // 14
      '#......#.........#', // 15
      '###########...####', // 16
      '#________________#', // 17 hay barn
      '#________________#', // 18
      '#________________#', // 19
      '#________________#', // 20
      '#________________#', // 21
      '#________________#', // 22
      '##################', // 23
    ],
    floors: { '.': 'stone', ',': 'wood', '_': 'straw' },
    furniture: [
      rug(2, 3, 3, 2),
      put('tree', 1, 1), put('bookshelf', 3, 1), put('table', 5, 1), kachelofen(3, 4),
      put('bookshelf', 9, 1), put('cabinet', 16, 1), put('cabinet', 16, 4), put('lamp', 8, 6), put('table', 13, 7), put('bench', 11, 8), put('special', 8, 10, 3),
      entry('range', 3, 7), put('cabinet', 1, 9), put('kitchen', 4, 9),
      put('table', 4, 12), put('cabinet', 1, 14), put('cabinet', 3, 14), put('bookshelf', 5, 15), put('bench', 15, 14), put('cabinet', 16, 15),
      put('hay', 1, 17), put('hay', 2, 17), put('hay', 1, 18), put('hay', 2, 18), put('hay', 3, 18), put('hay', 15, 18), put('hay', 16, 18), put('hay', 16, 19),
      put('hay', 5, 20), put('hay', 6, 20), put('hay', 7, 20), put('hay', 8, 20), put('hay', 14, 21), put('hay', 15, 21), put('hay', 1, 21), put('hay', 2, 21),
    ],
    dogs: [
      patrol('stbernard', 14, 5, [10, 5], [14, 4]), patrol('bernese', 13, 12, [9, 12], [14, 11]), patrol('yorkie', 5, 4, [2, 3], [5, 3]),
      asleep('yorkie', 2, 13), asleep('labrador', 10, 19),
    ],
    pickups: [item('cookie', 6, 13), item('boots', 9, 9), item('coat', 12, 21)],
  },
  {
    // Finale, Berner Bauernhaus: parlours, a kitchen as wide as the house, threshing floor, two stables.
    id: 'switzerland-5', country: 'switzerland', house: 5, name: 'Berner Bauernhaus, Emmental 1', gifts: 4,
    grid: [
      '######################', // 0
      '#,,,,,#,,,,#,,,,#,,,,#', // 1  Stube (tree) | Stubli | Stube | Stubli
      '#,,,,,#,,,,#,,,,D,,,,#', // 2
      '#,,,,,D,,,,#,,,,#,,,,#', // 3
      '#,,,,,#,,,,#,,,,#,,,,#', // 4
      '#,,,,,#,,,,#,,,,#,,,,#', // 5
      '##D###########D####D##', // 6
      '#...............#____#', // 7  kitchen (two hearths) | open shed
      '#...............D____#', // 8
      '#...............#____#', // 9
      '#...............#____#', // 10
      '#####D######D####____#', // 11
      '#_______________#____#', // 12 threshing floor
      '#_______________D____#', // 13
      '#_______________#____#', // 14
      '###D########D####____#', // 15
      '#_______________#____#', // 16 horse stable
      '#_______________D____#', // 17
      '#_______________#____#', // 18
      '#######D#########____#', // 19
      '#_______________#____#', // 20 cow stable
      '#_______________#____#', // 21
      '#_______________D____#', // 22
      '#_______________#____#', // 23
      '#_______________#____#', // 24
      '######################', // 25
    ],
    floors: { '.': 'stone', ',': 'wood', '_': 'straw' },
    furniture: [
      rug(2, 3, 3, 2),
      put('tree', 1, 1), put('table', 4, 1), kachelofen(4, 4), put('cabinet', 7, 1), put('bed', 9, 2),
      put('table', 12, 1), put('lamp', 15, 1), kachelofen(12, 4), put('bed', 19, 1), put('cabinet', 17, 4),
      put('cabinet', 1, 7), put('kitchen', 4, 7), entry('range', 11, 7), put('table', 8, 8), put('bench', 6, 9), put('bookshelf', 1, 9), put('cabinet', 15, 9),
      put('bookshelf', 19, 11), put('hay', 1, 12), put('hay', 2, 12), put('hay', 1, 13), put('hay', 14, 12), put('hay', 15, 12), put('special', 7, 12, 1), put('cabinet', 20, 14),
      put('cow', 1, 16), put('cow', 5, 16), put('cow', 9, 16), put('hay', 14, 17), put('hay', 19, 20), put('hay', 20, 20),
      put('hay', 2, 21), put('hay', 3, 21), put('hay', 4, 21), put('hay', 10, 21), put('hay', 11, 21), put('hay', 12, 21),
      put('cow', 1, 23), put('cow', 4, 23), put('cow', 9, 23), put('cow', 12, 23), put('cabinet', 20, 23),
    ],
    dogs: [
      patrol('bernese', 18, 9, [18, 7], [18, 14]), patrol('stbernard', 8, 13, [4, 13], [11, 13]), patrol('stbernard', 5, 9, [3, 8], [5, 10]),
      asleep('yorkie', 8, 3), patrol('yorkie', 14, 10, [14, 9], [11, 10]), patrol('bernese', 3, 4, [2, 5], [2, 3]), asleep('yorkie', 14, 3),
      asleep('labrador', 8, 21),
    ],
    pickups: [item('coat', 18, 3), item('trousers', 7, 4), item('cookie', 3, 14), item('hat', 13, 13), item('boots', 14, 21)],
  },
];
