# Japan: traditional family house layouts

Layout study for the five Japanese houses. Everything here is a proposal for `src/levels/japan.ts`; no code was changed.
"Mat" means one tatami mat. Statements marked **(inferred)** are my reading of a drawing or a design choice, not something a source says.

## Short answers

- **Can Santa come in by a balcony?** Yes, but only the 20th-century house (house 3) has one that fits. A second-floor railed veranda or a laundry-drying platform (*monohoshi-dai*) is right there. A farmhouse, a samurai house and a gasshō house have none. Kyoto-type townhouses could have a rooftop drying platform, which makes a good landing spot for the sleigh, but the way down into the house is the smoke opening over the kitchen range.
- **There is no chimney** in any of the traditional types. JAANUS says the chimney came from the West only in the 19th century; until then smoke left through a roof louvre, the *kemuridashi* [1].
- **Five houses, five shapes:** open three-room farmhouse, eel's-bed townhouse, two-storey corridor house, samurai house with veranda and garden, giant gasshō farmhouse.
- **One floor rule for all five:** `_` = earth at ground level (doma, passage, garden), `.` = raised boards, `,` = tatami. The player always sees where the raised floor starts.

## 1. What makes the Japanese home recognisable in plan

**Raised floor against earth floor.** The house is two zones. The *doma* is an earth-floored work and entrance area; the living part is a timber floor about 50 cm higher [2]. Shoes come off at the edge. This border, not a wall, is the strongest line in the plan. In the Kitamura farmhouse it is open, with only posts on it [3].

**Tatami module.** One mat is about 0.9 x 1.8 m, and buildings follow multiples of 90 cm [4]. Real sizes vary by region: Kyoto mats are 0.955 x 1.91 m, Nagoya mats 0.91 x 1.82 m, Tokyo mats 0.88 x 1.76 m [5][6]. One *ken* is about 1.8 m [7]. With one tile = half a mat, room sizes come out exactly:

| Room | Real size (0.91 x 1.82 m mats) | Tiles |
|---|---|---|
| 4.5 mats | 2.73 x 2.73 m | 3 x 3 |
| 6 mats | 2.73 x 3.64 m | 3 x 4 |
| 8 mats | 3.64 x 3.64 m | 4 x 4 |
| 10 mats | 3.64 x 4.55 m | 4 x 5 |

**Sliding partitions, not doors.** Rooms are divided by *fusuma* (opaque) and *shōji* (paper and lattice), so rooms join up and split at will [2][4]. Rooms open straight into each other. Real swing doors belong only to the Western parlour of house 3.

**Circulation.** Older houses have no corridor: you walk through rooms. The alternatives are the earth passage (townhouse), the veranda along the garden side (*engawa*, commonly 1–1.3 m wide [8]), and from the late Meiji period the inner corridor (*naka-rōka*) [9].

**Entrance.** Farmhouse: straight into the doma. Better houses have two or more entrances by rank: a formal one for guests and a side one for the family [10]. The *genkan* is the step-up place where shoes come off.

**Hearth and smoke.** The *irori* is a square sunken hearth in the board floor of the main room; the *kamado* (Kyoto: *kudo*) is a clay range in the doma. Smoke rises through the open roof and leaves by a gable opening, a little roofed turret on the ridge, or a dormer-like louvre in the roof slope. Lofts need slatted floors to let it pass [1][11].

**Closets and altars.** Bedding goes into *oshiire* closets by day, so sleeping rooms are nearly empty. The guest room (*zashiki*) has the *tokonoma* alcove. The Buddhist altar (*butsudan*) has its own room or niche. The small Shinto shelf (*kamidana*) sits high on a wall, so it is wall decor, not a floor item.

**Storeys.** Farmhouses and samurai houses: one living floor. Gasshō: one living floor under a huge multi-level work loft [12]. Townhouse: one, one and a half or two storeys [13]. Corridor house: one or two.

## 2. Santa's way in: balcony or smoke vent?

