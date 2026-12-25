// The Nightingale Floor: some corridor boards sing when he steps on them, however softly.
// One chirp and the nearest dog comes to look; the third raises the whole house. A jump over
// a board is silent, and so are tatami, earth and the garden.
import { TILE } from '../types';
import { BOARD_HALF, drawChirpNote, drawSingingBoard, stoneLanternGlow } from '../art/nightingale';
import { SINGING_BOARDS, type SingingBoard } from '../levels/special-nightingale';
import type { Dog } from './dog';
import { comeRunning } from './dogs';
import { centre, type Rect } from './house';
import { Rules, type Brush, type NightBrush, type Pill } from './rules';
import { clamp, rand } from './util';
import type { World } from './world';

export const NIGHTINGALE = {
  /** The third chirp wakes everybody. */
  raise: 3,
  /** A dog that comes to look walks for at most this long (it trots: 1.6 x its walk). */
  look: 7,
  /** After the house is up, nobody goes back to sleep for this long. */
  awake: 60,
  /** ...and every so many seconds the dogs that lost him run to where he is now. */
  hunt: 1.2,
  /** The bird mark is clear within this many tiles, and only a faint brand beyond `far`. */
  near: 1.4, far: 3.4,
  /** What the test bot is ready to walk round to keep off a board, in tiles. */
  cost: 9,
};
const N = NIGHTINGALE;

interface Board extends SingingBoard, Rect {
  x: number; y: number;
  /** He stands on it (it sang when he stepped on). */
  on: boolean;
  /** He is in the air above it; `own`: he took off from it, which is no clean hop. */
  over: boolean; own: boolean;
  /** Seconds since it last sang. */
  sung: number;
}
interface Note { x: number; y: number; vx: number; t: number; life: number; look: number }

/** Told once per visit to the page. */
let hopped = 0;

export class Nightingale extends Rules {
  readonly boards: Board[];
  /** Times the floor sang, boards jumped clean, dogs sent to look. */
  chirps = 0; hops = 0; called = 0;
  private notes: Note[] = [];
  /** Dogs on their way to a board, and how long they may still walk. */
  private curious = new Map<Dog, { x: number; y: number; left: number }>();
  private lastChirp = -99; private upT = -99; private huntT = 0;
  private lanterns: Array<{ x: number; y: number; w: number; d: number }>;

  constructor(w: World) {
    super(w);
    this.boards = SINGING_BOARDS.map((b) => {
      const x = centre(b.tx), y = centre(b.ty), h = BOARD_HALF, l = TILE / 2;
      return { ...b, x, y, x0: x - (b.dir === 'h' ? h : l), x1: x + (b.dir === 'h' ? h : l), y0: y - (b.dir === 'h' ? l : h), y1: y + (b.dir === 'h' ? l : h), on: false, over: false, own: false, sung: 99 };
    });
    this.lanterns = w.level.storeys[0].furniture.filter((f) => f.kind === 'plant' && f.variant === 3).map((f) => ({ x: f.tx * TILE, y: f.ty * TILE, w: f.w * TILE, d: f.h * TILE }));
  }
  private at(x: number, y: number, m = 0): Board | null { return this.boards.find((b) => x > b.x0 - m && x < b.x1 + m && y > b.y0 && y < b.y1) ?? null; }
  /** Grinch night, the tree came down: that is louder than any board. The house is up, as after the third chirp. */
  treeFell() { if (!this.raised) { this.chirps = N.raise; this.upT = this.w.time; } return null; }

  /** The house is up. */
  get raised() { return this.chirps >= N.raise; }

  // --- for the test bot: boards cost a detour, and one right ahead is a reason to jump ---
  cost(tx: number, ty: number) { return this.boards.some((b) => b.tx === tx && b.ty === ty) ? N.cost : 0; }
  get danger() {
    const s = this.w.santa, v = Math.hypot(s.vx, s.vy);
    if (s.airT >= 0 || s.on || v < 25) return false;
    const ahead = v * 0.13 + 10;
    for (let k = 2; k <= ahead; k += 3) { const b = this.at(s.x + (s.vx / v) * k, s.y + (s.vy / v) * k); if (b && !b.on) return true; }
    return false;
  }

