// ============================================================================
// PUKKI JA PISKIT — shared contracts.
// This file is owned by the architect. Sub-agents: do NOT edit it. If a
// contract is wrong or missing something, say so in your final report.
// ============================================================================

/** World units. One floor tile is TILE x TILE. */
export const TILE = 64;
/** The camera always shows exactly this many world units across the screen
 *  width (portrait phone). Visible height follows the screen aspect ratio. */
export const VIEW_W = 576; // 9 tiles across

// ---------------------------------------------------------------- Santa ----

/** Santa's clothes ARE his health. Lose all six and the game is over
 *  (he stands in trunks and a white sleeveless shirt). */
export type ClothingId = 'hat' | 'beard' | 'coat' | 'gloves' | 'boots' | 'trousers';
export const CLOTHING: readonly ClothingId[] = ['hat', 'beard', 'coat', 'gloves', 'boots', 'trousers'];

export type SantaAnim = 'idle' | 'walk' | 'jump' | 'hurt' | 'place' | 'climb' | 'cheer' | 'shame';

export interface SantaPose {
  anim: SantaAnim;
  /** Seconds since this anim started. */
  animT: number;
  /** -1 = facing left, 1 = facing right (art is drawn facing right and flipped). */
  facing: -1 | 1;
  /** True when moving away from the camera (up the screen): art may show the back. */
  away: boolean;
  /** 0..1 walk speed factor (drives leg/arm swing rate). */
  speed: number;
  /** Height above the floor in world units while jumping (0 on the ground). */
  z: number;
  /** Which clothes he is still wearing. */
  wearing: Record<ClothingId, boolean>;
  /** Carrying the gift sack (true until all gifts of this house are placed). */
  sack: boolean;
  /** Cookie speed boost active (art may add sparkle/speed lines). */
  boosted: boolean;
  /** Blink flag during post-bite invulnerability. */
  invulnerable: boolean;
  /** Grinch night: green face and hands, sly grin, sack fills as gifts are taken. */
  grinch?: boolean;
  /** Sliding on toy cars (arms windmilling). */
  slipping?: boolean;
}

// ------------------------------------------------ Film houses (round 7) ----

/** Floor traps and fixtures of the special houses. Anchor: tile centre. */
export type TrapKind =
  | 'toycars'    // step on them: Santa slides 3 tiles in his direction, loud crash at the end
  | 'paintcan'   // swings across a stair/doorway tile on a rope every 2.4 s: hit = knocked back + a piece lost
  | 'hotknob'    // on a door tile: USE on that door burns the gloves off (if worn) and the door stays shut
  | 'tarantula'  // wanders one room slowly; touching it makes Santa yelp (noise) and jump back
  | 'puddle'     // water: a pet that crosses it multiplies
  | 'lightswitch'; // USE toggles the light of the room it is in
export interface TrapDef { kind: TrapKind; at: StoreyPos }

/** The cute pet of the pet house and what it turns into. */
export interface CritterPose {
  form: 'pet' | 'biter';
  anim: 'idle' | 'walk' | 'adore' | 'split' | 'eat' | 'turn' | 'run' | 'latched' | 'cower';
  animT: number;
  facing: -1 | 1;
  speed: number;
}

/** Lapland herders who hunt Santa in the herder house. */
export interface HerderPose {
  anim: 'idle' | 'walk' | 'spot' | 'run' | 'grab' | 'stunned';
  animT: number;
  facing: -1 | 1;
  away: boolean;
  speed: number;
  /** 0..2: three different herders (old man, big son, boy with a lantern). */
  who: number;
  /** Carries a lit lantern (the engine draws the light cone). */
  lantern: boolean;
}

export type SpecialHouse = 'traps' | 'pet' | 'herders'
  // sixth round
  | 'outpost' | 'puppies' | 'scissors' | 'ghosts' | 'hotel' | 'cat'
  // the space station: zero gravity (src/game/orbit.ts)
  | 'orbit'
  // the castle: a three-headed dog and music boxes (src/game/castle.ts)
  | 'castle'
  // the samurai residence: floorboards that sing (src/game/nightingale.ts)
  | 'nightingale';

