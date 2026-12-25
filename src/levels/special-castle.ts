// The castle: a wizard school in the Scottish Highlands, third floor. A three-headed dog
// sits in the corridor between the stairs and the great hall, and falls asleep to music.
// A detour of its own on the map ("Detour: the Highlands"); `country` only picks the
// furniture, the doors and the sound. Rules: src/game/castle.ts. Not a real listing.
import type { LevelDef, StoreyPos } from '../types';
import { entry, item, put, rug, sized, stairs, storey } from './helpers';

/** Where the guard sits, which way its corridor runs, and the music boxes (`harp`: the other look). */
export interface CastlePlan {
  dog: StoreyPos;
  /** Rows of the corridor it blocks (the dog sits in the middle one). */
  rows: [number, number];
  boxes: Array<StoreyPos & { harp?: boolean }>;
  /** Floating candles, tile positions (halves allowed), per storey. */
  candles: Array<{ storey: number; x: number; y: number }>;
}
export const CASTLE_PLAN: CastlePlan = {
  dog: { storey: 0, tx: 13, ty: 7 },
  rows: [6, 8],
  boxes: [
    { storey: 0, tx: 10, ty: 1 },              // armoury: this side of the dog
    { storey: 0, tx: 25, ty: 11, harp: true }, // great hall: for the way back
    { storey: 1, tx: 1, ty: 2 },               // tower room: one to try, too far to be heard
  ],
  candles: [
    ...[3, 6.5, 10, 15.5].map((x) => ({ storey: 0, x, y: 7 })),
    ...[[20, 5], [24, 5.5], [21.5, 8.5], [24.5, 9], [20, 10.5]].map(([x, y]) => ({ storey: 0, x, y })),
    { storey: 1, x: 2.5, y: 3.5 }, { storey: 1, x: 5.5, y: 4.5 },
  ],
};

export const CASTLE_LEVELS: LevelDef[] = [
  {
    id: 'bonus-castle', country: 'switzerland', house: 9, name: 'Three Heads, One Lullaby', gifts: 3, bonus: true, special: 'castle',
    // No UK in the run: a stop of its own. (Drawn a little north-west of the real Highlands, clear of London's badge.)
    detour: { label: 'the Highlands', spot: { name: 'Highlands', lon: -7, lat: 59, flag: 'scotland' } },
    storeys: [
      storey('3rd', {
        grid: [
          '###########################', // 0
          '#S...#,,,,,###########WW###', // 1  landing, stairs up | armoury
          '#....#,,,,,#######________#', // 2                      | great hall
          '#....d,,,,,#######________#', // 3
          '#....#,,,,,#######________#', // 4
          '##.####d##########________#', // 5
          '#.................________#', // 6  the corridor
          '#.................________#', // 7  (the guard sits at 13,7)
          '#.................________#', // 8
          '##d################_______#', // 9
          '#,,,,,,,,##########_______#', // 10 library
          '#,,,,,,,,##########_______#', // 11
          '###########################', // 12
        ],
        floors: { '.': 'stone', ',': 'wood', '_': 'tile' },
        labels: [{ tx: 3, ty: 3, text: 'Stairs' }, { tx: 8, ty: 3, text: 'Armoury' }, { tx: 5, ty: 10, text: 'Library' }, { tx: 22, ty: 7, text: 'Great Hall' }],
        furniture: [
          rug(1, 7, 17, 1, 1),
          put('cabinet', 6, 1), put('table', 8, 3), put('cabinet', 10, 4),
          put('bookshelf', 4, 10), put('bookshelf', 6, 10), put('armchair', 8, 11), put('lamp', 8, 10),
          put('tree', 22, 2), sized('stove', 19, 2, 2, 2), put('table', 22, 7), put('bench', 22, 9), put('table', 19, 10), put('bench', 24, 6),
        ],
        pickups: [item('cookie', 4, 11), item('coat', 1, 11), item('cookie', 25, 2), item('boots', 19, 5)],
      }),
      storey('Tower', {
        grid: [
          '####W####', // 0
          '#.......#', // 1  the tower room he climbs into
          '#.......#', // 2
          '#......S#', // 3  stairs down
          '#.......#', // 4
          '#.......#', // 5
          '####W####', // 6
        ],
        floors: { '.': 'wood' },
        furniture: [entry('fireplace', 3, 1), put('bookshelf', 6, 1), put('armchair', 1, 5), put('table', 4, 4), rug(2, 2, 4, 2, 2)],
        pickups: [],
      }),
    ],
    links: [stairs(0, 1, 1, 1, 7, 3)],
    // The caretaker's cat does its rounds west of the guard. It bites nobody, but it tells.
    creatures: [{ kind: 'cat', at: { storey: 0, tx: 6, ty: 11 }, route: [[2, 10], [2, 7], [8, 7], [7, 3], [9, 2], [7, 3], [3, 3], [2, 7], [10, 7], [3, 7]].map(([tx, ty]) => ({ storey: 0, tx, ty })) }],
  },
];
