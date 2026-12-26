// ?bot=1 — a simple automatic player for testing houses. Human-ish reactions.
import type { Controls } from './input';
import { TILE } from '../types';
import { MOM, PERCH } from './config';
import { canX, swing } from './traps';
import { angDiff } from './util';
import { centre, rectDist, toTile, type Door } from './house';
import { findPath, smoothPath } from './pathfinding';
import { rideTo } from './travel';
import { Castle } from './castle';
import { Pets } from './critters';
import { Herders } from './herders';
import { Traps } from './traps';
import type { World } from './world';

// He knows the film houses from the inside.
const trapsOf = (w: World) => (w.rules instanceof Traps ? w.rules : null);
const petsOf = (w: World) => (w.rules instanceof Pets ? w.rules : null);
const herdersOf = (w: World) => (w.rules instanceof Herders ? w.rules : null);
const castleOf = (w: World) => (w.rules instanceof Castle ? w.rules : null);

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
  /** Running past a paint can until then. */
  private dash = 0;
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
    const mom = w.momHere, held = s.latched.length > 0 || w.hugged || w.held || !!petsOf(w)?.latched.length || !!w.rules?.hanging;
    const danger = held || !!w.rules?.danger || !!petsOf(w)?.here.some((k) => k.state === 'lunge' && Math.hypot(k.x - s.x, k.y - s.y) < 2 * TILE)
      || !!trapsOf(w)?.here.some((p) => p.kind === 'tarantula' && Math.hypot(p.x - s.x, p.y - s.y) < 58) || w.dogs.some((d) => (d.state === 'lunge' || (d.state === 'windup' && d.t > d.b.windup - 0.12)) && Math.hypot(d.x - s.x, d.y - s.y) < 3 * TILE);
    if (danger && !this.wasDanger) this.dodges = Math.random() < this.skill;
    this.wasDanger = danger;
    this.react = danger ? this.react + dt : 0;
    if (held ? this.react > 1.1 - 0.8 * this.skill : this.dodges && this.react > 0.13) { c.jumpPressed = true; this.react = 0; }
    if (w.trip) return c;
    // Round her view while she dozes, a wide berth when she comes.
    const extra = w.special ? this.wary(w) : !mom ? undefined : (tx: number, ty: number) => {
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
    // A dog barks at the other end: wait until it gives up.
    if (hop && !w.threats && w.floors[hop.to.storey].dogs.some((d) => d.state === 'foot')) return c;
    if (hop) {
      goal = hop;
      if (hop.kind === 'lift' && w.usable?.kind === 'lift') {
        if (w.liftPanel) { if (this.useCd <= 0) rideTo(w, hop.to.storey); } else if (this.useCd <= 0) { c.usePressed = true; this.useCd = 0.5 * (1.6 - this.skill); }
        if (rectDist({ x0: goal.x, x1: goal.x, y0: goal.y, y1: goal.y }, s.x, s.y) < 10) return c;
      }
    } else if (w.exitOpen) {
      const own = w.rules?.exit;
      goal = own ? { x: (own.rect.x0 + own.rect.x1) / 2, y: (own.rect.y0 + own.rect.y1) / 2 } : w.spawn;
      if (!own && Math.hypot(goal.x - s.x, goal.y - s.y) < 26 && !petsOf(w)?.blockExit()) { c.y = -1; return c; }
      // The pets first: the switch of this room.
      const z = petsOf(w)?.blockExit() ? w.lights!.at(w.storey, goal.x, goal.y) : null;
      if (z && !z.lit) {
        goal = { x: centre(z.at.tx), y: centre(z.at.ty) };
        if (w.usable?.kind === 'light' && w.usable.zone === z) { if (this.useCd <= 0) { c.usePressed = true; this.useCd = 0.5; } return c; }
      }
    } else if (w.rules?.goal) {
      // He cannot tell the dogs apart: he waits there until the door opens by itself.
      goal = w.rules.goal; this.treeSpot = null;
      if (Math.hypot(goal.x - s.x, goal.y - s.y) < 30) return c;
    } else {
      goal = this.treeSpot ?? w.target;
      if (w.atTree && !s.on && rectDist(w.tree, s.x, s.y) < 38) return c;
    }
    // The castle: the music box first, then past the dog while it sleeps.
    const tip = castleOf(w)?.advice(this.skill);
    if (tip) {
      goal = tip.to;
      const there = Math.hypot(goal.x - s.x, goal.y - s.y) < 26;
      if (tip.use && w.usable?.kind === 'thing') { if (this.useCd <= 0) { c.usePressed = true; this.useCd = 0.6; } return c; }
      if (tip.hold && there) return c;
    }
    // Pick up things that are close by.
    for (const p of w.pickups) if (!tip && !p.taken && Math.hypot(p.x - s.x, p.y - s.y) < 3 * TILE && H.lineOfSight(s.x, s.y, p.x, p.y) &&
      (p.kind === 'cookie' ? w.special !== 'puppies' || w.storey === 0 : Object.values(s.wearing).some((v) => !v))) goal = p;
    const path = findPath(H, s.x, s.y, goal.x, goal.y, { door: 2, extra }) ?? [];
    this.doors(w, path);
    // Among traps he walks from tile to tile, without cutting corners.
    if (path.length > 1 && !s.on && !(trapsOf(w) && this.crosses(w, path[1]) && !this.crosses(w, path[0]))) path.shift();
    else if (path.length === 1 && castleOf(w)) path.shift(); // on the goal's own tile: straight to it
    path.push({ x: goal.x, y: goal.y });
    // Standing on the middle of the goal's own tile already: straight to the goal (he used to stand there for good, with the mum dozing).
    if (path.length > 1 && Math.hypot(path[0].x - s.x, path[0].y - s.y) < 6) path.shift();
    if (trapsOf(w) && this.wait(w, path)) return c;
    const n = s.on || mom?.state === 'idle' || w.special ? path[0] : smoothPath(H, s.x, s.y, path, 18)[0] ?? goal;
    const dx = n.x - s.x, dy = n.y - s.y, d = Math.hypot(dx, dy) || 1;
    const sneak = !w.hunters && !yapped && w.dogs.some((o) => o.state === 'sleep' && Math.hypot(o.x - s.x, o.y - s.y) < 3.5 * TILE) || (mom?.state === 'idle' && Math.hypot(mom.x - s.x, mom.y - s.y) < 2.4 * TILE);
    const soft = sneak || tip?.sneak || castleOf(w)?.hush(this.skill) ? 0.42 : 1;
    c.x = (dx / d) * soft; c.y = (dy / d) * soft;
    return c;
  }

  /** Would the straight way there run over toys? */
  private crosses(w: World, to: { x: number; y: number }): boolean {
    const s = w.santa, dx = to.x - s.x, dy = to.y - s.y, L = dx * dx + dy * dy || 1;
    return trapsOf(w)!.here.some((p) => { const k = Math.min(1, Math.max(0, ((p.x - s.x) * dx + (p.y - s.y) * dy) / L)); return p.kind === 'toycars' && p.t < 0 && Math.hypot(s.x + dx * k - p.x, s.y + dy * k - p.y) < 34; });
  }
  /** Costs of the tiles he would rather not step on. */
  private wary(w: World) {
    const T = trapsOf(w)?.here ?? [], H = herdersOf(w)?.here ?? [];
    return (tx: number, ty: number) => {
      let c = w.rules?.cost(tx, ty) ?? 0;
      for (const p of T) if (p.tx === tx && p.ty === ty && (p.kind !== 'toycars' || p.t < 0)) c += p.kind === 'hotknob' ? 900 : p.kind === 'toycars' ? 12 : p.kind === 'paintcan' ? 3 : 0;
      const x = centre(tx), y = centre(ty);
      for (const p of petsOf(w)?.puddles ?? []) if (p.storey === w.storey && Math.hypot(p.x - x, p.y - y) < 40) c += 8;
      for (const h of H) { const d = Math.hypot(h.x - x, h.y - y); if (h.state !== 'stunned' && d < 5.5 * TILE && (d < 90 || (Math.abs(angDiff(Math.atan2(y - h.y, x - h.x), h.dir)) < 0.8 && w.house.lineOfSight(h.x, h.y, x, y)))) c += h.hunting ? 5 : 10; }
      return c;
    };
  }
  /** Stands before a paint can until it has swung through, then follows it. */
  private wait(w: World, path: Array<{ x: number; y: number }>): boolean {
    const s = w.santa, p = trapsOf(w)!.here.find((k) => k.kind === 'paintcan' && Math.hypot(k.x - s.x, k.y - s.y) < 2 * TILE && path.slice(0, 3).some((q) => toTile(q.x) === k.tx && toTile(q.y) === k.ty));
    if (!p) return false;
    const dx = s.x - p.x, dy = s.y - p.y, away = Math.max(Math.abs(dx), Math.abs(dy));
    if (away < 44 || away > 74) return false; // already on his way through, or still far
    const v = Math.cos((w.time / 2.4) * Math.PI * 2 + p.tx), k = swing(w, p), side = Math.sign(dx) || 1;
    if (w.time < this.dash) return false;
    // From the side: the can has passed the middle and moves away from him. From above or below: it is out at one end.
    const stay = Math.abs(dx) > Math.abs(dy) ? !(v * side < 0 && (canX(w, p) - p.x) * side < 8 && Math.abs(k) < 0.7) : Math.abs(k) < 0.6 || k * v > 0;
    if (!stay) this.dash = w.time + 0.9;
    return stay;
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
