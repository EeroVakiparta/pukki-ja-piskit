// ?bot=1 — a simple automatic player for testing houses. Human-ish reactions.
import type { Controls } from './input';
import { TILE } from '../types';
import { MOM, PERCH } from './config';
import { angDiff } from './util';
import { centre, rectDist, toTile, type Door } from './house';
import { findPath, smoothPath } from './pathfinding';
import { rideTo } from './travel';
import type { World } from './world';

export class Bot {
  private c: Controls = { x: 0, y: 0, jumpPressed: false, usePressed: false };
  private react = 0;
  private wasDanger = false;
  private dodges = true;
  private dawdle = 0;
  /** Seconds he still wants to stay on a piece of furniture. */
  private rest = 0;
  private seatCd = 2;
  private useCd = 0;
  /** Doors he has already decided about: shut it behind him or not. */
  private passed = new Set<Door>();
  private treeSpot: { x: number; y: number } | null = null;

  /** skill 1 = never misses a jump; 0.4 = a casual first-time player. */
  constructor(private skill = 1) {}

  think(w: World, dt: number): Controls {
    const c = this.c, s = w.santa, H = w.house;
    c.x = c.y = 0; c.jumpPressed = c.usePressed = false;
    if (w.phase !== 'play') return c;
    // Jump 0.3 s after a dog latches on, or shortly after a close dog leaps.
    const mom = w.momHere, held = s.latched.length > 0 || w.hugged;
    const danger = held || w.dogs.some((d) => (d.state === 'lunge' || (d.state === 'windup' && d.t > d.b.windup - 0.12)) && Math.hypot(d.x - s.x, d.y - s.y) < 3 * TILE);
    if (danger && !this.wasDanger) this.dodges = Math.random() < this.skill;
    this.wasDanger = danger;
    this.react = danger ? this.react + dt : 0;
    if (held ? this.react > 1.1 - 0.8 * this.skill : this.dodges && this.react > 0.13) { c.jumpPressed = true; this.react = 0; }
    if (w.trip) return c;
    // Round her view while she dozes, a wide berth when she comes.
    const extra = !mom ? undefined : (tx: number, ty: number) => {
      const dx = centre(tx) - mom.x, dy = centre(ty) - mom.y, d = Math.hypot(dx, dy);
      if (mom.state === 'dizzy' || mom.state === 'happy') return 0;
      if (mom.state === 'spot' || mom.state === 'chase') return d < 2 * TILE ? 4 : 0;
      return d < 70 ? 8 : d < MOM.see * TILE && Math.abs(angDiff(Math.atan2(dy, dx), mom.rest)) < 1.4 && H.lineOfSight(mom.x, mom.y, centre(tx), centre(ty)) ? 6 : 0;
    };
    // Casual players stop and look around now and then.
    this.dawdle -= dt; this.useCd -= dt;
    if (this.dawdle < -2.2) this.dawdle = Math.random() * 1.6 * (1 - this.skill);
    // A chihuahua cannot hurt him, but standing about in its noise can.
    const yapped = w.dogs.some((d) => d.state === 'yap');
    if (this.dawdle > 0 && !w.hunters && !yapped) return c;

    if (!this.treeSpot && H.tree) {
      let best = 1e9;
      for (const [tx, ty] of H.reachable) {
        const x = centre(tx), y = centre(ty);
        if (rectDist(H.tree, x, y) > 36) continue;
        const p = findPath(H, s.x, s.y, x, y, { door: 2, extra }), len = (p ? p.length : 1e8) + (extra?.(tx, ty) ?? 0);
        if (len < best) { best = len; this.treeSpot = { x, y }; }
      }
    }
    // Now and then use the furniture: hop on, catch a breath, hop off before they climb up.
    this.seatCd -= dt; this.rest -= dt;
    if (s.on) {
      if (this.rest > 0 && w.perchT < PERCH.safe * (1.3 - 0.4 * this.skill) && w.hunters) return c;
    } else if (this.seatCd <= 0 && s.airT < 0 && w.dogs.some((d) => d.state === 'chase' && Math.hypot(d.x - s.x, d.y - s.y) < 2.2 * TILE)) {
      this.seatCd = 5;
      if (Math.random() < 0.6) for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        if (!H.platAhead(s.x, s.y, Math.cos(a), Math.sin(a), PERCH.reach, null)) continue;
        c.x = Math.cos(a); c.y = Math.sin(a); c.jumpPressed = true; this.rest = 0.6 + Math.random() * 1.4;
        return c;
      }
    }
    // A dog crouching close by that he is not going to jump over: step back.
    const cr = w.dogs.find((d) => d.state === 'windup' && Math.hypot(d.x - s.x, d.y - s.y) < 1.9 * TILE);
    if (cr && !this.dodges && !s.on) {
      const a = Math.atan2(s.y - cr.y, s.x - cr.x);
      for (const o of [0, 0.8, -0.8, 1.5, -1.5]) if (H.circleFree(s.x + Math.cos(a + o) * 34, s.y + Math.sin(a + o) * 34, 17)) { c.x = Math.cos(a + o); c.y = Math.sin(a + o); return c; }
    }
    // The tree or the way out, or the stairs or lift that lead there.
    const hop = w.router.next(w.target);
    let goal: { x: number; y: number };
    if (hop) {
      goal = hop;
      if (hop.kind === 'lift' && w.usable?.kind === 'lift') {
        if (w.liftPanel) { if (this.useCd <= 0) rideTo(w, hop.to.storey); } else if (this.useCd <= 0) { c.usePressed = true; this.useCd = 0.5 * (1.6 - this.skill); }
        if (rectDist({ x0: goal.x, x1: goal.x, y0: goal.y, y1: goal.y }, s.x, s.y) < 10) return c;
      }
    } else if (w.exitOpen) {
      goal = w.spawn;
      if (Math.hypot(goal.x - s.x, goal.y - s.y) < 26) { c.y = -1; return c; }
    } else {
      goal = this.treeSpot ?? w.target;
      if (w.atTree && !s.on && rectDist(w.tree, s.x, s.y) < 38) return c;
    }
    // Pick up things that are close by.
    for (const p of w.pickups) if (!p.taken && Math.hypot(p.x - s.x, p.y - s.y) < 3 * TILE && H.lineOfSight(s.x, s.y, p.x, p.y) &&
      (p.kind === 'cookie' || Object.values(s.wearing).some((v) => !v))) goal = p;
    const path = findPath(H, s.x, s.y, goal.x, goal.y, { door: 2, extra }) ?? [];
    this.doors(w, path);
    if (path.length > 1 && !s.on) path.shift();
    path.push({ x: goal.x, y: goal.y });
    const n = s.on || mom?.state === 'idle' ? path[0] : smoothPath(H, s.x, s.y, path, 18)[0] ?? goal;
    const dx = n.x - s.x, dy = n.y - s.y, d = Math.hypot(dx, dy) || 1;
    const sneak = !w.hunters && !yapped && w.dogs.some((o) => o.state === 'sleep' && Math.hypot(o.x - s.x, o.y - s.y) < 3.5 * TILE) || (mom?.state === 'idle' && Math.hypot(mom.x - s.x, mom.y - s.y) < 2.4 * TILE);
    c.x = (dx / d) * (sneak ? 0.42 : 1); c.y = (dy / d) * (sneak ? 0.42 : 1);
    return c;
  }

  /** Opens the closed door in the way; better players shut the one behind them when chased. */
  private doors(w: World, path: Array<{ x: number; y: number }>) {
    const u = w.usable, s = w.santa;
    if (u?.kind !== 'door' || this.useCd > 0) return;
    const o = u.door, i = path.findIndex((p) => toTile(p.x) === o.tx && toTile(p.y) === o.ty);
    if (!o.want) { if (i >= 0 && i < 3) { this.c.usePressed = true; this.useCd = 0.45; } return; }
    if (i > 0 || o.queue > 0 || this.passed.has(o)) return;
    const chased = w.dogs.some((d) => (d.state === 'chase' || d.state === 'yap') && Math.hypot(d.x - s.x, d.y - s.y) < 5 * TILE);
    if (!chased) return;
    this.passed.add(o);
    if (Math.random() < this.skill * 0.9) { this.c.usePressed = true; this.useCd = 0.45; }
  }
}
