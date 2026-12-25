// The puppy house: fifteen spotted puppies that love Santa too much. They slow him down,
// and a heap of them trips him up. A thrown cookie, a shut door or the stairs gets rid of them.
import { TILE, type ClothingId } from '../types';
import { SET_PIECES } from '../levels/bonus';
import { art } from '../art';
import { FAR } from './config';
import { Beast, creaturesOf, drawBeast, nearby, spread } from './beasts';
import { centre, type Pt } from './house';
import { Rules, type Arc, type Brush, type NightBrush, type Pill } from './rules';
import { biteSanta } from './santa';
import { rand } from './util';
import type { Pickup, World } from './world';

type S = 'play' | 'chase' | 'heap' | 'bait' | 'zoom' | 'carry';
const P = {
  see: 5.5, near: 1, slow: 0.12, slowMax: 0.55, crowd: 5, crowdTime: 2, down: 1.5, zoom: 4,
  /** A little slower than Santa, who is faster until they are at his feet. */
  run: 200, walk: 90, throw: 3.6, bait: 5, baitSee: 9,
};

class Puppy extends Beast<S> { carry: ClothingId | null = null }

export class Puppies extends Rules {
  readonly list: Puppy[];
  heaps = 0; thrown = 0; private crowdT = 0;
  private bait: { x: number; y: number; x0: number; y0: number; t: number; storey: number; kept: Pickup | null } | null = null;

  constructor(w: World) {
    super(w);
    this.list = creaturesOf(w).map((c, i) => new Puppy('puppy', c.storey, c.spot, 'play', 10, i));
    for (const p of this.list) p.opens = false;
  }
  get here() { return this.list.filter((p) => p.storey === this.w.storey); }
  get close() { const s = this.w.santa; return s.on || this.w.trip ? [] : this.here.filter((p) => p.state !== 'carry' && p.state !== 'bait' && Math.hypot(p.x - s.x, p.y - s.y) < P.near * TILE); }
  get bodies() { return this.here.map((p) => ({ x: p.x, y: p.y, hunting: false })); }
  get threats() { return this.here.some((p) => p.state === 'chase') ? 1 : 0; }
  get drag() { return Math.min(P.slowMax, this.close.length * P.slow); }
  cost(tx: number, ty: number) { return this.here.filter((p) => Math.hypot(p.x - centre(tx), p.y - centre(ty)) < 70).length * 0.8; }

  update(dt: number) {
    const w = this.w;
    if (this.bait) this.fly(dt);
    const f = this.list[0]?.storey ?? 0;
    if (f === w.storey) this.floor(dt); else w.elsewhere(f, () => this.floor(dt));
    if (w.phase !== 'play') return;
    const n = this.close.length;
    this.crowdT = n >= P.crowd && !w.santa.push ? this.crowdT + dt : Math.max(0, this.crowdT - dt);
    if (this.crowdT >= P.crowdTime && w.santa.airT < 0) this.trip();
  }

