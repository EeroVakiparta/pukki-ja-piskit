// The Nightingale Floor: an old samurai residence in Kyoto on Christmas night. Its corridor
// floors sing when stepped on (src/game/nightingale.ts). Not a real listing: the plan is made up
// after the usual layout of such a house, with engawa corridors round an inner garden.
import type { LevelDef } from '../types';
import { asleep, awake, entry, item, oneStorey, put } from './helpers';

/**
 * A singing board: one pale plank across the corridor on tile (tx, ty) of storey 0.
 *  'h': the corridor runs left-right, the plank lies across it (thin in x, a tile long in y).
 *  'v': the corridor runs up-down (thin in y, a tile long in x).
 */
export interface SingingBoard { tx: number; ty: number; dir: 'h' | 'v' }
const across = (dir: 'h' | 'v', ...at: Array<[number, number]>): SingingBoard[] => at.map(([tx, ty]) => ({ tx, ty, dir }));

/** A board across a corridor that is two tiles wide. */
const pair = (dir: 'h' | 'v', tx: number, ty: number) => across(dir, [tx, ty], dir === 'h' ? [tx, ty + 1] : [tx + 1, ty]);

export const SINGING_BOARDS: SingingBoard[] = [
  // North engawa: one right outside the kitchen, two that the tatami rooms go round, one before the hall.
  ...pair('h', 3, 5), ...pair('h', 8, 5), ...pair('h', 11, 5), ...pair('h', 14, 5),
  // West, east and south engawa.
  ...across('v', [1, 9], [15, 9]),
  ...pair('h', 4, 12), ...pair('h', 9, 12), ...pair('h', 13, 12),
  // The wooden hall: two lines from wall to wall, each with one gap at an end. Jump them or walk the S.
  ...across('v', [18, 3], [19, 3], [20, 3], [21, 3]),
  ...across('v', [17, 6], [18, 6], [19, 6], [20, 6]),
];

/** Plant variants that art/furniture.ts draws as set pieces of this house. */
const STONE_LANTERN = 3, ARMOUR = 4;

export const NIGHTINGALE: LevelDef = {
  // In by the kitchen smoke vent, top left. The tree stands in the main room, bottom right, which has
  // two doors: one from the south engawa, one from the wooden hall north of it.
  // The engawa along the garden are two tiles deep, so that the wall in front hides only half of them.
  id: 'bonus-nightingale', country: 'japan', house: 6, name: 'The Nightingale Floor', gifts: 3, bonus: true, special: 'nightingale',
  ...oneStorey({
    grid: [
      '#######################', // 0
      '#___#,,,,,#,,,,,#.....#', // 1  kitchen | family room | altar room | wooden hall
      '#___#,,,,,#,,,,,#.....#', // 2
      '#___#,,,,,D,,,,,#.....#', // 3
      '#d###D#######D###.....#', // 4
      '#...............D.....#', // 5  north engawa
      '#...............#.....#', // 6
      '#.#WWW~WWWWWWW#.#.....#', // 7
      '#.W~~~~~~~~~~~W.#.....#', // 8  inner garden
      '#.W~~~~~~~~~~~W.#.....#', // 9
      '#.W~~~~~~~~~~~W.###d###', // 10
      '#.#WWWWWWW~WWW#.#,,,,,#', // 11                      | main room
      '#...............D,,,,,#', // 12 south engawa
      '#...............#,,,,,#', // 13
      '#D#####D#####D###,,,,,#', // 14
      '#,,,,,#,,,,,#,,,#,,,,,#', // 15 armour room | bedroom | store
      '#,,,,,#,,,,,#,,,#,,,,,#', // 16
      '#,,,,,#,,,,,#,,,#,,,,,#', // 17
      '#######################', // 18
    ],
    floors: { '.': 'wood', ',': 'tatami', '_': 'earth', '~': 'garden' },
    labels: [
      { tx: 2, ty: 2, text: '台所' }, { tx: 7, ty: 2, text: '茶の間' }, { tx: 13, ty: 2, text: '仏間' }, { tx: 19, ty: 8, text: '広間' },
      { tx: 8, ty: 9, text: '中庭' }, { tx: 18, ty: 16, text: '座敷' }, { tx: 2, ty: 16, text: '武具の間' }, { tx: 9, ty: 16, text: '寝間' },
    ],
    furniture: [
      entry('kamado', 1, 1), put('cabinet', 3, 1),
      put('table', 8, 1), put('lamp', 5, 1), put('dogbed', 6, 1),
      put('altar', 11, 1), put('cabinet', 15, 1), put('cabinet', 15, 3),
      put('plant', 19, 1, ARMOUR), put('cabinet', 21, 1), put('lamp', 17, 8),
      put('special', 20, 11), put('tree', 20, 14), put('lamp', 21, 16), put('plant', 17, 11, ARMOUR), put('coffeetable', 17, 16),
      put('plant', 4, 8, STONE_LANTERN), put('plant', 12, 8), put('plant', 3, 8), put('bench', 11, 9), put('dogbed', 5, 9),
      put('plant', 4, 15, ARMOUR), put('cabinet', 5, 15), put('cabinet', 5, 16),
      put('bed', 10, 15), put('dogbed', 8, 16),
      put('cabinet', 15, 15), put('toybox', 13, 16),
    ],
    dogs: [
      // The guard of the tree is awake. The others doze, or sit behind a paper door, until the floor sings.
      awake('akita', 19, 13), asleep('akita', 21, 8), asleep('shiba', 6, 1), asleep('shiba', 5, 9), awake('shiba', 8, 16), asleep('shiba', 14, 15),
    ],
    pickups: [item('cookie', 3, 2), item('cookie', 14, 2), item('cookie', 14, 16), item('hat', 2, 15), item('coat', 20, 2)],
  }),
};
