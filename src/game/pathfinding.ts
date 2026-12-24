// A* on the tile grid plus string-pulling, so dogs run in natural lines.
import { TILE } from '../types';
import { DOOR, FREE, LIFT, LOW, STAIR, centre, toTile, type House, type Pt } from './house';

const DIRS: Array<[number, number, number]> = [
  [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
  [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414],
];

let g = new Float32Array(0), f = new Float32Array(0), from = new Int32Array(0), closed = new Uint8Array(0);

export interface PathOpts {
  /** May cross low furniture. */
  low?: boolean;
  /** Closed doors count as passable, at this cost in tiles. Left out: they block. */
  door?: number;
  /** Extra cost of a tile (places to keep away from). */
  extra?: (tx: number, ty: number) => number;
}
/** World-space waypoints from a to b, or null when there is no way. Stairs and
 *  lifts are never walked through, but b may be one. */
export function findPath(h: House, ax: number, ay: number, bx: number, by: number, o: PathOpts = {}): Pt[] | null {
  let sx = toTile(ax), sy = toTile(ay), ex = toTile(bx), ey = toTile(by);
  const goal = h.cell(ex, ey), gx = ex, gy = ey;
  const pass = (x: number, y: number) => {
    const c = h.cell(x, y);
    return c === FREE || (o.low && c === LOW) || (o.door !== undefined && c === DOOR) || ((goal === STAIR || goal === LIFT) && x === gx && y === gy);
  };
  if (!pass(sx, sy)) [sx, sy] = h.nearestFree(sx, sy);
  if (!pass(ex, ey)) [ex, ey] = h.nearestFree(ex, ey);
  const n = h.w * h.h;
  if (g.length < n) { g = new Float32Array(n); f = new Float32Array(n); from = new Int32Array(n); closed = new Uint8Array(n); }
  g.fill(1e9, 0, n); closed.fill(0, 0, n);
  const start = sy * h.w + sx, end = ey * h.w + ex;
  const heur = (x: number, y: number) => {
    const dx = Math.abs(x - ex), dy = Math.abs(y - ey);
    return Math.max(dx, dy) + 0.414 * Math.min(dx, dy);
  };
  g[start] = 0; f[start] = heur(sx, sy); from[start] = -1;
  const open = [start];
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (f[open[i]] < f[open[bi]]) bi = i;
    const cur = open[bi];
    open[bi] = open[open.length - 1]; open.pop();
    if (cur === end) break;
    if (closed[cur]) continue;
    closed[cur] = 1;
    const cx = cur % h.w, cy = (cur / h.w) | 0;
    for (const [dx, dy, c] of DIRS) {
      const nx = cx + dx, ny = cy + dy;
      if (!pass(nx, ny)) continue;
      if (dx && dy && (!pass(cx + dx, cy) || !pass(cx, cy + dy))) continue; // no corner cutting
      const ni = ny * h.w + nx;
      const ng = g[cur] + c + (h.cell(nx, ny) === LOW ? 0.6 : h.cell(nx, ny) === DOOR ? o.door ?? 0 : 0) + (o.extra ? o.extra(nx, ny) : 0);
      if (closed[ni] || ng >= g[ni]) continue;
      g[ni] = ng; f[ni] = ng + heur(nx, ny); from[ni] = cur;
      open.push(ni);
    }
  }
  if (start !== end && g[end] >= 1e9) return null;
  const out: Pt[] = [];
  for (let c = end; c >= 0; c = from[c]) out.push({ x: centre(c % h.w), y: centre((c / h.w) | 0) });
  out.reverse();
  return out;
}

/** Can a body of radius r walk the straight line? */
export function lineWalkable(h: House, ax: number, ay: number, bx: number, by: number, r: number, jumpLow = false): boolean {
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
  if (d < 1) return true;
  const n = Math.ceil(d / (TILE * 0.3)), px = (-dy / d) * r, py = (dx / d) * r;
  const ok = (x: number, y: number) => { const c = h.cell(toTile(x), toTile(y)); return c === FREE || (jumpLow && c === LOW); };
  for (let i = 1; i <= n; i++) {
    const x = ax + (dx * i) / n, y = ay + (dy * i) / n;
    if (!ok(x, y) || !ok(x + px, y + py) || !ok(x - px, y - py)) return false;
  }
  return true;
}

/** Drops waypoints that can be skipped in a straight line. */
export function smoothPath(h: House, ax: number, ay: number, path: Pt[], r: number, jumpLow = false): Pt[] {
  const out: Pt[] = [];
  let cx = ax, cy = ay, i = 0;
  while (i < path.length) {
    let j = path.length - 1;
    while (j > i && !lineWalkable(h, cx, cy, path[j].x, path[j].y, r, jumpLow)) j--;
    out.push(path[j]);
    cx = path[j].x; cy = path[j].y;
    i = j + 1;
  }
  return out;
}
