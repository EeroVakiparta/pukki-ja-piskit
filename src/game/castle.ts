// The castle: a three-headed dog fills the corridor between the stairs and the great hall.
// Awake it cannot be passed. Music puts it to sleep, head by head; then it lies down and he
// can tiptoe past. The caretaker's cat does its rounds and tells on him.
import { TILE } from '../types';
import { drawCandle, drawCastleWall, drawCerberus, drawChain, drawMusicBox, noteIcon } from '../art/castle';
import { CASTLE_PLAN } from '../levels/special-castle';
import { Beast, creaturesOf, drawBeast } from './beasts';
import { SANTA } from './config';
import { centre, type Pt } from './house';
import { Rules, type Arc, type Brush, type NightBrush, type Pill, type Thing } from './rules';
import { biteSanta } from './santa';
import { angDiff, clamp, lerp, rand } from './util';
import type { World } from './world';

/** Seconds, world units, tiles where it says so. */
export const CASTLE = {
  /** A wound box plays this long (the tune itself is 10.3 s). */
  play: 11,
  /** Per head: nodding off while the music plays, and waking again. The waking starts 3 x `stir` before the tune ends. */
  droop: 0.9, stir: 1,
  /** A head counts as watching again when it is this far up (0 = fully up, 1 = down). */
  up: 0.35,
  /** Tiles: how far the music carries on its storey. */
  ear: 16,
  /** Standing it shuts the corridor this far to each side of its middle; lying it is this round. */
  block: 52, body: 34,
  /** It reaches this far along the corridor, and walks this far from its ring. */
  reach: 150, chain: 80, pace: 110,
  see: 5.5, windup: 0.45, strike: 0.22, rest: 1,
  /** Tiles: running this close to it while it sleeps lifts a head every `loud` seconds; a lifted head stays up for `hold`. */
  wake: 2.1, loud: 0.2, hold: 1.4,
  /** The cat: speed, sight (tiles, degrees), seconds in view before it meows, and washing itself after. */
  cat: { walk: 88, see: 4.4, fov: 84, notice: 0.6, calm: 5 },
};
const C = CASTLE;
/** The test bot's bad habits at skill 0: seconds of dawdling, how often he forgets to tiptoe, how late he still goes. */
const BOT = { dawdle: 0.3, slip: 0.72, late: -0.3 };

interface Box extends Pt { storey: number; tx: number; ty: number; harp: boolean; left: number; stand: Pt }
type CatState = 'walk' | 'sit' | 'spot' | 'calm';

export class Castle extends Rules {
  /** The guard. `sleep` 0..3 = heads down; `lying` = flat on the floor, the way past is open. */
  readonly guard = { storey: 0, x: 0, y: 0, post: { x: 0, y: 0 }, sleep: 0, lying: false, nap: 0, lie: 0, hold: 0, cd: 0, loud: 0, sees: false, barkT: 0, snoreT: 1, t: 0, toss: 0, snap: null as { t: number; head: number; dx: number; dy: number; done: boolean } | null };
  readonly boxes: Box[];
  readonly cat: Beast<CatState>;
  private route: Pt[]; private at = 0; aware = 0;
  /** Which side of the dog he is on (-1 west, 1 east), and the side he last stood clear of it. */
  private side = -1; private came = -1;
  private band: [number, number];
  private fade = new Map<number, number>();
  bitten = 0; pops = 0; meows = 0; naps = 0; winds = 0;

  constructor(w: World) {
    super(w);
    const P = CASTLE_PLAN, G = this.guard;
    G.storey = P.dog.storey; G.x = G.post.x = centre(P.dog.tx); G.y = G.post.y = centre(P.dog.ty);
    this.band = [P.rows[0] * TILE - 8, (P.rows[1] + 1) * TILE + 8];
    this.boxes = P.boxes.map((b) => {
      const H = w.floors[b.storey].house, n = ([[0, 1], [-1, 0], [1, 0], [0, -1]] as const).find(([dx, dy]) => H.isFree(b.tx + dx, b.ty + dy)) ?? [0, 1];
      return { storey: b.storey, tx: b.tx, ty: b.ty, x: centre(b.tx), y: centre(b.ty), harp: !!b.harp, left: 0, stand: { x: centre(b.tx) + n[0] * 42, y: centre(b.ty) + n[1] * 42 } };
    });
    const c = creaturesOf(w)[0];
    this.cat = new Beast<CatState>('cat', c.storey, c.spot, 'walk', 9);
    this.cat.opens = false; // a shut door stops it, and what it can see
    this.route = (c.route ?? []).map((p) => ({ x: centre(p.tx), y: centre(p.ty) }));
  }