  update(dt: number) {
    const w = this.w, s = w.santa, play = w.phase === 'play' && !w.trip, floor = s.airT < 0 && !s.on;
    let cleared = false, touched = false;
    for (const b of this.boards) {
      b.sung += dt;
      const inside = s.x > b.x0 && s.x < b.x1 && s.y > b.y0 && s.y < b.y1;
      if (!play) { b.on = b.over = b.own = false; continue; }
      if (!floor) { if (b.on) b.own = true; b.on = false; if (inside && s.airT >= 0 && !b.own) b.over = true; continue; }
      if (inside && !b.on) { touched = true; this.chirp(b); }
      else if (!inside && b.over) cleared = true;
      b.on = inside; b.over = b.own = false;
    }
    if (cleared && !touched) this.hop();
    for (const n of this.notes) { n.t += dt; n.y -= (46 - 20 * (n.t / n.life)) * dt; n.x += (n.vx + Math.sin(n.t * 7 + n.look) * 14) * dt; }
    this.notes = this.notes.filter((n) => n.t < n.life);
    this.lead(dt);
    if (this.raised && play && (this.huntT -= dt) <= 0) {
      this.huntT = N.hunt;
      for (const d of w.dogs) if (!d.hunting && d.state !== 'alert') { comeRunning(w, d, s); d.roused = Math.max(d.roused, N.awake); }
    }
  }

  /** Landed on the far side: not a sound. */
  private hop() {
    const w = this.w, s = w.santa;
    this.hops++;
    if (hopped++ < 3) w.fx.word('Silent!', s.x, s.y - 104, '#c9f0d2', 26);
  }

