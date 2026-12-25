// The ghost house: dogs that go through walls. A shut door stops them for a while, a lit
// room for as long as the lamp burns. They do not bite, they chill.
import { TILE, type StoreyPos } from '../types';
import { Beast, creaturesOf, drawBeast } from './beasts';
import { DOOR, centre, toTile, type Door, type House, type Pt } from './house';
import type { Lights } from './lights';
import { Rules, type Brush, type NightBrush, type Pill } from './rules';
import { biteSanta } from './santa';
import { clamp, damp, pick, rand } from './util';
import type { World } from './world';

type S = 'drift' | 'chase' | 'held' | 'away' | 'flee';
const G = {
  drift: 60, run: 142, see: 4.8, /** Through a wall. */ sense: 2.4, lose: 1.6, reach: 36, freeze: 1.2, slow: 5, drag: 0.34, again: 10, away: 4.5,
  /** A shut door between them holds one this long, then it goes through the wall. */ ward: 5, follow: 3.5, flee: 230,
};

class Ghost extends Beast<S> { ward = 0; free = 0; fade = 0.3; mum = 0 }

/** The rooms on both sides of a door. */
const sides = (H: House, d: Door): [number, number] => (d.axis === 'h' ? [H.roomAt(centre(d.tx), centre(d.ty - 1)), H.roomAt(centre(d.tx), centre(d.ty + 1))] : [H.roomAt(centre(d.tx - 1), centre(d.ty)), H.roomAt(centre(d.tx + 1), centre(d.ty))]);

export class Ghosts extends Rules {
  readonly list: Ghost[]; private lights: Lights;
  chills = 0; warded = 0; kept = 0; private slowT = 0; private lastChill = -99;
  constructor(w: World) { super(w); this.lights = w.lights!; this.list = creaturesOf(w).map((c, i) => new Ghost('ghostdog', c.storey, c.spot, 'drift', 14, i)); }
  get here() { return this.list.filter((g) => g.storey === this.w.storey); }
  get bodies() { return this.here.filter((g) => g.state === 'chase' || g.state === 'held').map((g) => ({ x: g.x, y: g.y, hunting: true })); }
  get drag() { return this.slowT > 0 ? G.drag : 0; }
  cost(tx: number, ty: number) { return this.here.some((g) => g.state !== 'away' && Math.hypot(g.x - centre(tx), g.y - centre(ty)) < 1.6 * TILE) ? 7 : 0; }

  update(dt: number) {
    const w = this.w;
    this.slowT -= dt;
    for (const g of this.list) if (g.storey === w.storey) this.one(g, dt); else w.elsewhere(g.storey, () => this.one(g, dt));
  }

