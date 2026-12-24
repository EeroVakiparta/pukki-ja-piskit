# Vietnam: six real town houses, transcribed from their own floor plans

Seen 24.12.2026. **Read this first: these are not six ordinary private listings.** Private sale
listings in Vietnam (one owner or broker, one house) carry photos and a text description of
each storey, and none that I could open had a floor plan. Plans are published for houses sold
by a developer, where every unit in a row is built to one drawing. So:

- V2–V6 are real unit types in named projects, from the plan drawings that agents use to sell them.
- V1 is a real, finished, photographed house from its architect's drawings. It is **not a listing**.
- Two plan sets are incomplete (V5 lacks tầng 5, V6 lacks the tum). The missing storeys are
  left out, not invented.

| # | House | Type | Size | Storeys drawn | Lift | Roof terrace | Role |
|---|---|---|---|---|---|---|---|
| V1 | Phú Nhuận, HCMC | nhà hẻm (alley house), built 2015 | plot about 4×8 m, 140 m² | trệt + lửng + 2 lầu + sân thượng | no | yes | game |
| V2 | The Harmony, Long Biên, Hà Nội | nhà liền kề, "3.5 tầng" | plot 90 m², 210 m² floor | 3 + áp mái (attic level) | no | yes | game |
| V3 | Verosa Park, Thủ Đức, HCMC | nhà phố / nhà ống, 1 trệt 3 lầu | about 5×17 m | 4 | no | yes, back and front | game |
| V4 | Central Lakeside, Trung Văn, Hà Nội | shophouse liền kề, 5 tầng + tum | 5×16 m | 6 | **yes** | yes, three terraces | game |
| V5 | Đội Nhân Palace corner, Ba Đình, Hà Nội | căn góc (corner shophouse) | 75 m² ground floor | 5 of 7 (tầng 5 unpublished) | **yes** | yes | game |
| V6 | Đội Nhân Palace row house, Ba Đình, Hà Nội | liền kề / shophouse | 5.5×12 m | 5 of 6+ (tum unpublished) | **yes** | not published | spare |

**V4 is the best match for the brief**: a complete, dimensioned construction set of a tall thin
house with a lift, altar room, laundry and roof terraces.

## Reading the grids

- Grid: `#` wall, `.` floor, `D` door or doorway, `W` window or glazing, `S` stair, `L` lift,
  `~` outdoor and walkable, space = outside **or a void** (open to the storey below).
  Coordinates are `x,y` from 0,0 at the top left of that storey's grid.
- **All grids have the street at the bottom.** V2, V4 and V6 are drawn sideways in the source
  (street at the right) and are turned 90° clockwise here. V1, V3 and V5 are not turned.
- All storeys of one house share one frame, so stairs and lift sit at the same x,y on each.
- **Scale: about 0.85 m per tile**, measured on clear floor. A wall takes a whole tile although
  it is really 0.1–0.2 m, so footprints are bigger than in reality and small rooms (WC) are
  rounded. This applies to every grid and is not repeated under Deviations.
- Vietnamese stairs turn back on themselves, so on a middle storey the flight up and the flight
  down are next to each other. "Stairs up" and "stairs down" give the tiles of each. The shared
  middle part of the flight is `#`.
- In the south, *trệt* is the ground floor and *lầu 1 / tầng 1* is one floor up. In the north,
  *tầng 1* is the ground floor. *Lửng* = mezzanine. *Tum* = stair head on the roof.

Room names on the plans: phòng khách (P. khách) living room, bếp kitchen, ăn dining, phòng ngủ
(P. ngủ) bedroom, phòng thờ (P. thờ) altar room, SHC / sinh hoạt chung family room, phòng giặt
(P. giặt) laundry, kho store, sảnh hall, hành lang (H. lang) corridor, ban công (BC) balcony,
sân yard or open terrace, sân thượng / sân mái roof terrace, dịch vụ / shop business space,
thông tầng void, KT technical room.

---

## V1. Phú Nhuận: nhà hẻm 4×8 m (trệt + lửng + 2 lầu + sân thượng)

**Source:** archdaily.com,
https://www.archdaily.com/789502/micro-town-house-with-tinted-timber-screen-mm-plus-plus-architects-plus-jose-antonio-coderch
("Micro Town House 4x8m", MM++ architects), seen 24.12.2026. **A real built house with its
architect's plans, not a sale listing, so no price.** In a hẻm (small alley) in Phú Nhuận, Hồ Chí
Minh City. Built 2015 for a family of four. 140 m², about 32 m² per floor. 2 bedrooms, 3 WC.
**The plans have no written room names or sizes**: the names below come from the furniture drawn
and the article.