  // ------------------------------------------------------ what it knows ----
  private get onFloor() { return this.w.storey === this.guard.storey; }
  private get playing() { const G = this.guard; return this.boxes.filter((b) => b.left > 0 && b.storey === G.storey && Math.hypot(b.x - G.post.x, b.y - G.post.y) < C.ear * TILE); }
  /** Seconds of music it can still hear. */
  get music() { return Math.max(0, ...this.playing.map((b) => b.left)); }
  /** A head is up: it bites whoever is in reach. */
  get watching() { return this.guard.sleep < 3 - C.up; }
  /** Seconds until the first head is up again, as things stand. */
  get safe() { return this.guard.lying && !this.watching ? this.music - (3 - C.up) * C.stir : 0; }
  private down(i: number) { return clamp(this.guard.sleep - i, 0, 1); }
  private inBand(y: number) { return y > this.band[0] && y < this.band[1]; }
  private inReach(more = 0) { const s = this.w.santa, G = this.guard; return this.onFloor && this.inBand(s.y) && Math.abs(s.x - G.x) < C.reach + more; }

  get bodies() {
    const out = [];
    if (this.onFloor) out.push({ x: this.guard.x, y: this.guard.y, hunting: !!this.guard.snap || (this.guard.sees && !this.guard.lying) });
    if (this.cat.storey === this.w.storey) out.push({ x: this.cat.x, y: this.cat.y, hunting: this.cat.state === 'spot' });
    return out;
  }
  get threats() { return this.onFloor && (this.guard.snap || (this.guard.sees && this.watching)) ? 1 : 0; }
  get danger() { const n = this.guard.snap; return !!n && !n.done && n.t > C.windup - 0.14 && this.inReach(20); }
  /** Round the dog, not over it. */
  cost(tx: number, ty: number) {
    const P = CASTLE_PLAN;
    return this.onFloor && ty === P.dog.ty && Math.abs(tx - P.dog.tx) <= 1 ? 40 : 0;
  }
  get things(): Thing[] {
    return this.boxes.filter((b) => b.storey === this.w.storey).map((b) => ({ kind: 'thing', id: 'musicbox', icon: noteIcon, at: { tx: b.tx, ty: b.ty }, use: () => this.wind(b) }));
  }

  private wind(b: Box) {
    const w = this.w, G = this.guard;
    if (b.left > 0) { w.say('It is still playing!'); return; }
    b.left = C.play; this.winds++;
    w.sfx('castle_wind', b.x, b.y, 0.9);
    w.later(0.3, () => w.sfx('castle_lullaby', b.x, b.y, 1, 0, b.harp ? 'harp' : 'box'));
    w.fx.sparkle(b.x, b.y - 40, 26, 10);
    if (b.storey !== G.storey || Math.hypot(b.x - G.post.x, b.y - G.post.y) >= C.ear * TILE) w.say('Pretty! But nobody downstairs\ncan hear this one.');
  }

  /** Grinch night, the tree came down: every head is up again, and the caretaker's cat has heard it too. The harp in the hall still works. */
  treeFell() {
    const G = this.guard;
    for (const b of this.boxes) b.left = 0;
    G.sleep = 0; G.hold = C.hold; if (G.lying) this.rise();
    return 'All three heads are awake!\nPlay them to sleep again.';
  }

  /** Something woke a head. */
  private pop(why: string) {
    const w = this.w, G = this.guard;
    if (G.sleep <= 0) return;
    const i = Math.max(0, Math.floor(G.sleep - 0.001));
    G.sleep = i; G.hold = C.hold; this.pops++;
    if (!this.onFloor) return;
    w.fx.word(why, G.x + (i - 1) * 50, G.y - 96, '#ffd27a', 24); w.fx.ring(G.x + (i - 1) * 50, G.y - 40, 40, '#ffd27a');
    w.sfx('cerberus_growl', G.x, G.y, 0.7, 0.5);
  }

