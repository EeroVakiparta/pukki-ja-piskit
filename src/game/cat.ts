// The penthouse: a cat. The furniture is its ground, the floor only the way between. It comes
// from above when he passes too close. Jump as it leaps, and it sails past.
import { PLATFORM_Z, TILE, type StoreyPos } from '../types';
import { art } from '../art';
import { Beast, creaturesOf, drawBeast } from './beasts';
import { FREE, LOW, PLAT, centre, rectDist, toTile, type Pt } from './house';
import { Rules, type Brush, type NightBrush, type Pill } from './rules';
import { biteSanta } from './santa';
import { clamp, lerp, rand } from './util';
import type { World } from './world';

type S = 'sit' | 'go' | 'leap' | 'aim' | 'pounce' | 'stunned' | 'stairs';
const C = {
  /** Tiles: from the edge of its piece, from Santa on another piece, longest jump between pieces. */
  range: 1.5, perch: 4.2, hop: 4.3,
  walk: 210, aim: 0.45, fly: 0.6, reach: 36, stun: 2, rest: 2.6, floors: 6, stairs: 3.5, puddle: 44,
};

export class Cat extends Rules {
  readonly cat: Beast<S>;
  hits = 0; dodged = 0; leaps = 0; moves = 0;
  private path: Pt[] = []; private from: Pt = { x: 0, y: 0 }; private to: Pt = { x: 0, y: 0 }; private z0 = 0; private z1 = 0; private time = 0.4; private then: S = 'go';
  private sail = false; private struck = false; private awayT = 0; private climb: StoreyPos | null = null;
  readonly puddles: Array<Pt & { storey: number }>;

  constructor(w: World) {
    super(w);
    const c = creaturesOf(w)[0];
    this.cat = new Beast('cat', c.storey, c.spot, 'sit', 9);
    this.puddles = (w.level.traps ?? []).filter((t) => t.kind === 'puddle').map((t) => ({ storey: t.at.storey, x: centre(t.at.tx), y: centre(t.at.ty) }));
  }
  get here() { return this.cat.storey === this.w.storey && this.cat.state !== 'stairs' ? this.cat : null; }
  get bodies() { const c = this.here; return c && c.z < 4 ? [{ x: c.x, y: c.y, hunting: this.hunting }] : []; }
  private get hunting() { const s = this.cat.state; return s === 'aim' || s === 'pounce'; }
  get threats() { const c = this.here, s = this.w.santa; return c ? (this.hunting ? 2 : Math.hypot(c.x - s.x, c.y - s.y) < 5 * TILE ? 1 : 0) : 0; }
  get danger() { return !!this.here && this.cat.state === 'pounce' && this.cat.t > C.fly * 0.32; }
  /** Away from the furniture, most of all from its own. */
  cost(tx: number, ty: number) {
    const x = centre(tx), y = centre(ty), c = this.here, on = c && this.w.house.platAt(c.x, c.y);
    if (on && rectDist(on.full, x, y) < C.range * TILE) return 9;
    return this.w.house.colliders.some((k) => k.height === 'platform' && rectDist(k.full, x, y) < 1.3 * TILE) ? 2 : 0;
  }
  private wet(x: number, y: number, storey = this.cat.storey) { return this.puddles.some((p) => p.storey === storey && Math.hypot(p.x - x, p.y - y) < C.puddle); }

  update(dt: number) {
    const w = this.w, c = this.cat;
    c.tick(dt);
    if (c.voice <= 0) { c.voice = rand(5, 11); if (c.state === 'sit' && c.storey === w.storey) w.sfx('cat_meow', c.x, c.y, 0.8); }
    if (c.storey === w.storey) { this.awayT = 0; this.act(dt); }
    else if (w.phase === 'play') this.elsewhere(dt);
  }
  /** Santa took the stairs: after a while it strolls after him. */
  private elsewhere(dt: number) {
    const w = this.w, c = this.cat;
    this.awayT += dt;
    if (c.state !== 'stairs') {
      c.state = 'sit'; c.z = 0;
      if (this.awayT < C.floors) return;
      const l = w.level.links.find((k) => (k.a.storey === c.storey && k.b.storey === w.storey) || (k.b.storey === c.storey && k.a.storey === w.storey));
      if (!l) return;
      this.climb = l.a.storey === w.storey ? l.a : l.b; c.set('stairs'); return;
    }
    if (c.t < C.stairs || !this.climb) return;
    this.arrive(this.climb);
  }
  private arrive(p: StoreyPos) {
    const w = this.w, c = this.cat, [ex, ey] = w.floors[p.storey].house.exitDir(p.tx, p.ty);
    c.storey = p.storey; c.x = centre(p.tx) + ex * TILE; c.y = centre(p.ty) + ey * TILE; c.z = 0; c.set('sit'); c.wait = 1.5; c.cd = 2; this.climb = null; this.path = []; this.moves++;
    if (p.storey === w.storey) w.sfx('cat_meow', c.x, c.y);
  }

