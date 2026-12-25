// The herders of Korvatunturi: three people up all night to catch the real Santa.
// They look with lanterns, open doors, and take the stairs. Furniture is not for them.
import { TILE, type HerderPose, type StoreyPos } from '../types';
import { art } from '../art';
import { HERDER, SANTA, TRAVEL } from './config';
import { NO_STAIRS, centre, type Pt } from './house';
import { beside } from './mom';
import { findPath } from './pathfinding';
import { Rules, type Arc, type Brush, type NightBrush } from './rules';
import { biteSanta } from './santa';
import { angDiff, clamp, pick, rand, turnTo } from './util';
import { Walker } from './walker';
import type { World } from './world';

type HerderState = 'idle' | 'spot' | 'chase' | 'fetch' | 'grab' | 'proud' | 'stunned' | 'search' | 'return';
interface Place extends Pt { storey: number }

export class Herder extends Walker {
  state: HerderState = 'idle'; t = 0; animT = rand(0, 3); facing: -1 | 1 = 1;
  aware = 0; sees = false; hears = false; lostT = 9; calm = 0; wait = rand(0.5, 1.5); look = rand(0, 6.28); goal: Pt | null = null;
  last: Place; readonly home: Place;
  /** Searching: has he reached the place, and how long has he looked about there. */
  there = false; looked = 0;
  /** On the stairs: out of sight until he comes out at the other end. */
  climb: { to: StoreyPos; t: number } | null = null;
  constructor(public storey: number, x: number, y: number, readonly who: number) { super(HERDER.r); this.x = x; this.y = y; this.home = { storey, x, y }; this.last = { ...this.home }; }
  set(s: HerderState) { if (this.state !== s) { this.state = s; this.t = 0; this.path = []; this.there = false; if (s !== 'chase') this.goal = null; } }
  get hunting() { return this.state === 'spot' || this.state === 'chase' || this.state === 'grab'; }
  get run() { return HERDER.run[this.who % 3]; }

  pose(): HerderPose {
    const s = this.state, moving = this.speed > 14;
    return {
      anim: s === 'stunned' || s === 'grab' || s === 'spot' ? s : moving ? (this.speed > 115 ? 'run' : 'walk') : 'idle',
      animT: s === 'spot' || s === 'grab' || s === 'stunned' ? this.t : this.animT, facing: this.facing, away: moving && Math.sin(this.dir) < -0.75, speed: clamp(this.speed / this.run, 0, 1), who: this.who, lantern: true,
    };
  }
}

export class Herders extends Rules {
  readonly list: Herder[];
  catches = 0; stuns = 0; stairs = 0;
  constructor(w: World) { super(w); this.list = (w.level.herders ?? []).map((p, i) => new Herder(p.storey, centre(p.tx), centre(p.ty), i)); }
  get here() { return this.list.filter((h) => h.storey === this.w.storey && !h.climb); }
  get bodies() { return this.here; }
  get held() { return !!this.holder; }
  get grip() { const h = this.holder; return h && { left: 1 - h.t / HERDER.hold, y: 134 }; }
  get holder() { return this.list.find((h) => h.state === 'grab') ?? null; }