**Rooms**
- Trệt (ground): sân trước (front courtyard), bếp + ăn (kitchen and dining), WC, store nook
- Lửng (mezzanine): phòng khách (living room); void over the front of the kitchen
- Lầu 1: phòng ngủ (children's room, two single beds), WC with shower
- Lầu 2: phòng ngủ (double bed), bathroom with bathtub
- Sân thượng: stair head, small covered strip, open roof terrace

**Trệt** (7×15), ground floor, street at the bottom
```
#######
#..#..#
#..D..#
####.##
#....##
#....##
W....S#
#....S#
#....S#
#....S#
#.....#
##DDDW#
#~~~~~#
##~~~~#
 #DD###
```
Labels: `WC @ 1,1` · `store nook @ 5,1` · `bếp + ăn @ 2,7` · `sân trước @ 3,12`

- `kitchen counter @ 1,4 1×4` (sink at the back, hob, fridge at the front end); `bench @ 1,8 1×2`
- `dining table @ 3,6 1×2` (six chairs); `toilet and basin @ 1,1 2×1`
- `stairs up @ 5,6 1×4` to the lửng: start at the front (y 9), straight run towards the back
- WC door hinged. House front is sliding glass. Folding gate in the front fence.

**Lửng** (7×12), mezzanine
```
#######
#SSS..#
####..#
####.S#
#....##
#....##
W....##
#....##
#######
#     #
#     #
#WWWWW#
```
Labels: `phòng khách @ 3,6` · `stair hall @ 4,2` · `void over kitchen @ 3,9`

- `stairs down @ 5,3` to the trệt; `stairs up @ 1,1 3×1` to lầu 1
- `sofa @ 4,5 1×3`; `coffee table @ 3,5`; `TV cabinet @ 1,4 1×2`

**Lầu 1** (7×14)
```
#######
#SSS..#
####..#
#SSS..#
#####D#
#...D.#
####..#
#.....#
W.....#
#.....#
#.....#
##WWDW#
  ##~~#
   ####
```
Labels: `stair hall @ 4,2` · `WC @ 2,5` · `phòng ngủ @ 3,8` · `balcony @ 4,12`

- `stairs up @ 1,1 3×1` to lầu 2; `stairs down @ 1,3 3×1` to the lửng
- `toilet, basin, shower @ 1,5 3×1`; `single bed @ 1,7 2×1`; `single bed @ 1,10 2×1`
- Bedroom and WC doors hinged, glass front panel sliding. The balcony is a thin strip behind a timber screen.

**Lầu 2** (7×14)
```
#######
#SSS..#
####..#
#SSS..#
#####D#
#...D.#
#...#.#
####..#
#.....#
#.....#
#.....#
##WWDW#
   #~~#
   ####
```
Labels: `stair hall @ 4,2` · `bathroom @ 2,5` · `phòng ngủ @ 4,9` · `balcony @ 4,12`

- `stairs up @ 1,1 3×1` to the roof; `stairs down @ 1,3 3×1` to lầu 1
- `bathtub @ 1,5 1×2`; `toilet and basin @ 2,6 2×1`; `wardrobe @ 1,8 2×1`; `double bed @ 1,9 2×2`; `TV @ 5,10`

**Sân thượng** (7×13), roof terrace: **Santa arrives here**
```
#######
####..#
####..#
#SSS..#
#.....#
#####D#
#~~~~~#
#~~~~~#
#~~~~~#
#~~~~~#
#~~~~~#
##~~~~#
 ######
```
Labels: `stair head @ 5,2` · `covered strip @ 2,4` · `sân thượng @ 3,8`

- `stairs down @ 1,3 3×1` to lầu 2. The wall between strip and terrace is perforated brick; hinged door.

**Game notes**
- In and out: over the terrace, through the door in the perforated wall, down the stairs. No other roof access.
- Tree: the front left corner of the living room on the lửng, `tree @ 1,6 2×2`. That makes the run
  three storeys down and three up, always by the back stairs.
- Dogs: one small dog fits this house. Good places are the kitchen floor (trệt) and the living room.
  Rooms are 4–5 tiles wide, so sofa, dining table and beds are needed as jump-over spots.

**Deviations**
- The space under the straight stair is closed. Real treads are narrower than a tile.
- The slanted front corner is stepped; the slanted glass front of lầu 2 is drawn straight.
- A side opening in the courtyard wall and the perforated wall panels are left out.
- The balustrade of the lửng is drawn as a wall.

---

## V2. The Harmony, Long Biên: nhà liền kề, "3.5 tầng"

**Source, plan:** vinhomesland.vn,
https://vinhomesland.vn/lien-ke-vinhomes-riverside-the-harmony/ (plan sheet "Biệt thự Hy Lạp, mẫu
liền kề", tiểu khu Nguyệt Quế). **Source, a unit of this group on sale:** bietthuvinhomesriverside.biz,
https://www.bietthuvinhomesriverside.biz/ban-nha-lien-ke-vinhomes-the-harmony/ban-biet-thu-lien-ke-nguyet-que-90m2-full-do-dep-tai-vinhomes-the-harmony.html
(ref VI989). Both seen 24.12.2026. Row house in a gated district, Long Biên, Hà Nội. One of 430
Nguyệt Quế row houses. Listing: 90 m² plot, 3 storeys, 3 bedrooms, 3 WC, furnished, **24 tỷ đồng**.
Plan sheet: floor areas 62.93 + 64.75 + 64.8 + 18 = 210.48 m², plot width 5.65 m. Year not stated.
The listing itself shows photos only; that its unit follows this plan is my inference from the same
group, plot size and bedroom count.

**Rooms**
- Tầng 1 (62.93 m²): sân sau (back yard), phòng bếp (kitchen), WC, phòng ăn (dining), phòng khách (living), sân trước (front yard)
- Tầng 2 (64.75 m²): phòng đa năng hoặc phòng ngủ (multi-purpose room or bedroom), phòng ngủ master + WC, balcony
- Tầng 3 (64.8 m²): phòng ngủ 2, phòng ngủ 3, WC, balcony
- Tầng áp mái (18 m² indoors): stair head, phòng giặt (laundry), sân mái (roof terrace with water tank and air-conditioning units)

**Tầng 1** (10×22), ground floor, street at the bottom
```
##########
#~~~~~~~~#
#~~~~~~~~#
##WW#D####
#.....#..#
#.....#..#
#.....#D##
#.......##
#.......S#
#.......S#
####....S#
#.......S#
#........#
#........#
#........#
#........#
#........#
###DD#WW##
#~~~~~~~~#
#~~~~~~~~#
#~~~~~~~~#
###DD#####
```
Labels: `sân sau @ 4,1` · `phòng bếp @ 4,8` · `WC @ 7,4` · `phòng khách @ 3,15` · `phòng ăn @ 7,16` · `sân trước @ 4,19`

- `kitchen counter @ 1,4 1×5` (sink); `hob @ 2,9 2×1` against the short partition; `island @ 3,5 1×3` with two stools on its right
- `toilet and basin @ 7,4 2×1`; `stairs up @ 8,8 1×4` to tầng 2: start at the front (y 11), run towards the back
- `dining table @ 7,13 1×3`; `sofa @ 4,12 1×3`; `coffee table @ 3,12 1×2`; `armchair @ 2,11`; `TV cabinet @ 1,12 1×3`
- Double hinged front door, hinged back door and WC door

**Tầng 2** (10×20)
```
          
          
          
##WWW##W##
#....#S#S#
#....#S#S#
#....#S#S#
#....#S#S#
#....#...#
#....D...#
#######D##
#....#...#
#........#
#....#D###
#....#...#
#....#...#
#....#...#
###DD##W##
#~~~~~#   
#######   
```
Labels: `phòng đa năng @ 3,8` · `stair hall @ 7,9` · `phòng ngủ master @ 4,12` · `WC @ 7,15` · `balcony @ 3,18`

- `stairs down @ 6,4 1×4` to tầng 1; `stairs up @ 8,4 1×4` to tầng 3
- `sofa @ 1,5 1×3`; `table @ 2,6`; `TV @ 4,5 1×2`; `wardrobe @ 8,11 1×2`; `double bed @ 1,14 3×2`; `toilet, basin, shower @ 8,14 1×3`
- Hinged doors; double hinged balcony door

**Tầng 3** (10×20)
```
          
          
          
##WWW##W##
#....#S#S#
#....#S#S#
#....#S#S#
#....#S#S#
#....#...#
#....D...#
######...#
#....D...#
#....#...#
#....#D###
#....#...#
#....#...#
#....#...#
###DD##W##
#~~~~~#   
#######   
```
Labels: `phòng ngủ 2 @ 3,8` · `hall @ 7,10` · `phòng ngủ 3 @ 3,12` · `WC @ 7,15` · `balcony @ 3,18`

- `stairs down @ 6,4 1×4` to tầng 2; `stairs up @ 8,4 1×4` to the áp mái
- `double bed @ 1,6 3×2`; `wardrobe @ 1,9 2×1`; `double bed @ 1,14 3×2`; `wardrobe @ 1,11 2×1`; `toilet, basin, shower @ 8,14 1×3`

**Tầng áp mái** (10×15), attic level: **Santa arrives here**
```
          
          
          
#######W##
#~~~~#S###
#~~~~#S###
#~~~~#S###
#~~~~#S###
#~~~~#...#
#~~~~D...#
#~~~~#D###
#~~~~#...#
#~~~~W...#
#~~~~#...#
##########
```
Labels: `stair hall @ 7,9` · `phòng giặt @ 7,12` · `sân mái @ 3,8`

- `stairs down @ 6,4 1×4` to tầng 3; `washing machine @ 8,13`; `water tank @ 1,12 2×2` (named on the plan, exact spot not drawn)
- The front third (towards the street) is a sloping tiled roof: not walkable, so not drawn.

**Game notes**
- In and out: sân mái terrace, hinged door to the stair hall. The tiled front slope is a good place for the sleigh.
- Tree: living room, front right corner between sofa group and dining, `x 5–6, y 15–16` on tầng 1.
- Dogs: kitchen or living room (tầng 1), one in the tầng 3 hall. The ground floor is one open loop round
  the hob partition and the sofa: good for shaking off a dog. The island and dining table are jump-on spots.

**Deviations**
- On the plan the ground floor stair has a wider foot and turns near the WC; here it is one straight run.
- The front gate position is not clear on the plan. I put it in line with the front door.
- A rectangle in each upper hall is read as a rug, because the doors open across it.
- The interior is the developer's reference design, as the sheet itself says; owners change it.

---

## V3. Verosa Park, Thủ Đức: nhà phố, 1 trệt 3 lầu

**Source:** tbland.net, https://tbland.net/du-an-verosa-park-khang-dien/ (plan "Mặt bằng nhà liên kế
4 tầng"), seen 24.12.2026. Nhà phố liên kế (town house in a row) by Khang Điền, Phú Hữu, Thủ Đức,
Hồ Chí Minh City. 293 town houses; handed over in early 2021. Plots mostly 75–100 m². 4 storeys. The
page quotes 9–28 tỷ đồng for the project, and 7–8 tỷ per town house in another place, so **treat the
price as unconfirmed**. House about 5 m wide, bays 5.7 + 4.8 + 6.5 = 17 m deep, plus front and back yards.
The plan image is small (800×500 px): room names are readable, most widths are not.

**Rooms**
- Tầng trệt: back yard (garden and paved strip with washing machine), bếp + ăn, WC, phòng khách, porch, front garden, carport
- Tầng 1: phòng ngủ 2 + WC, SHC (family room) by the stairs, phòng ngủ 1 + WC, balcony
- Tầng 2: phòng ngủ 4 + WC, stair hall, phòng ngủ 3 + WC, balcony
- Tầng 3: back terrace, kho (store), WC, phòng đọc sách (reading room), phòng thờ (altar room), small front terrace

**Tầng trệt** (9×30), ground floor, street at the bottom
```
#########
#~~~~~~~#
#~~~~~~~#
#~~~~~~~#
##DD#WW##
#.......#
#.......#
#.......#
#.......#
#.......#
#.......#
#.......#
#.....D.#
#.....#.#
#.....###
#.....#S#
#.....#S#
#....SSS#
#.......#
#.......#
#.......#
#.......#
#...#####
#...#~~~#
#...#~~~#
##DD#~~~#
#~~~~~~~#
#~~~~~~~#
#~~~~~~~#
##D##DDD#
```
Labels: `back yard @ 3,2` · `bếp + ăn @ 3,8` · `WC @ 7,13` · `phòng khách @ 3,19` · `porch @ 2,26` · `carport @ 6,24` · `front garden @ 2,28`

- `kitchen counter @ 5,5 3×1` (sink); `kitchen counter @ 7,6 1×4` (hob, fridge); `island @ 5,7 1×3`; `dining table @ 2,12 2×3`
- `washing machine @ 7,3`; `toilet and basin @ 7,12 1×2`
- `stairs up @ 5,17 3×1` and `stairs up @ 7,15 1×2` to tầng 1: start at x 5, turn at the right wall, climb towards the back
- `sofa @ 7,18 1×3`; `sofa corner @ 5,21 3×1`; `coffee table @ 5,19 1×2`; `TV cabinet @ 1,19 1×3`; `car @ 6,24 1×4`
- Double hinged front door; small gate and wide car gate in the fence

**Tầng 1** (9×28), one floor up
```
         
         
         
         
#####WW##
#..#....#
#..#....#
#..D....#
####....#
#.......#
#.......#
###D#####
#....SSS#
#....##S#
#....####
#....####
#....##S#
#....SSS#
####D####
#.......#
#.......#
#....#D##
#....#..#
#....#..#
#....#..#
#DD####W#
#~~~~#   
######   
```
Labels: `phòng ngủ 2 @ 4,9` · `WC @ 1,6` · `SHC @ 3,14` · `phòng ngủ 1 @ 3,20` · `WC @ 6,23` · `balcony @ 2,26`

- `stairs down @ 5,12 3×1`, `stairs down @ 7,13` to the trệt; `stairs up @ 5,17 3×1`, `stairs up @ 7,16` to tầng 2. The block between is the stair void.
- `double bed @ 5,6 3×2`; `wardrobe @ 1,9 1×2`; `sofa @ 1,13 1×4`; `coffee table @ 3,14 1×2`; `double bed @ 1,22 3×2`; `wardrobe @ 7,19 1×2`

**Tầng 2** (9×28)
```
         
         
         
         
###WWWW##
#.......#
#.......#
#.......#
##D#....#
#..#....#
#..#....#
#..#D####
#..#.SSS#
####.##S#
#..#.####
#..#.####
#..#.##S#
#..#.SSS#
##D#D####
#.......#
#.......#
#.......#
#DD##...#
#~~~#...#
#~~~#...#
#~~~##WW#
#~~~~#   
######   
```
Labels: `phòng ngủ 4 @ 4,9` · `WC @ 1,10` · `WC @ 1,15` · `stair hall @ 4,14` · `phòng ngủ 3 @ 4,19` · `balcony @ 2,24`

- `stairs down @ 5,12 3×1`, `stairs down @ 7,13` to tầng 1; `stairs up @ 5,17 3×1`, `stairs up @ 7,16` to tầng 3
- `wardrobe @ 1,5 1×3`; `double bed @ 5,6 3×2`; `wardrobe @ 1,19`; `armchairs @ 1,20 1×2`; `double bed @ 5,19 3×2`; `desk @ 5,24 3×1`

**Tầng 3** (9×26), top floor with terraces: **Santa arrives here**
```
         
         
         
         
#########
#~~~~~~~#
#~~~~~~~#
##DWW####
#....D..#
#....####
#....D..#
#....####
#....SSS#
#....##S#
#....####
#....####
#....####
#....####
#.......#
#.......#
#.......#
##D##...#
#~~##...#
#~~##...#
#####...#
    #WWW#
```
Labels: `back terrace @ 4,5` · `kho @ 6,8` · `WC @ 6,10` · `phòng đọc sách @ 2,12` · `phòng thờ @ 4,19` · `front terrace @ 1,22`

- `stairs down @ 5,12 3×1`, `stairs down @ 7,13` to tầng 2
- `altar @ 5,18 3×1` (a cabinet on the stair wall, facing the street); `bookshelf @ 1,12 1×4`; `reading table @ 3,14`; `armchairs @ 7,20 1×3`; `plant @ 5,24`

**Game notes**
- In and out: the back terrace (7×2 tiles) with a hinged door to the reading room. The small front terrace is a second way out.
- Tree: phòng khách on the trệt, front left bay, `x 1–2, y 22–23`. This is the longest route: three flights.
- Dogs: kitchen end and living room (trệt), the SHC (tầng 1). The trệt is one 17 m long room, so dogs
  see far; dining table, island and sofa are the breaks.

**Deviations**
- The bed in phòng ngủ 3 is one tile further back, so the desk corner can be reached.
- Wardrobe partition in phòng ngủ 4 and TV partition in phòng ngủ 3 are left out.
- The steps wrap round an open void on the plan; the void is drawn as solid.
- WC doors are hard to see at this image size: the sides they open to are my best reading.
- Furniture on the front altar room side is simplified. The tiled strip beside the front terrace is drawn as wall.

---

## V4. Central Lakeside, Trung Văn: shophouse liền kề, 5 tầng + tum, WITH LIFT

**Source:** platinum-longbien.vn,
https://platinum-longbien.vn/lien-ke-shophouse-central-lakeside-nha-pho-ven-ho-trung-van/ (unit type
9.2-A02), seen 24.12.2026. Nhà phố liền kề / shophouse by Taseco Land, Trung Văn, Nam Từ Liêm, Hà Nội.
112 units, 5 storeys + tum. **5.0 × 16.0 m, 80 m² plot.** From 370 triệu đồng/m² (inner rows) to
460–490 triệu/m² (outer rows). For 80 m² that is about 29.6 tỷ đồng and up (my calculation).
Handover stated as December 2026. The plans are dimensioned drawings at 1:75: **the most exact source in this file.**