/** Characters of the sixth-round bonus houses. One draw call for all of them. */
export type CreatureKind =
  | 'husky'      // sled dog, yorkie-to-labrador size; `breath` draws the little cloud
  | 'impostor'   // the revealed not-a-dog: cartoon tangle of legs and tentacles
  | 'puppy'      // spotted puppy, half a yorkie, floppy
  | 'scissorman' // gentle pale man with scissor hands, Santa-height
  | 'ghostdog'   // translucent glowing dog
  | 'trike'      // a child's tricycle rolling by itself
  | 'cat';       // sleek black cat
export interface CreaturePose {
  kind: CreatureKind;
  anim: 'idle' | 'walk' | 'run' | 'sleep' | 'alert' | 'attack' | 'latched' | 'stunned' | 'special';
  animT: number;
  facing: -1 | 1;
  away: boolean;
  speed: number;
  /** Height above the floor (cat on furniture, jumping). */
  z?: number;
  /** husky: visible breath cloud. */
  breath?: boolean;
  /** 0..1: ghostdog fade (passing a wall), impostor reveal progress. */
  phase?: number;
  /** Variation index (puppy spot pattern, husky markings). */
  look?: number;
}

// ----------------------------------------------------------------- Dogs ----

export type BreedId =
  | 'yorkie'      // Yorkshire terrier — every country. Tiny, fast, LATCHES ON.
  | 'labrador'    // USA — friendly-fast chaser, eats cookies it finds.
  | 'bulldog'     // USA — sleeps, short furious charge when woken.
  | 'lapphund'    // Finland — barks and wakes every dog in the room.
  | 'spitz'       // Finland (Finnish Spitz) — fast zig-zag chaser.
  | 'bernese'     // Switzerland — huge and slow, latches and drags hard.
  | 'stbernard'   // Switzerland — huge, slow, wide bite.
  | 'shiba'       // Japan — waits, then lightning lunge.
  | 'akita'       // Japan — guards the tree, steady chaser.
  | 'ridgeback'   // Vietnam (Phu Quoc ridgeback) — fastest, jumps over low furniture.
  | 'chihuahua';  // Vietnam — tiny pack dog, latches like the yorkie.

export type DogAnim = 'sleep' | 'idle' | 'walk' | 'run' | 'bark' | 'lunge' | 'latched' | 'tumble' | 'eat' | 'tug';

/** Where on Santa a latched dog hangs. */
export type LatchSpot = 'beard' | 'hat' | 'coat' | 'glove' | 'boot' | 'trousers';

export interface DogPose {
  breed: BreedId;
  anim: DogAnim;
  animT: number;
  facing: -1 | 1;
  away: boolean;
  /** Height above floor (lunges, tumbling off Santa, ridgeback jumps). */
  z: number;
  /** Set while anim === 'latched'. The engine positions the dog at Santa; the
   *  art draws it dangling by its teeth from this spot. */
  latchSpot?: LatchSpot;
  /** A ripped-off clothing piece carried in the mouth (trophy run / tug). */
  carrying?: ClothingId;
  /** Shows a "!" / "?" / "Zzz" bubble above the dog. */
  bubble?: 'alert' | 'confused' | 'sleep';
}

// ------------------------------------------------------------- The mum ----
// Easter egg: in a few houses the mum of the family is still up by the tree,
// in her bathrobe. If she spots Santa she grabs hold of him like a latching dog.

export type MomAnim = 'idle' | 'spot' | 'chase' | 'hug' | 'dizzy';
/** Her holds, one drawn at random per grab: both hands round his arm, pulling; a bear hug round his middle; hanging on his shoulders and sack, feet off the floor. */
export type MomHold = 'arm' | 'hug' | 'piggyback';

