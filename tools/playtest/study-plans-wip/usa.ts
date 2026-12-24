// USA. Floor plans: docs/layouts/usa.md (house N here = house N there).
import type { LevelDef } from '../types';
import { asleep, entry, item, patrol, put, rug } from './helpers';

export const USA: LevelDef[] = [
  {
    // Tutorial, Full Cape Cod: a ring of rooms round the big central chimney.
    // One yorkie in the parlor, and a sofa right there to jump on.
    id: 'usa-1', country: 'usa', house: 1, name: 'Cape Cod Cottage, Maple Street 12', gifts: 1,
    grid: [
      '##############', // 0
      '#,,,,#..#,,,,#', // 1  parlor (tree) | entry | best bedroom
      '#,,,,D..D,,,,#', // 2
      '#,,,,####,,,,#', // 3  the solid chimney mass
      '#,,,,####,,,,#', // 4
      '#,,,,####,,,,#', // 5
      '####D####D####', // 6
      '#__#......#,,#', // 7  buttery | keeping room (hearth) | borning room
      '#__D......D,,#', // 8
      '#__#......#,,#', // 9
      '#__#......#,,#', // 10
      '#__#......#,,#', // 11
      '##############', // 12
    ],
    floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
    furniture: [
      rug(1, 3, 4, 3), rug(5, 8, 4, 2, 1),
      put('tree', 1, 1), put('armchair', 4, 1), put('sofa', 1, 4),
      put('bed', 11, 1), put('cabinet', 9, 1), put('plant', 12, 4),
      entry('fireplace', 6, 7), put('table', 5, 9), put('armchair', 7, 9), put('cabinet', 9, 7), put('dogbed', 9, 10),
      put('cabinet', 1, 7), put('cabinet', 1, 10), put('bed', 11, 9),
    ],
    dogs: [asleep('bulldog', 9, 10), patrol('yorkie', 3, 3, [1, 3], [4, 4])],
    pickups: [item('cookie', 7, 1)],
  },
  {
    // Craftsman bungalow: living and dining in one line, bedrooms as the quiet way round.
    // Meet the labrador: it forgets you for a cookie.
    id: 'usa-2', country: 'usa', house: 2, name: 'Craftsman Bungalow, Elm Avenue 7', gifts: 2,
    grid: [
      '     #######       ', // 0
      '######.....########', // 1  the dining bay
      '#____#.....#......#', // 2  kitchen | dining | living room
      '#____D.....#......#', // 3
      '#____#............#', // 4  colonnade
      '#____#............#', // 5
      '########D######D###', // 6
      '#,,,,,#......#,,,,#', // 7  bedroom | hall | front bedroom
      '#,,,,,D......D,,,,#', // 8
      '#,,,,,###D####,,,,#', // 9
      '#,,,,,#______#,,,,#', // 10 bathroom
      '#,,,,,#______#,,,,#', // 11
      '###################', // 12
    ],
    floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
    furniture: [
      rug(7, 3, 3, 2), rug(12, 4, 5, 2, 1),
      entry('fireplace', 1, 2), put('cabinet', 3, 2), put('cabinet', 4, 2), put('kitchen', 1, 4),
      put('table', 8, 1), put('cabinet', 6, 1), put('dogbed', 10, 2),
      put('bookshelf', 12, 2), put('special', 14, 2, 1), put('sofa', 12, 3), put('tree', 16, 2),
      put('cabinet', 1, 7), put('lamp', 5, 7), put('bed', 1, 8), put('toybox', 5, 10),
      put('plant', 12, 7), put('special', 7, 10, 2), put('bed', 16, 8), put('cabinet', 14, 10),
    ],
    dogs: [patrol('labrador', 9, 4, [9, 3], [14, 5], [9, 5]), asleep('yorkie', 10, 2)],
    pickups: [item('cookie', 7, 4), item('cookie', 4, 10)],
  },
  {
    // Ranch house: one long storey, two ways down (kitchen side, hall side).
    id: 'usa-3', country: 'usa', house: 3, name: 'The Ranch, Sunset Drive 5411', gifts: 2,
    grid: [
      '  #############', // 0
      '  #,,,,,,,,,,,#', // 1  family room: chimney
      '  #,,,,,,,,,,,#', // 2
      '  #,,,,,,,,,,,#', // 3
      '  #,,,,,,,,,,,#', // 4
      '  ##D######D###', // 5
      '  #___________#', // 6  breezeway
      '  #___________#', // 7
      '####D###D######', // 8
      '#_____#..#,,,,#', // 9  kitchen | hall | bedroom
      '#_____#..#,,,,#', // 10
      '#_____#..D,,,,#', // 11
      '#........#,,,,#', // 12 dining
      '#........######', // 13
      '#.....#..D____#', // 14 bathroom
      '#..####..#____#', // 15
      '#,,,,,...######', // 16 living room: tree
      '#,,,,,#..D,,,,#', // 17 bedroom
      '#,,,,,#..#,,,,#', // 18
      '#,,,,,#..#,,,,#', // 19
      '#,,,,,#..######', // 20
      '#,,,,,,,,D,,,,#', // 21 main bedroom
      '#,,,,,#..#,,,,#', // 22
      '#,,,,,#..#,,,,#', // 23
      '###############', // 24
    ],
    floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
    furniture: [
      rug(8, 3, 5, 2), rug(1, 17, 4, 3, 1),
      entry('fireplace', 7, 1), put('special', 10, 1), put('sofa', 9, 3), put('bookshelf', 3, 1), put('armchair', 5, 2), put('dogbed', 13, 3), put('lamp', 13, 1),
      put('cabinet', 6, 6), put('cabinet', 13, 6),
      put('kitchen', 1, 9), put('cabinet', 5, 9), put('coffeetable', 4, 11), put('plant', 1, 12), put('table', 3, 13),
      put('bed', 12, 9), put('cabinet', 10, 9), put('special', 12, 14, 2),
      put('sofa', 2, 16), put('tree', 1, 18), put('coffeetable', 3, 21), put('lamp', 1, 22), put('armchair', 5, 22),
      put('bookshelf', 12, 17), put('armchair', 10, 18), put('toybox', 13, 18),
      put('bed', 12, 21), put('cabinet', 10, 22),
    ],
    dogs: [
      asleep('bulldog', 13, 3), patrol('labrador', 2, 14, [2, 10], [4, 12], [7, 13]),
      patrol('yorkie', 4, 19, [4, 22], [7, 21], [4, 19]), asleep('bulldog', 7, 18),
    ],
    pickups: [item('cookie', 11, 6), item('cookie', 11, 11), item('hat', 7, 22)],
  },
  {
    // American foursquare: past the sleeping children, down the stairs, once round the ring.
    id: 'usa-4', country: 'usa', house: 4, name: 'The Foursquare, Chelsea Road 28', gifts: 2,
    grid: [
      '########################', // 0
      '#....#....##,,,,##,,,,,#', // 1  living (tree) | reception hall || bedrooms
      '#.........##,,,,##,,,,,#', // 2
      '#.........##,,,,##,,,,,#', // 3
      '#....#....##,,,,##,,,,,#', // 4
      '##..##....###D######D###', // 5
      '#....#....SS...........#', // 6  dining | hall || upstairs hall
      '#....#....##...........#', // 7
      '#....##D######D#D###D###', // 8
      '#....#____##,,,#__#,,,,#', // 9  kitchen || bedroom | bath | bedroom
      '#....D____##,,,#__#,,,,#', // 10
      '#....#____##,,,#__#,,,,#', // 11
      '########################', // 12
    ],
    floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
    labels: [{ tx: 17, ty: 6, text: 'Upstairs' }, { tx: 8, ty: 5, text: 'Downstairs' }],
    furniture: [
      rug(1, 3, 4, 2), rug(6, 2, 3, 3, 1), rug(1, 7, 4, 3, 1), rug(18, 2, 3, 2),
      put('tree', 1, 1), put('armchair', 4, 1), put('lamp', 1, 3), put('sofa', 6, 1), put('plant', 9, 1),
      put('cabinet', 1, 6), put('table', 2, 8), put('cabinet', 1, 10), put('cabinet', 6, 6),
      put('dogbed', 6, 9), put('cabinet', 9, 9), put('kitchen', 7, 11),
      entry('fireplace', 18, 1), put('bed', 21, 1), put('lamp', 20, 1), put('toybox', 18, 3),
      put('cabinet', 12, 1), put('bed', 14, 1), put('dogbed', 12, 3), put('plant', 22, 6),
      put('bed', 12, 9), put('bed', 21, 9), put('toybox', 19, 10), put('special', 16, 11, 2),
    ],
    dogs: [
      asleep('yorkie', 12, 3), asleep('bulldog', 6, 9), patrol('labrador', 8, 4, [7, 3], [8, 7]),
      patrol('yorkie', 3, 7, [3, 3], [7, 2], [4, 7]),
    ],
    pickups: [item('cookie', 8, 10), item('gloves', 14, 10), item('cookie', 19, 9)],
  },
  {
    // Finale, center-hall colonial: Santa lands in the main bedroom upstairs. Two
    // staircases (grand hall, back stairs) make one big loop.
    id: 'usa-5', country: 'usa', house: 5, name: 'Magnolia Mansion, Liberty Hill 1', gifts: 3,
    grid: [
      '#################    ', // 0
      '#.....#...#,,,,,#####', // 1  dining | hall | living room (tree) | sun room
      '#.....D...#,,,,,#___#', // 2
      '#.....#...D,,,,,D___#', // 3
      '#.....#...#,,,,,#___#', // 4
      '###D###...#,,,,,D___#', // 5
      '#_____#...#,,,,,#####', // 6  pantry
      '#_____#...##,,,##    ', // 7  fireplace nook
      '###D###...#,,,,,#    ', // 8
      '#_____#...#######    ', // 9  kitchen
      '#_____D...D,,,,,#    ', // 10 den
      '#_____#...#,,,,,#    ', // 11
      '#_____#...#,,,,,#    ', // 12
      '####S###S########    ', // 13 back stairs | grand stairs
      '####S###S########    ', // 14
      '#,,,,,#...#,,,,,#    ', // 15 nursery | upstairs hall | guest room
      '#,,,,,D...D,,,,,#    ', // 16
      '#,,,,,#...#,,,,,#    ', // 17
      '#,,,,,#...#,,,,,#    ', // 18
      '#######...#######    ', // 19
      '#_____D...#,,,,,#    ', // 20 bathroom | main bedroom (chimney)
      '#_____#...D,,,,,#    ', // 21
      '###D###...#,,,,,#    ', // 22
      '#,,,,,D...#,,,,,#    ', // 23 bedroom
      '#,,,,,#...#,,,,,#    ', // 24
      '#,,,,,#...#,,,,,#    ', // 25
      '#################    ', // 26
    ],
    floors: { '.': 'wood', ',': 'carpet', '_': 'tile' },
    labels: [{ tx: 8, ty: 6, text: 'Downstairs' }, { tx: 8, ty: 18, text: 'Upstairs' }],
    furniture: [
      rug(7, 2, 3, 3, 1), rug(11, 3, 4, 3), rug(7, 20, 3, 4, 1), rug(12, 22, 3, 2),
      put('table', 2, 2), put('cabinet', 1, 1), put('cabinet', 5, 1), put('plant', 5, 3), put('plant', 7, 1), put('cabinet', 9, 1),
      put('special', 11, 1, 1), put('tree', 13, 1), put('lamp', 15, 1), put('armchair', 15, 4), put('sofa', 11, 5), put('bookshelf', 11, 8),
      put('plant', 19, 2), put('armchair', 18, 2), put('dogbed', 18, 4), put('plant', 19, 4),
      put('cabinet', 1, 6), put('cabinet', 5, 6), put('bench', 8, 11),
      put('kitchen', 1, 9), put('cabinet', 5, 9), put('table', 1, 10),
      put('bookshelf', 12, 10), put('bookshelf', 14, 10), put('armchair', 14, 11), put('lamp', 15, 11),
      put('bed', 1, 15), put('toybox', 5, 17), put('bed', 14, 15), put('cabinet', 11, 17),
      put('special', 1, 20, 2), put('bed', 1, 23), put('cabinet', 5, 24), put('plant', 9, 24),
      entry('fireplace', 11, 20), put('bed', 14, 20), put('sofa', 12, 24), put('lamp', 15, 24),
    ],
    dogs: [
      asleep('bulldog', 7, 11), patrol('labrador', 8, 4, [8, 8], [8, 1]), patrol('yorkie', 12, 4, [14, 5], [13, 4]),
      asleep('yorkie', 18, 4), patrol('labrador', 4, 10, [4, 12], [3, 10]), asleep('bulldog', 9, 17),
      patrol('yorkie', 8, 21, [8, 24], [8, 17]),
    ],
    pickups: [item('cookie', 5, 11), item('boots', 5, 15), item('cookie', 13, 23), item('cookie', 17, 2), item('gloves', 8, 6)],
  },
];