**Rooms** (bays from the back: 4.39 + 4.00 + 2.39 + 5.00 m; inner width 4.76 m)
- Tầng 1: sân sau (1 m deep), dịch vụ (business space, whole floor), WC 01, stairs, lift, sân trước (3 m)
- Tầng 2: bếp + ăn, WC 02, P. khách, BC (balcony)
- Tầng 3: P. ngủ 02 + WC 03, P. ngủ 01 + WC 04, BC
- Tầng 4: P. ngủ 04 + WC 05, P. ngủ 03 + WC 06, BC
- Tầng 5: P. thờ (altar room), P. giặt (laundry with toilet), gym, sân (terrace, 3.9 m deep)
- Tầng tum: back sân (4.2 m deep), stair hall, kho (store), front sân (2.2 m deep)

**Tầng 1** (9×27), ground floor, street at the bottom
```
#########
#~~~~~~~#
##WDDDW##
#.......#
#.......#
#.......#
#.......#
#.......#
#....####
#SSS.#..#
#S##.D..#
####.####
####.DLL#
####.#LL#
#....####
#.......#
#.......#
#.......#
#.......#
#.......#
#.......#
#.......#
#.......#
##WDDDW##
 ~~~~~~~ 
 ~~~~~~~ 
 ~~~~~~~ 
```
Labels: `sân sau @ 4,1` · `dịch vụ (back) @ 4,5` · `WC 01 @ 7,9` · `dịch vụ @ 4,18` · `sân trước @ 4,25`

