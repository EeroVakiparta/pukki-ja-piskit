// What a house with rules of its own (LevelDef.special) can hook into. Each one is a module
// with a subclass of this; special.ts lists them. The rest of the game only knows this class.
import type { ClothingId, CreaturePose, FurnitureDef, StoreyPos } from '../types';
import { GIFT, LATCH } from './config';
import type { Door, Pt, Rect } from './house';
import type { Zone } from './lights';
import type { Pickup, World } from './world';
import { tr } from './i18n';

/** The pill under the clothes. `clock` 0..1 adds a clock face (1 = midnight). */
export interface Pill { big: string; small: string; hot: boolean; clock: number | null }
/** Something else than a door, lift or lamp for the USE button; `icon` is drawn on it (36x36). */
export interface Thing { kind: 'thing'; at: { tx: number; ty: number }; id: string; use: () => void; icon: (g: CanvasRenderingContext2D) => void }
/** Somebody or something with a place on the floor. */
export interface Body extends Pt { hunting: boolean }

/** What the drawing hooks get; world units. */
export interface Brush {
  ctx: CanvasRenderingContext2D; w: World;
  /** Is this place on the screen? */
  seen: (o: Pt) => boolean;
  /** Queues a picture for the y-sorted pass. */
  add: (y: number, draw: () => void) => void;
  shadow: (x: number, y: number, r: number, z: number) => void;
  /** Fan on the floor: what this one can see. */
  cone: (d: Pt & { dir: number; aware: number }, fov: number, see: number, tint: string) => void;
}
export interface NightBrush {
  /** Cuts a round hole into the darkness. */
  spot: (x: number, y: number, r: number, a: number) => void;
  /** ...and a lantern beam. */
  beam: (d: Pt & { dir: number }, fov: number, see: number) => void;
}
export type Arc = (x: number, y: number, r: number, k: number, color: string, width?: number) => void;

export abstract class Rules {
  constructor(protected w: World) {}
  /** Every step, also while he climbs out. */
  abstract update(dt: number): void;
  abstract snapshot(): object;

  // --- what the others want to know --------------------------------------
  /** Everybody on Santa's storey: they block doors, turn furniture see-through, get arrows. */
  get bodies(): Body[] { return []; }
  /** For the music. */
  get threats() { return this.bodies.filter((b) => b.hunting).length; }
  /** Somebody holds him: he cannot walk, only jump. */
  get held() { return false; }
  /** How many hang on him (each slows him like a small dog). */
  get hanging() { return 0; }
  /** Ring over his head, 1..0: time left until a piece of clothing is gone. */
  get grip(): { left: number; y: number } | null { return null; }
  /** Things for the USE button on this storey. */
  get things(): Thing[] { return []; }

  /** 0..1, how much of his speed they take. */
  get drag() { return this.hanging * LATCH.smallSlow; }
  /** Seconds per gift. */
  get giftTime() { return GIFT.time; }
  /** Where he goes first, before the tree (arrow). */
  get goal(): { storey: number; x: number; y: number } | null { return null; }
  /** Another way out than the one he came in by, once it is open. */
  get exit(): { storey: number; rect: Rect } | null { return null; }
  /** Said after the last gift instead of "Back up the chimney!". */
  get back(): string | null { return null; }
  /** Furniture that looks different by now. */
  readonly skins = new Map<FurnitureDef, FurnitureDef>();

  // --- for the test bot ---------------------------------------------------
  /** He should jump about now. */
  get danger() { return false; }
  /** Cost of a tile he would rather not step on. */
  cost(_tx: number, _ty: number): number { return 0; }

  // --- what happens to Santa ----------------------------------------------
  /** Does the first piece lost get the 'hit' line? */
  winces(_lost: ClothingId): boolean { return true; }
  /** He reached a cookie; true = the house does something else with it. */
  cookie(_p: Pickup): boolean { return false; }
  /** USE on a locked door. */
  lockedLine(_o: Door): string { return tr('say.locked'); }
  jumped() {}
  /** JUMP while somebody holds him. */
  breakFree() {}
  /** He steps on the stairs or into the lift. */
  leaves(_to: StoreyPos) {}
  /** He is on the other storey now. */
  arrives(_to: StoreyPos) {}
  lost() {}
  /** He switched a lamp on. */
  lampOn(_z: Zone) {}
  /** USE on a door; true = that was all, the door stays as it is. */
  usesDoor(_o: Door): boolean { return false; }
  /** Grinch night: the tree has come down at `at` on storey `storey`. Whoever lives here comes to look; the line to say instead of "Everybody is awake!" (null: that one). */
  treeFell(_at: Pt, _storey: number): string | null { return null; }
  /** Why he cannot leave yet. */
  blockExit(): string | null { return null; }

  // --- what the player is told --------------------------------------------
  hint(_key: string): string | null { return null; }
  pill(): Pill | null { return null; }
  /** Extra line on the "House done!" card. */
  note(): string | null { return null; }
  /** Somebody sitting on that card. */
  guest(): CreaturePose | null { return null; }

  // --- pictures -----------------------------------------------------------
  drawFloor(_b: Brush) {}
  drawSprites(_b: Brush) {}
  /** Right after Santa, in his place in the order. */
  drawOnSanta(_b: Brush) {}
  drawNight(_n: NightBrush) {}
  drawMeters(_ctx: CanvasRenderingContext2D, _arc: Arc) {}

  /** Is he within `t` tiles of there, with nothing in between? */
  protected near(x: number, y: number, t: number) {
    const s = this.w.santa;
    return Math.hypot(x - s.x, y - s.y) < t * 64 && this.w.house.lineOfSight(s.x, s.y, x, y);
  }
}
