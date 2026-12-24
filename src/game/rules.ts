// What a house with rules of its own (LevelDef.special) can hook into. Each one is a module
// with a subclass of this; special.ts lists them. The rest of the game only knows this class.
import type { StoreyPos } from '../types';
import type { Door, Pt } from './house';
import type { Zone } from './lights';
import type { World } from './world';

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
  /** The first piece lost gets the 'hit' line (false: the house uses that line itself). */
  get winces() { return true; }
  /** How many hang on him (each slows him like a small dog). */
  get hanging() { return 0; }
  /** Ring over his head, 1..0: time left until a piece of clothing is gone. */
  get grip(): { left: number; y: number } | null { return null; }
  /** Things for the USE button on this storey. */
  get things(): Thing[] { return []; }

  // --- what happens to Santa ----------------------------------------------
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
  /** Why he cannot leave yet. */
  blockExit(): string | null { return null; }

  // --- what the player is told --------------------------------------------
  hint(_key: string): string | null { return null; }
  pill(): Pill | null { return null; }
  /** Extra line on the "House done!" card. */
  note(): string | null { return null; }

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
