# Switzerland: traditional family houses as game levels

Research for the five Swiss houses. Plans follow measured drawings where they exist; anything
that is a game liberty is marked **[liberty]**. All grids and furniture layouts below were run
through the repo's own `validateLevel` (new furniture mapped to existing footprints): no errors
and no warnings.

How sizes were obtained: J. Hunziker's survey *Das Schweizerhaus* (1900–1914) prints room-by-room
plans. Volume 1 says they are 1:200 unless noted; the later volumes appear to use the same scale
(printed door widths agree), so metres marked "~" are **read off the scans at 1:200, about ±10 %**.
The Engadine drawing has no scale; there the parlour was assumed to be 5 m square.

## 1. What makes a Swiss family home recognisable in plan

1. **Stube and kitchen are a pair, back to back on one fire wall.** The hearth and the stove's
   fire door are in the kitchen; the stove body stands in the panelled Stube, which therefore
   stays smoke-free. This is the most important rule. [S1][S2][S5]
2. **The Stube is the front room**, in the sunny gable corner with a row of windows. The Stube
   is panelled, often with a built-in buffet; bedrooms are plain and unheated. [S1][S2]
3. **The kitchen is behind it, dark and stone-floored.** Until about the 17th century (in poor
   areas the 19th) there was no chimney: smoke rose into the roof. Later came the wide wooden or
   masonry smoke hood. [S1]
4. **You enter by the side, into the kitchen or a small passage, not into the Stube.** Alpine
   timber houses are entered on the eaves side from an open gallery (Laube); the Jura and
   Engadine houses through a big hall that is also the wagon entrance. [S2][S5][S6]
5. **Rooms open into each other.** Except in the Engadine, there is hardly any corridor. A narrow
   second parlour (Nebenstube, Stübli) sits next to the Stube and shares its stove.
6. **Humans and cows under one roof** in the Bernese Midlands, Jura, Engadine and part of the
   Oberland (multi-purpose house). In the German-speaking Valais the barn, granary and house are
   separate buildings. [S1][S3][S5]
7. **Storeys:** masonry cellar, living floor, bedrooms (Gaden) above, hay in the roof. All the
   recognisable rooms are on the living floor.

Regional materials: log-built Stube on a stone base (Alps), stone kitchen part plus timber living
part (Valais), thick stone shell around a timber Stube (Engadine, Jura), post-and-plank with a
huge roof (Bernese Midlands).

### Layout rules for the level designer

- **Draw the Stube directly NORTH (above) the kitchen.** The engine needs the two tiles below the
  fireplace free, so the hearth backs onto the kitchen's north wall, and the Kachelofen stands on
  the other side of the same wall, in the Stube. Santa lands in the kitchen; the tree is one
  wall away, but the door is off to the side. All plans are turned so that this works.
- **Fireplace = always the kitchen hearth, never in the Stube.** Tree = always in the Stube.
- **At least two ways between Stube and kitchen**, otherwise a dog in the door is unfair. The
  real houses often have only one; added doors are marked.
- Stone floor in kitchen and hall, wood in the Stube, straw in the barn. The floor alone should
  tell the player which part of the house he is in.
- No long symmetrical corridors, no modern hall in the middle, no carpeted parlour.

## 2–3. The five houses

| # | House | Region | Real footprint (living floor) | Grid | New idea for the player |
|---|---|---|---|---|---|
| 1 | Walliserhaus | Goms, Valais | ~10.5 x 7.5 m | 12 x 14 | One small ring of four rooms |
| 2 | Oberland chalet | Frutigen/Simmental | ~13 x 14 m plus gallery | 16 x 17 | The outside gallery (Laube) as a bypass |
| 3 | Jura farmhouse | La Chaux-de-Fonds | ~19.5 x 16 m | 19 x 19 | Chimney above a room you can run around in |
| 4 | Engadinerhaus | Lower Engadine | ~14.5 x 24 m (estimate) | 18 x 24 | The Sulèr, one huge hall every room opens onto |
| 5 | Berner Bauernhaus | Emmental | ~13 x 22 m, wider with sheds | 22 x 26 | Bands: parlours, kitchen, threshing floor, two stables |

House 2 is a little larger than a linear size curve would give; the Laube needs the width.
Interior walls cost a full tile in the grid, so rooms are drawn slightly larger than life where
a chase needs space.