export interface MomPose {
  anim: MomAnim;
  animT: number;
  facing: -1 | 1;
  away: boolean;
  /** 0..1 walk speed factor. */
  speed: number;
  /** Country decides her look (hair, robe pattern, slippers). */
  country: CountryId;
  /** Hearts / "!" above her head. */
  bubble?: 'alert' | 'hearts';
  /** Seconds since she began to hush a dog (finger to her lips, the other hand waving it out); only while the gesture lasts. */
  hush?: number;
  /** While anim === 'hug': how she has hold of him. */
  hold?: MomHold;
}

// ------------------------------------------------------------ Countries ----

export type CountryId = 'usa' | 'finland' | 'switzerland' | 'japan' | 'vietnam';
export const COUNTRY_ORDER: readonly CountryId[] = ['usa', 'finland', 'switzerland', 'japan', 'vietnam'];
export const HOUSES_PER_COUNTRY = 5;

// --------------------------------------------------------------- Levels ----

/** Furniture kinds. `solid` ones block movement; `low` ones can be jumped
 *  over by Santa (and by the ridgeback). Footprints are in tiles. Art decides
 *  the country-specific look (e.g. 'table' is a kotatsu in Japan). */
export type FurnitureKind =
  | 'fireplace'   // 2x1 solid — chimney entry AND exit
  | 'tree'        // 2x2 solid — gifts go on the tiles around it
  | 'sofa'        // 3x1 solid
  | 'armchair'    // 1x1 solid
  | 'table'       // 2x2 solid
  | 'coffeetable' // 2x1 low
  | 'bed'         // 2x3 solid
  | 'bookshelf'   // 2x1 solid (tall)
  | 'cabinet'     // 1x1 solid (tall)
  | 'kitchen'     // 3x1 solid counter
  | 'plant'       // 1x1 solid
  | 'rug'         // any size, decoration only (drawn on the floor)
  | 'dogbed'      // 1x1 decoration, dogs sleep on it
  | 'toybox'      // 1x1 low
  | 'lamp'        // 1x1 solid, casts a light pool
  | 'stove'       // heating stove. 1x1 = round Finnish ponttouuni, 2x2 = Swiss tiled
                  // Kachelofen with bench, 2x1 = Japanese hibachi / generic. Solid, tall.
  | 'scooter'     // 1x2 or 2x1 solid — parked indoors (Vietnam)
  | 'altar'       // 2x1 solid, tall — ancestor altar (Vietnam), butsudan (Japan)
  | 'watertank'   // 2x2 solid, tall — roof terrace (Vietnam)
  | 'laundry'     // 2x1 low — drying rack with clothes
  | 'hay'         // 1x1 low — hay bale (Swiss barns)
  | 'cow'         // 2x1 solid — a sleepy cow in the stable (Switzerland)
  | 'bench'       // 2x1 or 1x2 platform — wooden bench / Eckbank / engawa seat
  | 'special';    // 2x1 solid, the country's signature piece
                  // (usa: TV, finland: sauna stove, switzerland: cuckoo clock,
                  //  japan: tokonoma alcove with scroll, vietnam: carved wooden sofa set)

/**
 * How tall a piece is for gameplay.
 *  - 'flat'     : decoration on the floor, walk over it.
 *  - 'low'      : blocks walking; Santa (and the ridgeback) JUMP OVER it.
 *  - 'platform' : blocks walking; Santa can JUMP ONTO it, stand and walk on top,
 *                 and hop off or onward to a neighbouring platform. On top he is
 *                 out of reach of dogs that cannot climb. See DESIGN.md "Platforms".
 *  - 'tall'     : blocks walking and sight; nobody gets over it.
 */
export type FurnitureHeight = 'flat' | 'low' | 'platform' | 'tall';
export const FURNITURE_HEIGHT: Record<FurnitureKind, FurnitureHeight> = {
  fireplace: 'tall', tree: 'tall', bookshelf: 'tall', cabinet: 'tall', kitchen: 'tall',
  plant: 'tall', lamp: 'tall', stove: 'tall', altar: 'tall', watertank: 'tall',
  scooter: 'tall', cow: 'tall', special: 'tall',
  sofa: 'platform', armchair: 'platform', table: 'platform', bed: 'platform',
  bench: 'platform',
  coffeetable: 'low', toybox: 'low', laundry: 'low', hay: 'low',
  rug: 'flat', dogbed: 'flat',
};
/** Height of a platform top above the floor, in world units (art and engine agree). */
export const PLATFORM_Z = 26;

