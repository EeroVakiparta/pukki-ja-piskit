// Room 237: somebody rides a tricycle round the corridors, and nobody is on it. After the
// gifts the kitchen is locked, and the way out leads through the hedge maze to the sleigh.
import { TILE, type StoreyPos } from '../types';
import { NEXT_ROUTE, SET_PIECES } from '../levels/bonus';
import { sleigh } from '../art/scenes';
import { SANTA } from './config';
import { Beast, creaturesOf, drawBeast } from './beasts';
import { centre, toTile, type Door, type Pt } from './house';
import { Rules, type Brush, type NightBrush } from './rules';
import { biteSanta } from './santa';
import { clamp, turnTo } from './util';
import type { World } from './world';

const T = { ring: SANTA.run * 1.15, maze: SANTA.run * 0.9, hit: 42, knock: 0.3, down: 0.8, /** The recording is a loop of this length. */ roll: 2, pass: 2.3 };
const SP = SET_PIECES.hotel;

export class Hotel extends Rules {
  readonly trike: Beast<'ride'>;
  hits = 0; passes = 0; inMaze = false; rolls = 0;
  private ring: Pt[]; private maze: Pt[]; private at = 1; private rollT = 0; private wasNear = false; private struck = false; private shut = false;

  constructor(w: World) {
    super(w);
    const c = creaturesOf(w)[0], r = c.route ?? [], cut = r.findIndex((p: StoreyPos) => p.storey === NEXT_ROUTE.storey), pts = (l: StoreyPos[]) => l.map((p) => ({ x: centre(p.tx), y: centre(p.ty) }));
    this.ring = pts(r.slice(0, cut)); this.maze = pts(r.slice(cut + 1));
    this.trike = new Beast('trike', c.storey, c.spot, 'ride', 16);
    // On from the waypoint it stands on.
    this.at = (this.ring.findIndex((p) => Math.hypot(p.x - c.spot.x, p.y - c.spot.y) < 20) + 1) % this.ring.length;
    for (const d of [...SP.lockedDoors, SP.gardenDoor]) w.house.lock(d.tx, d.ty, true);
  }
  get bodies() { const t = this.trike, s = this.w.santa, d = Math.hypot(t.x - s.x, t.y - s.y); return [{ x: t.x, y: t.y, hunting: d < 6 * TILE && this.coming }]; }
  private get coming() { const t = this.trike, s = this.w.santa; return (s.x - t.x) * t.vx + (s.y - t.y) * t.vy > 0; }
  get threats() { const t = this.trike, s = this.w.santa; return Math.hypot(t.x - s.x, t.y - s.y) < 5 * TILE ? 1 : 0; }
  get danger() {
    const t = this.trike, s = this.w.santa, d = Math.hypot(t.x - s.x, t.y - s.y);
    return this.coming && d < 95 && Math.abs((s.x - t.x) * t.vy - (s.y - t.y) * t.vx) / (t.speed || 1) < 46;
  }
  cost(tx: number, ty: number) { const t = this.trike; return Math.hypot(t.x - centre(tx), t.y - centre(ty)) < 1.4 * TILE ? 5 : 0; }
  get exit() { const p = SP.sleigh; return this.shut ? { storey: p.storey, rect: { x0: centre(p.tx) - 26, x1: centre(p.tx) + 26, y0: centre(p.ty) - 14, y1: centre(p.ty) + 14 } } : null; }
  get back() { return 'The kitchen door is\nlocked! Out through the garden!'; }

