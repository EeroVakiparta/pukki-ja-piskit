// Five real American houses, storey for storey from their listing plans:
// docs/layouts/real/usa.md (houses 1 to 5). Outside doors are walls; a flight of
// stairs is one S tile, the rest of the flight is solid or a low box.
import type { LevelDef } from '../types';
import { asleep, entry, item, patrol, put, rug, sized, stairs, storey } from './helpers';

export const USA: LevelDef[] = [
  {
    // Tutorial: round the sofa, tiptoe past the bulldog, shake off one yorkie.
    id: 'usa-1', country: 'usa', house: 1, name: 'Brick ranch', gifts: 1,
    real: { place: 'Milford, Ohio', facts: '3 bed · 2.5 bath · 1,782 sq ft · 1988', source: 'homes.com' },
    storeys: [
      storey('1', {
        grid: [
          '###W#####W########W####W##W#', // 0
          '#,,,,,,D___#________#____#,#', // 1
          'W,,,,,,#####________#____D,#', // 2
          '#,,,,,,#___#________######,#', // 3
          '#,,,,,,#___#________#,,,,,,#', // 4
          '######D#D###________#,,,,,,#', // 5
          '######......________#,,,,,,#', // 6
          '#,,,,D.#####__#######,,,,,,#', // 7
          '#,,,,#D#####........#,,,,,,#', // 8
          'W,,,,#,,,,,#.........,,,,,,#', // 9
          '#,,,,#,,,,,#.........,,,,,,#', // 10
          '#,,,,#,,,,,#........#,,,,,,#', // 11
          '###W####W#######WW####W##W##', // 12
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
        labels: [
          { tx: 2, ty: 3, text: 'Bedroom' }, { tx: 3, ty: 8, text: 'Bedroom' }, { tx: 7, ty: 10, text: 'Bedroom' },
          { tx: 14, ty: 2, text: 'Kitchen' }, { tx: 13, ty: 10, text: 'Dining' }, { tx: 22, ty: 6, text: 'Living' },
          { tx: 22, ty: 1, text: 'Laundry' },
        ],
        furniture: [
          put('bed', 3, 1), put('lamp', 1, 1), put('cabinet', 5, 3), put('cabinet', 10, 1), put('special', 9, 3, 2),
          put('bed', 1, 8), put('plant', 4, 10), put('lamp', 1, 7), put('bed', 9, 9), put('bookshelf', 7, 9),
          put('kitchen', 16, 1), put('cabinet', 19, 1), put('cabinet', 19, 3), put('table', 15, 3), put('plant', 12, 1),
          put('table', 15, 9), put('special', 17, 8, 1), put('plant', 12, 8), put('lamp', 19, 8), put('laundry', 21, 1),
          entry('fireplace', 23, 4), put('lamp', 21, 4), rug(22, 5, 3, 2), put('sofa', 22, 7), put('special', 25, 8),
          put('tree', 24, 9), put('plant', 22, 4),
        ],
        dogs: [asleep('bulldog', 26, 7), patrol('yorkie', 21, 10, [14, 10], [22, 9])],
        pickups: [item('cookie', 21, 7), item('cookie', 13, 5), item('cookie', 6, 10)],
      }),
    ],
    links: [],
  },
  {
    // First stairs: land in the lower family room, the tree is upstairs. Meet the labrador.
    id: 'usa-2', country: 'usa', house: 2, name: 'Raised ranch', gifts: 1,
    real: { place: 'Tallmadge, Ohio', facts: '3 bed · 2 bath · 1,548 sq ft · 1957', source: 'homes.com' },
    storeys: [
      storey('B', {
        grid: [
          '##WW##WW############', // 0
          '#............#_____#', // 1
          '#............#_____#', // 2
          '#............#_____W', // 3
          '###S.........#_____#', // 4
          '###..........#_____#', // 5
          '###########D##_____#', // 6
          '#,,,,,,,,,,,,#_____#', // 7
          'W,,,,,,,,,,,,#_____W', // 8
          '#,,,,,,,,,,,,D_____#', // 9
          '#,,,,,,,,#D###_____#', // 10
          '#,,,,,,,,#,,,#_____#', // 11
          '##########W#####W###', // 12
        ],
        floors: { '.': 'carpet', ',': 'tile', '_': 'stone' },
        labels: [
          { tx: 6, ty: 3, text: 'Family room' }, { tx: 7, ty: 8, text: 'Utility' }, { tx: 16, ty: 5, text: 'Garage' },
        ],
        furniture: [
          entry('fireplace', 8, 1), put('lamp', 1, 1), put('special', 4, 1), put('sofa', 7, 4), put('coffeetable', 5, 3),
          rug(5, 2, 4, 2, 1), put('bookshelf', 11, 1), put('armchair', 11, 3), put('plant', 1, 3), put('dogbed', 16, 3),
          put('cabinet', 1, 7), put('cabinet', 2, 7), put('laundry', 4, 9), put('kitchen', 5, 7), put('cabinet', 3, 7),
          put('table', 7, 10), put('special', 11, 11, 2), put('bookshelf', 15, 1), put('cabinet', 18, 1),
          sized('bench', 18, 5, 1, 2), put('toybox', 16, 9), put('laundry', 16, 7), put('plant', 14, 1), put('toybox', 3, 5),
        ],
        dogs: [patrol('yorkie', 5, 4, [10, 5], [3, 2]), asleep('yorkie', 16, 3)],
        pickups: [item('cookie', 2, 9), item('cookie', 17, 10)],
      }),
      storey('1', {
        grid: [
          '###W#WW###W#####W###', // 0
          '#_______#,,,,#,,,,,#', // 1
          '#_______#,,,,#,,,,,W', // 2
          '#_______#,,,,#,,,,,#', // 3
          '#S####..#,,,,#,,,,,#', // 4
          '#.####..####D#D#####', // 5
          '######..####...#####', // 6
          '#..............D,,,#', // 7
          '#........#D#####,,,W', // 8
          'W........#__#,,#,,,#', // 9
          '#........#__#,,D,,,#', // 10
          '#........#__#,,#,,,#', // 11
          '#####WW####W#####W##', // 12
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
        labels: [
          { tx: 3, ty: 2, text: 'Kitchen' }, { tx: 3, ty: 8, text: 'Living' }, { tx: 13, ty: 6, text: 'Hall' },
          { tx: 11, ty: 3, text: 'Bedroom' }, { tx: 15, ty: 2, text: 'Bedroom' }, { tx: 16, ty: 9, text: 'Bedroom' },
        ],
        furniture: [
          put('kitchen', 1, 1), put('cabinet', 4, 1), put('kitchen', 3, 3), sized('bench', 7, 4, 1, 2), put('special', 1, 7),
          rug(1, 8, 4, 2), put('sofa', 1, 10), put('plant', 8, 11), put('lamp', 4, 7), put('tree', 5, 9), put('bed', 9, 1),
          put('lamp', 11, 1), put('bed', 17, 1), put('bookshelf', 14, 1), put('toybox', 16, 3), put('bed', 17, 8),
          put('lamp', 18, 7), put('cabinet', 13, 9), put('special', 10, 11, 2), put('toybox', 1, 5),
        ],
        dogs: [patrol('labrador', 7, 8, [4, 9], [12, 7]), asleep('bulldog', 10, 7)],
        pickups: [item('cookie', 6, 2), item('cookie', 16, 9)],
      }),
    ],
    links: [stairs(0, 3, 4, 1, 1, 4)],
    mom: { storey: 1, tx: 3, ty: 8 },
  },
  {
    // Up half a flight from the wood stove; the bedrooms and the garage are worth a look.
    id: 'usa-3', country: 'usa', house: 3, name: 'Split-level', gifts: 2,
    real: { place: 'Harrisburg, Pennsylvania', facts: '3 bed · 2 bath · 1,200 sq ft · 1960', source: 'homes.com' },
    storeys: [
      storey('B', {
        grid: [
          '##########', // 0
          '#...D,,,,#', // 1
          '#...#,####', // 2
          '#...#,#,,#', // 3
          '###.###D##', // 4
          '#.......S#', // 5
          '#........#', // 6
          '#........#', // 7
          '#........#', // 8
          '#........#', // 9
          '##W##W####', // 10
        ],
        floors: { '.': 'carpet', ',': 'tile' },
        labels: [
          { tx: 5, ty: 7, text: 'Living' }, { tx: 2, ty: 2, text: 'Room' },
        ],
        furniture: [
          entry('range', 1, 5), put('cabinet', 4, 5), put('special', 5, 5), put('sofa', 4, 8), put('coffeetable', 5, 7),
          put('lamp', 8, 9), put('armchair', 1, 8), rug(4, 6, 3, 2, 1), put('plant', 8, 7), put('bookshelf', 1, 1),
          put('toybox', 1, 3), put('cabinet', 8, 1), put('cabinet', 5, 3),
        ],
        dogs: [asleep('labrador', 6, 9), asleep('yorkie', 2, 2)],
        pickups: [item('cookie', 3, 8), item('hat', 7, 1)],
      }),
      storey('1', {
        grid: [
          '###W##########W##########', // 0
          '#,,,,,#__#______D~~~~~~~#', // 1
          'W,,,,,#__#______#~~~~~~~#', // 2
          '#,,,,,#__#______#~~~~~~~W', // 3
          '#####D#D###.##.##~~~~~~~#', // 4
          '#####...##S.....#~~~~~~~#', // 5
          '#,,,D...........#~~~~~~~#', // 6
          '#,,,##D###......#~~~~~~~#', // 7
          'W,,,##,,,#......#~~~~~~~W', // 8
          '#,,,#,,,,#......#~~~~~~~#', // 9
          '#,,,#,,,,##.....#~~~~~~~#', // 10
          '##W##########WW##########', // 11
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile', '~': 'stone' },
        labels: [
          { tx: 3, ty: 1, text: 'Bedroom' }, { tx: 2, ty: 8, text: 'Bedroom' }, { tx: 7, ty: 8, text: 'Bedroom' },
          { tx: 12, ty: 2, text: 'Kitchen' }, { tx: 13, ty: 7, text: 'Dining' }, { tx: 20, ty: 5, text: 'Garage' },
        ],
        furniture: [
          put('kitchen', 10, 1), put('cabinet', 13, 1), put('table', 12, 6), put('tree', 13, 8), put('plant', 15, 5),
          put('lamp', 15, 8), put('special', 10, 9, 1), rug(11, 8, 2, 2), put('bed', 1, 1), put('lamp', 4, 1), put('bed', 1, 8),
          put('cabinet', 1, 6), put('bed', 7, 8), put('special', 7, 1, 2), put('cabinet', 8, 3), put('bookshelf', 18, 1),
          put('cabinet', 23, 2), sized('bench', 23, 5, 1, 2), put('laundry', 19, 8), put('toybox', 21, 3),
        ],
        dogs: [
          patrol('yorkie', 12, 9, [11, 8], [14, 5]), asleep('bulldog', 13, 2), patrol('labrador', 7, 5, [5, 6], [9, 6]),
          asleep('yorkie', 5, 9),
        ],
        pickups: [item('cookie', 12, 3), item('gloves', 20, 9), item('boots', 13, 5), item('cookie', 3, 9)],
      }),
    ],
    links: [stairs(0, 8, 5, 1, 10, 5)],
    mom: { storey: 1, tx: 14, ty: 6 },
  },
  {
    // Three storeys: past the kitchen peninsula to the front windows; clothes in the cellar and the attic.
    id: 'usa-4', country: 'usa', house: 4, name: 'Cape Cod', gifts: 2,
    real: { place: 'Dracut, Massachusetts', facts: '3 bed · 2 bath · 1,289 sq ft · 1960', source: 'homes.com' },
    storeys: [
      storey('B', {
        grid: [
          '######W###W###', // 0
          '#____#_______#', // 1
          '#____#_______W', // 2
          '#____##D######', // 3
          '#.......D,,,,#', // 4
          '######..#,,,,#', // 5
          '#,,,,D.##,,,,#', // 6
          'W,,,,#.##,,,,W', // 7
          '#,,,,#.S######', // 8
          '#,#,,#.......#', // 9
          '##############', // 10
        ],
        floors: { '.': 'stone', ',': 'carpet', '_': 'tile' },
        labels: [
          { tx: 2, ty: 2, text: 'Laundry' }, { tx: 2, ty: 7, text: 'Office' }, { tx: 11, ty: 5, text: 'Bedroom' },
        ],
        furniture: [
          put('cabinet', 1, 1), put('laundry', 3, 1), put('bookshelf', 7, 1), put('cabinet', 12, 1), put('cabinet', 6, 1),
          put('plant', 1, 4), put('bookshelf', 1, 6), put('table', 1, 7), put('lamp', 4, 8), put('bed', 11, 4),
          put('cabinet', 1, 9), put('sofa', 9, 9), put('toybox', 12, 9),
        ],
        dogs: [asleep('bulldog', 9, 7), patrol('yorkie', 7, 5, [7, 4], [3, 4])],
        pickups: [item('coat', 10, 2), item('cookie', 4, 7)],
      }),
      storey('1', {
        grid: [
          '########                    ', // 0
          '#~~~~~~#######              ', // 1
          'W~~~~~~#,,,,,#              ', // 2
          '#~~~~~~#,,,,,####W###W###W##', // 3
          '#~~~~~~#,,,,,##____#___#___#', // 4
          '#~~~~~~#,,,,,._____#___#___#', // 5
          '#~~~~~~#,,,,,._____##_##___#', // 6
          '#~~~~~~D,,,,,#.....##D##___#', // 7
          'W~~~~~~#,,,,,#..........#__#', // 8
          '#~~~~~~##WW###.....##.#D##D#', // 9
          '########     #......#S#,,,,#', // 10
          '             #......#.#,,,,#', // 11
          '             W......S##,,,,W', // 12
          '             #.......##,,,,#', // 13
          '             ##WW#######W###', // 14
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile', '~': 'stone' },
        labels: [
          { tx: 3, ty: 5, text: 'Garage' }, { tx: 9, ty: 5, text: 'Living' }, { tx: 16, ty: 5, text: 'Kitchen' },
          { tx: 17, ty: 9, text: 'Dining' }, { tx: 24, ty: 10, text: 'Bedroom' },
        ],
        furniture: [
          put('bookshelf', 1, 3), put('cabinet', 6, 3), sized('bench', 1, 5, 1, 2), put('toybox', 5, 8), put('laundry', 3, 2),
          entry('fireplace', 11, 2), put('lamp', 8, 2), put('sofa', 9, 4), put('special', 9, 8), put('plant', 12, 7),
          rug(9, 5, 3, 2), put('kitchen', 15, 4), put('cabinet', 18, 4), put('kitchen', 14, 7), put('table', 17, 10),
          put('tree', 14, 11), put('lamp', 14, 8), put('special', 20, 4, 2), put('cabinet', 22, 4), put('cabinet', 24, 4),
          put('plant', 26, 4), put('bed', 25, 11), put('lamp', 23, 13), put('toybox', 21, 11), put('toybox', 20, 13),
        ],
        dogs: [patrol('labrador', 16, 9, [18, 8], [16, 12]), patrol('yorkie', 10, 7, [8, 5], [12, 5]), asleep('yorkie', 26, 10)],
        pickups: [item('cookie', 14, 5), item('cookie', 5, 4), item('hat', 19, 11)],
      }),
      storey('2', {
        grid: [
          '###############', // 0
          '#,,,,##..###,,#', // 1
          '#,,,,,D..D,,,,#', // 2
          'W,,,,,##S#,,,,W', // 3
          '#,,,,,##.#,,,,#', // 4
          '#,,,,#####,,,,#', // 5
          '###############', // 6
        ],
        floors: { '.': 'wood', ',': 'carpet' },
        labels: [
          { tx: 2, ty: 2, text: 'Bedroom' }, { tx: 12, ty: 2, text: 'Bedroom' },
        ],
        furniture: [
          put('bed', 1, 2), put('lamp', 1, 1), put('cabinet', 4, 1), put('cabinet', 5, 3), put('bed', 12, 1),
          put('toybox', 10, 4), put('plant', 13, 4), put('toybox', 8, 4),
        ],
        dogs: [asleep('yorkie', 4, 4)],
        pickups: [item('beard', 11, 3), item('cookie', 4, 2)],
      }),
    ],
    links: [stairs(0, 7, 8, 1, 21, 10), stairs(1, 20, 12, 2, 8, 3)],
    mom: { storey: 1, tx: 18, ty: 12 },
  },
  {
    // French doors, then a full chase loop round the stairs: dining room, hall, entry, kitchen.
    id: 'usa-5', country: 'usa', house: 5, name: 'Two-story Colonial', gifts: 3,
    real: { place: 'Westford, Massachusetts', facts: '4 bed · 2.5 bath · 2,168 sq ft · 1998', source: 'homes.com' },
    storeys: [
      storey('1', {
        grid: [
          '####WW########W###########', // 0
          '#,,,,,,,#...____#~~~~~~~~#', // 1
          '#,,,,,,,#...____#~~~~~~~~W', // 2
          '#,,,,,,,#...____#~~~~~~~~#', // 3
          '#,,,,,,,d...____#~~~~~~~~#', // 4
          '#,,,,,,,#...____D~~~~~~~~#', // 5
          '#########.##.####~~~~~~~~#', // 6
          '#,,,,#__#.##..###~~~~~~~~W', // 7
          '#,,,,#__D.##....#~~~~~~~~#', // 8
          '#,,,,#__#.##....#~~~~~~~~#', // 9
          '#,,,,####.S#....##########', // 10
          '#,,,,...........#         ', // 11
          '##W#W#.....#W#W##         ', // 12
          '     #######              ', // 13
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile', '~': 'stone' },
        labels: [
          { tx: 5, ty: 3, text: 'Living' }, { tx: 10, ty: 3, text: 'Dining' }, { tx: 13, ty: 3, text: 'Kitchen' },
          { tx: 3, ty: 10, text: 'Family' }, { tx: 8, ty: 11, text: 'Entry' }, { tx: 14, ty: 10, text: 'Dining' },
          { tx: 21, ty: 4, text: 'Garage' },
        ],
        furniture: [
          entry('fireplace', 1, 1), put('bookshelf', 4, 1), put('special', 6, 1), put('sofa', 2, 4), rug(2, 3, 3, 1),
          put('lamp', 7, 5), put('plant', 1, 4), put('table', 10, 2), put('kitchen', 12, 1), put('cabinet', 15, 1),
          put('cabinet', 15, 4), put('tree', 1, 7), put('special', 3, 7, 1), put('armchair', 4, 9), put('lamp', 4, 8),
          rug(2, 9, 2, 2), put('cabinet', 6, 7), put('plant', 6, 12), put('table', 13, 8), put('plant', 15, 8),
          put('lamp', 13, 7), put('cabinet', 10, 12), put('bookshelf', 18, 1), put('cabinet', 23, 1),
          sized('bench', 24, 4, 1, 2), put('laundry', 20, 6), put('toybox', 18, 8),
        ],
        dogs: [
          patrol('labrador', 9, 3, [11, 4], [9, 8]), asleep('bulldog', 12, 9), patrol('yorkie', 3, 10, [8, 11], [13, 11]),
          asleep('yorkie', 5, 2), asleep('labrador', 21, 8),
        ],
        pickups: [item('cookie', 13, 5), item('gloves', 9, 9), item('boots', 22, 2), item('cookie', 15, 10)],
      }),
      storey('2', {
        grid: [
          '##W##W###W###W#W#', // 0
          '##,,,,,##__#,,,,#', // 1
          '#,,,,,,##__#,,,,#', // 2
          '#,,,,,,,D__#,,,,#', // 3
          '#,,,,,,,####,,,,#', // 4
          '#,,,,,,,D..D,,,,#', // 5
          '######D##..######', // 6
          '#####...#.S######', // 7
          '#,,,#####..#,,,,#', // 8
          '#,,,#___D..#,,,,#', // 9
          '#,,,#####..#,,,,#', // 10
          '#,,,,D.....D,,,,#', // 11
          '##W#W#....###W#W#', // 12
          '     ##WW###     ', // 13
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
        labels: [
          { tx: 4, ty: 3, text: 'Bedroom' }, { tx: 13, ty: 4, text: 'Bedroom' }, { tx: 2, ty: 9, text: 'Bedroom' },
          { tx: 8, ty: 11, text: 'Hall' }, { tx: 13, ty: 10, text: 'Bedroom' },
        ],
        furniture: [
          sized('bench', 10, 8, 1, 2), put('bed', 2, 1), put('lamp', 4, 1), put('bookshelf', 1, 4), put('cabinet', 1, 2),
          put('lamp', 1, 3), put('special', 5, 1), put('bed', 14, 1), put('toybox', 12, 2), put('bed', 1, 8), put('lamp', 3, 8),
          put('bed', 14, 8), put('bookshelf', 12, 8), put('special', 9, 1, 2), put('cabinet', 5, 9), put('plant', 9, 12),
        ],
        dogs: [patrol('yorkie', 8, 11, [9, 9], [6, 12]), asleep('bulldog', 5, 4), asleep('yorkie', 13, 9)],
        pickups: [item('coat', 6, 3), item('cookie', 3, 10), item('trousers', 13, 2)],
      }),
    ],
    links: [stairs(0, 10, 10, 1, 10, 7)],
    mom: { storey: 0, tx: 1, ty: 10 },
  },
];
