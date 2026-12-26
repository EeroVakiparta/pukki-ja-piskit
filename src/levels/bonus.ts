// Nine bonus houses, each with its own rules (LevelDef.special, see docs/DESIGN.md, fifth
// and sixth round). The first three use real floor plans with made-up homes in them, the
// other six are film sets; none has a `real` card.
import type { CreatureKind, FurnitureDef, LevelDef, StoreyPos, TrapDef, TrapKind } from '../types';
import { asleep, entry, item, put, rug, sized, stairs, storey } from './helpers';

const pos = (s: number, tx: number, ty: number): StoreyPos => ({ storey: s, tx, ty });
const trap = (kind: TrapKind, s: number, tx: number, ty: number): TrapDef => ({ kind, at: pos(s, tx, ty) });
/** Toys left on the floor. */
const toys = (...at: Array<[number, number]>): FurnitureDef[] => at.map(([x, y]) => put('toybox', x, y));

const at = (kind: CreatureKind, s: number, tx: number, ty: number, asleep = false, route?: StoreyPos[]): NonNullable<LevelDef['creatures']>[number] =>
  ({ kind, at: pos(s, tx, ty), ...(asleep && { asleep }), ...(route && { route }) });

/** A clipped hedge: `variant` 1 of the plant (the art may still draw it as a potted plant). */
const hedges = (...at: Array<[number, number]>): FurnitureDef[] => at.map(([x, y]) => put('plant', x, y, 1));
/** '#' = hedge, '.' = path; the top-left corner is at tx, ty. */
const hedgeMaze = (tx: number, ty: number, rows: string[]) => hedges(...rows.flatMap((r, y) => [...r].flatMap((c, x): Array<[number, number]> => (c === '#' ? [[tx + x, ty + y]] : []))));
const MAZE = [
  '#####.#####', // in from the hotel
  '#...#.....#', // dead end | first corner
  '#.#######.#',
  '#.........#',
  '#####.###.#',
  '#.....###.#',
  '#.#######.#',
  '#.......#.#', // | dead end
  '#######.###', // out to the sleigh
];

/** Divides a creature's route: the waypoints after it are its second route (the hotel's trike). */
export const NEXT_ROUTE: StoreyPos = { storey: -1, tx: 0, ty: 0 };