**Left out on purpose:** the *Appenzell house* has Stube and Nebenstube behind the window front
and the kitchen next to them, with the barn at right angles [S7][S8]: a lovely facade, but in
plan it repeats house 2. The *Ticino stone house* is a narrow tower with the kitchen below and
bedrooms above [S1], which is one small room per floor on a flat grid. Both would suit the
rooftop scene or a bonus house.

**How to read the plans.** Left: the grid to paste. Right: the same plan furnished, row number
at the end. `F` fireplace (kitchen hearth, 2x1) · `S` Kachelofen (2x2, new) · `T` tree (2x2) ·
`t` table (2x2) · `B` buffet/bookshelf (2x1) · `c` cabinet, chest or painted wardrobe (1x1) ·
`K` kitchen counter (3x1) · `b` bed (2x3) · `x` special (2x1) · `h` hay bale (1x1 low, new) ·
`w` cow (2x1, new) · `o` dog bed · `l` lamp · `a` armchair · digits = dogs, listed below.
Dog beds under a dog show the digit.

Floors: `.` stone (kitchen, hall) and `,` wood (parlours, bedrooms) in every house. `_` is `wood`
in house 2 (Laube), `stone` in house 3 and new `straw` in houses 4 and 5 (use `wood` until it exists).

**Multi-storey houses: recommendation.** Show **only the living floor**, plus the barn where it
is on the same level. Reasons: (a) Stube, kitchen, stove, hearth and tree are all on that floor;
(b) the upper floor repeats the rooms below as plain bedrooms; (c) two storeys side by side would
break the outline of the house, which is what makes the types different; (d) a stair doorway is a
one-tile dead end in a chase. Suggest the upstairs with a stair graphic against a wall. The one
candidate for a side-by-side plan is the Engadine house, whose lower level (Cuort, stable,
cellars) mirrors the upper one [S6]; keep that as an idea for a bonus level.

### House 1: Walliserhaus (Goms, Upper Valais, 16th–18th c.)

- **Model:** house at Blitzingen, Hunziker vol. 1, fig. 177 (drawn with its furniture). The next
  village has the same plan with a woodshed added. [S2]
- **Storeys:** masonry cellar, store floor, **living floor**, upper rooms, roof; up to six levels.
  Usually a masonry kitchen part behind a dark log-built living part. Barn separate.
- **Rooms:** Stube ~6 x 5 m; Stübji (small parlour with beds) ~3 x 3; Hausgang (half cross
  passage) ~3 x 1; kitchen ~3 x 3; Kammer ~6 x 2.5.
- **Connections:** outside stair, Hausgang, then kitchen or Stube; Kammer behind the Stube.
- **Fire:** hearth in the kitchen, soapstone stove (Giltsteinofen) in the Stube corner beside it.
  Soapstone, not tiles, is typical here [S9]: draw it as a grey-green stone block with a carved
  coat of arms or year.
- **Tree and gifts:** Stube, window corner. **Dog:** Kammer or in front of the stove.
- **Furniture:** table by the windows, corner bench, tall cupboard, beds even in the Stube.

```text
############   ############  0
#,,,#,,,,,,#   #bb.#lBB.TT#  1
#,,,#,,,,,,#   #bb.#....TT#  2
#,,,D,,,,,,#   #bb.D......#  3
###D#,,,,,,#   ###D#......#  4
#...D,,,,,,#   #...D....tt#  5
#...#,,,,,,#   #..2#SS..tt#  6
#...#,,,,,,#   #c..#SS....#  7
##D######D##   ##D######D##  8
#.....#,,,,#   #...FF#c...#  9
#.....#,,,,#   #.....#..bb#  10
#.....D,,,,#   #.....D..bb#  11
#.....#,,,,#   #c.KKK#.1bb#  12
############   ############  13
```

Deviations: the depth is stretched (7.5 m drawn as 12 tiles); the hearth is turned to face down,
in the corner next to the stove; the door kitchen–Kammer is a **[liberty]** that closes the ring.

### House 2: Bernese Oberland chalet (Frutigen/Simmental, 16th–18th c.)

- **Model:** Frutigen, dated 1557 (Hunziker vol. 7, fig. 127b), checked against Reckenthal
  (fig. 128b) and Mannried near Zweisimmen (fig. 153). [S2]
