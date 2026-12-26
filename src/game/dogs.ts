// Dog brains: senses, state machine, breed tricks.
import { PLATFORM_Z, TILE, type LatchSpot, type StoreyPos } from '../types';
import { AKITA_LEASH, DOOR, FAR, TRAVEL, BULLDOG, LABRADOR_COOKIE, LATCH, LEAPERS, MAX_ATTACKERS, PAWS, PERCH, SANTA, SPOT_CLOTHING, TROPHY, TUMBLE, WAKE, YAP, barkSfx, growlSfx } from './config';
import type { Dog } from './dog';
import { setDoor, tileRect } from './doors';
import { rouse } from './far';
import { hearYaps, updateMom } from './mom';
import { keepOut, shoo, withMum } from './hush';
import { DOOR as SHUT, IN_LIFT, NO_STAIRS, OVER_LOW, OVER_PLAT, centre, rectDist, toTile } from './house';
import { findPath, lineWalkable, smoothPath } from './pathfinding';
import { biteSanta } from './santa';
import { angDiff, clamp, damp, pick, rand, turnTo } from './util';
import type { World } from './world';

const jumpsLow = (d: Dog) => d.def.breed === 'ridgeback';
export const bodyR = (d: Dog) => Math.min(d.b.r, 22);
/** What this dog's body may pass over right now. */
export const over = (d: Dog) => NO_STAIRS | (d.inLift ? IN_LIFT : 0) | (jumpsLow(d) ? OVER_LOW : 0) | (d.up || (d.state === 'tumble' && d.z > 6) ? OVER_PLAT | OVER_LOW : 0);
export const isHeavyLatcher = (d: Dog) => d.b.size !== 'small';

export function updateDogs(w: World, dt: number) {
  w.attackers = 0;
  for (const d of w.dogs) if (d.attacking) w.attackers++;
  for (const d of w.dogs) updateDog(w, d, dt);
  separate(w);
  updateMom(w, dt);
  w.lights?.update(dt); w.rules?.update(dt);
}

/** A crash in the house (Grinch night): up at once, and off to where it came from. */
export function comeRunning(w: World, d: Dog, at: { x: number; y: number }) {
  if (d.hunting || d.state === 'yap' || d.state === 'tumble' || d.state === 'trophy') return;
  d.lastSeen.x = at.x; d.lastSeen.y = at.y; d.calm = 0; d.goal = null; d.path = []; d.roused = FAR.roused;
  if (w.away) { d.set('idle'); d.wait = 1; return; }
  startAlert(w, d);
}

function updateDog(w: World, d: Dog, dt: number) {
  d.t += dt; d.animT += dt;
  d.cd -= dt; d.barkT -= dt; d.calm -= dt; d.roused -= dt; d.puzzled -= dt;
  d.moving = false; d.speed = 0;
  sense(w, d, dt);
  const s = w.santa;
  const dist = Math.hypot(s.x - d.x, s.y - d.y);
  if (d.b.attack === 'bark' && d.state === 'chase') d.set('yap');

  switch (d.state) {
    case 'sleep':
      if (dist < 5 * TILE) w.sfx('snore', d.x, d.y, 0.5, 3.2);
      notice(w, d, dt, dist);
      break;
    case 'idle': idle(w, d, dt); notice(w, d, dt, dist); break;
    case 'return':
      returnHome(w, d, dt);
      notice(w, d, dt, dist);
      break;
    case 'door': door(w, d, dt); break;
    case 'foot':
      foot(w, d, dt);
      if (d.sees || d.hears) { d.set('chase'); d.lostT = 0; d.goal = null; }
      break;
    case 'alert': alert(w, d, dt); break;
    case 'chase': chase(w, d, dt, dist); break;
    case 'yap': yap(w, d, dt, dist); break;
    case 'windup': windup(w, d, dt, dist); break;
    case 'lunge': lunge(w, d, dt); break;
    case 'recover':
      brake(d, dt);
      if (d.t > (isHeavyLatcher(d) ? 0.7 : 0.5)) d.set('chase');
      break;
    case 'latched': hang(w, d, dt); break;
    case 'scramble': scramble(w, d, dt); break;
    case 'mount': mount(w, d, dt); break;
    case 'paws': paws(w, d, dt, dist); break;
    case 'tumble':
      d.x += d.vx * dt; d.y += d.vy * dt;
      d.vx *= Math.exp(-3.2 * dt); d.vy *= Math.exp(-3.2 * dt);
      const g = d.up && w.house.platAt(d.x, d.y) ? PLATFORM_Z : 0;
      if (!g) d.up = false;
      if (d.z > g || d.vz > 0) { d.vz -= 900 * dt; d.z = Math.max(g, d.z + d.vz * dt); if (d.z === g) { w.fx.dust(d.x, d.y, 4); d.vz = d.vz < -140 ? -d.vz * 0.4 : 0; } }
      if (d.t > TUMBLE) { d.z = g; d.cd = 0.6; d.set('chase'); d.lostT = 0; }
      break;
    case 'trophy':
      if (!d.goal || move(w, d, d.goal.x, d.goal.y, d.b.run * 0.95, dt)) d.goal = null;
      if (d.t > TROPHY) dropTrophy(w, d);
      break;
    case 'fetch': fetch(w, d, dt); break;
    case 'shoo': shoo(w, d, dt); break;
    case 'eat':
      brake(d, dt);
      if (Math.random() < dt * 6) w.fx.dust(d.x + d.facing * 14, d.y, 1, 20);
      if (d.t > 3.5) { d.calm = 2.5; giveUp(d); }
      break;
    case 'search':
      if (d.t < 2 && !move(w, d, d.lastSeen.x, d.lastSeen.y, d.b.walk * 1.6, dt)) { /* walking over */ }
      else { brake(d, dt); d.dir += Math.sin(d.t * 4) * 2.4 * dt; }
      if (d.sees || d.hears) { d.set('chase'); d.lostT = 0; }
      else if (d.t > 3.2) giveUp(d);
      break;
  }

  if (d.state !== 'latched') {
    w.house.collide(d, bodyR(d), over(d));
    if (d.state !== 'tumble' && d.state !== 'lunge' && d.state !== 'mount') {
      if (d.up && !w.house.platAt(d.x, d.y)) d.up = false; // stepped off the edge
      const low = jumpsLow(d) && w.house.lowAt(d.x, d.y, 16), goal = d.up ? PLATFORM_Z : low ? 34 : 0;
      d.z += (goal - d.z) * damp(low ? 16 : 12, dt);
      if (Math.abs(d.z - goal) < 0.5) d.z = goal;
      if (d.hop > 0) { d.hop -= dt; d.z = Math.max(d.z, goal + Math.sin(clamp(d.hop / 0.42, 0, 1) * Math.PI) * 19); }
    }
  }
  if (d.state !== 'sleep' && d.state !== 'tumble' && Math.abs(Math.cos(d.dir)) > 0.2) d.facing = Math.cos(d.dir) > 0 ? 1 : -1;
}