  private one(g: Ghost, dt: number) {
    const w = this.w, s = w.santa, H = w.house, here = !w.away && w.phase === 'play' && !w.trip && w.time > 1.5, dist = here ? Math.hypot(s.x - g.x, s.y - g.y) : 1e9;
    g.tick(dt); g.free -= dt;
    const lit = this.lights.lit(g.storey, g.x, g.y), hid = here && this.lights.lit(w.storey, s.x, s.y);
    if (dist < G.sense * TILE || (dist < G.see * TILE && H.lineOfSight(g.x, g.y, s.x, s.y))) { g.lostT = 0; g.last = { x: s.x, y: s.y }; }
    if (lit && g.state !== 'flee') { g.set('flee'); g.goal = this.dark(g); w.sfx('ghost_pass', g.x, g.y, 0.7, 0.5); }
    if (g.voice <= 0) { g.voice = rand(4, 10); w.sfx('ghost_woo', g.x, g.y, g.state === 'chase' ? 0.9 : 0.5, 1.5); }
    switch (g.state) {
      case 'drift':
        if (g.lostT < 0.1 && g.cd <= 0 && !hid) { g.set('chase'); w.sfx('ghost_woo', g.x, g.y, 1, 0.8); break; }
        if (!g.goal || this.move(g, g.goal, G.drift, dt) || g.t > 9) { const [x, y] = pick(H.reachable); g.goal = { x: centre(x), y: centre(y) }; g.t = 0; }
        break;
      case 'chase': {
        if (g.lostT > G.lose || !here) { g.set('drift'); break; }
        if (dist < G.reach && s.inv <= 0 && !s.push) { this.chill(g); break; }
        const a = H.roomAt(g.x, g.y), b = H.roomAt(s.x, s.y);
        let to: Pt = s;
        if (a >= 0 && b >= 0 && a !== b && g.free <= 0) {
          const doors = H.doors.filter((d) => { const [p, q] = sides(H, d); return (p === a && q === b) || (p === b && q === a); });
          const way = doors.find((d) => d.open >= 0.5), shut = doors[0];
          if (way) to = { x: centre(way.tx), y: centre(way.ty) };
          else if (shut) { g.set('held'); g.goal = this.before(g, shut); break; }
        }
        this.move(g, to, G.run, dt);
        break;
      }
      case 'held': {
        // The door is warded. It sniffs at it, then thinks of the wall.
        const a = H.roomAt(g.x, g.y);
        if (g.goal && Math.hypot(g.goal.x - g.x, g.goal.y - g.y) > 12 && g.t < 3) this.move(g, g.goal, G.run, dt);
        else {
          if (g.ward === 0) { this.warded++; w.sfx('ghost_pass', g.x, g.y, 0.5); w.fx.sparkle(g.x, g.y, 20, 6); }
          g.brake(dt); g.ward += dt;
        }
        if (g.ward > G.ward) { g.ward = 0; g.free = 4; g.lostT = 0; g.set('chase'); break; }
        if (!here || Math.hypot(s.x - g.x, s.y - g.y) > 6 * TILE) { g.ward = 0; g.set('drift'); break; }
        if (a >= 0 && a === H.roomAt(s.x, s.y)) { g.ward = 0; g.set('chase'); }
        else if (H.doors.some((d) => d.open >= 0.5 && sides(H, d).includes(a) && sides(H, d).includes(H.roomAt(s.x, s.y)))) { g.ward = 0; g.set('chase'); }
        break;
      }
      case 'away': if (!g.goal || this.move(g, g.goal, G.run, dt) || g.t > G.away) { g.set('drift'); g.lostT = 9; g.cd = 3; } break;
      case 'flee': if (!lit) { g.set('drift'); break; } if (!g.goal || this.move(g, g.goal, G.flee, dt, true)) g.goal = this.dark(g); break;
    }
    const wall = !H.isFree(toTile(g.x), toTile(g.y));
    g.fade += ((g.state === 'chase' ? 0 : g.state === 'held' ? 0.15 : g.state === 'drift' ? 0.38 + 0.15 * Math.sin(g.animT) : 0.7) + (wall ? 0.4 : 0) - g.fade) * damp(6, dt);
    g.turn();
  }

  private before(g: Pt, d: Door): Pt {
    const x = centre(d.tx), y = centre(d.ty);
    return d.axis === 'h' ? { x, y: y + (g.y < y ? -TILE * 0.95 : TILE * 0.95) } : { x: x + (g.x < x ? -TILE * 0.95 : TILE * 0.95), y };
  }
  /** Floats there, round shut doors and never into the light. True on arrival. */
  private move(g: Ghost, to: Pt, v: number, dt: number, any = false): boolean {
    const w = this.w, H = w.house, dx = to.x - g.x, dy = to.y - g.y, d = Math.hypot(dx, dy);
    if (d < 14) { g.brake(dt); return true; }
    const a = Math.atan2(dy, dx), ahead = 26;
    for (const o of [0, 0.7, -0.7, 1.3, -1.3, 1.9, -1.9]) {
      const x = g.x + Math.cos(a + o) * ahead, y = g.y + Math.sin(a + o) * ahead;
      if (x < 20 || y < 20 || x > H.w * TILE - 20 || y > H.h * TILE - 20) continue;
      if (H.cell(toTile(x), toTile(y)) === DOOR && H.cell(toTile(g.x), toTile(g.y)) !== DOOR) continue;
      if (!any && this.lights.lit(g.storey, x, y)) { if (g.state === 'chase' && o === 0) { this.kept += dt; g.brake(dt); g.towards(to); return false; } continue; }
      g.steer(Math.cos(a + o) * v, Math.sin(a + o) * v, dt); g.dir = Math.atan2(g.vy, g.vx);
      return false;
    }
    g.brake(dt);
    return true;
  }
  private dark(g: Ghost): Pt | null {
    const H = this.w.house;
    let best: Pt | null = null, bd = 1e9;
    for (const [x, y] of H.reachable) { const px = centre(x), py = centre(y), d = Math.hypot(px - g.x, py - g.y); if (d < bd && !this.lights.lit(g.storey, px, py)) { bd = d; best = { x: px, y: py }; } }
    return best;
  }

