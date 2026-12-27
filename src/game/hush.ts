// The mum and the dogs are never in one room. A dog in a room she is in (or on its doorstep) is hushed: it lets go of
// him, stops barking and hunting, trots out through the nearest door (a shut one it nudges open) and sits there quietly;
// then it goes home, and it does not walk through her rooms while she is in them. No way out at all: it sits where it
// is, quiet and harmless, until there is one. A house starts that way too: dogs that live in her room wait in the next.
import { MOM } from './config';
import type { Dog } from './dog';
import { giveUp, letFall, move } from './dogs';
import { DOOR, FREE, WALL, DIRS4, centre, toTile, type House, type Pt } from './house';
import type { Mom } from './mom';
import type { Floor, World } from './world';
import { tr } from './i18n';

const roomOf = (h: House, tx: number, ty: number) => (tx < 0 || ty < 0 || tx >= h.w || ty >= h.h ? -1 : h.room[ty * h.w + tx]);
/** The rooms a doorway joins (none for a tile that is no doorway). */
function sides(h: House, tx: number, ty: number): number[] {
  if (!h.doorAt(tx, ty)) return [];
  const out: number[] = [];
  for (const [dx, dy] of DIRS4) { const r = roomOf(h, tx + dx, ty + dy); if (r >= 0 && !out.includes(r)) out.push(r); }
  return out;
}

/** The rooms she is in: one, or the two a doorway joins while she stands in it. */
export function momRooms(h: House, m: Mom) {
  const tx = toTile(m.x), ty = toTile(m.y), r = roomOf(h, tx, ty);
  if (r >= 0) { m.rooms.length = 1; m.rooms[0] = r; return; }
  const s = sides(h, tx, ty);
  if (s.length) m.rooms = s;
}

/** Is this tile hers right now: in a room she is in, or a doorway of one? */
export function hers(w: World, tx: number, ty: number): boolean {
  const m = w.momHere;
  if (!m || !m.rooms.length) return false;
  const h = w.house, r = roomOf(h, tx, ty);
  return r >= 0 ? m.rooms.includes(r) : sides(h, tx, ty).some((q) => m.rooms.includes(q));
}
/** He stands in a room of hers (not just on the doorstep): no dog starts after him there. */
export function withMum(w: World): boolean {
  const m = w.momHere, s = w.santa;
  return !!m && !w.away && m.rooms.includes(w.house.roomAt(s.x, s.y));
}
/** For a dog's way: her rooms are as good as walls. */
export const keepOut = (w: World) => (tx: number, ty: number) => (hers(w, tx, ty) ? 2e9 : 0);

/** Runs with her, every frame, on her storey (also while Santa is elsewhere). */
export function police(w: World, m: Mom, dt: number) {
  momRooms(w.house, m);
  m.shh += dt;
  for (const d of w.dogs) {
    const inside = hers(w, toTile(d.x), toTile(d.y)) || (d.state === 'door' && !!d.door && hers(w, d.door.tx, d.door.ty));
    if (!inside) continue;
    if (d.state !== 'shoo') { sendOut(w, m, d); continue; }
    // Already told: a new way out if she walked into the room it was heading for, or if there was none.
    d.shooT -= dt;
    if (d.goal ? hers(w, toTile(d.goal.x), toTile(d.goal.y)) : d.shooT <= 0) { d.goal = wayOut(w, d); d.shooT = 0.5; d.path = []; d.pathT = 0; }
  }
}

function sendOut(w: World, m: Mom, d: Dog) {
  const s = w.santa, i = s.latched.indexOf(d);
  if (i >= 0) s.latched.splice(i, 1);
  if (d.state === 'latched') { d.z = 0; d.x -= s.facing * 22; }
  letFall(w, d);
  d.piece = undefined; d.spot = undefined;
  d.set('shoo'); d.aware = 0; d.lostT = 0; d.door = null; d.siege = null; d.leap = false; d.hop = 0; d.cookie = -1; d.rest = 0; d.path = []; d.pathT = 0;
  d.goal = wayOut(w, d); d.shooT = 0.5; d.wait = MOM.sit;
  // What the player sees and hears of it (not on a storey he is not on).
  if (w.away) return;
  if (m.shh > MOM.hushGap) {
    m.shh = 0; w.sfx('mom_hush', m.x, m.y); w.fx.word(tr('word.shh'), m.x, m.y - 110, '#ffd3e4', 26);
    if (m.state === 'idle' || m.state === 'happy') m.dir = Math.atan2(d.y - m.y, d.x - m.x);
  }
  w.fx.word('...', d.x, d.y - d.b.r * 2 - 30, '#cfe3ff', 20);
}

