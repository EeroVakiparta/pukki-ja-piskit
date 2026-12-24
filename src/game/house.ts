// Geometry of one storey: tiles, colliders, doors, rooms, line of sight.
import { ENTRY, FURNITURE_HEIGHT, TILE, type EntryStyle, type FurnitureDef, type LevelDef, type StoreyDef } from '../types';

/** Tile kinds. DOOR and LIFT are only there while shut: open ones are FREE. */
export const FREE = 0, WALL = 1, SOLID = 2, LOW = 3, PLAT = 4, STAIR = 5, DOOR = 6, LIFT = 7;
/** Bits for collide(): what the body passes over. */
export const OVER_LOW = 1, OVER_PLAT = 2;
/** ...what it may not enter (dogs: stairs), and riding inside a shut lift. */
export const NO_STAIRS = 4, IN_LIFT = 8;

export interface Rect { x0: number; y0: number; x1: number; y1: number }
export interface Collider extends Rect { height: 'low' | 'platform' | 'tall'; f: FurnitureDef; /** Whole footprint (the collider itself is a little smaller). */ full: Rect }
export interface Pt { x: number; y: number }
export interface Door {
  tx: number; ty: number;
  /** 'h' = the wall runs left-right, you walk through north-south. */
  axis: 'h' | 'v';
  /** 0..1, follows `want`. */
  open: number; want: boolean; rate: number;
  shake: number;
  /** Seconds left to swing shut as soon as the doorway is clear. */
  queue: number;
  /** Will not open for anybody: a wall, for as long as it is set (call refresh() after). */
  locked: boolean;
}
export interface Lift { tx: number; ty: number; open: number; want: boolean }

/** 'W' is a wall for every rule. */
export const isWallChar = (c: string | undefined) => c === undefined || c === '#' || c === 'W' || c === ' ';
/** Which way somebody leaves a stair tile: the same side the art lets him step on from. */
export function stairExit(free: (tx: number, ty: number) => boolean, tx: number, ty: number): [number, number] {
  for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]] as Array<[number, number]>) if (free(tx + dx, ty + dy)) return [dx, dy];
  return [0, 1];
}

export const isDecor = (f: FurnitureDef) => FURNITURE_HEIGHT[f.kind] === 'flat';
export const isLow = (f: FurnitureDef) => FURNITURE_HEIGHT[f.kind] === 'low';
const inside = (r: Rect, x: number, y: number, m = 0) => x > r.x0 - m && x < r.x1 + m && y > r.y0 - m && y < r.y1 + m;

export const centre = (t: number) => (t + 0.5) * TILE;
export const toTile = (v: number) => Math.floor(v / TILE);

export function rectDist(r: Rect, x: number, y: number): number {
  const dx = Math.max(r.x0 - x, 0, x - r.x1);
  const dy = Math.max(r.y0 - y, 0, y - r.y1);
  return Math.hypot(dx, dy);
}

export class House {
  readonly w: number;
  readonly h: number;
  readonly cells: Uint8Array;
  readonly opaque: Uint8Array;
  /** Room index per tile; doorways, stairs, lifts and walls are -1. */
  readonly room: Int16Array;
  readonly colliders: Collider[] = [];
  readonly plan: StoreyDef;
  readonly doors: Door[] = [];
  readonly lifts: Lift[] = [];
  readonly tree: Rect | null = null;
  readonly fireplace: Rect | null = null;
  /** Where he lands in front of the entry piece (only on that storey). */
  readonly spawn: Pt | null = null;
  readonly entry: EntryStyle;
  /** Plain floor tiles that can be walked to from the entry, the stairs or the lift. */
  readonly reachable: Array<[number, number]> = [];
  /** Rooms joined by open doors share a number (sound travels). */
  private joined: number[] = [];
  private rooms = 0;

