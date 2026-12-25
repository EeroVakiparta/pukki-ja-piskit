// Geometry of one storey: tiles, colliders, doors, rooms, line of sight.
import { ENTRY, FURNITURE_HEIGHT, TILE, type EntryStyle, type FurnitureDef, type FurnitureKind, type LevelDef, type StoreyDef } from '../types';

/** Tile kinds. DOOR and LIFT are only there while shut: open ones are FREE. */
export const FREE = 0, WALL = 1, SOLID = 2, LOW = 3, PLAT = 4, STAIR = 5, DOOR = 6, LIFT = 7;
/** Bits for collide(): what the body passes over. */
export const OVER_LOW = 1, OVER_PLAT = 2;
/** ...what it may not enter (dogs: stairs), and riding inside a shut lift. */
export const NO_STAIRS = 4, IN_LIFT = 8;

export interface Rect { x0: number; y0: number; x1: number; y1: number }
export interface Collider extends Rect {
  height: 'low' | 'platform' | 'tall'; f: FurnitureDef;
  /** Whole slot on the tile grid. The collider itself is the part of it that the piece really fills. */
  full: Rect;
  /** Where somebody can stand on a platform: what is seen of it from above. The same as `full` for a piece that fills its slot. */
  top: Rect;
}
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

// ---- What is solid inside a slot --------------------------------------------------------------------------
// A piece does not always fill its tiles: a lamp is a pole, a bed is shorter than three tiles, and in 3D whatever
// has a wall behind it stands in the gap that the thin walls leave. The box follows what is seen, so that nobody
// bumps into air. The tile grid (cells, opaque) stays whole slots: path-finding and sight lines do not change.

/** true: the boxes follow the 3D models (pukki-ja-piskit-3d). false: the drawn game, whose pictures fill their
 *  tiles, so only the thin pieces get a smaller box. The one line that differs between the two repos. */
const MODELS_3D = false;
/** How far the box stands in from its slot, world units: [each side, back, front] in the piece's own frame. Measured
 *  in 3D on every house (the smallest gap any model of the kind leaves, less about 3 of give); 6 all round for the rest. */
const SAME: readonly [number, number, number] = [6, 6, 6];
const HUG: Partial<Record<FurnitureKind, readonly [number, number, number]>> = MODELS_3D ? {
  lamp: [16, 16, 16], plant: [14, 14, 14], watertank: [12, 12, 12], scooter: [16, 14, 10],
  bookshelf: [6, 6, 40], cabinet: [6, 6, 12], kitchen: [6, 6, 22],
  bed: [14, 6, 54], bench: [6, 6, 24], sofa: [6, 6, 14],
  coffeetable: [6, 6, 14], toybox: [6, 14, 14], laundry: [10, 14, 14],
} : { lamp: [16, 16, 16], plant: [14, 14, 14] };
/** In 3D a piece with a whole wall behind it is moved back into the gap in front of the thin wall (src/three/house.ts, `push`). */
const PUSH_TALL = MODELS_3D ? 22 : 0, PUSH = MODELS_3D ? 11 : 0;
/** The most a box gives way at the front. Tall: he is never more than half a tile from floor a dog can walk to.
 *  Platform: the middle of every tile of the slot stays on top of it, for whoever thinks in tiles (the cat). */
const DEEPEST = { tall: 48, platform: 31, low: 48 } as const;