  // ---------------------------------------------------------- every step ----
  update(dt: number) {
    const w = this.w;
    for (const b of this.boxes) b.left = Math.max(0, b.left - dt);
    this.updateGuard(dt);
    if (this.cat.storey === w.storey) this.updateCat(dt); else w.elsewhere(this.cat.storey, () => this.updateCat(dt));
    // The music boxes stand on the floor: round them.
    const s = w.santa;
    for (const b of this.boxes) if (b.storey === w.storey && s.airT < 0) {
      const dx = s.x - b.x, dy = s.y - b.y, d = Math.hypot(dx, dy) || 1, o = 20 + SANTA.r - d;
      if (o > 0) { s.x += (dx / d) * o; s.y += (dy / d) * o; }
    }
  }

  private updateGuard(dt: number) {
    const w = this.w, G = this.guard, s = w.santa, here = this.onFloor && w.phase === 'play' && !w.hidden;
    G.t += dt; G.cd -= dt; G.hold -= dt; G.toss -= dt; G.barkT -= dt; G.snoreT -= dt;
    // --- music: down they go, one by one; and up again before it ends ---
    const left = this.music;
    if (left > 3 * C.stir) { if (G.hold <= 0) G.sleep = Math.min(3, G.sleep + dt / C.droop); }
    else G.sleep = Math.max(0, G.sleep - dt / C.stir);
    if (!G.lying && G.sleep >= 3) {
      G.lying = true; G.snap = null; this.naps++;
      if (this.onFloor) { w.fx.dust(G.x, G.y, 10, 90); w.sfx('cerberus_snore', G.x, G.y, 1); w.quote('mid', 0.8); }
    } else if (G.lying && G.sleep <= 0) this.rise();
    G.nap = G.lying ? G.nap + dt : 0;
    G.lie += clamp((G.lying ? 1 : 0) - G.lie, -dt * 4, dt * 3);
    if (G.lying && !this.watching && G.snoreT <= 0 && this.onFloor) { G.snoreT = rand(2.6, 3.4); w.sfx('cerberus_snore', G.x, G.y, 0.8); }

    const dx = s.x - G.x, dist = Math.hypot(dx, s.y - G.y), band = this.inBand(s.y);
    const los = here && dist < 9 * TILE && w.house.lineOfSight(G.x, G.y - 4, s.x, s.y);
    G.sees = here && this.watching && los && dist < C.see * TILE;

    // --- a sleeping dog and a loud Santa ---
    if (here && G.lying && G.sleep > 0 && dist < C.wake * TILE && w.noise > 0.5) {
      if ((G.loud += dt) >= C.loud) { G.loud = 0; this.pop('Hm?'); }
    } else G.loud = Math.max(0, G.loud - dt * 0.5);

    // --- on its chain: towards him while it watches, else back to the ring ---
    if (!G.lying && !G.snap) {
      const to = G.sees && G.sleep < 1 ? clamp(s.x - Math.sign(dx) * (C.block + 40), G.post.x - C.chain, G.post.x + C.chain) : G.sleep < 0.5 ? G.post.x : G.x;
      G.x += clamp(to - G.x, -C.pace * dt, C.pace * dt);
      if (G.sees && G.barkT <= 0) { G.barkT = rand(2.6, 4.2); w.sfx('cerberus_bark', G.x, G.y, 0.9); w.fx.ring(G.x, G.y - 50, 60, '#ff9a7a'); }
    }

    // --- the bite: any head that is up, anybody in reach ---
    if (G.snap) {
      const n = G.snap; n.t += dt;
      if (!n.done && n.t >= C.windup) {
        n.done = true;
        if (here && this.inReach(14) && s.z < SANTA.dodgeZ && !s.on && s.inv <= 0) this.bite();
        else if (here) w.sfx('bite', G.x, G.y, 0.5);
      }
      if (n.t >= C.windup + C.strike) { G.snap = null; G.cd = C.rest; }
    } else if (here && this.watching && G.cd <= 0 && G.toss <= 0 && s.inv <= 0 && los && this.inReach() && w.time > 1.5) {
      const head = G.lying ? Math.min(2, Math.floor(G.sleep)) : Math.abs(dx) < 40 ? 1 : dx < 0 ? 0 : 2;
      G.snap = { t: 0, head, dx: dx / (dist || 1), dy: (s.y - G.y) / (dist || 1), done: false };
      w.sfx('cerberus_growl', G.x, G.y, 1, 0.3);
    }

    // --- nobody walks through it ---
    if (!this.onFloor) return;
    const clear = Math.abs(dx) >= C.block + SANTA.r;
    if (G.lying || clear) this.side = dx < 0 ? -1 : 1;
    if (Math.abs(dx) > C.reach || !band) this.came = dx < 0 ? -1 : 1;
    if (!band || G.toss > 0 || w.phase !== 'play') return;
    if (!G.lying) {
      if (!clear) { s.x = G.x + this.side * (C.block + SANTA.r); if (s.vx * this.side < 0) s.vx = 0; }
    } else {
      const o = C.body + SANTA.r - dist;
      if (o > 0) { const dy = s.y - G.y, d = dist || 1; s.x += (dx / d) * o; s.y += (dy / d || -1) * o; }
    }
  }

