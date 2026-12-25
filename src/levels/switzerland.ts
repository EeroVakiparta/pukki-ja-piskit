// Five real Swiss houses, storey for storey from their listing plans:
// docs/layouts/real/switzerland.md (1 Frutigen, 2 Kandersteg, 4 Menziken, 5 Scuol,
// 6 Grandval). Outside doors are walls, except in Kandersteg, where the cellar can
// only be reached through the yard; a flight of stairs is one S tile.
import type { LevelDef } from '../types';
import { asleep, entry, item, patrol, put, rug, sized, stairs, storey } from './helpers';

export const SWITZERLAND: LevelDef[] = [
  {
    // One big room under the gallery: round the Eckbank, past the bernese.
    id: 'switzerland-1', country: 'switzerland', house: 1, name: 'Chalet', gifts: 2,
    real: { place: 'Frutigen BE', facts: '3.5 Zimmer · 84 m² · 1974', source: 'homegate.ch' },
    storeys: [
      storey('EG', {
        grid: [
          '#WW#W########', // 0
          'W.S#....,,,,W', // 1
          '#.......#...#', // 2
          '#.......#####', // 3
          '#.......#,,,#', // 4
          'W.......D,,,W', // 5
          'W.......#####', // 6
          'W.......#,,,W', // 7
          '#.......##D##', // 8
          '#.......D,,,#', // 9
          '#########W###', // 10
        ],
        floors: { '.': 'wood', ',': 'tile' },
        labels: [
          { tx: 4, ty: 3, text: 'Wohnbereich' }, { tx: 9, ty: 1, text: 'Küche' }, { tx: 10, ty: 4, text: 'Bad' },
        ],
        furniture: [
          entry('fireplace', 5, 1), put('kitchen', 9, 2), put('sofa', 1, 5), put('table', 4, 4), put('armchair', 6, 5),
          put('tree', 2, 7), rug(4, 7, 3, 2), put('lamp', 1, 3), put('cabinet', 11, 4), put('cabinet', 11, 7),
          put('plant', 11, 9),
        ],
        dogs: [patrol('bernese', 6, 7, [4, 8], [6, 6]), asleep('yorkie', 9, 9), patrol('yorkie', 2, 3, [7, 4], [2, 3])],
        pickups: [item('cookie', 7, 6), item('cookie', 9, 7), item('gloves', 9, 5)],
      }),
      storey('OG', {
        grid: [
          '#W##WW###', // 0
          '#S#,,,,,#', // 1
          '#.#,,,,,#', // 2
          '#.D,,,,,#', // 3
          '#.#,,,,,#', // 4
          '#D#######', // 5
          '#,,,,,,,#', // 6
          '#,,,,,,,W', // 7
          '#,,,,,,,#', // 8
          '#,,,,,,,#', // 9
          '####W####', // 10
        ],
        floors: { '.': 'wood', ',': 'carpet' },
        labels: [
          { tx: 1, ty: 3, text: 'Galerie' }, { tx: 4, ty: 2, text: 'Kind' }, { tx: 4, ty: 7, text: 'Eltern' },
        ],
        furniture: [
          put('bed', 6, 2), put('lamp', 3, 1), put('bed', 3, 6), put('cabinet', 7, 6), put('bookshelf', 5, 6),
          put('plant', 7, 9),
        ],
        dogs: [asleep('yorkie', 5, 3), asleep('bernese', 6, 8)],
        pickups: [item('coat', 4, 1), item('cookie', 2, 8)],
      }),
    ],
    links: [stairs(0, 2, 1, 1, 1, 1)],
  },
  {
    // Kitchen, covered terrace and living room make a loop. The cellar door is out in the snow.
    id: 'switzerland-2', country: 'switzerland', house: 2, name: 'Chalet mit Keller', gifts: 3,
    real: { place: 'Kandersteg BE', facts: '4 Zimmer · 1985', source: 'homegate.ch' },
    storeys: [
      storey('UG', {
        grid: [
          '       ###', // 0
          '       #S#', // 1
          '#######W.#', // 2
          '#........#', // 3
          '######...#', // 4
          '#....#...#', // 5
          '#....D...#', // 6
          '#....#D###', // 7
          '#....#...#', // 8
          '#....#...#', // 9
          '##########', // 10
        ],
        floors: { '.': 'stone' },
        labels: [
          { tx: 2, ty: 6, text: 'Schutzraum' }, { tx: 8, ty: 4, text: 'Waschküche' }, { tx: 7, ty: 8, text: 'Tankraum' },
        ],
        furniture: [
          put('bookshelf', 1, 3), put('cabinet', 7, 3), put('cabinet', 8, 6), put('hay', 1, 5), put('toybox', 4, 9),
          put('cabinet', 1, 9), put('cabinet', 8, 9),
        ],
        dogs: [asleep('stbernard', 3, 7), asleep('yorkie', 5, 3)],
        pickups: [item('cookie', 7, 6), item('hat', 2, 8)],
      }),
      storey('EG', {
        grid: [
          '     ###      ', // 0
          ' ~~~~~S#      ', // 1
          ' ~~~~~~       ', // 2
          ' ~~~####W#####', // 3
          ' ~~~#S##,#...#', // 4
          ' ~~~d..D,#...W', // 5
          ' ~~~##.###...#', // 6
          '##W##........#', // 7
          '#,,,.........#', // 8
          '#,,,.........#', // 9
          '#,,,##WW##dW##', // 10
          '#,,,d_________', // 11
          '#####_________', // 12
        ],
        floors: { '.': 'wood', ',': 'tile', '_': 'terrace', '~': 'snow' },
        labels: [
          { tx: 6, ty: 5, text: 'Eingang' }, { tx: 9, ty: 8, text: 'Wohnzimmer' }, { tx: 2, ty: 9, text: 'Küche' },
          { tx: 8, ty: 11, text: 'Terrasse' },
        ],
        furniture: [
          entry('range', 11, 4), put('cabinet', 1, 8), put('cabinet', 1, 9), put('cabinet', 1, 10), put('tree', 7, 7),
          sized('bench', 9, 8, 1, 2), put('cabinet', 9, 7), put('table', 11, 8), put('lamp', 12, 7), put('bench', 11, 11),
          put('plant', 13, 11), put('hay', 2, 2), put('hay', 1, 6), put('cabinet', 8, 4),
        ],
        dogs: [patrol('bernese', 5, 9, [4, 8], [6, 7]), patrol('yorkie', 3, 10, [2, 10], [3, 8]), patrol('yorkie', 9, 11, [6, 11], [12, 12])],
        pickups: [item('cookie', 12, 6), item('cookie', 6, 12), item('cookie', 2, 4)],
      }),
      storey('DG', {
        grid: [
          '#####W##W##', // 0
          '#,###S#...#', // 1
          '#,###.#...#', // 2
          'W,,,D.D...#', // 3
          '#,,,#.#####', // 4
          '#,,,#.....#', // 5
          '#,,,#.....#', // 6
          '#,,,#.....#', // 7
          '##W####D###', // 8
          '___________', // 9
          '___________', // 10
        ],
        floors: { '.': 'wood', ',': 'tile', '_': 'terrace' },
        labels: [
          { tx: 2, ty: 5, text: 'Bad' }, { tx: 8, ty: 2, text: 'Kind' }, { tx: 7, ty: 6, text: 'Eltern' },
          { tx: 4, ty: 9, text: 'Balkon' },
        ],
        furniture: [
          put('cabinet', 1, 3), put('cabinet', 1, 5), put('cabinet', 3, 5), put('cabinet', 1, 1), put('plant', 1, 2),
          put('bed', 8, 1), put('toybox', 7, 1), put('bed', 8, 5), put('lamp', 5, 7), put('plant', 1, 9), put('bench', 9, 9),
        ],
        dogs: [asleep('yorkie', 7, 2), asleep('stbernard', 6, 6)],
        pickups: [item('boots', 2, 7), item('cookie', 3, 9)],
      }),
    ],
    links: [stairs(0, 8, 1, 1, 6, 1), stairs(1, 5, 4, 2, 5, 1)],
    mom: { storey: 1, tx: 5, ty: 7 },
  },
  {
    // Many doors round one small hall; the tree stands in the glass Wintergarten.
    id: 'switzerland-3', country: 'switzerland', house: 3, name: 'Einfamilienhaus', gifts: 3,
    real: { place: 'Menziken AG', facts: '5.5 Zimmer · 155 m² · 1958', source: 'homegate.ch' },
    storeys: [
      storey('UG', {
        grid: [
          '#####WW###W###', // 0
          '#_______#....#', // 1
          '#_______#....#', // 2
          '#___#___#....#', // 3
          '#######D#....#', // 4
          '#...###.#....#', // 5
          '#...#S..D....#', // 6
          '#.......######', // 7
          '#######D######', // 8
          '#,,,,,,,,,,,,#', // 9
          'W,,,,,,,,,,,,#', // 10
          '#,,,,,,,,,,,,#', // 11
          '#,,,,,,,,,,,,#', // 12
          '###WW####WW###', // 13
        ],
        floors: { '.': 'stone', ',': 'wood', '_': 'tile' },
        labels: [
          { tx: 3, ty: 2, text: 'Heizung' }, { tx: 10, ty: 3, text: 'Schutzraum' }, { tx: 6, ty: 11, text: 'Hobbyraum' },
        ],
        furniture: [
          put('laundry', 1, 1), put('cabinet', 7, 1), put('cabinet', 6, 1), put('bookshelf', 9, 1), put('cabinet', 12, 1),
          put('hay', 12, 5), put('table', 4, 10), put('sofa', 9, 10), put('bookshelf', 2, 9), put('cabinet', 12, 9),
          put('lamp', 1, 11), put('toybox', 11, 11), put('cabinet', 1, 5),
        ],
        dogs: [asleep('stbernard', 8, 11), patrol('yorkie', 3, 7, [6, 7], [7, 5]), asleep('yorkie', 10, 4)],
        pickups: [item('cookie', 2, 7), item('beard', 11, 2), item('hat', 1, 10)],
      }),
      storey('EG', {
        grid: [
          '        #####         ', // 0
          '        W,,,W         ', // 1
          '    ##W###,,##########', // 2
          '    #,,,#,,,#........W', // 3
          '    #,,,#,,,#........W', // 4
          '#####,,,#,,,#........W', // 5
          '#...##D####D#....#####', // 6
          'W...#..S##..d....#,,,W', // 7
          'W...d..S#...#....#,,,W', // 8
          '#...#.......#....#,,,W', // 9
          '##########D##....d,,,#', // 10
          '    #......#.....#,,,W', // 11
          '    #......#.....#,,,W', // 12
          '    #......#.....#,,,W', // 13
          '    #......#.....#,,,W', // 14
          '    ###WW####WW###WWW#', // 15
        ],
        floors: { '.': 'wood', ',': 'tile' },
        labels: [
          { tx: 2, ty: 8, text: 'Eingang' }, { tx: 7, ty: 3, text: 'Bad' }, { tx: 10, ty: 4, text: 'Küche' },
          { tx: 8, ty: 12, text: 'Büro' }, { tx: 16, ty: 4, text: 'Wohnen' }, { tx: 19, ty: 9, text: 'Winterg.' },
        ],
        furniture: [
          entry('range', 13, 3), put('bookshelf', 16, 3), put('sofa', 17, 5), rug(17, 3, 3, 2), put('table', 14, 7),
          put('plant', 20, 3), put('special', 14, 10), put('lamp', 13, 13), put('armchair', 15, 13), put('plant', 20, 7),
          put('tree', 19, 12), sized('bench', 20, 9, 1, 2), put('cabinet', 1, 7), sized('bench', 1, 8, 1, 2),
          put('cabinet', 5, 3), put('cabinet', 5, 5), put('cabinet', 9, 1), put('cabinet', 9, 3), put('cabinet', 9, 4),
          put('bookshelf', 5, 11), put('table', 5, 13), put('lamp', 10, 14),
        ],
        dogs: [
          patrol('bernese', 13, 9, [15, 11], [16, 6]), patrol('stbernard', 18, 11, [18, 8]),
          patrol('yorkie', 10, 9, [11, 8], [9, 9]), asleep('yorkie', 8, 13),
        ],
        pickups: [item('cookie', 14, 6), item('cookie', 11, 4), item('coat', 14, 9), item('cookie', 5, 8)],
      }),
      storey('OG', {
        grid: [
          '######WW######', // 0
          '#___#,,,,#...#', // 1
          '#___#,,,,#...#', // 2
          'W___##,,,#...#', // 3
          '###D###D##...W', // 4
          '#...###......W', // 5
          'W...#S.......#', // 6
          '#............#', // 7
          '######D#D#####', // 8
          '#,,,,,,#,,,,,#', // 9
          'W,,,,,,#,,,,,W', // 10
          'W,,,,,,#,,,,,W', // 11
          '#,,,,,,#,,,,,#', // 12
          '#####W###W####', // 13
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
        labels: [
          { tx: 2, ty: 2, text: 'Dusche' }, { tx: 7, ty: 2, text: 'Zimmer' }, { tx: 9, ty: 6, text: 'Galerie' },
          { tx: 3, ty: 10, text: 'Zimmer' }, { tx: 10, ty: 10, text: 'Zimmer' },
        ],
        furniture: [
          put('cabinet', 1, 1), put('cabinet', 3, 1), put('sofa', 5, 1), put('lamp', 8, 1), put('toybox', 8, 3),
          put('bookshelf', 10, 1), put('armchair', 12, 5), put('lamp', 12, 1), put('bed', 1, 9), put('cabinet', 4, 9),
          put('bed', 11, 10), put('toybox', 9, 11),
        ],
        dogs: [asleep('bernese', 10, 6), patrol('yorkie', 5, 10, [5, 11], [3, 12]), asleep('yorkie', 9, 9)],
        pickups: [item('cookie', 11, 3), item('boots', 5, 2)],
      }),
    ],
    links: [stairs(0, 5, 6, 1, 7, 8), stairs(1, 7, 7, 2, 5, 6)],
    mom: { storey: 1, tx: 18, ty: 9 },
  },
  {
    // In below, up to the great Suler, and into the panelled Stüva with its tiled stove.
    id: 'switzerland-4', country: 'switzerland', house: 4, name: 'Engadinerhaus, 1616', gifts: 3,
    real: { place: 'Scuol GR', facts: '6 Zimmer · 136 m² · 1616', source: 'homegate.ch' },
    storeys: [
      storey('UG', {
        grid: [
          '     ########      ', // 0
          '     #......#      ', // 1
          '     #......W      ', // 2
          '     #......#      ', // 3
          '     #......W      ', // 4
          '  #####d#####      ', // 5
          '  #,,#......#      ', // 6
          '  #,,D......W      ', // 7
          '######......#      ', // 8
          '#_####......#      ', // 9
          '#_####......#      ', // 10
          '#_#####S##..#      ', // 11
          '#_D__##.##..#######', // 12
          '#_########d#______#', // 13
          '#__________D______W', // 14
          '#__________########', // 15
          '#____###D#D########', // 16
          '#____#___#_#______#', // 17
          '#____#___#_D______W', // 18
          '######___#_#______#', // 19
          '  ## #___#_#______#', // 20
          '  ## #####W####W###', // 21
        ],
        floors: { '.': 'wood', ',': 'tile', '_': 'stone' },
        labels: [
          { tx: 8, ty: 3, text: 'Zimmer' }, { tx: 8, ty: 8, text: 'Zimmer' }, { tx: 4, ty: 6, text: 'Bad' },
          { tx: 14, ty: 13, text: 'Keller' }, { tx: 7, ty: 18, text: 'Keller' }, { tx: 14, ty: 18, text: 'Keller' },
        ],
        furniture: [
          entry('fireplace', 10, 6), put('sofa', 7, 8), put('cabinet', 6, 6), put('lamp', 6, 9), put('bed', 9, 1),
          put('cabinet', 6, 1), put('cabinet', 6, 2), put('lamp', 11, 1), put('cabinet', 3, 6), put('bench', 3, 14),
          put('hay', 1, 18), put('hay', 4, 18), put('cabinet', 1, 16), put('cabinet', 6, 17), put('hay', 8, 19),
          put('hay', 10, 20), put('bookshelf', 13, 17), put('cabinet', 17, 17), put('hay', 16, 19), put('hay', 15, 14),
          put('cabinet', 13, 13), put('cabinet', 17, 14), put('toybox', 7, 12),
        ],
        dogs: [
          asleep('yorkie', 7, 3), patrol('bernese', 7, 14, [4, 15], [9, 15]), asleep('stbernard', 15, 18),
          patrol('yorkie', 9, 10, [6, 10], [10, 12]),
        ],
        pickups: [item('cookie', 11, 11), item('gloves', 12, 13), item('cookie', 7, 18), item('hat', 8, 1)],
      }),
      storey('EG', {
        grid: [
          '             ##WW#W#', // 0
          '             #,,,,,#', // 1
          '             #,,,,,#', // 2
          '         #####,,,,,#', // 3
          '  ########__##D#####', // 4
          '  #__#####__#______#', // 5
          '###__#S###D##______W', // 6
          'W____D......d______#', // 7
          '######......########', // 8
          '#,,,,#......#,,,,,,#', // 9
          '#,,,,D......#,,,,,,#', // 10
          'W,,,,#......d,,,,,,#', // 11
          '#,,,,#......#,,,,,,W', // 12
          '##W###......#,,,,,,#', // 13
          '  ## ######W##W##W##', // 14
          '  ##                ', // 15
        ],
        floors: { '.': 'stone', ',': 'wood', '_': 'tile' },
        labels: [
          { tx: 9, ty: 11, text: 'Suler' }, { tx: 16, ty: 11, text: 'Stüva' }, { tx: 15, ty: 6, text: 'Küche' },
          { tx: 16, ty: 2, text: 'Zimmer' }, { tx: 3, ty: 11, text: 'Zimmer' },
        ],
        furniture: [
          sized('stove', 13, 9, 2, 2, 1), put('bookshelf', 15, 9), put('sofa', 16, 12), put('tree', 17, 9), rug(14, 12, 2, 1),
          put('lamp', 18, 13), put('table', 8, 10), sized('bench', 10, 10, 1, 2), put('cabinet', 6, 8), put('special', 6, 13),
          put('plant', 11, 13), put('bookshelf', 10, 8), put('kitchen', 15, 5), put('cabinet', 18, 5), put('cabinet', 13, 5),
          put('cabinet', 18, 6), put('bed', 17, 1), put('lamp', 14, 1), put('bed', 1, 9), put('lamp', 1, 12),
          put('cabinet', 1, 7), put('laundry', 3, 5), put('cabinet', 11, 4),
        ],
        dogs: [
          patrol('stbernard', 9, 12, [7, 12], [11, 9]), patrol('yorkie', 15, 11, [15, 12], [13, 12]), asleep('bernese', 14, 7),
          asleep('yorkie', 15, 2),
        ],
        pickups: [item('cookie', 11, 12), item('coat', 16, 3), item('cookie', 4, 12), item('cookie', 17, 7)],
      }),
    ],
    links: [stairs(0, 7, 11, 1, 6, 6)],
    mom: { storey: 1, tx: 14, ty: 13 },
  },
  {
    // From the Salon through the farm kitchen to the hall. Two stairs lead to the barn above.
    id: 'switzerland-5', country: 'switzerland', house: 5, name: 'Bauernhaus', gifts: 3,
    real: { place: 'Grandval BE', facts: '8 Zimmer · 214 m² · 1900', source: 'homegate.ch' },
    storeys: [
      storey('EG', {
        grid: [
          '       ######       ', // 0
          '       #____#       ', // 1
          '       #____#       ', // 2
          '       #____#       ', // 3
          '       #____#       ', // 4
          '       ##D###       ', // 5
          '  ######____W       ', // 6
          '  #____#____#       ', // 7
          '  #____#____##W#### ', // 8
          '  #____#____#_____# ', // 9
          '  #____#____#_____# ', // 10
          '  #____#____#_____# ', // 11
          '  #____#____#_____# ', // 12
          '  #____#____###D### ', // 13
          '  #____###D##,,,,,# ', // 14
          '######_#____#,,,,,# ', // 15
          '#,,,,#______#,,,,,# ', // 16
          'W,,,,#####D##,,,,,# ', // 17
          '####D##_____#d#.### ', // 18
          '#__D__________#.### ', // 19
          '#__#_###S___###...##', // 20
          '####D##_____##....##', // 21
          '#.....#_____#.....S#', // 22
          '#.....#__#__#......#', // 23
          'W.....#__#__#......#', // 24
          '#.....#__#__#......#', // 25
          '#.....#__#__###W##W#', // 26
          '###W####W####       ', // 27
        ],
        floors: { '.': 'wood', ',': 'tile', '_': 'stone' },
        labels: [
          { tx: 9, ty: 2, text: 'Öltank' }, { tx: 9, ty: 9, text: 'Lager' }, { tx: 15, ty: 10, text: 'Lager' },
          { tx: 4, ty: 12, text: 'Abstellraum' }, { tx: 14, ty: 16, text: 'Küche' }, { tx: 4, ty: 23, text: 'Zimmer' },
          { tx: 8, ty: 21, text: 'Flur' }, { tx: 15, ty: 24, text: 'Salon' },
        ],
        furniture: [
          entry('fireplace', 16, 20), put('sofa', 14, 24), put('armchair', 13, 22), rug(15, 22, 3, 2), put('lamp', 18, 24),
          put('plant', 18, 25), put('cabinet', 14, 21), put('cabinet', 13, 14), put('cabinet', 14, 14), put('cabinet', 17, 14),
          put('table', 16, 15), put('cabinet', 13, 15), put('tree', 2, 24), put('plant', 11, 18), sized('bench', 11, 24, 1, 2),
          put('cabinet', 7, 25), put('armchair', 8, 23), put('lamp', 1, 22), put('cabinet', 1, 16), put('cabinet', 4, 16),
          put('cabinet', 1, 20), put('cow', 4, 8), put('hay', 3, 7), put('hay', 3, 8), put('hay', 3, 13), put('bench', 5, 11),
          put('hay', 8, 8), put('hay', 8, 9), put('cabinet', 11, 7), put('cabinet', 11, 2), put('cabinet', 8, 1),
          put('bookshelf', 13, 9), put('cabinet', 17, 9), put('cabinet', 17, 11),
        ],
        dogs: [
          patrol('bernese', 14, 17, [15, 16], [14, 16]), patrol('stbernard', 11, 22, [8, 22], [11, 19]),
          asleep('yorkie', 14, 23), patrol('bernese', 4, 23, [5, 25], [4, 24]), asleep('bernese', 9, 11),
          patrol('yorkie', 8, 15, [11, 15], [10, 18]),
        ],
        pickups: [item('cookie', 16, 17), item('cookie', 13, 19), item('beard', 10, 8), item('cookie', 9, 3), item('coat', 3, 22), item('trousers', 5, 9)],
      }),
      storey('OG', {
        grid: [
          '###############        ', // 0
          '#,,,,,,,#~~~~~#        ', // 1
          'W,,,,,,,#~~~~~#        ', // 2
          '#,,,,,,,#~~~~~#        ', // 3
          '#######D#~~~~~#######  ', // 4
          '#,,,,,#.#~~~~~#~~~~~#  ', // 5
          'W,,,,,#.#~~~~~#~~~~~#  ', // 6
          '#,,,,,D.#~~~~~#~~~~~#  ', // 7
          '#######.#~~~~~#~~~~~#  ', // 8
          '#____#..#~~~~~D~~~~~#  ', // 9
          'W____D..#~~~~~#~~~~~#  ', // 10
          '######..#~~~~~#~~~~~#  ', // 11
          '#,,,,#..#~~~~~#~~~~~#  ', // 12
          'W,,,,#..D~~~~~#~~~~~#  ', // 13
          '#,,,,D.##~~~~##########', // 14
          '######.###S~~##,,,,,,,#', // 15
          '######D##~~~~S#,,,,,,,#', // 16
          '#,,,,,,##~~~~~~,,,,,,##', // 17
          '#,,,,,,##~~~~~#,,,,,,S#', // 18
          'W,,,,,,#####D##,,,,,,,#', // 19
          '#,,,,,,##.....#,,,,,,,#', // 20
          '#,,,,,,##.....####W#W##', // 21
          '###W###########        ', // 22
        ],
        floors: { '.': 'wood', ',': 'carpet', '_': 'tile', '~': 'straw' },
        labels: [
          { tx: 5, ty: 2, text: 'Zimmer' }, { tx: 3, ty: 5, text: 'Zimmer' }, { tx: 2, ty: 13, text: 'Zimmer' },
          { tx: 4, ty: 19, text: 'Zimmer' }, { tx: 18, ty: 19, text: 'Zimmer' }, { tx: 11, ty: 6, text: 'Stockage' },
          { tx: 17, ty: 6, text: 'Cave' }, { tx: 11, ty: 20, text: 'Réduit' },
        ],
        furniture: [
          put('bed', 1, 1), put('lamp', 3, 1), put('bookshelf', 5, 1), put('bed', 1, 5), put('cabinet', 1, 9), put('bed', 1, 12),
          put('lamp', 4, 12), put('bed', 1, 18), put('cabinet', 5, 17), put('bookshelf', 1, 17), put('bed', 16, 15),
          put('lamp', 15, 15), put('armchair', 20, 20), put('bookshelf', 18, 15), put('hay', 9, 1), put('hay', 10, 1),
          put('hay', 9, 2), put('hay', 13, 6), put('hay', 13, 7), put('hay', 9, 9), put('hay', 12, 12), put('cow', 11, 2),
          put('special', 10, 11, 3), put('bench', 12, 4), put('hay', 19, 5), put('hay', 19, 6), put('hay', 15, 11),
          put('cabinet', 15, 5), put('bookshelf', 9, 20), put('cabinet', 13, 20),
        ],
        dogs: [
          patrol('stbernard', 11, 8, [11, 5], [10, 13]), patrol('yorkie', 17, 18, [13, 17], [19, 19]), asleep('yorkie', 16, 8),
          asleep('bernese', 5, 19), asleep('yorkie', 5, 3),
        ],
        pickups: [item('cookie', 12, 9), item('gloves', 18, 9), item('hat', 3, 13), item('cookie', 7, 6), item('boots', 12, 20)],
      }),
      storey('DG', {
        grid: [
          '########      ########', // 0
          '#.......#     #......#', // 1
          '#.......#     #......#', // 2
          '#.......#     #......#', // 3
          '#.......#     #.....##', // 4
          '#.......#     #......#', // 5
          '#.......#     #......#', // 6
          '#.......#     #......#', // 7
          '#.......#     #......#', // 8
          'W.......#     #.....#W', // 9
          'W.......#     #......#', // 10
          '#.......#     #......#', // 11
          '#.......#   ###......#', // 12
          '#.......#   #S.......W', // 13
          '#.......#   #.#......#', // 14
          '#.......#   ###......#', // 15
          '#.......#######......#', // 16
          '#....................#', // 17
          '#....................#', // 18
          '#....................#', // 19
          '#....................#', // 20
          '######################', // 21
        ],
        floors: { '.': 'plank' },
        labels: [
          { tx: 10, ty: 19, text: 'Estrich' },
        ],
        furniture: [
          put('hay', 1, 1), put('hay', 2, 1), put('hay', 1, 2), put('cabinet', 5, 1), put('bookshelf', 6, 1),
          put('cabinet', 1, 8), put('bench', 4, 9), put('toybox', 6, 13), put('table', 3, 17), put('hay', 1, 19),
          put('hay', 1, 20), put('cabinet', 14, 17), put('bookshelf', 17, 17), put('hay', 19, 1), put('hay', 18, 1),
          put('hay', 19, 14), put('bed', 4, 4), put('special', 8, 18, 3), put('toybox', 13, 14),
        ],
        dogs: [patrol('bernese', 10, 18, [15, 19], [5, 20]), asleep('yorkie', 17, 5)],
        pickups: [item('cookie', 18, 10), item('coat', 7, 3)],
      }),
    ],
    links: [stairs(0, 8, 20, 1, 10, 15), stairs(0, 18, 22, 1, 21, 18), stairs(1, 13, 16, 2, 13, 13)],
    mom: { storey: 0, tx: 5, ty: 25 },
  },
];