/**
 * How Santa gets in and out. The 'fireplace' furniture piece is always the
 * entry/exit object; its `variant` picks the look, and the rooftop scene
 * matches it. Use these numbers as FurnitureDef.variant on the fireplace.
 */
export const ENTRY = {
  fireplace: 0,   // brick fireplace with mantel and stockings (USA, default)
  range: 1,       // kitchen wood range / open kitchen hearth under a hood (Finland, Switzerland)
  irori: 2,       // sunken hearth, rope from the roof smoke vent (Japan)
  kamado: 3,      // clay cooking range under a smoke opening (Japan)
  balcony: 4,     // balcony / laundry-deck door (Japan Showa house)
  ladder: 5,      // roof-terrace ladder / stair hatch (Vietnam)
  loft: 6,        // loft ladder from a gable window (gassho house)
  airlock: 7,     // the docking hatch of the space station (src/game/orbit.ts)
} as const;
export type EntryStyle = keyof typeof ENTRY;

export interface FurnitureDef {
  kind: FurnitureKind;
  /** Top-left tile. */
  tx: number;
  ty: number;
  /** Footprint in tiles. */
  w: number;
  h: number;
  /** Optional variant index for visual variety. */
  variant?: number;
}

export type PickupKind = 'cookie' | ClothingId;

export interface PickupDef {
  kind: PickupKind;
  tx: number;
  ty: number;
}

export interface DogDef {
  breed: BreedId;
  tx: number;
  ty: number;
  /** Starts asleep (wakes on noise/proximity). */
  asleep?: boolean;
  /** Patrol waypoints in tiles; empty = stays near its spot. */
  patrol?: Array<[number, number]>;
}

export type FloorKind =
  | 'wood' | 'carpet' | 'tile' | 'tatami' | 'stone'
  | 'plank'      // painted floorboards (Finland)
  | 'earth'      // beaten earth: Japanese doma, rural kitchens
  | 'straw'      // barn / stable floor
  | 'snow'       // outdoor yard in winter (playable)
  | 'terrace'    // roof terrace / courtyard paving (Vietnam)
  | 'garden';    // moss, gravel and stepping stones (Japan), grass elsewhere

/**
 * One storey of a house: its own map. Storeys are SEPARATE maps (only the one
 * Santa is on is shown), joined by stairs, ladders and elevators (see LevelDef.links).
 */
export interface StoreyDef {
  /** Short name for the HUD and the elevator panel: "B", "1", "2", "3", "Roof". */
  name: string;
  /**
   * The floor plan. One string per row, every row the same length.
   *   '#' wall          '.' floor (default floor kind)
   *   ',' second floor kind (e.g. carpet/tatami room)
   *   '_' third floor kind (e.g. kitchen tile)
   *   '~' fourth floor kind (e.g. terrace, yard snow, garden, straw)
   *   'W' wall with a window (a wall for every rule; drawn with a window)
   *   'D' door, starts CLOSED     'd' door, starts OPEN
   *       (a plain gap in a wall, made of floor tiles, is an open archway with no door)
   *   'S' stair or ladder tile (walkable; stepping on it takes Santa to the
   *       linked tile on another storey: every 'S' must appear in LevelDef.links)
   *   'L' elevator tile (walkable; USE opens the storey panel: every 'L' must
   *       appear in LevelDef.elevators)
   *   ' ' outside the house (nothing drawn, not walkable)
   * Furniture, dogs and pickups are placed separately, not in the grid.
   */
  grid: string[];
  floors: { '.': FloorKind; ','?: FloorKind; '_'?: FloorKind; '~'?: FloorKind };
  /** Room names drawn small on the floor (e.g. "Keittiö", "Phòng thờ"). */
  labels?: Array<{ tx: number; ty: number; text: string }>;
  furniture: FurnitureDef[];
  dogs: DogDef[];
  pickups: PickupDef[];
}