  private act(dt: number) {
    const w = this.w, c = this.cat, s = w.santa, H = w.house, play = w.phase === 'play' && !w.trip;
    if (c.state === 'stairs') { c.set('sit'); this.climb = null; return; } // he came back first
    const on = H.platAt(c.x, c.y), dist = play ? Math.hypot(s.x - c.x, s.y - c.y) : 1e9;
    switch (c.state) {
      case 'sit':
        c.vx = c.vy = 0; c.z = on ? PLATFORM_Z : 0;
        if (dist < 5 * TILE) c.towards(s);
        if (on && this.may(on.full, dist)) { this.aim(); break; }
        if (c.wait <= 0 && play) this.choose();
        break;
      case 'go': {
        if (on && this.may(on.full, dist)) { this.aim(); break; }
        const n = this.path[0];
        if (!n) { c.set('sit'); c.wait = rand(0.25, 0.8); break; }
        // From piece to piece in one leap where there is a clear line.
        for (let j = Math.min(this.path.length - 1, 5); j >= 0; j--) {
          const p = this.path[j], plat = H.cell(toTile(p.x), toTile(p.y)) === PLAT, d = Math.hypot(p.x - c.x, p.y - c.y);
          if (plat ? d < C.hop * TILE && (j === 0 || this.clear(c, p)) && (H.platAt(p.x, p.y) !== on || !on) : j === 0 && !!on) {
            this.path.splice(0, j + 1); this.leap(p, 0.24 + d / 640, plat ? PLATFORM_Z : 0, 'go'); if (d > 90) { this.leaps++; w.sfx('whoosh', c.x, c.y, 0.3, 0.3); } return;
          }
        }
        const d = Math.hypot(n.x - c.x, n.y - c.y);
        if (d < 7) { this.path.shift(); break; }
        c.vx = ((n.x - c.x) / d) * C.walk; c.vy = ((n.y - c.y) / d) * C.walk; c.x += c.vx * dt; c.y += c.vy * dt; c.dir = Math.atan2(c.vy, c.vx); c.turn();
        c.z = H.platAt(c.x, c.y) ? PLATFORM_Z : 0;
        if (c.t > 1.4 && on) { c.t = 0; this.choose(); }
        break;
      }
      case 'leap': {
        const k = Math.min(1, c.t / this.time);
        c.x = lerp(this.from.x, this.to.x, k); c.y = lerp(this.from.y, this.to.y, k); c.z = lerp(this.z0, this.z1, k) + 4 * 24 * k * (1 - k);
        if (k >= 1) { c.vx = c.vy = 0; const path = this.path; c.set(this.then); this.path = path; if (!path.length) { c.set('sit'); c.wait = rand(0.2, 0.7); } }
        break;
      }
      case 'aim':
        c.vx = c.vy = 0; if (play) c.towards(s);
        if (!play) { c.set('sit'); break; }
        if (c.t < C.aim) break;
        if (dist > (s.on ? C.perch + 1 : 3.4) * TILE || !H.lineOfSight(c.x, c.y, s.x, s.y) || this.wet(s.x, s.y)) { c.set('sit'); c.wait = 0.5; c.cd = 0.8; break; }
        this.pounce();
        break;
      case 'pounce': this.fly(dist); break;
      case 'stunned':
        c.slide(dt, 5); H.collide(c, 12); c.z = 0;
        if (c.t > C.stun) { c.set('sit'); c.wait = 0; c.cd = C.rest; }
        break;
    }
  }