  /** All three are up: it stands, and whoever is beside it goes back where he came from. */
  private rise() {
    const w = this.w, G = this.guard, s = w.santa;
    G.lying = false; G.cd = 0.3;
    if (!this.onFloor) return;
    w.sfx('cerberus_bark', G.x, G.y, 1); w.fx.shake = Math.max(w.fx.shake, 0.3); w.fx.dust(G.x, G.y, 8, 80);
    if (w.phase === 'play' && this.inBand(s.y) && Math.abs(s.x - G.x) < C.block + SANTA.r + 6) { if (s.inv <= 0) this.bite(); else this.throwBack(); }
  }

  private bite() {
    const w = this.w, G = this.guard;
    this.bitten++;
    w.sfx('cerberus_bark', G.x, G.y, 1, 0.2);
    biteSanta(w, null);
    if (w.phase === 'play') this.throwBack();
  }
  /** Back to the side he came from, through the gap if he was half-way past. */
  private throwBack() {
    const s = this.w.santa, G = this.guard, to = G.x + this.came * (C.block + SANTA.r + 46), d = (to - s.x) * this.came;
    this.side = this.came;
    if (d <= 0) { s.push = { vx: this.came * 300, vy: 0, t: 0.2, slide: false }; return; }
    const t = clamp(d / 620, 0.12, 0.4);
    G.toss = t + 0.04; s.airT = -1; s.z = 0;
    s.push = { vx: (this.came * d) / t, vy: (clamp(s.y, this.band[0] + 40, this.band[1] - 40) - s.y) / t, t, slide: false };
  }

  // -------------------------------------------------------------- the cat ----
  private updateCat(dt: number) {
    const w = this.w, c = this.cat, s = w.santa, here = !w.away && w.phase === 'play' && !w.hidden;
    c.tick(dt);
    const dx = s.x - c.x, dy = s.y - c.y, dist = here ? Math.hypot(dx, dy) : 1e9;
    const sees = dist < C.cat.see * TILE && Math.abs(angDiff(Math.atan2(dy, dx), c.dir)) < (C.cat.fov * Math.PI) / 360 && w.house.lineOfSight(c.x, c.y, s.x, s.y);
    if (c.state === 'walk' || c.state === 'sit') {
      this.aware = clamp(this.aware + (sees ? dt / C.cat.notice : -dt * 0.7), 0, 1);
      if (this.aware >= 1 && w.time > 2.5) { c.set('spot'); this.meow(); }
    }
    switch (c.state) {
      case 'walk': {
        const p = this.route[this.at % this.route.length];
        if (!p || c.walk(w, p, C.cat.walk, dt)) { this.at++; c.set('sit'); c.wait = rand(0.7, 1.6); }
        c.turn();
        break;
      }
      case 'sit':
        c.brake(dt); c.dir += Math.sin(c.t * 1.9) * 1.1 * dt; c.facing = Math.cos(c.dir) > 0 ? 1 : -1;
        if (c.wait <= 0) c.set('walk');
        break;
      case 'spot':
        c.brake(dt); if (here) c.towards(s);
        if (c.t > 1.1) { c.set('calm'); this.aware = 0; }
        break;
      case 'calm':
        c.brake(dt);
        if (c.t > C.cat.calm) c.set('walk');
        break;
    }
    w.house.collide(c, c.r);
  }
  /** It has seen him, and says so. Sleeping heads hear that. */
  private meow() {
    const w = this.w, c = this.cat, G = this.guard;
    this.meows++;
    w.sfx('cat_meow', c.x, c.y, 1); w.later(0.4, () => w.sfx('cat_meow', c.x, c.y, 1));
    if (!w.away) { w.fx.word('MEOW!', c.x, c.y - 60, '#fff3c4', 28); w.fx.ring(c.x, c.y - 10, 70, '#fff3c4'); }
    if (c.storey === G.storey) w.later(0.35, () => this.pop('?!'));
  }