| Candidate | What it is | Where it is authentic | As a game entry |
|---|---|---|---|
| **Smoke vent** (*kemuridashi*) over irori or kamado | Louvred opening in the roof, straight above the fire area [1][11] | Farmhouses, townhouses, kitchens of upper-class houses, temples [1] | Best match to the chimney rule: comes from the roof, lands at a hearth, goes back up the same way |
| **Rooftop drying platform** (*monohoshi-dai*) | Railed timber deck on a townhouse roof, for drying washing and airing bedding, in dense parts of big Edo-period cities [14] | Townhouses. JAANUS does not mention farmhouses or samurai houses | Good sleigh landing. It is outside, so it needs a second step into the house |
| **Second-floor veranda or balcony** (*beranda*) | Upstairs outdoor strip. Balconied Western houses appear in the port settlements around the 1860s, and the veranda stayed a mark of Western style into the Meiji 20s (about 1887–96) [15]. A 1910 pattern-book house has railed verandas along its upstairs rooms [9] | Houses from about 1900 on | Very good for house 3: every Japanese player knows it |
| **Engawa** | Ground-floor board strip between rooms and garden [8] | Farmhouse, samurai house, corridor house | The most natural *human* way in, but at ground level, so it breaks the rooftop scene. Use it as play space and dog patrol route |

**Recommendation per house**

| House | Entry and exit | Runner-up | Balcony? |
|---|---|---|---|
| 1 Farmhouse | Smoke vent, down to the **irori** | Doma door | None |
| 2 Kyoto townhouse | Smoke opening at the top of the *hibukuro*, down to the **kudo range** | Land on a monohoshi-dai, then go through the opening | Drying platform: yes, as rooftop scenery |
| 3 Corridor house | **Upstairs balcony / drying deck** | Bathroom window | **Yes: this is the balcony house** |
| 4 Samurai house | Smoke vent over the kitchen, down to the **kamado** | Engawa from the garden | None |
| 5 Gasshō house | Gable window or roof dormer, through the slatted loft, down to the **irori** | Doma entrance | None |

Notes:
- The townhouse range stands under the *hibukuro*, a tall open shaft over the passage made to carry smoke and sparks, with skylights and high windows [16]. JAANUS also places a smoke vent at the top of a hibukuro [17] (there for post-town inns).
- JAANUS lists service buildings of upper-class residences among the places with a kemuridashi [1]. That is the basis for house 4. I found no record of the vent in one named samurai house.
- Gasshō: loft floors were loosely spaced slats so hearth smoke could pass up [12]. A published drawing of a Shirakawa-gō house shows a dormer in the roof slope and windows in the gable [18].
- Modern Japanese parents face the same question. One family told their daughter that Santa comes up through the under-floor storage hatch [19]. Good joke for a loading tip.

**In the engine.** All entries can stay `fireplace` (2x1, both tiles below it free, entry and exit). Only the picture changes by `variant`: 0 = irori with a hanging kettle hook and a shaft of moonlight, 1 = clay range with moonlight, 2 = balcony with laundry pole and railing. The rooftop card should then show a thatched vent, a tiled roof with skylight or a drying deck instead of a brick chimney.

## 3. The five houses

How to read the plans:
- The first grid is ready for `LevelDef.grid`. The second is the same grid with furniture letters on it.
- `D` = one sliding panel open. A gap of two or more floor tiles = panels pushed wide open.
- Floors: `'.': 'wood', ',': 'tatami', '_': 'stone'` (later `'earth'`, see section 4).
- Letters: **E** entry/exit (`fireplace`), **T** tree, **K** `kitchen`, **B** futon (`bed`), **t** kotatsu or table (`table`), **c** low table or spare irori (`coffeetable`), **S** `special`, **b** `bookshelf`, **o** `cabinet`, **s** `sofa`, **a** `armchair`, **p** `plant`, **l** `lamp`, **x** `toybox`, **z** dog's sleeping place (`dogbed`).
- All five passed the repo's own `validateLevel` with no errors or warnings, with the marked furniture and one sleeping dog on each `z` used for the test. Cookies, clothes, gifts and patrols are left to the level author.
- Scale is one tile = half a mat inside rooms. Walls take a full tile, so outer sizes come out larger than in reality, and some long rooms are shortened.

| House | Type | Grid | Storeys drawn |
|---|---|---|---|
| 1 | Three-room farmhouse | 12 x 16 | 1 |
| 2 | Kyoto townhouse | 10 x 22 | ground floor |
| 3 | Corridor house | 17 x 23 | 2, stacked |
| 4 | Samurai house | 20 x 22 | 1 |
| 5 | Gasshō farmhouse | 18 x 28 | living floor only |

### House 1: Three-room farmhouse (*hiroma-gata mimadori minka*)