// ------------------------------------------------------------- Senses ----

function sense(w: World, d: Dog, dt: number) {
  const s = w.santa;
  const dx = s.x - d.x, dy = s.y - d.y, dist = Math.hypot(dx, dy);
  d.senseT -= dt;
  if (d.senseT <= 0) { d.senseT = 0.07; d.los = dist < 9 * TILE && w.house.lineOfSight(d.x, d.y, s.x, s.y); }
  const hot = d.hunting || d.state === 'search' || d.state === 'yap';
  d.sees = d.state !== 'sleep' && d.los && dist < d.b.see * TILE * (hot ? 1.3 : 1) &&
    (hot || dist < 44 || Math.abs(angDiff(Math.atan2(dy, dx), d.dir)) < (d.b.fov * Math.PI) / 360);
  const same = d.los || w.house.sameRoom(d.x, d.y, s.x, s.y);
  d.hears = dist < d.b.hear * TILE * w.noise * (same ? 1 : w.house.connected(d.x, d.y, s.x, s.y) ? 0.5 : 0.22);
  if (w.hidden) { d.sees = d.hears = d.los = false; return; }
  if (w.phase !== 'play' || w.time < 1.2) d.sees = d.hears = false;
  if (d.sees || d.hears) { d.lastSeen.x = s.x; d.lastSeen.y = s.y; d.lostT = 0; } else d.lostT += dt;
  d.quietT = d.sees ? 0 : d.quietT + dt;
}

/** Fills the awareness meter while calm; at 1 the dog has spotted Santa. */
function notice(w: World, d: Dog, dt: number, dist: number) {
  if (d.calm > 0) return;
  // He is in the room with the mum: no dog starts after him there.
  if (withMum(w)) { d.aware = Math.max(0, d.aware - 0.35 * dt); return; }
  const near = 1 - clamp(dist / (d.b.see * TILE), 0, 1);
  let up = 0;
  if (d.state === 'sleep') {
    if (d.hears) up = (0.9 + 1.6 * (1 - clamp(dist / (d.b.hear * TILE), 0, 1))) * WAKE.rate;
    if (dist < d.b.r + SANTA.r && w.santa.airT < 0 && !w.santa.on && w.phase === 'play') up = 9;
    if (!d.hears && dist < 2.4 * TILE && w.santa.sneaking) w.sfx('santa_shh', w.santa.x, w.santa.y, 0.6, 14);
  } else {
    if (d.sees) up = 1.1 + 3.4 * near;
    else if (d.hears) up = 1.1;
    if (up) { d.look = Math.atan2(w.santa.y - d.y, w.santa.x - d.x); d.dir = turnTo(d.dir, d.look, 5 * dt); d.wait = 1; }
  }
  d.aware = clamp(d.aware + (up || -0.35) * dt, 0, 1);
  if (d.aware >= 1) startAlert(w, d);
}

function startAlert(w: World, d: Dog) {
  d.set('alert'); d.aware = 1; d.lostT = 0;
  d.burst = BULLDOG.burst; d.rest = 0; d.quietT = 0;
  w.fx.ring(d.x, d.y, 46, '#ff8a5c');
  w.sfx(barkSfx(d.def.breed), d.x, d.y, 1, 0.15);
  if (d.def.breed === 'chihuahua') for (const o of w.dogs) if (o !== d && o.def.breed === 'chihuahua') wake(w, o, d, 6);
}

/** Another dog's barking wakes this one. */
function wake(w: World, o: Dog, by: Dog, tiles: number) {
  if (o.state !== 'sleep' && o.state !== 'idle' && o.state !== 'return') return;
  const dist = Math.hypot(o.x - by.x, o.y - by.y);
  if (dist > tiles * TILE || !w.house.sameRoom(o.x, o.y, by.x, by.y)) return;
  o.lastSeen.x = by.lastSeen.x; o.lastSeen.y = by.lastSeen.y; o.calm = 0;
  w.later(0.25 + dist / 900, () => { if (o.storey === w.storey && !w.hidden && !o.hunting && o.state !== 'trophy' && o.state !== 'yap') { startAlert(w, o); } });
}

export function giveUp(d: Dog) { d.set('return'); d.aware = 0; d.goal = null; d.path = []; }

