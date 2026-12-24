// Dog brains: senses, state machine, breed tricks.
import { TILE, type LatchSpot } from '../types';
import { AKITA_LEASH, BULLDOG, LABRADOR_COOKIE, LATCH, MAX_ATTACKERS, SANTA, SPOT_CLOTHING, TROPHY, TUMBLE, barkSfx, growlSfx } from './config';
import type { Dog } from './dog';
import { centre } from './house';
import { findPath, lineWalkable, smoothPath } from './pathfinding';
import { biteSanta } from './santa';
import { angDiff, clamp, damp, pick, rand, turnTo } from './util';
import type { World } from './world';

const jumpsLow = (d: Dog) => d.def.breed === 'ridgeback';
const bodyR = (d: Dog) => Math.min(d.b.r, 22);
export const isHeavyLatcher = (d: Dog) => d.b.size !== 'small';

export function updateDogs(w: World, dt: number) {
  w.attackers = 0;
  for (const d of w.dogs) if (d.attacking) w.attackers++;
  for (const d of w.dogs) updateDog(w, d, dt);
  separate(w);
}

function updateDog(w: World, d: Dog, dt: number) {
  d.t += dt; d.animT += dt;
  d.cd -= dt; d.barkT -= dt; d.calm -= dt;
  d.moving = false; d.speed = 0;
  sense(w, d, dt);
  const s = w.santa;
  const dist = Math.hypot(s.x - d.x, s.y - d.y);

  switch (d.state) {
    case 'sleep':
      if (dist < 5 * TILE) w.sfx('snore', d.x, d.y, 0.5, 3.2);
      notice(w, d, dt, dist);
      break;
    case 'idle': idle(w, d, dt); notice(w, d, dt, dist); break;
    case 'return':
      if (move(w, d, d.home.x, d.home.y, d.b.walk * 1.5, dt)) { d.set(d.def.asleep ? 'sleep' : 'idle'); d.aware = 0; d.bursts = 0; d.howled = false; }
      notice(w, d, dt, dist);
      break;
    case 'alert': alert(w, d, dt); break;
    case 'chase': chase(w, d, dt, dist); break;
    case 'windup': windup(w, d, dt, dist); break;
    case 'lunge': lunge(w, d, dt); break;
    case 'recover':
      brake(d, dt);
      if (d.t > (isHeavyLatcher(d) ? 0.7 : 0.5)) d.set('chase');
      break;
    case 'latched': hang(w, d, dt); break;
    case 'tumble':
      d.x += d.vx * dt; d.y += d.vy * dt;
      d.vx *= Math.exp(-3.2 * dt); d.vy *= Math.exp(-3.2 * dt);
      if (d.z > 0 || d.vz > 0) { d.vz -= 900 * dt; d.z = Math.max(0, d.z + d.vz * dt); if (d.z === 0) { w.fx.dust(d.x, d.y, 4); d.vz = d.vz < -140 ? -d.vz * 0.4 : 0; } }
      if (d.t > TUMBLE) { d.z = 0; d.cd = 0.6; d.set('chase'); d.lostT = 0; }
      break;
    case 'trophy':
      if (!d.goal || move(w, d, d.goal.x, d.goal.y, d.b.run * 0.95, dt)) d.goal = null;
      if (d.t > TROPHY) dropTrophy(w, d);
      break;
    case 'fetch': fetch(w, d, dt); break;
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
    w.house.collide(d, bodyR(d), jumpsLow(d));
    if (d.state !== 'tumble' && d.state !== 'lunge') {
      const over = jumpsLow(d) && w.house.lowAt(d.x, d.y, 16);
      d.z += ((over ? 34 : 0) - d.z) * damp(over ? 16 : 12, dt);
      if (d.z < 0.5) d.z = 0;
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
  const hot = d.hunting || d.state === 'search';
  d.sees = d.state !== 'sleep' && d.los && dist < d.b.see * TILE * (hot ? 1.3 : 1) &&
    (hot || dist < 44 || Math.abs(angDiff(Math.atan2(dy, dx), d.dir)) < (d.b.fov * Math.PI) / 360);
  const same = d.los || w.house.sameRoom(d.x, d.y, s.x, s.y);
  d.hears = dist < d.b.hear * TILE * w.noise * (same ? 1 : 0.5);
  if (w.phase !== 'play' || w.time < 1.2) d.sees = d.hears = false;
  if (d.sees || d.hears) { d.lastSeen.x = s.x; d.lastSeen.y = s.y; d.lostT = 0; } else d.lostT += dt;
}

/** Fills the awareness meter while calm; at 1 the dog has spotted Santa. */
function notice(w: World, d: Dog, dt: number, dist: number) {
  if (d.calm > 0) return;
  const near = 1 - clamp(dist / (d.b.see * TILE), 0, 1);
  let up = 0;
  if (d.state === 'sleep') {
    if (d.hears) up = 0.9 + 1.6 * (1 - clamp(dist / (d.b.hear * TILE), 0, 1));
    if (dist < d.b.r + SANTA.r && w.santa.airT < 0 && w.phase === 'play') up = 9;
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
  d.burst = BULLDOG.burst; d.rest = 0;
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
  w.later(0.25 + dist / 900, () => { if (!o.hunting && o.state !== 'trophy') { startAlert(w, o); } });
}

function giveUp(d: Dog) { d.set('return'); d.aware = 0; d.goal = null; d.path = []; }

// ------------------------------------------------------------- States ----

function idle(w: World, d: Dog, dt: number) {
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

  if (d.lostT > d.b.lose) { d.set('search'); return; }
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

  // Attack?
  const ready = d.cd <= 0 && s.inv < d.b.windup && d.los && s.latched.length < LATCH.maxDogs;
  if (dist < d.b.range * TILE) d.nearT += dt; else d.nearT = 0;
  if (ready && dist < d.b.range * TILE && (canReach(w, d) || d.nearT > 1.6) && w.attackers < MAX_ATTACKERS) {
    d.nearT = 0;
    w.attackers++;
    d.set('windup'); d.aim = Math.atan2(s.y - d.y, s.x - d.x);
    w.sfx(growlSfx(br), d.x, d.y, 1, 0.1);
    return;
  }
  const hold = d.b.r + SANTA.r + 26;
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
    d.set('lunge'); d.hit = false;
    d.vx = Math.cos(d.aim) * d.b.lungeV; d.vy = Math.sin(d.aim) * d.b.lungeV;
    w.fx.dust(d.x, d.y, 5, 80);
    w.sfx('whoosh', d.x, d.y, 0.5, 0.1);
  }
}

function lunge(w: World, d: Dog, dt: number) {
  const s = w.santa, k = d.t / d.b.lungeT;
  const bx = d.x + d.vx * dt, by = d.y + d.vy * dt;
  d.x = bx; d.y = by;
  d.z = Math.sin(clamp(k, 0, 1) * Math.PI) * (d.b.size === 'large' ? 14 : 20);
  const blocked = w.house.collide(d, bodyR(d), jumpsLow(d));
  if (!d.hit && s.inv <= 0 && s.z < SANTA.dodgeZ && w.phase === 'play' &&
      Math.hypot(s.x - d.x, s.y - d.y) < d.b.r + SANTA.r + d.b.pad) { d.hit = true; connect(w, d); return; }
  if (k >= 1 || (blocked && Math.hypot(d.x - bx, d.y - by) > d.b.lungeV * dt * 0.7)) {
    d.z = 0; d.cd = d.b.cooldown; d.vx *= 0.35; d.vy *= 0.35; d.set('recover');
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
  d.z = 0; d.set('trophy'); d.cd = 1;
  d.goal = escapeSpot(w, d);
  if (id) w.fx.cloth(id, w.santa.x, w.santa.y, 60, d, () => { d.carrying = id; });
}

function dropTrophy(w: World, d: Dog) {
  if (d.carrying) { w.fx.cloth(d.carrying, d.x + d.facing * 16, d.y, 14, null); w.fx.scraps(d.x, d.y, 14, 8); w.sfx('rip', d.x, d.y, 0.4); }
  d.carrying = undefined; d.calm = 1; giveUp(d);
}

function escapeSpot(w: World, d: Dog) {
  let best = d.home, bs = -1e9;
  for (let i = 0; i < 14; i++) {
    const [tx, ty] = pick(w.house.reachable);
    const x = centre(tx), y = centre(ty);
    const ds = Math.hypot(x - w.santa.x, y - w.santa.y), dd = Math.hypot(x - d.x, y - d.y);
    const sc = Math.min(ds, 7 * TILE) - dd * 0.25;
    if (sc > bs) { bs = sc; best = { x, y }; }
  }
  return best;
}

function hang(w: World, d: Dog, dt: number) {
  const s = w.santa;
  // Nobody rips during Santa's invulnerable moment.
  if (s.inv <= 0) d.hang += dt;
  if (isHeavyLatcher(d)) {
    d.x = s.x - s.facing * 40; d.y = s.y + 3; d.dir = s.facing > 0 ? 0 : Math.PI;
    w.house.collide(d, 14, true);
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
  d.set('tumble'); d.piece = undefined; d.spot = undefined;
  d.vx = Math.cos(ang) * v; d.vy = Math.sin(ang) * v; d.dir = ang;
  d.facing = Math.cos(ang) > 0 ? 1 : -1;
  d.x += Math.cos(ang) * 12; d.y += Math.sin(ang) * 12;
  d.z = Math.max(d.z, 34); d.vz = d.b.size === 'small' ? 210 : 90;
  w.sfx('whine', d.x, d.y, 0.8, 0.1);
}

function fetch(w: World, d: Dog, dt: number) {
  const p = w.pickups[d.cookie];
  if (!p || p.taken) { d.set('chase'); return; }
  if (move(w, d, p.x, p.y, d.b.run, dt) || Math.hypot(p.x - d.x, p.y - d.y) < 26) { p.taken = true; d.set('eat'); w.sfx('santa_munch', d.x, d.y, 0.5); }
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
function move(w: World, d: Dog, tx: number, ty: number, speed: number, dt: number): boolean {
  const dist = Math.hypot(tx - d.x, ty - d.y);
  if (dist < (d.rawT > 0 ? 50 : 14)) { brake(d, dt); d.path = []; return true; }
  const r = bodyR(d), low = jumpsLow(d);
  d.pathT -= dt; d.rawT -= dt;
  if (d.pathT <= 0 || !d.path.length) {
    d.pathT = 0.22 + Math.random() * 0.1;
    if (d.rawT <= 0 && lineWalkable(w.house, d.x, d.y, tx, ty, r, low)) d.path = [{ x: tx, y: ty }];
    else {
      const p = findPath(w.house, d.x, d.y, tx, ty, low);
      if (!p) { brake(d, dt); return true; }
      if (p.length > 1) p.shift();
      d.path = d.rawT > 0 ? p : smoothPath(w.house, d.x, d.y, p, r, low);
    }
  }
  while (d.path.length > 1 && Math.hypot(d.path[0].x - d.x, d.path[0].y - d.y) < 16) d.path.shift();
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
      if (b.state === 'latched' || a.rawT > 0 || b.rawT > 0) continue; // two dogs jammed in a doorway slip past
      const dx = b.x - a.x, dy = b.y - a.y, min = (a.b.r + b.b.r) * 1.05, d2 = dx * dx + dy * dy;
      if (d2 >= min * min) continue;
      const d = Math.sqrt(d2) || 0.01, ux = d2 ? dx / d : 1, uy = d2 ? dy / d : 0, k = (min - d) * 0.25;
      const fa = a.state === 'sleep' ? 0 : 1, fb = b.state === 'sleep' ? 0 : 1;
      a.x -= ux * k * fa; a.y -= uy * k * fa; b.x += ux * k * fb; b.y += uy * k * fb;
      if (fa) w.house.collide(a, bodyR(a), jumpsLow(a));
      if (fb) w.house.collide(b, bodyR(b), jumpsLow(b));
    }
    if (s.airT < 0 && a.state !== 'lunge' && a.state !== 'tumble' && a.state !== 'sleep') {
      const dx = a.x - s.x, dy = a.y - s.y, min = a.b.r + SANTA.r - 4, d = Math.hypot(dx, dy) || 0.01;
      if (d < min) { const k = (min - d) * 0.35; a.x += (dx / d) * k; a.y += (dy / d) * k; w.house.collide(a, bodyR(a), jumpsLow(a)); }
    }
  }
}