  private chirp(b: Board) {
    const w = this.w, n = ++this.chirps;
    b.sung = 0; this.lastChirp = w.time;
    w.sfx('floor_chirp', b.x, b.y, 1);
    for (let i = 0; i < 5; i++) this.notes.push({ x: b.x + (i - 2) * 17 + rand(-5, 5), y: b.y - 96 - rand(0, 22), vx: (i - 2) * 9, t: -i * 0.07, life: rand(0.9, 1.4), look: i });
    w.fx.ring(b.x, b.y, 3.2 * TILE, '#c9f0d2'); w.fx.ring(b.x, b.y, 1.2 * TILE, '#fff3c4');
    w.fx.word(n >= N.raise ? 'CHIRP!' : 'Chirp!', b.x, b.y - 84, '#fff3c4', n >= N.raise ? 36 : 30);
    if (w.time < 1.3) return; // still landing: the dogs take no notice yet
    const calm = w.dogs.filter((d) => d.state === 'sleep' || d.state === 'idle' || d.state === 'return' || d.state === 'search')
      .sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y));
    if (n < N.raise) { for (const d of calm.slice(0, n)) this.send(d, b); return; }
    // Everybody up, and off to where it came from.
    for (const d of w.dogs) { comeRunning(w, d, b); d.roused = Math.max(d.roused, N.awake); if (d.hunting) this.curious.set(d, { x: b.x, y: b.y, left: N.look }); }
    if (n === N.raise) { this.upT = w.time; w.fx.shake = Math.max(w.fx.shake, 0.45); w.say('The whole house is awake!'); }
  }

  /** One dog gets up and comes to see what sang. It is not after him yet. */
  private send(d: Dog, b: Board) {
    this.called++;
    d.lastSeen.x = b.x; d.lastSeen.y = b.y; d.calm = 0; d.aware = Math.max(d.aware, 0.5); d.goal = null; d.path = []; d.pathT = 0;
    d.roused = Math.max(d.roused, 12);
    d.set('search'); d.t = 0;
    this.curious.set(d, { x: b.x, y: b.y, left: N.look });
    this.w.fx.ring(d.x, d.y, 40, '#ffd27a');
  }
  /** A searching dog walks for two seconds, then looks about. These walk all the way first. */
  private lead(dt: number) {
    for (const [d, c] of this.curious) {
      c.left -= dt;
      const there = Math.hypot(d.x - c.x, d.y - c.y) < 44, mine = Math.abs(d.lastSeen.x - c.x) + Math.abs(d.lastSeen.y - c.y) < 1;
      if (c.left <= 0 || there || !mine || (d.state !== 'search' && d.state !== 'door' && !d.hunting)) { this.curious.delete(d); continue; }
      if (d.state === 'search' && d.t > 1.2) d.t = 1.2;
    }
  }

  hint() {
    const w = this.w, s = w.santa, since = w.time - this.lastChirp;
    if (w.time - this.upT < 4) return 'Three chirps: every dog is up!';
    if (since < 3.5 && !this.raised) return this.chirps === 1 ? 'It sang! The nearest dog\ncomes to look. Hide!' : 'Again! One more chirp\nwakes the whole house.';
    if (!this.raised && hopped < 3) for (const b of this.boards) if (b.sung > 2 && this.near(b.x, b.y, 2.3)) return s.sneaking ? 'Tiptoeing does not help:\njump over the pale board!' : 'A singing board:\njump over it!';
    return w.time > 1 && w.time < 7 ? 'The pale boards sing like birds.\nJump them. Tatami is silent.' : null;
  }
  pill(): Pill { const n = Math.min(this.chirps, N.raise); return { big: `${n} / ${N.raise}`, small: 'Chirps', hot: n > 0 && (this.raised || this.w.time - this.lastChirp < 4), clock: null }; }
  note() { return this.chirps === 0 ? 'Not one board sang!' : null; }
  snapshot() {
    const s = this.w.santa;
    return { nightingale: { chirps: this.chirps, hops: this.hops, called: this.called, raised: this.raised, onBoard: !!this.at(s.x, s.y) && s.airT < 0, curious: this.curious.size, boards: this.boards.length } };
  }

  drawFloor({ ctx, w, seen }: Brush) {
    const s = w.santa;
    for (const b of this.boards) if (seen(b)) {
      const d = Math.hypot(b.x - s.x, b.y - s.y) / TILE, near = Math.max(clamp((N.far - d) / (N.far - N.near), 0, 1), clamp(1 - b.sung / 1.5, 0, 1));
      ctx.save(); ctx.translate(b.tx * TILE, b.ty * TILE); drawSingingBoard(ctx, b.dir, near, b.sung, w.time + b.tx); ctx.restore();
    }
  }
  drawSprites({ ctx, w, add }: Brush) {
    for (const l of this.lanterns) add(l.y + l.d - 5.9, () => { ctx.save(); ctx.translate(l.x, l.y); stoneLanternGlow(ctx, l.w, l.d, w.time); ctx.restore(); });
    for (const n of this.notes) if (n.t >= 0) add(n.y + 90, () => { ctx.save(); ctx.translate(n.x, n.y); drawChirpNote(ctx, n.t / n.life, n.look); ctx.restore(); });
  }
  drawNight({ spot }: NightBrush) {
    const s = this.w.santa;
    for (const l of this.lanterns) spot(l.x + l.w / 2, l.y + l.d - 50, 150, 0.7);
    for (const b of this.boards) {
      const d = Math.hypot(b.x - s.x, b.y - s.y) / TILE, near = clamp((N.far - d) / (N.far - N.near), 0, 1), sang = clamp(1 - b.sung / 1.5, 0, 1);
      if (near > 0 || sang > 0) spot(b.x, b.y - 6, 54 + 60 * sang, Math.max(0.5 * near, 0.85 * sang));
    }
  }
}
