// Japan. Floor plans: docs/layouts/japan.md (house N here = house N there).
import type { LevelDef } from '../types';
import { asleep, entry, item, patrol, put, rug } from './helpers';

export const JAPAN: LevelDef[] = [
  {
    // Three-room farmhouse: down the smoke rope into the hearth room. Meet the shiba.
    id: 'japan-1', country: 'japan', house: 1, name: 'Old Farmhouse, Hadano 16', gifts: 3,
    grid: [
      '############', // 0
      '#,,,,#,,,,.#', // 1  sleeping room | best room (tree) | veranda
      '#,,,,#,,,,.#', // 2
      '#,,,,D,,,,.#', // 3
      '#,,,,#,,,,.#', // 4
      '##D###..##.#', // 5
      '#..........#', // 6  hearth room
      '#..........#', // 7
      '#..........#', // 8
      '#..........#', // 9
      '#..........#', // 10
      '#__#____#__#', // 11
      '#__________#', // 12 earth-floored kitchen
      '#__________#', // 13
      '#__________#', // 14
      '############', // 15
    ],
    floors: { '.': 'wood', ',': 'tatami', '_': 'earth' },
    furniture: [
      rug(5, 8, 2, 2),
      put('bed', 1, 1), put('cabinet', 4, 1), put('tree', 7, 1), put('cabinet', 9, 1), put('lamp', 6, 1),
      put('cabinet', 1, 6), put('lamp', 8, 6), entry('irori', 2, 9), put('table', 7, 8),
      put('kitchen', 4, 11), put('dogbed', 2, 13), put('toybox', 1, 13), put('toybox', 9, 11), put('dogbed', 9, 13),
    ],
    dogs: [patrol('shiba', 7, 6, [5, 6], [9, 7]), asleep('yorkie', 2, 13), asleep('shiba', 9, 13), patrol('yorkie', 8, 3, [6, 3], [9, 3])],
    pickups: [item('cookie', 6, 13), item('gloves', 1, 4)],
  },
  {
    // Kyoto machiya: rooms in one line, the earth passage beside them. Meet the akita.
    id: 'japan-2', country: 'japan', house: 2, name: 'Kyoto Machiya, Nishijin 22', gifts: 3,
    grid: [
      '##########', // 0
      '#....#~~~#', // 1  storehouse | garden
      '#....#~~~#', // 2
      '#....#~~~#', // 3
      '###D##~~~#', // 4
      '#~~~~~~~~#', // 5  courtyard garden
      '#~~~~~~~~#', // 6
      '#~~~~~~~~#', // 7
      '#....____#', // 8  veranda | earth passage
      '#,,,,##D##', // 9  guest room (tree)
      '#,,,,#___#', // 10
      '#,,,,D___#', // 11
      '#,,,,#___#', // 12
      '##,,##___#', // 13
      '#,,,,#___#', // 14 living room | range
      '#,,,,____#', // 15
      '#,,,,#___#', // 16
      '##,,###D##', // 17
      '#....#___#', // 18 shop
      '#....____#', // 19
      '#....#___#', // 20
      '##########', // 21
    ],
    floors: { '.': 'wood', ',': 'tatami', '_': 'earth', '~': 'garden' },
    furniture: [
      put('bookshelf', 1, 1), put('toybox', 4, 2), put('dogbed', 6, 2), put('plant', 1, 5), put('plant', 2, 7), put('plant', 8, 5),
      put('special', 1, 9), put('tree', 1, 10), put('lamp', 4, 9), put('cabinet', 8, 10), put('toybox', 8, 13),
      put('cabinet', 1, 14), put('bench', 2, 15), entry('kamado', 7, 15),
      put('cabinet', 1, 18), put('lamp', 4, 18), put('coffeetable', 2, 19), put('dogbed', 8, 19), put('toybox', 8, 20),
    ],
    dogs: [patrol('akita', 3, 7, [6, 6], [2, 8], [4, 8]), asleep('shiba', 8, 19), patrol('yorkie', 6, 10, [7, 12], [6, 11]), asleep('yorkie', 6, 2)],
    pickups: [item('cookie', 2, 2), item('beard', 4, 6), item('hat', 2, 18)],
  },
  {
    // Corridor house: in from the laundry balcony, through the children's floor, down the narrow stairs.
    id: 'japan-3', country: 'japan', house: 3, name: 'Corridor House, Setagaya 4-3-7', gifts: 3,
    grid: [
      '#################', // 0
      '#~~~~~~~~~~~~~~~#', // 1  balcony
      '#~~~~~~~~~~~~~~~#', // 2
      '###D###..####D###', // 3
      '#,,,,#,,,,,#,,,,#', // 4  futon rooms
      '#,,,,D,,,,,D,,,,#', // 5
      '#,,,,#,,,,,#,,,,#', // 6
      '##D#####D####D###', // 7
      '#...............#', // 8  landing
      '##########S######', // 9
      '#........#S#....#', // 10 veranda | stairs | parlour (tree)
      '#,,,#,,,,#S#....#', // 11 living rooms
      '#,,,,,,,,#S#....#', // 12
      '#,,,,,,,,#S#....#', // 13
      '#,,,#,,,,#S#....#', // 14
      '##D####D##S##D#D#', // 15
      '#...............#', // 16 corridor
      '#...............#', // 17
      '###D####D####D###', // 18
      '#.....#___#_____#', // 19 kitchen | bathroom | entrance
      '#.....#___#_____#', // 20
      '#.....#___#_____#', // 21
      '#################', // 22
    ],
    floors: { '.': 'wood', ',': 'tatami', '_': 'tile', '~': 'terrace' },
    labels: [{ tx: 9, ty: 5, text: '2F' }, { tx: 5, ty: 16, text: '1F' }],
    furniture: [
      put('plant', 1, 1), entry('balcony', 7, 1), put('laundry', 11, 1), put('plant', 15, 1),
      put('bed', 1, 4), put('cabinet', 4, 4), put('coffeetable', 7, 5), put('lamp', 10, 4), put('bed', 14, 4), put('toybox', 12, 5),
      put('sofa', 12, 10), put('tree', 13, 11), put('lamp', 12, 14),
      put('plant', 8, 10), put('lamp', 1, 11), put('table', 1, 12), put('special', 6, 11), put('cabinet', 5, 13), put('altar', 5, 14),
      put('cabinet', 15, 16), put('kitchen', 1, 20), put('cabinet', 5, 19), put('cabinet', 9, 19), put('toybox', 11, 19), put('lamp', 15, 19), put('dogbed', 14, 20),
    ],
    dogs: [
      patrol('shiba', 7, 16, [4, 16], [11, 16]), asleep('akita', 14, 20), patrol('shiba', 3, 8, [6, 8], [2, 8]),
      asleep('yorkie', 13, 5), patrol('yorkie', 6, 12, [3, 11], [7, 13]),
    ],
    pickups: [item('cookie', 1, 8), item('hat', 7, 6), item('gloves', 12, 16)],
  },
  {
    // Samurai house: silent guest rooms, a long bare veranda, dogs in the garden.
    id: 'japan-4', country: 'japan', house: 4, name: 'Samurai Residence, Matsue Castle Road', gifts: 3,
    grid: [
      '####################', // 0
      '#______#.....#,,,,,#', // 1  kitchen (kamado) | family hearth | back room
      '#______#.....#,,,,,#', // 2
      '#______......#,,,,,#', // 3
      '#______......D,,,,,#', // 4
      '#______#.....#,,,,,#', // 5
      '###D#####D######D###', // 6
      '#..................#', // 7  corridor
      '##D#####D#####D###.#', // 8
      '#____#,,,,,#,,,,,#.#', // 9  family entrance | family room | bedroom | veranda
      '#____#,,,,,#,,,,,#.#', // 10
      '#____D,,,,,D,,,,,D.#', // 11
      '#____#,,,,,#,,,,,#.#', // 12
      '########D#######D#.#', // 13
      '#____#,,,,,#,,,,,#.#', // 14 formal entrance | guest room | main guest room (tree)
      '#____D,,,,,,,,,,,..#', // 15
      '#____#,,,,,,,,,,,..#', // 16
      '#____#,,,,,#,,,,,#.#', // 17
      '#~~~~#.............#', // 18 front garden
      '#~~~~~~~~~~~~~~~~~~#', // 19
      '#~~~~~~~~~~~~~~~~~~#', // 20
      '####################', // 21
    ],
    floors: { '.': 'wood', ',': 'tatami', '_': 'earth', '~': 'garden' },
    furniture: [
      entry('kamado', 2, 1), put('toybox', 6, 1), put('cabinet', 1, 4), put('cabinet', 6, 4),
      put('cabinet', 8, 1), put('table', 9, 2), put('lamp', 12, 1), put('bookshelf', 14, 1), put('coffeetable', 15, 3), put('lamp', 18, 1),
      put('dogbed', 2, 10), put('toybox', 1, 11), put('cabinet', 6, 9), put('table', 7, 10), put('lamp', 10, 12), put('bed', 12, 9), put('cabinet', 16, 12),
      put('bookshelf', 6, 14), put('coffeetable', 8, 16), put('lamp', 13, 14), put('special', 14, 14), put('tree', 13, 15),
      put('bench', 13, 18), put('plant', 18, 19), put('plant', 7, 19), put('plant', 15, 19), put('dogbed', 10, 19),
    ],
    dogs: [
      asleep('akita', 2, 10), patrol('shiba', 9, 6, [15, 7], [6, 7]), asleep('shiba', 10, 19), patrol('akita', 14, 17, [12, 17], [16, 16]),
      patrol('yorkie', 9, 11, [7, 12], [9, 9]), asleep('yorkie', 15, 10),
    ],
    pickups: [item('cookie', 16, 4), item('boots', 3, 15), item('coat', 14, 11)],
  },
  {
    // Finale, gassho farmhouse: down the loft ladder among the straw, then the whole length of the house.
    id: 'japan-5', country: 'japan', house: 5, name: 'Gassho Farmhouse, Shirakawa-go 1', gifts: 4,
    grid: [
      '##################', // 0
      '#,,,,,#,,,,,,,#..#', // 1  altar room | innermost guest room (tree) | veranda
      '#,,,,,#,,,,,,,#..#', // 2
      '#,,,,,D,,,,,,,D..#', // 3
      '#,,,,,#,,,,,,,#..#', // 4
      '#,,,,,#,,,,,,,#..#', // 5
      '###D######D####..#', // 6
      '#,,,,,#,,,,,,,#..#', // 7  bedroom | guest room
      '#,,,,,#,,,,,,,...#', // 8
      '#,,,,,D,,,,,,,...#', // 9
      '#,,,,,#,,,,,,,#..#', // 10
      '###D####..#####..#', // 11
      '#............#...#', // 12 great hearth room | entrance
      '#............D...#', // 13
      '#............#...#', // 14
      '#............#...#', // 15
      '#............D...#', // 16
      '#............#...#', // 17
      '###D######D####D##', // 18
      '#_____#__________#', // 19 wash place | stable
      '#_____#__________#', // 20
      '#_____D__________#', // 21
      '#_____#__________#', // 22
      '###D#####D#####D##', // 23
      '#_____#_____#____#', // 24 stores | loft ladder
      '#_____#_____#____#', // 25
      '#_____#_____#____#', // 26
      '##################', // 27
    ],
    floors: { '.': 'wood', ',': 'tatami', '_': 'earth' },
    furniture: [
      rug(5, 15, 4, 1),
      put('altar', 2, 1), put('lamp', 5, 1), put('lamp', 1, 4), put('bookshelf', 7, 1), put('special', 9, 1), put('cabinet', 13, 1), put('tree', 10, 2), put('lamp', 7, 4),
      put('bed', 1, 7), put('cabinet', 5, 7), put('toybox', 5, 9), put('coffeetable', 10, 8), put('lamp', 13, 7),
      put('kitchen', 1, 12), put('cabinet', 4, 12), put('coffeetable', 6, 14), put('table', 9, 14), put('lamp', 12, 12), put('cabinet', 1, 16), put('bench', 5, 16), put('cabinet', 16, 12), put('plant', 16, 16),
      put('toybox', 1, 19), put('toybox', 16, 19), put('dogbed', 7, 20), put('cabinet', 1, 21), put('toybox', 16, 21), put('bench', 12, 20),
      put('toybox', 1, 24), entry('loft', 7, 24), put('toybox', 11, 25), put('toybox', 16, 24), put('cabinet', 1, 25), put('dogbed', 14, 25),
    ],
    dogs: [
      patrol('akita', 9, 4, [12, 4], [8, 2]), asleep('akita', 14, 25), patrol('shiba', 3, 14, [4, 16], [8, 13]), asleep('shiba', 7, 20),
      patrol('shiba', 15, 9, [15, 4], [15, 11]), patrol('yorkie', 11, 9, [8, 9], [12, 9]), asleep('yorkie', 4, 9), patrol('yorkie', 12, 21, [9, 21], [14, 20]),
    ],
    pickups: [item('cookie', 4, 20), item('coat', 14, 15), item('boots', 8, 8), item('hat', 13, 21)],
  },
];
