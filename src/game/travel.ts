// Changing storeys: stairs and ladders by walking on to them, the lift by choosing a storey.
import { TILE, type StoreyPos } from '../types';
import { audio } from '../audio';
import { DOOR, TRAVEL } from './config';
import type { Dog } from './dog';
import { centre, toTile } from './house';
import type { Controls } from './input';
import { setAnim, updateSanta } from './santa';
import { momGivesUp } from './mom';
import { leaveBehind, listen, updateDogs } from './dogs';
import { clamp, lerp, smooth } from './util';
import type { World } from './world';
import { tr } from './i18n';

export interface Trip {
  kind: 'stairs' | 'ladder' | 'lift';
  t: number;
  from: StoreyPos; to: StoreyPos;
  swapped: boolean;
  /** Lift only. */
  phase: 'close' | 'move' | 'open';
  /** Where he stood when he stepped on the stairs. */
  x: number; y: number;
  /** Bites and latches when the lift doors started to close. */
  hits: number;
  /** Next time the motor sound is due. */
  hum: number;
}

/** Walking on to a stair tile starts the trip. After arriving, the stairs stay shut
 *  until the stick is released or turned, so a thumb that keeps pushing does not
 *  send him straight back. */
export function checkStairs(w: World, c: Controls) {
  const s = w.santa, tx = toTile(s.x), ty = toTile(s.y), mag = Math.hypot(c.x, c.y);
  if (w.stairLock && (mag < 0.12 || (c.x * w.stairDir.x + c.y * w.stairDir.y) / mag < 0.4)) w.stairLock = false;
  if (w.house.plan.grid[ty]?.[tx] !== 'S') return;
  if (w.stairLock || w.trip || s.push || w.held || s.airT >= 0 || s.on) return;
  const here = (p: StoreyPos) => p.storey === w.storey && p.tx === tx && p.ty === ty;
  const l = w.level.links.find((k) => here(k.a) || here(k.b));
  if (!l) return;
  const [from, to] = here(l.a) ? [l.a, l.b] : [l.b, l.a];
  w.trip = { kind: l.kind, t: 0, from, to, swapped: false, phase: 'close', x: s.x, y: s.y, hits: 0, hum: 0 };
  w.rules?.leaves(to);
  w.stairDir = mag > 0.12 ? { x: c.x / mag, y: c.y / mag } : { x: s.lx, y: s.ly };
  w.sfx(l.kind === 'ladder' ? 'ladder_climb' : 'stairs_steps', s.x, s.y, s.sneaking ? 0.4 : 0.9);
}

/** Stops of the lift Santa stands in, lowest storey first. */
export function liftStops(w: World): StoreyPos[] {
  const tx = toTile(w.santa.x), ty = toTile(w.santa.y);
  const e = w.level.elevators?.find((v) => v.stops.some((p) => p.storey === w.storey && p.tx === tx && p.ty === ty));
  return e ? [...e.stops].sort((a, b) => a.storey - b.storey) : [];
}

export function rideTo(w: World, storey: number) {
  const stops = liftStops(w), to = stops.find((p) => p.storey === storey), from = stops.find((p) => p.storey === w.storey);
  w.liftPanel = false;
  if (!to || !from || to === from || w.trip || w.phase !== 'play') return;
  w.trip = { kind: 'lift', t: 0, from, to, swapped: false, phase: 'close', x: w.santa.x, y: w.santa.y, hits: w.bites + w.latches + w.grabs, hum: 0 };
  // A dog that slipped in is shooed out before the doors close.
  for (const d of w.dogs) if (d.state !== 'latched' && toTile(d.x) === from.tx && toTile(d.y) === from.ty) { d.x = centre(from.tx) + (d.id % 2 ? 14 : -14); d.y = (from.ty + 1) * TILE + d.b.r + 2; d.hop = 0.42; }
  w.sfx('door_slide', w.santa.x, w.santa.y, 0.6);
}

/** The storey the lift display shows. */
export function liftLabel(w: World): string {
  const t = w.trip;
  if (t?.kind !== 'lift') return w.plan.name;
  const k = t.phase === 'close' ? 0 : t.phase === 'open' ? 1 : clamp(t.t / moveTime(t), 0, 1);
  return w.level.storeys[Math.round(lerp(t.from.storey, t.to.storey, k))].name;
}
const moveTime = (t: Trip) => TRAVEL.perStorey * Math.abs(t.to.storey - t.from.storey);