/** The closest floor outside her rooms, a step or two past the door; through shut doors, never through locked ones. */
function wayOut(w: World, d: Dog): Pt | null {
  const h = w.house, n = h.w * h.h, seen = new Int16Array(n).fill(-1), sx = toTile(d.x), sy = toTile(d.y);
  const q: number[] = [sy * h.w + sx]; seen[q[0]] = 0;
  const taken = (tx: number, ty: number) => w.dogs.some((o) => o !== d && ((o.state === 'shoo' && o.goal && toTile(o.goal.x) === tx && toTile(o.goal.y) === ty) || (o.state !== 'shoo' && toTile(o.x) === tx && toTile(o.y) === ty)));
  let best = -1, bs = 1e9, first = -1;
  for (let k = 0; k < q.length; k++) {
    const c = q[k], cx = c % h.w, cy = (c / h.w) | 0, steps = seen[c];
    if (first >= 0 && steps > first + 3) break;
    if (h.cell(cx, cy) === FREE && roomOf(h, cx, cy) >= 0 && !hers(w, cx, cy)) {
      if (first < 0) first = steps;
      // Not on the doorstep, not on top of another dog.
      const doorstep = DIRS4.some(([dx, dy]) => roomOf(h, cx + dx, cy + dy) < 0 && h.cell(cx + dx, cy + dy) !== WALL);
      const sc = steps + (doorstep ? 4 : 0) + (taken(cx, cy) ? 8 : 0) - Math.min(steps - first, 2) * 1.5;
      if (sc < bs) { bs = sc; best = c; }
    }
    for (const [dx, dy] of DIRS4) {
      const nx = cx + dx, ny = cy + dy, ni = ny * h.w + nx, cell = h.cell(nx, ny);
      if ((cell !== FREE && cell !== DOOR) || seen[ni] >= 0) continue;
      seen[ni] = steps + 1; q.push(ni);
    }
  }
  return best < 0 ? null : { x: centre(best % h.w), y: centre((best / h.w) | 0) };
}

/** A hushed dog: out, sit a while, then home. */
export function shoo(w: World, d: Dog, dt: number) {
  if (d.goal) {
    if (move(w, d, d.goal.x, d.goal.y, Math.min(d.b.run, Math.max(d.b.walk * 2, MOM.trot)), dt)) { d.goal = null; d.wait = MOM.sit; }
    return;
  }
  move(w, d, d.x, d.y, 0, dt); // stands still
  if (hers(w, toTile(d.x), toTile(d.y))) return; // no way out yet
  d.wait -= dt;
  if (d.wait <= 0) { d.calm = MOM.shooCalm; giveUp(d); }
}

/** House start: the dogs that live in her room wait in the nearest other room (one to a tile); one with nowhere to go is not in the house tonight. */
export function clearRoom(m: Mom, f: Floor) {
  const h = f.house, room = h.roomAt(m.x, m.y), used = new Set<number>();
  momRooms(h, m);
  const near = (tx: number, ty: number) => DIRS4.some(([dx, dy]) => { const c = h.plan.grid[ty + dy]?.[tx + dx]; return c === 'S' || c === 'L' || c === 'D' || c === 'd'; });
  for (const d of f.dogs) if (roomOf(h, toTile(d.x), toTile(d.y)) !== room) used.add(toTile(d.y) * h.w + toTile(d.x));
  for (const d of [...f.dogs]) {
    d.patrol = d.patrol.filter((p) => h.roomAt(p.x, p.y) !== room);
    if (h.roomAt(d.x, d.y) !== room) continue;
    // Tiles by how far the walk is (shut doors are no obstacle here), then: not at a door or the stairs, not beside another dog.
    const n = h.w * h.h, seen = new Int16Array(n).fill(-1), q = [toTile(d.y) * h.w + toTile(d.x)]; seen[q[0]] = 0;
    let best = -1, bs = 1e9;
    for (let k = 0; k < q.length; k++) {
      const c = q[k], cx = c % h.w, cy = (c / h.w) | 0;
      if (h.cell(cx, cy) === FREE && roomOf(h, cx, cy) >= 0 && roomOf(h, cx, cy) !== room && !used.has(c)) {
        const crowd = DIRS4.some(([dx, dy]) => used.has((cy + dy) * h.w + cx + dx));
        const sc = seen[c] + (near(cx, cy) ? 12 : 0) + (crowd ? 5 : 0);
        if (sc < bs) { bs = sc; best = c; }
      }
      for (const [dx, dy] of DIRS4) {
        const nx = cx + dx, ny = cy + dy, ni = ny * h.w + nx, cell = h.cell(nx, ny);
        if ((cell !== FREE && cell !== DOOR) || seen[ni] >= 0) continue;
        seen[ni] = seen[c] + 1; q.push(ni);
      }
    }
    if (best < 0) { f.dogs.splice(f.dogs.indexOf(d), 1); continue; }
    used.add(best);
    d.x = centre(best % h.w); d.y = centre((best / h.w) | 0); d.home = { x: d.x, y: d.y };
    if (d.patrol.length) { d.dir = Math.atan2(d.patrol[0].y - d.y, d.patrol[0].x - d.x); d.look = d.dir; }
  }
}
