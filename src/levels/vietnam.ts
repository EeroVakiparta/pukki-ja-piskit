import type { LevelDef } from '../types';
import { asleep, awake, item, oneStorey, patrol, put, rug } from './helpers';

export const VIETNAM: LevelDef[] = [
  {
    // Meet the chihuahuas in a tube house: narrow, deep, one wakes them all.
    id: 'vietnam-1', country: 'vietnam', house: 1, name: 'Silk Street 36, Hanoi', gifts: 3,
    ...oneStorey({
      grid: [
        '###########', // 0
        '#,,,,,,,,,#', // 1  altar room: tree
        '#,,,,,,,,,#', // 2
        '#,,,,,,,,,#', // 3
        '#,,,,,,,,,#', // 4
        '#,,,,,,,,,#', // 5
        '##d####d###', // 6
        '#...#_____#', // 7  passage | kitchen
        '#...#_____#', // 8
        '#...#_____#', // 9
        '#...d_____#', // 10
        '#...#_____#', // 11
        '##d####d###', // 12
        '#.........#', // 13 courtyard: chihuahuas
        '#.........#', // 14
        '#.........#', // 15
        '#.........#', // 16
        '#.........#', // 17
        '##d####d###', // 18
        '#____#....#', // 19 store | stairs
        '#____#....#', // 20
        '#____d....#', // 21
        '#____#....#', // 22
        '##d####d###', // 23
        '#.........#', // 24 shop: chimney
        '#.........#', // 25
        '#.........#', // 26
        '#.........#', // 27
        '###########', // 28
      ],
      floors: { '.': 'tile', ',': 'wood', '_': 'stone' },
      furniture: [
        put('tree', 4, 2), put('lamp', 1, 1), put('special', 7, 1), put('cabinet', 2, 1), put('plant', 9, 4), rug(3, 3, 4, 2),
        put('kitchen', 5, 7), put('cabinet', 9, 7), put('plant', 1, 7), put('dogbed', 3, 10), put('toybox', 9, 10),
        put('table', 4, 14), put('plant', 1, 13), put('plant', 9, 13), put('lamp', 9, 16), put('dogbed', 7, 16), put('dogbed', 2, 15), rug(3, 13, 4, 4, 1),
        put('bookshelf', 3, 19), put('toybox', 4, 21), put('cabinet', 9, 19),
        put('fireplace', 4, 24), put('lamp', 1, 26), put('armchair', 9, 24), put('coffeetable', 7, 26),
      ],
      dogs: [asleep('chihuahua', 7, 16), asleep('chihuahua', 2, 15), patrol('chihuahua', 6, 9, [6, 11], [8, 9]), patrol('yorkie', 7, 4, [2, 4], [8, 3]), asleep('bulldog', 3, 10)],
      pickups: [item('hat', 9, 9), item('boots', 4, 16)],
    }),
  },
  {
    // Meet the ridgeback: the fastest dog, and low tables do not stop it.
    id: 'vietnam-2', country: 'vietnam', house: 2, name: 'Boat Quay 11, Phu Quoc', gifts: 3,
    ...oneStorey({
      grid: [
        '#############', // 0
        '#.....#_____#', // 1  shop: chimney | kitchen
        '#.....#_____#', // 2
        '#.....d_____#', // 3
        '#.....#_____#', // 4
        '#.....#_____#', // 5
        '###d#####d###', // 6
        '#...........#', // 7  courtyard: ridgeback
        '#...........#', // 8
        '#...........#', // 9
        '#...........#', // 10
        '#...........#', // 11
        '#...........#', // 12
        '#...........#', // 13
        '##d#####d####', // 14
        '#...#_______#', // 15 passage | net store
        '#...#_______#', // 16
        '#...d_______#', // 17
        '#...#_______#', // 18
        '#...#_______#', // 19
        '##d#####d####', // 20
        '#,,,,,,,,,,,#', // 21 altar room: tree
        '#,,,,,,,,,,,#', // 22
        '#,,,,,,,,,,,#', // 23
        '#,,,,,,,,,,,#', // 24
        '#,,,,,,,,,,,#', // 25
        '#############', // 26
      ],
      floors: { '.': 'tile', ',': 'wood', '_': 'stone' },
      furniture: [
        put('fireplace', 1, 1), put('cabinet', 5, 1), put('armchair', 1, 4), put('lamp', 5, 4),
        put('kitchen', 8, 1), put('plant', 11, 4), put('toybox', 7, 4),
        put('table', 5, 9), put('coffeetable', 2, 11), put('coffeetable', 8, 11), put('special', 5, 7), put('plant', 1, 7), put('plant', 11, 7), put('lamp', 1, 12), put('lamp', 11, 12), rug(4, 8, 4, 4, 1),
        put('cabinet', 1, 15), put('toybox', 3, 15), put('bookshelf', 6, 15), put('table', 9, 16), put('dogbed', 10, 18), put('lamp', 5, 18),
        put('tree', 10, 21), put('special', 4, 21), put('plant', 7, 21), put('lamp', 1, 24), put('sofa', 4, 24), rug(8, 22, 4, 2),
      ],
      dogs: [patrol('ridgeback', 9, 9, [9, 13], [3, 13], [3, 9]), asleep('yorkie', 10, 18), patrol('chihuahua', 2, 18, [2, 16], [3, 18]), awake('spitz', 7, 23)],
      pickups: [item('cookie', 10, 4), item('gloves', 10, 15)],
    }),
  },
  {
    // Two tube houses knocked into one: up, across and down, or over the crates.
    id: 'vietnam-3', country: 'vietnam', house: 3, name: 'Twin Houses, Market Street 88', gifts: 4,
    ...oneStorey({
      grid: [
        '####################', // 0
        '#........#,,,,,,,,,#', // 1  bedroom | parlour
        '#........#,,,,,,,,,#', // 2
        '#........d,,,,,,,,,#', // 3
        '#........#,,,,,,,,,#', // 4
        '#........#,,,,,,,,,#', // 5
        '###d###########d####', // 6
        '#____#...#.........#', // 7  kitchen | crates | courtyard
        '#____#...#.........#', // 8
        '#____d...#.........#', // 9
        '#____#...d.........#', // 10
        '#____#...#.........#', // 11
        '#____#...#.........#', // 12
        '#____#...#.........#', // 13
        '###d###d######d#####', // 14
        '#........#,,,,,,,,,#', // 15 shop: chimney | altar room: tree
        '#........#,,,,,,,,,#', // 16
        '#........#,,,,,,,,,#', // 17
        '#........#,,,,,,,,,#', // 18
        '#........#,,,,,,,,,#', // 19
        '#........#,,,,,,,,,#', // 20
        '####################', // 21
      ],
      floors: { '.': 'tile', ',': 'wood', '_': 'stone' },
      furniture: [
        put('bed', 1, 1), put('bed', 4, 1), put('cabinet', 7, 1), put('toybox', 6, 4), put('lamp', 1, 4),
        put('special', 13, 1), put('sofa', 12, 4), put('lamp', 18, 1), put('plant', 10, 1), put('cabinet', 11, 1), put('plant', 18, 4), rug(11, 2, 5, 2),
        put('kitchen', 1, 7), put('table', 1, 10), put('plant', 1, 12), put('dogbed', 4, 12),
        put('toybox', 6, 12), put('toybox', 7, 12), put('toybox', 8, 12), put('cabinet', 6, 7),
        put('table', 13, 10), put('plant', 10, 7), put('plant', 18, 7), put('coffeetable', 16, 12), put('lamp', 18, 12), put('lamp', 10, 12), rug(12, 9, 4, 4, 1),
        put('fireplace', 4, 15), put('lamp', 1, 15), put('coffeetable', 2, 18), put('armchair', 8, 19), put('plant', 1, 19),
        put('tree', 15, 17), put('special', 16, 15), put('lamp', 10, 15), put('lamp', 18, 19), put('coffeetable', 11, 19), rug(13, 17, 5, 3),
      ],
      dogs: [
        patrol('ridgeback', 12, 9, [16, 9], [16, 13], [12, 13]), asleep('chihuahua', 4, 12), patrol('chihuahua', 4, 4, [7, 4], [3, 4]), awake('chihuahua', 13, 3),
        patrol('ridgeback', 12, 17, [12, 20], [17, 20], [12, 17]), awake('yorkie', 7, 9),
      ],
      pickups: [item('cookie', 5, 4), item('boots', 11, 12), item('coat', 18, 18)],
    }),
  },
  {
    // The courtyard pack: four wings, one yard, and everyone lives in the yard.
    id: 'vietnam-4', country: 'vietnam', house: 4, name: 'Pack Courtyard, Hue', gifts: 4,
    ...oneStorey({
      grid: [
        '#####################', // 0
        '#,,,,,#.......#_____#', // 1  altar room: tree | music room | kitchen
        '#,,,,,#.......#_____#', // 2
        '#,,,,,d.......d_____#', // 3
        '#,,,,,#.......#_____#', // 4
        '#,,,,,#.......#_____#', // 5
        '#,,,,,#.......#_____#', // 6
        '###d######d######d###', // 7
        '#...................#', // 8  courtyard
        '#...................#', // 9
        '#...................#', // 10
        '#...................#', // 11
        '#...................#', // 12
        '#...................#', // 13
        '#...................#', // 14
        '#...................#', // 15
        '###d######d######d###', // 16
        '#_____#,,,,,,,#.....#', // 17 store | bedroom | shop: chimney
        '#_____#,,,,,,,#.....#', // 18
        '#_____d,,,,,,,#.....#', // 19
        '#_____#,,,,,,,d.....#', // 20
        '#_____#,,,,,,,#.....#', // 21
        '#_____#,,,,,,,#.....#', // 22
        '#####################', // 23
      ],
      floors: { '.': 'tile', ',': 'wood', '_': 'stone' },
      furniture: [
        put('tree', 2, 1), put('lamp', 1, 1), put('plant', 5, 1), put('plant', 1, 5), put('toybox', 5, 5), rug(1, 3, 4, 2),
        put('bookshelf', 8, 1), put('table', 9, 3), put('lamp', 13, 1), put('armchair', 7, 5), put('plant', 13, 5),
        put('kitchen', 15, 1), put('cabinet', 18, 1), put('table', 17, 4), put('lamp', 15, 5),
        put('table', 6, 10), put('table', 13, 10), put('special', 13, 8), put('special', 6, 8), put('coffeetable', 9, 13), put('coffeetable', 4, 13), put('coffeetable', 15, 13), put('plant', 1, 8), put('plant', 19, 8), put('lamp', 1, 14), put('lamp', 19, 14), put('dogbed', 10, 11), put('dogbed', 4, 11), rug(8, 9, 5, 5, 1),
        put('cabinet', 1, 17), put('bookshelf', 4, 17), put('toybox', 2, 21), put('lamp', 5, 21),
        put('bed', 7, 17), put('bed', 12, 17), put('lamp', 9, 17), put('coffeetable', 9, 21),
        put('fireplace', 15, 17), put('cabinet', 19, 17), put('armchair', 19, 21), put('lamp', 15, 21),
      ],
      dogs: [
        asleep('chihuahua', 10, 11), asleep('chihuahua', 4, 11), patrol('chihuahua', 15, 11, [11, 9], [16, 12]), patrol('ridgeback', 5, 14, [15, 14], [3, 10]),
        patrol('yorkie', 10, 5, [8, 5], [12, 5]), awake('akita', 4, 4), patrol('ridgeback', 10, 19, [10, 20], [8, 20]),
      ],
      pickups: [item('cookie', 12, 21), item('hat', 5, 3), item('beard', 10, 9)],
    }),
  },
  {
    // The finale: three rooms deep, every dog of the coast between chimney and tree.
    id: 'vietnam-5', country: 'vietnam', house: 5, name: 'Lantern House, Hoi An', gifts: 4,
    ...oneStorey({
      grid: [
        '######################', // 0
        '#,,,,,,,,,,,,,,,,,,,,#', // 1  altar hall: tree
        '#,,,,,,,,,,,,,,,,,,,,#', // 2
        '#,,,,,,,,,,,,,,,,,,,,#', // 3
        '#,,,,,,,,,,,,,,,,,,,,#', // 4
        '#,,,,,,,,,,,,,,,,,,,,#', // 5
        '###d#######d######d###', // 6
        '#.....#________#.....#', // 7  bedroom | kitchen | music room
        '#.....#________#.....#', // 8
        '#.....#________d.....#', // 9
        '#.....d________#.....#', // 10
        '#.....#________#.....#', // 11
        '#.....#________#.....#', // 12
        '###d######d########d##', // 13
        '#....................#', // 14 courtyard
        '#....................#', // 15
        '#....................#', // 16
        '#....................#', // 17
        '#....................#', // 18
        '######d########d######', // 19
        '#.........#,,,,,,,,,,#', // 20 shop: chimney | guest room
        '#.........#,,,,,,,,,,#', // 21
        '#.........d,,,,,,,,,,#', // 22
        '#.........#,,,,,,,,,,#', // 23
        '#.........#,,,,,,,,,,#', // 24
        '######################', // 25
      ],
      floors: { '.': 'tile', ',': 'wood', '_': 'stone' },
      furniture: [
        put('tree', 17, 2), put('special', 11, 1), put('special', 14, 1), put('lamp', 1, 1), put('lamp', 20, 1), put('sofa', 4, 1), put('coffeetable', 5, 3), put('coffeetable', 9, 4), put('plant', 8, 1), put('plant', 20, 4), rug(15, 3, 5, 2),
        put('bed', 1, 7), put('cabinet', 4, 7), put('toybox', 5, 11), put('lamp', 1, 11),
        put('kitchen', 7, 7), put('cabinet', 14, 7), put('table', 11, 10), put('plant', 7, 11), put('lamp', 14, 11),
        put('bookshelf', 16, 7), put('coffeetable', 17, 11), put('plant', 20, 7), put('dogbed', 20, 9),
        put('table', 6, 15), put('table', 13, 15), put('special', 16, 14), put('coffeetable', 9, 17), put('plant', 1, 14), put('plant', 20, 14), put('lamp', 1, 17), put('lamp', 20, 17), put('dogbed', 17, 16), rug(9, 14, 4, 4, 1),
        put('fireplace', 2, 20), put('lamp', 9, 20), put('coffeetable', 5, 23), put('armchair', 1, 23), put('toybox', 8, 23),
        put('bed', 19, 20), put('bookshelf', 12, 20), put('table', 13, 22), put('lamp', 20, 23), put('dogbed', 17, 23),
      ],
      dogs: [
        patrol('ridgeback', 4, 17, [11, 14], [16, 18], [4, 17]), asleep('chihuahua', 17, 16), asleep('bulldog', 17, 23), patrol('chihuahua', 9, 11, [8, 9], [13, 9]), awake('shiba', 13, 11),
        asleep('yorkie', 20, 9), awake('akita', 16, 4), patrol('yorkie', 4, 11, [2, 11], [4, 9]), patrol('ridgeback', 7, 4, [17, 5], [3, 4]),
      ],
      pickups: [item('cookie', 11, 22), item('coat', 15, 23), item('beard', 9, 15)],
    }),
  },
];