- **Storeys:** masonry cellar, log-built living floor, bedrooms under a wide low roof. In the
  Kander valley stable, barn and home can share one roof; Ballenberg's Adelboden house of 1698
  is the show example [S3]. Other examples have the barn behind; it is left out here.
- **Rooms:** two Stuben side by side in the gable front, ~5.8 x 6 and ~7 x 6 m at Frutigen, ~4 x 4
  and 5 x 4 m at Mannried; the kitchen across the full width behind, ~4 m deep, narrowing under
  the smoke hood; a Stübli and a store (meat store at Frutigen, milk room elsewhere) on either side
  of the hood.
- **Connections:** entrance from the **Laube** (side gallery) straight into the kitchen; each
  Stube has its own door from the kitchen.
- **Fire:** hearth in the middle of the wall between kitchen and Stuben; the stove straddles the
  partition so that one fire warms both parlours. An old hearth and oven sit at the back.
- **Tree and gifts:** the big Stube. **Dogs:** by the kitchen hearth; on the Laube.
- **Furniture:** long table and corner bench, buffet, painted wardrobe, cowbells on the Laube beam.

```text
################   ################  0
#__#,,,,,,#,,,,#   #h.#ttBBTT#c.bb#  1
#__#,,,,,,#,,,,#   #..#tt..TT#..bb#  2
#__#,,,,,,D,,,,#   #..#......D..bb#  3
#__#,,,,,,#,,,,#   #..#......#.3..#  4
#__D,,,,,,#,,,,#   #..D....SS#....#  5
#__#,,,,,,#,,,,#   #..#....SS#xx.l#  6
####D#######D###   ####D#######D###  7
#__#...........#   #..#....FF....1#  8
#__D...........#   #..D...........#  9
#__#...........#   #..#...........#  10
#__###D#...#D###   #..###D#...#D###  11
#__#,,,#...#...#   #..#...#...#...#  12
#__#,,,#...#...#   #.2#bb.#...#...#  13
#__#,,,#...#...#   #..#bb.#...#...#  14
#__#,,,#...#...#   #c.#bb.#KKK#c.c#  15
################   ################  16
```

Rows 1–6 Stube and Nebenstube, 8–10 kitchen, below them Stübli, hood bay and store; `_` on the
left is the Laube. Deviations: the stove stands in the Stube against the partition instead of
straddling it; the doors Laube–Stube and Stube–Nebenstube are **[liberty]** (the first avoids a
dead-end gallery; a parlour-to-parlour door does occur at Reckenthal).

### House 3: Jura farmhouse (Neuchâtel mountains, 16th–17th c.)

- **Model:** Joux-dessus above La Chaux-de-Fonds, dated 1546 (Hunziker vol. 4, fig. 57) [S2].
  Ballenberg's La Chaux-de-Fonds house (1617) is a close relative [S4]. The gable farm is
  described as almost square, a dozen metres a side, split lengthwise into home, cart hall and
  stable, with the hay above [S5].
- **Rooms:** poêle (heated parlour) ~8.5 x 4.5 m; kitchen ~10 x 5.5; chambre ~4 x 5; cave (cellar
  or larder) ~4.5 x 5; remise (cart hall) ~3.5 x 13; stable ~3 x 13; entrance hall ~9.5 x 2.5.
- **Connections:** arched door, entrance hall (devant-huis), and from there everything: kitchen,
  cart hall, stable. The kitchen is the hub of the home and has hardly any window.
- **Fire:** the special one. A **pyramid-shaped board chimney covers the kitchen like a funnel**;
  a large one just across the French border measured 7 x 8 m at the base, with flaps on top that
  open to let in light. At Ballenberg one chimney served three fires: hearth, bread oven and
  stove. [S2][S4]
- **Tree and gifts:** the poêle. **Dogs:** cart hall and entrance hall.
- **Furniture:** clockmaker's bench by the window (this is watchmaking country), box bed, chests,
  hams hanging in the smoke.

