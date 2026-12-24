// The feature test house: every round-three feature within a minute's walk.
// Only at ?level=demo, never one of the 25. Not a real house.
import type { LevelDef } from '../types';
import { asleep, elevator, entry, item, ladder, patrol, put, rug, stairs, storey } from './helpers';

export const DEMO: LevelDef = {
  id: 'demo', country: 'vietnam', house: 1, name: 'Demo: thin house with a lift', gifts: 2,
  storeys: [
    storey('1', {
      grid: [
        '####W####', // 0
        '#,,,,,,,#', // 1  living room: tree, sleeping bernese
        '#,,,,,,,#', // 2
        '#,,,,,,,#', // 3
        '#,,,,,,,#', // 4
        '####D####', // 5
        '#S##.#L##', // 6  stairs up | way through | lift
        '#.......#', // 7
        '#.......#', // 8
        '##D###d##', // 9
        '#____#__#', // 10 kitchen: yorkie | store room
        '#____#__#', // 11
        '#____D__#', // 12
        '#____#__#', // 13
        '#____#__#', // 14
        '##W###W##', // 15
      ],
      floors: { '.': 'tile', ',': 'wood', '_': 'stone' },
      labels: [{ tx: 4, ty: 3, text: 'Phòng khách' }, { tx: 2, ty: 11, text: 'Bếp' }],
      furniture: [
        put('tree', 1, 1), put('lamp', 7, 1), put('sofa', 5, 4), put('special', 4, 1),
        put('plant', 7, 8), put('kitchen', 1, 14), put('scooter', 6, 14), put('lamp', 7, 10),
      ],
      dogs: [asleep('bernese', 6, 2), patrol('yorkie', 3, 13, [1, 12], [4, 10])],
      pickups: [item('cookie', 6, 12)],
    }),
    storey('2', {
      grid: [
        '####W####', // 0
        '#,,,,,,,#', // 1  bedroom: labrador
        '#,,,,,,,#', // 2
        '#,,,,,,,#', // 3
        '#,,,,,,,#', // 4
        '####D####', // 5
        '#SS#.#L##', // 6  down | up | way through | lift
        '#.......#', // 7
        '#.......#', // 8
        '##d###D##', // 9
        '#____#__#', // 10 study | bathroom
        '#____#__#', // 11
        '#____D__#', // 12
        '#____#__#', // 13
        '##W###W##', // 14
      ],
      floors: { '.': 'tile', ',': 'wood', '_': 'stone' },
      labels: [{ tx: 3, ty: 3, text: 'Phòng ngủ' }],
      furniture: [
        put('bed', 6, 1), put('lamp', 1, 1), rug(2, 2, 3, 2), put('armchair', 7, 8), put('table', 1, 12), put('lamp', 4, 13), put('plant', 7, 13),
      ],
      dogs: [patrol('labrador', 2, 3, [2, 1], [4, 3])],
      pickups: [item('hat', 3, 10), item('coat', 6, 11)],
    }),
    storey('3', {
      grid: [
        '####W####', // 0
        '#,,,,,,,#', // 1  altar room, quiet
        '#,,,,,,,#', // 2
        '#,,,,,,,#', // 3
        '####D####', // 4
        '####.####', // 5
        '#SS#.#L##', // 6  ladder to the roof | down | way through | lift
        '#.......#', // 7
        '#.......#', // 8
        '####d####', // 9
        '#_______#', // 10 children's room: yorkie
        '#_______#', // 11
        '#_______#', // 12
        '#_______#', // 13
        '##W###W##', // 14
      ],
      floors: { '.': 'tile', ',': 'wood', '_': 'wood' },
      labels: [{ tx: 4, ty: 2, text: 'Phòng thờ' }],
      furniture: [
        put('altar', 3, 1), put('lamp', 7, 1), put('plant', 1, 1), put('bench', 6, 8),
        put('bed', 1, 11), put('sofa', 5, 13), put('lamp', 7, 10),
      ],
      dogs: [patrol('yorkie', 4, 12, [6, 11], [4, 8])],
      pickups: [item('cookie', 6, 2), item('boots', 6, 12)],
    }),
    storey('Roof', {
      grid: [
        '#########', // 0
        '#~~~~~~~#', // 1  roof terrace: Santa's ladder
        '#~~~~~~~#', // 2
        '#~~~~~~~#', // 3
        '#~~~~~~~#', // 4
        '####~####', // 5
        '#S##~#L##', // 6  ladder down | way through | lift
        '#~~~~~~~#', // 7
        '#~~~~~~~#', // 8
        '#########', // 9
      ],
      floors: { '.': 'tile', '~': 'terrace' },
      furniture: [entry('ladder', 3, 1), put('watertank', 6, 1), put('plant', 1, 1), put('laundry', 1, 4), put('plant', 7, 8), put('lamp', 7, 4)],
    }),
  ],
  // She looks east, away from the tree: tiptoe in behind her, or run and get caught.
  mom: { storey: 0, tx: 5, ty: 3 },
  links: [stairs(0, 1, 6, 1, 1, 6), stairs(1, 2, 6, 2, 2, 6), ladder(2, 1, 6, 3, 1, 6)],
  elevators: [elevator(6, 6, 0, 1, 2, 3)],
};
