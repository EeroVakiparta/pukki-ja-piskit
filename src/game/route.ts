// The way through a house with several storeys: which stairs or lift to take next.
import { TILE, type StoreyPos } from '../types';
import { DOOR, SANTA, TRAVEL } from './config';
import { centre } from './house';
import { findPath } from './pathfinding';
import type { World } from './world';

export interface Hop { kind: 'stairs' | 'ladder' | 'lift'; at: StoreyPos; to: StoreyPos; x: number; y: number }
interface Edge { kind: Hop['kind']; to: number; cost: number }

export class Router {
  private nodes: StoreyPos[] = [];
  private edges: Edge[][] = [];
  private walk = new Map<string, number>();
  private cache: { key: string; hop: Hop | null; until: number } = { key: '', hop: null, until: 0 };

  constructor(private w: World) {
    const add = (p: StoreyPos) => { this.nodes.push(p); this.edges.push([]); return this.nodes.length - 1; };
    for (const l of w.level.links) { const a = add(l.a), b = add(l.b), cost = TRAVEL.stairs; this.edges[a].push({ kind: l.kind, to: b, cost }); this.edges[b].push({ kind: l.kind, to: a, cost }); }
    for (const e of w.level.elevators ?? []) {
      const ids = e.stops.map(add);
      for (const a of ids) for (const b of ids) if (a !== b) this.edges[a].push({ kind: 'lift', to: b, cost: TRAVEL.perStorey * Math.abs(this.nodes[a].storey - this.nodes[b].storey) + 2 * DOOR.liftTime + 0.8 });
    }
  }

  /** Walking time in seconds between two points of a storey. */
  private time(storey: number, ax: number, ay: number, bx: number, by: number): number {
    const p = findPath(this.w.floors[storey].house, ax, ay, bx, by, { door: 1.5 });
    return p ? (p.length * TILE) / SANTA.run : 1e6;
  }
  private between(a: number, b: number): number {
    const k = a < b ? `${a}-${b}` : `${b}-${a}`;
    let v = this.walk.get(k);
    if (v === undefined) { const p = this.nodes[a], q = this.nodes[b]; v = this.time(p.storey, centre(p.tx), centre(p.ty), centre(q.tx), centre(q.ty)); this.walk.set(k, v); }
    return v;
  }

  /** Next stairs or lift towards a place on another storey; null when it is on this one. */
  next(goal: { storey: number; x: number; y: number }): Hop | null {
    const w = this.w, s = w.santa;
    if (goal.storey === w.storey) return null;
    const key = `${w.storey}>${goal.storey}`;
    if (this.cache.key === key && w.time < this.cache.until) return this.cache.hop;
    const n = this.nodes.length, cost = new Array<number>(n).fill(1e9), first = new Array<Hop | null>(n).fill(null), done = new Array<boolean>(n).fill(false);
    this.nodes.forEach((p, i) => { if (p.storey === w.storey) cost[i] = this.time(w.storey, s.x, s.y, centre(p.tx), centre(p.ty)); });
    let best = 1e9, hop: Hop | null = null;
    for (;;) {
      let i = -1;
      for (let k = 0; k < n; k++) if (!done[k] && (i < 0 || cost[k] < cost[i])) i = k;
      if (i < 0 || cost[i] >= 1e5) break;
      done[i] = true;
      const p = this.nodes[i];
      if (p.storey === goal.storey) { const c = cost[i] + this.time(p.storey, centre(p.tx), centre(p.ty), goal.x, goal.y); if (c < best) { best = c; hop = first[i]; } }
      for (const e of this.edges[i]) {
        const c = cost[i] + e.cost;
        if (c < cost[e.to]) { cost[e.to] = c; first[e.to] = first[i] ?? { kind: e.kind, at: p, to: this.nodes[e.to], x: centre(p.tx), y: centre(p.ty) }; }
      }
      for (let k = 0; k < n; k++) if (!done[k] && k !== i && this.nodes[k].storey === p.storey) {
        const c = cost[i] + this.between(i, k);
        if (c < cost[k]) { cost[k] = c; first[k] = first[i]; }
      }
    }
    this.cache = { key, hop, until: w.time + 1.2 };
    return hop;
  }
}