/** A tile on a given storey (index into LevelDef.storeys, 0 = lowest). */
export interface StoreyPos { storey: number; tx: number; ty: number }

/** Badges that are not a country of the run: the detour stops. */
export type FlagId = 'uk' | 'polar'
  | 'orbit'
  | 'scotland';
/** A spot of its own on the world map. */
export interface MapSpot { name: string; lon: number; lat: number; flag: FlagId }
/**
 * Where the run flies for a special house (docs/DESIGN.md, "Round: specials in the run").
 * `label` follows "Detour: " on the map. With `spot` the house is in none of the run's countries:
 * the map shows the spot, and the cards show its name and flag instead of `country` (which stays
 * for the sound, the language and the look).
 */
export interface DetourDef { label: string; spot?: MapSpot }

export interface LevelDef {
  /** e.g. "usa-1". */
  id: string;
  country: CountryId;
  /** 1..5 within the country. */
  house: number;
  /** Shown on the rooftop card, e.g. "Rintamamiestalo, 1952". */
  name: string;
  /** Where the real house is (town/region) and its listing notation, for the
   *  rooftop card: e.g. { place: "Tampere", facts: "4h+k+s · 112 m² · 1952" }. */
  real?: { place: string; facts: string; source?: string };
  /** Lowest storey first. The storey holding the 'fireplace' piece is where
   *  Santa enters and leaves; the storey holding the 'tree' is where gifts go. */
  storeys: StoreyDef[];
  /**
   * Stairs and ladders: two-way links between 'S' tiles on different storeys.
   * Santa stepping on one end arrives on the other (facing away from it).
   * DOGS NEVER USE STAIRS OR LADDERS: a chasing dog stops at the foot, barks
   * and gives up after a while.
   */
  links: Array<{ kind: 'stairs' | 'ladder'; a: StoreyPos; b: StoreyPos }>;
  /** Elevators: each is a shaft with one 'L' tile per storey it stops at.
   *  Santa stands on it and presses USE to choose a storey. Dogs cannot ride. */
  elevators?: Array<{ stops: StoreyPos[] }>;
  /** Gifts Santa must place under the tree in this house (1..4). */
  gifts: number;
  /** Santa starts this house without these pieces (they return afterwards). */
  start?: { without?: ClothingId[] };
  /** Film-homage bonus house rules (see DESIGN.md, fifth round). */
  special?: SpecialHouse;
  traps?: TrapDef[];
  /** special 'pet': where the pet waits. special 'herders': where each herder starts. */
  pet?: StoreyPos;
  herders?: StoreyPos[];
  /** Sixth-round houses: where the special characters start (meaning per house, see DESIGN.md). */
  creatures?: Array<{ kind: CreatureKind; at: StoreyPos; asleep?: boolean; route?: StoreyPos[] }>;
  /** Seconds until the clock strikes midnight in the pet house (default 14). */
  midnight?: number;
  /** A special house in none of the run's countries, or with its own words on the map ("Detour: ..."). */
  detour?: DetourDef;
  /** Bonus house outside the country pools (e.g. the Die Hard mode tower). */
  bonus?: boolean;
  /** Easter egg: the mum can wait here (in the tree room). A run keeps her in one or two of its houses only (run.ts drawMums); a house opened alone has her. */
  mom?: StoreyPos;
}

// ---------------------------------------------------------------- Audio ----