/** Fixed spots of the film sets that LevelDef has no field for. All are tiles of BONUS_LEVELS houses. */
export const SET_PIECES = {
  /** The Trap House's people. Two burglars the traps have dealt with, out cold: `x`, `y` = the middle of the body in tiles, `dir` = where
   *  the head points (radians, 0 = east), `tall` = the long one, `prop` = what hit him. And the kid, hiding at the foot of his bed. */
  traps: {
    burglars: [
      { storey: 0, x: 6, y: 5.05, dir: Math.PI, tall: true, prop: 'paint' }, // family room, along the south wall (tiles 5,5 and 6,5): seen from the fireplace
      { storey: 0, x: 15, y: 10.45, dir: 0, tall: false, prop: 'iron' }, // dining room, the south-east corner (tiles 14,10 and 15,10): seen on the way to the tree
    ],
    kid: pos(1, 15, 4),
  },
  outpost: { kennelDoor: pos(0, 22, 6), generatorSwitch: pos(0, 23, 10) },
  puppies: { basket: pos(0, 1, 8) }, // where a stolen piece lies (the dogbeds at 1,8 and 2,8)
  scissors: { iceBlock: pos(0, 8, 16) }, // the watertank; the hedges are the plants on garden tiles
  hotel: {
    /** Never open. */
    lockedDoors: [pos(0, 12, 5), pos(0, 22, 5)],
    /** Locks when the last gift is down. */
    kitchenDoor: pos(0, 2, 5),
    /** Locked until then. */
    gardenDoor: pos(0, 12, 18),
    /** Santa leaves here instead of through the kitchen. */
    sleigh: pos(0, 12, 30),
  },
};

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
          // Every bed is drawn with a sleeper, so only the kid at home has one; his is empty (variant 4): he is up, hiding at its foot.
          put('sofa', 2, 1), put('lamp', 7, 4), put('bookshelf', 1, 5), put('cabinet', 1, 2), put('special', 5, 1), put('laundry', 3, 5),
          put('bed', 14, 1, 4), put('bookshelf', 12, 1), ...toys([12, 4], [15, 5]), put('special', 9, 1, 2),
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
      trap('puddle', 1, 9, 12), trap('puddle', 0, 10, 5), trap('puddle', 0, 7, 10), // snow melting under the window | the washing machine | a dripping pipe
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
    detour: { label: 'Lapland, Finland' },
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
  // ---------------------------------------------------------------- Sixth round: film sets.
  // Invented plans, not real homes. Fixed spots that LevelDef has no field for are in SET_PIECES.
  {
    // Prefab modules along one spine corridor, snow yards between them. The yards are shortcuts
    // and give every room but the kennel and the stores a second way out.
    id: 'bonus-outpost', country: 'finland', house: 7, name: 'Outpost 31', gifts: 3, bonus: true, special: 'outpost',
    // A lone stop on the ice, on the way to the North Pole. `country` stays for the look and the sound.
    detour: { label: 'the far north', spot: { name: 'Far north', lon: 168, lat: 77, flag: 'polar' } },
    storeys: [storey('1', {
      grid: [
        '###W###~~##W###W##  ######', // 0
        '#,,,,,#~~#,,,,,,,#  #____#', // 1  radio room (roof hatch) | yard | rec room | kennel
        '#,,,,,#~~#,,,,,,,#  #____#', // 2
        '#,,,,,D~~D,,,,,,,#  #____#', // 3
        '#,,,,,#~~#,,,,,,,#  #____#', // 4
        '#,,,,,#~~#,,,,,,,#  #____#', // 5
        '###D###D#####d########d###', // 6
        '#........................#', // 7  spine corridor
        '#........................#', // 8
        '###D###D####d#########D###', // 9
        '#,,,,,#~~#______#  #_____#', // 10 bunks | yard | mess | generator
        '#,,,,,#~~#______#  #_____#', // 11
        '#,,,,,#~~D______#  #_____#', // 12
        '#,,,,,#~~#______#  #_____#', // 13
        '#,,,,,#~~#______#  #_____#', // 14
        '###W###~~###WW###  ###W###', // 15
      ],
      floors: { '.': 'tile', ',': 'plank', '_': 'stone', '~': 'snow' },
      labels: [
        { tx: 4, ty: 4, text: 'Radio' }, { tx: 12, ty: 4, text: 'Rec room' }, { tx: 22, ty: 3, text: 'Kennel' },
        { tx: 3, ty: 12, text: 'Bunks' }, { tx: 11, ty: 11, text: 'Mess' }, { tx: 22, ty: 12, text: 'Generator' },
      ],
      furniture: [
        entry('ladder', 2, 1), put('table', 1, 4, 1), put('cabinet', 5, 1), put('cabinet', 1, 1),
        put('tree', 15, 1), put('special', 10, 1), put('sofa', 11, 3), put('bookshelf', 12, 1), put('table', 15, 4), put('armchair', 10, 5),
        put('dogbed', 21, 1), put('dogbed', 24, 1), put('dogbed', 21, 4), put('dogbed', 24, 4), put('hay', 23, 1),
        put('bench', 9, 7), put('cabinet', 16, 7), put('toybox', 19, 7), put('cabinet', 1, 7),
        put('bed', 1, 10), put('bed', 4, 11), put('cabinet', 1, 14),
        put('kitchen', 13, 10), put('table', 12, 12), put('cabinet', 15, 14), put('cabinet', 10, 14),
        put('watertank', 20, 10), put('cabinet', 24, 10), put('stove', 23, 14), put('hay', 20, 14),
      ],
      pickups: [item('cookie', 5, 8), item('cookie', 14, 4), item('cookie', 14, 11), item('cookie', 20, 8), item('coat', 3, 13), item('gloves', 15, 12)],
    })],
    links: [],
    creatures: [
      at('husky', 0, 8, 2, true), at('husky', 0, 11, 8, true), at('husky', 0, 13, 5, true), at('husky', 0, 17, 8), at('husky', 0, 7, 13, true), at('husky', 0, 11, 13),
    ],
    traps: [
      trap('lightswitch', 0, 4, 1), trap('lightswitch', 0, 14, 1), trap('lightswitch', 0, 22, 1), trap('lightswitch', 0, 4, 7), trap('lightswitch', 0, 21, 7),
      trap('lightswitch', 0, 4, 10), trap('lightswitch', 0, 11, 10), trap('lightswitch', 0, 23, 10), // the last one is the generator
    ],
  },
  {
    // A narrow London terrace house: rooms on one side, hall and stairs on the other.
    id: 'bonus-puppies', country: 'usa', house: 9, name: '101st Puppy', gifts: 3, bonus: true, special: 'puppies',
    // No UK in the run: a sudden detour. `country` stays for the look and the sound. (The spot is drawn a little
    // north-west of the real London, clear of Switzerland's badge on the small map.)
    detour: { label: 'London', spot: { name: 'London', lon: -3.5, lat: 54.5, flag: 'uk' } },
    storeys: [
      storey('G', {
        grid: [
          '##WW#######', // 0
          '#_____#..S#', // 1  kitchen | hall, stairs up
          '#_____#...#', // 2
          '#_____d...#', // 3
          '#_____#...#', // 4
          '###D###...#', // 5
          '#,,,,,#...#', // 6  dining room with the puppies' basket
          '#,,,,,d...#', // 7
          '#,,,,,#...#', // 8
          '#,,,,,#...#', // 9
          '###d###...#', // 10
          '#,,,,,#...#', // 11 morning room
          '#,,,,,D...#', // 12
          '#,,,,,#...#', // 13
          '#,,,,,#...#', // 14
          '##WW####W##', // 15
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
        labels: [{ tx: 4, ty: 3, text: 'Kitchen' }, { tx: 4, ty: 8, text: 'Dining' }, { tx: 3, ty: 12, text: 'Morning' }, { tx: 8, ty: 9, text: 'Hall' }],
        furniture: [
          entry('fireplace', 4, 11), put('armchair', 1, 11), put('sofa', 1, 13), put('plant', 5, 14),
          put('dogbed', 1, 8), put('dogbed', 2, 8), put('table', 4, 8), put('cabinet', 1, 6),
          put('kitchen', 1, 1), put('table', 1, 3), put('cabinet', 5, 1),
          sized('bench', 9, 6, 1, 2), put('cabinet', 9, 10), put('plant', 7, 14), put('armchair', 9, 14),
        ],
        pickups: [item('cookie', 4, 13), item('cookie', 8, 11), item('cookie', 4, 4), item('cookie', 7, 5)],
      }),
      storey('1', {
        grid: [
          '##WW#######', // 0
          '#,,,,,#S#S#', // 1  library | stairs up, stairs down
          '#,,,,,#...#', // 2
          '#,,,,,D...#', // 3
          '#,,,,,#...#', // 4
          '########D##', // 5
          '#_________#', // 6  drawing room with the tree
          '#_________#', // 7
          '#_________#', // 8
          '#_________#', // 9
          '#_________#', // 10
          '#_________#', // 11
          '##WW###WW##', // 12
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'wood' },
        labels: [{ tx: 3, ty: 3, text: 'Library' }, { tx: 6, ty: 9, text: 'Drawing room' }],
        furniture: [
          put('bookshelf', 1, 1), put('bookshelf', 3, 1), put('table', 1, 3, 1), put('armchair', 5, 1),
          put('tree', 1, 7), put('special', 1, 6, 1), put('bookshelf', 4, 6), put('sofa', 5, 8), put('table', 7, 10), put('armchair', 9, 8), put('plant', 9, 11), rug(3, 9, 3, 2, 1),
        ],
        dogs: [asleep('labrador', 4, 8), asleep('labrador', 3, 10)],
        pickups: [item('gloves', 4, 3), item('cookie', 9, 10)],
      }),
      storey('2', {
        grid: [
          '##WW###W###', // 0
          '#,,,,,#S..#', // 1  nursery | landing
          '#,,,,,#...#', // 2
          '#,,,,,D...#', // 3
          '#,,,,,#...#', // 4
          '#######...#', // 5
          '#,,,,,#...#', // 6  bedroom
          '#,,,,,D...#', // 7
          '#,,,,,#...#', // 8
          '#,,,,,#...#', // 9
          '##WW###W###', // 10
        ],
        floors: { '.': 'wood', ',': 'carpet' },
        labels: [{ tx: 4, ty: 2, text: 'Nursery' }, { tx: 4, ty: 7, text: 'Bedroom' }],
        furniture: [
          put('bed', 1, 1), put('toybox', 3, 1), put('toybox', 5, 4), put('bed', 1, 6), put('cabinet', 5, 6), put('special', 4, 9, 2),
          put('plant', 9, 1), put('armchair', 9, 5), put('cabinet', 9, 9),
        ],
        pickups: [item('boots', 4, 3), item('coat', 3, 8)],
      }),
    ],
    links: [stairs(0, 9, 1, 1, 9, 1), stairs(1, 7, 1, 2, 7, 1)],
    creatures: [
      ...([[1, 7], [2, 7], [3, 7], [3, 8], [5, 7], [3, 9]] as const).map(([x, y]) => at('puppy', 0, x, y)), // round the basket
      ...([[7, 2], [8, 4], [7, 7], [8, 8], [8, 12]] as const).map(([x, y]) => at('puppy', 0, x, y)), // hall
      ...([[4, 2], [3, 4], [5, 4]] as const).map(([x, y]) => at('puppy', 0, x, y)), // kitchen
      at('puppy', 0, 1, 12), // one early bird in the morning room
    ],
  },
  {
    // A pastel 1960s bungalow. Three ways from the family room to the tree: the door between the
    // rooms, the hall, the garden. Garden plants are the topiary hedges, the tank is the ice block.
    id: 'bonus-scissors', country: 'usa', house: 10, name: 'Scissors', gifts: 3, bonus: true, special: 'scissors',
    storeys: [storey('1', {
      grid: [
        '##WW##W##WW##WW###', // 0
        '#,,,,#__#,,,#____#', // 1  bedroom | bath | sewing room | kitchen
        '#,,,,#__#,,,#____#', // 2
        '#,,,,#__#,,,#____#', // 3
        '##D###D###D###d###', // 4
        '#................#', // 5  hall
        '####..#####D######', // 6
        '#.........#,,,,,,#', // 7  living room with the tree | family room
        '#.........#,,,,,,#', // 8
        '#.........D,,,,,,#', // 9
        '#.........#,,,,,,#', // 10
        '#.........#,,,,,,#', // 11
        '##W#D#WW#####W#D##', // 12
        '~~~~~~~~~~~~~~~~~~', // 13 garden
        '~~~~~~~~~~~~~~~~~~', // 14
        '~~~~~~~~~~~~~~~~~~', // 15
        '~~~~~~~~~~~~~~~~~~', // 16
        '~~~~~~~~~~~~~~~~~~', // 17
        '~~~~~~~~~~~~~~~~~~', // 18
      ],
      floors: { '.': 'wood', ',': 'carpet', '_': 'tile', '~': 'garden' },
      labels: [
        { tx: 2, ty: 2, text: 'Bed' }, { tx: 10, ty: 2, text: 'Sewing' }, { tx: 15, ty: 2, text: 'Kitchen' }, { tx: 5, ty: 9, text: 'Living' },
        { tx: 13, ty: 10, text: 'Family' }, { tx: 9, ty: 14, text: 'Garden' },
      ],
      furniture: [
        entry('fireplace', 13, 7), put('sofa', 12, 11), put('armchair', 16, 9), put('cabinet', 16, 7), put('plant', 11, 11),
        put('tree', 1, 7), put('special', 7, 7), put('sofa', 6, 9), put('coffeetable', 6, 11), put('plant', 1, 11), put('lamp', 9, 11),
        put('bed', 3, 1), put('cabinet', 1, 1), put('special', 6, 1, 2), put('table', 9, 1, 1), put('cabinet', 11, 1), put('kitchen', 13, 1), put('cabinet', 16, 3),
        put('cabinet', 8, 5), put('plant', 1, 5), put('plant', 16, 5),
        ...hedges([2, 14], [2, 16], [6, 17], [12, 14], [12, 17], [16, 14], [16, 17]), put('watertank', 8, 16), put('bench', 4, 14),
      ],
      pickups: [item('cookie', 5, 5), item('cookie', 14, 3), item('cookie', 5, 16), item('hat', 1, 2), item('gloves', 11, 3), item('trousers', 14, 17)],
    })],
    links: [],
    creatures: [at('scissorman', 0, 10, 15, false, [
      pos(0, 15, 13), pos(0, 15, 10), pos(0, 11, 8), pos(0, 11, 5), pos(0, 14, 3), pos(0, 11, 5), pos(0, 5, 6), pos(0, 4, 10), pos(0, 4, 13), pos(0, 10, 15),
    ])],
  },
  {
    // A tall brownstone. Every room has a door (open at the start) and a light, so any room can be
    // made safe. The stairs are at opposite ends: each floor has to be crossed.
    id: 'bonus-ghosts', country: 'usa', house: 11, name: 'Who You Gonna Call', gifts: 4, bonus: true, special: 'ghosts',
    storeys: [
      storey('1', {
        grid: [
          '##WW###WW###', // 0
          '#____#,,,,,#', // 1  kitchen | dining room
          '#____d,,,,,#', // 2
          '#____#,,,,,#', // 3
          '##d####d####', // 4
          '#.........S#', // 5  hall, stairs up
          '#..........#', // 6
          '###d####d###', // 7
          '#,,,,,#,,,,#', // 8  parlour | library
          '#,,,,,d,,,,#', // 9
          '#,,,,,#,,,,#', // 10
          '#,,,,,#,,,,#', // 11
          '##WW###WW###', // 12
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
        labels: [{ tx: 2, ty: 2, text: 'Kitchen' }, { tx: 7, ty: 2, text: 'Dining' }, { tx: 7, ty: 5, text: 'Hall' }, { tx: 3, ty: 10, text: 'Parlour' }, { tx: 8, ty: 9, text: 'Library' }],
        furniture: [
          entry('fireplace', 4, 8), put('sofa', 1, 11), put('armchair', 5, 11), put('plant', 1, 8),
          put('bookshelf', 9, 8), put('table', 9, 10, 1), put('cabinet', 7, 11), put('kitchen', 1, 1), put('cabinet', 1, 3), put('table', 9, 1), put('cabinet', 6, 1),
          put('cabinet', 1, 5), put('plant', 5, 5),
        ],
        pickups: [item('cookie', 3, 2), item('cookie', 8, 9), item('gloves', 8, 1)],
      }),
      storey('2', {
        grid: [
          '##WW####WW##', // 0
          '#,,,,#,,,,,#', // 1  guest room | bedroom
          '#,,,,d,,,,,#', // 2
          '#,,,,#,,,,,#', // 3
          '###d####d###', // 4
          '#S........S#', // 5  stairs up | stairs down
          '#..........#', // 6
          '##d####d####', // 7
          '#____#,,,,,#', // 8  bath | music room
          '#____d,,,,,#', // 9
          '#____#,,,,,#', // 10
          '#____#,,,,,#', // 11
          '##WW###WW###', // 12
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
        labels: [{ tx: 3, ty: 2, text: 'Guests' }, { tx: 8, ty: 2, text: 'Bedroom' }, { tx: 3, ty: 10, text: 'Bath' }, { tx: 8, ty: 10, text: 'Music' }],
        furniture: [
          put('sofa', 1, 1), put('lamp', 1, 3), put('bed', 9, 1), put('cabinet', 6, 1), put('special', 3, 8, 2), put('cabinet', 1, 11), put('laundry', 3, 11),
          put('special', 9, 8, 1), put('sofa', 8, 11), put('plant', 6, 11), put('plant', 6, 5), put('cabinet', 5, 5),
        ],
        pickups: [item('cookie', 7, 3), item('coat', 2, 10), item('cookie', 4, 3)],
      }),
      storey('3', {
        grid: [
          '##WW####WW##', // 0
          '#____#_____#', // 1  store room | workshop
          '#____d_____#', // 2
          '#____#_____#', // 3
          '###d####d###', // 4
          '#S.........#', // 5  stairs down
          '#..........#', // 6
          '#####d###d##', // 7
          '#,,,,,,,,,,#', // 8  the salon with the tree
          '#,,,,,,,,,,#', // 9
          '#,,,,,,,,,,#', // 10
          '#,,,,,,,,,,#', // 11
          '##WW####WW##', // 12
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'stone' },
        labels: [{ tx: 2, ty: 2, text: 'Store' }, { tx: 8, ty: 2, text: 'Workshop' }, { tx: 6, ty: 10, text: 'Salon' }],
        furniture: [
          put('tree', 1, 8), put('sofa', 6, 11), put('armchair', 10, 9), put('table', 7, 8), put('bookshelf', 3, 8), put('plant', 10, 11), put('lamp', 1, 11),
          put('toybox', 1, 1), put('toybox', 2, 1), put('cabinet', 4, 1), put('table', 9, 1, 1), put('cabinet', 6, 1), put('cabinet', 10, 5), put('bookshelf', 5, 5),
        ],
        pickups: [item('boots', 1, 3), item('cookie', 10, 3), item('cookie', 5, 10)],
      }),
    ],
    links: [stairs(0, 10, 5, 1, 10, 5), stairs(1, 1, 5, 2, 1, 5)],
    creatures: [at('ghostdog', 0, 8, 10), at('ghostdog', 1, 7, 2), at('ghostdog', 1, 7, 9), at('ghostdog', 2, 9, 10)],
    traps: [
      trap('lightswitch', 0, 4, 1), trap('lightswitch', 0, 7, 1), trap('lightswitch', 0, 4, 5), trap('lightswitch', 0, 2, 8), trap('lightswitch', 0, 7, 8),
      trap('lightswitch', 1, 4, 1), trap('lightswitch', 1, 7, 1), trap('lightswitch', 1, 4, 5), trap('lightswitch', 1, 1, 8), trap('lightswitch', 1, 8, 8),
      trap('lightswitch', 2, 3, 1), trap('lightswitch', 2, 7, 1), trap('lightswitch', 2, 4, 5), trap('lightswitch', 2, 6, 8),
    ],
  },
  {
    // One floor: a ring corridor two tiles wide, so there is a lane to step into when the trike
    // comes. Its east and west sides are bare wood, where it can be heard. South of it the maze:
    // one way through and two dead ends, which are the places to let the trike pass.
    id: 'bonus-hotel', country: 'usa', house: 12, name: 'Room 237', gifts: 3, bonus: true, special: 'hotel',
    storeys: [storey('1', {
      grid: [
        '##W####W####W####W####W##', // 0
        '#____#,,,,#,,,,#,,,,#,,,#', // 1  kitchen | four guest rooms
        '#____#,,,,#,,,,#,,,,#,,,#', // 2
        '#____#,,,,#,,,,#,,,,#,,,#', // 3
        '#____#,,,,#,,,,#,,,,#,,,#', // 4
        '##D#####D###D####D####D##', // 5
        '#.......................#', // 6  ring corridor
        '#.......................#', // 7
        '#,,#########D#########,,#', // 8
        '#,,#,,,,#,,,,,,,#,,,,#,,#', // 9  guest room | lounge with the tree | guest room
        '#,,#,,,,#,,,,,,,#,,,,#,,#', // 10
        '#,,D,,,,#,,,,,,,#,,,,D,,#', // 11
        '#,,#,,,,#,,,,,,,#,,,,#,,#', // 12
        '#,,#,,,,#,,,,,,,#,,,,#,,#', // 13
        '#,,#,,,,#,,,,,,,#,,,,#,,#', // 14
        '#,,#########d#########,,#', // 15
        '#.......................#', // 16
        '#.......................#', // 17
        '###W#####W##D##W#####W###', // 18
        '       ~~~~~~~~~~~       ', // 19 garden, the maze (hedges are the plants)
        ...Array.from({ length: 11 }, () => '       ~~~~~~~~~~~       '), // 20-30
      ],
      floors: { '.': 'carpet', ',': 'wood', '_': 'tile', '~': 'garden' },
      labels: [
        { tx: 3, ty: 3, text: 'Kitchen' }, { tx: 8, ty: 3, text: '235' }, { tx: 13, ty: 3, text: '237' }, { tx: 17, ty: 3, text: '239' }, { tx: 22, ty: 3, text: '241' },
        { tx: 6, ty: 12, text: '236' }, { tx: 20, ty: 12, text: '238' }, { tx: 12, ty: 13, text: 'Lounge' },
      ],
      furniture: [
        entry('range', 2, 1), put('cabinet', 1, 1), put('cabinet', 4, 1), put('cabinet', 1, 4), put('cabinet', 4, 4),
        put('bed', 6, 1), put('lamp', 9, 1), put('bed', 11, 1), put('lamp', 14, 1), put('bed', 18, 1), put('lamp', 16, 1), put('special', 21, 1, 2), put('cabinet', 23, 4),
        put('bed', 5, 9), put('cabinet', 7, 9), put('armchair', 7, 14), put('bed', 18, 9), put('cabinet', 17, 9), put('table', 17, 13),
        put('tree', 9, 9), put('special', 14, 9, 1), put('sofa', 9, 14), put('armchair', 15, 12), put('table', 14, 13), rug(11, 11, 3, 2),
        put('plant', 1, 6), put('plant', 23, 6), put('cabinet', 6, 6), put('bench', 14, 6), put('armchair', 7, 17), put('armchair', 17, 17), put('plant', 1, 17), put('plant', 23, 17),
        ...hedgeMaze(7, 20, MAZE),
      ],
      dogs: [asleep('stbernard', 8, 2), asleep('stbernard', 19, 13)],
      pickups: [item('cookie', 6, 4), item('cookie', 10, 7), item('cookie', 14, 16), item('coat', 4, 13), item('gloves', 19, 4), item('hat', 10, 21), item('cookie', 16, 27)],
    })],
    links: [],
    // The trike's route is two lists in one: the ring, then NEXT_ROUTE, then the maze stretch. Each
    // is a loop. The engine changes to the second one when the last gift is down.
    creatures: [at('trike', 0, 22, 16, false, [
      pos(0, 2, 16), pos(0, 2, 7), pos(0, 22, 7), pos(0, 22, 16),
      NEXT_ROUTE,
      pos(0, 16, 21), pos(0, 16, 23), pos(0, 12, 23), pos(0, 12, 25), pos(0, 12, 23), pos(0, 16, 23),
    ])],
  },
  {
    // The cat walks on the furniture along the walls; the middle of each room is a clear lane. It
    // goes from room to room along the balcony ledge. Puddles are the spots where it cannot reach.
    id: 'bonus-cat', country: 'usa', house: 13, name: 'The Penthouse', gifts: 3, bonus: true, special: 'cat',
    storeys: [
      storey('1', {
        grid: [
          '##WWW##WW###WWWW##', // 0
          '#.........#,,,,,,#', // 1  salon with the tree | library
          '#.........#,,,,,,#', // 2
          '#.........d,,,,,,#', // 3
          '#.........#,,,,,,#', // 4
          '#.........####D###', // 5
          '#.........D_____S#', // 6  | stair hall
          '#.........#______#', // 7
          '#.........#______#', // 8
          '##WWD##WW#W##D####', // 9
          '~~~~~~~~~~~~~~~~~~', // 10 balcony ledge
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'stone', '~': 'terrace' },
        labels: [{ tx: 5, ty: 6, text: 'Salon' }, { tx: 14, ty: 3, text: 'Library' }, { tx: 13, ty: 7, text: 'Hall' }],
        furniture: [
          put('tree', 4, 1), put('sofa', 1, 1), put('armchair', 1, 3), put('table', 1, 5), put('bench', 1, 8), put('sofa', 7, 1), put('armchair', 9, 4), put('table', 7, 7), put('armchair', 7, 5),
          put('bookshelf', 11, 1), put('sofa', 13, 1), put('table', 15, 3, 1), put('armchair', 11, 4),
          put('bench', 11, 8), put('plant', 16, 8), put('plant', 0, 10), put('bench', 8, 10), put('plant', 17, 10),
        ],
        pickups: [item('cookie', 6, 5), item('gloves', 16, 2), item('cookie', 12, 6)],
      }),
      storey('2', {
        grid: [
          '##WWW##WWW##WWW###', // 0
          '#,,,,,,#....#____#', // 1  bedroom | hall | bath
          '#,,,,,,#....#____#', // 2
          '#,,,,,,D....D____#', // 3
          '#,,,,,,#....#____#', // 4
          '#,,,,,,#....######', // 5
          '####D###........S#', // 6
          '#,,,,,,#.........#', // 7  study | gallery
          '#,,,,,,D.........#', // 8
          '#,,,,,,#.........#', // 9
          '##WWD####WW#D#####', // 10
          '~~~~~~~~~~~~~~~~~~', // 11 balcony ledge
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile', '~': 'terrace' },
        labels: [{ tx: 4, ty: 3, text: 'Bedroom' }, { tx: 14, ty: 3, text: 'Bath' }, { tx: 4, ty: 8, text: 'Study' }, { tx: 12, ty: 8, text: 'Gallery' }],
        furniture: [
          entry('fireplace', 2, 1), put('bed', 4, 1), put('armchair', 1, 3), put('sofa', 1, 5),
          put('table', 1, 7, 1), put('armchair', 1, 9), put('bench', 5, 9), put('bookshelf', 5, 7),
          put('bench', 9, 1), put('armchair', 11, 1), put('armchair', 11, 5), put('sofa', 13, 9), put('bench', 9, 9), put('plant', 8, 1),
          put('special', 14, 1, 2), put('cabinet', 16, 4), put('plant', 0, 11), put('bench', 7, 11), put('plant', 17, 11),
        ],
        pickups: [item('cookie', 9, 4), item('boots', 13, 4), item('cookie', 5, 8), item('coat', 15, 7)],
      }),
    ],
    links: [stairs(0, 16, 6, 1, 16, 6)],
    creatures: [at('cat', 0, 6, 7)], // on the floor beside the table: its first hop is up
    traps: [trap('puddle', 0, 4, 3), trap('puddle', 0, 5, 3), trap('puddle', 0, 9, 6), trap('puddle', 1, 14, 3), trap('puddle', 1, 12, 7)],
  },
];
