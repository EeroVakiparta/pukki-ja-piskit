// "Dog Star Station" (special: 'orbit'): a small 1950s-style space station, and the first dog in
// space still lives there. No gravity: see src/game/orbit.ts. An invented plan, not a real home.
//
// Four modules in a ring and the airlock on top. Every hatch lies on a straight line between two
// grab handles (or the tree), so the whole station can be flown with straight pushes:
//
//   airlock
//      |
//   Bunks(J1) --- Lab(J2)
//      |            |
//   Galley(J3) -- Cupola(tree)
import type { LevelDef } from '../types';
import { entry, item, put, storey } from './helpers';

/** Fixed spots of the station that LevelDef has no field for. In tiles: a whole number is the middle of that tile. */
export const ORBIT_SET = {
  /** Grab handles on the floor: a push-off that passes over one stops there. */
  handles: [[4, 7], [12, 7], [4, 15]] as Array<[number, number]>,
  /** Robot vacuums: each goes to and fro between two points. */
  drones: [
    { a: [9, 8], b: [15, 8], speed: 74 },
    { a: [6, 13.2], b: [6, 16.8], speed: 62 },
  ] as Array<{ a: [number, number]; b: [number, number]; speed: number }>,
  /** Things that came loose. `loud` ones clang. */
  loose: [
    { kind: 'wrench', at: [10, 6], loud: true }, { kind: 'tube', at: [2, 13], loud: false },
    { kind: 'bauble', at: [14, 13], loud: false }, { kind: 'bauble', at: [6, 9], loud: false }, { kind: 'mug', at: [14, 6], loud: true },
  ] as Array<{ kind: 'wrench' | 'tube' | 'bauble' | 'mug'; at: [number, number]; loud: boolean }>,
  /** Where the dog sleeps on its tether when he comes in, and its name. */
  dog: { at: [15, 17] as [number, number], name: 'Beep' },
};

export const ORBIT_LEVELS: LevelDef[] = [
  {
    id: 'bonus-orbit', country: 'usa', house: 21, name: 'Dog Star Station', gifts: 3, bonus: true, special: 'orbit',
    // Straight up, off the map. `country` stays for the language and the sound packages.
    detour: { label: 'low orbit', spot: { name: 'Low orbit', lon: 84, lat: -19, flag: 'orbit' } },
    storeys: [storey('1', {
      grid: [
        '#########        ', // 0
        '#.......#        ', // 1  airlock module
        '#.......#        ', // 2
        '#.......#        ', // 3
        '####D######WW####', // 4
        '#,,,,,,,#_______#', // 5  bunks | lab
        '#,,,,,,,#_______#', // 6
        '#,,,,,,,d_______#', // 7
        '#,,,,,,,#_______#', // 8
        '#,,,,,,,#_______#', // 9
        '#,,,,,,,#_______#', // 10
        '####d#######d####', // 11
        '#.......#~~~~~~~#', // 12 galley | cupola with the tree
        '#.......#~~~~~~~#', // 13
        '#.......#~~~~~~~#', // 14
        '#.......d~~~~~~~#', // 15
        '#.......#~~~~~~~#', // 16
        '#.......#~~~~~~~#', // 17
        '#################', // 18
      ],
      floors: { '.': 'tile', ',': 'carpet', '_': 'plank', '~': 'stone' },
      labels: [{ tx: 6, ty: 3, text: 'Airlock' }, { tx: 5, ty: 9, text: 'Bunks' }, { tx: 13, ty: 6, text: 'Lab' }, { tx: 3, ty: 13, text: 'Galley' }, { tx: 10, ty: 13, text: 'Cupola' }],
      furniture: [
        entry('airlock', 3, 1), put('cabinet', 1, 1), put('cabinet', 7, 1), put('lamp', 1, 3),
        put('bed', 1, 5), put('bed', 1, 8), put('cabinet', 7, 5), put('lamp', 7, 10),
        put('special', 10, 5), put('bookshelf', 14, 5), put('table', 9, 9), put('cabinet', 15, 10), put('lamp', 15, 7),
        put('kitchen', 5, 12), put('table', 1, 16), put('cabinet', 1, 12), put('lamp', 7, 17),
        put('tree', 12, 14), put('armchair', 9, 12), put('dogbed', 15, 17), put('cabinet', 15, 12), put('lamp', 9, 17),
      ],
      pickups: [item('cookie', 5, 6), item('cookie', 3, 14), item('cookie', 13, 9), item('hat', 14, 8), item('gloves', 6, 16)],
    })],
    links: [],
  },
];