- **Region, era:** eastern Japan, 17th–18th century. Model: Kitamura house, 1687, from Hadano (Kanagawa), now in the Nihon Minka-en museum in Kawasaki [3]. JAANUS calls the plan one of the most widespread among surviving farmhouses [20].
- **Real size:** about 14 x 8–9 m, one storey **(inferred** by counting post bays in the published plan at 1.82 m; the source gives no dimensions**)**.
- **Rooms:** doma about 6 x 7 m; *hiroma* living room with irori, boards, 3 x 4 ken (as big as 24 mats); *zashiki* guest room 8 mats; *nando* sleeping room 8 mats, closets behind it; engawa along the front [3].
- **How they connect:** doma → hiroma (open edge with posts) → zashiki in front, nando behind. Everything passes through the hiroma. The engawa links zashiki and hiroma a second time.
- **Later form:** splitting the hiroma in two gives the famous four-room "rice-field" plan (*yomadori*, *ta-no-ji*). It was long thought to be the original farmhouse plan, but research after the war showed the three-room plan came first in many areas [20]. The four-room plan is a ready variant: add a wall row across the hiroma.
- **Entry:** smoke vent above the irori.
- **Tree:** zashiki, the best room. **Dogs:** doma, by the woodpile.
- **Furniture:** doma: kamado, water jar, firewood, straw baskets. Hiroma: irori, low table, tansu. Zashiki: small altar, andon lamp. Nando: futon, chest.
- **In the game:** the plan is turned 90° for the phone. Hiroma shortened from 8 x 6 to 9 x 5 tiles, doma from about 6–7 to 4 tiles deep.

```
############
#,,,,#,,,,.#
#,,,,#,,,,.#
#,,,,D,,,,.#
#,,,,#,,,,.#
##D###..##.#
#..........#
#..........#
#..........#
#..........#
#..........#
#__#____#__#
#__________#
#__________#
#__________#
############
```

```
############
#BB,o#,TTo.#
#BB,,#,TT,.#
#BB,,D,,,,.#
#,,,,#l,,,.#
##D###..##.#
#o......l..#
#..........#
#...EE.cc..#
#..........#
#..........#
#__#KKK_#_x#
#__________#
#_z________#
#x_______z_#
############
```

### House 2: Kyoto townhouse (*machiya*, one row of three rooms)

- **Region, era:** Kyoto; form settled in the Edo period, most surviving ones 19th–early 20th century.
- **Real size:** 6.12 m wide in the dimensioned typical plan: rooms 3.94 m, earth passage 2.18 m [4]. Documented cases run from 4.1 x 19.3 m to 10 x 33 m [4]. Plots are typically 5.4–6 m wide and about 20 m deep [13].
- **Rooms, street to back:** *mise* shop front; *daidoko* living and dining room, about 6 mats with closet and hidden stair; *oku-no-ma* / *zashiki* guest room, about 8 mats' space with tokonoma, shelf and altar niche; narrow veranda; courtyard garden with privy; *kura* storehouse [4][16]. **(Mat counts are inferred** from the drawing.**)**
- **How they connect:** the rooms stand in one line, and the earth passage (*tōri-niwa*) runs beside all of them from street to garden. A middle door splits it into the shop part and the kitchen part (*hashiri-niwa*), with well, sink and range along the outer wall [4][16].
- **Entry:** smoke opening above the kudo.
- **Tree:** oku-no-ma by the garden; a shop family might also put one in the mise window **(inferred)**. **Dogs:** shop end of the passage, and by the storehouse.
- **Furniture:** mise: counter, goods shelves. Daidoko: low table, tansu. Oku-no-ma: tokonoma, altar. Passage: range, crockery cupboard, water jar. Kura: chests.
- **Storeys:** draw the ground floor only. The upper floor was little used in daily life: storage and servants' sleeping space [4]. Stairs are hidden in a closet, so nothing looks missing.
- **In the game:** two parallel routes with four links make a natural chase loop. The passage is 3 tiles wide instead of about 2.4 so that Santa can get past the range.

```
##########
#....#___#
#....#___#
#....#___#
###D##___#
#________#
#________#
#________#
#....____#
#,,,,##D##
#,,,,#___#
#,,,,D___#
#,,,,#___#
##,,##___#
#,,,,#___#
#,,,,____#
#,,,,#___#
##,,###D##
#....#___#
#....____#
#....#___#
##########
```

