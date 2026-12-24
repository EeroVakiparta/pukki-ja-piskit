// Bonus house for the Die Hard mode: an office tower in Los Angeles on Christmas
// Eve. A homage, not a real house, so there is no `real` card. Two ways down:
// the lift, or the stairs through the unfinished floor.
import type { LevelDef } from '../types';
import { asleep, elevatorAt, entry, item, patrol, put, rug, sized, stairs, storey } from './helpers';

export const DIEHARD_LEVELS: LevelDef[] = [{
  id: 'diehard-1', country: 'usa', house: 6, name: 'Office Party, 30th Floor', gifts: 4, bonus: true,
  // He kicked his boots off on the sleigh. A spare pair waits in the executive office.
  start: { without: ['boots'] },
  storeys: [
    storey('30', {
      grid: [
        '#WWWWWWWWW###WWW###', // 0
        '#,,,,,,,,,#,,,,,,,#', // 1  party with the tree and the buffet | executive office
        '#,,,,,,,,,#,,,,,,,#', // 2
        '#,,,,,,,,,#,,,,,,,#', // 3
        '#,,,,,,,,,#,,,,,,,#', // 4
        '#,,,,,,,,,###D#####', // 5
        '#.................#', // 6  open-plan office
        '#.................#', // 7
        '#.................#', // 8
        '#.................#', // 9
        '#.................#', // 10
        '#..........#......#', // 11
        '#____###S##L###...#', // 12 stairs up | lift
        '#____#________#...#', // 13 atrium | lobby | copy corner
        '#____d________D...#', // 14
        '#____#________#...#', // 15
        '###WW##########W###', // 16
      ],
      floors: { '.': 'carpet', ',': 'wood', '_': 'stone' },
      labels: [{ tx: 5, ty: 4, text: 'Party' }, { tx: 14, ty: 3, text: 'Boss' }, { tx: 9, ty: 9, text: 'Office' }, { tx: 9, ty: 14, text: 'Lobby' }, { tx: 2, ty: 13, text: 'Atrium' }],
      furniture: [
        put('tree', 3, 1), put('table', 6, 1, 1), put('table', 8, 1, 1), put('plant', 1, 1), put('lamp', 1, 4), put('special', 1, 5, 1), put('plant', 9, 5),
        put('bookshelf', 11, 1), put('table', 14, 1, 1), put('armchair', 16, 1), put('sofa', 15, 4), put('plant', 17, 1), put('cabinet', 11, 4),
        put('table', 3, 7, 1), put('table', 7, 7, 1), put('table', 11, 7, 1), put('table', 15, 7, 1), put('armchair', 5, 8), put('armchair', 13, 8),
        put('table', 2, 10, 1), put('table', 6, 10, 1), put('table', 9, 10, 1), put('table', 14, 10, 1), put('armchair', 8, 11), put('armchair', 16, 10), put('cabinet', 17, 6),
        put('plant', 1, 12), put('plant', 1, 15), put('plant', 4, 15), sized('bench', 1, 13, 1, 2), rug(2, 13, 2, 2),
        put('plant', 6, 13), put('plant', 13, 13), put('bench', 9, 15), put('cabinet', 17, 13), put('plant', 17, 15),
      ],
      dogs: [
        patrol('akita', 2, 8, [2, 9], [9, 9], [9, 6], [2, 6]), patrol('ridgeback', 14, 9, [17, 9], [16, 13], [13, 6]),
        patrol('labrador', 7, 4, [9, 3], [5, 4]), asleep('yorkie', 5, 10),
      ],
      pickups: [item('boots', 12, 3), item('cookie', 7, 3), item('cookie', 9, 4), item('cookie', 12, 9), item('hat', 16, 14)],
    }),
    storey('31', {
      grid: [
        '####W####W###W##W##', // 0
        '#,,,,,#####......S#', // 1  bare floor | site store, stairs up
        '#,,,,,#####.......#', // 2
        '#,,,,,_____.......#', // 3  air ducts, barely wider than Santa
        '#,,,,,##_##.......#', // 4
        '#,,,,,##_##.......#', // 5
        '###_####_######_###', // 6
        '###_____________###', // 7
        '###_____________###', // 8
        '###_###########_###', // 9
        '#.....#######,,,,,#', // 10
        '#.....#######,,,,,#', // 11
        '#....###S##L###,,,#', // 12 stairs down | lift
        '#....#........#,,,#', // 13
        '#.............,,,,#', // 14
        '#....#........#,,,#', // 15
        '###WW##########W###', // 16
      ],
      floors: { '.': 'plank', ',': 'earth', '_': 'stone' },
      labels: [{ tx: 3, ty: 4, text: 'Building site' }, { tx: 14, ty: 4, text: 'Store' }, { tx: 11, ty: 7, text: 'Air duct' }],
      furniture: [
        put('toybox', 1, 1), put('toybox', 2, 1), put('hay', 1, 2), put('laundry', 4, 1), put('bench', 2, 5),
        put('sofa', 12, 1), put('armchair', 11, 1), put('table', 13, 4, 1), put('toybox', 17, 5), put('toybox', 16, 5), put('cabinet', 11, 5),
        put('table', 1, 10, 1), put('toybox', 5, 11), put('toybox', 4, 13), put('hay', 1, 15), put('hay', 2, 15), put('lamp', 1, 13),
        put('sofa', 15, 11), put('toybox', 13, 11), put('cabinet', 17, 13), put('hay', 17, 15), put('toybox', 16, 15),
        put('lamp', 6, 13), put('coffeetable', 9, 14), put('toybox', 13, 15),
      ],
      dogs: [
        patrol('chihuahua', 8, 7, [4, 7], [13, 8], [8, 4]), patrol('ridgeback', 12, 3, [16, 3], [15, 2]),
        asleep('akita', 2, 13), asleep('yorkie', 17, 10),
      ],
      pickups: [item('gloves', 3, 3), item('cookie', 8, 5), item('cookie', 16, 13)],
    }),
    storey('Roof', {
      grid: [
        '###################', // 0
        '#~~~~~~~~~~~~~~~~S#', // 1  Santa's ladder | stairs down
        '#~~~~~~~~~~~~~~~~~#', // 2
        '#~~~~~~~~~~~~~~~~~#', // 3
        '#~~~~~~~~~~~~~~~~~#', // 4
        '#~~~~~~~~~~~~~~~~~#', // 5
        '#~~~~~~~~#####~~~~#', // 6  lift house
        '#~~~~~~~~##L##~~~~#', // 7
        '#~~~~~~~~~~~~~~~~~#', // 8
        '#~~~~~~~~~~~~~~~~~#', // 9
        '#~~~~~~~~~~~~~~~~~#', // 10
        '###################', // 11
      ],
      floors: { '.': 'tile', '~': 'terrace' },
      labels: [{ tx: 7, ty: 4, text: 'Helipad' }],
      furniture: [
        entry('ladder', 2, 1), rug(6, 2, 4, 3), put('watertank', 13, 2), put('watertank', 1, 9), put('bench', 11, 4), put('plant', 5, 1), put('plant', 16, 1),
        put('bench', 5, 7), put('laundry', 15, 9), put('toybox', 7, 10), put('lamp', 17, 6), put('plant', 17, 10), put('plant', 4, 10),
      ],
      dogs: [patrol('ridgeback', 8, 9, [5, 8], [14, 9], [15, 5]), asleep('akita', 11, 3), asleep('chihuahua', 14, 8)],
      pickups: [item('cookie', 7, 8)],
    }),
  ],
  links: [stairs(0, 8, 12, 1, 8, 12), stairs(1, 17, 1, 2, 17, 1)],
  elevators: [elevatorAt([0, 11, 12], [1, 11, 12], [2, 11, 7])],
}];