// ------------------------------------------------------------- States ----

export function returnHome(w: World, d: Dog, dt: number) {
  if (move(w, d, d.home.x, d.home.y, d.b.walk * 1.5, dt)) { d.set(d.def.asleep && d.roused <= 0 ? 'sleep' : 'idle'); d.aware = 0; d.bursts = 0; d.howled = false; }
}

export function idle(w: World, d: Dog, dt: number) {
  if (d.def.asleep && d.roused < 0 && !d.patrol.length && d.aware <= 0) { d.goal = null; giveUp(d); return; }
  d.wait -= dt;
  if (d.patrol.length) {
    if (d.wait > 0) { brake(d, dt); d.dir += Math.sin(d.animT * 1.7 + d.phase) * 0.9 * dt; return; }
    const p = d.patrol[d.way % d.patrol.length];
    if (move(w, d, p.x, p.y, d.b.walk, dt)) { d.way++; d.wait = rand(0.7, 1.5); }
    return;
  }
  // No patrol: potter about near the spot and look around.
  if (d.goal) {
    if (move(w, d, d.goal.x, d.goal.y, d.b.walk * 0.8, dt) || d.wait < -3) { d.goal = null; d.wait = rand(1.5, 3.5); d.look = rand(0, 6.28); }
    return;
  }
  brake(d, dt);
  d.dir = turnTo(d.dir, d.look, 2.2 * dt);
  if (d.wait > 0) return;
  if (Math.random() < 0.5) {
    const tx = Math.floor(d.home.x / TILE) + pick([-1, 0, 1]), ty = Math.floor(d.home.y / TILE) + pick([-1, 0, 1]);
    if (w.house.isFree(tx, ty)) { d.goal = { x: centre(tx), y: centre(ty) }; d.wait = 0; return; }
  }
  d.look = rand(0, 6.28); d.wait = rand(1.2, 2.8);
}

/** At a closed door: scratch, shove, shoulder it open, or give up. */
function door(w: World, d: Dog, dt: number) {
  const o = d.door;
  brake(d, dt, 14);
  if (!o || o.want || (d.sees && lineWalkable(w.house, d.x, d.y, w.santa.x, w.santa.y, bodyR(d)))) { d.set(d.before); d.lostT = 0; d.path = []; d.pathT = 0; return; }
  const smart = d.b.opensDoors, r = tileRect(o), x = (r.x0 + r.x1) / 2, y = (r.y0 + r.y1) / 2;
  d.dir = o.axis === 'h' ? (d.y < y ? Math.PI / 2 : -Math.PI / 2) : d.x < x ? 0 : Math.PI;
  d.facing = x > d.x + 4 ? 1 : x < d.x - 4 ? -1 : d.facing;
  if (d.t <= dt) d.tries = 0;
  if (!smart) { o.shake = Math.max(o.shake, 0.45); w.sfx('door_scratch', d.x, d.y, 0.7, 0.8); }
  if (d.barkT <= 0) { d.barkT = rand(0.9, 1.8); w.sfx(barkSfx(d.def.breed), d.x, d.y, 0.7, 0.2); }
  if (smart ? d.before === 'chase' && d.quietT > DOOR.tryQuit : d.t > DOOR.giveUp) { d.calm = 1.5; giveUp(d); return; }
  if (!smart || d.t < (d.b.firstTry ?? DOOR.firstTry) + d.tries * DOOR.tryEvery) return;
  d.tries++;
  if (rand(0, 1) < DOOR.tryChance) {
    w.cleverDog(o); setDoor(w, o, true, d.before === 'chase' ? 'bang' : 'quiet');
    d.set(d.before); d.lostT = 0; d.path = []; d.pathT = 0;
  } else {
    // A rattle, a scratch and a puzzled look: the player can hear the next try coming.
    o.shake = 1; d.hop = 0.42; d.puzzled = 0.6;
    w.sfx('door_scratch', d.x, d.y, 1);
  }
}

/** Santa took the stairs: bark at the foot of them for a while, then go home. */
export function foot(w: World, d: Dog, dt: number) {
  if (!d.goal) { giveUp(d); return; }
  if (d.t < 5 && d.footT <= 0 && !move(w, d, d.goal.x, d.goal.y, d.b.run * 0.9, dt)) return;
  brake(d, dt);
  if (Math.hypot(d.goal.x - d.x, d.goal.y - d.y) > 2 * TILE) { giveUp(d); return; } // no way there
  d.footT += dt;
  d.dir = d.look;
  if (d.barkT <= 0) { d.barkT = rand(0.5, 1.1); d.hop = 0.42; w.sfx(barkSfx(d.def.breed), d.x, d.y, 1); rouse(w, d); }
  if (d.footT > TRAVEL.foot + (d.id % 3) * 0.4) { d.calm = 1; giveUp(d); }
}

/** Santa just left this storey through `p`. */
export function leaveBehind(w: World, d: Dog, p: StoreyPos) {
  const after = d.hunting || d.state === 'search' || (d.state === 'tumble' && d.t > 0.6);
  d.carrying = undefined; d.up = false; d.z = 0; d.vx = d.vy = 0; d.hop = 0; d.leap = false; d.door = null; d.siege = null; d.path = []; d.pathT = 0;
  if (d.state === 'sleep' || d.state === 'idle' || d.state === 'return') return;
  if (!after) { giveUp(d); return; }
  if (d.state === 'foot') return; // already on its way there
  toFoot(w, d, p);
}
export function toFoot(w: World, d: Dog, p: StoreyPos) {
  const [ex, ey] = w.house.exitDir(p.tx, p.ty), side = ((d.id % 3) - 1) * 20;
  d.set('foot'); d.footT = 0; d.barkT = 0; d.roused = FAR.roused;
  // Just outside the stairs, not all on one spot.
  d.goal = { x: centre(p.tx) + ex * TILE + ey * side, y: centre(p.ty) + ey * TILE + ex * side }; d.look = Math.atan2(centre(p.ty) - d.goal.y, centre(p.tx) - d.goal.x);
}