  private floor(dt: number) {
    const w = this.w, s = w.santa, H = w.house, here = !w.away && w.phase === 'play' && !w.trip;
    this.list.forEach((p, i) => {
      p.tick(dt);
      const dist = here ? Math.hypot(s.x - p.x, s.y - p.y) : 1e9, sees = dist < P.see * TILE && H.lineOfSight(p.x, p.y, s.x, s.y);
      if (sees) { p.lostT = 0; p.last = { x: s.x, y: s.y }; }
      if (p.voice <= 0) { p.voice = rand(3, 9); if (p.state !== 'play') w.sfx('puppy_yip', p.x, p.y, 0.7, 0.5); }
      const b = this.bait;
      if (b && !b.kept && p.state !== 'bait' && p.state !== 'carry' && p.state !== 'heap' && b.storey === p.storey && Math.hypot(b.x - p.x, b.y - p.y) < P.baitSee * TILE && (sees || H.lineOfSight(p.x, p.y, b.x, b.y))) p.set('bait');
      switch (p.state) {
        case 'play':
          if (p.lostT < 0.1 && p.t > 0.3) { p.set('chase'); w.sfx('puppy_yip', p.x, p.y, 0.9, 0.25); break; }
          if (p.goal) { if (p.walk(w, p.goal, P.walk, dt) || p.t > 6) { p.goal = null; p.wait = rand(0.4, 2.5); } break; }
          p.brake(dt);
          if (p.wait <= 0) { p.goal = nearby(w, p.home, 2); p.t = 0.4; p.wait = 1; }
          break;
        case 'chase': {
          if (p.lostT > 3.5) { p.set('play'); break; }
          // All round his feet, each at its own place.
          const a = (i / this.list.length) * 6.28 + p.animT * 0.5, to = sees ? { x: s.x + Math.cos(a) * 36, y: s.y + Math.sin(a) * 28 } : p.last;
          if (Math.hypot(to.x - p.x, to.y - p.y) < 14) { p.brake(dt); p.towards(s); break; }
          if (sees && dist < 80) { const d = Math.hypot(to.x - p.x, to.y - p.y); p.steer(((to.x - p.x) / d) * P.run, ((to.y - p.y) / d) * P.run, dt); p.dir = Math.atan2(p.vy, p.vx); } else p.walk(w, to, P.run, dt);
          break;
        }
        case 'heap': {
          const a = (i / this.list.length) * 6.28, d = Math.hypot(s.x - p.x, s.y - p.y);
          p.brake(dt); if (d > 26) { p.x += ((s.x - p.x) / d) * 120 * dt; p.y += ((s.y - p.y) / d) * 120 * dt; }
          p.z = Math.abs(Math.sin(p.t * 9 + a)) * 14; p.towards(s);
          if (p.t > P.down) { p.z = 0; p.set(p.carry ? 'carry' : 'zoom'); }
          break;
        }
        case 'bait': {
          if (!b || b.kept) { p.set('zoom'); p.t = P.zoom - 0.8; break; }
          const a = (i / this.list.length) * 6.28, to = { x: b.x + Math.cos(a) * 26, y: b.y + Math.sin(a) * 18 };
          if (Math.hypot(to.x - p.x, to.y - p.y) < 40) { p.brake(dt); p.towards(b); p.z = Math.abs(Math.sin(p.t * 8 + a)) * 9; } else { p.z = 0; p.walk(w, b, P.run * 1.25, dt); }
          break;
        }
        case 'zoom':
          p.z = 0;
          if (p.t > P.zoom) { p.set('play'); break; }
          if (!p.goal || p.walk(w, p.goal, P.run * 1.1, dt)) p.goal = nearby(w, p, 6);
          break;
        case 'carry': {
          const q = SET_PIECES.puppies.basket, to = { x: centre(q.tx), y: centre(q.ty) };
          if (p.walk(w, to, P.run, dt) || p.t > 25) {
            // A shut door on the way: it lies where the puppy is.
            w.pickups.push({ kind: p.carry!, x: p.x, y: p.y, taken: false }); p.carry = null; p.set('play');
          }
          break;
        }
      }
      H.collide(p, p.r);
      p.turn();
    });
    spread(this.list.filter((p) => p.state !== 'heap'), 22);
  }

  /** Too many spots: down he goes, and one of them has something. */
  private trip() {
    const w = this.w, s = w.santa, heap = this.close;
    this.crowdT = 0; this.heaps++;
    s.push = { vx: 0, vy: 0, t: P.down, slide: true, done: () => { s.inv = Math.max(s.inv, 1); } };
    for (const p of heap) p.set('heap');
    w.sfx('puppy_pile', s.x, s.y); w.quote('mid', 0.9);
    const had = { ...s.wearing }, id = biteSanta(w, null, undefined, true);
    if (id && had[id] && !s.wearing[id] && heap.length) {
      const q = SET_PIECES.puppies.basket, thief = heap.reduce((a, b) => (Math.hypot(a.x - centre(q.tx), a.y - centre(q.ty)) < Math.hypot(b.x - centre(q.tx), b.y - centre(q.ty)) ? a : b));
      thief.carry = id;
      w.later(1.7, () => w.say('It went to their basket.\nYou can fetch it back!'));
    }
    this.wake(1);
  }
  /** That noise is heard upstairs. */
  private wake(aware: number) {
    const w = this.w;
    w.floors.forEach((f) => { for (const d of f.dogs) if (d.state === 'sleep') { d.set('idle'); d.roused = FAR.roused * aware; d.wait = 1; w.sfx('whine', w.santa.x, w.santa.y, 0.3, 1); } });
  }