  // ----------------------------------------------------- for the test bot ----
  /** Close to the sleeping dog: he should be on tiptoe. */
  hush(skill: number) { const s = this.w.santa, G = this.guard; return this.onFloor && G.lying && this.inBand(s.y) && Math.abs(s.x - G.x) < this.habit(skill).quiet; }
  /** How this bot does this crossing: a poor player dawdles before he goes, and starts to run too soon. Drawn anew for every try. */
  private try = { id: -1, wait: 0, quiet: 0 };
  private habit(skill: number) {
    const id = this.naps + this.bitten * 100, T = this.try;
    if (T.id !== id) { T.id = id; T.wait = rand(0, BOT.dawdle) * (1 - skill); T.quiet = C.wake * TILE * (Math.random() < BOT.slip * (1 - skill ** 4) ? rand(0.3, 0.6) : 1.05); }
    return T;
  }
  /** What somebody who knows the house would do now, to get past the guard. `skill` 0..1: how well he judges the time. */
  advice(skill: number): { to: Pt; use: boolean; hold: boolean; sneak: boolean } | null {
    const w = this.w, s = w.santa, G = this.guard;
    if (!this.onFloor || w.phase !== 'play') return null;
    const side = s.x < G.x ? -1 : 1;
    // The tree is east of it, the way out west.
    if ((side > 0) !== w.exitOpen) return null;
    const row = centre(CASTLE_PLAN.rows[0]), far = { x: G.post.x - side * (C.reach + C.chain + 60), y: row }, wait = { x: G.post.x + side * (C.reach + C.chain + 34), y: row };
    const edge = G.x - side * (C.reach + 8), H = this.habit(skill), quiet = H.quiet;
    const a = Math.min(s.x, edge), b = Math.max(s.x, edge), slow = Math.max(0, Math.min(b, G.x + quiet) - Math.max(a, G.x - quiet));
    const need = slow / 84 + (b - a - slow) / 215;
    // Half-way past already: on, not back.
    const past = G.lying && Math.abs(s.x - G.x) < C.reach * 0.75;
    if (past || this.safe > 0 && G.nap >= H.wait && this.safe > need + lerp(BOT.late, 0.3, skill)) return { to: far, use: false, hold: false, sneak: Math.abs(s.x - G.x) < quiet };
    const box = this.boxes.filter((k) => k.storey === G.storey && (k.x < G.post.x ? -1 : 1) === side).sort((p, q) => Math.hypot(p.x - s.x, p.y - s.y) - Math.hypot(q.x - s.x, q.y - s.y))[0];
    if (!box || box.left > 0) return { to: wait, use: false, hold: true, sneak: false };
    return { to: box.stand, use: true, hold: true, sneak: false };
  }