```
##########
#bb..#___#
#....#z__#
#...x#___#
###D##___#
#p_______#
#_p______#
#________#
#....____#
#o,SS##D##
#,TT,#__o#
#,TT,D___#
#,,,l#___#
##,,##__x#
#o,,,#___#
#,cc,__EE#
#,,,,#___#
##,,###D##
#o..l#___#
#....___z#
#.cc.#__x#
##########
```

### House 3: Suburban corridor house (*naka-rōka jūtaku*, Taishō–early Shōwa)

- **Region, era:** city suburbs, about 1910–1940. Half the houses in a 1910 pattern book already use the inner corridor [9].
- **Real size:** the 1910 example has 37 tsubo (about 122 m²) downstairs and 22.5 tsubo (about 74 m²) upstairs [9]. Small post-war houses were far smaller: the Koizumi house of about 1950 (Shōwa Era Lifestyle Museum, Tokyo) is about 18 tsubo, 60 m² [21].
- **Rooms in the 1910 plan** [9]: ground floor: genkan, Western-style reception room, 8-mat living room, 6-mat next room, corridor, kitchen, maid's room (3 mats), student lodger's room, bath, toilet. Upstairs: 8-mat guest room, 6-mat next rooms, 4.5-mat study, railed verandas.
- **How they connect:** engawa on the garden side, a line of tatami rooms joined by fusuma, then the corridor, then small service rooms. The Western parlour sits by the entrance. The stair is squeezed between the parlour and the tatami rooms. A familiar one-storey relative is the family home in the comic *Sazae-san*: tatami rooms, corridor and an engawa that doubles as a passage [22].
- **Entry:** upstairs balcony or drying deck, then through the upstairs rooms and down the stair.
- **Tree:** the Western parlour, the natural home for a Western custom **(inferred)**. Children's gifts belong by the pillow upstairs, so the futon rooms deserve a stocking or a sleeping child. **Dogs:** genkan and back door; in the 1950s a Spitz lived in a kennel outside [23].
- **Furniture:** chanoma: kotatsu, cupboards. Zashiki: tokonoma, altar. Parlour: sofa, armchair, tree. Kitchen: sink and stove. Upstairs: futon, low desk, toys.
- **Storeys:** show both, upstairs on top, joined by a stair doorway in the shared wall. Recommended, because the balcony entry only makes sense with an upstairs, and the stair is a good ambush spot. South (the garden side) is at the top.
- **In the game:** the ground floor is simplified to six rooms and the corridor is 2 tiles wide (really about 0.9 m). The small door from the under-stair to the parlour is invented so that the tree room has two exits.

```
#################
#...............#
#...............#
###D###..####D###
#,,,,#,,,,,#,,,,#
#,,,,D,,,,,D,,,,#
#,,,,#,,,,,#,,,,#
##D#####D####D###
#...............#
##########D######
#........#.#....#
#,,,#,,,,#.#....#
#,,,,,,,,#.D....#
#,,,,,,,,#.#....#
#,,,#,,,,#.#....#
##D####D##.##D###
#...............#
#...............#
###D####D####D###
#.....#___#_____#
#.....#___#_____#
#.....#___#_____#
#################
```

```
#################
#p.....EE......p#
#...............#
###D###..####D###
#BB,o#,,,,l#,,BB#
#BB,,D,cc,,D,,BB#
#BB,,#,,,,,#x,BB#
##D#####D####D###
#...............#
##########D######
#.......p#.#sss.#
#l,,#,SS,#.#.TT.#
#,,,,,,,,#.D.TT.#
#tt,,,,,,#.#....#
#tt,#o,,o#.#l..a#
##D####D##.##D###
#..............o#
#...............#
###D####D####D###
#....o#__o#x___l#
#.....#___#_____#
#KKK.z#___#___z_#
#################
```

Rows 0–9 are upstairs (rows 1–2 the balcony, 8 the landing), rows 10–22 downstairs (row 10 the engawa). The one-tile column below the `D` in row 9 is the stair.

### House 4: Samurai residence (*buke-yashiki*)