- `lift @ 6,12 2×2`, door to the hall at 5,12; same place on every storey up to tầng 5
- `stairs up @ 1,9 3×1`, `stairs up @ 1,10` to tầng 2. `toilet and basin @ 6,9 2×1`
- Folding shopfront doors at the street, sliding glass doors at the back. No furniture is drawn: the floor is sold empty.

**Tầng 2** (9×26)
```
         
         
##WWWWW##
#.......#
#.......#
#.......#
#.......#
#.......#
#....####
#SSS.#..#
#S##.D..#
####.####
#S##.DLL#
#SSS.#LL#
#....####
#.......#
#.......#
#.......#
#.......#
#.......#
#.......#
#.......#
#.......#
##WDDDW##
 #~~~~~# 
 ####### 
```
Labels: `bếp + ăn @ 4,6` · `WC 02 @ 7,9` · `hall @ 4,11` · `P. khách @ 5,18` · `BC @ 4,24`

- `lift @ 6,12 2×2`; `stairs up @ 1,9 3×1`, `stairs up @ 1,10` to tầng 3; `stairs down @ 1,13 3×1`, `stairs down @ 1,12` to tầng 1
- `kitchen counter @ 1,3 1×5` (hob at the back, sink); `island @ 3,4 1×2`; `dining table @ 5,4 2×2`
- `console or piano @ 1,15 1×2`; `sofa @ 1,18 1×4`; `coffee table @ 3,19 1×2`; `armchair @ 3,17`; `TV cabinet @ 7,18 1×3`

