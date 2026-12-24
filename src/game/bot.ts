// ?bot=1 — a simple automatic player for testing houses. Human-ish reactions.
import type { Controls } from './input';
import { TILE } from '../types';
import { centre, rectDist } from './house';
import { findPath, smoothPath } from './pathfinding';
import type { World } from './world';

export class Bot {
  private c: Controls = { x: 0, y: 0, jumpPressed: false };
  private react = 0;
  private wasDanger = false;
  private dodges = true;
  private dawdle = 0;
  private treeSpot: { x: number; y: number } | null = null;

  /** skill 1 = never misses a jump; 0.4 = a casual first-time player. */
  constructor(private skill = 1) {}

  think(w: World, dt: number): Controls {
    const c = this.c, s = w.santa, H = w.house;
    c.x = c.y = 0; c.jumpPressed = false;
    if (w.phase !== 'play') return c;
    // Jump 0.3 s after a dog latches on, or shortly after a close dog leaps.
    const danger = s.latched.length > 0 || w.dogs.some((d) => (d.state === 'lunge' || (d.state === 'windup' && d.t > d.b.windup - 0.12)) && Math.hypot(d.x - s.x, d.y - s.y) < 3 * TILE);
    if (danger && !this.wasDanger) this.dodges = Math.random() < this.skill;
    this.wasDanger = danger;
    this.react = danger ? this.react + dt : 0;
    if (s.latched.length ? this.react > 1.1 - 0.8 * this.skill : this.dodges && this.react > 0.13) { c.jumpPressed = true; this.react = 0; }
    // Casual players stop and look around now and then.
    this.dawdle -= dt;
    if (this.dawdle < -2.2) this.dawdle = Math.random() * 1.6 * (1 - this.skill);
    if (this.dawdle > 0 && !w.hunters) return c;

    if (!this.treeSpot) {
      const t = H.tree;
      let best = 1e9;
      for (const [tx, ty] of H.reachable) {
        const x = centre(tx), y = centre(ty);
        if (rectDist(t, x, y) > 36) continue;
        const p = findPath(H, H.spawn.x, H.spawn.y, x, y), len = p ? p.length : 1e8;
        if (len < best) { best = len; this.treeSpot = { x, y }; }
      }
    }
    let goal = this.treeSpot ?? H.spawn;
    if (w.exitOpen) {
      if (Math.hypot(H.spawn.x - s.x, H.spawn.y - s.y) < 26) { c.y = -1; return c; }
      goal = H.spawn;
    }
    else if (w.atTree && rectDist(H.tree, s.x, s.y) < 38) return c;
    // Pick up things that are close by.
    for (const p of w.pickups) if (!p.taken && Math.hypot(p.x - s.x, p.y - s.y) < 3 * TILE && H.lineOfSight(s.x, s.y, p.x, p.y) &&
      (p.kind === 'cookie' || Object.values(s.wearing).some((v) => !v))) goal = p;
    const path = findPath(H, s.x, s.y, goal.x, goal.y) ?? [];
    if (path.length > 1) path.shift();
    path.push({ x: goal.x, y: goal.y });
    const n = smoothPath(H, s.x, s.y, path, 18)[0] ?? goal;
    const dx = n.x - s.x, dy = n.y - s.y, d = Math.hypot(dx, dy) || 1;
    const sneak = !w.hunters && w.dogs.some((o) => o.state === 'sleep' && Math.hypot(o.x - s.x, o.y - s.y) < 3.5 * TILE);
    c.x = (dx / d) * (sneak ? 0.42 : 1); c.y = (dy / d) * (sneak ? 0.42 : 1);
    return c;
  }
}