- **Region, era:** castle towns, 18th–19th century. Models: the mid-rank samurai house in Matsue, about 220 m² [10], and a published cut-away of a lower-rank samurai's house [9].
- **Real size:** about 220 m² in one storey inside a walled plot [10]. My grid equals about 18 x 20 m with garden strip **(inferred)**.
- **Rooms:** formal entrance with step; outer guest room (*shimo-no-ma*) and main guest room (*kami-no-ma*) with tokonoma, 10 mats each in my plan; family entrance; family room (*okami*); sleeping room (*nando*); *chanoma*; back room; kitchen with kamado and stone sink. Room names from [9], functions from [10]. Neither source gives mat counts for every room, so **sizes are inferred**.
- **How they connect:** the front half is for guests, the back half for the family, with a corridor between. The formal entrance leads only to the guest rooms; the family entrance leads to the family room. The veranda wraps the garden sides and is the shortcut around everything [9][10].
- **Entry:** smoke vent over the kitchen, down to the kamado.
- **Tree:** main guest room, as far from the kitchen as possible. **Dogs:** family entrance (earth floor) and front garden, as a gate guard.
- **Furniture:** guest rooms: tokonoma with scroll, low table, folding screen or shelf; keep them nearly empty. Family room: kotatsu. Chanoma: small irori, tansu. Back room: books, writing table. Kitchen: range, water jar.
- **In the game:** silent guest rooms with wide-open panels against a long, exposed veranda. Side and front garden count as ground-level play space.

```
####################
#______#.....#,,,,,#
#______#.....#,,,,,#
#______......#,,,,,#
#______......D,,,,,#
#______#.....#,,,,,#
###D#####D######D###
#..................#
##D#####D#####D###.#
#____#,,,,,#,,,,,#.#
#____#,,,,,#,,,,,#.#
#____D,,,,,D,,,,,D.#
#____#,,,,,#,,,,,#.#
########D#######D#.#
#____#,,,,,#,,,,,#.#
#____D,,,,,,,,,,,..#
#____#,,,,,,,,,,,..#
#____#,,,,,#,,,,,#.#
#____#.............#
#__________________#
#__________________#
####################
```

```
####################
#_EE__x#o...l#bb,,,#
#______#.....#,,,,,#
#______..cc..#,cc,,#
#______......D,,,,,#
#o____o#.....#,,,,l#
###D#####D######D###
#..................#
##D#####D#####D###.#
#____#o,,,,#BB,,,#.#
#_z__#,tt,,#BB,,,#.#
#____D,tt,,DBB,,,D.#
#x___#,,,,l#,,,,o#.#
########D#######D#.#
#____#bb,,,#,lSS,#.#
#____D,,,,,,,TT,,..#
#____#,,cc,,,TT,,..#
#____#,,,,,#,,,,,#.#
#____#.............#
#_________________p#
#______p__z____p___#
####################
```

### House 5: Gasshō farmhouse (*gasshō-zukuri*, Shirakawa-gō)

- **Region, era:** Shirakawa-gō, Gifu; mostly 18th–19th century. Model: Wada house, the biggest in the village.
- **Real size:** Wada house about 26.9 x 15.7 m [24]. Smaller gasshō houses about 6.3 x 12.6 m, larger ones about 12.6 x 21.6 m [7].
- **Rooms:** *oe*, the big living room with one or two irori; *doji*, the everyday entrance; anteroom (*en-no-ma*) and formal entrance; guest rooms *dei* and *oku-no-dei*; altar room (*butsuma*); bedroom (*chōda*) [24]. Next to the entrance the earth-floored stable (*maya*) with the toilets beside it; at the back the earth-floored wash place (*minja*) with the bath [25]. In Shirakawa-gō the kitchen is on the raised floor, not in the earth part [7].
- **How they connect:** animals and work at one end, the family's hearth room in the middle, guests and altar at the far end. Sources give the rooms and their uses but no mat counts that I could verify, so **sizes and exact positions are inferred**.
- **Storeys:** one living floor under a loft of several levels, used for silkworms [12]. Draw the living floor only. The loft would be a bare slatted hall and adds nothing except scenery for the entry animation.
- **Entry:** down through the loft to the main irori.
- **Tree:** the innermost guest room. A real family would more likely gather by the hearth, but the far room gives the big finish. **Dogs:** stable end and wash place.
- **Furniture:** oe: two irori, counter, tansu, cupboards. Altar room: large butsudan. Guest rooms: tokonoma, low table, screen. Chōda: futon. Earth zone: tubs, firewood, hay, straw goods.
- **In the game:** the ridge runs up the screen. From the stable at the bottom to the altar room at the top there are two routes: the inner rooms and the veranda.