  update(dt: number) {
    const w = this.w, s = w.santa, k = this.trike, H = w.house;
    if (w.exitOpen && !this.shut) {
      this.shut = true;
      H.lock(SP.kitchenDoor.tx, SP.kitchenDoor.ty, true); H.lock(SP.gardenDoor.tx, SP.gardenDoor.ty, false);
      w.later(0.5, () => { w.sfx('door_locked_thud', s.x, s.y, 0.8); });
    }
    k.tick(dt);
    const far = Math.hypot(k.x - s.x, k.y - s.y);
    // It turns up in the maze while nobody is looking.
    if (this.shut && !this.inMaze && far > 6 * TILE && !H.lineOfSight(k.x, k.y, s.x, s.y)) { this.inMaze = true; this.at = 1; k.x = this.maze[0].x; k.y = this.maze[0].y; k.vx = k.vy = 0; }
    const R = this.inMaze ? this.maze : this.ring, n = R[this.at % R.length], v = this.inMaze ? T.maze : T.ring, d = Math.hypot(n.x - k.x, n.y - k.y);
    if (d < v * dt * 1.5) { k.x = n.x; k.y = n.y; this.at = (this.at + 1) % R.length; } else {
      k.vx = ((n.x - k.x) / d) * v; k.vy = ((n.y - k.y) / d) * v; k.x += k.vx * dt; k.y += k.vy * dt;
      k.dir = turnTo(k.dir, Math.atan2(k.vy, k.vx), 12 * dt); k.turn();
    }
    this.sound(dt);
    if (w.phase !== 'play') return;
    if (far < T.hit && !s.on && s.z < SANTA.dodgeZ && s.inv <= 0 && !s.push) this.ram();
    const near = far < T.pass * TILE && H.lineOfSight(k.x, k.y, s.x, s.y);
    if (this.wasNear && !near) { if (!this.struck) { this.passes++; w.quote('mid', 0.2); } this.struck = false; }
    this.wasNear = near;
  }
  /** Silent on the carpet: only the wood and the stones tell. */
  private sound(dt: number) {
    const w = this.w, k = this.trike, c = w.plan.grid[toTile(k.y)]?.[toTile(k.x)] as '.', loud = w.plan.floors[c] !== 'carpet';
    this.rollT -= dt;
    if (!loud) { this.rollT = Math.min(this.rollT, 0.15); return; }
    if (this.rollT > 0) return;
    this.rollT = T.roll;
    if (Math.hypot(k.x - w.santa.x, k.y - w.santa.y) < 9 * TILE) { this.rolls++; w.sfx('trike_roll', k.x, k.y); }
  }
  private ram() {
    const w = this.w, s = w.santa, k = this.trike;
    this.hits++; this.struck = true;
    w.sfx('trike_bell', k.x, k.y); w.sfx('dog_tumble', s.x, s.y); w.fx.stars(s.x, s.y, 40, 8);
    // Thrown to the side of its way, then a moment on his back.
    const side = Math.sign((s.x - k.x) * -k.vy + (s.y - k.y) * k.vx) || 1, v = k.speed || 1, ox = (-k.vy / v) * side, oy = (k.vx / v) * side;
    const down = () => { s.push = { vx: 0, vy: 0, t: T.down, slide: true, done: () => { s.inv = Math.max(s.inv, 1.2); } }; };
    biteSanta(w, null);
    if (w.phase !== 'play') return;
    s.inv = 3; s.push = { vx: (k.vx / v) * 170 + ox * 190, vy: (k.vy / v) * 170 + oy * 190, t: T.knock, slide: true, done: down };
  }

  /** Grinch night: nobody sleeps here. What changes is the way out, as after the gifts on any night. */
  treeFell() { return this.back; }
  lockedLine(o: Door) { return this.shut && o.tx === SP.kitchenDoor.tx && o.ty === SP.kitchenDoor.ty ? 'Somebody locked it!\nTry the garden.' : o.tx === SP.gardenDoor.tx && o.ty === SP.gardenDoor.ty ? 'The garden is snowed in.\nGifts first!' : 'Locked. Better so...'; }
  hint() {
    const w = this.w, k = this.trike;
    if (this.shut) return this.near(k.x, k.y, 4) && this.coming ? 'Here it comes: jump over it!' : w.house.plan.grid[toTile(w.santa.y)]?.[toTile(w.santa.x)] === '~' ? 'Through the maze to the sleigh!' : 'Out by the garden door!';
    if (this.near(k.x, k.y, 5) && this.coming) return 'Step aside or jump!';
    return w.time > 1 && w.time < 6 ? 'Listen: it rattles on wood,\nbut not on the carpet...' : null;
  }
  snapshot() { const k = this.trike; return { hotel: { x: Math.round(k.x), y: Math.round(k.y), hits: this.hits, passes: this.passes, inMaze: this.inMaze, rolls: this.rolls, shut: this.shut } }; }

  drawSprites(b: Brush) {
    const { ctx, add, w } = b, k = this.trike, p = SP.sleigh, x = centre(p.tx), y = centre(p.ty), s = w.santa;
    drawBeast(b, k, k.pose('run', { speed: clamp(k.speed / 250, 0, 1) }), 0);
    // The sleigh waits at the end of the maze.
    const up = w.phase === 'climb' && this.shut ? s.z - 26 : 0;
    if (w.phase !== 'done') add(y + 3, () => { ctx.save(); ctx.translate(x, y + 12 - Math.max(0, up)); ctx.scale(1.15, 1.15); sleigh(ctx, w.time, null, false, 1, up > 4); ctx.restore(); });
  }
  drawNight({ spot }: NightBrush) { const k = this.trike, p = SP.sleigh; spot(k.x, k.y - 15, 95, 0.65); spot(centre(p.tx) + 20, centre(p.ty) - 25, 190, this.shut ? 0.95 : 0.5); }
}