export type SfxId =
  // Santa
  | 'santa_hoho' | 'santa_ouch' | 'santa_yelp' | 'santa_jump' | 'santa_land'
  | 'santa_cheer' | 'santa_gameover' | 'santa_shh' | 'santa_munch' | 'santa_lostclothes'
  // Dogs (the engine picks by breed size: small / medium / large)
  | 'bark_small' | 'bark_medium' | 'bark_large' | 'growl_small' | 'growl_large'
  | 'yap_yorkie' | 'whine' | 'snore' | 'bite' | 'rip' | 'dog_tumble' | 'pant' | 'howl'
  // World
  | 'gift_place' | 'cookie' | 'clothes_pickup' | 'chimney_down' | 'chimney_up'
  | 'footstep' | 'sleigh_bells' | 'whoosh' | 'boost_start' | 'boost_end'
  // UI
  | 'door_open' | 'door_close' | 'door_slide' | 'door_scratch' | 'door_locked_thud'
  | 'elevator_ding' | 'elevator_move' | 'stairs_steps'
  // The mum (easter egg). Spoken in the country's language.
  /** Santa, impressed, the first time he sees a dog open a door. */
  | 'santa_clever'
  | 'trap_slide' | 'trap_crash' | 'trap_paint' | 'trap_hot' | 'trap_spider' | 'kid_scream' | 'burglar_groan'
  | 'light_switch' | 'clock_midnight'
  | 'pet_coo' | 'pet_split' | 'pet_turn' | 'biter_cackle' | 'biter_hiss'
  | 'herder_spot' | 'herder_grab' | 'herder_lost'
  /** Santa's film-wink lines in bonus houses; opts.variant = '<houseId>:<moment>', see DESIGN.md. */
  | 'bonus_quote'
  | 'grinch_laugh' | 'tree_fall'
  | 'husky_whine' | 'husky_howl' | 'impostor_reveal' | 'impostor_screech' | 'generator_on'
  | 'puppy_yip' | 'puppy_pile' | 'scissors_snip' | 'scissorman_sorry'
  | 'ghost_woo' | 'ghost_pass' | 'trike_roll' | 'trike_bell' | 'cat_meow' | 'cat_hiss' | 'cat_pounce'
  /** The Nightingale Floor: a floorboard that sings like a bird when stepped on. */
  | 'floor_chirp'
  /** The castle: a music box winding up, its lullaby (opts.variant 'box' | 'harp'), and the three-headed dog. */
  | 'castle_wind' | 'castle_lullaby' | 'cerberus_growl' | 'cerberus_snore' | 'cerberus_bark'
  /** The space station: push-off, grabbing hold, a hatch, radio beeps, a bark through a helmet. */
  | 'orbit_push' | 'orbit_grab' | 'orbit_hatch' | 'orbit_radio' | 'orbit_bark'
  | 'mom_spot' | 'mom_grab' | 'mom_lost' | 'mom_hum'
  /** She hushes a dog out of her room ("Shh! Out!"). */
  | 'mom_hush'
  | 'ui_tap' | 'house_done' | 'country_done' | 'win_fanfare' | 'lose_jingle'
  // Sound pass 26.12.2026: the list, the roof, floors, furniture, ways in, small dog sounds.
  | 'list_unroll' | 'sleigh_land' | 'reindeer_snort' | 'snow_walk' | 'roof_wind' | 'stamp' | 'sleigh_takeoff'
  | 'footstep_snow' | 'footstep_soft' | 'footstep_hard' | 'perch_land' | 'gifts_done'
  | 'ladder_climb' | 'rope_slide' | 'hatch_open' | 'dog_munch' | 'dog_huff' | 'grinch_start' | 'neighbours_wake';

export type MusicId = 'menu' | CountryId | 'rooftop' | 'win'
  // Bonus houses: own tracks in the mood of their film genre (never the films' themes).
  | 'bonus_tower' | 'bonus_traps' | 'bonus_pet' | 'bonus_herders' | 'bonus_grinch'
  | 'bonus_outpost' | 'bonus_puppies' | 'bonus_scissors' | 'bonus_ghosts' | 'bonus_hotel' | 'bonus_cat'
  | 'bonus_orbit'
  | 'bonus_castle'
  | 'bonus_nightingale';

