# Pukki ja Piskit — design

Mobile browser game (portrait, touch). You are Santa. Slide down the chimney, sneak
through the house, put the gifts under the tree, get back up the chimney. Household dogs
try to bite you and rip your clothes off. **Playability first.**

- A pool of 25 houses: 5 countries x 5 houses, in order **USA, Finland, Switzerland, Japan,
  Vietnam**. One run draws 3 per country, 15 in all (`src/game/run.ts`).
- The end screen shows **gifts delivered** and a shared high-score list (`api/scores.ts`,
  one JSON file in Vercel Blob). The game works without it.
- English only. Storybook-cartoon look. Hosted on Vercel.

## Feel targets (the things that make it playable)

- One thumb steers (floating joystick, appears where the left thumb lands), the other
  thumb taps **JUMP** (big button, bottom right). Keyboard on desktop: WASD/arrows + Space.
- Santa accelerates fast and stops fast (no ice-skating). Top speed about 3.4 tiles/s,
  with cookie 5 tiles/s. Slides along walls and furniture corners instead of sticking.
- A house takes 40–90 s. Restart after game over is one tap.
- Every hit is readable: dogs telegraph (stop, crouch, "!" bubble, growl) for at least
  0.35 s before a lunge. Being bitten is never a surprise from off screen: an edge arrow
  shows a chasing dog that is outside the view.
- Juice: screen shake on bite, clothes fly off in an arc and land on the floor, hit-stop
  60 ms, dust puffs, gift sparkle, squash and stretch on jump and landing.

## Rules

### Clothes are health
Six pieces: hat, beard, coat, gloves, boots, trousers. A bite rips one off (the piece at
the latch spot, else a random one). Lose the sixth and Santa stands in trunks and a white
sleeveless shirt: game over. After a bite Santa is invulnerable for 1.2 s and blinks.
Lost clothes stay lost between houses. Clothing pickups in houses give a piece back
(a pickup of a piece he still wears turns into whichever piece he is missing).

### Jump
Tap = hop, about 0.45 s in the air, 0.25 s cooldown after landing.
- While in the air ordinary bites miss.
- **Jumping shakes latched dogs off** (they tumble away and are dazed for 1.5 s).
- Santa can jump over `low` furniture (coffee table, toy box) and over small dogs.

### Dogs
States: sleep, idle/patrol, alert (telegraph), chase, lunge, latched, tug, tumble/dazed,
eat, return. Dogs see in a cone and hear in a radius; running is louder than walking
slowly (joystick pushed less than half = sneaking: quieter, slower). Walls block sight.
A dog that loses Santa for a few seconds goes back to its spot.

Two kinds of attack:
- **Bite**: a lunge that connects rips a piece at once. The dog then runs off with the
  piece as a trophy for a few seconds (gives the player breathing room).
- **Latch** (yorkie, bernese; the chihuahua only barks and wakes the others): the dog hangs on (beard, hat, coat, glove, boot
  or trousers). Each latched small dog slows Santa by 15 %, a bernese by 45 %. A latched
  dog tugs: after 3 s hanging it rips that piece off and drops away. **Jump to shake it
  off** before that. A "JUMP!" hint pulses the first times a dog latches.

Breeds (see `BreedId` in `src/types.ts`): yorkie in every country; labrador + bulldog
(USA), lapphund + spitz (Finland), bernese + stbernard (Switzerland), shiba + akita
(Japan), ridgeback + chihuahua (Vietnam). Each has its own speed, senses and trick.
A labrador that finds a cookie stops to eat it (the player can use that... or lose the cookie).

### Gifts, cookies, exit
- Santa carries `gifts` gifts (1–4). Standing next to the tree for 0.6 s places one;
  stay there and the next follows. No button needed. Each placed gift counts at once
  toward the total, even if he is caught later.
- When all are placed the fireplace glows and an arrow points to it. Walk into the
  fireplace to climb out: house done.
- Cookies (on a plate with milk): +50 % speed for 5 s.
- Leaving through the chimney before all gifts are placed is not possible.

### Flow
Title -> rooftop card (country, house name, n/15) -> chimney drop -> house -> chimney up
-> rooftop -> next house ... after the country's third house a country-complete card -> next country.
Game over or all 15 done -> end screen: "You delivered N gifts", play again.
Pause button (top right) with resume / mute / quit.

