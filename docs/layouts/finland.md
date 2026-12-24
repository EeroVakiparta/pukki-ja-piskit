# Finland: traditional house layouts

Research for the five Finnish houses. Core type: the **rintamamiestalo**. Four of the five
houses are rintamamiestalo plans, one is an old farmhouse with a big tupa. All five
grids below pass `src/levels/validate.ts` with no errors and no warnings, together with the
furniture, dogs and pickups listed (checked on 24.12.2026).

Sources are numbered [1]–[15] and listed at the end. Text marked **(general knowledge)**
has no source behind it. Text marked **(game liberty)** is not in the real plan.

## 1. What makes the plan Finnish

**Rintamamiestalo (about 1940 to the 1950s)**

- A small, almost square, one-and-a-half-storey wooden house with a steep gable roof [1][2][3].
- **One chimney in the middle.** Bricks were scarce, so there was one stack, and it stands in
  the centre so that every room gets heat. The rooms are grouped around it [2][3][4].
- Ground floor: **four spaces around the stack**: hall (eteinen), kitchen, and two rooms (the
  living room and the bedroom, or "tupa" and "kamari") [1][5]. The kitchen is a room of its own,
  unlike in the old farmhouse [1].
- **You can walk a full circle round the chimney.** In all three rintamamiestalo plans I could
  examine, the loop is hall → living room → bedroom → kitchen → hall. (In plan B the living
  room–bedroom opening is a curtain, according to the owner's blog.) There are no long
  corridors. This is the most important rule for the game: it is a ready-made chase loop.
- Upstairs: two rooms, one at each gable, often finished years later. Low cold storage spaces
  (ullakko) run along the eaves [1][4]. The town plan [4] has two doors into them.
- Entrance: a small, usually **unheated porch (kuisti)**, open or glazed [3]. The 1937 plan
  calls it "vilpola". Then the hall, which also holds a steep winder stair in a corner.
- Cellar: common, not universal. Washing was originally done in the cellar or a yard building [1][5].
- **Sauna: usually not inside the original house.** The yard building at the back of the plot
  typically holds the sauna, the woodshed and the old privy [3]. Cellar saunas and sauna wings
  came later [1][6]. So: house 2 has a later wing, house 5 has the yard sauna, and houses
  1, 3 and 4 have no sauna in the plan.

**The older farmhouse (side-chamber tupa, about 1750–1840)**

- One large tupa with the hearth and bread oven in its inner corner, almost at the centre of
  the house. Small chambers along its back side, an entrance hall beside it [7].
- A farm tupa often also has a long table in the corner diagonal to the hearth, fixed benches
  along the walls, and beds in the other corners [7][8].

### The measured plans used

| Plan | What it is | Outer size | Rooms |
|---|---|---|---|
| **A** [9] | Settlement Board type drawing no. 1543, dated 28.2.1937. Pre-war, a direct forerunner of the rintamamiestalo | 8.00 x 7.00 m, plus porch 4.35 x 2.60 m | big room 4.35 x 4.70, small room 3.65 x 3.45, kitchen 3.65 x 3.55, hall and stair 4.35 x 2.30. Upstairs two rooms, 3.45 and 4.70 m deep |
| **B** [6] | A real rintamamiestalo built in 1952, with a 1978 bathroom and sauna wing | 7.60 m deep; wing 5.30 x 5.00 m; porch 2.60 m deep | living room 22.0 m², bedroom 13.6, kitchen 14.1, hall 9, washroom 8.8, sauna 3.8, WC 1.9 |
| **C** [4] | A town rintamamiestalo, both floors drawn, published by the City of Helsinki | no measurements on the drawing | bedroom, living room, kitchen, WC, hall, draught lobby, winder stair; upstairs two rooms, landing, two eaves stores |
| **D** [7] | Lauri Heikkilä's farmhouse, Veteli, Ostrobothnia | 13.22 x 9.58 m | isotupa 6.60 x 6.20, pohjatupa 6.20 x 5.36, takkakamari 3.51 x 2.92, perikamari 2.97 x 2.92, porstuakamari 3.47 x 3.57, hall 2.61 x 3.57 |

## 2. Rules for turning them into levels

1. **Scale: about 0.75 m per tile inside rooms.** A real 4.35 x 4.70 m room becomes 6x6 tiles.
   At 1 m per tile a rintamamiestalo has 3–4 tile rooms, and one sofa blocks the chase.
   Walls take a whole tile, so the outside looks bigger than it is.
2. **Keep the ring.** Never close the hall–living room–bedroom–kitchen loop. Keep at least
   two free tiles beside furniture in the four ring rooms, and one free tile inside each door.
3. **The stack is the wall junction in the middle.** Draw a brick mass on those wall tiles, with
   the kitchen range, the living-room stove and the bedroom stove against its sides.
4. **The entry must face south** (the engine needs both tiles below it free). This suits these
   plans: in A, B and D the cooking hearth already stands against a north wall by the stack.
5. **Real rooms have few doors.** Dead ends: bedrooms off the hall, sauna, porch. Put pickups
   there and never the tree, so the risk is the player's choice.
6. Building bigger: add the second floor, the wing or the yard. Do not inflate the rooms.

### How to show the upstairs

**Recommended: draw both floors in one grid, upstairs above (north of) the ground floor,
joined by a two-tile-wide stair lane along one side.** Up the screen means upstairs. It suits a
portrait phone, needs no engine change, keeps both floors facing the right way, and the stair
arrives in the corner where the real stair is. The lane itself is a **(game liberty)**: real
stairs are a tight winder inside the hall.

Rejected: *ground floor only* (right for houses 1 and 2, but it loses the attic bedrooms that
make the type recognisable) and *side by side* (needs 30+ columns; the screen shows 9).

Because the stair is the only link, **never put a waking dog in the lane at the start**, and give
each floor its own loop.

## 3. The five houses

Legend for the "furnished" maps:

| Sign | Meaning | Sign | Meaning |
|---|---|---|---|
| `F` | fireplace: chimney entry and exit (2x1) | `T` | tree (2x2) |
| `K` | kitchen counter | `t` | table |
| `B` | bed | `S` | sofa (wooden puusohva) |
| `r` | armchair (rocking chair) | `b` | coffee table, or a low bench |
| `p` | bookshelf (piironki, stairs in houses 1 and 3, woodpile) | `o` | cabinet (pönttöuuni; also cupboard or stairs) |
| `k` | special (sauna stove) | `g` | plant |
| `x` | toy box | `l` | lamp |
| `d` | dog bed | `Y` `Z` `L` | yorkie, Finnish Spitz, Lapphund at the start |

`cabinet` and `bookshelf` stand in for kinds that do not exist yet; see section 4.

### House 1: Settlement cottage, "Asutustalo" (plan A, 1937 type, ground floor)

- **Size:** 8 x 7 m plus porch. Real house has 1½ storeys and we show the ground floor.
- **Rooms:** big room 20 m² (top left), small bedroom 12.5 m² (top right), kitchen 13 m²
  (bottom right), hall with stair 10 m², glazed porch 11 m².
- **Connections:** full ring round the stack; porch off the hall.
- **Fire:** the stack is where the four rooms meet. The kitchen range is the **entry**. One
  stove in the big room's lower right corner, one in the bedroom's lower left, as drawn in plan A.
- **Tree:** big room, corner away from the stove. **Dogs sleep:** porch, or by a warm stove.
- **Furniture:** big room: sofa bed, rocking chair, rag rug. Bedroom: beds, chest of drawers.
  Kitchen: range, counter, table by the window. Porch: boots, sledge, bench.
- **Changed:** porch opens straight into the hall; closets left out.

```text
     grid                  furnished
 0   ##############        ##############
 1   #......#,,,,,#        #TTSSSl#,BBpp#
 2   #......#,,,,,#        #TT....#,BB,,#
 3   #......D,,,,,#        #..bb..D,BB,,#
 4   #......#,,,,,#        #......#o,,,,#
 5   #......#####D#        #....Z.#####D#
 6   #......#_____#        #r....o#FF___#
 7   ####D###_____#        ####D###___tt#
 8   #......D_____#        #pp....D___tt#
 9   #......#_____#        #pp....#_____#
10   #......#_____#        #pp....#KKK__#
11   ####D#########        ####D#########
12   #......#              #x....g#
13   #......#              #......#
14   #......#              #Y.....#
15   ########              ########
```

Starting data (14x16, gifts: 2, floors: `{".":"wood",",":"wood","_":"tile"}`):

```ts
// furniture
rug(2, 3, 4, 3), put('fireplace', 8, 6), put('kitchen', 8, 10), put('table', 11, 7), put('tree', 1, 1), put('sofa', 3, 1),
put('cabinet', 6, 6), put('armchair', 1, 6), put('coffeetable', 3, 3), put('lamp', 6, 1), put('bed', 9, 1), put('cabinet', 8, 4),
put('bookshelf', 11, 1), put('bookshelf', 1, 8), put('bookshelf', 1, 9), put('bookshelf', 1, 10), put('dogbed', 1, 14), put('plant', 6, 12),
put('toybox', 1, 12)
// dogs
patrol('spitz', 5, 5, [2,5], [5,3]), asleep('yorkie', 1, 14)
// pickups
item('cookie', 12, 10), item('gloves', 6, 14)
```

### House 2: The 1952 rintamamiestalo with a sauna wing (plan B)

- **Size:** main house 7.6 m deep and roughly 8.5 m wide (my estimate from the room areas),
  sauna wing 5.3 x 5 m from 1978.
- **Rooms:** living room 22 m², bedroom 13.6, kitchen 14.1, hall 9, washroom 8.8, sauna 3.8, cold porch.
- **Connections:** ring round the stack. The hall also leads to the wing and to the porch.
  Sauna only through the washroom.
- **Fire:** three fireplaces share the stack: bread oven, pönttöuuni and an open fireplace
  built by the owner. The kitchen one is the **entry**; the old metal stove is in the bedroom's
  lower left corner; the open fireplace is in the living room's lower right corner.
- **Tree:** living room, by the window. **Dogs sleep:** porch, bedroom rug, washroom floor in summer.
- **Furniture:** 1950s living room with sofa and low table; kitchen table for four; changing
  benches in the washroom; stove and benches in the sauna.
- **Changed:** WC left out; washroom–porch door added **(game liberty)** to make a second loop.
  The plan shows a dashed opening between living room and hall; here it is a normal doorway.

```text
     grid                  furnished
 0       ##############        ##############
 1       #,,,,,,#.....#        #TTSSSl#x.BBo#
 2       #,,,,,,#.....#        #TT,,,,#..BB.#
 3       #,,,,,,D.....#        #,,bb,,DY.BB.#
 4       #,,,,,,#.....#        #,,,,,,#o....#
 5       #,,,,,,#####D#        #,,,,,,#####D#
 6       #,,,,,,#_____#        #r,,,,o#FF___#
 7   ######D#####_____#    ######D#####___tt#
 8   #___#......D_____#    #kk_#o.....D___tt#
 9   #___#......#_____#    #___#o..L..#_____#
10   #___#......#_____#    #bb_#o.....#__KKK#
11   ###D##D###D#######    ###D##D###D#######
12   #_______#.....#       #o______#....g#
13   #_______D.....#       #_______D.....#
14   #_______#.....#       #bb_____#....Z#
15   ###############       ###############
```

Starting data (18x16, gifts: 2, floors: `{".":"wood",",":"wood","_":"tile"}`):

```ts
// furniture
rug(6, 3, 4, 3), put('fireplace', 12, 6), put('kitchen', 14, 10), put('table', 15, 7), put('tree', 5, 1), put('sofa', 7, 1),
put('cabinet', 10, 6), put('armchair', 5, 6), put('coffeetable', 7, 3), put('lamp', 10, 1), put('bed', 14, 1), put('cabinet', 12, 4),
put('cabinet', 16, 1), put('toybox', 12, 1), put('cabinet', 5, 8), put('cabinet', 5, 9), put('cabinet', 5, 10), put('special', 1, 8),
put('coffeetable', 1, 10), put('cabinet', 1, 12), put('coffeetable', 1, 14), put('dogbed', 13, 14), put('plant', 13, 12)
// dogs
patrol('lapphund', 8, 9, [8,9], [8,5]), asleep('spitz', 13, 14), asleep('yorkie', 12, 3)
// pickups
item('cookie', 1, 9), item('hat', 3, 14)
```

### House 3: Old farmhouse with a big tupa (plan D, side-chamber type, about 1750–1840)

- **Size:** 13.2 x 9.6 m, one storey plus cold attic. In real area the ground floor is the
  largest in the set, but it is one simple floor, so it comes third.
- **Rooms:** isotupa 41 m² (everyday room), pohjatupa 33 m² (second tupa, used here as the best room),
  takkakamari 10 m² (behind the hearth), perikamari 9 m², porstuakamari 12 m², hall 9 m².
- **Connections:** the hall is the hub, with doors to both tupas and the porstuakamari. The two
  back chambers open only from the isotupa.
- **Fire:** hearth and bread oven fill the isotupa's upper left corner: the **entry**. Round stoves
  stand in the pohjatupa and all three chambers. The elevation shows two chimneys.
- **Tree:** pohjatupa. **Dogs sleep:** by the bread oven, or in the cold hall.
- **Furniture:** long table and benches in the corner diagonal to the hearth, two beds in the other
  corners (positions from the plan), rocking chair in the middle of the floor.
- **Changed:** the real plan has no loop. A door between pohjatupa and takkakamari was added
  **(game liberty)**; the loop is now hall → isotupa → takkakamari → pohjatupa.

```text
     grid                    furnished
 0   ####################    ####################
 1   #,,,,,,,,#....#....#    #TTSSSpp,#..BB#ppBB#
 2   #,,,,,,,,#....#....#    #TT,,,,,,#..BB#..BB#
 3   #,,,,,,,,D....#....#    #,,,,,,,,D..BB#..BB#
 4   #,,,,,,,,#....#....#    #,,,tt,,,#o...#o...#
 5   #,,,,,,,,####D##D###    #,,,tt,Y,####D##D###
 6   #,,,,,,,,#.........#    #,,,,,,,,#FFo.Y..BB#
 7   #,,,,,,,,#.........#    #,,,,,,,,#.......BB#
 8   #,,,,,,,,#.........#    #r,,,o,,,#.......BB#
 9   #######D##.........#    #######D##...r.L...#
10   #....#...D.........#    #BB.o#...D.........#
11   #....#...#.........#    #BB..#...#BB..tttt.#
12   #....D...#.........#    #BB..D...#BB..tttt.#
13   #....#...#.........#    #o...#ppZ#BB..bbbb.#
14   ####################    ####################
```

Starting data (20x15, gifts: 2, floors: `{".":"wood",",":"wood","_":"tile"}`):

```ts
// furniture
rug(3, 3, 4, 4), rug(12, 8, 3, 2), put('fireplace', 10, 6), put('cabinet', 12, 6), put('table', 16, 11), put('table', 14, 11),
put('coffeetable', 14, 13), put('coffeetable', 16, 13), put('bed', 17, 6), put('bed', 10, 11), put('armchair', 13, 9), put('tree', 1, 1),
put('sofa', 3, 1), put('cabinet', 5, 8), put('table', 4, 4), put('bookshelf', 6, 1), put('armchair', 1, 8), put('cabinet', 10, 4),
put('bed', 12, 1), put('bed', 17, 1), put('cabinet', 15, 4), put('bookshelf', 15, 1), put('cabinet', 4, 10), put('bed', 1, 10),
put('cabinet', 1, 13), put('bookshelf', 6, 13), put('dogbed', 8, 13), put('dogbed', 14, 6)
// dogs
patrol('lapphund', 15, 9, [12,9], [16,9]), asleep('spitz', 8, 13), asleep('yorkie', 14, 6), patrol('yorkie', 7, 5, [2,6], [7,3])
// pickups
item('cookie', 18, 4), item('boots', 3, 13), item('cookie', 10, 1)
```

### House 4: Town rintamamiestalo, both floors (plan C, 1940s–50s)

- **Size:** no measurements on the drawing. By eye about 8.5 x 8 m **(estimate)**, 1½ storeys.
- **Ground floor:** bedroom (upper left), living room (upper right, the largest), kitchen (lower
  left), hall with a small WC (lower right), stair in the lower right corner.
- **Upstairs:** large gable room, smaller gable room, landing, a cold eaves store on each side.
- **Connections:** ring round the stack downstairs. Upstairs both rooms open from the landing;
  the big room has a door into each eaves store.
- **Fire:** one stack through both floors. Upstairs, the smaller room has a stove in its upper
  right corner: that is the **entry**, so Santa starts in a child's bedroom and must go downstairs.
- **Tree:** living room. **Dogs sleep:** kitchen corner, hall mat.
- **Furniture:** 1950s town home: sofa, bookshelf, coffee table; children's beds upstairs;
  suitcases and skis in the eaves.
- **Changed:** WC shown as one cupboard; stair moved to a lane; front door and stone terrace only
  as art on the south wall; the left eaves store gets a door to the small room **(game liberty)**,
  which makes the upstairs loop.

```text
     grid                  furnished
 0   ##################    ##################
 1   #..#,,,,,,,,,#...#    #x.#,BBpp,BB,#..o#
 2   #..D,,,,,,,,,D...#    #..D,BB,,,BB,D...#
 3   #..#,,,,,,,,,#...#    #..#,BB,,YBB,#...#
 4   #..#,,,,,,,,,#...#    #..#x,,,o,,,,#..x#
 5   #D########D#######    #D########D#######
 6   #,,,,,,,#........#    #,,BB,FF#.......g#
 7   #,,,,,,,D........#    #,,BB,,,D........#
 8   #,,,,,,,#........#    #,,BB,,,#........#
 9   #,,,,,,,#........#    #x,,,,,,#l.pp....#
10   ###############D##    ###############D##
11   #.....#,,,,,,,#..#    #BB..o#lSSS,TT#..#
12   #.....#,,,,,,,#..#    #BB...#,,,,,TT#..#
13   #.....D,,,,,,,#..#    #BB...D,,bb,,,#..#
14   #.....#,,,,,,,#..#    #.....#,,,,,,,#..#
15   #.....#,,,,,,,#..#    #....o#o,,Z,,,#..#
16   ##D#########D##..#    ##D#########D##..#
17   #______#......#..#    #___KKK#o.....#..#
18   #______D......D..#    #______D..L...D..#
19   #______#......#..#    #__tt__#......#..#
20   #______#......#..#    #Y_tt__#pp...Z#..#
21   ##################    ##################
```

Starting data (18x22, gifts: 3, floors: `{".":"wood",",":"wood","_":"tile"}`):

```ts
// furniture
rug(8, 12, 4, 3), rug(5, 3, 6, 1), put('fireplace', 6, 6), put('bed', 3, 6), put('toybox', 1, 9), put('bed', 5, 1),
put('bed', 10, 1), put('cabinet', 8, 4), put('toybox', 4, 4), put('bookshelf', 7, 1), put('toybox', 1, 1), put('cabinet', 16, 1),
put('toybox', 16, 4), put('bookshelf', 11, 9), put('plant', 16, 6), put('lamp', 9, 9), put('bed', 1, 11), put('cabinet', 5, 15),
put('cabinet', 5, 11), put('tree', 12, 11), put('sofa', 8, 11), put('cabinet', 7, 15), put('coffeetable', 9, 13), put('lamp', 7, 11),
put('kitchen', 4, 17), put('table', 3, 19), put('dogbed', 1, 20), put('cabinet', 8, 17), put('bookshelf', 8, 20), put('dogbed', 13, 20)
// dogs
patrol('lapphund', 10, 18, [12,18], [9,18]), asleep('spitz', 13, 20), asleep('yorkie', 1, 20), patrol('yorkie', 9, 3, [5,4], [11,4]), patrol('spitz', 10, 15, [8,14], [11,14])
// pickups
item('cookie', 14, 1), item('cookie', 5, 20), item('coat', 1, 2)
```

### House 5: Rintamamiestalo homestead with yard and sauna building (plans A + B combined)

- **Size:** house about 8 x 7.5 m, 1½ storeys. Yard building up to 40 m², the limit in old Imatra
  town plans [3]. This is a **composite**, not one real drawing.
- **Rooms:** ground floor as in houses 1 and 2; upstairs two rooms and a landing (plan A);
  porch; snowy yard; building with woodshed, dressing room and steam room.
- **Connections:** upstairs → stair lane → hall → ring round the stack → porch → yard →
  dressing room or woodshed.
- **Fire:** the house stack as before, **plus the sauna building's own chimney. Entry: the
  dressing-room fireplace.** Santa lands in the sauna, crosses the yard and enters by the porch.
  Easier alternative: swap it for the kitchen range at (11, 14).
- **Tree:** living room. **Dogs sleep:** yard kennel (spitz), hall (Lapphund), porch and upstairs (yorkies).
- **Furniture:** as houses 1 and 2; yard with kick-sled and birch; benches and stove in the sauna.
- **Changed:** the yard building sits much closer than in reality; woodshed–dressing room door and
  the door between the two upstairs rooms are **(game liberty)**; washing happens in the steam room.
- **Shape:** 17x30, not 22x26. Taller and narrower suits the portrait screen, with a similar area.
- The `_` tiles are the yard: use `stone` until a snow floor exists.

```text
     grid                  furnished
 0   #################     #################
 1   #........#......#     #BB.BB...#....BB#
 2   #........D......#     #BB.BB...D....BB#
 3   #........#......#     #BB.BB...#....BB#
 4   #........#......#     #.......o#..Y...#
 5   ######D###......#     ######D###o.....#
 6   #........D......#     #........D.....x#
 7   #........#......#     #..pp....#.pp...#
 8   #D###############     #D###############
 9   #..#......#.....#     #..#TTSSS.#.BB..#
10   #..#......#.....#     #..#TT....#.BB..#
11   #..#......D.....#     #..#...Y..D.BB..#
12   #..#......#.....#     #..#..bb..#o....#
13   #..#......####D##     #..#......####D##
14   #..#......#,,,,,#     #..#r....o#KKK,,#
15   #..####D###,,,,,#     #..####D###,,,,,#
16   #..#......D,,,,,#     #..#......D,,Z,,#
17   #..D......#,,,,,#     #..D..L...#,,tt,#
18   #..#......#,,,,,#     #..#....pp#,,tt,#
19   #####D###########     #####D###########
20   #......#________#     #g.....#______g_#
21   #......D________#     #.Y....D________#
22   ########________#     ########________#
23   #_______________#     #____________Z__#
24   #_______________#     #_g__________d__#
25   ###D######D######     ###D######D######
26   #.....#,,,,#,,,,#     #....x#FF,,#,,kk#
27   #.....D,,,,D,,,,#     #.....D,,,,D,,,,#
28   #.....#,,,,#,,,,#     #pp...#,,,r#bbbb#
29   #################     #################
```

Starting data (17x30, gifts: 4, floors: `{".":"wood",",":"tile","_":"stone"}`):

```ts
// furniture
rug(5, 11, 4, 3), put('fireplace', 7, 26), put('special', 14, 26), put('coffeetable', 14, 28), put('coffeetable', 12, 28), put('bookshelf', 1, 28),
put('toybox', 5, 26), put('armchair', 10, 28), put('plant', 14, 20), put('plant', 2, 24), put('dogbed', 13, 24), put('plant', 1, 20),
put('bookshelf', 8, 18), put('kitchen', 11, 14), put('table', 13, 17), put('bed', 12, 9), put('cabinet', 11, 12), put('tree', 4, 9),
put('sofa', 6, 9), put('cabinet', 9, 14), put('armchair', 4, 14), put('coffeetable', 6, 12), put('bed', 1, 1), put('bed', 4, 1),
put('cabinet', 8, 4), put('bookshelf', 3, 7), put('bed', 14, 1), put('cabinet', 10, 5), put('bookshelf', 11, 7), put('toybox', 15, 6),
put('dogbed', 2, 21)
// dogs
patrol('spitz', 13, 23, [13,21], [5,24], [13,24]), patrol('lapphund', 6, 17, [8,17], [5,17]), asleep('yorkie', 2, 21), patrol('yorkie', 7, 11, [5,13], [8,13]), awake('yorkie', 12, 4), asleep('spitz', 13, 16)
// pickups
item('cookie', 12, 26), item('cookie', 7, 1), item('coat', 15, 7), item('hat', 2, 26), item('cookie', 15, 18)
```

## 4. Furniture and decor

Furnishing details here are mostly **general knowledge**; stove positions come from the plans.

| Finnish item | Use kind | Look |
|---|---|---|
| Puuhella + leivinuuni (range and bread oven) | `fireplace` | white-plastered brick block, iron range, arched oven mouth, wide hood |
| Pönttöuuni (round metal-clad stove) | `cabinet` for now | tall cylinder in sheet metal, small iron door |
| Kiuas (sauna stove) | `special` | black stove with stones, water bucket and ladle |
| Lauteet (sauna benches) | `coffeetable` | pale slatted bench, low so Santa can jump it |
| Räsymatto (rag rug) | `rug` | long narrow stripes, 2 tiles wide, laid in runs along the floor |
| Keinutuoli / kiikkutuoli (rocking chair; two names for it) | `armchair` | high spindle back on long runners |
| Puusohva (wooden sofa bed) | `sofa` | painted wood, straight back, striped cushion |
| Piironki (chest of drawers) | `bookshelf`, low variant | three drawers, lace cloth, clock and photos on top |
| Long farm table | two `table` side by side | bare planks; benches as `coffeetable` |
| Heteka (iron bed) or side-pull bed | `bed` | tubular ends, crocheted cover |
| Woodpile / log basket | `bookshelf` / `toybox` | split birch |

**New kinds worth adding, most important first**

1. **`stove`** (1x1, solid, tall): the pönttöuuni. Every house has several; it is the clearest
   Finnish sign. Japan and Switzerland could reuse the kind for their own heaters.
2. **`stairs`** (walkable decoration, any size, like `rug`): needed to make the stair lane readable
   in houses 4 and 5. A `solid` variant would replace the bookshelves and cabinets used as stairs
   in houses 1–3.
3. **Floor kind `snow`**: the yard in house 5. Footprints would be a nice extra.
4. Optional: **floor kind `plank`**, wide painted boards (grey, ochre or red-brown), to separate old
   Finnish floors from the plain `wood`. No grid change: only three signs are used per house.

Decor for the walls or ceiling (art only): himmeli over the table, paper star, frost on windows,
wall clock, ryijy rug, enamel buckets.

## 5. Dogs

- **Yorkshire terrier:** in every house. Bed corner, sofa, warm side of the stove, a child's bed.
- **Finnish Spitz (suomenpystykorva):** small red hunting dog, 42–47 cm, that signals game by barking [10].
  Realistic places: porch, hall, yard kennel, woodshed. Best in houses 3 and 5.
- **Finnish Lapphund (suomenlapinkoira):** the most popular native breed, third overall in 2024 with
  1 063 registrations [11]. A family dog with a thick coat, so it picks cool spots: hall, porch, by the door.
- If more breeds are ever added: the Labrador has been the most registered breed in Finland since
  2009 [11], and the Finnish Hound is the other native breed in the top ten [11].

## 6. Christmas in the house

- **Christmas Eve is the main day**, and joulupukki comes that evening. He
  **comes in by the front door and talks with the family**, not down the chimney [12]. The game's
  chimney rule is an import, so a joke would fit ("In Finland I normally use the door").
- **Spruce (kuusi)** is brought in on Christmas Eve or the day before in many homes, some earlier [13].
  Straw ornaments, small flags and candles or candle lights **(general knowledge)**.
- **Joulusauna** on Christmas Eve. Old custom: leave the sauna warm, with something to eat and drink for the
  sauna elf [14]. This is a natural place for a cookie pickup in houses 2 and 5.
- **Rice porridge** with one hidden almond [15]. The Finnish `cookie` pickup could be a porridge bowl with
  cinnamon and a wooden spoon, or a star-shaped prune tart (joulutorttu).
- **Himmeli**, a straw mobile, hangs above the dinner table [15].
- **Candles** are lit on graves on Christmas Eve [14]. Candles or an electric candle arch in the window are
  common too **(general knowledge)**: good light sources for the art.

## 7. Not confirmed

- The large Finnish theses on type-house plans (Tampere, Aalto, Theseus) refused automated reading,
  so I did not see the wartime and post-war series drawings (KYMRO 1944, Arava 1950, bank plans).
  Plan A is a pre-war forerunner; B and C are real houses of the right period.
- House 4's measurements, house 2's main width and all furniture layouts are estimates. The
  room arrangement, doors and stove positions are read from the drawings.
- I found no usable plan for a 1920s classicist house or a 1960s–70s low brick house, so neither is
  included.
- Rakennusperinto.fi and Museovirasto pages with plans did not turn up in searches.

## Sources

1. Wikipedia, Rintamamiestalo: https://fi.wikipedia.org/wiki/Rintamamiestalo
2. Yle, Rintamamiestalo eli "rintsikka": https://yle.fi/a/3-7622147
3. City of Imatra, repair and building guide for rintamamiestalo areas, 14/08: https://www.imatra.fi/sites/default/files/atoms/files/14_08Rintamamiestalot.pdf
4. City of Helsinki, Rakennukset kertovat, PDF pages 30–31 (**plan C**, both floors): https://www.hel.fi/static/rakvv/julkaisut/Rakennukset_kertovat.pdf
5. Kerralla.fi, Rintamamiestalo: https://kerralla.fi/vanhan-talon-remontti/rintamamiestalo/
6. Punainen remonttitupa blog, ground floor of a 1952 house (**plan B**): https://www.lily.fi/blogit/punainen-remonttitupa/pikavisiitti-50-luvun-taloon-alakerta/
7. Risto Känsälä, Sivukamaritupa, Sananjalka (**plan D**, p. 137): https://journal.fi/sananjalka/article/download/86474/45260
8. Kosolan talo, Pohjalaistalon tupa: https://kosolantalo.fi/pohjalaistalon-tupa/
9. Kati Walkeajärvi, thesis, University of Lapland, fig. 4, p. 20 (**plan A**): https://lauda.ulapland.fi/bitstream/handle/10024/64522/Walkeajarvi.Kati.pdf?sequence=1&isAllowed=y
10. Wikipedia, Suomenpystykorva: https://fi.wikipedia.org/wiki/Suomenpystykorva
11. Registrations 2024, read from a search summary, not opened: https://www.verkkouutiset.fi/a/nama-ovat-suosituimmat-koirarodut/ ; 2023 list: https://www.verkkouutiset.fi/a/nama-ovat-suomen-suosituimmat-koirarodut/
12. University of Jyväskylä, Finnish Christmas traditions: https://kesayo.jyu.fi/en/blog/finnish-christmas-traditions
13. Yle on Christmas customs: https://yle.fi/a/20-152734
14. Wikipedia, Christmas in Finland: https://en.wikipedia.org/wiki/Christmas_in_Finland
15. Yle News on himmeli and porridge, read from a search summary, not opened: https://yle.fi/news/3-12236370
