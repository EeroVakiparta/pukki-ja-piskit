// What the creatures of the film houses share: a body that walks, a state, and a picture.
import { TILE, type CreatureKind, type CreaturePose } from '../types';
import { art } from '../art';
import { centre, type Pt } from './house';
import type { Lights } from './lights';
import { findPath } from './pathfinding';
import type { Brush } from './rules';
import { clamp, pick, rand } from './util';
import { Walker } from './walker';
import type { World } from './world';

export class Beast<S extends string> extends Walker {
  t = 0; animT = rand(0, 3); facing: -1 | 1 = Math.random() < 0.5 ? -1 : 1; z = 0; vz = 0;
  /** Seconds until it may make its noise again, act again, and since it last noticed Santa. */
  voice = rand(1, 5); cd = 0; lostT = 99; wait = rand(0.3, 2);
  goal: Pt | null = null; last: Pt; readonly home: Pt;
  constructor(public kind: CreatureKind, public storey: number, at: Pt, public state: S, r: number, readonly look = 0) {
    super(r); this.x = at.x; this.y = at.y; this.home = { ...at }; this.last = { ...at };
  }
  set(s: S) { this.state = s; this.t = 0; this.path = []; this.goal = null; }
  tick(dt: number) { this.t += dt; this.animT += dt; this.voice -= dt; this.cd -= dt; this.lostT += dt; this.wait -= dt; }
  /** Which way the picture looks, from how it moves. */
  turn() { if (this.speed > 20 && Math.abs(Math.cos(this.dir)) > 0.2) this.facing = Math.cos(this.dir) > 0 ? 1 : -1; }
  towards(p: Pt) { this.facing = p.x > this.x ? 1 : -1; this.dir = Math.atan2(p.y - this.y, p.x - this.x); }
  slide(dt: number, k = 3.2) { this.x += this.vx * dt; this.y += this.vy * dt; const f = Math.exp(-k * dt); this.vx *= f; this.vy *= f; }
  /** Standing, walking or running, by speed. */
  gait(run = 120): CreaturePose['anim'] { return this.speed < 16 ? 'idle' : this.speed < run ? 'walk' : 'run'; }
  pose(anim: CreaturePose['anim'], more: Partial<CreaturePose> = {}): CreaturePose {
    const once = anim === 'attack' || anim === 'stunned' || anim === 'latched';
    return { kind: this.kind, anim, animT: once ? this.t : this.animT, facing: this.facing, away: this.speed > 16 && Math.sin(this.dir) < -0.75, speed: clamp(this.speed / 220, 0, 1), z: this.z, look: this.look, ...more };
  }
}

export const creaturesOf = (w: World) => (w.level.creatures ?? []).map((c) => ({ ...c, storey: c.at.storey, spot: { x: centre(c.at.tx), y: centre(c.at.ty) } }));

export function drawBeast({ ctx, seen, add, shadow }: Brush, k: Beast<string>, p: CreaturePose, shade = 0, y = k.y) {
  if (!seen(k)) return;
  add(y, () => { ctx.save(); ctx.translate(k.x, k.y); if (shade) shadow(k.x, k.y, shade, p.z ?? 0); art.drawCreature(ctx, p); ctx.restore(); });
}

/** Nobody stands inside somebody else. */
export function spread(list: Array<Pt>, gap: number) {
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, o = (gap - d) * 0.5;
    if (o > 0) { a.x -= (dx / d) * o; a.y -= (dy / d) * o; b.x += (dx / d) * o; b.y += (dy / d) * o; }
  }
}

/** Some free floor around `at`, within `t` tiles. */
export function nearby(w: World, at: Pt, t: number): Pt | null {
  const H = w.house, l = H.reachable.filter(([x, y]) => H.isFree(x, y) && Math.hypot(centre(x) - at.x, centre(y) - at.y) < t * TILE);
  if (!l.length) return null;
  const [x, y] = pick(l);
  return { x: centre(x), y: centre(y) };
}

/** The closest dark floor there is a way to. */
export function darkSpot(w: World, lights: Lights, k: { storey: number } & Pt): Pt | null {
  const H = w.house;
  let best: Pt | null = null, bd = 1e9;
  for (const [x, y] of H.reachable) {
    const px = centre(x), py = centre(y), d = Math.hypot(px - k.x, py - k.y);
    if (d >= bd || !H.isFree(x, y) || lights.lit(k.storey, px, py) || !findPath(H, k.x, k.y, px, py, { door: 1 })) continue;
    bd = d; best = { x: px, y: py };
  }
  return best;
}