**Tầng 3** (9×26)
```
         
         
####WWW##
#.......#
#.......#
#.......#
#.......#
#.......#
####D#D##
#SSS.#..#
#S##.#..#
####.####
#S##.DLL#
#SSS.#LL#
####D####
#....#..#
#....#..#
#....#D##
#.......#
#.......#
#.......#
#.......#
#.......#
####DWW##
   #~~~~#
   ######
```
Labels: `P. ngủ 02 @ 5,6` · `WC 03 @ 7,9` · `hall @ 4,11` · `WC 04 @ 7,15` · `P. ngủ 01 @ 5,20` · `BC @ 6,24`

- `lift @ 6,12 2×2`; `stairs up @ 1,9 3×1`, `stairs up @ 1,10` to tầng 4; `stairs down @ 1,13 3×1`, `stairs down @ 1,12` to tầng 2
- `double bed @ 1,4 3×2`; `wardrobe @ 1,7 2×1`; `TV @ 7,4 1×2`; `wardrobe @ 1,15 1×2`; `double bed @ 1,19 3×2`; `TV @ 7,19 1×2`; `armchair @ 6,22`
- Both WCs open from their bedrooms, not from the hall. Bedroom doors hinged.

**Tầng 4** (9×26): as tầng 3, smaller balcony
```
         
         
####WWW##
#.......#
#.......#
#.......#
#.......#
#.......#
####D#D##
#SSS.#..#
#S##.#..#
####.####
#S##.DLL#
#SSS.#LL#
####D####
#....#..#
#....#..#
#....#D##
#.......#
#.......#
#.......#
#.......#
#.......#
####WDW##
    #~~~#
    #####
```
Labels: `P. ngủ 04 @ 5,6` · `WC 05 @ 7,9` · `hall @ 4,11` · `WC 06 @ 7,15` · `P. ngủ 03 @ 5,20` · `BC @ 6,24`

- `lift @ 6,12 2×2`; `stairs up @ 1,9 3×1`, `stairs up @ 1,10` to tầng 5; `stairs down @ 1,13 3×1`, `stairs down @ 1,12` to tầng 3
- `double bed @ 1,4 3×2`; `wardrobe @ 1,7 2×1`; `wardrobe @ 1,15 1×2`; `double bed @ 1,19 3×2`

**Tầng 5** (9×24), altar room and front terrace; the lift's top stop
```
         
         
####WWW##
#.......#
#.......#
#.......#
#.......#
#.......#
####D####
#SSS.D..#
#S##.#..#
####.####
#S##.DLL#
#SSS.#LL#
#....####
#.......#
#.......#
###WDDW##
#~~~~~~~#
#~~~~~~~#
#~~~~~~~#
#~~~~~~~#
#~~~~~~~#
#########
```
Labels: `P. thờ @ 4,5` · `P. giặt @ 7,9` · `hall @ 4,11` · `gym @ 4,16` · `sân @ 4,20`

- `lift @ 6,12 2×2`; `stairs up @ 1,9 3×1`, `stairs up @ 1,10` to the tum; `stairs down @ 1,13 3×1`, `stairs down @ 1,12` to tầng 4
- `altar @ 1,5 1×2`; `plant @ 1,4`; `plant @ 1,7`; `washing machine, basin, toilet @ 6,10 2×1`; `exercise machine @ 2,15 1×2`
- Double hinged doors from the gym to the terrace. A pergola covers part of the terrace.

