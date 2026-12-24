import type { LevelDef } from '../types';
import { asleep, item, oneStorey, patrol, put, rug } from './helpers';

export const USA: LevelDef[] = [
  {
    // Tutorial: walk, tiptoe past the bulldog, shake off one yorkie.
    id: 'usa-1', country: 'usa', house: 1, name: 'Maple Street 12', gifts: 1,
    ...oneStorey({
      grid: [
        '###########', // 0
        '#,,,,,,,,,#', // 1  living room: tree and yorkie
        '#,,,,,,,,,#', // 2
        '#,,,,,,,,,#', // 3
        '#,,,,,,,,,#', // 4
        '#,,,,,,,,,#', // 5
        '#####d#####', // 6
        '#.........#', // 7  den: sleeping bulldog
        '#.........#', // 8
        '#.........#', // 9
        '#.........#', // 10
        '#.........#', // 11
        '##d########', // 12
        '#.........#', // 13 hall: chimney
        '#.........#', // 14
        '#.........#', // 15
        '#.........#', // 16
        '###########', // 17
      ],
      floors: { '.': 'wood', ',': 'carpet' },
      furniture: [
        rug(3, 2, 5, 3),
        put('tree', 4, 1), put('lamp', 1, 1), put('bookshelf', 7, 1), put('armchair', 1, 4), put('plant', 9, 4),
        put('special', 7, 7), put('dogbed', 8, 10), put('coffeetable', 5, 9), put('plant', 1, 7), put('lamp', 9, 7),
        rug(4, 14, 4, 2, 1),
        put('fireplace', 5, 13), put('cabinet', 8, 13), put('armchair', 9, 15), put('toybox', 1, 15),
      ],
      dogs: [asleep('bulldog', 8, 10), patrol('yorkie', 7, 4, [2, 4], [8, 4])],
      pickups: [item('cookie', 1, 9)],
    }),
  },
  {
    // Meet the labrador: leave it a cookie and it forgets you.
    id: 'usa-2', country: 'usa', house: 2, name: 'Cookie Corner, Elm Avenue 7', gifts: 1,
    ...oneStorey({
      grid: [
        '##############', // 0
        '#.....#______#', // 1  den: chimney | kitchen: yorkie
        '#.....#______#', // 2
        '#.....#______#', // 3
        '#.....d______#', // 4
        '#.....#______#', // 5
        '#.....#______#', // 6
        '###d####d#####', // 7
        '#,,,,,,,,,,,,#', // 8  living room: labrador and tree
        '#,,,,,,,,,,,,#', // 9
        '#,,,,,,,,,,,,#', // 10
        '#,,,,,,,,,,,,#', // 11
        '#,,,,,,,,,,,,#', // 12
        '#,,,,,,,,,,,,#', // 13
        '#,,,,,,,,,,,,#', // 14
        '##############', // 15
      ],
      floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
      furniture: [
        rug(1, 3, 3, 2, 1), put('fireplace', 1, 1), put('bookshelf', 4, 1), put('armchair', 1, 5), put('lamp', 5, 5),
        put('kitchen', 8, 1), put('cabinet', 11, 1), put('table', 10, 3), put('dogbed', 12, 5), put('plant', 7, 5),
        rug(4, 9, 4, 3), put('special', 5, 8), put('coffeetable', 5, 10), put('sofa', 4, 12),
        put('bookshelf', 10, 8), put('tree', 10, 11), put('lamp', 1, 8), put('plant', 1, 13), put('lamp', 12, 13),
      ],
      dogs: [patrol('labrador', 9, 10, [9, 13], [2, 13], [9, 10]), asleep('yorkie', 12, 5)],
      pickups: [item('cookie', 2, 10), item('cookie', 8, 5)],
    }),
  },
  {
    // Tiptoe down the bulldog corridor, or run the gauntlet of the kids' room.
    id: 'usa-3', country: 'usa', house: 3, name: 'Snoring Hall, Liberty Lane 40', gifts: 2,
    ...oneStorey({
      grid: [
        '###############', // 0
        '#,,,,,,,,,,,,,#', // 1  living room: tree
        '#,,,,,,,,,,,,,#', // 2
        '#,,,,,,,,,,,,,#', // 3
        '#,,,,,,,,,,,,,#', // 4
        '#,,,,,,,,,,,,,#', // 5
        '##d######d#####', // 6
        '#...#_________#', // 7  corridor | kids' room
        '#...#_________#', // 8
        '#...#_________#', // 9
        '#...#_________#', // 10
        '#...#_________#', // 11
        '#...#_________#', // 12
        '##d######d#####', // 13
        '#.............#', // 14 hall: chimney
        '#.............#', // 15
        '#.............#', // 16
        '#.............#', // 17
        '###############', // 18
      ],
      floors: { '.': 'wood', ',': 'carpet', '_': 'carpet' },
      furniture: [
        rug(5, 2, 5, 3), put('tree', 6, 1), put('lamp', 4, 1), put('bookshelf', 10, 1), put('plant', 13, 1), put('sofa', 10, 4), put('armchair', 1, 1), put('toybox', 4, 4),
        put('dogbed', 3, 8), put('dogbed', 1, 11), put('plant', 1, 7),
        put('bed', 5, 7), put('bed', 12, 7), put('lamp', 7, 7), put('toybox', 6, 11), put('toybox', 11, 11), rug(8, 9, 3, 2, 1),
        rug(5, 15, 4, 2, 1), put('fireplace', 5, 14), put('bookshelf', 11, 14), put('coffeetable', 10, 16), put('lamp', 13, 16), put('armchair', 1, 16),
      ],
      dogs: [asleep('bulldog', 3, 8), asleep('bulldog', 1, 11), patrol('yorkie', 9, 8, [8, 11], [10, 8]), patrol('labrador', 12, 3, [3, 3], [12, 3])],
      pickups: [item('cookie', 9, 10), item('hat', 13, 11), item('cookie', 1, 9)],
    }),
  },
  {
    // Three ways north: labrador hallway, bulldog kitchen, yorkie passage.
    id: 'usa-4', country: 'usa', house: 4, name: 'Three Doors, Magnolia Court 3', gifts: 2,
    ...oneStorey({
      grid: [
        '################', // 0
        '#,,,,,,,,,,,,,,#', // 1  living room: tree
        '#,,,,,,,,,,,,,,#', // 2
        '#,,,,,,,,,,,,,,#', // 3
        '#,,,,,,,,,,,,,,#', // 4
        '#,,,,,,,,,,,,,,#', // 5
        '##d####d####d###', // 6
        '#..#_______#...#', // 7  hallway | kitchen | passage
        '#..#_______#...#', // 8
        '#..#_______#...#', // 9
        '#..d_______d...#', // 10
        '#..#_______#...#', // 11
        '#..#_______#...#', // 12
        '#..#_______#...#', // 13
        '##d####d####d###', // 14
        '#..............#', // 15 porch: chimney
        '#..............#', // 16
        '#..............#', // 17
        '#..............#', // 18
        '################', // 19
      ],
      floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
      furniture: [
        rug(8, 2, 6, 3), put('tree', 10, 1), put('lamp', 1, 1), put('special', 4, 1), put('sofa', 3, 4), put('bookshelf', 13, 1), put('plant', 14, 4),
        put('kitchen', 4, 7), put('cabinet', 9, 7), put('table', 6, 9), put('plant', 10, 12), put('dogbed', 9, 12), put('lamp', 4, 12),
        put('cabinet', 14, 7), put('toybox', 14, 11), put('plant', 1, 7),
        rug(3, 16, 4, 2, 1), put('fireplace', 4, 15), put('bookshelf', 9, 15), put('armchair', 14, 15), put('coffeetable', 9, 17), put('lamp', 14, 17), put('toybox', 1, 17),
      ],
      dogs: [
        patrol('labrador', 2, 8, [2, 12], [2, 7]), asleep('bulldog', 9, 12), patrol('yorkie', 13, 9, [12, 12], [13, 8]),
        patrol('yorkie', 8, 3, [2, 3], [13, 4]),
      ],
      pickups: [item('cookie', 5, 12), item('gloves', 14, 12)],
    }),
  },
  {
    // The manor: a long gallery of sleepers between Santa and the ballroom.
    id: 'usa-5', country: 'usa', house: 5, name: 'Grand Oak Manor', gifts: 3,
    ...oneStorey({
      grid: [
        '#################', // 0
        '#.....#_________#', // 1  study: chimney | kitchen
        '#.....#_________#', // 2
        '#.....d_________#', // 3
        '#.....#_________#', // 4
        '#.....#_________#', // 5
        '##d########d###d#', // 6
        '#,,,,,,,,,,,,,,,#', // 7  gallery
        '#,,,,,,,,,,,,,,,#', // 8
        '#,,,,,,,,,,,,,,,#', // 9
        '#,,,,,,,,,,,,,,,#', // 10
        '####d######d#####', // 11
        '#......#,,,,,,,,#', // 12 nursery | ballroom: tree
        '#......#,,,,,,,,#', // 13
        '#......#,,,,,,,,#', // 14
        '#......d,,,,,,,,#', // 15
        '#......#,,,,,,,,#', // 16
        '#......#,,,,,,,,#', // 17
        '#......#,,,,,,,,#', // 18
        '#......#,,,,,,,,#', // 19
        '#################', // 20
      ],
      floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
      furniture: [
        rug(1, 3, 4, 2, 1), put('fireplace', 1, 1), put('bookshelf', 4, 1), put('armchair', 5, 4), put('lamp', 1, 4),
        put('kitchen', 8, 1), put('kitchen', 11, 1), put('cabinet', 15, 1), put('table', 10, 3), put('plant', 7, 1), put('lamp', 7, 4),
        rug(4, 8, 9, 2), put('bookshelf', 4, 7), put('special', 7, 7), put('plant', 13, 7), put('dogbed', 7, 9), put('dogbed', 14, 9), put('lamp', 1, 7), put('armchair', 1, 9),
        put('bed', 1, 12), put('toybox', 3, 14), put('cabinet', 6, 12), put('toybox', 5, 18), put('dogbed', 2, 18), put('lamp', 1, 18), rug(2, 16, 4, 2, 1),
        rug(10, 14, 5, 4), put('tree', 12, 14), put('bookshelf', 13, 12), put('sofa', 9, 18), put('lamp', 15, 12), put('plant', 15, 18), put('lamp', 8, 12),
      ],
      dogs: [
        asleep('bulldog', 7, 9), asleep('bulldog', 14, 9), patrol('labrador', 13, 4, [8, 4], [14, 4]), asleep('yorkie', 2, 18),
        patrol('yorkie', 14, 17, [9, 17], [9, 13], [15, 14]), patrol('labrador', 10, 17, [15, 17], [10, 17]),
      ],
      pickups: [item('cookie', 15, 4), item('cookie', 10, 9), item('boots', 5, 9), item('cookie', 9, 15)],
    }),
  },
];