/** Runs instead of the normal play update while Santa is under way. */
export function updateTrip(w: World, c: Controls, dt: number) {
  const t = w.trip!, s = w.santa;
  t.t += dt;
  if (t.kind === 'lift') { lift(w, t, c, dt); return; }
  const half = TRAVEL.stairs / 2, up = t.to.storey > t.from.storey;
  setAnim(s, t.kind === 'ladder' ? 'climb' : 'walk'); s.animT += dt;
  s.vx = 0; s.vy = -140; // legs keep moving
  if (!t.swapped) {
    const [ex, ey] = w.house.exitDir(t.from.tx, t.from.ty), k = smooth(t.t / half);
    s.x = lerp(t.x, centre(t.from.tx) - ex * 14, k); s.y = lerp(t.y, centre(t.from.ty) - ey * 14, k);
    s.z = up ? 34 * k : -10 * k; s.away = ey > 0;
    w.dark = k;
    updateDogs(w, dt);
    if (t.t < half) return;
    changeStorey(w, t.to);
    t.swapped = true;
  }
  const [ex, ey] = w.house.exitDir(t.to.tx, t.to.ty), k = smooth((t.t - half) / half);
  s.x = centre(t.to.tx) + ex * TILE * 0.82 * k; s.y = centre(t.to.ty) + ey * TILE * 0.82 * k;
  s.z = up ? -10 * (1 - k) : 34 * (1 - k); s.away = ey < 0; if (ex) s.facing = ex > 0 ? 1 : -1;
  w.dark = 1 - k;
  updateDogs(w, dt);
  if (k < 1) return;
  s.z = 0; s.vx = s.vy = 0; s.lx = ex; s.ly = ey; s.inv = Math.max(s.inv, TRAVEL.grace); w.dark = 0; w.trip = null; w.stairLock = true;
}

function lift(w: World, t: Trip, c: Controls, dt: number) {
  const s = w.santa, stop = t.swapped ? t.to : t.from;
  // He can still jump in there (a latched dog rides along), but not walk out.
  const jump: Controls = { x: 0, y: 0, jumpPressed: c.jumpPressed, usePressed: false };
  updateSanta(w, jump, dt);
  s.x = clamp(s.x, stop.tx * TILE + 24, stop.tx * TILE + 40); s.y = clamp(s.y, stop.ty * TILE + 26, stop.ty * TILE + 46);
  updateDogs(w, dt);
  for (const d of w.dogs) if (d.inLift) { d.x = clamp(d.x, stop.tx * TILE + 14, stop.tx * TILE + 50); d.y = clamp(d.y, stop.ty * TILE + 14, stop.ty * TILE + 52); }
  if (w.trip !== t) return; // caught
  if (t.phase === 'close') {
    // Bitten in the doorway: the doors open again.
    if (w.bites + w.latches + w.grabs > t.hits) { w.trip = null; w.say(tr('say.liftOpen')); return; }
    if (t.t < DOOR.liftTime + 0.1) return;
    t.phase = 'move'; t.t = 0; t.hum = 0;
    return;
  }
  const T = moveTime(t);
  if (t.phase === 'move') {
    // The sound does not loop by itself.
    if (t.t >= t.hum && t.t < T - 0.4) { t.hum += 1.1; audio.play('elevator_move', { volume: 0.7 }); }
    if (!t.swapped) {
      w.dark = smooth((t.t - T / 2 + 0.22) / 0.2);
      if (t.t >= T / 2) { changeStorey(w, t.to); t.swapped = true; }
    } else w.dark = 1 - smooth((t.t - T / 2) / 0.25);
    if (t.t < T) return;
    w.dark = 0; t.phase = 'open'; t.t = 0;
    audio.play('elevator_ding', { volume: 0.8 });
    listen(w, centre(t.to.tx), centre(t.to.ty), 6, 0.55);
    return;
  }
  if (t.t < DOOR.liftTime) return;
  for (const d of w.dogs) d.inLift = false;
  s.inv = Math.max(s.inv, 0.3); s.lx = 0; s.ly = 1;
  w.trip = null;
}

/** Santa, whatever hangs on him and whoever is in the cabin arrive on another storey. */
function changeStorey(w: World, to: StoreyPos) {
  const s = w.santa, old = w.floors[w.storey], t = w.trip!;
  const along = old.dogs.filter((d) => d.state === 'latched' || d.inLift);
  const chased = old.dogs.some((d) => d.hunting) || along.length > 0;
  old.dogs = old.dogs.filter((d) => !along.includes(d));
  for (const d of old.dogs) leaveBehind(w, d, t.from);
  const [fx, fy] = w.house.exitDir(t.from.tx, t.from.ty);
  if (w.momHere) momGivesUp(w, { x: centre(t.from.tx) + fx * TILE, y: centre(t.from.ty) + fy * TILE });
  const ox = s.x - centre(t.from.tx), oy = s.y - centre(t.from.ty);
  w.fx.clear();
  w.storey = to.storey;
  w.rules?.arrives(to);
  s.x = centre(to.tx) + ox; s.y = centre(to.ty) + oy; s.target = null; s.targetOn = null; s.aimed = null;
  const [ex, ey] = w.house.exitDir(to.tx, to.ty);
  for (const d of along) moveIn(w, d, to, centre(to.tx) + ex * TILE, centre(to.ty) + ey * TILE);
  for (const l of w.house.lifts) { l.open = 0; l.want = false; }
  w.house.refresh();
  w.perchT = 0; w.usable = null; w.placeP = 0; w.atTree = false;
  // The racket below or above does not go unnoticed.
  if (chased) listen(w, s.x, s.y, 6, 0.6);
}

/** A dog that came along lives here from now on. */
function moveIn(w: World, d: Dog, to: StoreyPos, hx: number, hy: number) {
  w.floors[w.storey].dogs.push(d);
  d.storey = to.storey; d.home = { x: hx, y: hy }; d.patrol = []; d.x = w.santa.x; d.y = w.santa.y; d.path = []; d.goal = null; d.cookie = -1;
}