  private may(piece: { x0: number; y0: number; x1: number; y1: number }, dist: number) {
    const w = this.w, s = w.santa, c = this.cat;
    if (c.cd > 0 || w.phase !== 'play' || w.trip || s.inv > 0 || w.time < 2) return false;
    if (!(s.on ? dist < C.perch * TILE : rectDist(piece, s.x, s.y) < C.range * TILE) || !w.house.lineOfSight(c.x, c.y, s.x, s.y)) return false;
    if (this.wet(s.x, s.y)) { c.cd = 1.5; w.sfx('cat_hiss', c.x, c.y, 0.8, 1); w.fx.word('Hsss!', c.x, c.y - 70, '#cfeaff', 22); return false; }
    return true;
  }
  private aim() { const c = this.cat; c.set('aim'); this.w.sfx('cat_hiss', c.x, c.y, 1, 0.4); }
  private leap(p: Pt, t: number, z: number, then: S) {
    const c = this.cat, path = this.path;
    this.from = { x: c.x, y: c.y }; this.to = { x: p.x, y: p.y }; this.z0 = c.z; this.z1 = z; this.time = t; this.then = then;
    c.set('leap'); this.path = path; c.vx = (p.x - c.x) / t; c.vy = (p.y - c.y) / t; c.dir = Math.atan2(c.vy, c.vx); c.turn();
  }
  private pounce() {
    const w = this.w, c = this.cat, s = w.santa, H = w.house;
    const x = s.x + s.vx * 0.3, y = s.y + s.vy * 0.3, a = Math.atan2(y - c.y, x - c.x), far = Math.hypot(x - c.x, y - c.y), d = Math.min(far, H.raycast(c.x, c.y, a, far + 20) - 14, 4.6 * TILE);
    this.leap({ x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d }, C.fly, s.on ? PLATFORM_Z : 0, 'sit');
    c.set('pounce'); this.sail = this.struck = false;
    w.sfx('cat_pounce', c.x, c.y);
  }
  private fly(dist: number) {
    const w = this.w, c = this.cat, s = w.santa, k = Math.min(1, c.t / C.fly);
    c.x = lerp(this.from.x, this.to.x, k); c.y = lerp(this.from.y, this.to.y, k); c.z = lerp(this.z0, this.z1, k) + 4 * 40 * k * (1 - k);
    if (k > 0.6 && !this.struck && dist < C.reach + 14) {
      if (s.airT >= 0) this.sail = true;
      else if (!this.sail && dist < C.reach && s.inv <= 0) { this.struck = true; this.hits++; biteSanta(w, null); }
    }
    if (k < 1) return;
    if (this.sail) {
      this.dodged++; c.set('stunned'); c.vx = (this.to.x - this.from.x) / C.fly; c.vy = (this.to.y - this.from.y) / C.fly;
      w.fx.stars(c.x, c.y, 20, 6); w.sfx('dog_tumble', c.x, c.y, 0.8); w.quote('mid', 0.4);
      return;
    }
    // Back up as soon as it can: it hates the floor.
    c.cd = C.rest; c.vx = c.vy = 0; c.set('sit'); c.wait = this.struck ? 0.7 : 0.35;
  }