  update(dt: number) {
    const w = this.w;
    for (const h of this.list) if (h.storey === w.storey) this.tick(h, dt); else w.elsewhere(h.storey, () => this.tick(h, dt));
    const L = this.here;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, o = 34 - d;
      if (o > 0) { a.x -= (dx / d) * o * 0.5; a.y -= (dy / d) * o * 0.5; b.x += (dx / d) * o * 0.5; b.y += (dy / d) * o * 0.5; }
    }
  }

  /** Santa went into the stairs or came out of them: whoever was after him knows where. */
  arrives(to: StoreyPos) { this.leaves(to); }
  leaves(to: StoreyPos) {
    const [ex, ey] = this.w.floors[to.storey].house.exitDir(to.tx, to.ty);
    for (const h of this.list) if ((h.state === 'chase' || h.state === 'spot') && h.lostT < HERDER.follow) { h.last = { storey: to.storey, x: centre(to.tx) + ex * TILE * 1.5, y: centre(to.ty) + ey * TILE * 1.5 }; h.lostT = 0; }
  }

  private tick(h: Herder, dt: number) {
    const w = this.w, s = w.santa;
    h.t += dt; h.animT += dt; h.calm -= dt; h.lostT += dt;
    if (h.climb) { this.onStairs(h, dt); return; }
    const near = !w.away && w.phase === 'play' && !w.hidden && w.time > 1.2, dx = s.x - h.x, dy = s.y - h.y, dist = near ? Math.hypot(dx, dy) : 1e9;
    const los = dist < 9 * TILE && w.house.lineOfSight(h.x, h.y, s.x, s.y), hot = h.state === 'chase' || h.state === 'search';
    const lamp = los && dist < HERDER.see * TILE && Math.abs(angDiff(Math.atan2(dy, dx), h.dir)) < (HERDER.fov * Math.PI) / 360;
    h.sees = lamp || (los && dist < (hot ? 5 : HERDER.dim) * TILE);
    h.hears = dist < HERDER.hear * TILE * w.noise && w.noise > 0.5 && w.house.connected(h.x, h.y, s.x, s.y);
    if (h.sees || h.hears) { h.lostT = 0; h.last = { storey: w.storey, x: s.x, y: s.y }; }

    switch (h.state) {
      case 'idle': case 'return':
        this.patrol(h, dt);
        if (h.calm > 0) { h.aware = 0; break; }
        // Bright in the lantern, a shape in the dark outside it.
        h.aware = clamp(h.aware + (lamp ? 1.6 + 3 * (1 - dist / (HERDER.see * TILE)) : h.sees ? 0.7 : h.hears ? 0.9 : -0.35) * dt, 0, 1);
        if (h.sees || h.hears) h.dir = turnTo(h.dir, Math.atan2(dy, dx), 3 * dt);
        if (h.aware >= 1) this.spot(h);
        break;
      case 'spot':
        h.brake(dt); h.dir = turnTo(h.dir, Math.atan2(h.last.y - h.y, h.last.x - h.x), 10 * dt);
        if (h.t > HERDER.spot) h.set(h.who % 3 === 2 ? 'fetch' : 'chase');
        break;
      case 'chase': this.chase(h, dist, los, dt); break;
      case 'fetch': this.fetch(h, dt); break;
      case 'grab': this.hold(h); break;
      case 'proud': h.brake(dt); if (h.t > 1.8) h.set('return'); break;
      case 'stunned': h.brake(dt); if (h.t > HERDER.stun) { h.aware = 0; h.set(h.lostT < 4 ? 'chase' : 'search'); } break;
      case 'search':
        if (h.t < 9 && !h.there && !(h.there = this.go(h, h.last, HERDER.walk * 1.7, dt))) h.looked = 0; else { h.brake(dt); h.looked += dt; h.dir += Math.sin(h.t * 2.2) * 2 * dt; }
        if (h.sees || h.hears) h.set('chase');
        else if (h.looked > 2.5) { if (!w.away) w.sfx('herder_lost', h.x, h.y); h.aware = 0; h.set('return'); }
        break;
    }
    if (h.climb) return;
    w.house.collide(h, h.r, NO_STAIRS);
    if (Math.abs(Math.cos(h.dir)) > 0.2) h.facing = Math.cos(h.dir) > 0 ? 1 : -1;
  }

  private spot(h: Herder) {
    const w = this.w;
    h.aware = 1; h.lostT = 0; h.set('spot');
    // The shout brings the others, also down the stairs.
    for (const o of this.list) if (o !== h && !o.climb && (o.state === 'idle' || o.state === 'return') && o.calm <= 0) { const to = { ...h.last }; w.later(o.storey === h.storey ? 0.6 : 1.2, () => { if (o.state === 'idle' || o.state === 'return') { o.last = to; o.set('search'); } }); }
    if (w.away) return;
    w.fx.ring(h.x, h.y, 60, '#ffd27a');
    w.sfx('herder_spot', h.x, h.y, 1, 0.5, h.who % 3 === 2 ? 'boy' : undefined); w.quote('mid', 1);
  }

  /** From room to room, stopping to shine the lantern about. */
  private patrol(h: Herder, dt: number) {
    const w = this.w;
    if (h.goal || h.storey !== h.home.storey) {
      if (this.go(h, h.goal ? { storey: h.home.storey, ...h.goal } : h.home, HERDER.walk, dt)) { h.goal = null; h.wait = rand(1.4, 2.8); h.look = h.dir; }
      return;
    }
    h.brake(dt);
    h.wait -= dt;
    h.dir = turnTo(h.dir, h.look + Math.sin(h.animT * 1.1) * 0.9, 1.8 * dt);
    if (h.wait > 0) return;
    const H = w.house, room = H.roomAt(h.x, h.y), spots = H.reachable.filter(([x, y]) => H.isFree(x, y) && Math.hypot(centre(x) - h.home.x, centre(y) - h.home.y) < HERDER.beat * TILE);
    // Mostly on to another room, so every room is empty now and then.
    const other = spots.filter(([x, y]) => H.room[y * H.w + x] !== room), list = other.length && Math.random() < 0.75 ? other : spots;
    if (list.length) { const [x, y] = pick(list); h.goal = { x: centre(x), y: centre(y) }; } else h.wait = 1;
  }

  /** Walks to a place on any storey. True on arrival. */
  private go(h: Herder, to: Place, v: number, dt: number): boolean {
    if (to.storey === h.storey) return h.walk(this.w, to, v, dt);
    const l = this.w.level.links.find((k) => (k.a.storey === h.storey && k.b.storey === to.storey) || (k.b.storey === h.storey && k.a.storey === to.storey));
    if (!l) { h.brake(dt); return true; }
    const [from, up] = l.a.storey === h.storey ? [l.a, l.b] : [l.b, l.a], x = centre(from.tx), y = centre(from.ty);
    if (Math.hypot(x - h.x, y - h.y) < 54) { h.climb = { to: up, t: 0 }; h.vx = h.vy = 0; this.stairs++; this.w.sfx('stairs_steps', x, y, 0.8); return false; }
    h.walk(this.w, { x, y }, v, dt);
    return false;
  }
  private onStairs(h: Herder, dt: number) {
    const w = this.w, c = h.climb!;
    c.t += dt;
    if (c.t < TRAVEL.stairs + 0.55) return;
    const [ex, ey] = w.floors[c.to.storey].house.exitDir(c.to.tx, c.to.ty);
    h.storey = c.to.storey; h.x = centre(c.to.tx) + ex * TILE * 0.85; h.y = centre(c.to.ty) + ey * TILE * 0.85; h.dir = Math.atan2(ey, ex); h.path = []; h.climb = null;
  }

  private chase(h: Herder, dist: number, los: boolean, dt: number) {
    const w = this.w, s = w.santa;
    if (h.who % 3 === 2) { h.set('fetch'); return; }
    if (h.lostT > HERDER.lose) { h.set('search'); return; }
    if (los && !s.on && s.z < SANTA.dodgeZ && s.inv <= 0 && dist < HERDER.reach && !w.trip && !this.holder) {
      h.set('grab'); h.vx = h.vy = 0; s.push = null; s.vx = s.vy = 0; w.grabs++; this.catches++;
      w.fx.shake = Math.max(w.fx.shake, 0.5); w.sfx('herder_grab', s.x, s.y); w.sfx('santa_yelp', s.x, s.y, 0.7);
      return;
    }
    if (s.on && los) { if (h.walk(w, beside(w, h), h.run, dt)) h.dir = turnTo(h.dir, Math.atan2(s.y - h.y, s.x - h.x), 12 * dt); return; }
    if (this.go(h, h.last, h.run, dt) && h.lostT > 0) h.dir += Math.sin(h.t * 3) * 2 * dt;
  }

  /** The boy does not dare: he runs for the nearest grown-up who has not noticed yet. */
  private fetch(h: Herder, dt: number) {
    const w = this.w, o = this.list.filter((k) => k !== h && !k.climb && !k.hunting && k.state !== 'stunned')
      .sort((a, b) => this.far(h, a) - this.far(h, b))[0];
    if (!o || h.t > 14) { h.calm = 5; h.aware = 0; h.set('return'); return; }
    if (h.storey === o.storey && Math.hypot(h.x - o.x, h.y - o.y) < 1.8 * TILE && w.house.lineOfSight(h.x, h.y, o.x, o.y)) {
      o.last = { ...h.last }; o.lostT = 0; o.calm = 0; this.spot(o);
      if (!w.away) w.fx.word('He is here!', h.x, h.y - 90, '#ffe3b0', 24);
      h.calm = 5; h.aware = 0; h.set('return');
      return;
    }
    this.go(h, { storey: o.storey, x: o.x, y: o.y }, h.run, dt);
  }
  private far(a: Herder, b: Herder) {
    if (a.storey !== b.storey) return 1000;
    const p = findPath(this.w.floors[a.storey].house, a.x, a.y, b.x, b.y, { door: 1 });
    return p ? p.length : 1e4;
  }

  private hold(h: Herder) {
    const w = this.w, s = w.santa;
    h.lostT = 0; h.dir = Math.atan2(s.y - h.y, s.x - h.x); h.vx = h.vy = 0;
    if (w.phase !== 'play') { h.set('proud'); return; }
    if (h.t < HERDER.hold) return;
    // One piece as proof, and out of the way with him.
    h.set('proud'); h.calm = HERDER.calm; h.aware = 0;
    biteSanta(w, null);
    if (w.phase !== 'play') return;
    s.inv = HERDER.safe;
    const d = Math.hypot(s.x - h.x, s.y - h.y) || 1;
    s.push = { vx: ((s.x - h.x) / d) * 240, vy: ((s.y - h.y) / d) * 240, t: 0.22, slide: false };
  }
  /** A jump in his grip: he loses it and sits down for a while. */
  breakFree() {
    const w = this.w, h = this.holder;
    if (!h) return;
    h.set('stunned'); this.stuns++; w.shakes++;
    w.santa.inv = Math.max(w.santa.inv, 0.5);
    w.fx.stars(h.x, h.y, 80, 8); w.fx.shake = Math.max(w.fx.shake, 0.4); w.sfx('herder_lost', h.x, h.y, 0.8); w.sfx('dog_tumble', h.x, h.y, 0.7);
  }
  lost() { for (const h of this.list) if (h.state === 'grab') h.set('proud'); }
  /** Grinch night: all three come to see what fell, from every storey. */
  treeFell(at: Pt, storey: number) {
    for (const h of this.list) {
      if (h.climb || h.state === 'grab' || h.state === 'stunned' || h.hunting) continue;
      h.last = { storey, x: at.x, y: at.y }; h.lostT = 0; h.calm = 0; h.aware = 0; h.set('search'); h.t = 0; h.there = false;
    }
    return null;
  }

  hint() { return this.w.time > 2 && this.w.time < 6 ? 'They are up and waiting for you.\nStay out of the light!' : null; }
  snapshot() {
    return { herders: { catches: this.catches, stuns: this.stuns, stairs: this.stairs, list: this.list.map((h) => ({ who: h.who, state: h.state, storey: h.storey, x: Math.round(h.x), y: Math.round(h.y), aware: +h.aware.toFixed(2), climbing: !!h.climb })) } };
  }

  drawFloor({ cone }: Brush) { for (const h of this.here) if (h.state !== 'grab' && h.state !== 'stunned') cone(h, HERDER.fov, HERDER.see, '255,224,140'); }
  drawSprites({ ctx, seen, add, shadow }: Brush) {
    for (const h of this.here) if (seen(h)) add(h.y, () => { ctx.save(); ctx.translate(h.x, h.y); shadow(h.x, h.y, 21, 0); art.drawHerder(ctx, h.pose()); ctx.restore(); });
  }
  drawNight({ spot, beam }: NightBrush) { for (const h of this.here) if (h.state !== 'stunned') { beam(h, HERDER.fov, HERDER.see); spot(h.x, h.y - 35, 130, 0.8); } }
  drawMeters(_ctx: CanvasRenderingContext2D, arc: Arc) {
    for (const h of this.here) if ((h.state === 'idle' || h.state === 'return') && h.aware > 0.08) arc(h.x + 26, h.y - 100, 8, h.aware, '#ffb347', 4);
  }
}