### Difficulty curve
House 1 of the USA is a tutorial: one sleeping bulldog, one yorkie, 1 gift, hints.
Each country introduces its two breeds in houses 1–2, mixes them in 3–4, and house 5 is
the big one. Later countries: bigger houses, more dogs, more gifts, fewer cookies.

## Look
Storybook cartoon: thick warm dark-brown outlines (not black), slightly wobbly shapes,
flat fills with one soft shade and one highlight, paper-grain overlay, cosy night-time
lighting (dark blue ambience, warm light pools from the fireplace, tree and lamps).
3/4 top-down view like a classic adventure game: you see characters from the front/side,
floors from above, the faces of north walls. Everything is drawn in code on Canvas 2D
(no image files), cached to offscreen canvases where static.

## Code layout and ownership

| Path | Owner | What |
|---|---|---|
| `src/types.ts` | architect | all shared contracts. Nobody else edits it. |
| `src/game/**`, `src/main.ts`, `index.html`, `src/style.css` | engine agent | loop, input, camera, physics, dog AI, HUD, screens, flow |
| `src/art/**` | art agent | implements `ArtApi`, exported as `art` from `src/art/index.ts` |
| `src/audio/**`, `tools/gen-audio.mjs`, `tools/audio-manifest.json`, `public/audio/**` | audio agent | implements `AudioApi`, exported as `audio` from `src/audio/index.ts`; generates all sound with ElevenLabs |
| `src/levels/**` | level agent | the 25 houses, exported as `LEVELS` from `src/levels/index.ts`; bonus houses in `diehard.ts` and `bonus.ts`, test house in `demo.ts` |
| `api/scores.ts`, `src/dev.ts` | architect | high-score function; development menu |

Stack: Vite + TypeScript, Canvas 2D, Web Audio; the only runtime dependency is
`@vercel/blob`, used by the high-score function.
`npm run dev` (port 5199), `npm run typecheck`, `npm run build`.

Agents never commit, push or deploy: the architect does that.

## Additions (second round)

### Platforms: jump onto furniture to juke dogs
See `FURNITURE_HEIGHT` and `PLATFORM_Z` in `src/types.ts`.
- `platform` pieces (sofa, armchair, table, bed, bench): jump towards one and Santa lands
  ON it. He can walk on top (slower, 70 %), hop to a touching platform, or hop off any
  side. Walking off an edge is a small hop down, no jump needed. Jumping from a platform
  clears a neighbouring `low` piece or a dog.
- On top he is out of reach of bites and latches from dogs that cannot climb. Dogs that
  lost him this way circle the piece, bark and jump up at it (readable, funny).
- It must not be a safe camping spot: after 2.5 s on the same piece the dogs below get
  bolder: small dogs start scrambling up one at a time (yorkie: 1 s scramble
  telegraph, then they are on top and can latch), the ridgeback and the shiba can leap
  onto a platform at any time (their trick), and barking wakes sleepers nearby. Big dogs
  (bernese, stbernard, bulldog) never get up, but a stbernard or bernese rests its paws
  on a sofa or bench and can bite Santa if he stands on the edge tile next to it.
- Gifts cannot be placed from a platform. Latched dogs still shake off when he jumps.
- `low` pieces stay jump-over only. `tall` pieces block everything.

### Storeys, stairs and entries
(The first point is superseded by "Storeys" in the third round.)
- Houses can show several storeys in one grid (side by side or stacked), joined by `S`
  stair tiles. Dogs use stairs too. Optional `labels` name the storeys on the floor.
- The entry/exit object is always the `fireplace` piece; its `variant` (see `ENTRY`)
  makes it a fireplace, kitchen range, irori, kamado, balcony door, roof ladder or loft
  ladder, and the rooftop scene shows the matching roof (chimney, smoke vent, balcony,
  roof terrace).
- Layouts follow real traditional house types: see `docs/layouts/<country>.md`.

### World map between countries
After a country's last house: country-complete card, then a storybook world map on
which the sleigh flies a dotted arc from the finished country to the next one (about
4 s, tap to skip), then the next country's first rooftop card. Also shown briefly at the
start (North Pole to the USA).

## Additions (third round): real houses, storeys, doors, USE, elevator