  // ------------------------------------------------- what the player is told ----
  hint(key: string) {
    const w = this.w, G = this.guard, s = w.santa, u = w.usable;
    if (G.snap && !G.snap.done && this.inReach(30)) return 'JUMP!';
    if (u?.kind === 'thing') { const b = this.boxes.find((k) => k.tx === u.at.tx && k.ty === u.at.ty); if (b && b.left <= 0) return `${key}: wind up the ${b.harp ? 'harp' : 'music box'}`; }
    if (!this.onFloor) return w.time > 1 && w.time < 7 ? 'A music box! Wind it up\nand see what it does' : null;
    const near = Math.hypot(G.x - s.x, G.y - s.y) < 5.5 * TILE && this.inBand(s.y);
    if (near && G.lying && !this.watching) return this.safe < 1.2 ? 'It is stirring: get clear!' : w.noise > 0.5 ? 'Tiptoe! Running wakes a head' : 'Tiptoe past while it sleeps';
    if (near && !this.music) return 'No way past three heads.\nIt needs a lullaby: find a music box';
    if (near && !G.lying) return 'Wait... head by head';
    return null;
  }
  pill(): Pill | null {
    const left = Math.max(0, ...this.boxes.filter((b) => b.storey === this.w.storey).map((b) => b.left));
    return left > 0 ? { big: `${Math.ceil(left)} s`, small: 'Lullaby', hot: left < 3 * C.stir + 1.5, clock: null } : null;
  }
  note() { return this.bitten ? null : 'Three heads, and not one saw you.'; }
  snapshot() {
    const G = this.guard, c = this.cat;
    return { castle: { sleep: +G.sleep.toFixed(2), lying: G.lying, watching: this.watching, x: Math.round(G.x), y: Math.round(G.y), snap: G.snap ? +G.snap.t.toFixed(2) : null, sees: G.sees, music: +this.music.toFixed(1), safe: +this.safe.toFixed(1), boxes: this.boxes.map((b) => ({ storey: b.storey, tx: b.tx, ty: b.ty, left: +b.left.toFixed(1) })), cat: { state: c.state, x: Math.round(c.x), y: Math.round(c.y), aware: +this.aware.toFixed(2) }, bitten: this.bitten, pops: this.pops, meows: this.meows, naps: this.naps, winds: this.winds, side: this.side, came: this.came } };
  }