/** A noise at (x, y), e.g. the lift bell: dogs in earshot prick up their ears or stir. */
export function listen(w: World, x: number, y: number, tiles: number, aware: number) {
  for (const d of w.dogs) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if ((d.state !== 'sleep' && d.state !== 'idle') || dist > tiles * TILE || !w.house.connected(d.x, d.y, x, y)) continue;
    d.aware = Math.max(d.aware, aware * (d.state === 'sleep' ? 0.7 : 1));
    d.look = Math.atan2(y - d.y, x - d.x); d.wait = 1.5;
  }
}

function alert(w: World, d: Dog, dt: number) {
  brake(d, dt);
  d.dir = turnTo(d.dir, Math.atan2(d.lastSeen.y - d.y, d.lastSeen.x - d.x), 9 * dt);
  const lapp = d.def.breed === 'lapphund';
  if (lapp && d.t > 0.35 && !d.howled) {
    d.howled = true;
    w.fx.ring(d.x, d.y, 7 * TILE, '#ffd27a');
    w.sfx('howl', d.x, d.y, 1);
    for (const o of w.dogs) if (o !== d) wake(w, o, d, 9);
  }
  if (d.t > (lapp ? 1.1 : 0.5)) { d.set('chase'); d.cd = Math.max(d.cd, 0.1); }
}

function chase(w: World, d: Dog, dt: number, dist: number) {
  const s = w.santa, br = d.def.breed;
  if (d.barkT <= 0) { d.barkT = rand(1.4, 3); w.sfx(barkSfx(br), d.x, d.y, 0.8, 0.25); }

  if (w.hidden) { toFoot(w, d, w.trip!.from); return; }
  if (d.lostT > d.b.lose) { d.set('search'); w.sfx('dog_huff', d.x, d.y, 0.6, 1); return; }
  if (br === 'akita' && Math.hypot(d.lastSeen.x - d.home.x, d.lastSeen.y - d.home.y) > AKITA_LEASH) { d.calm = 1.2; giveUp(d); return; }
  if (br === 'labrador') {
    const i = w.pickups.findIndex((p) => p.kind === 'cookie' && !p.taken && Math.hypot(p.x - d.x, p.y - d.y) < LABRADOR_COOKIE && w.house.lineOfSight(d.x, d.y, p.x, p.y));
    if (i >= 0) { d.cookie = i; d.set('fetch'); return; }
  }

  let speed = d.b.run;
  if (br === 'bulldog') {
    if (d.rest > 0) {
      d.rest -= dt; brake(d, dt);
      w.sfx('pant', d.x, d.y, 0.6, 1.4);
      if (d.rest <= 0) { d.burst = BULLDOG.burst; if (++d.bursts >= BULLDOG.bursts) { d.calm = 1.5; giveUp(d); } }
      return;
    }
    d.burst -= dt;
    if (d.burst <= 0) { d.rest = BULLDOG.rest; return; }
  }

  if (s.on && !d.up) { besiege(w, d, dt, dist, speed); return; }
  d.siege = null;

  // Attack?
  const ready = d.cd <= 0 && s.inv < d.b.windup && d.los && s.latched.length < LATCH.maxDogs;
  if (dist < d.b.range * TILE) d.nearT += dt; else d.nearT = 0;
  if (ready && dist < d.b.range * TILE && (canReach(w, d) || d.nearT > 1.6) && w.attackers < MAX_ATTACKERS) {
    d.nearT = 0;
    w.attackers++;
    crouch(w, d);
    return;
  }
  const hold = d.b.r + SANTA.r + 26;
  if (d.up && s.on) {
    // On the furniture together: go straight for him.
    const a = Math.atan2(s.y - d.y, s.x - d.x), go = dist > d.b.r + SANTA.r + 8 ? speed * 0.5 : 0;
    steer(d, Math.cos(a), Math.sin(a), go, dt); d.dir = a;
    return;
  }
  if (dist < hold + 40 && d.los && (d.cd > 0 || w.attackers >= MAX_ATTACKERS || Math.hypot(s.vx, s.vy) < 60)) {
    // Waiting for its turn: circle at a polite distance.
    const a = Math.atan2(d.y - s.y, d.x - s.x), side = d.id % 2 ? 1 : -1;
    const out = clamp((hold + 18 - dist) / 30, -1, 1);
    steer(d, Math.cos(a) * out - Math.sin(a) * side * 0.8, Math.sin(a) * out + Math.cos(a) * side * 0.8, speed * 0.45, dt);
    d.dir = Math.atan2(s.y - d.y, s.x - d.x);
    return;
  }
  let tx = d.lastSeen.x, ty = d.lastSeen.y;
  if (br === 'spitz' && dist > 100 && d.los) {
    d.weave += dt * 7;
    const a = Math.atan2(ty - d.y, tx - d.x) + Math.PI / 2, k = Math.sin(d.weave) * Math.min(95, dist * 0.5);
    const ox = tx + Math.cos(a) * k, oy = ty + Math.sin(a) * k;
    if (lineWalkable(w.house, d.x, d.y, ox, oy, 14)) { tx = ox; ty = oy; }
  }
  if (move(w, d, tx, ty, speed, dt) && !d.sees && !d.hears) d.set('search');
}