### Real houses only
Every house is a real house taken from a real-estate listing in its country
(`docs/layouts/real/<country>.md`): no invented or composite plans. The rooftop card
shows what it is (`LevelDef.real`: place, listing notation such as "4h+k+s · 112 m²").
The older `docs/layouts/*.md` studies are background reading only.

### Storeys
A house has one or more storeys, each its own map (`StoreyDef`). Only the storey Santa
is on is shown and simulated in full; dogs on other storeys keep sleeping/patrolling in a
cheap way and can be heard faintly. The HUD shows the storey ("2 / 4", with the names).
- **Stairs / ladders** (`S` tiles + `links`): walking onto the tile takes Santa to the
  other end after a short stair animation (about 0.6 s, footsteps). **Dogs never follow
  up or down stairs**: a chasing dog stops at the foot, barks, waits a few seconds and
  goes home. A latched dog comes along with Santa (he still has to jump to shake it off;
  it then stays on the new storey, dazed).
- It must not be free safety forever: barking at the stair foot wakes dogs on the storey
  the dog is on, and dogs on the storey Santa arrives at may have heard the noise.

### USE button
A second button next to JUMP (smaller, above-left of it). It lights up and shows an icon
when something usable is in reach (nearest usable thing within about 1 tile in front of
Santa); otherwise it is dimmed. Keyboard: E or Enter.
- **Doors** (`D` closed / `d` open): USE opens or closes the door Santa faces. Doors
  animate (0.25 s) and make a sound that nearby dogs can hear (closing gently while
  sneaking is quieter). Santa cannot walk through a closed door.
- **Dogs and doors:** a closed door blocks dogs, their sight and most of their hearing.
  A dog that is chasing Santa scratches and bumps the door (it shakes). The clever breeds
  (labrador, lapphund, bernese, shiba, ridgeback) try the handle after 2 s (the labrador
  after 1 s) and then every second, each try with a 50 % chance; the others cannot open it
  and give up after about 4 s. So closing a door buys time, it is not a wall. Numbers:
  `DOOR` and `BREEDS` in `src/game/config.ts`.
- **Elevator** (`L` tiles + `elevators`): Santa stands in it and presses USE: a small
  panel lists the storeys; tap one. Doors close (dogs cannot come in once they are
  closed; a dog already latched rides along), about 1 s per storey, a ding, doors open.
  The elevator is slow and noisy on purpose: stairs are faster for one storey, the
  elevator wins over three or more. If Santa is bitten in the doorway the doors reopen.
- USE near nothing does nothing. Placing gifts and picking things up stay automatic.

## Additions (fourth round): local languages and the mum

### Santa speaks the local language
Santa of course speaks every country's language to the local dogs. His spoken lines
(shushing and sweet-talking dogs, "my beard!", cookie, cheer, game over) exist in
English (USA), Finnish, Swiss German flavoured German, Japanese and Vietnamese, same
jolly voice. `audio.setLanguage(country)` at house start picks the set. Wordless sounds
are shared.

### Easter egg: the mum in her bathrobe
In a few houses (rare, never the first house of a country) the dog is easy to sneak
past, but the mum of the house is still up in the tree room in her bathrobe (kylpytakki),
dozing in an armchair or sipping something warm.
- She has a vision cone like a dog but poor hearing: sneaking behind her works.
- If she spots Santa: "!" bubble, she calls out in the local language that her child
  wished for a little brother (cheeky, family-friendly, no more than that), hearts over
  her head, and she comes after him arms out: a bit slower than Santa, opens doors at
  once, does not use stairs or the lift, cannot climb furniture.
- If she reaches him she hugs on tight like a latching dog: Santa is slowed by 50 %.
  Jump to wriggle free (it takes TWO jumps within 2 s; the first loosens her grip). If
  he does not get free within 4 s she pulls off one piece of clothing as a keepsake and
  lets go, delighted. Free: she spins dizzy for 3 s, then chases again while she can
  see him; out of sight for 5 s she shrugs and goes back to her chair.
- Gifts can still be placed while she is dizzy or away. She never blocks the exit
  storey: once Santa is on another storey she gives up.