  /** Brrr. The second one within ten seconds costs him something. */
  private chill(g: Ghost) {
    const w = this.w, s = w.santa, twice = w.time - this.lastChill < G.again;
    this.chills++; this.lastChill = w.time; this.slowT = G.freeze + G.slow;
    g.set('away'); const a = Math.atan2(g.y - s.y, g.x - s.x) + rand(-0.6, 0.6);
    g.goal = { x: clamp(s.x + Math.cos(a) * 5 * TILE, 80, w.house.w * TILE - 80), y: clamp(s.y + Math.sin(a) * 5 * TILE, 80, w.house.h * TILE - 80) };
    w.sfx('ghost_pass', s.x, s.y); w.fx.ring(s.x, s.y, 70, '#bfe6ff'); w.fx.word('Brrr!', s.x, s.y - 110, '#cfeaff', 32); w.fx.shake = Math.max(w.fx.shake, 0.3);
    s.vx = s.vy = 0; s.push = { vx: 0, vy: 0, t: G.freeze, slide: false };
    if (twice) biteSanta(w, null);
    s.inv = G.freeze + 2;
    w.quote('mid', 0.5);
  }
  /** Grinch night: the lamps go out with the tree, and all four on its storey come through the walls. */
  treeFell(at: Pt, storey: number) {
    this.lights.blow();
    for (const g of this.list) if (g.storey === storey && g.state !== 'away') { g.set('chase'); g.ward = 0; g.cd = 0; g.free = 4; g.lostT = -4; g.last = { x: at.x, y: at.y }; }
    return 'The lamps went out!\nThe ghosts are coming!';
  }
  /** They come floating up the stairs after him. */
  leaves(to: StoreyPos) {
    const w = this.w, s = w.santa;
    for (const g of this.here) if (g.state === 'chase' && Math.hypot(g.x - s.x, g.y - s.y) < G.follow * TILE) w.later(2, () => {
      if (g.state === 'away' || w.realStorey !== to.storey) return;
      g.storey = to.storey; g.x = centre(to.tx); g.y = centre(to.ty); g.set('chase'); g.lostT = 0; g.last = { x: w.santa.x, y: w.santa.y };
    });
  }

  hint(key: string) {
    const w = this.w, u = w.usable, after = this.here.some((g) => g.state === 'chase');
    if (w.santa.push) return null;
    if (this.here.some((g) => g.state === 'held')) return 'The shut door holds it,\nbut not for long!';
    if (after && u?.kind === 'door' && u.door.want) return `${key} to shut the door behind you`;
    if (after) return 'Light a lamp or shut a door!\nJumping does not help.';
    return w.time > 1 && w.time < 6 ? 'They walk through walls, but not\nthrough shut doors or into light' : null;
  }
  pill(): Pill | null { return this.slowT > 0 ? { big: `${Math.ceil(this.slowT)} s`, small: 'Chilled', hot: this.w.time - this.lastChill < G.again, clock: null } : null; }
  snapshot() { return { ghosts: { chills: this.chills, warded: this.warded, kept: +this.kept.toFixed(2), slowT: +Math.max(0, this.slowT).toFixed(1), list: this.list.map((g) => ({ state: g.state, storey: g.storey, x: Math.round(g.x), y: Math.round(g.y) })) } }; }

  drawSprites(b: Brush) { for (const g of this.here) drawBeast(b, g, g.pose(g.state === 'chase' && this.near(g.x, g.y, 1.4) ? 'attack' : g.gait(90), { phase: clamp(g.fade, 0, 1), z: 6 + Math.sin(g.animT * 2) * 4, animT: g.animT }), 0, g.y + (this.w.house.isFree(toTile(g.x), toTile(g.y)) ? 0 : 60)); }
  drawOnSanta({ ctx, w }: Brush) {
    const s = w.santa, k = clamp(this.slowT / 1.5, 0, 1), ice = !!s.push && this.slowT > G.slow;
    if (k <= 0) return;
    ctx.save(); ctx.translate(s.x, s.y - s.z); ctx.globalAlpha = k * (ice ? 0.5 : 0.2);
    ctx.fillStyle = '#a9defa'; ctx.strokeStyle = '#eaf8ff'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-26, 3); ctx.lineTo(-31, -50); ctx.lineTo(-17, -98); ctx.lineTo(6, -108); ctx.lineTo(26, -86); ctx.lineTo(31, -34); ctx.lineTo(24, 4); ctx.closePath(); ctx.fill(); if (ice) ctx.stroke();
    ctx.restore();
  }
  drawNight({ spot }: NightBrush) { for (const g of this.here) spot(g.x, g.y - 20, 105, 0.6 * (1 - 0.7 * clamp(g.fade, 0, 1))); }
}