/** All bark, no bite: stays out of reach, follows him and tells the whole house. */
function yap(w: World, d: Dog, dt: number, dist: number) {
  const s = w.santa;
  // A shut door between them, or nothing to see for a while: quiet again.
  if (w.hidden || d.quietT > YAP.quiet || (!d.los && !w.house.connected(d.x, d.y, s.x, s.y))) { d.calm = YAP.calm; giveUp(d); return; }
  const a = Math.atan2(s.y - d.y, s.x - d.x);
  if (!d.los || dist > YAP.keep + YAP.slack) move(w, d, d.lastSeen.x, d.lastSeen.y, d.b.run * (dist > 2.5 * TILE ? 1 : 0.7), dt);
  else if (dist < YAP.keep - YAP.slack) {
    // Backs off, along the wall if there is one behind it.
    const go = [0, 0.7, -0.7, 1.4, -1.4].find((o) => w.house.circleFree(d.x - Math.cos(a + o) * 26, d.y - Math.sin(a + o) * 26, bodyR(d)));
    d.path = [];
    if (go === undefined) brake(d, dt); else steer(d, -Math.cos(a + go), -Math.sin(a + go), d.b.run * 0.85, dt);
  } else brake(d, dt);
  if (d.los) d.dir = a;
  if (d.barkT > 0) return;
  d.barkT = rand(YAP.gap[0], YAP.gap[1]); if (d.hop <= 0) d.hop = 0.3;
  w.sfx(barkSfx(d.def.breed), d.x, d.y, 0.8);
  if (d.sees) callAll(w, d);
}

/** Sleepers in earshot stir with every yap; everybody awake comes to see what it is about. */
function callAll(w: World, by: Dog) {
  for (const o of w.dogs) {
    if (o === by || o.calm > 0 || (o.state !== 'sleep' && o.state !== 'idle' && o.state !== 'return')) continue;
    if (Math.hypot(o.x - by.x, o.y - by.y) > (YAP.carry * o.b.hear) / 5 || !w.house.connected(o.x, o.y, by.x, by.y)) continue;
    if (o.state === 'sleep') { o.aware = Math.min(1, o.aware + YAP.wake * WAKE.rate); if (o.aware < 1) continue; }
    o.lastSeen.x = by.x; o.lastSeen.y = by.y; o.goal = null; o.path = []; o.roused = FAR.roused;
    o.set('search');
  }
  hearYaps(w, by.x, by.y);
}

function crouch(w: World, d: Dog, leap = false) {
  d.set('windup'); d.leap = leap; d.aim = Math.atan2(w.santa.y - d.y, w.santa.x - d.x);
  w.sfx(growlSfx(d.def.breed), d.x, d.y, 1, 0.1);
}

/** Santa stands on furniture and this dog is below: circle, bark, jump up, get bolder. */
function besiege(w: World, d: Dog, dt: number, dist: number, speed: number) {
  const s = w.santa, c = s.on!, br = d.def.breed;
  const edge = rectDist(c.top, d.x, d.y), free = d.cd <= 0 && s.inv < 0.3 && d.los && w.attackers < MAX_ATTACKERS;
  if (LEAPERS.has(br) && free && dist < 2.4 * TILE) { w.attackers++; crouch(w, d, true); return; }
  if (d.b.size === 'small' && w.perchT > PERCH.safe && d.cd <= 0 && edge < 36 && !w.dogs.some((o) => o !== d && (o.state === 'scramble' || o.state === 'mount' || (o.up && o.hunting)))) {
    d.set('scramble'); d.dir = Math.atan2(s.y - d.y, s.x - d.x);
    w.sfx(growlSfx(br), d.x, d.y, 1, 0.1);
    return;
  }
  const paw = PAWS.has(br) ? c.f.kind !== 'table' && c.f.kind !== 'bed' : d.b.size !== 'small' && br !== 'bulldog' && !LEAPERS.has(br) && w.perchT > PERCH.nip;
  if (paw && free && edge < d.b.r + 12 && dist < pawReach(d)) { w.attackers++; d.set('paws'); w.sfx(growlSfx(br), d.x, d.y, 1, 0.1); return; }

  d.siegeT -= dt;
  if (!d.siege || d.siegeT <= 0) { d.siege = siegeSpot(w, d, paw ? 15 : 70); d.siegeT = rand(1, 1.9); }
  const at = Math.hypot(d.siege.x - d.x, d.siege.y - d.y) < 16;
  if (at) { brake(d, dt); d.dir = turnTo(d.dir, Math.atan2(s.y - d.y, s.x - d.x), 12 * dt); }
  else { move(w, d, d.siege.x, d.siege.y, Math.min(speed, edge < 70 ? 150 : 1e9), dt); }
  // Jumps up at him, all teeth and no reach.
  if (at && d.hop <= 0 && Math.random() < dt * 1.7) {
    d.hop = 0.42;
    w.sfx(barkSfx(br), d.x, d.y, 0.8, 0.3);
    if (w.perchT > PERCH.safe) for (const o of w.dogs) if (o !== d) wake(w, o, d, 6);
  }
}
const pawReach = (d: Dog) => d.b.r + SANTA.r + Math.min(d.b.pad, 6) + PERCH.pawReach;

