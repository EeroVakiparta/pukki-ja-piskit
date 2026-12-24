// Vietnam. Floor plans: docs/layouts/vietnam.md (house N here = house N there).
// The storeys of a tube house lie side by side: roof on the left, street level on the right.
import type { LevelDef } from '../types';
import { asleep, entry, item, patrol, put } from './helpers';

export const VIETNAM: LevelDef[] = [
  {
    // Small alley tube house. Meet the chihuahuas: wake one and they all come.
    id: 'vietnam-1', country: 'vietnam', house: 1, name: 'Alley House, Ngõ 36 Hàng Lụa', gifts: 3,
    grid: [
      '#############', // 0
      '#~~~~~#.....#', // 1  roof terrace || kitchen
      '#~~~~~S.....#', // 2
      '#~~~~~#.....#', // 3
      '#~~~~~#.....#', // 4
      '##D####D###D#', // 5
      '#.....#.....#', // 6  landing || stairwell
      '#...__S...__#', // 7
      '#...__#...__#', // 8
      '###D###D###D#', // 9
      '#,,,,,#.....#', // 10 bedroom with altar || living room (tree)
      '#,,,,,#.....#', // 11
      '#,,,,,#.....#', // 12
      '#,,,,,#.....#', // 13
      '#############', // 14
    ],
    floors: { '.': 'tile', ',': 'wood', '_': 'stone', '~': 'terrace' },
    labels: [{ tx: 2, ty: 6, text: '2nd floor' }, { tx: 9, ty: 7, text: '1st floor' }],
    furniture: [
      entry('ladder', 1, 1), put('laundry', 3, 3), put('plant', 5, 3),
      put('kitchen', 8, 1), put('cabinet', 11, 1), put('table', 9, 2),
      put('cabinet', 1, 7), put('lamp', 1, 6), put('plant', 10, 7), put('lamp', 9, 6),
      put('altar', 1, 10), put('bed', 4, 10), put('lamp', 1, 12),
      put('tree', 8, 10), put('sofa', 7, 13), put('scooter', 10, 13),
    ],
    dogs: [asleep('yorkie', 11, 11), patrol('chihuahua', 8, 3, [11, 4], [8, 4]), asleep('chihuahua', 3, 12), asleep('chihuahua', 11, 3), patrol('ridgeback', 10, 12, [8, 12], [10, 10])],
    pickups: [item('cookie', 2, 11), item('hat', 9, 7)],
  },
  {
    // Three-bay country house round a big brick yard. Meet the ridgeback: fastest of them all.
    id: 'vietnam-2', country: 'vietnam', house: 2, name: 'Three-Bay House, Đường Lâm Village', gifts: 3,
    grid: [
      '#################', // 0
      '#,,,#,,,,,,,#,,,#', // 1  end room | main hall (tree, altar) | end room
      '#,,,#,,,,,,,#,,,#', // 2
      '#,,,#,,,,,,,#,,,#', // 3
      '#,,,D,,,,,,,D,,,#', // 4
      '#####D##D##D#####', // 5
      '#...............#', // 6  veranda
      '#~~~~~~~~~~######', // 7  yard
      '#~~~~~~~~~~#____#', // 8  kitchen (hearth)
      '#~~~~~~~~~~#____#', // 9
      '#~~~~~~~~~~D____#', // 10
      '#~~~~~~~~~~#____#', // 11
      '#~~~~~~~~~~#D####', // 12
      '#~~~~~~~~~~#____#', // 13 store
      '#~~~~~~~~~~D____#', // 14
      '#~~~~~~~~~~#____#', // 15
      '#################', // 16
    ],
    floors: { '.': 'tile', ',': 'wood', '_': 'earth', '~': 'terrace' },
    furniture: [
      put('bed', 1, 1), put('tree', 5, 1), put('altar', 7, 1), put('sofa', 9, 1), put('table', 8, 2), put('lamp', 11, 3), put('bed', 14, 1),
      put('lamp', 1, 6), put('plant', 1, 7), put('plant', 10, 7), put('bench', 4, 9), put('plant', 1, 11), put('plant', 10, 12), put('table', 5, 12), put('hay', 2, 13), put('hay', 1, 14),
      put('cabinet', 10, 14), put('scooter', 1, 15),
      entry('range', 13, 8), put('kitchen', 13, 10), put('cabinet', 15, 13), put('toybox', 15, 14), put('dogbed', 13, 14),
    ],
    dogs: [
      patrol('ridgeback', 3, 13, [8, 14], [8, 9], [3, 8]), asleep('yorkie', 13, 14), patrol('chihuahua', 7, 7, [3, 7], [9, 6]),
      asleep('yorkie', 10, 3), asleep('chihuahua', 2, 4),
    ],
    pickups: [item('cookie', 3, 1), item('boots', 13, 2), item('gloves', 9, 10)],
  },
  {
    // The classic four-storey tube house: terrace to street, three flights down.
    id: 'vietnam-3', country: 'vietnam', house: 3, name: 'Tube House, 15 Phố Huế', gifts: 4,
    grid: [
      '#####################', // 0
      '#~~~~#,,,,#,,,,#....#', // 1  terrace || back bedroom || back bedroom || kitchen
      '#~~~~S,,,,#,,,,S....#', // 2
      '#~~~~#,,,,#,,,,#....#', // 3
      '#~~~~#,,,,#,,,,#....#', // 4
      '##D#####D###D#####D##', // 5
      '#....S....#....S....#', // 6  stairwells
      '#..__#..__#..__#..__#', // 7
      '#..__#..__#..__#..__#', // 8
      '#....#....S....#....#', // 9
      '###D###D#####D##D##D#', // 10
      '#,,,,#,,,,#....#....#', // 11 altar room || front bedroom || family room || living room (tree)
      '#,,,,#,,,,#....#....#', // 12
      '#,,,,#,,,,#....#....#', // 13
      '##D###,,,,S....#....#', // 14
      '#~~~~#,,,,#....#....#', // 15 front terrace
      '#~~~~#,,,,#....#....#', // 16
      '#####################', // 17
    ],
    floors: { '.': 'tile', ',': 'wood', '_': 'stone', '~': 'terrace' },
    labels: [{ tx: 2, ty: 8, text: '4' }, { tx: 7, ty: 8, text: '3' }, { tx: 12, ty: 7, text: '2' }, { tx: 17, ty: 7, text: '1' }],
    furniture: [
      entry('ladder', 1, 1), put('cabinet', 4, 1), put('laundry', 3, 3), put('plant', 1, 3),
      put('cabinet', 1, 8), put('lamp', 4, 8), put('altar', 1, 11), put('plant', 4, 12), put('plant', 4, 15), put('bench', 3, 16),
      put('bed', 8, 1), put('cabinet', 6, 3), put('cabinet', 6, 8), put('lamp', 9, 6), put('cabinet', 9, 11), put('toybox', 6, 12), put('bed', 6, 13), put('lamp', 9, 15),
      put('bed', 11, 1), put('lamp', 14, 3), put('cabinet', 14, 8), put('bookshelf', 11, 11), put('plant', 14, 12), put('coffeetable', 13, 14), put('sofa', 12, 15),
      put('kitchen', 17, 1), put('cabinet', 19, 3), put('table', 16, 3), put('cabinet', 16, 8), put('plant', 19, 8),
      put('tree', 17, 12), put('sofa', 16, 15), put('lamp', 19, 15), put('scooter', 16, 16), put('scooter', 18, 16),
    ],
    dogs: [
      patrol('ridgeback', 19, 13, [19, 11], [18, 14]), asleep('yorkie', 17, 8), patrol('chihuahua', 12, 13, [11, 15], [13, 12]),
      asleep('chihuahua', 8, 13), asleep('yorkie', 3, 12), patrol('ridgeback', 13, 7, [12, 9], [11, 6]),
    ],
    pickups: [item('cookie', 1, 15), item('coat', 14, 2), item('trousers', 18, 6), item('boots', 8, 12)],
  },
  {
    // Old Quarter merchant house: two courtyards, two stairs, a secret passage along the side.
    id: 'vietnam-4', country: 'vietnam', house: 4, name: 'Merchant House, 87 Mã Mây', gifts: 4,
    grid: [
      '#################', // 0
      '#~~~~~~~#....#..#', // 1  back terrace || kitchen | wash room
      '#~~~~~~~#....#..#', // 2
      '#~~~~~~~#....D..#', // 3
      '#~~~~~~~#....#..#', // 4
      '##D###D###D###D##', // 5
      '#.......#~~~~~~~#', // 6  gallery || courtyard
      '#.......S~~~~~~~#', // 7
      '#.......#~~~~~~~#', // 8
      '##D###D##D###D###', // 9
      '#,,,,,,,#.#,,,,,#', // 10 bedroom || passage | middle room
      '#,,,,,,,#.#,,,,,#', // 11
      '#,,,,,,,#.D,,,,,#', // 12
      '#,,,,,,,#.#,,,,,#', // 13
      '##D###D##D###D###', // 14
      '#.......#~~~~~~~#', // 15 gallery || courtyard
      '#.......S~~~~~~~#', // 16
      '#.......#~~~~~~~#', // 17
      '####D####D###D###', // 18
      '#,,,,,,,#.#.....#', // 19 altar room || passage | shop (tree)
      '#,,,,,,,#.#.....#', // 20
      '#,,,,,,,#.D.....#', // 21
      '#,,,,,,,#.#.....#', // 22
      '#################', // 23
    ],
    floors: { '.': 'tile', ',': 'wood', '~': 'terrace' },
    labels: [{ tx: 2, ty: 7, text: 'Upstairs' }, { tx: 13, ty: 16, text: 'Downstairs' }],
    furniture: [
      entry('ladder', 1, 1), put('cabinet', 7, 1), put('laundry', 3, 3), put('plant', 7, 3), put('plant', 4, 1),
      put('table', 4, 6), put('lamp', 1, 6), put('plant', 7, 6), put('bed', 4, 10), put('cabinet', 1, 10), put('armchair', 1, 12), put('lamp', 7, 11),
      put('table', 4, 15), put('plant', 1, 15), put('lamp', 1, 16), put('altar', 1, 19), put('sofa', 3, 21), put('cabinet', 7, 19), put('lamp', 7, 21), put('armchair', 1, 21),
      put('kitchen', 9, 1), put('coffeetable', 11, 3), put('cabinet', 15, 1), put('toybox', 14, 1),
      put('bench', 11, 7), put('plant', 15, 6), put('cabinet', 11, 10), put('table', 14, 10), put('bookshelf', 14, 12), put('dogbed', 12, 12), put('lamp', 11, 11),
      put('plant', 11, 16), put('plant', 15, 15), put('lamp', 15, 16), put('altar', 11, 19), put('tree', 14, 20), put('scooter', 11, 22),
    ],
    dogs: [
      asleep('yorkie', 12, 12), patrol('ridgeback', 14, 16, [10, 15], [13, 17]), patrol('chihuahua', 12, 21, [13, 19], [12, 20]),
      patrol('yorkie', 3, 12, [3, 10], [6, 13]), asleep('ridgeback', 5, 20), asleep('chihuahua', 14, 7),
    ],
    pickups: [item('cookie', 15, 2), item('hat', 2, 20), item('gloves', 9, 21), item('beard', 13, 8)],
  },
  {
    // Grand finale: five storeys, three generations, one Santa.
    id: 'vietnam-5', country: 'vietnam', house: 5, name: 'Corner House, 1 Nguyễn Huệ, Saigon', gifts: 4,
    grid: [
      '##########################', // 0
      '#~~~~#,,,,#,,,,#,,,,#....#', // 1  terrace || bedroom || bedroom || guest room || kitchen
      '#~~~~#,,,,#,,,,#,,,,#....#', // 2
      '#~~~~S,,,,#,,,,S,,,,#....#', // 3
      '#~~~~#,,,,#,,,,#,,,,#....#', // 4
      '#~~~~#,,,,#,,,,#,,,,#....#', // 5
      '###D###D#####D###D###D##D#', // 6
      '#....S....#....S....#....#', // 7  stairwells
      '#..__#..__#..__#..__#..__#', // 8
      '#..__#..__#..__#..__#..__#', // 9
      '#....#....S....#....S....#', // 10
      '##D#####D###D#####D##D##D#', // 11
      '#,,,,#,,,,#....#....#....#', // 12 altar room || bedroom || family room || study || living room (tree)
      '#,,,,#,,,,#....#....#....#', // 13
      '#,,,,#,,,,#....#....S....#', // 14
      '#,,,,#,,,,#....#....#....#', // 15
      '###D###D###....#....#....#', // 16
      '#~~~~#,,,,#....#....#....#', // 17 front terrace || front bedroom
      '#~~~~#,,,,S....#....#....#', // 18
      '#~~~~#,,,,#....#....#....#', // 19
      '#~~~~#,,,,#....#....#....#', // 20
      '##########################', // 21
    ],
    floors: { '.': 'tile', ',': 'wood', '_': 'stone', '~': 'terrace' },
    labels: [{ tx: 2, ty: 8, text: '5' }, { tx: 7, ty: 9, text: '4' }, { tx: 12, ty: 8, text: '3' }, { tx: 17, ty: 8, text: '2' }, { tx: 22, ty: 8, text: '1' }],
    furniture: [
      entry('ladder', 1, 1), put('cabinet', 4, 1), put('laundry', 1, 4), put('plant', 4, 4),
      put('cabinet', 1, 8), put('altar', 3, 12), put('armchair', 1, 14), put('plant', 1, 17), put('dogbed', 4, 18), put('laundry', 1, 19), put('plant', 4, 19),
      put('cabinet', 6, 1), put('bed', 8, 1), put('lamp', 9, 4), put('cabinet', 6, 9), put('cabinet', 6, 12), put('bed', 8, 12), put('toybox', 9, 17), put('bed', 6, 18), put('lamp', 9, 19),
      put('bed', 11, 1), put('cabinet', 14, 1), put('plant', 11, 4), put('cabinet', 11, 8), put('table', 13, 13), put('bookshelf', 13, 15), put('bench', 13, 17), put('lamp', 11, 20), put('sofa', 12, 20),
      put('cabinet', 16, 1), put('bed', 18, 1), put('lamp', 19, 4), put('cabinet', 16, 9), put('bookshelf', 16, 13), put('table', 17, 16), put('armchair', 19, 17), put('sofa', 16, 20), put('plant', 19, 20),
      put('cabinet', 21, 1), put('kitchen', 22, 1), put('table', 22, 3), put('plant', 23, 9), put('altar', 22, 12), put('tree', 22, 16), put('lamp', 24, 19), put('scooter', 21, 20), put('scooter', 23, 20),
    ],
    dogs: [
      patrol('ridgeback', 24, 17, [24, 14], [22, 14]), patrol('ridgeback', 18, 14, [16, 15], [19, 13]), asleep('yorkie', 22, 9), asleep('yorkie', 12, 17),
      asleep('chihuahua', 4, 18), asleep('chihuahua', 17, 4), patrol('chihuahua', 7, 13, [6, 14], [7, 15]), patrol('yorkie', 24, 12, [21, 13], [24, 14]),
      asleep('labrador', 23, 5),
    ],
    pickups: [item('cookie', 3, 19), item('beard', 6, 14), item('boots', 14, 4), item('coat', 17, 7), item('hat', 21, 9)],
  },
];
