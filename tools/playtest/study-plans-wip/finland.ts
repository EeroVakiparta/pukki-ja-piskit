// Finland. Floor plans: docs/layouts/finland.md (house N here = house N there).
import type { LevelDef } from '../types';
import { asleep, awake, entry, item, patrol, put, rug } from './helpers';

export const FINLAND: LevelDef[] = [
  {
    // Settlement cottage: four rooms round one stack. Meet the spitz.
    id: 'finland-1', country: 'finland', house: 1, name: 'Asutustalo, Koivikkotie 3', gifts: 2,
    grid: [
      '##############', // 0
      '#......#,,,,,#', // 1  big room (tree) | bedroom
      '#......#,,,,,#', // 2
      '#......D,,,,,#', // 3
      '#......#,,,,,#', // 4
      '#......#####D#', // 5
      '#......#_____#', // 6  kitchen: range
      '####D###_____#', // 7
      '#......D_____#', // 8  hall
      '#......#_____#', // 9
      '#......#_____#', // 10
      '####D#########', // 11
      '#......#      ', // 12 porch
      '#......#      ', // 13
      '#......#      ', // 14
      '########      ', // 15
    ],
    floors: { '.': 'plank', ',': 'wood', '_': 'tile' },
    furniture: [
      rug(2, 3, 4, 2), rug(8, 8, 3, 2, 1),
      put('tree', 1, 1), put('sofa', 3, 1), put('lamp', 6, 1), put('bench', 3, 3), put('armchair', 1, 5), put('stove', 6, 5),
      put('bed', 9, 1), put('bookshelf', 11, 1), put('stove', 8, 4),
      entry('range', 8, 6), put('table', 11, 7), put('kitchen', 8, 10),
      put('bookshelf', 1, 8), put('bench', 1, 9),
      put('toybox', 1, 12), put('plant', 6, 12), put('dogbed', 1, 13),
    ],
    dogs: [patrol('spitz', 5, 4, [2, 4], [5, 3]), asleep('yorkie', 1, 13)],
    pickups: [item('cookie', 12, 9), item('gloves', 5, 13)],
  },
  {
    // The 1952 rintamamiestalo with its sauna wing. The Lapphund in the hall wakes everyone.
    id: 'finland-2', country: 'finland', house: 2, name: 'Rintamamiestalo, Koivukuja 4', gifts: 2,
    grid: [
      '    ##############', // 0
      '    #,,,,,,#.....#', // 1  living room (tree) | bedroom
      '    #,,,,,,#.....#', // 2
      '    #,,,,,,D.....#', // 3
      '    #,,,,,,#.....#', // 4
      '    #,,,,,,#####D#', // 5
      '    #,,,,,,#_____#', // 6  kitchen: range
      '######D#####_____#', // 7
      '#___#......D_____#', // 8  sauna | hall
      '#___#......#_____#', // 9
      '#___#......#_____#', // 10
      '###D##D###D#######', // 11
      '#_______#.....#   ', // 12 washroom | porch
      '#_______D.....#   ', // 13
      '#_______#.....#   ', // 14
      '###############   ', // 15
    ],
    floors: { '.': 'plank', ',': 'wood', '_': 'tile' },
    furniture: [
      rug(6, 3, 4, 3), rug(8, 8, 2, 3, 1),
      put('tree', 5, 1), put('sofa', 7, 1), put('lamp', 10, 1), put('coffeetable', 7, 3), put('armchair', 5, 5), put('stove', 10, 5),
      put('toybox', 12, 1), put('bed', 14, 1), put('cabinet', 16, 1), put('stove', 12, 4),
      entry('range', 12, 6), put('table', 15, 7), put('kitchen', 14, 9),
      put('cabinet', 5, 8), put('bench', 5, 9),
      put('special', 1, 8), put('bench', 1, 10), put('cabinet', 1, 12), put('bench', 1, 13),
      put('plant', 13, 12), put('dogbed', 13, 13),
    ],
    dogs: [patrol('lapphund', 8, 9, [8, 8], [8, 5]), asleep('spitz', 13, 13), asleep('yorkie', 12, 3)],
    pickups: [item('cookie', 1, 9), item('hat', 4, 13)],
  },
  {
    // Old farmhouse with a big tupa: long table, benches and beds to hop along.
    id: 'finland-3', country: 'finland', house: 3, name: 'Vanha Talonpoikaistalo, Kylänraitti 2', gifts: 2,
    grid: [
      '####################', // 0
      '#,,,,,,,,#....#....#', // 1  best room (tree) | chambers
      '#,,,,,,,,#....#....#', // 2
      '#,,,,,,,,D....#....#', // 3
      '#,,,,,,,,#....#....#', // 4
      '#,,,,,,,,####D##D###', // 5
      '#,,,,,,,,#.........#', // 6  tupa: hearth
      '#,,,,,,,,#.........#', // 7
      '#,,,,,,,,#.........#', // 8
      '#######D##.........#', // 9
      '#....#...D.........#', // 10 chamber | hall
      '#....#...#.........#', // 11
      '#....D...#.........#', // 12
      '#....#...#.........#', // 13
      '####################', // 14
    ],
    floors: { '.': 'plank', ',': 'wood', '_': 'tile' },
    furniture: [
      rug(3, 3, 4, 4), rug(12, 8, 3, 2, 1),
      put('tree', 1, 1), put('sofa', 3, 1), put('bookshelf', 6, 1), put('table', 4, 4), put('bench', 4, 6), put('armchair', 1, 7), put('stove', 8, 7),
      put('bed', 12, 1), put('stove', 10, 3), put('bookshelf', 15, 1), put('bed', 17, 1), put('stove', 15, 3),
      entry('range', 10, 6), put('cabinet', 12, 6), put('dogbed', 14, 6), put('bed', 17, 6), put('armchair', 13, 9),
      put('bed', 10, 11), put('table', 14, 11), put('table', 16, 11), put('bench', 14, 13), put('bench', 16, 13),
      put('bed', 1, 10), put('stove', 4, 10), put('cabinet', 1, 13), put('bench', 6, 13), put('dogbed', 8, 12),
    ],
    dogs: [
      patrol('lapphund', 15, 9, [12, 10], [16, 9]), asleep('spitz', 8, 12), asleep('yorkie', 14, 6),
      patrol('yorkie', 7, 5, [2, 6], [7, 3]),
    ],
    pickups: [item('cookie', 18, 4), item('boots', 3, 12), item('cookie', 10, 1)],
  },
  {
    // Town rintamamiestalo, both floors: down from the children's room, then round the stack.
    id: 'finland-4', country: 'finland', house: 4, name: 'Rintamamiestalo, Puutarhakatu 8', gifts: 3,
    grid: [
      '##################', // 0
      '#..#,,,,,,,,,#...#', // 1  eaves store | gable room | eaves store
      '#..D,,,,,,,,,D...#', // 2
      '#..#,,,,,,,,,#...#', // 3
      '#..#,,,,,,,,,#...#', // 4
      '#D########D#######', // 5
      '#,,,,,,,#........#', // 6  children's room (stove) | landing
      '#,,,,,,,D........#', // 7
      '#,,,,,,,#........#', // 8
      '#,,,,,,,#........#', // 9
      '###############S##', // 10
      '#.....#,,,,,,,#SS#', // 11 bedroom | living room (tree) | stairs
      '#.....#,,,,,,,#SS#', // 12
      '#.....D,,,,,,,#..#', // 13
      '#.....#,,,,,,,#..#', // 14
      '#.....#,,,,,,,#..#', // 15
      '##D#########D##..#', // 16
      '#______#......#..#', // 17 kitchen | hall
      '#______D......D..#', // 18
      '#______#......#..#', // 19
      '#______#......#..#', // 20
      '##################', // 21
    ],
    floors: { '.': 'plank', ',': 'wood', '_': 'tile' },
    labels: [{ tx: 12, ty: 7, text: 'Upstairs' }, { tx: 10, ty: 18, text: 'Downstairs' }],
    furniture: [
      rug(8, 12, 4, 3), rug(5, 3, 6, 1, 1), rug(10, 7, 5, 2, 1),
      entry('range', 6, 6), put('bed', 3, 6), put('toybox', 1, 8),
      put('bed', 5, 1), put('bookshelf', 7, 1), put('bed', 10, 1), put('stove', 8, 3), put('toybox', 4, 3),
      put('toybox', 1, 1), put('cabinet', 16, 1), put('toybox', 16, 3), put('bench', 11, 8), put('plant', 16, 6), put('lamp', 9, 8),
      put('bed', 1, 11), put('cabinet', 5, 11), put('stove', 5, 14),
      put('lamp', 7, 11), put('sofa', 8, 11), put('tree', 12, 11), put('coffeetable', 9, 13), put('stove', 7, 14),
      put('kitchen', 4, 17), put('table', 3, 18), put('dogbed', 1, 19), put('cabinet', 8, 17), put('bench', 8, 20), put('dogbed', 13, 19),
    ],
    dogs: [
      patrol('lapphund', 10, 18, [12, 18], [9, 18]), asleep('spitz', 13, 19), asleep('yorkie', 1, 19),
      patrol('yorkie', 9, 3, [5, 4], [11, 4]), patrol('spitz', 10, 14, [8, 14], [11, 14]),
    ],
    pickups: [item('cookie', 14, 1), item('cookie', 5, 19), item('coat', 1, 2), item('gloves', 9, 19)],
  },
  {
    // Finale, the homestead: Santa comes down the sauna chimney and has to cross the snowy yard.
    id: 'finland-5', country: 'finland', house: 5, name: 'Pihasauna ja Rintamamiestalo, Metsätie 1', gifts: 4,
    grid: [
      '#################', // 0
      '#........#......#', // 1  bedrooms upstairs
      '#........D......#', // 2
      '#........#......#', // 3
      '#........#......#', // 4
      '######D###......#', // 5
      '#........D......#', // 6  landing
      '#........#......#', // 7
      '#S###############', // 8
      '#SS#......#.....#', // 9  stairs | living room (tree) | bedroom
      '#SS#......#.....#', // 10
      '#..#......D.....#', // 11
      '#..#......#.....#', // 12
      '#..#......####D##', // 13
      '#..#......#,,,,,#', // 14 kitchen
      '#..####D###,,,,,#', // 15
      '#..#......D,,,,,#', // 16 hall
      '#..D......#,,,,,#', // 17
      '#..#......#,,,,,#', // 18
      '#####D###########', // 19
      '#......#________#', // 20 porch | yard
      '#......D________#', // 21
      '########________#', // 22
      '#_______________#', // 23
      '#_______________#', // 24
      '###D######D######', // 25
      '#.....#,,,,#,,,,#', // 26 woodshed | dressing room (chimney) | sauna
      '#.....D,,,,D,,,,#', // 27
      '#.....#,,,,#,,,,#', // 28
      '#################', // 29
    ],
    floors: { '.': 'plank', ',': 'tile', '_': 'snow' },
    labels: [{ tx: 7, ty: 6, text: 'Upstairs' }, { tx: 8, ty: 17, text: 'Downstairs' }],
    furniture: [
      rug(5, 11, 4, 3), rug(5, 16, 3, 2, 1),
      entry('range', 7, 26), put('armchair', 10, 26), put('special', 14, 26), put('bench', 12, 28), put('bench', 14, 28),
      put('bookshelf', 1, 26), put('toybox', 5, 26),
      put('plant', 14, 20), put('plant', 2, 23), put('dogbed', 13, 23), put('bench', 6, 23),
      put('plant', 1, 20), put('dogbed', 2, 20),
      put('bench', 8, 18), put('kitchen', 11, 14), put('table', 13, 17), put('bed', 12, 9), put('stove', 11, 12),
      put('tree', 4, 9), put('sofa', 6, 9), put('stove', 9, 14), put('armchair', 4, 13), put('coffeetable', 6, 12),
      put('bed', 1, 1), put('bed', 4, 1), put('stove', 8, 3), put('bookshelf', 3, 6), put('bed', 14, 1), put('stove', 10, 5), put('bookshelf', 11, 6), put('toybox', 15, 6),
    ],
    dogs: [
      patrol('spitz', 13, 23, [13, 21], [5, 24], [13, 24]), patrol('lapphund', 6, 17, [8, 17], [5, 17]), asleep('yorkie', 2, 20),
      patrol('yorkie', 7, 11, [5, 12], [8, 13]), awake('yorkie', 12, 4), asleep('spitz', 13, 16), patrol('spitz', 9, 11, [9, 13], [8, 10]),
    ],
    pickups: [item('cookie', 12, 26), item('cookie', 7, 1), item('coat', 14, 6), item('hat', 2, 27), item('boots', 3, 20)],
  },
];