- **Mum and dogs never share a room** (`src/game/hush.ts`). A dog in her room, or on its doorstep, is hushed ("Shh!", sound `mom_hush`, a "..." over the dog): it lets go of Santa, drops what it carries, trots out by the nearest door (nudging a shut one open), sits 2.5 s and goes home calm. Other dogs path round her room; a chasing dog runs up to her door and is turned back there. No dog starts to notice Santa while he is in her room. Dogs whose home is her room are moved to the nearest other room when the house starts (a dog with nowhere to go is left out that night). The rule also runs on storeys Santa is not on.
- **Her hold** is drawn at random per grab (`MomHold`): `arm` (both hands round his arm, pulling), `hug` (round his middle), `piggyback` (on his back, feet off the floor). It changes the picture only, not the rules.

## Additions (fifth round): film-homage houses and Grinch night

Homages only: no film names, character names, quotes or logos anywhere in the game.
All four are reachable from the dev menu (section "Bonus"); they do not appear in
normal runs until the owner says so.

### Grinch night (a twist on any normal house)
Dev menu toggle "Grinch night" (later: about one random house per run, never a
country's first). Santa is green (`SantaPose.grinch`), the house's gifts already lie
under the tree, the sack starts empty. USE/auto-collect at the tree takes one gift per
0.6 s. When the last gift is lifted the tree topples (`drawTreeFall`, `tree_fall`,
screen shake), every dog in the house wakes and comes to look, and Santa must get out
the way he came. Score counts the gifts carried out. Rooftop card: "Grinch night:
take the gifts!". Music and everything else as the normal house.

### "The Trap House" (`special: 'traps'`, id `bonus-traps`) — no dogs
The real USA two-storey colonial (usa-5) re-dressed; the family is away and a kid has
booby-trapped it. Traps per TrapKind in types.ts. Toy cars are visible but small:
sneaking speed over them is safe, running slides. Paint cans swing over the stair tiles:
time the gap. Hot knob glows faintly red: go round another way. Tarantula: jump over it.
A slide or a hit makes a loud crash; three crashes "wake the neighbours": a timer of
40 s starts to finish the house. Clothes are lost to paint cans and the hot knob only.
4 gifts.
Since 26.12.2026 the house has people (`SET_PIECES.traps` in `levels/bonus.ts`, drawn by
`art/traphouse.ts`): two burglars the traps have already dealt with lie out cold on the ground
floor, a long thin one by the family room's south wall with a tin of paint, a short round one in
the dining room's south-east corner with an iron. They are scenery: Santa is moved round them and
they groan. The kid hides at the foot of his bed upstairs; the first time he sees Santa (4.5 tiles,
nothing in between: the doorway of his room) he screams, both hands on his cheeks. Once a house.
The scream counts as one crash; if the neighbours are already up it takes 10 s off their clock
instead, never leaving less than 12 s (`KID` in `config.ts`). His room is optional (the trousers).

### "A Pet for Christmas" (`special: 'pet'`, id `bonus-pet`) — no dogs
A small-town American house. Rooftop card shows the three rules: no bright light, no
water, no food after midnight. The pet (cute, furry, big ears, our own design) wakes in
its box, adores Santa and follows him (cannot open doors, cannot climb platforms, waits
at stairs then finds its way after 4 s). Crossing a `puddle` trap or the bathroom's wet
floor splits it in two (max 16; 8 until 26.12.2026). Since then a litter of three wakes in the box
(one before), the house has six puddles (three before), and a biter with nobody to chase runs to
the nearest water in the dark and comes out as two (`PET.thirst`, `PET.swim`): a house left to
itself fills up, and light on the water stops it. A clock shows the time; at `midnight` it chimes; after
that any pet reaching a cookie pickup or the buffet eats and turns into a biter 2 s
later: fast, small, latches like a yorkie (jump to shake off, rips a piece after 3 s),
cackles. Biters cannot enter a lit room and flee from light; rooms start dark except the
hall; `lightswitch` traps toggle a room. Pets sleep in the light too (so a lit room parks
them). Santa wins by delivering 3 gifts and leaving; bonus line on the end card if the
pet stayed single ("You followed the rules").

### "Korvatunturi" (`special: 'herders'`, id `bonus-herders`) — no dogs
A reindeer herder's log house in Lapland, deep snow outside the windows, country
'finland'. Roles flipped: three herders (old man, big son, boy with a lantern) are up,
waiting to catch the real Santa. They see well in their lantern cone and badly outside
it, hear running, open doors at once, use stairs (the only hunters who do), cannot climb
furniture. Caught = held for 1 s then a piece of clothing is taken as proof and Santa is
shoved free (2 s of safety). Jump stuns a grabbing herder for 2 s. The boy is fast but
scared: he runs to fetch the others instead of grabbing. 3 gifts, tree in the tupa.

## Additions (sixth round): six more film-homage houses

Same rules as the fifth round: homages only, no film or character names, quotes or
logos. Dev menu "Bonus" section only. Characters are drawn with `drawCreature`.
Normal dogs may appear only where stated.

### "Outpost 31" (`special: 'outpost'`, id `bonus-outpost`)
Antarctic research station, one storey, long corridors, rec room with the tree,
kennel (a room with one door), generator room, snow outside. Six identical huskies
(sleepy, friendly: they follow Santa a little and wag; they do not bite). One, chosen
at random each play, is the impostor: no breath cloud (`breath` false; all real ones
puff every 2 s), ignores cookies. Goal: lure/shoo the impostor into the kennel and shut
the door with USE, then deliver 3 gifts. Shutting a real dog in makes it howl (all
huskies restless for 8 s, running about). If Santa stays within 2 tiles of the
impostor for 4 s in total, or after 60 s, it reveals itself (`impostor`): fast, opens
any door at once, latches like a dog (rips a piece after 3 s, jump shakes it off);
each sleeping husky it touches turns into another one after 3 s. It will not enter
lit rooms/corridors; rooms start dim; light switches per room, and the generator
switch lights everything for 10 s (60 s cooldown). Exit is always possible.
End gag on the win card: one husky in the snow, no breath.

### "101st Puppy" (`special: 'puppies'`, id `bonus-puppies`)
A London townhouse, three storeys, the tree in the drawing room. 15 spotted puppies
(`puppy`), awake and delighted: they run to Santa and swarm his feet. One puppy is
harmless; each puppy within 1 tile slows Santa by 12 % (max 70 %); 5 or more around
him for 2 s = he trips (`puppy_pile`): falls, 1.5 s down, the puppies run off with one
piece of clothing (it lies in their basket and can be fetched back). Puppies cannot
climb stairs or furniture, are stopped by doors, and chase a dropped cookie: picking
up a cookie here does not boost Santa, it is thrown where he faces and all puppies in
sight pile onto it for 5 s. Two grown spotted dogs asleep by the tree (use labrador
behaviour and art; they bite if woken; the pile noise wakes them). 3 gifts.

### "Scissors" (`special: 'scissors'`, id `bonus-scissors`)
A pastel suburban bungalow, one storey, hedges cut into animal shapes in the garden
tiles. No dogs. The gentle `scissorman` wanders between rooms on a slow route, trimming
things. He is curious and walks toward Santa when he sees him, wanting to help with the
gifts; if he comes within reach he accidentally snips off one piece (`scissors_snip`,
then `scissorman_sorry`, he backs off ashamed for 6 s). He is slow (60 % of Santa), opens
doors slowly (2 s), cannot climb. Santa can give him something to do: USE on a hedge or
the ice block in the garden makes him go and sculpt it for 12 s. 3 gifts.

### "Who You Gonna Call" (`special: 'ghosts'`, id `bonus-ghosts`)
A tall old New York townhouse, three storeys. Four `ghostdog`s. Inverted rules: they
drift straight through walls and furniture, but cannot pass through a doorway whose
door is CLOSED (doors are warded) and cannot enter lit rooms; they do use stairs
(floating). They do not bite: touching Santa chills him (frozen 1.2 s, then slowed 5 s)
and the second chill within 10 s takes a piece. Jumping does nothing; they lose him
quickly. So the player closes doors behind him and lights rooms. All rooms start dark
with doors open. 4 gifts.

### "Room 237" (`special: 'hotel'`, id `bonus-hotel`)
One floor of a snowed-in mountain hotel: a ring corridor of patterned carpet with
rooms off it, the tree in the lounge, the chimney in the kitchen. A `trike` circles the
ring corridor on a fixed `route`, fast and loud on wood, silent on carpet (listen for
the rhythm): being run into knocks Santa down and a piece flies off. Two normal dogs
(St. Bernards, asleep in rooms). Doors of some rooms are locked. After the gifts are
placed the way back to the kitchen is blocked (a door locked) and Santa leaves through
the hedge maze outside (garden floor, hedge walls) to the sleigh, with the trike's route
now running through the maze. 3 gifts.

### "The Penthouse" (`special: 'cat'`, id `bonus-cat`)
A gothic city penthouse, two storeys, big windows, tree in the salon. No dogs: one
`cat`. It walks along furniture: platforms are ITS ground (it jumps table to sofa to
shelf), and it avoids the floor. It pounces on Santa from above when he passes within
1.5 tiles of the piece it sits on, or stands on a platform himself; a pounce scratches a
piece off unless he jumps at the right moment (then it sails past and is stunned 2 s).
It ignores cookies, hates water (puddle tiles stop it), and can open no doors but uses
the balcony ledges between rooms. Safe ground is open floor away from furniture. 3 gifts.

### Film-wink lines and language (owner decision, overrides "no quotes" above)
Bonus houses are always spoken in English (`audio.setLanguage('usa')`), whatever
their wall look, except Korvatunturi (Finnish). Santa says short winks at each film's
famous lines, twisted to fit Santa and dogs (never the verbatim line), with a speech
bubble. `audio.play('bonus_quote', { variant: '<id>:<moment>' })`. One line per moment
per house visit. Moments: enter (dropping in), hit (first piece lost), mid (a house
event), win (leaving).

| House | enter | mid | hit | win |
|---|---|---|---|---|
| diehard-1 | "Come out to the roof, have a few cookies..." | (finding the boots) "Now I have boots. Ho, ho, ho." | "Nine million dogs in the world, and I get these." | "Yippee-ki-yay, Mr. Barker." |
| bonus-traps | "This is my chimney. I have to deliver it." | (first slide) "Aaaaah!" hands on cheeks | "Keep the coat, ya fluffy animal." | "Merry Christmas, ya fluffy animal." |
| bonus-pet | "No light, no water, no snacks. Easy." | (midnight) "Uh-oh. After midnight." | "Bright light! Bright light!" (when he flips a switch on a biter) | "He's a keeper. Mostly." |
| bonus-outpost | "First dog I see without breath gets the kennel." | (reveal) "You've got to be kidding me." | "Nobody trusts any dog now." | "Why don't we just wait here a while... see what happens." |
| bonus-puppies | "Fifteen? I counted a hundred and one." | (pile) "Too many spots!" | | "Not one for a coat, thank you." |
| bonus-scissors | "Hello? Anybody home?" | (he sculpts) "Now that is a haircut." | "I know. You didn't mean it." | "Hold my sack? ...Never mind." |
| bonus-ghosts | "I ain't afraid of no dogs." | (first chill) "He chilled me." | "Who am I gonna call?" | "I came, I saw, I delivered." |
| bonus-hotel | "Heeere's Santa!" | (trike passes) "All work and no cookies..." | "Come and play with us? No thanks." | "Never staying in room 237." |
| bonus-cat | "Hello, kitty." | (pounce dodged) "Nine lives. Eight now." | "Bad kitty." | "Meow." |
| bonus-herders (Finnish) | "Korvatunturi. Koti." | "Ne luulevat, että minä olen se pukki." | "Varovasti, pojat!" | "Kiltit lapset saavat lahjat." |
| Grinch night | "My heart is two sizes too small tonight." | (tree falls) "Oops." | | "Maybe Christmas doesn't come from a sack." |

## Round: specials in the run

Overrides the earlier rounds where they differ ("three houses per country", "bonus houses only in
the dev menu", "a bonus house ends the USA in Die Hard mode").

**Why.** Somebody who plays only a little should meet a house with a twist early, and then often.

**Run layout.** A run is still 15 houses. Houses **3, 6, 9 and 15** are special houses (the
film-wink houses and the tower); the other 11 are normal houses, drawn per country: any of its
five, in any order (round "more random runs", 26.12.2026). Only a new player's house 1 is fixed:
`usa-1`, the smallest house, one gift and one dog:

| House | 1 2 | 3 | 4 5 | 6 | 7 8 | 9 | 10 11 12 | 13 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|
| | USA | special | Finland | special | Switzerland | special | Japan | Vietnam | special |

So the countries give 2 + 2 + 2 + 3 + 2 normal houses, and a special house follows the USA,
Finland, Switzerland and Vietnam (`HOUSES_PER_VISIT`, `SPECIAL_AFTER` in `src/game/run.ts`).

**Which special.** Drawn from the run seed and from what this device remembers
(`localStorage`: `pukki.runs` = runs begun, `pukki.seen` = ids of special houses dropped into).
- Houses 3, 6, 9 and 15 are each drawn from all the special houses not yet in this run, for a
  new player too (until 26.12.2026 a new player always got the Trap House at 3 and London at 6,
  and house 3 was one of the gentler four).
- Never the same one twice in a run. The ones he has not met yet are drawn first.
- The tower (`diehard-1`) is the longest: only ever house 15, with a chance of one in four, and
  never on a first playthrough. In Die Hard mode it is always house 15 (the run stays 15 long).
- `?specials=a,b,c,d` fixes the four (names without `bonus-`, `diehard` for the tower; an empty
  place = as drawn). Such a run is not sent to the high scores. The dev menu has the same
  pickers and a "next run is a first playthrough" switch, which forgets both keys.

**Detours.** A special house need not be in the country the run is in. When it is not, the sleigh
makes a detour: the map says "Detour: ..." in gold, the flight is short (3.2 s, a tap skips it as
always), and afterwards the map flies on from there to the next country.
- `bonus-outpost`: "Detour: the far north", a lone stop on the ice beside the North Pole.
- `bonus-puppies`: "Detour: London". There is no UK in the run: only this stop has the flag.
- A house set in the USA (traps, pet, scissors, ghosts, hotel, cat, the tower) met elsewhere:
  "Detour: back to the USA". `bonus-herders` elsewhere: "Detour: Lapland, Finland".
- In its own country (a USA house as house 3, Korvatunturi as house 6) there is no flight: it is
  simply the last house of that country.

`LevelDef.detour` holds the words, and for London and the far north a `spot` (name, place on the
map, flag) that the cards, the HUD badge and the map show instead of the country. `country` stays
as it was for the sound, the language and the look of the house.

**Cards and counts around a detour.**
- "USA done!" comes after the last house in that country: after house 3 when it is a USA house,
  after house 2 when house 3 is a detour. The button names the next country of the run ("Fly to
  Finland", or "Fly home" before a last detour); the detour is the surprise on the map.
- Coming back from a detour there is no "done" card, and after house 15 the end screen follows.
- Rooftop card and HUD count every house of the run: "House 6 / 15 · special", "6/15".
- The end card has one column per country (its normal houses) and a star column for the four
  special houses. A high score counts all 15.
- The rooftop card of a special house shows its three lines (the twist) before he goes in, as it
  did from the dev menu. Dog pages come only for real dogs in the house (two houses have some).

**High scores.** At most 47 gifts in 15 houses, in both modes (`LIMITS` in `api/scores.ts`).

**Not built.** London and the far north have no rooftop or skyline of their own yet: they use the
look of their `country` (USA, Finland).

## Additions (Grinch run, home is Finland)

**Grinch run.** Once a run has been played to its end screen on a device (won or lost;
`localStorage` `pukki.finished`, cleared with the first-run reset), the title has a second button,
"Play as the Grinch": the whole run of 15 houses as the Grinch. `?grinch=1` and the dev menu still
turn every run into one. A Grinch run never goes on the high-score list.
- The stolen gifts count into the run's total when he gets out with them; cards say "stolen", not
  "delivered", and a won run ends with "What a haul!".
- He steals in the special houses too. Each keeps its own rules and tune, and when the tree falls
  it answers in its own way (`Rules.treeFell`): traps = the neighbours wake at once (the countdown
  starts); pet = the fuse blows, lamps out, the pet is out of its box; herders = all come looking
  at the tree; outpost = lamps out, the kennel springs open, every husky up; puppies = all run to
  the tree, or to the foot of the stairs; scissors = he comes to "help"; ghosts = lamps out and
  they come; hotel = the kitchen is locked, out through the garden; cat = wide awake at once;
  tower = plain dogs, as in any house. (2D only: castle = all three heads up again;
  nightingale = the house is raised as after the third chirp.)
- The houses' own "mid" lines are not spoken on a Grinch night, so "Oops." is kept for the tree.

**Home is Finland.** The night's first flight starts from home, and after the last house there is
one more short flight, "Home to Finland" (tap skips), before the end screen. On the 3D map home is
Rovaniemi on the Arctic Circle (25.7 E, 66.5 N), with Finland's flag standing there for those two
flights; on the drawn map home is Finland's own badge.