```
##################
#,,,,,#,,,,,,,#..#
#,,,,,#,,,,,,,#..#
#,,,,,D,,,,,,,D..#
#,,,,,#,,,,,,,#..#
#,,,,,#,,,,,,,#..#
###D######D####..#
#,,,,,#,,,,,,,#..#
#,,,,,#,,,,,,,...#
#,,,,,D,,,,,,,...#
#,,,,,#,,,,,,,#..#
###D####..#####..#
#............#...#
#............D...#
#............#...#
#............#...#
#............D...#
#............#...#
###D######D####D##
#_____#__________#
#_____#__________#
#_____D__________#
#_____#__________#
###D#####D#####D##
#_____#_____#____#
#_____#_____#____#
#_____#_____#____#
##################
```

```
##################
#,SS,l#bbSS,,o#..#
#,,,,,#,,,TT,,#..#
#,,,,,D,,,TT,,D..#
#l,,,,#,,,,,,,#..#
#,,,,,#l,,,,,,#..#
###D######D####..#
#BB,,o#,,,,,,l#..#
#BB,,,#,,,,,,,...#
#BB,,,D,,cc,,,...#
#,,,,x#,,,,,,,#..#
###D####..#####..#
#KKKo.......l#..o#
#............D...#
#.....EE.....#...#
#............#...#
#........cc..D...#
#o....bb.....#..p#
###D######D####D##
#x____#_________x#
#_____#__________#
#_____Dz_________#
#o____#_________x#
###D#####D#####D##
#x____#____x#___x#
#_____#_____#____#
#o____#___z_#__z_#
##################
```

### Balance notes

- **Biggest change against the current levels:** no empty tatami halls 9–16 tiles wide. The largest room is the hearth room of house 5; tatami rooms are 3–7 tiles wide.
- Trees stand in 4 x 4 to 7 x 5 rooms. Every tree room has at least two ways out (house 1: door and veranda; house 2: veranda, passage door and fusuma; house 3: two doors; houses 4 and 5: fusuma and veranda).
- Keep one-tile passages without furniture. The ones here are the engawa of house 1, the side veranda of house 4 and the stair of house 3.
- House 5 is 28 rows against the 26 suggested. To shorten it, cut one row each from the oe and the stable.

## 4. Furniture and decor

Existing kinds, Japanese look:

| Kind | Draw it as |
|---|---|
| `fireplace` | variant 0: **irori** in a wooden frame with ash bed and kettle on a hanging hook; 1: clay **kamado / kudo** with rice pots; 2: **balcony / drying deck** |
| `tree` | small modern tree with paper cranes and lanterns |
| `table` | **kotatsu** with quilt |
| `coffeetable` | low table (*chabudai*); variant: small second **irori**, can be hopped over |
| `bed` | **futon**, laid on the floor; ideally with a present by the pillow |
| `special` | **tokonoma** with hanging scroll and flowers; variant: **butsudan**, doors open with gold inside (no jokes on it) |
| `cabinet` | **tansu** chest; variant: **oshiire** closet door; in kitchens a crockery cupboard |
| `bookshelf` | **byōbu** folding screen, or shop shelves in house 2 |
| `kitchen` | clay range and stone sink (houses 1, 4, 5); tiled sink and gas ring (house 3) |
| `armchair` | **hibachi** brazier in old houses; a real armchair only in house 3 |
| `sofa` | only in the parlour of house 3 |
| `lamp` | **andon** paper lamp; stone lantern in the garden |
| `plant` | bonsai, bamboo, pine; in gardens a clipped shrub or rock |
| `toybox` | firewood, water jar, straw basket, wooden tub; a toy box in house 3 |
| `rug` | row of **zabuton** cushions; variant: quilt around the kotatsu |
| `dogbed` | straw mat in the doma |

Do not draw the oshiire closet or tokonoma as free-standing: both belong against a north wall.

**New kinds, most important first**

1. **Floor `earth`** (doma, passage, stable). Beaten earth, darker and rougher than `stone`. Without it houses 1, 2, 4 and 5 lose their main line. `stone` works until then.
2. **A step edge** wherever earth meets boards or tatami: a thin dark timber line with a shadow. Drawing only, no change to movement. It sells the raised floor.
3. **`fireplace` variants** as above.
4. **Paper partition look** for inner walls (*shōji* and *fusuma*) and for wide openings, instead of plaster everywhere.
5. **Floor `garden`** (moss and gravel, snow in December) for the courtyard in house 2 and the garden in house 4. This needs a fourth floor letter in the grid; until then it shares `_`.