  constructor(level: LevelDef, storey: number) {
    this.plan = level.storeys[storey];
    const grid = this.plan.grid;
    this.h = grid.length;
    this.w = grid[0].length;
    this.cells = new Uint8Array(this.w * this.h);
    this.opaque = new Uint8Array(this.w * this.h);
    this.room = new Int16Array(this.w * this.h).fill(-1);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = grid[y][x], i = y * this.w + x;
      if (isWallChar(c)) this.cells[i] = this.opaque[i] = WALL;
      else if (c === 'S') this.cells[i] = STAIR;
      else if (c === 'D' || c === 'd') this.doors.push({ tx: x, ty: y, axis: isWallChar(grid[y][x - 1]) && isWallChar(grid[y][x + 1]) ? 'h' : 'v', open: c === 'd' ? 1 : 0, want: c === 'd', rate: 4, shake: 0, queue: 0, locked: false });
      else if (c === 'L') this.lifts.push({ tx: x, ty: y, open: 0, want: false });
    }
    let tree: Rect | null = null, fire: Rect | null = null;
    let fireDef: FurnitureDef | null = null;
    for (const f of this.plan.furniture) {
      const full = { x0: f.tx * TILE, y0: f.ty * TILE, x1: (f.tx + f.w) * TILE, y1: (f.ty + f.h) * TILE };
      if (f.kind === 'tree') tree = full;
      if (f.kind === 'fireplace') { fire = full; fireDef = f; }
      if (isDecor(f)) continue;
      const height = FURNITURE_HEIGHT[f.kind] as Collider['height'];
      for (let y = f.ty; y < f.ty + f.h; y++) for (let x = f.tx; x < f.tx + f.w; x++) {
        this.cells[y * this.w + x] = height === 'low' ? LOW : height === 'platform' ? PLAT : SOLID;
        // Tall pieces also block a dog's view, so Santa can hide behind them.
        if (height === 'tall') this.opaque[y * this.w + x] = 1;
      }
      const i = f.kind === 'fireplace' ? 0 : 6;
      this.colliders.push({ x0: full.x0 + i, y0: full.y0 + i, x1: full.x1 - i, y1: full.y1 - i, height, f, full });
    }
    this.tree = tree; this.fireplace = fire;
    this.entry = (Object.keys(ENTRY) as EntryStyle[]).find((k) => ENTRY[k] === (fireDef?.variant ?? 0)) ?? 'fireplace';
    this.floodRooms();
    this.refresh();
    if (fireDef) this.spawn = this.findSpawn(fireDef);
    this.floodReachable();
  }

  cell(tx: number, ty: number): number {
    return tx < 0 || ty < 0 || tx >= this.w || ty >= this.h ? WALL : this.cells[ty * this.w + tx];
  }
  isFree(tx: number, ty: number): boolean { return this.cell(tx, ty) === FREE; }

  /** Call when a door or lift has opened or shut. */
  refresh() {
    for (const d of this.doors) { const i = d.ty * this.w + d.tx, shut = d.open < 0.5; this.cells[i] = shut ? (d.locked ? WALL : DOOR) : FREE; this.opaque[i] = shut ? 1 : 0; }
    for (const l of this.lifts) { const i = l.ty * this.w + l.tx, shut = l.open < 0.35; this.cells[i] = shut ? LIFT : FREE; this.opaque[i] = shut ? 1 : 0; }
    const j = this.joined = Array.from({ length: this.rooms }, (_, i) => i);
    for (const d of this.doors) if (d.open >= 0.5) {
      const [dx, dy] = d.axis === 'h' ? [0, 1] : [1, 0];
      const a = this.room[(d.ty - dy) * this.w + d.tx - dx], b = this.room[(d.ty + dy) * this.w + d.tx + dx];
      if (a >= 0 && b >= 0 && j[a] !== j[b]) { const from = j[b], to = j[a]; for (let i = 0; i < j.length; i++) if (j[i] === from) j[i] = to; }
    }
  }
  /** Shuts and locks a door, or unlocks it again. */
  lock(tx: number, ty: number, on: boolean) {
    const d = this.doorAt(tx, ty);
    if (!d || d.locked === on) return;
    d.locked = on; if (on) { d.open = 0; d.want = false; d.queue = 0; }
    this.refresh();
  }
  doorAt(tx: number, ty: number): Door | null { return this.doors.find((d) => d.tx === tx && d.ty === ty) ?? null; }
  liftAt(tx: number, ty: number): Lift | null { return this.lifts.find((l) => l.tx === tx && l.ty === ty) ?? null; }
  exitDir(tx: number, ty: number): [number, number] { return stairExit((x, y) => this.isFree(x, y) || this.cell(x, y) === DOOR, tx, ty); }

  private findSpawn(f: FurnitureDef): Pt {
    const free = [f.tx, f.tx + 1].filter((x) => this.isFree(x, f.ty + f.h));
    const y = (f.ty + f.h) * TILE + 30;
    if (free.length === 2) return { x: (f.tx + f.w / 2) * TILE, y };
    if (free.length === 1) return { x: centre(free[0]), y };
    const n = this.nearestFree(f.tx, f.ty + f.h);
    return { x: centre(n[0]), y: centre(n[1]) };
  }

  private floodRooms() {
    let id = 0;
    const { w, h, room } = this;
    const open = (x: number, y: number) => {
      const c = this.plan.grid[y]?.[x];
      return !isWallChar(c) && !'DdSL'.includes(c);
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!open(x, y) || room[y * w + x] >= 0) continue;
      const q = [[x, y]];
      room[y * w + x] = id;
      while (q.length) {
        const [cx, cy] = q.pop()!;
        for (const [dx, dy] of DIRS4) {
          const nx = cx + dx, ny = cy + dy;
          if (open(nx, ny) && room[ny * w + nx] < 0) { room[ny * w + nx] = id; q.push([nx, ny]); }
        }
      }
      id++;
    }
    this.rooms = id;
  }

  private floodReachable() {
    const seen = new Uint8Array(this.w * this.h);
    const q: Array<[number, number]> = this.spawn ? [[toTile(this.spawn.x), toTile(this.spawn.y)]] : [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if ('SL'.includes(this.plan.grid[y][x])) q.push([x, y]);
    for (const [x, y] of q) seen[y * this.w + x] = 1;
    while (q.length) {
      const c = q.pop()!;
      if ('.,_~'.includes(this.plan.grid[c[1]][c[0]])) this.reachable.push(c);
      for (const [dx, dy] of DIRS4) {
        const nx = c[0] + dx, ny = c[1] + dy, k = this.cell(nx, ny);
        if ((k === FREE || k >= STAIR) && !seen[ny * this.w + nx]) { seen[ny * this.w + nx] = 1; q.push([nx, ny]); }
      }
    }
  }

  roomAt(x: number, y: number): number {
    const tx = toTile(x), ty = toTile(y);
    return tx < 0 || ty < 0 || tx >= this.w || ty >= this.h ? -1 : this.room[ty * this.w + tx];
  }
  /** A doorway belongs to both rooms. */
  sameRoom(ax: number, ay: number, bx: number, by: number): boolean {
    const a = this.roomAt(ax, ay), b = this.roomAt(bx, by);
    return a === b || a < 0 || b < 0;
  }

  /** Is there an open way for sound between two points? */
  connected(ax: number, ay: number, bx: number, by: number): boolean {
    const a = this.roomAt(ax, ay), b = this.roomAt(bx, by);
    return a < 0 || b < 0 || this.joined[a] === this.joined[b];
  }

  /** Closest free tile, spreading over furniture but never through a wall. */
  nearestFree(tx: number, ty: number): [number, number] {
    if (this.cell(tx, ty) === WALL || this.cell(tx, ty) >= STAIR) {
      for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) if (this.isFree(tx + dx, ty + dy)) return [tx + dx, ty + dy];
    }
    const seen = new Set<number>([ty * this.w + tx]), q: Array<[number, number]> = [[tx, ty]];
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i];
      if (this.isFree(x, y)) return [x, y];
      for (const [dx, dy] of DIRS4) {
        const nx = x + dx, ny = y + dy, k = ny * this.w + nx;
        const c = this.cell(nx, ny);
        if (c !== WALL && c < STAIR && !seen.has(k)) { seen.add(k); q.push([nx, ny]); }
      }
    }
    return [tx, ty];
  }

  /** Distance a ray travels before it meets something you cannot see through. */
  raycast(x: number, y: number, ang: number, max: number): number {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    let tx = toTile(x), ty = toTile(y);
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
    const ddx = dx ? Math.abs(TILE / dx) : 1e9, ddy = dy ? Math.abs(TILE / dy) : 1e9;
    let nx = dx ? ((dx > 0 ? (tx + 1) * TILE - x : x - tx * TILE) / Math.abs(dx)) : 1e9;
    let ny = dy ? ((dy > 0 ? (ty + 1) * TILE - y : y - ty * TILE) / Math.abs(dy)) : 1e9;
    let d = 0;
    for (;;) {
      if (nx < ny) { d = nx; nx += ddx; tx += sx; } else { d = ny; ny += ddy; ty += sy; }
      if (d >= max) return max;
      if (tx < 0 || ty < 0 || tx >= this.w || ty >= this.h || this.opaque[ty * this.w + tx]) return d;
    }
  }
  lineOfSight(ax: number, ay: number, bx: number, by: number): boolean {
    const d = Math.hypot(bx - ax, by - ay);
    return d < 1 || this.raycast(ax, ay, Math.atan2(by - ay, bx - ax), d) >= d - 0.01;
  }

  private shut(tx: number, ty: number, over: number): boolean {
    const c = this.cell(tx, ty);
    return c === WALL || c === DOOR || (c === LIFT && !(over & IN_LIFT)) || (c === STAIR && (over & NO_STAIRS) !== 0);
  }

  /** Pushes a circle out of everything solid. Returns true when it touched. */
  collide(p: Pt, r: number, over = 0): boolean {
    let hit = false;
    for (let it = 0; it < 3; it++) {
      let any = false;
      for (const c of this.colliders) {
        if (skip(c, over)) continue;
        // Landing on a low table slides him off instead of snapping.
        if (push(p, r, c, c.height === 'tall' ? 1e9 : 5)) any = true;
      }
      const x0 = toTile(p.x - r), x1 = toTile(p.x + r), y0 = toTile(p.y - r), y1 = toTile(p.y + r);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
        if (!this.shut(tx, ty, over)) continue;
        tmp.x0 = tx * TILE; tmp.y0 = ty * TILE; tmp.x1 = tmp.x0 + TILE; tmp.y1 = tmp.y0 + TILE;
        if (push(p, r, tmp, 1e9)) any = true;
      }
      if (!any) break;
      hit = true;
    }
    return hit;
  }

  circleFree(x: number, y: number, r: number, over = 0): boolean {
    for (const c of this.colliders) if (!skip(c, over) && rectDist(c, x, y) < r) return false;
    for (let ty = toTile(y - r); ty <= toTile(y + r); ty++) for (let tx = toTile(x - r); tx <= toTile(x + r); tx++) {
      if (!this.shut(tx, ty, over)) continue;
      tmp.x0 = tx * TILE; tmp.y0 = ty * TILE; tmp.x1 = tmp.x0 + TILE; tmp.y1 = tmp.y0 + TILE;
      if (rectDist(tmp, x, y) < r) return false;
    }
    return true;
  }

  /** The low piece under a point, if any (used for jumps and draw order). */
  lowAt(x: number, y: number, r: number): Collider | null {
    for (const c of this.colliders) if (c.height === 'low' && rectDist(c, x, y) < r) return c;
    return null;
  }
  /** The platform under a point. */
  platAt(x: number, y: number, margin = 0): Collider | null {
    for (const c of this.colliders) if (c.height === 'platform' && inside(c.full, x, y, margin)) return c;
    return null;
  }
  /** First platform a jump in direction (nx, ny) meets; `not` = the one he stands on. */
  platAhead(x: number, y: number, nx: number, ny: number, max: number, not: Collider | null): { c: Collider; d: number } | null {
    for (let d = 4; d <= max; d += 4) {
      const px = x + nx * d, py = y + ny * d, cell = this.cell(toTile(px), toTile(py));
      if (cell === WALL || cell === SOLID || cell >= STAIR) return null;
      const c = this.platAt(px, py);
      if (c && c !== not) return { c, d };
    }
    return null;
  }
  /** Closest place with room to stand, not through a wall. */
  freeSpot(x: number, y: number, r: number): Pt | null {
    for (let q = 6; q <= 110; q += 8) for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q;
      if (this.circleFree(px, py, r, NO_STAIRS) && this.lineOfSight(x, y, px, py)) return { x: px, y: py };
    }
    return null;
  }
}