**Tầng tum** (9×18), stair head between two roof terraces: **Santa arrives here**
```
         
         
#########
#~~~~~~~#
#~~~~~~~#
#~~~~~~~#
#~~~~~~~#
#~~~~~~~#
####D####
####.D..#
####.#..#
####.####
#S##.####
#SSS.####
####D####
#~~~~~~~#
#~~~~~~~#
#########
```
Labels: `sân (back) @ 4,5` · `kho @ 7,9` · `stair hall @ 4,11` · `sân (front) @ 4,15`

- `stairs down @ 1,13 3×1`, `stairs down @ 1,12` to tầng 5. **The lift does not come up here**: only its shaft top is drawn, inside the kho.
- Both terrace doors hinged. The roof plan shows a skylight over the stairs.

**Game notes**
- In and out: land on the back terrace of the tum, door to the stair hall, stairs to tầng 5, then lift
  or stairs. The lift serves tầng 1–5, so Santa must always use the stairs for the last floor.
- Tree: P. khách on tầng 2, right front corner, `x 6–7, y 21–22`.
- Dogs: P. khách and bếp (tầng 2), P. ngủ 01 (tầng 3), a hall dog on tầng 5 by the altar room.
  The one-tile hall between stairs and lift is a pinch point on every storey: do not place a dog in it.
- Tầng 1 is empty and can be used for scooters (none are drawn).

**Deviations**
- The middle bay is 5 tiles instead of 4.4, so the two stair flights can be told apart.
- The real stair is one U with winders; its open middle is solid here.
- The lift car is square on the plan and drawn 2×2. Lift door side is as drawn.
- A small ledge in front of the tầng 5 terrace, and the canopy beyond the tầng 2 balcony, are left out.

---

## V5. Đội Nhân Palace, corner unit: căn góc, WITH LIFT

**Source:** thanglongland.vn, https://thanglongland.vn/doi-nhan-palace/ (sheets "Mặt bằng căn hộ
góc"), seen 24.12.2026. Shophouse / liền kề project of 26 units in Vĩnh Phúc, Ba Đình, Hà Nội.
5 tầng + lửng + tum, lift in every unit. Handover stated as 2026, finished outside and bare inside.
**No price published.** Five-sided corner plot: back 11.0 m, left side 9.7 m, right side 2.2 m, front
3.56 m, slanted street front about 10 m. **Tầng 5 of this type is not published.**

**Rooms**
- Tầng 1 (75 m²): shop 53.5 m², WC
- Tầng lửng (45 m²): P. khách 26 m²; the rest is thông tầng (void)
- Tầng 2 (75 m²): SHC + bếp 53 m² with ăn (dining), WC 3.4 m²
- Tầng 3 and 4, identical (82 m²): sảnh (hall), P. ngủ 17.5 m² + WC, P. ngủ 16.5 m² + WC, two H. lang (short corridors), long balcony
- Tầng 5: not published
- Tầng tum (28 m²): stair hall, KT (technical, lift head), sân thượng 21 m²

**Tầng 1** (16×14), ground floor; streets at the bottom and along the slanted side
```
################
#...#LL#.......#
###D#LL#.......W
#S#.#D##.......#
#SS....#......# 
W............W  
W....#......D   
W..........D    
W.........W     
#........W      
#.......W       
#......#        
#.....#         
##WW###         
```
Labels: `WC @ 2,1` · `shop @ 7,7`

- `lift @ 5,1 2×2`, door at 5,3; same place on every storey
- `stairs up @ 1,3 1×2`, `stairs up @ 2,4` to the lửng. `toilet and basin @ 1,1 2×1`
- Two free-standing columns (5,6 and 7,4). Glass shopfront along the slanted side.

**Tầng lửng** (16×14), mezzanine
```
################
##SS#LL#..#    #
###S#LL#..#    W
#S#.#D##..#    #
#SS....#..#   # 
#........#   W  
W....#..#   W   
W......#   W    
#######   W     
#        W      
#       W       
#      #        
#     #         
##WW###         
```
Labels: `P. khách @ 4,7` · `hall @ 5,4` · `void over the shop @ 11,4`

- `lift @ 5,1 2×2`; `stairs up @ 1,3 1×2`, `stairs up @ 2,4` to tầng 2; `stairs down @ 2,1 2×1`, `stairs down @ 3,2` to tầng 1
- `sofa @ 1,5 1×3`; `coffee table @ 3,6`

**Tầng 2** (16×14)
```
################
##SS#LL#..#....#
###S#LL#..#....W
#S#.#D###D#....#
#SS....#......# 
W............W  
W....#......W   
W..........W    
W.........W     
#........W      
#.......W       
#......#        
#.....#         
##WW###         
```
Labels: `WC @ 8,1` · `bếp @ 12,3` · `ăn @ 10,6` · `SHC @ 5,9`

- `lift @ 5,1 2×2`; `stairs up @ 1,3 1×2`, `stairs up @ 2,4` to tầng 3; `stairs down @ 2,1 2×1`, `stairs down @ 3,2` to the lửng
- `kitchen counter @ 11,1 4×1`; `sink @ 14,2 1×2`; `dining table @ 8,6 2×2` (eight chairs)
- `sofa @ 2,7 2×1`; `sofa @ 2,10 2×1`; `sofa @ 4,8 1×2`; `round table @ 2,8 2×2`; `TV @ 1,8 1×2`; `plant @ 1,5`

