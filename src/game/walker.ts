// Anybody on two legs (and the small furry ones): finds a way round walls and furniture.
import { setDoor, tileRect } from './doors';
import { DOOR as SHUT, rectDist, toTile, type Pt } from './house';
import { findPath, lineWalkable, smoothPath } from './pathfinding';
import { damp, turnTo } from './util';
import type { World } from './world';

export class Walker {
  x = 0; y = 0; vx = 0; vy = 0; dir = 0;
  path: Pt[] = [];
  /** Closed doors: opened on the way, or an obstacle. */
  opens = true;
  /** Seconds he fumbles with a closed door first. */
  fumble = 0; private doorT = 0;
  /** Places to keep away from (cost in tiles). */
  avoid: ((tx: number, ty: number) => number) | null = null;
  private pathT = 0; private rawT = 0; private stuckT = 0; private ox = 0; private oy = 0;

  constructor(readonly r: number) {}
  get speed() { return Math.hypot(this.vx, this.vy); }
  steer(vx: number, vy: number, dt: number) {
    const k = damp(10, dt);
    this.vx += (vx - this.vx) * k; this.vy += (vy - this.vy) * k;
    this.x += this.vx * dt; this.y += this.vy * dt;
  }
  brake(dt: number) { this.steer(0, 0, dt); }

  /** True on arrival, or when there is no way. */
  walk(w: World, to: Pt, speed: number, dt: number): boolean {
    if (Math.hypot(to.x - this.x, to.y - this.y) < (this.rawT > 0 ? 48 : 12)) { this.brake(dt); this.path = []; return true; }
    this.pathT -= dt; this.rawT -= dt;
    if (this.pathT <= 0 || !this.path.length) {
      this.pathT = 0.22;
      if (this.rawT <= 0 && !this.avoid && lineWalkable(w.house, this.x, this.y, to.x, to.y, this.r)) this.path = [to];
      else {
        const p = findPath(w.house, this.x, this.y, to.x, to.y, { door: this.opens ? 1 : undefined, extra: this.avoid ?? undefined });
        if (!p) { this.path = []; this.brake(dt); return true; }
        if (p.length > 1) p.shift();
        this.path = this.rawT > 0 || this.avoid ? p : smoothPath(w.house, this.x, this.y, p, this.r);
      }
    }
    while (this.path.length > 1 && Math.hypot(this.path[0].x - this.x, this.path[0].y - this.y) < 14) this.path.shift();
    const n = this.path[0], tx = toTile(n.x), ty = toTile(n.y);
    if (this.opens && w.house.cell(tx, ty) === SHUT && rectDist(tileRect({ tx, ty }), this.x, this.y) < this.r + 14) {
      const o = w.house.doorAt(tx, ty)!;
      if (!o.want && (this.doorT += dt) < this.fumble) { this.brake(dt); this.stuckT = 0; if (!w.away) o.shake = Math.max(o.shake, 0.35); return false; }
      this.doorT = 0;
      setDoor(w, o, true, 'normal');
      // Doors only swing on the storey Santa is on.
      if (w.away) { o.open = 1; w.house.refresh(); }
    }
    if (this.avoid && this.avoid(tx, ty) >= 50 && this.avoid(toTile(this.x), toTile(this.y)) < 50) { this.brake(dt); this.path = []; return true; }
    const d = Math.hypot(n.x - this.x, n.y - this.y) || 1;
    if (d < 12) { this.path = []; return Math.hypot(to.x - this.x, to.y - this.y) < 40; }
    this.steer(((n.x - this.x) / d) * speed, ((n.y - this.y) / d) * speed, dt);
    this.dir = turnTo(this.dir, Math.atan2(n.y - this.y, n.x - this.x), 10 * dt);
    this.stuckT += dt;
    if (this.stuckT > 0.5) {
      if (Math.hypot(this.x - this.ox, this.y - this.oy) < speed * 0.12) { this.rawT = 0.9; this.path = []; }
      this.stuckT = 0; this.ox = this.x; this.oy = this.y;
    }
    return false;
  }
}