export const DIRS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const skip = (c: Collider, over: number) => (c.height === 'low' && (over & OVER_LOW) !== 0) || (c.height === 'platform' && (over & OVER_PLAT) !== 0);
const tmp: Rect = { x0: 0, y0: 0, x1: 0, y1: 0 };

function push(p: Pt, r: number, c: Rect, cap: number): boolean {
  if (p.x + r <= c.x0 || p.x - r >= c.x1 || p.y + r <= c.y0 || p.y - r >= c.y1) return false;
  const cx = Math.max(c.x0, Math.min(p.x, c.x1)), cy = Math.max(c.y0, Math.min(p.y, c.y1));
  const dx = p.x - cx, dy = p.y - cy;
  const d2 = dx * dx + dy * dy;
  if (d2 > r * r) return false;
  if (d2 > 1e-6) {
    const d = Math.sqrt(d2), k = Math.min(r - d, cap) / d;
    if (r - d < 1e-4) return false;
    p.x += dx * k; p.y += dy * k;
    return true;
  }
  const l = p.x - c.x0, ri = c.x1 - p.x, t = p.y - c.y0, b = c.y1 - p.y;
  const m = Math.min(l, ri, t, b), s = Math.min(m + r, cap);
  if (m === l) p.x -= s; else if (m === ri) p.x += s; else if (m === t) p.y -= s; else p.y += s;
  return true;
}
