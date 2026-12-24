// Three bonus houses without dogs: each has its own rules (LevelDef.special, see
// docs/DESIGN.md, fifth round). The floor plans are real ones, but the homes in them
// are made up, so there is no `real` card.
import type { FurnitureDef, LevelDef, StoreyPos, TrapDef, TrapKind } from '../types';
import { entry, item, put, rug, sized, stairs, storey } from './helpers';

const pos = (s: number, tx: number, ty: number): StoreyPos => ({ storey: s, tx, ty });
const trap = (kind: TrapKind, s: number, tx: number, ty: number): TrapDef => ({ kind, at: pos(s, tx, ty) });
/** Toys left on the floor. */
const toys = (...at: Array<[number, number]>): FurnitureDef[] => at.map(([x, y]) => put('toybox', x, y));

export const BONUS_LEVELS: LevelDef[] = [
  {
    // The rooms of usa-5 (docs/layouts/real/usa.md, 5). One change: the hall has a door at 9,6,
    // and its knob is hot, so the way to the tree goes round through the kitchen.
    id: 'bonus-traps', country: 'usa', house: 7, name: 'The Trap House', gifts: 4, bonus: true, special: 'traps',
    storeys: [
      storey('1', {
        grid: [
          '####WW########W###########', // 0
          '#,,,,,,,#...____#~~~~~~~~#', // 1  family room | breakfast corner, kitchen | garage
          '#,,,,,,,#...____#~~~~~~~~W', // 2
          '#,,,,,,,#...____#~~~~~~~~#', // 3
          '#,,,,,,,d...____#~~~~~~~~#', // 4
          '#,,,,,,,#...____d~~~~~~~~#', // 5
          '#########D##.####~~~~~~~~#', // 6  hot knob | the way round
          '#,,,,#__#.##..###~~~~~~~~W', // 7
          '#,,,,#__d.##....#~~~~~~~~#', // 8  living room with the tree | wc | hall | dining room
          '#,,,,#__#.##....#~~~~~~~~#', // 9
          '#,,,,####.S#....##########', // 10
          '#,,,,...........#         ', // 11
          '##W#W#.....#W#W##         ', // 12
          '     #######              ', // 13
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile', '~': 'stone' },
        labels: [
          { tx: 4, ty: 3, text: 'Family' }, { tx: 12, ty: 3, text: 'Kitchen' }, { tx: 3, ty: 10, text: 'Living' },
          { tx: 7, ty: 11, text: 'Entry' }, { tx: 14, ty: 10, text: 'Dining' }, { tx: 21, ty: 4, text: 'Garage' },
        ],
        furniture: [
          entry('fireplace', 1, 1), put('bookshelf', 4, 1), put('special', 6, 1), put('sofa', 2, 4), put('lamp', 7, 5), put('laundry', 5, 3), ...toys([1, 5]),
          put('table', 10, 1), put('kitchen', 12, 1), put('cabinet', 15, 1), put('laundry', 14, 3),
          put('tree', 1, 7), put('special', 3, 7, 1), put('armchair', 4, 9), rug(2, 9, 2, 2), ...toys([1, 11]), put('cabinet', 6, 7),
          put('plant', 6, 12), put('table', 14, 8), put('plant', 15, 11),
          put('bookshelf', 18, 1), put('cabinet', 23, 1), sized('bench', 24, 4, 1, 2), put('laundry', 20, 6), put('table', 18, 7), ...toys([22, 8], [24, 9]),
        ],
        pickups: [item('cookie', 13, 4), item('gloves', 7, 8), item('boots', 22, 2), item('cookie', 13, 11), item('cookie', 23, 6)],
      }),
      storey('2', {
        grid: [
          '##W##W###W###W#W#', // 0
          '##,,,,,##__#,,,,#', // 1  parents' room | bath | kid's room
          '#,,,,,,##__#,,,,#', // 2
          '#,,,,,,,d__#,,,,#', // 3
          '#,,,,,,,####,,,,#', // 4
          '#,,,,,,,D..d,,,,#', // 5
          '######d##..######', // 6
          '#####...#.S######', // 7
          '#,,,#####..#,,,,#', // 8
          '#,,,#___d..#,,,,#', // 9
          '#,,,#####..#,,,,#', // 10
          '#,,,,d.....d,,,,#', // 11
          '##W#W#....###W#W#', // 12
          '     ##WW###     ', // 13
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
        labels: [
          { tx: 5, ty: 4, text: 'Parents' }, { tx: 13, ty: 4, text: 'Kid' }, { tx: 2, ty: 9, text: 'Guests' },
          { tx: 7, ty: 11, text: 'Landing' }, { tx: 13, ty: 10, text: 'Play' },
        ],
        furniture: [
          // Every bed is drawn with a sleeper, so only the kid at home has one.
          put('sofa', 2, 1), put('lamp', 7, 4), put('bookshelf', 1, 5), put('cabinet', 1, 2), put('special', 5, 1), put('laundry', 3, 5),
          put('bed', 14, 1), put('bookshelf', 12, 1), ...toys([12, 4], [15, 5]), put('special', 9, 1, 2),
          put('sofa', 1, 8), put('laundry', 1, 10), put('table', 14, 8), put('bookshelf', 12, 8), ...toys([15, 11], [6, 9]),
          put('toybox', 10, 8), put('cabinet', 5, 9), put('plant', 6, 12),
        ],
        pickups: [item('coat', 6, 3), item('cookie', 3, 10), item('trousers', 13, 3), item('cookie', 13, 9)],
      }),
    ],
    links: [stairs(0, 10, 10, 1, 10, 7)],
    traps: [
      trap('hotknob', 0, 9, 6),
      trap('toycars', 0, 11, 4), // long route: step round by 11,5
      trap('toycars', 0, 12, 9), // long route: step round by 13,9
      trap('paintcan', 0, 11, 11), // between the dining room and the foot of the stairs
      trap('toycars', 0, 8, 11), // front hall: step round by 8,12
      trap('paintcan', 1, 9, 8), // one step after the top of the stairs
      trap('toycars', 1, 8, 11), // landing: step round by 8,12
      trap('tarantula', 1, 4, 4), // the parents' room, where the coat is
    ],
  },
  {
    // The rooms of the 1920 bungalow with a basement (docs/layouts/real/usa.md, 6). The decks are
    // left out. The tree is in the basement, so that there is a journey for the pet to join.
    id: 'bonus-pet', country: 'usa', house: 8, name: 'A Pet for Christmas', gifts: 3, bonus: true, special: 'pet', midnight: 14,
    storeys: [
      storey('B', {
        grid: [
          '##W###########', // 0
          '#,,,,,D.S#####', // 1  guest room | foot of the stairs
          'W,,,,##..#####', // 2
          '#,,,,,#......#', // 3  | laundry
          'W,,,,,#......W', // 4
          '#,,,,,#......#', // 5
          '##,####...####', // 6
          '#,,#__#......#', // 7  closet | bath | tv room and store
          '#,,#__#...#..#', // 8
          '#,,D__#...#..#', // 9
          '#,,#__#...####', // 10
          '#,,#__#.....# ', // 11
          '#######.....W ', // 12
          '      #.....# ', // 13
          '      ####### ', // 14
        ],
        floors: { '.': 'stone', ',': 'carpet', '_': 'tile' },
        labels: [{ tx: 3, ty: 4, text: 'Guests' }, { tx: 10, ty: 4, text: 'Laundry' }, { tx: 8, ty: 11, text: 'Den' }, { tx: 12, ty: 7, text: 'Store' }],
        furniture: [
          put('bed', 1, 1), put('lamp', 5, 3), put('bookshelf', 4, 5), put('cabinet', 1, 10), put('cabinet', 5, 7), put('cabinet', 4, 11),
          put('laundry', 11, 3), put('cabinet', 10, 3), put('table', 11, 4), put('toybox', 11, 9), put('cabinet', 12, 9),
          put('tree', 10, 11), put('armchair', 7, 12),
        ],
        pickups: [item('cookie', 8, 4), item('cookie', 9, 9), item('boots', 5, 10), item('trousers', 2, 4)],
      }),
      storey('1', {
        grid: [
          '###W##W#######', // 0
          '#,,,,#__####S#', // 1  bedroom | bath | stairs down
          '#,,,,#__####_#', // 2
          'W,,,,#__#____#', // 3  | | kitchen
          '#,,,###D#____W', // 4
          '#,,,D....____#', // 5  hall runs into the kitchen
          '#####.###____#', // 6
          '#####D#####D##', // 7
          '#,,,,,#......#', // 8  bedroom | living room
          'W,,,,,#......W', // 9
          '#,,,,,#......#', // 10
          '#,,,,,#....###', // 11
          '###W###....#.W', // 12
          '      W......#', // 13
          '      #W#W####', // 14
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
        labels: [{ tx: 2, ty: 3, text: 'Bedroom' }, { tx: 3, ty: 10, text: 'Bedroom' }, { tx: 10, ty: 5, text: 'Kitchen' }, { tx: 9, ty: 11, text: 'Living' }],
        furniture: [
          entry('fireplace', 8, 8), put('armchair', 7, 11), put('sofa', 7, 13), put('cabinet', 12, 12), put('table', 11, 9), rug(8, 10, 2, 2),
          put('kitchen', 9, 3), put('cabinet', 9, 6), put('special', 6, 1, 2),
          put('bed', 1, 1), put('lamp', 3, 1), put('cabinet', 1, 5), put('bed', 1, 8), put('lamp', 3, 8), put('bookshelf', 1, 11),
        ],
        pickups: [item('cookie', 10, 11), item('cookie', 11, 5), item('gloves', 6, 2), item('hat', 3, 10), item('cookie', 3, 3)],
      }),
    ],
    links: [stairs(0, 8, 1, 1, 12, 1)],
    pet: pos(1, 7, 9),
    traps: [
      trap('puddle', 1, 10, 4), trap('puddle', 1, 7, 3), trap('puddle', 0, 8, 7), // sink | bathroom doorway | leaking bucket
      trap('lightswitch', 1, 10, 8), trap('lightswitch', 1, 12, 5), trap('lightswitch', 1, 5, 5), trap('lightswitch', 1, 6, 3),
      trap('lightswitch', 1, 3, 4), trap('lightswitch', 1, 4, 8),
      trap('lightswitch', 0, 7, 2), trap('lightswitch', 0, 4, 1), trap('lightswitch', 0, 1, 7), trap('lightswitch', 0, 4, 8),
      trap('lightswitch', 0, 9, 10), trap('lightswitch', 0, 11, 7),
    ],
  },
  {
    // The rooms of the Ilmajoki house (docs/layouts/real/finland.md, F6), moved to Lapland. Two
    // changes make loops to run in: kitchen-tupa door at 10,2, back kitchen-corridor door at 11,13.
    id: 'bonus-herders', country: 'finland', house: 6, name: 'Korvatunturi', gifts: 3, bonus: true, special: 'herders',
    storeys: [
      storey('1', {
        grid: [
          '    ###W#####W####', // 0
          '    #.....#......#', // 1  tupa | kitchen
          '    #.....D......#', // 2
          '    #.....#......#', // 3
          '    #.....#......W', // 4
          '    ###..##......#', // 5
          '    #....####D####', // 6
          '    W....#_D..####', // 7  | pantry | hall, stairs up
          '    #....###..S###', // 8
          '    #....D.....###', // 9
          '##WW######D#..####', // 10
          '#___D__#,,,#..#.#~', // 11 sauna | washroom | back kitchen | corridor | lobby | yard
          '#___#__D,,,#..D.D~', // 12
          '#####__#,,,D..###~', // 13
          '#___D__#,,,#..D_W~', // 14 boiler room | wc
          '#___#__#,,,#..#_#~', // 15
          '##W###W##W##WW####', // 16
        ],
        floors: { '.': 'plank', ',': 'wood', '_': 'tile', '~': 'snow' },
        labels: [
          { tx: 7, ty: 3, text: 'Tupa' }, { tx: 14, ty: 4, text: 'Keittiö' }, { tx: 12, ty: 8, text: 'ET' }, { tx: 2, ty: 11, text: 'Sauna' },
          { tx: 9, ty: 14, text: 'Apuk.' },
        ],
        furniture: [
          entry('range', 8, 11), put('cabinet', 8, 15), put('hay', 10, 15),
          put('tree', 6, 1), put('stove', 5, 6), put('sofa', 5, 9), put('table', 5, 7), put('plant', 5, 4), put('cabinet', 9, 4), put('armchair', 5, 1),
          put('kitchen', 14, 1), put('table', 12, 3), put('bench', 15, 5), put('cabinet', 11, 5), put('cabinet', 11, 1), put('cabinet', 16, 2),
          put('coffeetable', 12, 11), put('toybox', 12, 15),
          put('bench', 1, 12), put('stove', 3, 12), put('stove', 1, 14), put('cabinet', 5, 15), put('cabinet', 15, 11), put('cabinet', 15, 15),
          put('hay', 17, 15),
        ],
        pickups: [item('cookie', 15, 4), item('gloves', 2, 11), item('cookie', 13, 13), item('hat', 17, 14), item('cookie', 6, 13)],
      }),
      storey('Yläk', {
        grid: [
          '##############', // 0
          '#............#', // 1  attic under the eaves
          '####D#########', // 2
          '#,,,,,##,,,,,#', // 3
          '#,,,,,#,,,,,,#', // 4
          'W,,,,,#,,,,,,W', // 5
          '#,,,,,#,,,,,,#', // 6
          '#,,,,,D,,,,,,#', // 7
          '####D###D#####', // 8
          'W.........S###', // 9
          '#..........###', // 10
          '#.........####', // 11
          '##############', // 12
        ],
        floors: { '.': 'plank', ',': 'wood' },
        labels: [{ tx: 3, ty: 5, text: 'Kamari' }, { tx: 10, ty: 5, text: 'Kamari' }, { tx: 5, ty: 10, text: 'Halli' }],
        furniture: [
          put('bed', 1, 3), put('stove', 5, 4), put('cabinet', 1, 7), put('stove', 7, 4), put('bed', 11, 3), put('table', 8, 5), put('lamp', 12, 7),
          put('hay', 1, 1), put('toybox', 11, 1), put('hay', 12, 1), put('bench', 2, 10), put('table', 6, 10), put('cabinet', 1, 11), put('plant', 9, 11),
        ],
        pickups: [item('coat', 3, 4), item('cookie', 4, 6), item('trousers', 8, 4)],
      }),
    ],
    links: [stairs(0, 14, 8, 1, 10, 9)],
    // The old man in the tupa by the stove, the big son in the kitchen, the boy upstairs.
    herders: [pos(0, 6, 6), pos(0, 15, 3), pos(1, 10, 6)],
  },
];