**Tầng 3 and 4** (16×14) (one drawing for both)
```
################
##SS#LL#.......#
###S#LL#.......W
#S#.#D##.......#
#SS....D......# 
####D###D##..###
W....##..##.D~~#
W....D.##..W~~# 
W....#.#..D~~#  
W....##..W~~#   
#.......W###    
#......#        
#.....#         
##WW###         
```
Labels: `sảnh @ 5,4` · `P. ngủ 17.5 m² @ 3,8` · `P. ngủ 16.5 m² @ 12,3` · `WC @ 7,6` · `WC @ 6,8` · `H. lang @ 12,5` · `H. lang @ 9,7` · `balcony @ 12,8`

- `lift @ 5,1 2×2`; `stairs up @ 1,3 1×2`, `stairs up @ 2,4`; `stairs down @ 2,1 2×1`, `stairs down @ 3,2`
- `double bed @ 1,8 2×2`; `wardrobe @ 1,6 2×1`; `double bed @ 10,1 2×2`; `wardrobe @ 8,1`; `armchair @ 13,1`; `armchair @ 13,3`
- The bedrooms open from the sảnh (hinged). Each corridor has double hinged doors to the shared balcony, so the balcony links the two bedrooms.

**Tầng tum** (16×12), roof terrace: **Santa arrives here**
```
################
##SS####~~~~~~##
###S####~~~~~~##
###.####~~~~~~##
##.....#~~~~~## 
#W.....D~~~~##  
#W...##~~~~##   
######~~~~##    
##~~~~~~~##     
##~~~~~~##      
##~~~~~##       
########        
```
Labels: `stair hall @ 4,4` · `sân thượng @ 10,3` · `sân thượng @ 4,9`

- `stairs down @ 2,1 2×1`, `stairs down @ 3,2` to tầng 5
- The KT room (block at x 5–6, y 1–2) stands on the lift shaft: **the lift does not come up here**
- Double hinged door to the terrace. A steep tiled roof edge runs all round it (drawn as double wall).

**Game notes**
- In and out: sân thượng, double door, stair hall. Stairs down one floor, then lift.
- The missing tầng 5: simplest is to leave it out and link the tum to tầng 4. Do not draw a made-up one.
- Tree: tầng 2, middle of the slanted glass front, `x 7–8, y 8–9`, or lower left by the window, `x 4–5, y 11–12`.
- Dogs: SHC (tầng 2, the widest room in all six houses), shop (tầng 1), a bedroom on tầng 3.
- The balcony loop on tầng 3–4 (bedroom, corridor, balcony, corridor, bedroom) is a real juke route.

**Deviations**
- The slanted front is stepped at 45°. The plan is about one tile larger each way, so both WCs and corridors fit.
- WCs and corridors are slanted on the plan; here they are straight and simplified. This is the least exact storey in the file.
- No shop door is marked on the plan: the doors at 12,6 and 11,7 are my placement.
- The terrace is labelled 21 m² but drawn larger on the plan; I followed the drawing.

---

## V6 (spare). Đội Nhân Palace, row house: liền kề, WITH LIFT

**Source:** same page as V5, sheets "Mặt bằng căn hộ điển hình", seen 24.12.2026. Vĩnh Phúc, Ba Đình,
Hà Nội. Building 11.0 × 5.5 m. Same project facts as V5, no price. **The roof level (tum) of this type is
not published**, so there is no confirmed way in from the roof. That is why it is the spare.

**Rooms**
- Tầng 1 (59 m²): shop 44 m², WC
- Tầng lửng (39 m²): P. khách 15.5 m²; void over the front of the shop
- Tầng 2 (59 m²): bếp + ăn 14.5 m², kho, WC 3.7 m², P. SHC 21.5 m²
- Tầng 3 and 4, identical (66 m²): P. ngủ 15.5 m² + WC, P. ngủ 16.3 m² + WC, two balconies
- Tầng 5 (66 m²): P. thờ 19.5 m², P. ngủ 16.3 m² + WC, two balconies

**Tầng 1** (9×19), ground floor, street at the bottom
```
         
         
##WWWWW##
#SS.....#
####....#
#..#....#
#..#....#
#..D....#
####....#
#LL#....#
#LLD....#
####....#
#.......#
#.......#
#.......#
#.......#
#.......#
#.......#
##DDDDD##
```
Labels: `shop @ 5,14` · `WC @ 1,6`

- `lift @ 1,9 2×2`, door at 3,10; same place on every storey
- `stairs up @ 1,3 2×1` to the lửng: start at x 2, turn, climb along the left wall over the WC. `toilet and basin @ 1,5 1×2`
- **Roller shutter across the street front** (dashed line on the plan)

**Tầng lửng** (9×19), mezzanine
```
         
         
##WWWWW##
###.....#
###.....#
###.....#
#S#.....#
#S......#
####....#
#LL#.SSS#
#LLD.####
####....#
#########
#       #
#       #
#       #
#       #
#       #
##WWWWW##
```
Labels: `P. khách @ 4,6` · `hall @ 4,10` · `void over the shop @ 4,15`

- `lift @ 1,9 2×2`; `stairs down @ 1,6 1×2` to tầng 1; `stairs up @ 5,9 3×1` to tầng 2
- `sofa @ 7,3 1×3`; `coffee table @ 5,4 1×2`; `TV cabinet @ 3,3 1×3`

**Tầng 2** (9×19)
```
         
         
##WWWWW##
#..#....#
#..D....#
####....#
#..#....#
#..D....#
####....#
#LL#.SSS#
#LLD.####
####.SSS#
####.####
#.......#
#.......#
#.......#
#.......#
#.......#
##WWWWW##
```
Labels: `kho @ 1,3` · `WC @ 1,6` · `bếp + ăn @ 6,6` · `P. SHC @ 4,16`

- `lift @ 1,9 2×2`; `stairs up @ 5,9 3×1` to tầng 3; `stairs down @ 5,11 3×1` to the lửng
- `kitchen counter @ 7,3 1×5` (hob); `dining table @ 4,5 2×2` (six chairs); `sofa @ 7,14 1×3`; `coffee table @ 5,14 1×2`; `armchair @ 5,13`; `TV cabinet @ 1,13 1×3`