  // ------------------------------------------------------------ Its map ----
  /** Floor, furniture, and the windows that open on to the balcony ledge. */
  private pass(x: number, y: number): number {
    const H = this.w.house, g = this.w.plan, k = H.cell(x, y), out = (c?: string) => g.floors[c as '.'] === 'terrace';
    if (k === PLAT) return 0.5;
    if (k === FREE || k === LOW) return this.wet(centre(x), centre(y)) ? 0 : out(g.grid[y]?.[x]) ? 0.8 : 1.7;
    return g.grid[y]?.[x] === 'W' && (out(g.grid[y + 1]?.[x]) || out(g.grid[y - 1]?.[x])) ? 1 : 0;
  }
  private clear(a: Pt, b: Pt) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 16);
    for (let i = 1; i < n; i++) { const x = lerp(a.x, b.x, i / n), y = lerp(a.y, b.y, i / n); if (!this.pass(toTile(x), toTile(y))) return false; }
    return true;
  }
  /** The piece nearest to Santa that it can get to. */
  private choose() {
    const w = this.w, H = w.house, c = this.cat, s = w.santa, n = H.w * H.h, cost = new Float32Array(n).fill(1e9), from = new Int32Array(n).fill(-1), done = new Uint8Array(n);
    let sx = toTile(c.x), sy = toTile(c.y);
    if (!this.pass(sx, sy)) [sx, sy] = H.nearestFree(sx, sy);
    const open = [sy * H.w + sx]; cost[open[0]] = 0;
    while (open.length) {
      let b = 0; for (let i = 1; i < open.length; i++) if (cost[open[i]] < cost[open[b]]) b = i;
      const cur = open.splice(b, 1)[0]; if (done[cur]) continue; done[cur] = 1;
      const x = cur % H.w, y = (cur / H.w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const p = this.pass(x + dx, y + dy), i = (y + dy) * H.w + x + dx;
        if (p && cost[cur] + p < cost[i]) { cost[i] = cost[cur] + p; from[i] = cur; open.push(i); }
      }
    }
    let best = -1, bs = 1e9;
    for (let i = 0; i < n; i++) if (done[i]) {
      const x = i % H.w, y = (i / H.w) | 0;
      if (H.cell(x, y) !== PLAT) continue;
      const d = Math.hypot(centre(x) - s.x, centre(y) - s.y) / TILE, v = d + cost[i] * 0.12 + (H.lineOfSight(centre(x), centre(y), s.x, s.y) ? 0 : 3);
      if (v < bs) { bs = v; best = i; }
    }
    const at = H.platAt(c.x, c.y);
    if (best < 0 || (at && at === H.platAt(centre(best % H.w), centre((best / H.w) | 0)))) { if (c.state === 'sit') c.wait = 0.5; return; }
    const path: Pt[] = [];
    for (let i = best; i >= 0 && i !== sy * H.w + sx; i = from[i]) path.unshift({ x: centre(i % H.w), y: centre((i / H.w) | 0) });
    if (c.state !== 'go') c.set('go');
    this.path = path;
  }

  /** Grinch night: the cat is wide awake at once, wherever it was, and has no rest to take first. */
  treeFell() {
    const c = this.cat;
    if (c.state === 'stunned') c.set('sit');
    c.cd = 0; c.wait = 0; this.awayT = C.floors;
    if (c.storey === this.w.storey) this.w.sfx('cat_hiss', c.x, c.y);
    return `The cat is wide awake!\n${this.w.entry.back}`;
  }
  hint() {
    const w = this.w, c = this.here;
    if (c?.state === 'aim') return 'Jump when it leaps!';
    if (w.santa.on && c) return 'The furniture belongs to the cat!';
    if (c && this.near(c.x, c.y, 3)) return 'Keep to the open floor';
    return w.time > 1 && w.time < 6 ? 'The furniture belongs to the cat.\nThe open floor is safe.' : null;
  }
  pill(): Pill | null { const s = this.cat.state; return this.here && s === 'stunned' ? { big: 'Dizzy', small: 'The cat', hot: false, clock: null } : null; }
  snapshot() { const c = this.cat; return { cat: { state: c.state, storey: c.storey, x: Math.round(c.x), y: Math.round(c.y), z: Math.round(c.z), hits: this.hits, dodged: this.dodged, leaps: this.leaps, moves: this.moves, cd: +c.cd.toFixed(1), path: this.path.length } }; }

  drawFloor({ ctx, w }: Brush) { for (const p of this.puddles) if (p.storey === w.storey) { ctx.save(); ctx.translate(p.x, p.y); art.drawTrap(ctx, 'puddle', 0, w.time); ctx.restore(); } }
  drawSprites(b: Brush) {
    const c = this.here;
    if (!c) return;
    const on = this.w.house.platAt(c.x, c.y), s = c.state;
    const k = clamp(c.t / this.time, 0, 1);
    drawBeast(b, c, s === 'pounce' ? c.pose('attack', { away: false }) : s === 'leap' ? c.pose('attack', { away: false, animT: k * 0.6 }) : c.pose(s === 'aim' ? 'alert' : s === 'stunned' ? 'stunned' : c.speed > 16 ? 'walk' : 'idle'), 0, on ? Math.max(c.y, on.full.y1 + 1 + c.y / 1e4) : c.y + (s === 'pounce' || s === 'leap' ? 40 : 0));
  }
  drawNight({ spot }: NightBrush) { const c = this.here; if (c) spot(c.x, c.y - 25, 105, 0.7); }
}