export interface AudioApi {
  /** Call on the first user gesture (iOS needs this). Safe to call again. */
  unlock(): Promise<void>;
  /** Start loading the audio for a country in the background. */
  preload(country: CountryId | 'core'): Promise<void>;
  /** Play a one-shot. Several takes of a sound are picked at random. Missing
   *  files must fail silently. */
  play(id: SfxId, opts?: { volume?: number; rate?: number; pan?: number; variant?: ClothingId | string }): void;
  /** Cross-fade to a looping music track. null = fade out. */
  music(id: MusicId | null, opts?: { fadeMs?: number }): void;
  /** 0..1 — raises music tension when dogs are chasing (e.g. low-pass off, tempo layer). */
  setIntensity(v: number): void;
  /** Santa (and the mum) speak the local language in each country: the spoken
   *  santa_* and mom_* lines switch to that country's takes. Sounds without
   *  words (ho ho ho, grunts, yelps) are shared. Call when a house starts. */
  setLanguage(country: CountryId): void;
  setMuted(muted: boolean): void;
  isMuted(): boolean;
}

// ------------------------------------------------------------------ Art ----
// All draw functions draw in WORLD UNITS with the context already translated
// to the object's anchor. They must leave the context state as they found it
// (save/restore). No allocations of canvases per frame: cache internally.

export interface ArtApi {
  /** Anchor: between the feet on the floor. Santa is about 1.5 tiles tall. */
  drawSanta(ctx: CanvasRenderingContext2D, pose: SantaPose): void;
  /** Anchor: under the dog's body centre on the floor. */
  drawDog(ctx: CanvasRenderingContext2D, pose: DogPose): void;
  /** The mum in her bathrobe. Anchor: between the feet. About Santa's height.
   *  While anim === 'hug' the engine draws her at Santa's anchor with Santa's
   *  facing; the art draws her clinging to him from behind/the side. */
  drawMom(ctx: CanvasRenderingContext2D, pose: MomPose): void;
  /** Soft contact shadow under any character. r = radius in world units,
   *  z = height (shadow shrinks and fades as z grows). */
  drawShadow(ctx: CanvasRenderingContext2D, r: number, z: number): void;

  /**
   * Pre-render the static part of a level (floors, rugs, wall bases, door
   * frames, floor decorations) into an offscreen canvas at `scale` pixels per
   * world unit. Called once per level. Pixel (0,0) = world (0,0).
   */
  renderFloor(level: LevelDef, storey: number, scale: number): HTMLCanvasElement | OffscreenCanvas;
  /**
   * A door on a 'D'/'d' tile. Anchor: top-left of the tile. `open` 0 = closed,
   * 1 = fully open (animate between). `axis` 'h' = the wall runs left-right
   * (you walk through north-south), 'v' = the wall runs up-down. Hinged doors
   * swing; in Japan they are sliding fusuma/shoji. `shake` 0..1 = a dog is
   * scratching/bumping it. The engine y-sorts it like a wall tile.
   */
  drawDoor(
    ctx: CanvasRenderingContext2D,
    country: CountryId,
    axis: 'h' | 'v',
    open: number,
    shake: number,
  ): void;
  /** Elevator on an 'L' tile: cabin with sliding doors (`open` 0..1) and a
   *  storey indicator showing `label`. Anchor: top-left of the tile. */
  drawElevator(ctx: CanvasRenderingContext2D, country: CountryId, open: number, label: string): void;
  /** Icon for the on-screen buttons, inside a size x size box, anchor top-left. */
  drawButtonIcon(
    ctx: CanvasRenderingContext2D,
    icon: 'jump' | 'use_door' | 'use_elevator' | 'use_generic',
    size: number,
  ): void;
  /**
   * Draw one piece of furniture. Anchor: top-left of its footprint. It may
   * draw above the footprint (tall things). The engine y-sorts furniture with
   * characters by the bottom edge of the footprint.
   * `t` = level time in seconds (twinkling tree lights, fire flicker).
   */
  drawFurniture(ctx: CanvasRenderingContext2D, f: FurnitureDef, country: CountryId, t: number): void;
  /**
   * Draw the wall segment of tile (tx,ty) that stands ABOVE the floor (3/4
   * view: north walls show their face, with wallpaper/windows per country).
   * Anchor: top-left of the tile. `neighbours` tells which sides are also wall.
   */
  drawWall(
    ctx: CanvasRenderingContext2D,
    country: CountryId,
    tx: number,
    ty: number,
    neighbours: {
      n: boolean; e: boolean; s: boolean; w: boolean;
      /** This tile is a 'W' window wall. */
      window?: boolean;
      /** The tile below (south) is outdoors or outside the house: draw an
       *  exterior face, not wallpaper. */
      exterior?: boolean;
    },
  ): void;
  /** Anchor: centre of the item on the floor. Bobbing/glow from `t`. */
  drawPickup(ctx: CanvasRenderingContext2D, kind: PickupKind, t: number): void;
  /** Traps and fixtures. state: toycars 0 = lying, 1 = scattered; paintcan = swing phase
   *  -1..1 (the art draws rope + can at that offset across the tile); hotknob = glow 0..1
   *  drawn over a door; tarantula = walk phase; puddle 0; lightswitch 0 = off, 1 = on. */
  drawTrap(ctx: CanvasRenderingContext2D, kind: TrapKind, state: number, t: number): void;
  drawCritter(ctx: CanvasRenderingContext2D, pose: CritterPose): void;
  drawHerder(ctx: CanvasRenderingContext2D, pose: HerderPose): void;
  drawCreature(ctx: CanvasRenderingContext2D, pose: CreaturePose): void;
  /** The Christmas tree toppling: p 0 = standing, 1 = flat on the floor (falls to the
   *  right, baubles rolling). Anchor as the tree furniture piece. */
  drawTreeFall(ctx: CanvasRenderingContext2D, country: CountryId, p: number, t: number): void;
  /** A placed gift under the tree. `variant` picks wrapping colours. */
  drawGift(ctx: CanvasRenderingContext2D, variant: number): void;
  /** A ripped-off clothing piece flying / lying on the floor. `rot` in radians. */
  drawClothing(ctx: CanvasRenderingContext2D, id: ClothingId, rot: number): void;

