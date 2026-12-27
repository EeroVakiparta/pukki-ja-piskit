// Doors, the lift's sliding doors, and what the USE button would do right now.
import { TILE, type SfxId } from '../types';
import { DOOR, SANTA } from './config';
import { centre, toTile, rectDist, type Door, type House, type Lift, type Pt, type Rect } from './house';
import type { Zone } from './lights';
import type { Thing } from './rules';
import type { World } from './world';
import { tr } from './i18n';

export type Usable = { kind: 'door'; door: Door } | { kind: 'lift'; lift: Lift } | { kind: 'light'; zone: Zone; at: { tx: number; ty: number } } | Thing;
export const tileRect = (t: { tx: number; ty: number }): Rect => ({ x0: t.tx * TILE, y0: t.ty * TILE, x1: (t.tx + 1) * TILE, y1: (t.ty + 1) * TILE });
export const slides = (w: World) => w.level.country === 'japan';

export function setDoor(w: World, o: Door, open: boolean, how: 'normal' | 'quiet' | 'bang') {
  if (o.want === open || (o.locked && open)) return;
  o.want = open; o.queue = 0; o.rate = how === 'bang' ? 7 : 1 / DOOR.time;
  const id: SfxId = slides(w) ? 'door_slide' : open ? 'door_open' : 'door_close';
  const c = tileRect(o);
  w.sfx(id, (c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, how === 'quiet' ? 0.35 : how === 'bang' ? 1 : 0.8);
  if (how === 'bang') { w.fx.shake = Math.max(w.fx.shake, 0.35); w.fx.dust((c.x0 + c.x1) / 2, c.y1 - 8, 8, 90); }
}

/** Somebody whose middle is in the doorway stops it from closing. */
function blocked(w: World, o: Door): boolean {
  const r = tileRect(o), s = w.santa;
  return rectDist(r, s.x, s.y) < SANTA.r - 9 || w.dogs.some((d) => d.state !== 'latched' && rectDist(r, d.x, d.y) < 2) || (!!w.momHere && rectDist(r, w.momHere.x, w.momHere.y) < 2)
    || !!w.rules?.bodies.some((b) => rectDist(r, b.x, b.y) < 2);
}

export function updateDoors(w: World, dt: number) {
  const H = w.house, s = w.santa;
  for (const o of H.doors) {
    o.shake = Math.max(0, o.shake - 3.5 * dt);
    if (o.queue > 0) {
      o.queue -= dt;
      if (!blocked(w, o)) setDoor(w, o, false, s.sneaking ? 'quiet' : 'normal');
      else if (o.queue <= 0) { o.queue = 0; o.shake = 0.6; w.sfx('door_locked_thud', (o.tx + 0.5) * TILE, (o.ty + 0.5) * TILE, 0.6); }
    }
    const t = o.want ? 1 : 0;
    if (o.open === t) continue;
    const was = o.open >= 0.5;
    o.open = o.want ? Math.min(1, o.open + o.rate * dt) : Math.max(0, o.open - o.rate * dt);
    if (was !== o.open >= 0.5) {
      if (was && blocked(w, o)) { o.open = 0.5; o.want = true; w.sfx('door_locked_thud', s.x, s.y, 0.6); }
      H.refresh();
    }
  }
  for (const l of H.lifts) {
    const riding = w.trip?.kind === 'lift' && w.trip.phase !== 'open';
    const near = !riding && w.phase === 'play' && rectDist(tileRect(l), s.x, s.y) < DOOR.liftNear;
    if (near !== l.want) { l.want = near; w.sfx('door_slide', (l.tx + 0.5) * TILE, (l.ty + 0.5) * TILE, 0.35, 0.3); }
    const t = l.want ? 1 : 0;
    if (l.open === t) continue;
    const was = l.open >= 0.35;
    l.open = l.want ? Math.min(1, l.open + dt / DOOR.liftTime) : Math.max(0, l.open - dt / DOOR.liftTime);
    if (was !== l.open >= 0.35) H.refresh();
  }
}

/** Up to the edge of the tile: what stands on it may be tall itself. */
function seesTile(H: House, s: Pt, r: Rect): boolean {
  const x = Math.max(r.x0, Math.min(s.x, r.x1)), y = Math.max(r.y0, Math.min(s.y, r.y1)), d = Math.hypot(x - s.x, y - s.y);
  return d < 3 || H.lineOfSight(s.x, s.y, x + ((s.x - x) / d) * 2, y + ((s.y - y) / d) * 2);
}

/** The thing the USE button acts on: the lift he stands in, else the nearest door, in front first. */
export function findUsable(w: World): Usable | null {
  const s = w.santa, H = w.house;
  if (w.phase !== 'play' || w.trip || w.held || s.push || s.airT >= 0 || s.on) return null;
  const lift = H.liftAt(toTile(s.x), toTile(s.y));
  if (lift) return { kind: 'lift', lift };
  let best: Door | null = null, bs = 1e9;
  for (const o of H.doors) {
    const r = tileRect(o), d = rectDist(r, s.x, s.y);
    if (d > DOOR.reach) continue;
    const cx = (r.x0 + r.x1) / 2 - s.x, cy = (r.y0 + r.y1) / 2 - s.y;
    if (d > 0 && Math.abs(o.axis === 'h' ? cx : cy) > 40) continue; // beside the wall, not in front of the door
    const facing = (cx * s.lx + cy * s.ly) / (Math.hypot(cx, cy) || 1);
    const score = d + (d > 0 && facing < 0 ? 60 : 0) - facing * 12;
    if (score < bs) { bs = score; best = o; }
  }
  let other: Usable | null = null;
  const lamps = (w.lights?.here ?? []).map((zone): Usable => ({ kind: 'light', zone, at: zone.at }));
  for (const u of [...lamps, ...(w.rules?.things ?? [])]) {
    if (u.kind !== 'light' && u.kind !== 'thing') continue;
    const r = tileRect(u.at), d = rectDist(r, s.x, s.y);
    if (d > DOOR.reach - 12 || !seesTile(H, s, r)) continue;
    const cx = (r.x0 + r.x1) / 2 - s.x, cy = r.y0 - s.y, score = d - ((cx * s.lx + cy * s.ly) / (Math.hypot(cx, cy) || 1)) * 12;
    if (score < bs) { bs = score; other = u; }
  }
  return other ?? (best && { kind: 'door', door: best });
}

export function use(w: World) {
  const u = w.usable;
  if (!u) return;
  if (u.kind === 'lift') { w.liftPanel = !w.liftPanel; return; }
  if (u.kind === 'light') { w.lights!.toggle(u.zone); return; }
  if (u.kind === 'thing') { u.use(); return; }
  if (w.rules?.usesDoor(u.door)) return;
  if (u.door.locked) {
    const o = u.door;
    o.shake = 1; w.sfx('door_locked_thud', centre(o.tx), centre(o.ty)); w.say(w.rules?.lockedLine(o) ?? tr('say.locked'));
    return;
  }
  const o = u.door, quiet = w.santa.sneaking || Math.hypot(w.santa.vx, w.santa.vy) < 12;
  if (!o.want) { setDoor(w, o, true, quiet ? 'quiet' : 'normal'); }
  else if (o.queue > 0) o.queue = 0;
  else o.queue = DOOR.queue; // shuts at once, or as soon as he is through
  w.noise = Math.max(w.noise, quiet ? DOOR.quietNoise : DOOR.noise);
}
