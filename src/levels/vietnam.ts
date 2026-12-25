// Five real Vietnamese houses, storey for storey from their published plans:
// docs/layouts/real/vietnam.md (V1 to V5). Street and yard doors are walls; a flight
// of stairs is one S tile. V4 and V5 have the real lift; it stops below the roof.
import type { LevelDef } from '../types';
import { asleep, awake, elevatorAt, entry, item, patrol, put, sized, stairs, storey } from './helpers';

export const VIETNAM: LevelDef[] = [
  {
    // Down the back stairs from the roof garden to the mezzanine living room.
    id: 'vietnam-1', country: 'vietnam', house: 1, name: 'Nhà hẻm', gifts: 3,
    real: { place: 'Phú Nhuận, TP.HCM', facts: '4 tầng + lửng · 140 m² · 2015', source: 'archdaily.com' },
    storeys: [
      storey('Trệt', {
        grid: [
          ' ####### ', // 0
          ' #,,#..# ', // 1
          ' #,,D..# ', // 2
          ' ####.## ', // 3
          ' #....## ', // 4
          ' #....## ', // 5
          ' W....## ', // 6
          ' #....## ', // 7
          ' #....## ', // 8
          ' #....S# ', // 9
          ' #.....# ', // 10
          ' #####W# ', // 11
        ],
        floors: { '.': 'tile', ',': 'stone' },
        labels: [
          { tx: 3, ty: 5, text: 'Bếp + ăn' },
        ],
        furniture: [
          put('kitchen', 2, 4), put('table', 3, 7), put('altar', 2, 10), put('cabinet', 2, 1),
        ],
        dogs: [patrol('ridgeback', 2, 6, [5, 5], [2, 9]), asleep('yorkie', 4, 6)],
        pickups: [item('hat', 6, 2), item('cookie', 2, 5)],
      }),
      storey('Lửng', {
        grid: [
          ' ####### ', // 0
          ' ###S..# ', // 1
          ' ###...# ', // 2
          ' ####.S# ', // 3
          ' #.....# ', // 4
          ' #....## ', // 5
          ' W....## ', // 6
          ' #....## ', // 7
          ' ####### ', // 8
        ],
        floors: { '.': 'wood' },
        labels: [
          { tx: 4, ty: 6, text: 'P. khách' },
        ],
        furniture: [
          put('tree', 2, 5), put('sofa', 2, 4), put('lamp', 5, 7), put('toybox', 6, 4), put('toybox', 4, 2),
        ],
        dogs: [asleep('chihuahua', 6, 1), awake('ridgeback', 5, 6)],
      }),
      storey('L1', {
        grid: [
          ' ####### ', // 0
          ' ###S..# ', // 1
          ' ###S..# ', // 2
          ' ###...# ', // 3
          ' #####D# ', // 4
          ' #,,,D.# ', // 5
          ' #####.# ', // 6
          ' #.....# ', // 7
          ' W.....# ', // 8
          ' #.....# ', // 9
          ' #.....# ', // 10
          ' ##WW#W# ', // 11
        ],
        floors: { '.': 'wood', ',': 'tile' },
        labels: [
          { tx: 4, ty: 8, text: 'P. ngủ' },
        ],
        furniture: [
          put('bed', 2, 8), put('bed', 5, 8), put('cabinet', 2, 7), put('lamp', 4, 10), put('cabinet', 2, 5),
          put('toybox', 4, 3),
        ],
        dogs: [patrol('yorkie', 4, 7, [5, 7], [6, 7]), asleep('ridgeback', 4, 8)],
        pickups: [item('coat', 6, 3), item('cookie', 4, 9)],
      }),
      storey('L2', {
        grid: [
          ' ####### ', // 0
          ' ###S..# ', // 1
          ' ###S..# ', // 2
          ' ###...# ', // 3
          ' #####D# ', // 4
          ' #,,,D.# ', // 5
          ' #,,,#.# ', // 6
          ' #####.# ', // 7
          ' #.....# ', // 8
          ' #.....# ', // 9
          ' #.....# ', // 10
          ' ##WW#W# ', // 11
        ],
        floors: { '.': 'wood', ',': 'tile' },
        labels: [
          { tx: 5, ty: 9, text: 'P. ngủ' },
        ],
        furniture: [
          put('bed', 2, 8), put('lamp', 4, 8), put('cabinet', 6, 10), put('cabinet', 2, 5), put('laundry', 2, 6),
          put('toybox', 4, 3),
        ],
        dogs: [asleep('chihuahua', 5, 2), patrol('yorkie', 4, 9, [6, 8], [5, 10])],
        pickups: [item('beard', 6, 9), item('cookie', 6, 6)],
      }),
      storey('ST', {
        grid: [
          ' ####### ', // 0
          ' ####..# ', // 1
          ' ####..# ', // 2
          ' ###S..# ', // 3
          ' #.....# ', // 4
          ' #####D# ', // 5
          ' #~~~~~# ', // 6
          ' #~~~~~# ', // 7
          ' #~~~~~# ', // 8
          ' #~~~~~# ', // 9
          ' #~~~~~# ', // 10
          ' ##~~~~# ', // 11
          '  ###### ', // 12
        ],
        floors: { '.': 'tile', '~': 'terrace' },
        labels: [
          { tx: 4, ty: 8, text: 'Sân thượng' },
        ],
        furniture: [
          entry('ladder', 2, 6), put('watertank', 5, 9), put('laundry', 2, 10), put('plant', 6, 7), put('plant', 2, 4),
          put('plant', 2, 8),
        ],
        dogs: [patrol('yorkie', 4, 10, [3, 9], [5, 8])],
        pickups: [item('cookie', 6, 4)],
      }),
    ],
    links: [stairs(0, 6, 9, 1, 6, 3), stairs(1, 4, 1, 2, 4, 2), stairs(2, 4, 1, 3, 4, 2), stairs(3, 4, 1, 4, 4, 3)],
  },
  {
    // Four storeys down to the open ground floor: kitchen, dining and living in one.
    id: 'vietnam-2', country: 'vietnam', house: 2, name: 'Nhà liền kề', gifts: 3,
    real: { place: 'Long Biên, Hà Nội', facts: '3.5 tầng · 210 m² · 3 PN', source: 'vinhomesland.vn' },
    storeys: [
      storey('1', {
        grid: [
          '##WW######', // 0
          '#.....#,,#', // 1
          '#.....#,,#', // 2
          '#.....#D##', // 3
          '#.......##', // 4
          '#.......##', // 5
          '#.......##', // 6
          '####....##', // 7
          '#.......S#', // 8
          '#........#', // 9
          '#........#', // 10
          '#........#', // 11
          '#........#', // 12
          '#........#', // 13
          '######WW##', // 14
        ],
        floors: { '.': 'tile', ',': 'stone' },
        labels: [
          { tx: 4, ty: 5, text: 'Phòng bếp' }, { tx: 3, ty: 11, text: 'Phòng khách' }, { tx: 7, ty: 10, text: 'Phòng ăn' },
        ],
        furniture: [
          put('kitchen', 1, 1), put('cabinet', 1, 2), put('cabinet', 1, 3), put('table', 3, 3), put('cabinet', 1, 6),
          put('altar', 1, 8), put('cabinet', 8, 1), put('sofa', 2, 10), put('coffeetable', 2, 12), put('special', 1, 13),
          put('tree', 5, 11), put('table', 7, 11), put('scooter', 7, 13), put('lamp', 8, 10), put('bench', 4, 8),
        ],
        dogs: [
          patrol('ridgeback', 6, 9, [4, 9], [8, 9]), asleep('chihuahua', 4, 13), asleep('ridgeback', 5, 5),
          patrol('yorkie', 2, 11, [1, 9], [4, 12]),
        ],
        pickups: [item('cookie', 2, 5), item('gloves', 7, 2), item('cookie', 7, 6)],
      }),
      storey('2', {
        grid: [
          '##WWW##W##', // 0
          '#....#####', // 1
          '#....#####', // 2
          '#....#####', // 3
          '#....#S#S#', // 4
          '#....#...#', // 5
          '#....D...#', // 6
          '#######D##', // 7
          '#....#...#', // 8
          '#........#', // 9
          '#....#D###', // 10
          '#....#,,,#', // 11
          '#....#,,,#', // 12
          '#....#,,,#', // 13
          '###D###W##', // 14
          '#~~~~~#   ', // 15
          '#######   ', // 16
        ],
        floors: { '.': 'wood', ',': 'tile', '~': 'terrace' },
        labels: [
          { tx: 3, ty: 4, text: 'P. đa năng' }, { tx: 4, ty: 9, text: 'P. ngủ' },
        ],
        furniture: [
          put('table', 3, 2), put('armchair', 1, 3), put('special', 1, 6), put('bookshelf', 1, 1), put('lamp', 4, 1),
          put('bed', 1, 11), put('cabinet', 8, 9), put('cabinet', 1, 8), put('cabinet', 8, 11), put('cabinet', 8, 13),
          put('plant', 1, 15), put('lamp', 4, 13),
        ],
        dogs: [patrol('chihuahua', 7, 6, [6, 5], [8, 6]), asleep('ridgeback', 3, 5), patrol('yorkie', 6, 9, [3, 9], [4, 11])],
        pickups: [item('cookie', 2, 5), item('coat', 4, 4), item('cookie', 7, 12)],
      }),
      storey('3', {
        grid: [
          '##WWW##W##', // 0
          '#....#####', // 1
          '#....#####', // 2
          '#....#####', // 3
          '#....#S#S#', // 4
          '#....#...#', // 5
          '#....D...#', // 6
          '######...#', // 7
          '#....D...#', // 8
          '#....#...#', // 9
          '#....#D###', // 10
          '#....#,,,#', // 11
          '#....#,,,#', // 12
          '#....#,,,#', // 13
          '###D###W##', // 14
          '#~~~~~#   ', // 15
          '#######   ', // 16
        ],
        floors: { '.': 'wood', ',': 'tile', '~': 'terrace' },
        labels: [
          { tx: 3, ty: 5, text: 'P. ngủ' }, { tx: 3, ty: 10, text: 'P. ngủ' },
        ],
        furniture: [
          put('bed', 1, 2), put('cabinet', 1, 6), put('lamp', 3, 2), put('bookshelf', 1, 1), put('bed', 1, 11),
          put('lamp', 4, 11), put('cabinet', 1, 8), put('cabinet', 2, 8), put('cabinet', 8, 11), put('cabinet', 8, 13),
          put('plant', 5, 15),
        ],
        dogs: [patrol('ridgeback', 7, 7, [7, 9], [8, 5]), asleep('yorkie', 3, 11), asleep('chihuahua', 4, 4)],
        pickups: [item('boots', 4, 2), item('cookie', 3, 9)],
      }),
      storey('ST', {
        grid: [
          '#######W##', // 0
          '#~~~~#####', // 1
          '#~~~~#####', // 2
          '#~~~~#####', // 3
          '#~~~~#S###', // 4
          '#~~~~#...#', // 5
          '#~~~~D...#', // 6
          '#~~~~#D###', // 7
          '#~~~~#...#', // 8
          '#~~~~W...#', // 9
          '#~~~~#...#', // 10
          '##########', // 11
        ],
        floors: { '.': 'tile', '~': 'terrace' },
        labels: [
          { tx: 3, ty: 5, text: 'Sân mái' }, { tx: 7, ty: 8, text: 'P. giặt' },
        ],
        furniture: [
          entry('ladder', 1, 1), put('watertank', 1, 9), put('laundry', 7, 9), put('plant', 4, 1), put('bench', 1, 6),
          put('plant', 4, 10), put('plant', 1, 4),
        ],
        dogs: [patrol('yorkie', 3, 7, [4, 5], [2, 8]), asleep('chihuahua', 7, 6)],
        pickups: [item('cookie', 8, 8)],
      }),
    ],
    links: [stairs(0, 8, 8, 1, 6, 4), stairs(1, 8, 4, 2, 6, 4), stairs(2, 8, 4, 3, 6, 4)],
    mom: { storey: 0, tx: 4, ty: 9 },
  },
  {
    // A tube house: one long room per storey, three flights down to the tree by the street.
    id: 'vietnam-3', country: 'vietnam', house: 3, name: 'Nhà ống', gifts: 4,
    real: { place: 'Thủ Đức, TP.HCM', facts: '1 trệt 3 lầu · 5 × 17 m · 4 PN', source: 'tbland.net' },
    storeys: [
      storey('Trệt', {
        grid: [
          '#####WW##', // 0
          '#.......#', // 1
          '#.......#', // 2
          '#.......#', // 3
          '#.......#', // 4
          '#.......#', // 5
          '#.......#', // 6
          '#.....###', // 7
          '#.....D,#', // 8
          '#.....#,#', // 9
          '#.....###', // 10
          '#.....###', // 11
          '#.....###', // 12
          '#....S###', // 13
          '#.......#', // 14
          '#.......#', // 15
          '#.......#', // 16
          '#.......#', // 17
          '#...#####', // 18
          '#...#    ', // 19
          '#...#    ', // 20
          '#####    ', // 21
        ],
        floors: { '.': 'tile', ',': 'stone' },
        labels: [
          { tx: 3, ty: 4, text: 'Bếp + ăn' }, { tx: 3, ty: 14, text: 'P. khách' },
        ],
        furniture: [
          put('kitchen', 5, 1), put('cabinet', 7, 3), put('cabinet', 7, 4), put('table', 4, 4), put('table', 2, 8),
          put('cabinet', 1, 1), put('plant', 1, 5), put('altar', 1, 11), put('special', 1, 15), put('sofa', 5, 16),
          put('armchair', 7, 14), put('tree', 1, 17), put('scooter', 2, 20), put('lamp', 7, 17),
        ],
        dogs: [
          patrol('ridgeback', 3, 14, [6, 15], [4, 12]), asleep('chihuahua', 5, 17), patrol('ridgeback', 3, 6, [6, 6], [2, 3]),
          patrol('yorkie', 3, 19, [3, 16]),
        ],
        pickups: [item('cookie', 3, 2), item('gloves', 7, 8), item('cookie', 5, 10)],
      }),
      storey('L1', {
        grid: [
          '#####WW##', // 0
          '#,,#....#', // 1
          '#,,#....#', // 2
          '#,,D....#', // 3
          '####....#', // 4
          '#.......#', // 5
          '#.......#', // 6
          '###D#####', // 7
          '#....S###', // 8
          '#.....###', // 9
          '#....####', // 10
          '#....####', // 11
          '#....S###', // 12
          '#.....###', // 13
          '####D####', // 14
          '#.......#', // 15
          '#.......#', // 16
          '#....#D##', // 17
          '#....#,,#', // 18
          '#....#,,#', // 19
          '#....#,,#', // 20
          '#D#####W#', // 21
          '#~~~~#   ', // 22
          '######   ', // 23
        ],
        floors: { '.': 'wood', ',': 'tile', '~': 'terrace' },
        labels: [
          { tx: 4, ty: 5, text: 'P. ngủ' }, { tx: 3, ty: 10, text: 'SHC' }, { tx: 3, ty: 16, text: 'P. ngủ' },
        ],
        furniture: [
          put('bed', 6, 1), put('cabinet', 1, 5), put('lamp', 4, 1), put('cabinet', 1, 1), put('table', 1, 9),
          put('bookshelf', 1, 12), put('plant', 1, 8), put('bed', 1, 17), put('cabinet', 7, 15), put('cabinet', 7, 20),
          put('lamp', 1, 15), put('plant', 4, 22), put('toybox', 5, 9), put('toybox', 5, 13),
        ],
        dogs: [patrol('ridgeback', 3, 9, [3, 12], [4, 10]), asleep('yorkie', 5, 5), asleep('chihuahua', 3, 18)],
        pickups: [item('cookie', 2, 5), item('coat', 6, 19), item('cookie', 4, 20)],
      }),
      storey('L2', {
        grid: [
          '###WWWW##', // 0
          '#.......#', // 1
          '#.......#', // 2
          '#.......#', // 3
          '##D#....#', // 4
          '#,,#....#', // 5
          '#,,#....#', // 6
          '#,,#D####', // 7
          '#,,#.S###', // 8
          '####..###', // 9
          '#,,#.####', // 10
          '#,,#.####', // 11
          '#,,#.S###', // 12
          '#,,#..###', // 13
          '##D#D####', // 14
          '#.......#', // 15
          '#.......#', // 16
          '#.......#', // 17
          '#D###...#', // 18
          '#~~~#...#', // 19
          '#~~~#...#', // 20
          '#~~~##WW#', // 21
          '#~~~~#   ', // 22
          '######   ', // 23
        ],
        floors: { '.': 'wood', ',': 'tile', '~': 'terrace' },
        labels: [
          { tx: 4, ty: 5, text: 'P. ngủ' }, { tx: 4, ty: 16, text: 'P. ngủ' }, { tx: 2, ty: 20, text: 'Ban công' },
        ],
        furniture: [
          put('cabinet', 1, 1), put('bookshelf', 1, 2), put('bed', 6, 2), put('lamp', 5, 1), put('cabinet', 1, 8),
          put('cabinet', 1, 10), put('cabinet', 1, 15), put('armchair', 1, 16), put('bed', 6, 15), put('lamp', 5, 20),
          put('cabinet', 7, 20), put('plant', 1, 22), put('toybox', 5, 9), put('toybox', 5, 13),
        ],
        dogs: [asleep('yorkie', 3, 3), asleep('ridgeback', 5, 6), patrol('chihuahua', 3, 16, [5, 17], [5, 19])],
        pickups: [item('boots', 4, 10), item('cookie', 2, 12)],
      }),
      storey('L3', {
        grid: [
          '#########', // 0
          '#~~~~~~~#', // 1
          '#~~~~~~~#', // 2
          '##DWW####', // 3
          '#....D..#', // 4
          '#....####', // 5
          '#....D,,#', // 6
          '#....####', // 7
          '#....S###', // 8
          '#.....###', // 9
          '#....####', // 10
          '#....####', // 11
          '#....####', // 12
          '#....####', // 13
          '#.......#', // 14
          '#.......#', // 15
          '#.......#', // 16
          '##D##...#', // 17
          '#~~##...#', // 18
          '#~~##...#', // 19
          '#####...#', // 20
          '    #WWW#', // 21
        ],
        floors: { '.': 'wood', ',': 'tile', '~': 'terrace' },
        labels: [
          { tx: 2, ty: 8, text: 'Phòng đọc' }, { tx: 4, ty: 15, text: 'Phòng thờ' }, { tx: 2, ty: 1, text: 'Sân' },
        ],
        furniture: [
          entry('ladder', 4, 1), put('plant', 1, 1), put('plant', 7, 1), put('altar', 6, 14), put('cabinet', 1, 4),
          put('table', 2, 10), put('armchair', 1, 13), put('armchair', 7, 17), put('plant', 7, 20), put('cabinet', 7, 4),
          put('cabinet', 7, 6), put('lamp', 1, 15), put('special', 1, 7), put('toybox', 5, 9),
        ],
        dogs: [patrol('yorkie', 3, 6, [4, 4], [2, 8]), patrol('chihuahua', 4, 14, [3, 16], [6, 17])],
        pickups: [item('cookie', 5, 19), item('trousers', 1, 18)],
      }),
    ],
    links: [stairs(0, 5, 13, 1, 5, 8), stairs(1, 5, 12, 2, 5, 8), stairs(2, 5, 12, 3, 5, 8)],
    mom: { storey: 0, tx: 4, ty: 16 },
  },
  {
    // Six thin storeys. The lift skips the roof and the bother, but not the living room dogs.
    id: 'vietnam-4', country: 'vietnam', house: 4, name: 'Shophouse', gifts: 4,
    real: { place: 'Trung Văn, Hà Nội', facts: '5 tầng + tum · 5 × 16 m · thang máy', source: 'platinum-longbien.vn' },
    storeys: [
      storey('1', {
        grid: [
          '##W###W##', // 0
          '#.......#', // 1
          '#.......#', // 2
          '#.......#', // 3
          '#.......#', // 4
          '#.......#', // 5
          '#....####', // 6
          '###S.#..#', // 7
          '###..D..#', // 8
          '####.####', // 9
          '####.#L##', // 10
          '####...##', // 11
          '#....####', // 12
          '#.......#', // 13
          '#.......#', // 14
          '#.......#', // 15
          '#.......#', // 16
          '#.......#', // 17
          '#.......#', // 18
          '#.......#', // 19
          '#.......#', // 20
          '##W###W##', // 21
        ],
        floors: { '.': 'tile' },
        labels: [
          { tx: 4, ty: 3, text: 'Dịch vụ' }, { tx: 4, ty: 16, text: 'Dịch vụ' },
        ],
        furniture: [
          put('scooter', 1, 14), put('scooter', 1, 16), put('scooter', 1, 18), put('scooter', 6, 15), put('scooter', 6, 17),
          put('altar', 6, 13), put('cabinet', 1, 1), put('cabinet', 2, 1), put('bookshelf', 6, 1), put('table', 3, 3),
          put('plant', 7, 20), put('plant', 1, 20), put('cabinet', 7, 7), put('cabinet', 1, 5), put('toybox', 3, 8),
        ],
        dogs: [patrol('ridgeback', 4, 17, [4, 14], [5, 19]), asleep('yorkie', 2, 6), asleep('chihuahua', 7, 19)],
        pickups: [item('cookie', 6, 19), item('coat', 5, 2), item('hat', 6, 8)],
      }),
      storey('2', {
        grid: [
          '##WWWWW##', // 0
          '#,,,,,,,#', // 1
          '#,,,,,,,#', // 2
          '#,,,,,,,#', // 3
          '#,,,,,,,#', // 4
          '#,,,,,,,#', // 5
          '#,,,,####', // 6
          '###S.#,,#', // 7
          '###..D,,#', // 8
          '####.####', // 9
          '####.#L##', // 10
          '###S...##', // 11
          '#....####', // 12
          '#.......#', // 13
          '#.......#', // 14
          '#.......#', // 15
          '#.......#', // 16
          '#.......#', // 17
          '#.......#', // 18
          '#.......#', // 19
          '#.......#', // 20
          '##W#D#W##', // 21
          ' #~~~~~# ', // 22
          ' ####### ', // 23
        ],
        floors: { '.': 'wood', ',': 'tile', '~': 'terrace' },
        labels: [
          { tx: 4, ty: 4, text: 'Bếp + ăn' }, { tx: 4, ty: 15, text: 'P. khách' },
        ],
        furniture: [
          put('kitchen', 1, 1), put('cabinet', 1, 2), put('cabinet', 1, 3), put('table', 5, 3), put('cabinet', 7, 1),
          put('plant', 1, 6), put('cabinet', 7, 7), put('altar', 6, 13), put('sofa', 2, 17), put('armchair', 5, 15),
          put('special', 1, 20), put('tree', 6, 18), put('lamp', 1, 14), put('plant', 6, 22), put('toybox', 3, 8),
        ],
        dogs: [
          patrol('ridgeback', 4, 16, [2, 15], [5, 18]), awake('chihuahua', 3, 19), patrol('ridgeback', 3, 5, [4, 2], [4, 6]),
          asleep('yorkie', 5, 20),
        ],
        pickups: [item('cookie', 2, 3), item('cookie', 1, 18)],
      }),
      storey('3', {
        grid: [
          '####WWW##', // 0
          '#.......#', // 1
          '#.......#', // 2
          '#.......#', // 3
          '#.......#', // 4
          '#.......#', // 5
          '####D#D##', // 6
          '###S.#,,#', // 7
          '###..#,,#', // 8
          '####.####', // 9
          '###S.#L##', // 10
          '###....##', // 11
          '####D####', // 12
          '#....#,,#', // 13
          '#....#,,#', // 14
          '#....#D##', // 15
          '#.......#', // 16
          '#.......#', // 17
          '#.......#', // 18
          '#.......#', // 19
          '#.......#', // 20
          '####DWW##', // 21
          '   #~~~~#', // 22
          '   ######', // 23
        ],
        floors: { '.': 'wood', ',': 'tile', '~': 'terrace' },
        labels: [
          { tx: 5, ty: 4, text: 'P. ngủ' }, { tx: 5, ty: 18, text: 'P. ngủ' },
        ],
        furniture: [
          put('bed', 1, 1), put('cabinet', 1, 5), put('cabinet', 7, 3), put('lamp', 3, 1), put('cabinet', 7, 8),
          put('bed', 1, 17), put('cabinet', 1, 13), put('cabinet', 1, 14), put('armchair', 7, 18), put('lamp', 1, 16),
          put('cabinet', 7, 13), put('special', 6, 20), put('plant', 7, 22), put('toybox', 3, 8), put('toybox', 3, 11),
        ],
        dogs: [asleep('chihuahua', 5, 2), patrol('ridgeback', 4, 16, [6, 17], [3, 19]), asleep('yorkie', 4, 14)],
        pickups: [item('beard', 6, 13), item('cookie', 6, 8)],
      }),
      storey('4', {
        grid: [
          '####WWW##', // 0
          '#.......#', // 1
          '#.......#', // 2
          '#.......#', // 3
          '#.......#', // 4
          '#.......#', // 5
          '####D#D##', // 6
          '###S.#,,#', // 7
          '###..#,,#', // 8
          '####.####', // 9
          '###S.#L##', // 10
          '###....##', // 11
          '####D####', // 12
          '#....#,,#', // 13
          '#....#,,#', // 14
          '#....#D##', // 15
          '#.......#', // 16
          '#.......#', // 17
          '#.......#', // 18
          '#.......#', // 19
          '#.......#', // 20
          '####WDW##', // 21
          '    #~~~#', // 22
          '    #####', // 23
        ],
        floors: { '.': 'wood', ',': 'tile', '~': 'terrace' },
        labels: [
          { tx: 5, ty: 4, text: 'P. ngủ' }, { tx: 5, ty: 18, text: 'P. ngủ' },
        ],
        furniture: [
          put('bed', 1, 2), put('cabinet', 1, 5), put('bookshelf', 6, 1), put('toybox', 4, 1), put('cabinet', 7, 8),
          put('bed', 5, 17), put('cabinet', 1, 13), put('cabinet', 1, 14), put('cabinet', 1, 20), put('lamp', 7, 17),
          put('cabinet', 7, 13), put('plant', 1, 16), put('plant', 7, 22), put('toybox', 3, 8), put('toybox', 3, 11),
        ],
        dogs: [patrol('yorkie', 4, 4, [5, 2], [3, 5]), asleep('ridgeback', 3, 18)],
        pickups: [item('gloves', 6, 7), item('cookie', 2, 19)],
      }),
      storey('5', {
        grid: [
          '####WWW##', // 0
          '#.......#', // 1
          '#.......#', // 2
          '#.......#', // 3
          '#.......#', // 4
          '#.......#', // 5
          '####D####', // 6
          '###S.D,,#', // 7
          '###..#,,#', // 8
          '####.####', // 9
          '####.#L##', // 10
          '###S...##', // 11
          '#....####', // 12
          '#.......#', // 13
          '#.......#', // 14
          '###WD#W##', // 15
          '#~~~~~~~#', // 16
          '#~~~~~~~#', // 17
          '#~~~~~~~#', // 18
          '#~~~~~~~#', // 19
          '#~~~~~~~#', // 20
          '#########', // 21
        ],
        floors: { '.': 'wood', ',': 'tile', '~': 'terrace' },
        labels: [
          { tx: 4, ty: 3, text: 'P. thờ' }, { tx: 7, ty: 7, text: 'P. giặt' }, { tx: 4, ty: 13, text: 'Gym' },
          { tx: 4, ty: 18, text: 'Sân' },
        ],
        furniture: [
          put('altar', 1, 2), put('altar', 6, 1), put('plant', 1, 5), put('plant', 7, 5), put('bookshelf', 3, 1),
          put('cabinet', 7, 7), put('special', 1, 13), put('bench', 6, 13), put('plant', 1, 16), put('plant', 7, 16),
          put('table', 5, 18), put('laundry', 1, 19), put('toybox', 3, 8),
        ],
        dogs: [asleep('ridgeback', 4, 5), patrol('yorkie', 5, 14, [3, 13], [5, 13]), asleep('chihuahua', 3, 18)],
        pickups: [item('cookie', 5, 3), item('trousers', 7, 19), item('cookie', 7, 8)],
      }),
      storey('ST', {
        grid: [
          '#########', // 0
          '#~~~~~~~#', // 1
          '#~~~~~~~#', // 2
          '#~~~~~~~#', // 3
          '#~~~~~~~#', // 4
          '#~~~~~~~#', // 5
          '####D####', // 6
          '####.D..#', // 7
          '####.#..#', // 8
          '####.####', // 9
          '###S.####', // 10
          '###..####', // 11
          '####D####', // 12
          '#~~~~~~~#', // 13
          '#~~~~~~~#', // 14
          '#########', // 15
        ],
        floors: { '.': 'tile', '~': 'terrace' },
        labels: [
          { tx: 4, ty: 3, text: 'Sân' }, { tx: 6, ty: 7, text: 'Kho' },
        ],
        furniture: [
          entry('ladder', 2, 1), put('watertank', 6, 1), put('plant', 1, 1), put('laundry', 1, 4), put('plant', 7, 5),
          put('cabinet', 7, 8), put('plant', 1, 14), put('plant', 7, 14), put('bench', 5, 13), put('toybox', 3, 11),
        ],
        dogs: [patrol('yorkie', 5, 4, [3, 5], [6, 4])],
        pickups: [item('cookie', 6, 7), item('hat', 5, 3)],
      }),
    ],
    links: [stairs(0, 3, 7, 1, 3, 11), stairs(1, 3, 7, 2, 3, 10), stairs(2, 3, 7, 3, 3, 10), stairs(3, 3, 7, 4, 3, 11), stairs(4, 3, 7, 5, 3, 10)],
    mom: { storey: 1, tx: 7, ty: 16 },
    elevators: [elevatorAt([0, 6, 10], [1, 6, 10], [2, 6, 10], [3, 6, 10], [4, 6, 10])],
  },
  {
    // The corner house: slanted glass fronts, a lift, and the biggest living room of all.
    id: 'vietnam-5', country: 'vietnam', house: 5, name: 'Nhà góc', gifts: 4,
    real: { place: 'Ba Đình, Hà Nội', facts: '5 tầng + lửng + tum · thang máy', source: 'thanglongland.vn' },
    storeys: [
      storey('1', {
        grid: [
          '################', // 0
          '#,,,####.......#', // 1
          '###D#L##.......W', // 2
          '###.#.##.......#', // 3
          '##S....#......# ', // 4
          'W............W  ', // 5
          'W....#......W   ', // 6
          'W..........W    ', // 7
          'W.........W     ', // 8
          '#........W      ', // 9
          '#.......W       ', // 10
          '#......#        ', // 11
          '#.....#         ', // 12
          '##WW###         ', // 13
        ],
        floors: { '.': 'tile', ',': 'stone' },
        labels: [
          { tx: 7, ty: 7, text: 'Cửa hàng' },
        ],
        furniture: [
          put('cabinet', 1, 1), put('scooter', 9, 2), put('scooter', 12, 2), put('scooter', 11, 4), put('altar', 8, 1),
          put('table', 2, 8), put('bookshelf', 1, 6), put('cabinet', 1, 11), put('plant', 9, 7), put('bench', 7, 8),
          put('plant', 5, 11), put('cabinet', 14, 1),
        ],
        dogs: [patrol('ridgeback', 6, 7, [3, 10], [9, 5]), asleep('chihuahua', 9, 4), asleep('yorkie', 4, 10)],
        pickups: [item('cookie', 13, 3), item('coat', 3, 11), item('cookie', 1, 7)],
      }),
      storey('Lửng', {
        grid: [
          '###########', // 0
          '########..#', // 1
          '###S#L##..#', // 2
          '###.#.##..#', // 3
          '##S....#..#', // 4
          '#........# ', // 5
          'W....#..#  ', // 6
          'W......#   ', // 7
          '#######    ', // 8
        ],
        floors: { '.': 'wood' },
        labels: [
          { tx: 3, ty: 6, text: 'P. khách' },
        ],
        furniture: [
          put('sofa', 1, 7), put('coffeetable', 1, 6), put('special', 8, 1), put('lamp', 4, 7), put('plant', 6, 7),
          put('armchair', 9, 3),
        ],
        dogs: [asleep('ridgeback', 4, 6), patrol('yorkie', 7, 5, [8, 3], [5, 5])],
        pickups: [item('cookie', 8, 2), item('hat', 6, 5)],
      }),
      storey('2', {
        grid: [
          '################', // 0
          '########,,#,,,,#', // 1
          '###S#L##,,#,,,,W', // 2
          '###.#.###D#,,,,#', // 3
          '##S....#,,,,,,# ', // 4
          'W............W  ', // 5
          'W....#......W   ', // 6
          'W..........W    ', // 7
          'W.........W     ', // 8
          '#........W      ', // 9
          '#.......W       ', // 10
          '#......#        ', // 11
          '#.....#         ', // 12
          '##WW###         ', // 13
        ],
        floors: { '.': 'wood', ',': 'tile' },
        labels: [
          { tx: 12, ty: 3, text: 'Bếp' }, { tx: 9, ty: 6, text: 'Ăn' }, { tx: 4, ty: 9, text: 'SHC' },
        ],
        furniture: [
          put('kitchen', 11, 1), put('cabinet', 14, 2), put('cabinet', 14, 1), put('cabinet', 14, 3), put('table', 9, 5),
          put('cabinet', 8, 1), put('sofa', 2, 7), put('table', 2, 9), put('sofa', 1, 11), put('special', 1, 6),
          put('tree', 7, 8), put('plant', 1, 5), put('lamp', 5, 11), sized('bench', 5, 7, 1, 2),
        ],
        dogs: [
          patrol('ridgeback', 6, 7, [5, 10], [8, 7]), patrol('chihuahua', 4, 8, [4, 10]), asleep('ridgeback', 11, 4),
          asleep('yorkie', 4, 11),
        ],
        pickups: [item('cookie', 13, 3), item('beard', 9, 4), item('cookie', 1, 8)],
      }),
      storey('3', {
        grid: [
          '################', // 0
          '########.......#', // 1
          '###S#L##.......W', // 2
          '##S.#.##.......#', // 3
          '##.....D......# ', // 4
          '####D###D##..###', // 5
          'W....##,,##..~~#', // 6
          'W....D,##..W~~# ', // 7
          'W....#,#...~~#  ', // 8
          'W....##..W~~#   ', // 9
          '#.......W###    ', // 10
          '#......#        ', // 11
          '#.....#         ', // 12
          '##WW###         ', // 13
        ],
        floors: { '.': 'wood', ',': 'tile', '~': 'terrace' },
        labels: [
          { tx: 3, ty: 8, text: 'P. ngủ' }, { tx: 11, ty: 3, text: 'P. ngủ' },
        ],
        furniture: [
          put('bed', 1, 8), put('cabinet', 1, 6), put('cabinet', 2, 6), put('lamp', 1, 11), put('bookshelf', 4, 12),
          put('bed', 10, 1), put('lamp', 9, 1), put('armchair', 14, 2), put('cabinet', 8, 1), put('plant', 14, 6),
          put('plant', 11, 9), put('toybox', 2, 4),
        ],
        dogs: [patrol('chihuahua', 4, 10, [6, 11], [4, 7]), patrol('ridgeback', 12, 4, [9, 4], [12, 2]), asleep('yorkie', 3, 7)],
        pickups: [item('cookie', 7, 6), item('trousers', 5, 4), item('cookie', 2, 12)],
      }),
      storey('4', {
        grid: [
          '################', // 0
          '########.......#', // 1
          '###S#L##.......W', // 2
          '##S.#.##.......#', // 3
          '##.....D......# ', // 4
          '####D###D##..###', // 5
          'W....##,,##..~~#', // 6
          'W....D,##..W~~# ', // 7
          'W....#,#...~~#  ', // 8
          'W....##..W~~#   ', // 9
          '#.......W###    ', // 10
          '#......#        ', // 11
          '#.....#         ', // 12
          '##WW###         ', // 13
        ],
        floors: { '.': 'wood', ',': 'tile', '~': 'terrace' },
        labels: [
          { tx: 3, ty: 8, text: 'P. ngủ' }, { tx: 11, ty: 3, text: 'P. ngủ' },
        ],
        furniture: [
          put('bed', 1, 6), put('table', 2, 10), put('cabinet', 1, 12), put('toybox', 5, 12), put('lamp', 6, 11),
          put('bookshelf', 8, 1), put('bed', 12, 1), put('toybox', 10, 2), put('cabinet', 10, 1), put('laundry', 12, 7),
          put('plant', 14, 6), put('toybox', 2, 4),
        ],
        dogs: [patrol('yorkie', 5, 4, [6, 4], [4, 4]), asleep('ridgeback', 4, 8), asleep('chihuahua', 11, 3)],
        pickups: [item('gloves', 6, 8), item('cookie', 9, 7)],
      }),
      storey('ST', {
        grid: [
          '################', // 0
          '########~~~~~~##', // 1
          '###S####~~~~~~##', // 2
          '###.####~~~~~~##', // 3
          '##.....#~~~~~## ', // 4
          '#W.....D~~~~##  ', // 5
          '#W...###~~~##   ', // 6
          '######~~~~##    ', // 7
          '##~~~~~~~##     ', // 8
          '##~~~~~~##      ', // 9
          '##~~~~~##       ', // 10
          '########        ', // 11
        ],
        floors: { '.': 'tile', '~': 'terrace' },
        labels: [
          { tx: 10, ty: 4, text: 'Sân thượng' }, { tx: 4, ty: 9, text: 'Sân thượng' },
        ],
        furniture: [
          entry('ladder', 10, 1), put('watertank', 2, 9), put('plant', 13, 1), put('plant', 8, 1), put('plant', 6, 8),
          put('laundry', 5, 10), put('cabinet', 6, 4), put('bench', 12, 3), put('cabinet', 2, 6),
        ],
        dogs: [patrol('chihuahua', 9, 6, [7, 8], [10, 5]), asleep('yorkie', 3, 4)],
        pickups: [item('cookie', 4, 8)],
      }),
    ],
    links: [stairs(0, 2, 4, 1, 3, 2), stairs(1, 2, 4, 2, 3, 2), stairs(2, 2, 4, 3, 3, 2), stairs(3, 2, 3, 4, 3, 2), stairs(4, 2, 3, 5, 3, 2)],
    mom: { storey: 2, tx: 8, ty: 5 },
    elevators: [elevatorAt([0, 5, 2], [1, 5, 2], [2, 5, 2], [3, 5, 2], [4, 5, 2])],
  },
];
