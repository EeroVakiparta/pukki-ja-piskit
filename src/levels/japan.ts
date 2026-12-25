// Five real Japanese houses, storey for storey from their listing plans:
// docs/layouts/real/japan.md (1 to 5). Outside doors are walls; every inside door
// slides; a flight of stairs is one S tile, the rest of it is solid or a low box.
import type { LevelDef } from '../types';
import { asleep, awake, entry, item, patrol, put, sized, stairs, storey } from './helpers';

export const JAPAN: LevelDef[] = [
  {
    // Over the back wall, through the one-tile passage, to the earth-floored front.
    id: 'japan-1', country: 'japan', house: 1, name: 'Kyō-machiya', gifts: 3,
    real: { place: 'Kyoto', facts: '4R · 61.67 m² · 1921', source: 'sumaity.com' },
    storeys: [
      storey('1F', {
        grid: [
          '######## ', // 0
          '#_D~~~~# ', // 1
          '###~~~~# ', // 2
          '#_D~~~~# ', // 3
          '###~~~~# ', // 4
          '#~~~~~~# ', // 5
          '#d#WWW## ', // 6
          '#,#....# ', // 7
          '#,#....# ', // 8
          '#,#....# ', // 9
          '#,#..### ', // 10
          '#,...### ', // 11
          '#,...### ', // 12
          '#,....S# ', // 13
          '#,#..#.# ', // 14
          '#,,,,,,# ', // 15
          '#,,,,,,# ', // 16
          '#,,,,,,# ', // 17
          '####WWW# ', // 18
        ],
        floors: { '.': 'tatami', ',': 'earth', '~': 'garden', '_': 'tile' },
        labels: [
          { tx: 4, ty: 3, text: '裏庭' }, { tx: 4, ty: 9, text: '3帖' }, { tx: 3, ty: 12, text: '3帖' },
          { tx: 3, ty: 15, text: '土間' },
        ],
        furniture: [
          entry('balcony', 4, 1), put('plant', 6, 3), put('bench', 5, 5), put('altar', 3, 7), put('cabinet', 6, 7),
          put('armchair', 5, 8), put('tree', 4, 15), put('lamp', 2, 17), put('cabinet', 1, 17), put('toybox', 6, 14),
        ],
        dogs: [patrol('shiba', 3, 13, [2, 11], [4, 12]), patrol('yorkie', 1, 9, [1, 14], [1, 7]), asleep('yorkie', 4, 8)],
        pickups: [item('cookie', 6, 4), item('cookie', 3, 8), item('hat', 3, 11)],
      }),
      storey('2F', {
        grid: [
          '###WW### ', // 0
          '#,#....# ', // 1
          '#,D..#S# ', // 2
          '#,#..#.# ', // 3
          '####d### ', // 4
          '#,D....# ', // 5
          '###....# ', // 6
          '#,D....# ', // 7
          '#,#....# ', // 8
          '###WWWW# ', // 9
        ],
        floors: { '.': 'tatami', ',': 'wood' },
        labels: [
          { tx: 4, ty: 1, text: '3帖' }, { tx: 4, ty: 6, text: '4.5帖' },
        ],
        furniture: [
          put('cabinet', 1, 1), put('cabinet', 1, 8), put('table', 5, 7), put('altar', 5, 5), put('plant', 3, 8),
          put('dogbed', 3, 6), put('toybox', 6, 3),
        ],
        dogs: [asleep('yorkie', 3, 7), patrol('shiba', 4, 3, [4, 1]), asleep('akita', 4, 7)],
        pickups: [item('coat', 1, 7), item('cookie', 6, 6)],
      }),
    ],
    links: [stairs(0, 6, 13, 1, 6, 2)],
  },
  {
    // In by the laundry balcony, through the paper-door rooms, down to the front washitsu.
    id: 'japan-2', country: 'japan', house: 2, name: 'Shōwa no ie', gifts: 3,
    real: { place: 'Kazo, Saitama', facts: '5DK · 84.87 m² · 1977', source: 'sumaity.com' },
    storeys: [
      storey('1F', {
        grid: [
          '  #WW#W#W######    ', // 0
          '  #__#_#.####,#    ', // 1
          '  #__D_#D##S#,#    ', // 2
          '######d#,,,,,,#    ', // 3
          '#,,,,,,D,#D########', // 4
          'W,,,,,,###....#...#', // 5
          '#,,,,,,#.D....D...W', // 6
          '###,,,,###....#...W', // 7
          '  ##W##########...#', // 8
          '        #####,D...#', // 9
          '        #######WW##', // 10
        ],
        floors: { '.': 'tatami', ',': 'wood', '_': 'tile' },
        labels: [
          { tx: 4, ty: 5, text: 'DK' }, { tx: 11, ty: 6, text: '和室6帖' }, { tx: 16, ty: 6, text: '和室6帖' },
        ],
        furniture: [
          put('cabinet', 3, 1), put('cabinet', 4, 1), put('kitchen', 3, 7), put('cabinet', 1, 4), put('table', 2, 5),
          put('table', 11, 6), put('special', 15, 5), put('tree', 16, 7), put('lamp', 17, 5),
        ],
        dogs: [
          awake('akita', 15, 7), patrol('shiba', 9, 3, [12, 3], [9, 3]), patrol('yorkie', 5, 5, [6, 4], [4, 4]),
          asleep('yorkie', 8, 1),
        ],
        pickups: [item('cookie', 5, 4), item('cookie', 10, 5), item('boots', 8, 4)],
      }),
      storey('2F', {
        grid: [
          '#############  ', // 0
          '#,#S###,#,,,#  ', // 1
          '#D#.###D#,,,W  ', // 2
          '#...#...d,,,#  ', // 3
          'W...D...###D###', // 4
          '#...#...#.D...#', // 5
          '##WW#WW##.#...#', // 6
          '        ###...W', // 7
          '        #.....#', // 8
          '        ###WW##', // 9
        ],
        floors: { '.': 'tatami', ',': 'wood' },
        labels: [
          { tx: 2, ty: 4, text: '4.5帖' }, { tx: 6, ty: 3, text: '4.5帖' }, { tx: 10, ty: 2, text: '附室' },
          { tx: 11, ty: 6, text: '6帖' },
        ],
        furniture: [
          entry('balcony', 12, 5), put('sofa', 11, 8), put('cabinet', 9, 8), put('bookshelf', 9, 1), put('table', 6, 4),
          put('altar', 1, 3), put('plant', 1, 5),
        ],
        dogs: [patrol('yorkie', 6, 3, [5, 5], [7, 3]), asleep('shiba', 2, 4)],
        pickups: [item('cookie', 11, 3), item('gloves', 9, 5), item('cookie', 12, 7)],
      }),
    ],
    links: [stairs(0, 11, 2, 1, 3, 1)],
    mom: { storey: 0, tx: 15, ty: 9 },
  },
  {
    // From the west balcony along the upstairs hall; downstairs one door opens to the LDK.
    id: 'japan-3', country: 'japan', house: 3, name: 'Mokuzō ikkodate', gifts: 3,
    real: { place: 'Kashiwa, Chiba', facts: '4LDK · 97.29 m² · 2005', source: 'suumo.jp' },
    storeys: [
      storey('1F', {
        grid: [
          '#W##W##W##W###W#####', // 0
          '#__#__#__#_#.###,,,#', // 1
          'W__#__D__#D#D#S#,,,#', // 2
          '#__####__D.....D,,,W', // 3
          '##_#######...###,,,#', // 4
          '#........D___#,D,,,#', // 5
          'W........#######WW##', // 6
          '#........#          ', // 7
          '#........#          ', // 8
          '##WW#WW###          ', // 9
        ],
        floors: { '.': 'wood', ',': 'tatami', '_': 'tile' },
        labels: [
          { tx: 4, ty: 7, text: 'LDK' }, { tx: 12, ty: 4, text: 'Hall' }, { tx: 17, ty: 3, text: '和室' },
        ],
        furniture: [
          put('cabinet', 1, 1), put('cabinet', 1, 2), put('cabinet', 2, 1), put('cabinet', 4, 1), put('cabinet', 7, 1),
          put('table', 1, 7), put('sofa', 6, 6), put('armchair', 6, 7), put('tree', 4, 6), put('lamp', 1, 5), put('plant', 8, 8),
          put('special', 16, 1), put('table', 17, 3), put('lamp', 18, 1),
        ],
        dogs: [patrol('yorkie', 11, 3, [11, 5], [9, 3])],
        pickups: [item('cookie', 2, 3), item('cookie', 10, 3), item('beard', 16, 3), item('hat', 14, 5)],
      }),
      storey('2F', {
        grid: [
          '   #####W#W###### ', // 0
          '   #...#_#####..# ', // 1
          '#####D##D#S###D###', // 2
          '#......d....D,,,,#', // 3
          '#....###D####,,,,W', // 4
          'W....#,,,D.##,,,,#', // 5
          '#....#,,,#####D###', // 6
          '##W###,,,W~~~~~~~~', // 7
          '     #,,,#        ', // 8
          '     #WW##        ', // 9
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile', '~': 'terrace' },
        labels: [
          { tx: 3, ty: 5, text: '洋室7帖' }, { tx: 7, ty: 6, text: '洋室6帖' }, { tx: 14, ty: 4, text: '洋室6帖' },
        ],
        furniture: [
          entry('balcony', 1, 3), put('table', 1, 5), put('bed', 6, 5), put('lamp', 8, 7), put('bed', 15, 3), put('lamp', 13, 5),
          put('laundry', 11, 7), put('plant', 17, 7), put('cabinet', 15, 1),
        ],
        dogs: [asleep('shiba', 6, 3)],
        pickups: [item('cookie', 4, 4), item('trousers', 16, 7), item('cookie', 10, 5)],
      }),
    ],
    links: [stairs(0, 14, 2, 1, 10, 2)],
    mom: { storey: 0, tx: 7, ty: 7 },
  },
  {
    // Narrow and tall: down from the roof balcony, each hall is a small puzzle.
    id: 'japan-4', country: 'japan', house: 4, name: 'Kyōshō jūtaku', gifts: 3,
    real: { place: 'Itabashi, Tokyo', facts: '3LDK · 89.42 m² · 1997', source: 'suumo.jp' },
    storeys: [
      storey('1F', {
        grid: [
          '####WW## ', // 0
          '#.D....# ', // 1
          '###....# ', // 2
          '#.D....W ', // 3
          '#.#....# ', // 4
          '###D#### ', // 5
          '#...#,,W ', // 6
          'W...#D## ', // 7
          '#.....SW ', // 8
          '#....#.# ', // 9
          '#....### ', // 10
          '######## ', // 11
        ],
        floors: { '.': 'wood', ',': 'tile' },
        labels: [
          { tx: 4, ty: 2, text: '洋室6帖' }, { tx: 2, ty: 9, text: '玄関' },
        ],
        furniture: [
          put('bed', 5, 1), put('lamp', 3, 1), put('cabinet', 1, 4), put('bookshelf', 1, 6), put('cabinet', 4, 10),
          put('cabinet', 1, 8), put('cabinet', 6, 6), put('toybox', 6, 9),
        ],
        dogs: [asleep('shiba', 4, 2), patrol('yorkie', 3, 8, [1, 9], [4, 8])],
        pickups: [item('coat', 3, 3), item('cookie', 2, 8), item('boots', 1, 3)],
      }),
      storey('2F', {
        grid: [
          ' ~~~~~~  ', // 0
          '###D#### ', // 1
          '#......# ', // 2
          'W......# ', // 3
          '#......W ', // 4
          '#......# ', // 5
          '##...### ', // 6
          '#.....SW ', // 7
          'W....#.# ', // 8
          '#....### ', // 9
          '###..S## ', // 10
          'W,D...#W ', // 11
          '####D### ', // 12
          '#,,D,,,# ', // 13
          '#,,#,,,# ', // 14
          '#W###W## ', // 15
        ],
        floors: { '.': 'wood', ',': 'tile', '~': 'terrace' },
        labels: [
          { tx: 2, ty: 4, text: 'LDK' }, { tx: 3, ty: 8, text: 'Kitchen' }, { tx: 2, ty: 13, text: 'Bath' },
        ],
        furniture: [
          put('tree', 5, 2), put('sofa', 1, 5), put('lamp', 1, 2), put('coffeetable', 1, 3), put('cabinet', 1, 7),
          put('cabinet', 1, 8), put('cabinet', 1, 9), put('cabinet', 1, 14), put('cabinet', 6, 14), put('plant', 5, 0),
          put('toybox', 6, 8),
        ],
        dogs: [awake('akita', 4, 4), asleep('shiba', 4, 8), asleep('yorkie', 4, 13)],
        pickups: [item('cookie', 3, 11), item('cookie', 2, 8), item('gloves', 6, 13)],
      }),
      storey('3F', {
        grid: [
          ' ~~~~~~  ', // 0
          '###D#### ', // 1
          '#,,,,,,# ', // 2
          'W,,,,,,# ', // 3
          '#,,,,,,W ', // 4
          '#,,,,,,# ', // 5
          '##D#D### ', // 6
          '#..#..SW ', // 7
          'W..#.#.# ', // 8
          '####.### ', // 9
          '#..#.S## ', // 10
          '##D#..## ', // 11
          '#,,#D### ', // 12
          'W,,,,,,W ', // 13
          '#,,,,,,# ', // 14
          '###WW### ', // 15
        ],
        floors: { '.': 'wood', ',': 'carpet', '~': 'terrace' },
        labels: [
          { tx: 3, ty: 3, text: '洋室8帖' }, { tx: 1, ty: 7, text: 'WIC' }, { tx: 3, ty: 13, text: '洋室5帖' },
        ],
        furniture: [
          put('bed', 5, 2), put('bookshelf', 1, 2), put('lamp', 6, 5), put('plant', 1, 0), put('cabinet', 1, 8),
          put('table', 1, 13), put('sofa', 4, 14), put('toybox', 6, 8),
        ],
        dogs: [patrol('yorkie', 4, 8, [4, 10], [5, 7]), asleep('shiba', 3, 4), asleep('akita', 3, 13)],
        pickups: [item('cookie', 4, 11), item('trousers', 2, 7), item('hat', 4, 3)],
      }),
      storey('RF', {
        grid: [
          '######## ', // 0
          '#~~~~~~# ', // 1
          '#~~~~~~# ', // 2
          '#~~~~~~# ', // 3
          '#~~~~~~# ', // 4
          '#~~~~~~# ', // 5
          '#~~~~~~# ', // 6
          '#~~~~### ', // 7
          '#~~~~### ', // 8
          '#~~~~### ', // 9
          '#~~~~.S# ', // 10
          '#~~~~#.# ', // 11
          '#~~~~### ', // 12
          '#~~~~~~# ', // 13
          '#~~~~~~# ', // 14
          '######## ', // 15
        ],
        floors: { '.': 'wood', '~': 'terrace' },
        labels: [
          { tx: 3, ty: 5, text: '屋上' },
        ],
        furniture: [
          entry('balcony', 1, 1), put('laundry', 4, 3), put('laundry', 2, 6), sized('bench', 6, 4, 1, 2), put('plant', 6, 1),
          put('plant', 1, 14), put('table', 4, 13), put('plant', 1, 9), sized('bench', 1, 11, 1, 2), put('toybox', 6, 11),
        ],
        dogs: [patrol('shiba', 3, 9, [3, 12], [2, 8]), asleep('yorkie', 5, 6)],
        pickups: [item('cookie', 6, 6)],
      }),
    ],
    links: [stairs(0, 6, 8, 1, 5, 10), stairs(1, 6, 7, 2, 5, 10), stairs(2, 6, 7, 3, 6, 10)],
    mom: { storey: 1, tx: 4, ty: 6 },
  },
  {
    // In by the back door of the DK. Four rooms in a square: every one opens to the next.
    id: 'japan-5', country: 'japan', house: 5, name: 'Kominka', gifts: 4,
    real: { place: 'Taka, Hyōgo', facts: '7DK · 144.72 m² · 1955', source: 'suumo.jp' },
    storeys: [
      storey('1F', {
        grid: [
          '####WW###W##WW#####', // 0
          '#,#,,,,#,,,#,,#,,,#', // 1
          '#,###D##,,,#,,,,,,#', // 2
          '#,#....#,,,#,,,,,,W', // 3
          '#,D....D,,,d,,,,,,W', // 4
          '#,#....#,,,#,,,,,,#', // 5
          '#####D###d#####,###', // 6
          '   #...#,,,,S##,,,#', // 7
          '   #...#,,,#,##,###', // 8
          '  ##...D,,,D,,,,D_W', // 9
          '  #....#,,,#,,#,#_#', // 10
          '  #....#,,,#,,#D###', // 11
          '  ###D###D#####___#', // 12
          '  #,,,,,,,,#  #___#', // 13
          '  ###WW#WW##  ##W##', // 14
        ],
        floors: { '.': 'tatami', ',': 'wood', '_': 'tile' },
        labels: [
          { tx: 1, ty: 2, text: '収納' }, { tx: 4, ty: 4, text: '和室6帖' }, { tx: 9, ty: 4, text: '囲炉裏' },
          { tx: 13, ty: 4, text: 'DK' }, { tx: 5, ty: 9, text: '和室6帖' }, { tx: 9, ty: 10, text: '洋室' },
          { tx: 13, ty: 10, text: '玄関' },
        ],
        furniture: [
          entry('balcony', 15, 1), sized('stove', 8, 3, 2, 1), put('cabinet', 10, 1), put('altar', 8, 1), put('kitchen', 12, 5),
          put('cabinet', 17, 3), put('cabinet', 17, 4), put('table', 13, 2), put('altar', 3, 1), put('special', 3, 5),
          put('coffeetable', 4, 4), put('lamp', 6, 5), put('tree', 4, 9), put('lamp', 6, 7), put('cabinet', 8, 7),
          put('armchair', 10, 11), put('cabinet', 13, 10), put('cabinet', 17, 7), put('cabinet', 17, 10), put('cabinet', 15, 13),
          put('bench', 6, 13), put('plant', 3, 13), put('plant', 10, 13), put('cabinet', 1, 5), put('toybox', 12, 8),
        ],
        dogs: [
          awake('akita', 6, 8), patrol('shiba', 9, 10, [10, 8], [8, 9]), patrol('yorkie', 13, 4, [15, 5], [12, 4]),
          asleep('shiba', 3, 4), asleep('yorkie', 9, 5), patrol('yorkie', 5, 13, [8, 13], [4, 13]),
        ],
        pickups: [item('cookie', 16, 5), item('cookie', 10, 3), item('beard', 5, 8), item('cookie', 6, 9), item('coat', 9, 2)],
      }),
      storey('2F', {
        grid: [
          '##W###W######', // 0
          '#,,,,,,,D,,,W', // 1
          '#,,,,,,,#,,,#', // 2
          '######D######', // 3
          '###.#...#,#S#', // 4
          '#...#...#,,,#', // 5
          'W...D...D,,,W', // 6
          '#...#...#,,,#', // 7
          '###W##W######', // 8
        ],
        floors: { '.': 'tatami', ',': 'wood' },
        labels: [
          { tx: 2, ty: 6, text: '4.5帖' }, { tx: 6, ty: 6, text: '6帖' }, { tx: 10, ty: 6, text: '3帖' },
        ],
        furniture: [
          put('bookshelf', 1, 1), put('coffeetable', 4, 2), put('cabinet', 11, 1), put('plant', 1, 5), put('cabinet', 5, 4),
          put('coffeetable', 6, 7), put('lamp', 11, 7), put('plant', 9, 4),
        ],
        dogs: [patrol('shiba', 6, 6, [6, 5], [2, 6]), asleep('yorkie', 3, 2), asleep('yorkie', 10, 2)],
        pickups: [item('boots', 10, 1), item('gloves', 3, 5), item('cookie', 7, 5)],
      }),
    ],
    links: [stairs(0, 12, 7, 1, 11, 4)],
    mom: { storey: 0, tx: 3, ty: 11 },
  },
];