```text
###################   ###################  0
#,,,#.....#___#___#   #bb.#cBB.c#hhh#.ww#  1
#,,,#.....#___#___#   #bb.#..3..#h..#...#  2
#,,,#.....#___#___#   #bb.#.....#...#.ww#  3
#,,,#.....#___#___#   #...#.....#...#...#  4
##D####D###___#___#   ##D####D###...#.ww#  5
#.........#___#___#   #..KKK....#.1.#...#  6
#.........#___#___#   #.........#...#...#  7
#.........D___D___#   #...FF....D...D...#  8
#.........#___#___#   #.........#...#...#  9
#.........#___#___#   #.........#...#..h#  10
#.........#___#___#   #c...xx...#...#...#  11
###D#####D##D###D##   ###D#####D##D###D##  12
#,,,,,,,#.........#   #TT..SS.#.........#  13
#,,,,,,,#.........#   #TT..SS.#...4.....#  14
#,,,,,,,D.........#   #.......D.........#  15
#,,,,,,,#.........#   #....tt.#.........#  16
#,,,,,,,#.........#   #aBB.ttl#.2..BB..c#  17
###################   ###################  18
```

Rows 1–4 chambre and cave; 6–11 kitchen; 13–17 poêle and entrance hall; `_` cart hall and
stable. Design idea: the hearth stands **free in the middle** under the chimney, so Santa can run
rings around it. Free-standing hearths are documented in other old Swiss kitchens (Mannried,
Risiegg), not on this plan **[liberty]**. Here the stove touches the kitchen wall but not the
hearth. The door poêle–entrance hall is a **[liberty]**; the small pig pen beside the cart hall
is merged into it. Art: a shaft of moonlight falling on the hearth.

### House 4: Engadinerhaus (Lower Engadine, 17th c.)

- **Model:** ground-floor drawing on Wikimedia Commons, the exploded view of a house in Lavin in
  the Graubünden atlas, and the Guarda description. [S5][S6][S10]
- **Storeys:** lower level Cuort (covered yard), stable, cellars; **main floor**; bedroom above
  the Stüva and store rooms. Very thick white walls with sgraffito, funnel-shaped windows.
- **Rooms:** Stüva ~5 x 5 m; Chadafö (kitchen) ~3.5 x 5; Chamineda (larder) ~3 x 5; **Sulèr**
  ~7 x 12; hay barn ~9.5 x 11.
- **Connections:** the arched gate is large enough for a hay wagon, which drives through the
  Sulèr into the barn behind it. Stüva, kitchen and larder lie in a row along one side, each with
  a door onto the Sulèr.
- **Fire:** hearth in the vaulted, soot-black kitchen; the masonry stove in the Stüva is fed
  through the wall, next to a serving hatch. A steep little stair behind the stove leads to the
  bedroom.
- **Tree and gifts:** Stüva, panelled in Swiss stone pine (Arve). **Dogs:** the Sulèr, on the
  cool stone by the gate; the barn.
- **Furniture:** Stüva: folding table by the stove, buffet between door and window wall. Kitchen:
  table and dish cupboard only. Larder: chests, food hung from ceiling rods. Sulèr: sledges,
  carts, a bench by the gate.

```text
##################   ##################  0
#,,,,,,#.........#   #ttBBTT#.BB.....c#  1
#,,,,,,#.........#   #tt..TT#.........#  2
#,,,,,,D.........#   #......D.........#  3
#,,,,,,#.........#   #..SS3.#........c#  4
#,,,,,,#.........#   #..SS..#l......1.#  5
#D######.........#   #D######.........#  6
#......#.........#   #..FF..#.....tt..#  7
#......D.........#   #......D.....tt..#  8
#......#.........#   #......#.........#  9
#......#.........#   #c..KKK#xx.......#  10
##D#####.........#   ##D#####.........#  11
#......#.........#   #...tt.#....2....#  12
#......#.........#   #.4.tt.#.........#  13
#......D.........#   #......D.......BB#  14
#......#.........#   #c.c.BB#........c#  15
###########...####   ###########...####  16
#________________#   #hh..............#  17
#________________#   #hhh...........hh#  18
#________________#   #.........5.....h#  19
#________________#   #....hhhh........#  20
#________________#   #.............hh.#  21
#________________#   #hh.............h#  22
##################   ##################  23
```

The wagon gate is at the top of the Sulèr (north wall, cols 11–13): draw it as a closed arched
double door. Row 16 is an **open arch, not a `D`**, because three `D` tiles in a row fail the
validator. Deviations: doors Stüva–kitchen (replacing the serving hatch) and kitchen–larder are
**[liberty]**; they turn a comb plan into loops. Keep the Sulèr nearly empty: its size is the point.

### House 5: Berner Bauernhaus (Emmental and Midlands, 16th–18th c.)