/** A free spot beside the piece, close to Santa but not always the same one. */
function siegeSpot(w: World, d: Dog, spread: number) {
  const f = w.santa.on!.top, s = w.santa, m = bodyR(d) + 1, P = 2 * (f.x1 - f.x0 + f.y1 - f.y0);
  let best = { x: d.lastSeen.x, y: d.lastSeen.y }, bs = 1e9;
  for (let i = 0; i < 14; i++) {
    let q = Math.random() * P, x = 0, y = 0;
    const W = f.x1 - f.x0, H = f.y1 - f.y0;
    if (q < W) { x = f.x0 + q; y = f.y1 + m; } else if ((q -= W) < W) { x = f.x0 + q; y = f.y0 - m; }
    else if ((q -= W) < H) { x = f.x0 - m; y = f.y0 + q; } else { x = f.x1 + m; y = f.y0 + q - H; }
    if (!w.house.circleFree(x, y, bodyR(d) - 1) || !w.house.lineOfSight(x, y, s.x, s.y)) continue;
    const sc = Math.hypot(x - s.x, y - s.y) + Math.hypot(x - d.x, y - d.y) * 0.25 + rand(0, spread) + (y < f.y0 && spread > 20 ? 90 : 0); // behind the backrest nobody sees the dog
    if (sc < bs) { bs = sc; best = { x, y }; }
  }
  return best;
}

/** Small dog clawing its way up: a full second of warning. */
function scramble(w: World, d: Dog, dt: number) {
  const s = w.santa;
  brake(d, dt);
  if (!s.on || w.phase !== 'play') { d.set('chase'); return; }
  d.dir = Math.atan2(s.y - d.y, s.x - d.x);
  if (Math.random() < dt * 9) w.fx.dust(d.x, d.y - 12, 1, 25);
  if (d.t < PERCH.scramble) return;
  const f = s.on.top, x = clamp(d.x, f.x0 + 15, f.x1 - 15), y = clamp(d.y, f.y0 + 15, f.y1 - 15);
  d.up = true; d.z0 = d.z; d.set('mount');
  d.vx = (x - d.x) / PERCH.mount; d.vy = (y - d.y) / PERCH.mount;
  w.sfx('whoosh', d.x, d.y, 0.4, 0.1);
}
function mount(w: World, d: Dog, dt: number) {
  const k = clamp(d.t / PERCH.mount, 0, 1);
  d.x += d.vx * dt; d.y += d.vy * dt;
  d.z = d.z0 + (PLATFORM_Z - d.z0) * k + Math.sin(k * Math.PI) * 14;
  if (k >= 1) { d.vx = d.vy = 0; d.cd = 0.25; d.set('chase'); w.sfx(barkSfx(d.def.breed), d.x, d.y, 1); }
}

/** Big paws on the cushion, then a bite at whoever stands at this edge. */
function paws(w: World, d: Dog, dt: number, dist: number) {
  const s = w.santa;
  brake(d, dt, 18);
  d.dir = Math.atan2(s.y - d.y, s.x - d.x);
  if (d.t < PERCH.paws) return;
  d.cd = d.b.cooldown;
  w.sfx('bite', d.x, d.y, 0.5);
  if (s.on && s.airT < 0 && s.inv <= 0 && dist < pawReach(d)) { runWithTrophy(w, d, biteSanta(w, d)); return; }
  d.hop = 0.42; d.set('chase');
}

/** No point in crouching when Santa will be long gone by the time it leaps. */
function canReach(w: World, d: Dog): boolean {
  const s = w.santa, t = d.b.windup + d.b.lungeT * 0.7;
  const reach = d.b.lungeV * d.b.lungeT + d.b.r + SANTA.r + d.b.pad;
  return Math.hypot(s.x + s.vx * t - d.x, s.y + s.vy * t - d.y) < reach;
}

function windup(w: World, d: Dog, dt: number, dist: number) {
  brake(d, dt, 18);
  const s = w.santa;
  if (d.t < d.b.windup - 0.1) {
    // Aim where he will be, with an honest lock just before the leap.
    const eta = clamp(dist / d.b.lungeV, 0, d.b.lungeT) * d.b.lead;
    d.aim = turnTo(d.aim, Math.atan2(s.y + s.vy * eta - d.y, s.x + s.vx * eta - d.x), 8 * dt);
  }
  d.dir = d.aim;
  if (d.t >= d.b.windup) {
    d.set('lunge'); d.hit = false; d.z0 = d.z;
    // A leap on to furniture is measured, so the dog lands on top.
    const v = d.leap ? Math.min(d.b.lungeV, (dist + 6) / d.b.lungeT) : d.b.lungeV;
    if (d.leap) d.up = true;
    d.vx = Math.cos(d.aim) * v; d.vy = Math.sin(d.aim) * v;
    w.fx.dust(d.x, d.y, 5, 80);
    w.sfx('whoosh', d.x, d.y, 0.5, 0.1);
  }
}

function lunge(w: World, d: Dog, dt: number) {
  const s = w.santa, k = d.t / d.b.lungeT;
  const bx = d.x + d.vx * dt, by = d.y + d.vy * dt;
  d.x = bx; d.y = by;
  const top = d.up ? PLATFORM_Z : 0;
  d.z = d.z0 + (top - d.z0) * clamp(k * 1.6, 0, 1) + Math.sin(clamp(k, 0, 1) * Math.PI) * (d.b.size === 'large' ? 14 : 20);
  const blocked = w.house.collide(d, bodyR(d), over(d));
  if (!d.hit && !w.hidden && s.inv <= 0 && s.z - top < SANTA.dodgeZ && s.z - top > -14 && w.phase === 'play' &&
      Math.hypot(s.x - d.x, s.y - d.y) < d.b.r + SANTA.r + d.b.pad) { d.hit = true; connect(w, d); return; }
  if (k >= 1 || (blocked && Math.hypot(d.x - bx, d.y - by) > d.b.lungeV * dt * 0.7)) {
    d.up = d.up && !!w.house.platAt(d.x, d.y); d.leap = false;
    d.cd = d.b.cooldown; d.vx *= 0.35; d.vy *= 0.35; d.set('recover');
    w.fx.dust(d.x, d.y, 4);
  }
}