  // ------------------------------------------------------------- pictures ----
  private pose() {
    const G = this.guard, s = this.w.santa, n = G.snap;
    return {
      down: [this.down(0), this.down(1), this.down(2)] as [number, number, number], lie: G.lie, t: G.t, look: clamp((s.x - G.x) / 200, -1, 1),
      alert: !!n || (G.lying && this.watching), snap: n ? { head: n.head, k: n.t < C.windup ? 0.62 * (n.t / C.windup) : Math.min(1, 0.62 + 0.38 * ((n.t - C.windup) / C.strike)), dx: n.dx, dy: n.dy } : null,
    };
  }
  drawFloor({ ctx, w, cone }: Brush) {
    const G = this.guard, c = this.cat;
    if (this.onFloor) {
      // where a head that is up can reach
      if (this.watching) {
        const k = 0.5 + 0.5 * Math.sin(w.time * 5), y0 = this.band[0] + 8, y1 = this.band[1] - 8;
        ctx.save(); ctx.fillStyle = `rgba(255,90,60,${0.07 + 0.05 * k + (G.snap ? 0.12 : 0)})`;
        ctx.beginPath(); ctx.roundRect(G.x - C.reach, y0 + 4, C.reach * 2, y1 - y0 - 8, 40); ctx.fill(); ctx.restore();
      }
      const dirs = [Math.PI, Math.PI / 2, 0];
      for (let i = 0; i < 3; i++) if (this.down(i) < C.up) cone({ x: G.x + (i - 1) * 30, y: G.y, dir: dirs[i], aware: G.sees ? 0.8 : 0.2 }, i === 1 ? 70 : 64, i === 1 ? 2.2 : C.see, '255,170,120');
      drawChain(ctx, G.post.x, G.post.y + 20, G.x + 26, G.y - 8);
    }
    if (c.storey === w.storey && (c.state === 'walk' || c.state === 'sit')) cone({ x: c.x, y: c.y, dir: c.dir, aware: this.aware }, C.cat.fov, C.cat.see, '190,255,170');
  }
  drawSprites(b: Brush) {
    const { ctx, w, add, seen, shadow } = b, G = this.guard, c = this.cat, S = w.storey, grid = w.plan.grid, s = w.santa;
    // Stone over the country's walls, see-through where somebody stands behind.
    const wall = (x: number, y: number) => { const k = grid[y]?.[x]; return k === '#' || k === 'W'; };
    const behind = [s, ...this.bodies];
    for (let ty = 0; ty < grid.length; ty++) for (let tx = 0; tx < grid[0].length; tx++) {
      if (!wall(tx, ty)) continue;
      const x = tx * TILE, y = ty * TILE;
      if (!seen({ x: x + 32, y: y + 20 }) && !seen({ x: x + 32, y: y - 40 })) continue;
      const key = S * 4096 + ty * 64 + tx, hit = behind.some((o) => o.x > x - 14 && o.x < x + TILE + 14 && o.y > y - 46 && o.y < y + 2);
      const al = (this.fade.get(key) ?? 1) + ((hit ? 0.3 : 1) - (this.fade.get(key) ?? 1)) * 0.2;
      this.fade.set(key, al);
      add(y + TILE - 0.5, () => { ctx.save(); ctx.globalAlpha = al > 0.98 ? 1 : al; ctx.translate(x, y); drawCastleWall(ctx, tx, ty, { n: wall(tx, ty - 1), e: wall(tx + 1, ty), s: wall(tx, ty + 1), w: wall(tx - 1, ty), window: grid[ty][tx] === 'W' }); ctx.restore(); });
    }
    for (const k of this.boxes) if (k.storey === S && seen(k)) add(k.y + 6, () => { ctx.save(); ctx.translate(k.x, k.y + 8); shadow(k.x, k.y, 17, 0); drawMusicBox(ctx, k.harp, k.left / C.play, w.time); ctx.restore(); });
    CASTLE_PLAN.candles.forEach((k, i) => { const x = k.x * TILE + 32, y = k.y * TILE + 32; if (k.storey === S && seen({ x, y })) add(y + 8, () => { ctx.save(); ctx.translate(x, y); drawCandle(ctx, w.time, i); ctx.restore(); }); });
    if (this.onFloor && seen(G)) add(G.y + 4, () => {
      ctx.save(); ctx.translate(G.x, G.y + 10);
      const n = G.snap;
      if (n && n.t < C.windup) ctx.translate(Math.sin(w.time * 80) * 1.6, 0);
      shadow(G.x, G.y, 44, 0);
      drawCerberus(ctx, this.pose());
      ctx.restore();
    });
    if (c.storey === S) drawBeast(b, c, c.pose(c.state === 'spot' ? 'alert' : c.state === 'walk' ? c.gait(400) : 'idle'), 10);
  }
  drawNight({ spot }: NightBrush) {
    const S = this.w.storey, G = this.guard;
    for (const k of CASTLE_PLAN.candles) if (k.storey === S) spot(k.x * TILE + 32, k.y * TILE - 70, 125, 0.5);
    for (const k of this.boxes) if (k.storey === S) spot(k.x, k.y - 25, k.left > 0 ? 150 : 80, k.left > 0 ? 0.7 : 0.45);
    if (this.onFloor) spot(G.x, G.y - 30, 150, 0.65);
    if (this.cat.storey === S) spot(this.cat.x, this.cat.y - 10, 80, 0.5);
  }
  drawMeters(_ctx: CanvasRenderingContext2D, arc: Arc) {
    const S = this.w.storey, G = this.guard, c = this.cat;
    for (const k of this.boxes) if (k.storey === S && k.left > 0) arc(k.x, k.y - 96, 12, k.left / C.play, k.left < 3 * C.stir + 1.5 ? '#ff7a5c' : '#9be38a', 5);
    if (this.onFloor && G.loud > 0.02) arc(G.x, G.y - 84, 9, clamp(G.loud / C.loud, 0, 1), '#ffb347', 4);
    if (c.storey === S && (c.state === 'walk' || c.state === 'sit') && this.aware > 0.08) arc(c.x + 16, c.y - 44, 8, this.aware, '#ffb347', 4);
  }
}