- **Model:** Hasle near Burgdorf (Hunziker vol. 5, fig. 258a), checked against Risiegg near
  Trubschachen, 1556 (fig. 255a) [S2] and Ballenberg's Madiswil house of 1709, about 20 m long
  and built for two families around a shared kitchen [S4][S11].
- **Storeys:** ground floor; bedrooms (Gaden) reached by the Laube; an enormous hay loft with a
  ramp for wagons, all under one roof that nearly reaches the ground.
- **Rooms, front to back:** Stube ~4.5 x 4, Stübli ~4.5 x 3, second Stube ~4.5 x 3, second Stübli
  ~4.5 x 3 m; kitchen the full width of the house, ~10 x 4; Tenn (threshing floor) ~10 x 3.5; horse
  stable ~10 x 4; feed passage ~10 x 2.5; cow stable ~10 x 4; Schopf (open shed) ~3 m wide under the
  eaves along both sides.
- **Connections:** kitchen doors on both eaves sides; parlours open from the kitchen; the barn
  bands are entered from the Schopf.
- **Fire:** one long fire wall with hearths on the kitchen side and stoves on the parlour side.
  The kitchen was open to the roof, with sausages and hams hanging in the smoke. The two hearths
  belong to the two families; at Eggiwil they stood for the old and the young couple. [S4]
- **Tree and gifts:** first Stube. **Dogs:** Bernese in the Schopf by the kitchen door, the
  classic farm-dog spot.
- **Furniture:** corner bench with table, buffet, stove with bench (Chunscht), painted wardrobes;
  threshing flails, cheese kettle, harness, cows in rows.

```text
######################   ######################  0
#,,,,,#,,,,#,,,,#,,,,#   #TT.tt#c.4.#tt.l#..bb#  1
#,,,,,#,,,,#,,,,D,,,,#   #TT.tt#....#tt..D..bb#  2
#,,,,,D,,,,#,,,,#,,,,#   #.....D..bb#....#..bb#  3
#,,,,,#,,,,#,,,,#,,,,#   #...SS#..bb#SS..#....#  4
#,,,,,#,,,,#,,,,#,,,,#   #...SS#..bb#SS..#c...#  5
##D###########D####D##   ##D###########D####D##  6
#...............#....#   #c..FF.....KKK..#....#  7
#...............D....#   #...............D.1..#  8
#...............#....#   #.......tt...5..#....#  9
#...............#....#   #BB.....tt.....c#....#  10
#####D######D####....#   #####D######D####..BB#  11
#_______________#....#   #hh....xx.....hh#....#  12
#_______________D....#   #h......2.......D....#  13
#_______________#....#   #...............#....#  14
###D########D####....#   ###D########D####...c#  15
#_______________#....#   #ww..ww..ww.....#....#  16
#_______________D....#   #...............D....#  17
#_______________#....#   #.....3.......h.#.7..#  18
#######D#########....#   #######D#########....#  19
#_______________#....#   #...............#..hh#  20
#_______________#....#   #.hhh.....hhh...#....#  21
#_______________D....#   #.......6.......D....#  22
#_______________#....#   #...............#....#  23
#_______________#....#   #ww.ww...ww.ww..#...c#  24
######################   ######################  25
```

Rows 1–5 parlours; 7–10 kitchen; 12–14 Tenn; 16–18 horse stable; 20–24 cow stable with the feed
passage merged into it; right-hand strip from row 7: Schopf. Deviations: only one Schopf is drawn;
the inner doors kitchen–Tenn–stable–stable and Stübli–Schopf are **[liberty]** (Hasle shows
none, Risiegg has doors through a cross passage). The Schopf is the long bypass that gets Santa
out of any band.

## 4. Furniture and decor

| Swiss item | Use existing kind | Note |
|---|---|---|
| Eckbank, table, Stabelle chairs | `table`, Swiss variant | L-shaped bench on two sides, heart-hole chair backs |
| Buffet (pewter, washbasin niche) | `bookshelf` | in every Stube |
| Painted wardrobe or chest | `cabinet` | blue-green with flowers; plain dark wood in the Valais |
| Hearth with kettle on a swing arm | `fireplace` | wide smoke hood instead of a mantelpiece; Santa's way in |
| Cheese kettle | `special`, variant 1 | houses 3 and 5 |
| Wall clock | `special`, variant 0 | the **cuckoo clock is from the Black Forest**; the chalet-shaped case is the Swiss contribution, with roots in Brienz [S12]. Keep the owner-friendly icon, draw it as a little chalet |
| Clockmaker's bench, hay sledge | `special`, variants 2 and 3 | houses 3 and 4 |
| Sink stone, dresser, bread oven | `kitchen` | no modern units |
| Cowbells on painted straps | wall decor | jingle when Santa jumps nearby: a natural noise trap |
| Plaid duvet, high wooden bed | `bed` | short and high |