function connect(w: World, d: Dog) {
  const s = w.santa;
  if (d.b.attack === 'latch') {
    const taken = new Set(s.latched.map((o) => o.piece));
    const spots = (Object.keys(SPOT_CLOTHING) as LatchSpot[]).filter((k) => s.wearing[SPOT_CLOTHING[k]] && !taken.has(SPOT_CLOTHING[k]));
    if (spots.length && s.latched.length < LATCH.maxDogs) {
      d.spot = pick(spots); d.piece = SPOT_CLOTHING[d.spot]; d.hang = 0; d.z = 0;
      d.set('latched'); s.latched.push(d);
      w.latches++;
      w.fx.shake = Math.max(w.fx.shake, 0.4); w.fx.hitstop = 0.03;
      w.sfx('bite', s.x, s.y, 0.8); w.sfx('santa_yelp', s.x, s.y, 0.9);
      return;
    }
  }
  const id = biteSanta(w, d);
  runWithTrophy(w, d, id);
}

function runWithTrophy(w: World, d: Dog, id: ReturnType<typeof biteSanta>) {
  d.up = !!w.house.platAt(d.x, d.y) && w.santa.on !== null && d.state !== 'paws';
  if (!d.up) d.z = 0;
  d.leap = false; d.set('trophy'); d.cd = 1;
  d.goal = escapeSpot(w, d);
  if (id) w.fx.cloth(id, w.santa.x, w.santa.y, 60, d, () => { d.carrying = id; });
}

function dropTrophy(w: World, d: Dog) { letFall(w, d); d.calm = 1; giveUp(d); }
/** What it carries in its mouth drops to the floor. */
export function letFall(w: World, d: Dog) {
  if (d.carrying) { w.fx.cloth(d.carrying, d.x + d.facing * 16, d.y, 14, null); w.fx.scraps(d.x, d.y, 14, 8); w.sfx('rip', d.x, d.y, 0.4); }
  d.carrying = undefined;
}

function escapeSpot(w: World, d: Dog) {
  let best = d.home, bs = -1e9;
  for (let i = 0; i < 14; i++) {
    const [tx, ty] = pick(w.house.reachable);
    const x = centre(tx), y = centre(ty);
    if (!w.house.connected(d.x, d.y, x, y)) continue; // behind a closed door
    const ds = Math.hypot(x - w.santa.x, y - w.santa.y), dd = Math.hypot(x - d.x, y - d.y);
    const sc = Math.min(ds, 7 * TILE) - dd * 0.25;
    if (sc > bs) { bs = sc; best = { x, y }; }
  }
  return best;
}

function hang(w: World, d: Dog, dt: number) {
  const s = w.santa;
  // Nobody rips during Santa's invulnerable moment.
  if (s.inv <= 0 && (!w.trip || w.trip.kind === 'lift')) d.hang += dt;
  if (isHeavyLatcher(d)) {
    d.x = s.x - s.facing * 40; d.y = s.y + 3; d.dir = s.facing > 0 ? 0 : Math.PI;
    w.house.collide(d, 14, OVER_LOW | OVER_PLAT);
  } else { d.x = s.x; d.y = s.y + 0.5; d.facing = s.facing; }
  d.z = s.z;
  w.sfx(growlSfx(d.def.breed), d.x, d.y, 0.6, 0.9);
  if (d.hang >= LATCH.tug) {
    s.latched.splice(s.latched.indexOf(d), 1);
    const id = biteSanta(w, d, d.piece);
    d.piece = undefined; d.spot = undefined;
    runWithTrophy(w, d, id);
  }
}

export function tumbleDog(w: World, d: Dog, ang: number) {
  const v = d.b.size === 'small' ? 330 : 170;
  d.inLift = w.trip?.kind === 'lift';
  d.set('tumble'); d.piece = undefined; d.spot = undefined;
  d.vx = Math.cos(ang) * v; d.vy = Math.sin(ang) * v; d.dir = ang;
  d.facing = Math.cos(ang) > 0 ? 1 : -1;
  d.x += Math.cos(ang) * 12; d.y += Math.sin(ang) * 12;
  d.up = w.santa.base > 0; d.z = Math.max(d.z, 34); d.vz = d.b.size === 'small' ? 210 : 90;
  w.sfx('whine', d.x, d.y, 0.8, 0.1);
}

function fetch(w: World, d: Dog, dt: number) {
  const p = w.pickups[d.cookie];
  if (!p || p.taken) { d.set('chase'); return; }
  if (move(w, d, p.x, p.y, d.b.run, dt) || Math.hypot(p.x - d.x, p.y - d.y) < 26) { p.taken = true; d.set('eat'); w.sfx('dog_munch', d.x, d.y, 0.7); }
  else if (d.t > 5) d.set('chase');
}

// ----------------------------------------------------------- Movement ----

function steer(d: Dog, nx: number, ny: number, speed: number, dt: number) {
  const k = damp(11, dt);
  d.vx += (nx * speed - d.vx) * k; d.vy += (ny * speed - d.vy) * k;
  d.x += d.vx * dt; d.y += d.vy * dt;
  d.speed = Math.hypot(d.vx, d.vy); d.moving = d.speed > 12;
}
function brake(d: Dog, dt: number, rate = 9) {
  const k = damp(rate, dt);
  d.vx -= d.vx * k; d.vy -= d.vy * k;
  d.x += d.vx * dt; d.y += d.vy * dt;
}