  /** Grinch night: every puppy on the tree's storey comes running to see. */
  treeFell(at: Pt, storey: number) {
    // On the tree's storey they run to the noise; on the others to the foot of the stairs that lead to it, and wait for him there.
    for (const p of this.list) {
      if (p.state === 'carry' || p.state === 'heap') continue;
      const i = p.storey, l = i === storey ? null : this.w.level.links.find((k) => (k.a.storey === i) !== (k.b.storey === i) && [k.a.storey, k.b.storey].some((q) => Math.abs(q - storey) < Math.abs(i - storey)));
      if (i !== storey && !l) continue;
      const f = l ? (l.a.storey === i ? l.a : l.b) : null;
      p.set('chase'); p.lostT = 0; p.last = f ? { x: centre(f.tx), y: centre(f.ty) } : { x: at.x, y: at.y };
    }
    this.w.sfx('puppy_yip', at.x, at.y);
    return null;
  }
  /** The cookie flies where he looks; no speed for him here. */
  cookie(p: Pickup) {
    const w = this.w, s = w.santa, H = w.house;
    if (this.bait || s.push) return true;
    const a = Math.atan2(s.ly, s.lx), d = Math.max(20, Math.min(P.throw * TILE, H.raycast(s.x, s.y, a, P.throw * TILE + 30) - 30)), at = { x: s.x + Math.cos(a) * d, y: s.y + Math.sin(a) * d };
    const to = H.circleFree(at.x, at.y, 12) ? at : H.freeSpot(at.x, at.y, 14) ?? at;
    p.taken = true; this.thrown++;
    // Nobody to throw it to: it just lies there.
    this.bait = { ...to, x0: s.x, y0: s.y - 40, t: 0, storey: w.storey, kept: this.here.length ? null : p };
    w.sfx('whoosh', s.x, s.y, 0.8); w.fx.word('Fetch!', s.x, s.y - 110, '#ffe082', 28);
    return true;
  }
  private fly(dt: number) {
    const b = this.bait!, was = b.t, w = this.w;
    b.t += dt;
    if (was < 0.45 && b.t >= 0.45 && b.storey === w.storey) {
      w.sfx('gift_place', b.x, b.y, 0.4);
      if (b.kept) { Object.assign(b.kept, { x: b.x, y: b.y, taken: false }); this.bait = null; return; }
      w.sfx('puppy_yip', b.x, b.y); this.wake(0.6);
    }
    if (b.t > P.bait) this.bait = null;
  }

  hint() {
    const w = this.w, n = this.close.length;
    if (w.santa.push?.slide) return null;
    if (n >= P.crowd) return 'Too many! Hop on to something,\nor get through a door!';
    if (n >= 3) return 'Puppies slow you down';
    if (this.here.length && w.pickups.some((p) => p.kind === 'cookie' && !p.taken && this.near(p.x, p.y, 3))) return 'Run over a cookie to throw it.\nThey will all go after it!';
    return w.time > 1 && w.time < 6 ? 'They only want to play.\nThey cannot climb the stairs.' : null;
  }
  pill(): Pill | null { const n = this.close.length; return this.here.length ? { big: `${n} / ${P.crowd}`, small: 'At your feet', hot: n >= P.crowd, clock: null } : null; }
  snapshot() { return { puppies: { close: this.close.length, drag: +this.drag.toFixed(2), crowdT: +this.crowdT.toFixed(2), heaps: this.heaps, thrown: this.thrown, bait: this.bait && +this.bait.t.toFixed(1), list: this.list.map((p) => ({ state: p.state, x: Math.round(p.x), y: Math.round(p.y), carry: p.carry })) } }; }

  drawSprites(b: Brush) {
    const { ctx, add, w } = b;
    for (const p of this.here) {
      drawBeast(b, p, p.pose(p.state === 'heap' || (p.state === 'bait' && p.speed < 20) ? 'special' : p.state === 'chase' && p.speed < 20 && p.look % 3 === 0 ? 'alert' : p.gait(100)), 12);
      if (p.carry) { const id = p.carry; add(p.y + 1, () => { ctx.save(); ctx.translate(p.x + p.facing * 17, p.y - 14); ctx.scale(0.75, 0.75); art.drawClothing(ctx, id, 0.3 * Math.sin(w.time * 9)); ctx.restore(); }); }
    }
    const k = this.bait;
    if (k && k.storey === w.storey) {
      const q = Math.min(1, k.t / 0.45), x = k.x0 + (k.x - k.x0) * q, y = k.y0 + (k.y - k.y0) * q - Math.sin(q * Math.PI) * 60;
      add(k.y + (q < 1 ? 200 : -4), () => { ctx.save(); ctx.translate(x, y); ctx.rotate(q < 1 ? k.t * 14 : 0); art.drawPickup(ctx, 'cookie', 0); ctx.restore(); });
    }
  }
  drawNight({ spot }: NightBrush) { for (const p of this.here) spot(p.x, p.y - 8, 60, 0.4); }
  drawMeters(_c: CanvasRenderingContext2D, arc: Arc) { const s = this.w.santa; if (this.crowdT > 0.15 && !s.push) arc(s.x, s.y - 126, 15, Math.min(1, this.crowdT / P.crowdTime), '#ff7a5c'); }
}
