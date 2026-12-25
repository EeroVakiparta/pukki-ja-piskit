// Five real Finnish houses, storey for storey from their listing plans:
// docs/layouts/real/finland.md (F2, F1, F3, F4, F5). Outside doors are walls; a
// flight of stairs is one S tile, the rest of the flight is solid or a low box.
import type { LevelDef } from '../types';
import { asleep, entry, item, patrol, put, rug, sized, stairs, storey } from './helpers';

export const FINLAND: LevelDef[] = [
  {
    // F2: one long kitchen and living room; hall, sauna wing and upstairs are for the curious.
    id: 'finland-1', country: 'finland', house: 1, name: 'Rintamamiestalo, 1995 siipi', gifts: 2,
    real: { place: 'Haapajärvi', facts: '4h+k+s · 102 m² · 1955', source: 'etuovi.com' },
    storeys: [
      storey('1', {
        grid: [
          '    ###W######W###', // 0
          '    #............#', // 1
          '    #............#', // 2
          '    #......#.....#', // 3
          '    #......#.....#', // 4
          '    #..#.#########', // 5
          '########...##,,,,#', // 6
          '#___####...#,,,,,#', // 7
          'W___####...#,,,,,#', // 8
          '###D##S....D,,,,,#', // 9
          '#___##.#...###W###', // 10
          'W___###....#      ', // 11
          '###D#_D....W      ', // 12
          '#_____##D#.#      ', // 13
          'W_____#__#D#      ', // 14
          '#_____#__#_W      ', // 15
          '########W###      ', // 16
        ],
        floors: { '.': 'plank', ',': 'wood', '_': 'tile' },
        labels: [
          { tx: 7, ty: 3, text: 'K / RT' }, { tx: 13, ty: 2, text: 'OH' }, { tx: 8, ty: 10, text: 'ET' },
          { tx: 13, ty: 8, text: 'MH' }, { tx: 3, ty: 7, text: 'S' }, { tx: 2, ty: 10, text: 'SH' },
          { tx: 3, ty: 14, text: 'PUKUH.' },
        ],
        furniture: [
          entry('range', 7, 1), put('cabinet', 5, 1), put('cabinet', 5, 2), put('cabinet', 5, 3), put('table', 9, 3),
          put('armchair', 13, 3), put('coffeetable', 13, 2), put('tree', 15, 2), put('bed', 15, 6), put('cabinet', 13, 6),
          sized('bench', 10, 7, 1, 2), put('plant', 10, 11), put('special', 1, 7), put('bench', 1, 8), put('cabinet', 1, 10),
          put('cabinet', 1, 13), put('laundry', 1, 14), put('cabinet', 7, 14), put('cabinet', 5, 15), put('toybox', 6, 10),
        ],
        dogs: [patrol('yorkie', 14, 4, [12, 2], [16, 4]), patrol('lapphund', 9, 9, [8, 7], [9, 12]), asleep('spitz', 14, 8)],
        pickups: [item('cookie', 6, 4), item('cookie', 9, 1), item('hat', 5, 14)],
      }),
      storey('Yläk', {
        grid: [
          '####W####W####', // 0
          '#............#', // 1
          '#####D########', // 2
          '#,,,,,##,,,,,#', // 3
          'W,,,,,##,,,,,#', // 4
          '#,,,,,##,,,,,W', // 5
          '#####D##,,,,,#', // 6
          'W#S...D,,,,,,#', // 7
          '##....#D######', // 8
          '###...#......#', // 9
          '#########W####', // 10
        ],
        floors: { '.': 'plank', ',': 'wood' },
        labels: [
          { tx: 3, ty: 3, text: 'MH' }, { tx: 10, ty: 4, text: 'MH' },
        ],
        furniture: [
          put('bed', 1, 3), put('lamp', 4, 3), put('toybox', 1, 1), put('cabinet', 12, 1), put('bed', 11, 3),
          put('bookshelf', 8, 3), put('armchair', 8, 5), put('lamp', 12, 7), put('plant', 5, 9), put('toybox', 12, 9),
          put('toybox', 2, 8),
        ],
        dogs: [patrol('yorkie', 9, 7, [11, 7], [9, 5])],
        pickups: [item('gloves', 5, 1), item('cookie', 10, 6)],
      }),
    ],
    links: [stairs(0, 6, 9, 1, 2, 7)],
  },
  {
    // F1: from the kitchen range through the hall to the room with the tile stove.
    id: 'finland-2', country: 'finland', house: 2, name: 'Rintamamiestalo', gifts: 2,
    real: { place: 'Luumäki', facts: '4h+k+s · 95 m² · 1959', source: 'etuovi.com' },
    storeys: [
      storey('1', {
        grid: [
          '###W#####W###  ', // 0
          '#,,,,,#.....#  ', // 1
          '#,,,,,#.....#  ', // 2
          '#,,,,,#.....W  ', // 3
          '#,,,,,#.....#  ', // 4
          '###D#####...#  ', // 5
          '#....##_#d###  ', // 6
          '#.....#_#.###  ', // 7
          'W.....#D#.###  ', // 8
          '#.....d...S##  ', // 9
          '#.....#....##  ', // 10
          '###W###W#D#####', // 11
          '        #_____#', // 12
          '        #_____#', // 13
          '        #######', // 14
        ],
        floors: { '.': 'plank', ',': 'wood', '_': 'tile' },
        labels: [
          { tx: 3, ty: 3, text: 'H' }, { tx: 3, ty: 9, text: 'H' }, { tx: 8, ty: 3, text: 'K' }, { tx: 8, ty: 9, text: 'ET' },
          { tx: 11, ty: 12, text: 'KUISTI' },
        ],
        furniture: [
          entry('range', 7, 1), put('kitchen', 9, 1), put('table', 10, 3), put('cabinet', 7, 4), put('bed', 1, 1),
          put('lamp', 3, 1), put('bookshelf', 4, 1), put('stove', 5, 4), put('stove', 4, 6), put('armchair', 5, 7),
          rug(3, 8, 2, 2), put('tree', 1, 8), put('cabinet', 1, 6), put('cabinet', 7, 6), put('plant', 7, 10),
          put('bench', 12, 12), put('plant', 13, 13), put('toybox', 10, 10),
        ],
        dogs: [
          patrol('spitz', 4, 10, [3, 9], [8, 9]), patrol('yorkie', 9, 5, [9, 8], [9, 4]), asleep('lapphund', 11, 12),
          asleep('yorkie', 3, 3),
        ],
        pickups: [item('cookie', 11, 5), item('cookie', 3, 6), item('boots', 2, 4)],
      }),
      storey('2', {
        grid: [
          '#############', // 0
          '#,,,,#,,,,,,#', // 1
          'W,,,,#,,,,,,W', // 2
          '#,,,,##,,,,,#', // 3
          '#,,,,###D####', // 4
          '#,,,,,D...S##', // 5
          '#######....##', // 6
          '#############', // 7
        ],
        floors: { '.': 'plank', ',': 'wood' },
        labels: [
          { tx: 3, ty: 1, text: 'H' }, { tx: 9, ty: 1, text: 'H' },
        ],
        furniture: [
          put('bed', 1, 1), put('stove', 4, 3), put('lamp', 4, 1), put('bed', 10, 1), put('stove', 7, 3), put('bookshelf', 7, 1),
          put('cabinet', 1, 5), put('toybox', 10, 6),
        ],
        dogs: [asleep('yorkie', 3, 3), asleep('spitz', 8, 2)],
        pickups: [item('coat', 3, 2), item('cookie', 9, 2)],
      }),
    ],
    links: [stairs(0, 10, 9, 1, 10, 5)],
    mom: { storey: 0, tx: 4, ty: 7 },
  },
  {
    // F3: the long table cuts the tupa in two. Walk round it, or over it.
    id: 'finland-3', country: 'finland', house: 3, name: 'Hirsitalo, 1890-luku', gifts: 3,
    real: { place: 'Hartola', facts: 'tupa+k+3h+s · 137 m² · 1890', source: 'etuovi.com' },
    storeys: [
      storey('1', {
        grid: [
          '             #########', // 0
          '             #,,,#,,,#', // 1
          '             W,,,D,,,#', // 2
          '             #,,,#,,,#', // 3
          '             #,,,#####', // 4
          '             #__##___#', // 5
          '             #__##___W', // 6
          '             #___###D#', // 7
          '             #___#___#', // 8
          '             W___D_#D#', // 9
          '             #___#_#_#', // 10
          '###WW#####W###d#######', // 11
          '#.......#____...D,,,,#', // 12
          '#.......#____####,,,,W', // 13
          '#........____#__#,,,##', // 14
          'W.......#____#__#,,,,#', // 15
          'W.......######D#######', // 16
          '#...............D,,,,W', // 17
          '#.......#....####,,,,#', // 18
          '#.......#....#,,,,,,,#', // 19
          '###WW############WW###', // 20
        ],
        floors: { '.': 'plank', ',': 'wood', '_': 'tile' },
        labels: [
          { tx: 3, ty: 13, text: 'Tupa' }, { tx: 12, ty: 13, text: 'K' }, { tx: 11, ty: 17, text: 'ET' },
          { tx: 19, ty: 12, text: 'MH' }, { tx: 18, ty: 17, text: 'MH' }, { tx: 14, ty: 9, text: 'KHH' },
          { tx: 15, ty: 3, text: 'MH' }, { tx: 20, ty: 5, text: 'S' }, { tx: 20, ty: 8, text: 'KPH' },
        ],
        furniture: [
          entry('range', 6, 12), put('cabinet', 1, 12), put('table', 2, 15), put('table', 4, 15), put('table', 6, 15),
          put('bench', 3, 14), put('tree', 4, 17), put('lamp', 1, 19), rug(2, 17, 2, 2, 1), put('plant', 7, 19),
          put('kitchen', 9, 12), put('cabinet', 12, 15), put('table', 10, 14), put('cabinet', 15, 14), put('bed', 17, 13),
          put('lamp', 20, 15), put('bed', 19, 17), put('lamp', 17, 18), sized('bench', 9, 18, 1, 2), put('cabinet', 12, 18),
          put('bed', 14, 1), put('lamp', 16, 1), put('cabinet', 20, 1), put('bookshelf', 18, 1), put('laundry', 14, 8),
          put('special', 18, 5), put('bench', 18, 6), put('cabinet', 18, 10),
        ],
        dogs: [
          patrol('lapphund', 3, 18, [6, 18], [2, 17]), patrol('yorkie', 2, 13, [5, 13], [7, 14]), asleep('lapphund', 14, 6),
          asleep('yorkie', 17, 17),
        ],
        pickups: [item('cookie', 1, 14), item('cookie', 9, 14), item('beard', 19, 3), item('boots', 18, 18), item('hat', 10, 13)],
      }),
    ],
    links: [],
    mom: { storey: 0, tx: 7, ty: 18 },
  },
  {
    // F4: in by the cellar fireplace, then the classic ring of rooms round the chimney.
    id: 'finland-4', country: 'finland', house: 4, name: 'Rintamamiestalo, kellari', gifts: 3,
    real: { place: 'Äänekoski', facts: '4h+k+s · 140/160 m² · 1950', source: 'etuovi.com' },
    storeys: [
      storey('K', {
        grid: [
          '######W##W#####', // 0
          '#..#,,,#__#...#', // 1
          '#..###D#__#...W', // 2
          'W..#,,,D__D...#', // 3
          '#..#,,,##_#####', // 4
          '##D######d#,,,#', // 5
          '#......#..D,,,W', // 6
          '#......#..#####', // 7
          '#......D.....#W', // 8
          '#......#..S####', // 9
          '#......#...####', // 10
          '###W###########', // 11
        ],
        floors: { '.': 'stone', ',': 'tile', '_': 'plank' },
        labels: [
          { tx: 6, ty: 1, text: 'Sauna' }, { tx: 5, ty: 3, text: 'KPH' }, { tx: 9, ty: 3, text: 'PKH.' },
          { tx: 12, ty: 2, text: 'Halot' }, { tx: 11, ty: 5, text: 'KHH' }, { tx: 3, ty: 8, text: 'VAR.' },
          { tx: 1, ty: 3, text: 'Kell.' },
        ],
        furniture: [
          entry('fireplace', 8, 1), put('special', 4, 1), put('cabinet', 4, 3), put('hay', 12, 1), put('hay', 13, 1),
          put('toybox', 13, 2), put('laundry', 12, 5), put('bookshelf', 4, 6), put('table', 4, 9), put('cabinet', 1, 6),
          put('cabinet', 1, 1), put('cabinet', 1, 9), put('cabinet', 12, 8), put('toybox', 10, 10),
        ],
        dogs: [patrol('yorkie', 8, 8, [9, 7], [8, 9])],
        pickups: [item('cookie', 9, 4), item('hat', 12, 3), item('cookie', 5, 8)],
      }),
      storey('1', {
        grid: [
          '###W####W#####', // 0
          '#,,,,#,,,,,,,#', // 1
          '#,,,,d,,,,,,,#', // 2
          '#,,,,#,,,,,,,#', // 3
          '#,,,,#,,,,,,,#', // 4
          '##d####d######', // 5
          '#_____#..D___W', // 6
          '#_____#..#####', // 7
          '#_____d..S####', // 8
          '#_____#..S####', // 9
          '#_____#...####', // 10
          '###W######W###', // 11
        ],
        floors: { '.': 'plank', ',': 'wood', '_': 'tile' },
        labels: [
          { tx: 3, ty: 2, text: 'MH' }, { tx: 8, ty: 3, text: 'OH' }, { tx: 4, ty: 9, text: 'K' }, { tx: 7, ty: 9, text: 'ET' },
        ],
        furniture: [
          put('stove', 6, 4), put('cabinet', 12, 4), put('sofa', 8, 3), put('armchair', 8, 2), put('tree', 11, 1),
          put('bed', 1, 1), put('lamp', 4, 4), put('kitchen', 3, 6), put('cabinet', 1, 6), put('table', 2, 8),
          put('toybox', 9, 10),
        ],
        dogs: [asleep('spitz', 3, 3)],
        pickups: [item('cookie', 4, 2), item('coat', 5, 8), item('cookie', 1, 10)],
      }),
      storey('2', {
        grid: [
          '##W#W####W#W##', // 0
          '#............#', // 1
          '#....#D#######', // 2
          '######,,,,,,,#', // 3
          '#,,,,###,,,,,#', // 4
          'W,,,,#_#,,,,,W', // 5
          '#,,,,#_#,,,,,#', // 6
          '#,,,,#D#D#####', // 7
          '#,,,,D...S####', // 8
          '######....####', // 9
          '#....D...#####', // 10
          '##W#W#########', // 11
        ],
        floors: { '.': 'plank', ',': 'wood', '_': 'tile' },
        labels: [
          { tx: 3, ty: 5, text: 'MH' }, { tx: 9, ty: 4, text: 'MH' },
        ],
        furniture: [
          put('bed', 1, 4), put('lamp', 4, 4), put('bed', 11, 3), put('bookshelf', 9, 3), put('lamp', 12, 6),
          put('toybox', 3, 1), put('cabinet', 12, 1), put('plant', 8, 10), put('toybox', 1, 10), put('toybox', 9, 9),
        ],
        pickups: [item('boots', 6, 1), item('cookie', 8, 4)],
      }),
    ],
    links: [stairs(0, 10, 9, 1, 9, 8), stairs(1, 9, 9, 2, 9, 8)],
    mom: { storey: 1, tx: 9, ty: 2 },
  },
  {
    // F5: hop over the dining table between the rooms, or take the long ring through kitchen and hall.
    id: 'finland-5', country: 'finland', house: 5, name: 'Rintamamiestalo, kellarisauna', gifts: 3,
    real: { place: 'Tampere', facts: '4h+k+s · 99/225 m² · 1956', source: 'etuovi.com' },
    storeys: [
      storey('K', {
        grid: [
          '###W##########', // 0
          '#......#__#,,#', // 1
          'W......#__#,,#', // 2
          '#......#__D,,#', // 3
          '##D#.#######D#', // 4
          '#..#.#,##..#.#', // 5
          '#..#.#,,#..#.#', // 6
          '####D#D##D##.#', // 7
          '###S.........#', // 8
          '###..........#', // 9
          '##########W###', // 10
        ],
        floors: { '.': 'stone', ',': 'tile', '_': 'plank' },
        labels: [
          { tx: 3, ty: 2, text: 'Verstas' }, { tx: 9, ty: 2, text: 'Sauna' }, { tx: 12, ty: 2, text: 'KPH' },
          { tx: 6, ty: 5, text: 'Pannuh.' },
        ],
        furniture: [
          put('cabinet', 1, 1), put('bookshelf', 2, 1), put('table', 5, 2), put('special', 8, 1), sized('bench', 8, 2, 1, 2),
          put('cabinet', 11, 1), put('cabinet', 7, 6), put('bookshelf', 9, 5), put('cabinet', 1, 5), put('hay', 7, 9),
          put('toybox', 3, 9),
        ],
        dogs: [patrol('yorkie', 8, 8, [11, 9], [6, 8]), asleep('lapphund', 2, 3)],
        pickups: [item('gloves', 2, 5), item('cookie', 10, 6), item('trousers', 12, 1)],
      }),
      storey('1', {
        grid: [
          '##W######W####', // 0
          '#,,,,,,,,,,,,#', // 1
          'W,,,,,,,,,,,,#', // 2
          '#,,,,,,#,,,,,#', // 3
          '#,,,,,,#,,,,,#', // 4
          '#,,,,,,##,,,,#', // 5
          '#,,,,,#_###.##', // 6
          '#####.#D#____#', // 7
          '###S....#____#', // 8
          '###.S....____#', // 9
          '####....#____#', // 10
          '#####D#W##WW##', // 11
          '#_____#       ', // 12
          'W_____W       ', // 13
          '##WW###       ', // 14
        ],
        floors: { '.': 'plank', ',': 'wood', '_': 'tile' },
        labels: [
          { tx: 4, ty: 3, text: 'OH' }, { tx: 10, ty: 4, text: 'MH' }, { tx: 10, ty: 8, text: 'K' },
          { tx: 6, ty: 9, text: 'ET' }, { tx: 3, ty: 12, text: 'Kuisti' },
        ],
        furniture: [
          entry('fireplace', 9, 1), put('bed', 11, 1), put('cabinet', 8, 4), put('table', 7, 1), put('bookshelf', 4, 1),
          put('tree', 1, 1), rug(3, 3, 3, 1, 1), put('sofa', 3, 4), put('stove', 6, 5), put('plant', 1, 5), put('cabinet', 9, 7),
          put('cabinet', 12, 7), put('cabinet', 9, 8), put('table', 11, 9), put('plant', 7, 10), sized('bench', 1, 12, 1, 2),
          put('plant', 5, 13), put('toybox', 3, 9), put('toybox', 4, 10),
        ],
        dogs: [
          asleep('yorkie', 2, 4), asleep('spitz', 7, 8), patrol('yorkie', 10, 9, [12, 8], [10, 7]), asleep('lapphund', 3, 13),
          asleep('yorkie', 6, 3),
        ],
        pickups: [item('cookie', 12, 5), item('cookie', 5, 10), item('hat', 4, 12)],
      }),
      storey('Yläk', {
        grid: [
          '##########W###', // 0
          '#,,,#........#', // 1
          '##,,#D########', // 2
          '#,,,,,#_D,,,,#', // 3
          '#,,,,,###,,,,#', // 4
          'W,,,,,###,,,,#', // 5
          '#,,,,,#_#,,,,W', // 6
          '####D##D#,,,,#', // 7
          'W##S....D,,,,#', // 8
          '###.....#,,,,#', // 9
          '####....#,,,,#', // 10
          '##############', // 11
        ],
        floors: { '.': 'plank', ',': 'wood', '_': 'tile' },
        labels: [
          { tx: 3, ty: 4, text: 'MH' }, { tx: 10, ty: 6, text: 'MH' }, { tx: 6, ty: 9, text: 'Aula' },
        ],
        furniture: [
          put('bed', 1, 3), put('cabinet', 5, 5), put('lamp', 1, 1), put('bed', 11, 3), put('lamp', 12, 6), put('table', 11, 7),
          put('cabinet', 9, 10), put('cabinet', 12, 1), put('plant', 7, 10), put('toybox', 3, 9),
        ],
        dogs: [patrol('yorkie', 6, 9, [7, 8], [5, 10]), asleep('spitz', 11, 9)],
        pickups: [item('coat', 5, 9), item('cookie', 9, 4)],
      }),
    ],
    links: [stairs(0, 3, 8, 1, 3, 8), stairs(1, 4, 9, 2, 3, 8)],
    mom: { storey: 1, tx: 4, ty: 2 },
  },
];