Nice to have: engawa boards running lengthwise, a stair texture for the column in house 3, and a railing look for the balcony edge.

## 5. Dogs

| Breed | Background | Where in these houses |
|---|---|---|
| **Yorkshire terrier** (owner's wish, every country) | Modern indoor pet; small foreign breeds have largely replaced the outdoor ones [26] | Anywhere: kotatsu, futon rooms, genkan |
| **Shiba** (in game) | Bred to flush small game [27]; protected native breed | Farmhouse doma, townhouse passage |
| **Akita** (in game) | Large protected native breed | Samurai garden and entrance, corridor-house genkan, gasshō stable |
| Kishū | Protected native breed | Possible white guard for house 1 or 5 |
| Hokkaidō | Protected native breed | Northern farmhouse, if one is ever added |
| Japanese Spitz | Very popular in the 1950s, kept outside as a barking watchdog [23] | The perfect alarm dog for house 3. The existing Finnish `spitz` is a different breed, so do not reuse it under this name |
| Japanese Chin | Lap dog of the upper classes [28] | On a cushion in the guest rooms of house 4 |

Six native breeds are protected as natural monuments: Akita, Kishū, Kai, Hokkaidō, Shiba and Shikoku [27]. Traditionally dogs were guards and hunters and lived outdoors; short-chained dogs at building entrances were still a common sight in 1960s Tokyo [26]. A dog on tatami is a modern liberty, so big dogs start on earth floor and only chase Santa onto the mats. Paw prints on the tatami would be a good visual joke.

If only one breed is added for Japan, take the **Japanese Spitz** (barks, wakes the others). The **Chin** comes second.

## 6. Christmas and New Year

- **Christmas is not a public holiday** and mostly not religious. Christmas Eve is a date night for couples. Homes and malls have trees; the food is sponge cake with cream and strawberries, and fried chicken since a 1970s advertising campaign [29].
- **Children's gifts go by the pillow.** An account of 1960s Tokyo has many homes with a sparsely decorated tree, but presents put on the children's pillows at night, not under the tree [30]. A survey quoted on a food blog says 32 % by the pillow and 21 % under the tree; I could not trace the original [31].
- **Honest note for the game:** gifts under the tree are a simplification here, and a Christmas tree in houses 1, 2, 4 and 5 is an anachronism unless the family lives there today. Treat them as old houses still lived in, with a few modern things. Optional twist for Japan: gifts by the futon instead.
- **New Year is the big family feast.** A *kadomatsu* of pine and bamboo stands at the entrance, a straw *shimekazari* hangs over the door and *kagami mochi* sits in the tokonoma. Decorations usually go up by 28 December and often right after Christmas [32].
- **Decor use:** kagami mochi on the existing `special`, kadomatsu pair by the entrance (`plant` variant) and shimekazari on the wall. On 24 December they are slightly early, but they say "Japan" at once.
- **Cookie pickup:** a slice of strawberry cake or a mandarin would be more local than cookies and milk.

## 7. What the sources did not settle

- Exact outer dimensions and roof vent type of the Kitamura house. Size is counted from the plan.
- Measured room sizes for the Wada house and the Matsue samurai house. Their grids are faithful in room order and use, not in measured detail.
- When the second-floor balcony became standard on ordinary houses. The sources support Western-style balconies from the 1860s and railed upstairs verandas by 1910; its spread after the war is common knowledge that I found no source for.
- A documented monohoshi-dai on a specific Kyoto house. JAANUS speaks of large Edo-period cities in general.
- Where dogs slept inside the older houses. The placements rest on the outdoor role described in [26].
- The specialist floor-plan series on folko.com.au did not load, so it is not used here.

## Sources

1. JAANUS, *kemuridashi* (smoke louvre): https://projects.mcah.columbia.edu/jaanus/node/3182
2. Wikipedia, *Minka*: https://en.wikipedia.org/wiki/Minka
3. Old Photos of Japan, minka floor plan (Kitamura house, **plan**): https://www.oldphotosjapan.com/photos/931/traditional-japanese-minka-house-floor-plan
4. L. Spoormans, "Adapting Traditional Machiya to a Contemporary Lifestyle", TU Delft 2018 (**dimensioned typical plan and ten case plans**): https://pure.tudelft.nl/ws/portalfiles/portal/51446993/Chapter_Kyoto_book_TUD_2018_3.pdf
5. JAANUS, *kyōma*: https://projects.mcah.columbia.edu/jaanus/record/kyoma
6. Wikipedia, *Tatami* (regional sizes; read through search results only): https://en.wikipedia.org/wiki/Tatami
7. Agency for Cultural Affairs, Shirakawa-gō and Gokayama world heritage text: https://online.bunka.go.jp/suisensyo/shirakawago/MAINTEXT/outline5.html
8. Wikipedia, *Engawa* (read through search results only): https://en.wikipedia.org/wiki/Engawa
9. Suginami City / Takenaka, Tekigaisō study (**samurai cut-away, 1902 and 1910 plans**): https://www.city.suginami.tokyo.jp/documents/7591/04-kurashinohenka-to-tekigaiso.pdf
10. Japan Tourism Agency text database, Samurai Residence, Matsue: https://www.mlit.go.jp/tagengo-db/en/R2-01632.html
11. JAANUS, *yagura kemudashi*: https://projects.mcah.columbia.edu/jaanus/node/252
12. Japan Tourism Agency, *Gasshō-zukuri: Single-Story Houses with Multiple Levels*: https://www.mlit.go.jp/tagengo-db/en/R5-00147.html
13. Wikipedia, *Machiya*: https://en.wikipedia.org/wiki/Machiya
14. JAANUS, *monohoshidai*: https://projects.mcah.columbia.edu/jaanus/node/2331
15. Japanese Wikipedia, ベランダ: https://ja.wikipedia.org/wiki/ベランダ
16. City of Kyoto, 京町家のいろは (**plans of omoteya and one-row-three-room types**): https://kyomachiya.city.kyoto.lg.jp/wp-content/uploads/2022/01/iroha.pdf
17. JAANUS, *hibukuro-zukuri*: https://projects.mcah.columbia.edu/jaanus/node/4126
18. Agency for Cultural Affairs, drawings of gasshō houses: https://online.bunka.go.jp/suisensyo/shirakawago/MAINTEXT/outline-fig1.html
19. Karapaia, on the under-floor hatch (read through search results only): https://karapaia.com/?p=474946
20. JAANUS, *hiromagata*: https://projects.mcah.columbia.edu/jaanus/record/hiromagata
21. All About, Koizumi house (read through search results only): https://allabout.co.jp/gm/gc/25336/
22. J-CAST, layout of the Isono family home: https://www.j-cast.com/2019/09/01365878.html?p=all
23. japanesespitz.org, a breed enthusiast site: https://japanesespitz.org/japanese-spitz-1950s-japan-childhood-memory/
24. ADEAC / Shirakawa village, Wada house ground floor (**plan with room names**; the page did not load, read through search results only): https://adeac.jp/gijodai-univ-da-res/texthtml/d100010/mp000010-100010/ht000040
25. Japan Tourism Agency, *House Layout and Room Use*: https://www.mlit.go.jp/tagengo-db/en/R5-00135.html
26. Free Malaysia Today, on dogs in Japan (read through search results only): https://www.freemalaysiatoday.com/category/top-lifestyle/2023/02/20/japan-gives-new-meaning-to-the-phrase-its-a-dogs-life
27. AKC, Shiba Inu history, and similar breed pages (read through search results only): https://www.akc.org/expert-advice/dog-breeds/shiba-inu-breed-history/
28. Wikipedia, *Japanese Chin* (read through search results only): https://en.wikipedia.org/wiki/Japanese_Chin
29. Wikipedia, Christmas traditions by country, Japan section: https://en.wikipedia.org/wiki/Christmas_in_Japan
30. JSTOR Daily, *Christmastime in 1960s Japan*: https://daily.jstor.org/christmastime-in-1960s-japan
31. Japanese Taste blog (read through search results only): https://japanesetaste.com/blogs/japanese-taste-blog/christmas-in-japan-what-you-could-be-doing-this-year
32. Government of Japan, *Highlighting Japan*, January 2025 New Year issue (read through search results only): https://www.gov-online.go.jp/hlj/en/january_2025/january_2025-04.html