  /**
   * Full-screen illustrated scenes, drawn in CSS pixels (w x h), no camera.
   *  - 'title'    : the title picture (logo "Pukki ja Piskit", Santa, yorkies)
   *  - 'rooftop'  : country skyline at night, sleigh on the roof, the chimney;
   *                 used between houses. p = 0..1 progress of Santa hopping
   *                 into (or out of) the chimney.
   *  - 'gameover' : Santa in trunks and sleeveless shirt, dogs with trophies
   *  - 'win'      : sleigh flying past the moon
   *  - 'worldmap' : storybook world map between countries; the sleigh and
   *                 reindeer fly a dotted arc from opts.from to opts.to (p).
   */
  drawScene(
    ctx: CanvasRenderingContext2D,
    scene: 'title' | 'rooftop' | 'gameover' | 'win' | 'worldmap',
    w: number,
    h: number,
    t: number,
    opts?: {
      country?: CountryId;
      p?: number;
      wearing?: Record<ClothingId, boolean>;
      /** 'rooftop': which way in the house has (roof and entry are drawn to match). */
      entry?: EntryStyle;
      /** Grinch night: Santa is drawn green in the scene. */
      grinch?: boolean;
      /** 'worldmap': the sleigh flies from `from` to `to`; p = 0..1 along the
       *  route. Countries already visited are marked. from === to: sleigh parked. */
      from?: CountryId;
      to?: CountryId;
      visited?: CountryId[];
      /** 'worldmap': one end of the route is a detour stop instead of the country. */
      fromSpot?: MapSpot;
      toSpot?: MapSpot;
    },
  ): void;

  /** HUD icon for a clothing piece (worn = full colour, lost = grey ghost).
   *  Draws inside a size x size box, anchor top-left. */
  drawClothingIcon(ctx: CanvasRenderingContext2D, id: ClothingId, worn: boolean, size: number): void;
  /** Small flag / emblem for a country, inside a size x size box. */
  drawCountryBadge(ctx: CanvasRenderingContext2D, country: CountryId | FlagId, size: number): void;

  /** Night-time ambience overlay colours per country (the engine draws a
   *  darkness layer with light pools around lamps, the tree and the fire). */
  ambience(country: CountryId): { darkness: string; lightWarm: string; accent: string };
}