**Tầng 3 and 4** (9×21) (one drawing for both)
```
  #####  
  #~~~#  
###WDD###
#.......#
##D#....#
#..#....#
#..#....#
#..#....#
####D####
#LL#.SSS#
#LLD.####
####.SSS#
####D####
#..#....#
#..#....#
#..#....#
##D#....#
#.......#
###WDD###
  #~~~#  
  #####  
```
Labels: `balcony @ 4,1` · `P. ngủ 15.5 m² @ 4,6` · `WC @ 1,6` · `hall @ 4,10` · `P. ngủ 16.3 m² @ 4,14` · `WC @ 1,14` · `balcony @ 4,19`

- `lift @ 1,9 2×2`; `stairs up @ 5,9 3×1`; `stairs down @ 5,11 3×1`
- `double bed @ 5,4 3×2`; `toilet, basin, shower @ 1,5 1×3`; `double bed @ 5,15 3×2`; `toilet, basin, shower @ 1,13 1×3`
- Hinged room doors, double hinged balcony doors

**Tầng 5** (9×21)
```
  #####  
  #~~~#  
###WDD###
#.......#
#.......#
#.......#
#.......#
#.......#
####D####
#LL#.SSS#
#LLD.####
####.SSS#
####D####
#..#....#
#..#....#
#..#....#
##D#....#
#.......#
###WDD###
  #~~~#  
  #####  
```
Labels: `balcony @ 4,1` · `P. thờ @ 2,5` · `hall @ 4,10` · `P. ngủ @ 4,14` · `WC @ 1,14` · `balcony @ 4,19`

- `lift @ 1,9 2×2`; `stairs up @ 5,9 3×1` to the tum (not published); `stairs down @ 5,11 3×1` to tầng 4
- `altar @ 7,4 1×2`; `plant @ 7,3`; `plant @ 7,6`; `carpet @ 4,4 2×3`; `double bed @ 5,15 3×2`

**Game notes**
- In and out: no published roof plan. If this house is used, Santa can land on the back or front
  **balcony of tầng 5**, which is on the plan, and use its double door.
- Tree: P. SHC on tầng 2, front left corner, `x 1–2, y 16–17`.
- Dogs: P. SHC, P. khách on the lửng, shop. The shop with its shutter closed suits a guard dog and scooters.

**Deviations**
- The stair to the lửng is shortened to two tiles on tầng 1. On the lửng only its top end is drawn.
- The balustrade of the lửng is drawn as a wall.
- Armchairs and side tables in the SHC are thinned out.

---

## What Vietnamese town-house plans have in common (for the art)

- One narrow, deep slab: 4–6.5 m wide, windows only at the two ends, blank long side walls.
- Three zones on every storey: back room, middle core (stairs, lift, WC), front room. Doors are in the
  middle, so you always cross the core.
- The core stays in the same place all the way up. The lift stands beside or opposite the stairs.
- Order of storeys: shop, parking or living room at the street; kitchen and family room next; bedrooms in
  the middle; **altar room (phòng thờ) and laundry at the top**, beside the roof terrace.
- In every plan seen that has an altar room (V3, V4, V6 and the two unused types below), it is on or next to
  the top floor.
- The stair always ends in a small room on the roof (tum) with a door to the terrace. In both lift houses
  with a tum plan, **the lift stops one storey below the terrace**.
- A mezzanine (lửng) over a tall shop or kitchen is common: V1, V5 and V6.
- Small balcony on the street side of each bedroom floor, usually narrower than the house.
- Drawing style: black walls, thin dimension chains outside the walls with column grid bubbles (1–5, A–B or
  X1–X4), room name in the middle with "m²" or "M2", white tile floors in the shared rooms, wood in
  bedrooms, grey for WC, balcony and terrace. Title under each plan: "MẶT BẰNG TẦNG 1".

## Sites

| Site | Result (24.12.2026) |
|---|---|
| thanglongland.vn, platinum-longbien.vn, tbland.net, vinhomesland.vn | worked, unit plans used here |
| bietthuvinhomesriverside.biz | worked, real resale listings with prices, photos only |
| archdaily.com | worked, V1 |
| thuviennhadat.vn, themanorcentralhanoi.com | worked; plans seen but not used (see below) |
| batdongsan.com.vn, nhadat.cafeland.vn | bot check: stopped there |
| muaban.net, guland.vn, alonhadat, mogi, homedy | listings with photos and text only in what I found |
| nhatot.com | nothing found through search |

Two further real types were seen and could replace a house, both **without a lift**: Terra An Hưng shophouse
(Hà Đông, 6.5 m wide, 5–6 storeys + lửng + tum with laundry and drying terrace,
https://thuviennhadat.vn/bat-dong-san/mat-bang-shophouse-terra-an-hung-chi-tiet-30862.html) and The Manor
Central Park shophouse (Hà Nội, 75 m² plot, 5 storeys + lửng, roof garden,
https://themanorcentralhanoi.com/mat-bang-thiet-ke-shophouse-bac-the-manor-central-park-mau-shas-l-j.html).

## Not confirmed

- No floor plan of an ordinary private resale house was found; every plan here is a developer's or an architect's.
- No single-storey rural house (nhà cấp 4) with a real plan was found, so none is included.
- V5 tầng 5 and V6 tum are not published. V4, V5 and V6 are new projects: I did not see photos of finished interiors.
- No plan shows scooters, and none has a separate light well (giếng trời). V3 has an open stair void and V4 a skylight over the stairs.
- A water tank is named only on the V2 plan. Terrace tanks and scooters elsewhere would be set dressing.
- Tree, dog and landing places are my suggestions, not from the sources.