Avoid `sofa` and `coffeetable`: they are not part of these rooms. `armchair` only as a
grandfather chair by the stove.

**New kinds worth adding, in order of value**

1. **`stove`, 2x2 solid**: Kachelofen with a bench around it. Variants: green tiles
   (Bern/Oberland), white-blue (Jura), grey soapstone (Valais), whitewashed masonry (Engadine).
   Needs a warm light pool. Nothing else says "Swiss" as clearly.
2. **Floor `straw`**: barn floor. Without it houses 3–5 do not read as farmhouses. In house 3
   the barn uses `stone` so that it works today.
3. **`hay`, 1x1 low**: bale Santa can jump over and big dogs must go round. (`toybox` is a
   working stand-in.)
4. **`cow`, 2x1 solid**: lying cow with a bell, chewing. (`bookshelf` footprint.)

## 5. Dogs

The four Sennenhund breeds were all-round farm dogs: guarding house and herd, driving cattle, and
in the two big breeds pulling carts. [S13]

| Breed | Where in the house | In the game |
|---|---|---|
| Bernese mountain dog | Schopf, kitchen door, Laube (Bern) | exists: `bernese` |
| St Bernard | entrance hall, Sulèr. Bred at the Great St Bernard hospice on the Valais border, first dogs 1660–70 [S14] | exists: `stbernard` |
| Appenzeller ("Bläss") | yard and cart hall; loud, quick cattle driver | **suggested new breed**, a barking herder that circles Santa |
| Entlebucher | barn; the smallest of the four | stand-in: `appenzeller`, smaller |
| Greater Swiss | horse stable, cart dog | stand-in: `bernese` |
| Yorkshire terrier | Stube, by the stove or on the bed | `yorkie`, every house (owner's wish, not Swiss tradition) |

Dog placement here is an inference from the breeds' work, not from a source. In the 18th century a
farm dog would sleep in the barn or by the door, so **big dogs belong in kitchen, hall and barn,
yorkies in the Stube**. That also plays well: the giants guard the route, the terriers the tree.

Dogs in the plans:

- House 1: 1 bernese, 2 yorkie
- House 2: 1 stbernard, 2 bernese, 3 yorkie
- House 3: 1 appenzeller, 2 stbernard, 3 yorkie, 4 bernese
- House 4: 1 stbernard, 2 bernese, 3 yorkie, 4 yorkie, 5 entlebucher
- House 5: 1 bernese, 2 stbernard, 3 greaterswiss, 4 yorkie, 5 yorkie, 6 bernese, 7 appenzeller

## 6. Christmas

- **6 December: Samichlaus** comes with dark-clad **Schmutzli**, a sack of mandarins, nuts,
  gingerbread and chocolate; children recite a verse. A sweet bread man, the Grittibänz, is baked. [S15][S16]
- **24 December: the Christkind** brings the presents in German-speaking Switzerland, unseen.
  Families often keep the tree hidden until the evening, and an adult secretly rings a small bell
  as the sign that it has come. [S15][S17]
- Customs differed by region: Protestant areas mostly gave presents at New Year, Ticino at
  Epiphany, until the 19th century or later. [S15]
- **The tree** is a real fir, still often lit with real wax candles, with a bucket of water
  nearby. Draw candle flames, not coloured bulbs. [S17][S18]
- **Guetzli:** Mailänderli, Brunsli, Zimtsterne, Spitzbuben, Chräbeli. Use a tin of these as the
  Swiss cookie pickup. [S18]

**How the game's Santa fits.** He is the "other" gift-bringer and arrives on the Christkind's
night, so the house joke writes itself: the family expects the Christkind and must not see him.
Suggested touches: the little bell rings when the last gift is placed; Schmutzli's twig broom
leans in a corner; an 1890s memory quoted by the National Museum has children peeping through a
**hatch above the stove** to catch a glimpse of the Christkind [S15], which gives a perfect
background gag (two pairs of eyes above the Kachelofen). The wide kitchen chimney is the one
route in old Swiss houses that a man in a red coat would really fit through.

## Sources

- [S1] Historisches Lexikon der Schweiz, farmhouse article: https://hls-dhs-dss.ch/articles/010998/2020-06-03/
- [S2] J. Hunziker, *Das Schweizerhaus*, scans with plans: vol. 1 Valais https://archive.org/details/dasschweizerhaus01hunz (p. 161) · vol. 4 Jura https://archive.org/details/dasschweizerhaus04hunz (pp. 52–57) · vol. 5 Bern https://archive.org/details/dasschweizerhaus05hunz (pp. 166–170) · vol. 7 Oberland https://archive.org/details/dasschweizerhaus07hunz (pp. 112–115, 142)
- [S3] Ballenberg, Adelboden house: https://ballenberg.ch/en/guide/theme-zones/bernese-oberland/1011
- [S4] Ballenberg, La Chaux-de-Fonds https://ballenberg.ch/en/guide/theme-zones/jura/111 · Madiswil https://ballenberg.ch/en/guide/theme-zones/bernese-midlands/321/ · Eggiwil https://ballenberg.ch/en/guide/theme-zones/bernese-midlands/351/
- [S5] Jura: F. Chiffelle 1971 https://gh.copernicus.org/articles/26/187/1971/gh-26-187-1971.pdf · Engadine and Graubünden: atlas, "Haus- und Stallbauten" https://kulturforschung.ch/storage/atlasgr/seiten/08_haus--und-stallbauten.pdf
- [S6] Wikipedia (de), Engadinerhaus https://de.wikipedia.org/wiki/Engadinerhaus · plans by Muramatsu42, CC BY-SA 3.0: https://commons.wikimedia.org/wiki/File:Engadiner_Bauernhaus_Grundriss_Erdgeschoss.jpg and https://commons.wikimedia.org/wiki/File:Engadiner_Bauernhaus_Grundriss_Untergeschoss.jpg (reference only, not copied)
- [S7] Heritage office Appenzell Ausserrhoden, house forms: https://ar.ch/fileadmin/user_upload/Departement_Bildung_Kultur/Amt_fuer_Kultur/Denkmalpflege/Dokumente/Recherche/Recherche_Formen-des-Appenzellerhauses.pdf
- [S8] Appenzeller Magazin on the classic room division (search summary only): https://cdn.swiss-arc.ch/assets/doc/3a2fc256-1ff1-4a72-b97f-99bdf4bd176b/publikation-appenzeller-magazin.pdf
- [S9] HLS, stoves: https://hls-dhs-dss.ch/de/articles/014003/2015-02-23/
- [S10] Institut für Kulturforschung Graubünden, house in Guarda: https://atom.kulturforschung.ch/uploads/r/institut-f-r-kulturforschung-graub-nden-2/1/2/3/12377590f64903fb9d83c8eb3a9fdb8d85616901d4f38a820611c02c48887a86/Engadinerhaus_in_Guarda.pdf
- [S11] Ballenberg, Madiswil (length, search summary only): https://ballenberg.ch/en/321
- [S12] https://en.wikipedia.org/wiki/Cuckoo_clock
- [S13] https://en.wikipedia.org/wiki/Swiss_mountain_dog · https://en.wikipedia.org/wiki/Appenzeller_Sennenhund
- [S14] https://en.wikipedia.org/wiki/St._Bernard_(dog_breed)
- [S15] Swiss National Museum blog: https://blog.nationalmuseum.ch/en/2019/12/christkind-or-samichlaus/
- [S16] https://www.aboutswitzerland.eda.admin.ch/en/winter-festivals-and-customs
- [S17] Search summaries only: https://www.newlyswissed.com/swiss-christmas-traditions · https://www.newlyswissed.com/christmas-in-switzerland-ultimate-guide
- [S18] Fire-prevention advice for candle-lit trees, Guetzli names (search summary only): https://www.presseportal.ch/de/pm/100002394/100944351 · https://www.plattformj.ch/artikel/90513/

**Not confirmed:** scale of Hunziker volumes 4, 5 and 7 (assumed 1:200); true size of the
Engadine example; Ballenberg's own measured plans (the University of Bern repository answered
503); the bucket of water beside the tree and Schmutzli's broom (common knowledge, no source read);
stove tile colours by region; where dogs slept.