/** Null: the whole slot less 6, wherever it stands. */
function hugOf(level: LevelDef, f: FurnitureDef, island: boolean): readonly [number, number, number] | null {
  // Wider than their slot at the front: the leafy plants of Vietnam, a kitchen-island table with its stools.
  if (f.kind === 'table' || (f.kind === 'plant' && level.country === 'vietnam')) return null;
  // Other looks of the same kind are bigger: the office and building site of Die Hard, hedges and every other
  // variant, a futon, the sauna benches of Finland, a kitchen island.
  if (f.variant || level.id.startsWith('diehard')) return SAME;
  if (MODELS_3D && ((f.kind === 'bed' && level.country === 'japan') || (f.kind === 'bench' && level.country === 'finland') || (f.kind === 'kitchen' && island))) return SAME;
  return HUG[f.kind] ?? SAME;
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
    }
    // The boxes come after the grid: each one looks at the tiles around its slot.
    for (const f of this.plan.furniture) if (!isDecor(f)) this.colliders.push(this.solid(level, f));
    this.tree = tree; this.fireplace = fire;
    this.entry = (Object.keys(ENTRY) as EntryStyle[]).find((k) => ENTRY[k] === (fireDef?.variant ?? 0)) ?? 'fireplace';
    this.floodRooms();
    this.refresh();
    if (fireDef) this.spawn = this.findSpawn(fireDef);
    this.floodReachable();
  }

  /** The box of a piece inside its slot, and the top of it that can be stood on. */
  private solid(level: LevelDef, f: FurnitureDef): Collider {
    const full = { x0: f.tx * TILE, y0: f.ty * TILE, x1: (f.tx + f.w) * TILE, y1: (f.ty + f.h) * TILE }, height = FURNITURE_HEIGHT[f.kind] as Collider['height'];
    if (f.kind === 'fireplace') return { ...full, height, f, full, top: full };
    // A piece that closes a gap keeps its whole slot, as before, so the gap stays shut.
    const whole: Collider = { x0: full.x0 + 6, y0: full.y0 + 6, x1: full.x1 - 6, y1: full.y1 - 6, height, f, full, top: full };
    if (this.plugs(f)) return whole;
    // Its back is the side with the most wall behind it: the same choice as the 3D renderer makes.
    const wall = (x: number, y: number) => { const c = this.plan.grid[y]?.[x]; return c === '#' || c === 'W'; };
    const cover = (dx: number, dy: number) => {
      let n = 0, len = 0;
      if (dy) for (let x = f.tx; x < f.tx + f.w; x++, len++) n += wall(x, dy < 0 ? f.ty - 1 : f.ty + f.h) ? 1 : 0;
      else for (let y = f.ty; y < f.ty + f.h; y++, len++) n += wall(dx < 0 ? f.tx - 1 : f.tx + f.w, y) ? 1 : 0;
      return n / len;
    };
    const natWide = f.kind !== 'bed', wide = f.w >= f.h;
    const sides: Array<[number, number]> = f.w === f.h ? [[0, -1], [-1, 0], [1, 0], [0, 1]] : natWide === wide ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]];
    let best = sides[0], bc = -1;
    for (const s of sides) { const c = cover(s[0], s[1]); if (c > bc + 0.01) { bc = c; best = s; } }
    const hug = hugOf(level, f, bc < 0.5);
    if (!hug) return whole;
    const [side, b0, f0] = hug;
    const push = bc > 0.99 && f.kind !== 'tree' ? (height === 'tall' ? PUSH_TALL : PUSH) : 0;
    const back = Math.max(0, b0 - push), front = Math.min(DEEPEST[height], f0 + push);
    // [left, top, right, bottom]
    const i = best[1] < 0 ? [side, back, side, front] : best[1] > 0 ? [side, front, side, back] : best[0] < 0 ? [back, side, front, side] : [front, side, back, side];
    const g = i.map((v) => Math.max(0, v - 6));
    return {
      x0: full.x0 + i[0], y0: full.y0 + i[1], x1: full.x1 - i[2], y1: full.y1 - i[3], height, f, full,
      top: { x0: full.x0 + g[0], y0: full.y0 + g[1], x1: full.x1 - g[2], y1: full.y1 - g[3] },
    };
  }

  /** Does the piece stand in a gap? True when the floor tiles around its slot do not hang together without it: then
   *  a smaller box would let him squeeze past, into a corner or along a way that the furniture shuts. */
  private plugs(f: FurnitureDef): boolean {
    const x0 = f.tx - 1, y0 = f.ty - 1, w = f.w + 2, h = f.h + 2, ring: number[] = [];
    const open = (x: number, y: number) => {
      if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h || (x >= f.tx && x < f.tx + f.w && y >= f.ty && y < f.ty + f.h)) return false;
      const c = this.cell(x, y);
      return c === FREE || c >= STAIR;
    };
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (open(x, y)) ring.push((y - y0) * w + x - x0);
    if (ring.length < 2) return false;
    const seen = new Set<number>([ring[0]]), q = [ring[0]];
    while (q.length) {
      const k = q.pop()!, x = x0 + (k % w), y = y0 + ((k / w) | 0);
      for (const [dx, dy] of DIRS4) { const n = (y + dy - y0) * w + x + dx - x0; if (open(x + dx, y + dy) && !seen.has(n)) { seen.add(n); q.push(n); } }
    }
    return seen.size < ring.length;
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
  raycast(x: number, y: number, ang: number, max: number, through = -1): number {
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
      if (tx < 0 || ty < 0 || tx >= this.w || ty >= this.h || (this.opaque[ty * this.w + tx] && ty * this.w + tx !== through)) return d;
    }
  }
  lineOfSight(ax: number, ay: number, bx: number, by: number): boolean {
    const d = Math.hypot(bx - ax, by - ay);
    if (d < 1) return true;
    // Somebody in the free part of a tall piece's slot (in front of a bookshelf that stands back against the wall) is
    // not hidden by that tile itself. A point inside the box, such as the middle of the tree, stays out of sight.
    const tx = toTile(bx), ty = toTile(by);
    const own = this.cell(tx, ty) === SOLID && !this.colliders.some((c) => c.height === 'tall' && inside(c, bx, by)) ? ty * this.w + tx : -1;
    return this.raycast(ax, ay, Math.atan2(by - ay, bx - ax), d, own) >= d - 0.01;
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
    for (const c of this.colliders) if (c.height === 'platform' && inside(c.top, x, y, margin)) return c;
    return null;
  }
  /** First platform a jump in direction (nx, ny) meets; `not` = the one he stands on. */
  platAhead(x: number, y: number, nx: number, ny: number, max: number, not: Collider | null): { c: Collider; d: number } | null {
    const ox = toTile(x), oy = toTile(y);
    for (let d = 4; d <= max; d += 4) {
      const px = x + nx * d, py = y + ny * d, tx = toTile(px), ty = toTile(py), cell = this.cell(tx, ty);
      // A tall piece is in the way, except the one in whose slot he stands himself.
      if (cell === WALL || (cell === SOLID && (tx !== ox || ty !== oy)) || cell >= STAIR) return null;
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