/** Walks towards a point around walls and furniture. True on arrival. */
export function move(w: World, d: Dog, tx: number, ty: number, speed: number, dt: number): boolean {
  const dist = Math.hypot(tx - d.x, ty - d.y);
  if (dist < (d.rawT > 0 ? 50 : 14)) { brake(d, dt); d.path = []; return true; }
  const r = bodyR(d), low = jumpsLow(d);
  d.pathT -= dt; d.rawT -= dt;
  if (d.pathT <= 0 || !d.path.length) {
    d.pathT = 0.22 + Math.random() * 0.1;
    // The mum's rooms are no way through (hush.ts); a hushed dog on its way out is the one that may cross them.
    const ban = w.momHere && d.state !== 'shoo' ? keepOut(w) : undefined;
    if (d.rawT <= 0 && (!ban || w.house.roomAt(d.x, d.y) === w.house.roomAt(tx, ty)) && lineWalkable(w.house, d.x, d.y, tx, ty, r, low)) d.path = [{ x: tx, y: ty }];
    else {
      // Closed doors: worth a detour, but a dog that can open them goes through. A
      // hunter that cannot still runs up to the door and scratches at it.
      const can = d.state === 'shoo' || (d.state !== 'idle' && d.state !== 'trophy' && d.state !== 'foot' && d.b.opensDoors);
      let p = findPath(w.house, d.x, d.y, tx, ty, { low, door: can ? DOOR.cost : undefined, extra: ban });
      if (!p && d.state === 'chase') p = findPath(w.house, d.x, d.y, tx, ty, { low, door: DOOR.cost, extra: ban });
      // After him and the only way is through her room: up to her door, where she stops it.
      if (!p && ban && (d.state === 'chase' || d.state === 'yap')) p = findPath(w.house, d.x, d.y, tx, ty, { low, door: DOOR.cost });
      if (!p) { brake(d, dt); return true; }
      if (p.length > 1 && !d.up) p.shift();
      d.path = d.up ? [p[0]] : d.rawT > 0 ? p : smoothPath(w.house, d.x, d.y, p, r, low);
    }
  }
  while (d.path.length > 1 && Math.hypot(d.path[0].x - d.x, d.path[0].y - d.y) < 16) d.path.shift();
  const next = d.path[0], ntx = toTile(next.x), nty = toTile(next.y);
  if (w.house.cell(ntx, nty) === SHUT && rectDist(tileRect({ tx: ntx, ty: nty }), d.x, d.y) < r + 7) {
    // Sent out by the mum: it nudges the door open and goes, without a sound.
    if (d.state === 'shoo') { const o = w.house.doorAt(ntx, nty); if (o) { setDoor(w, o, true, 'quiet'); if (w.away) { o.open = 1; w.house.refresh(); } } brake(d, dt); return false; }
    d.door = w.house.doorAt(ntx, nty); d.before = d.state; d.set('door'); d.path = [];
    return false;
  }
  const p = d.path[0], dx = p.x - d.x, dy = p.y - d.y, pd = Math.hypot(dx, dy);
  if (pd < 14) { d.path = []; brake(d, dt); return true; }
  steer(d, dx / pd, dy / pd, speed, dt);
  d.dir = turnTo(d.dir, Math.atan2(d.vy, d.vx), 10 * dt);

  // Not getting anywhere: follow tile centres for a while instead of shortcuts.
  d.stuckT += dt;
  if (d.stuckT > 0.5) {
    if (Math.hypot(d.x - d.ox, d.y - d.oy) < speed * 0.12) { d.rawT = 0.9; d.path = []; }
    d.stuckT = 0; d.ox = d.x; d.oy = d.y;
  }
  return false;
}

/** Dogs do not stand inside each other or inside Santa. */
function separate(w: World) {
  const ds = w.dogs, s = w.santa;
  for (let i = 0; i < ds.length; i++) {
    const a = ds[i];
    if (a.state === 'latched') continue;
    for (let j = i + 1; j < ds.length; j++) {
      const b = ds[j];
      if (b.state === 'latched' || a.up !== b.up || a.rawT > 0 || b.rawT > 0) continue; // two dogs jammed in a doorway slip past
      const dx = b.x - a.x, dy = b.y - a.y, min = (a.b.r + b.b.r) * 1.05, d2 = dx * dx + dy * dy;
      if (d2 >= min * min) continue;
      const d = Math.sqrt(d2) || 0.01, ux = d2 ? dx / d : 1, uy = d2 ? dy / d : 0, k = (min - d) * 0.25;
      const fa = a.state === 'sleep' ? 0 : 1, fb = b.state === 'sleep' ? 0 : 1;
      a.x -= ux * k * fa; a.y -= uy * k * fa; b.x += ux * k * fb; b.y += uy * k * fb;
      if (fa) w.house.collide(a, bodyR(a), over(a));
      if (fb) w.house.collide(b, bodyR(b), over(b));
    }
    if (!w.trip && s.airT < 0 && a.state !== 'lunge' && a.state !== 'tumble' && a.state !== 'sleep' && a.state !== 'trophy' && a.up === !!s.on) {
      const dx = a.x - s.x, dy = a.y - s.y, min = a.b.r + SANTA.r - 4, d = Math.hypot(dx, dy) || 0.01;
      if (d < min) { const k = (min - d) * 0.35; a.x += (dx / d) * k; a.y += (dy / d) * k; w.house.collide(a, bodyR(a), over(a)); }
    }
  }
}
