// Easter egg: the mum of the house, still up by the tree in her bathrobe. She looks out
// like a dog, hears badly, and hugs instead of biting: two quick jumps to wriggle free.
import { TILE, type ClothingId, type LevelDef, type MomPose } from '../types';
import { MOM, SANTA, YAP } from './config';
import { setDoor, tileRect } from './doors';
import { DOOR as SHUT, NO_STAIRS, centre, rectDist, toTile, type House, type Pt } from './house';
import { findPath, lineWalkable, smoothPath } from './pathfinding';
import { biteSanta } from './santa';
import { angDiff, clamp, damp, rand, turnTo } from './util';
import type { World } from './world';

export type MomState = 'idle' | 'spot' | 'chase' | 'hug' | 'dizzy' | 'happy' | 'return';

export class Mom {
  readonly storey: number;
  readonly home: Pt;
  /** Where she looks when nothing happens: a long view, never straight at the tree. */
  readonly rest: number;
  x: number; y: number; vx = 0; vy = 0; dir: number;
  state: MomState = 'idle'; t = 0; animT = 0;
  facing: -1 | 1 = 1;
  aware = 0; sees = false; hears = false; lostT = 0; lastSeen: Pt = { x: 0, y: 0 };
  /** While positive she takes no notice of him. */
  calm = 0;
  /** Seconds left in which a second jump sets him free. */
  loose = 0;
  /** What she took home. */
  keepsake: ClothingId | null = null;
  path: Pt[] = []; private pathT = 0; private rawT = 0; private stuckT = 0; private ox = 0; private oy = 0;
  hushT = 0;

  constructor(L: LevelDef, house: House) {
    const p = L.mom!;
    this.storey = p.storey;
    this.x = centre(p.tx); this.y = centre(p.ty);
    this.home = { x: this.x, y: this.y };
    this.rest = this.dir = restDir(house, this.x, this.y);
  }
  set(s: MomState) { if (this.state !== s) { this.state = s; this.t = 0; this.animT = 0; this.path = []; } }
  get hunting() { return this.state === 'spot' || this.state === 'chase' || this.state === 'hug'; }
  get speed() { return Math.hypot(this.vx, this.vy); }

  /** Walks round walls and furniture, opening doors on the way. True on arrival. */
  walk(w: World, to: Pt, speed: number, dt: number): boolean {
    if (Math.hypot(to.x - this.x, to.y - this.y) < (this.rawT > 0 ? 48 : 12)) { this.brake(dt); this.path = []; return true; }
    this.pathT -= dt; this.rawT -= dt;
    if (this.pathT <= 0 || !this.path.length) {
      this.pathT = 0.22;
      if (this.rawT <= 0 && lineWalkable(w.house, this.x, this.y, to.x, to.y, MOM.r)) this.path = [to];
      else {
        const p = findPath(w.house, this.x, this.y, to.x, to.y, { door: 1 });
        if (!p) { this.brake(dt); return true; }
        if (p.length > 1) p.shift();
        this.path = this.rawT > 0 ? p : smoothPath(w.house, this.x, this.y, p, MOM.r);
      }
    }
    while (this.path.length > 1 && Math.hypot(this.path[0].x - this.x, this.path[0].y - this.y) < 14) this.path.shift();
    const n = this.path[0], tx = toTile(n.x), ty = toTile(n.y);
    if (w.house.cell(tx, ty) === SHUT && rectDist(tileRect({ tx, ty }), this.x, this.y) < MOM.r + 14) setDoor(w, w.house.doorAt(tx, ty)!, true, 'normal');
    const d = Math.hypot(n.x - this.x, n.y - this.y) || 1;
    if (d < 12) { this.path = []; return this.path.length === 0 && Math.hypot(to.x - this.x, to.y - this.y) < 40; }
    this.steer(((n.x - this.x) / d) * speed, ((n.y - this.y) / d) * speed, dt);
    this.dir = turnTo(this.dir, Math.atan2(n.y - this.y, n.x - this.x), 10 * dt);
    this.stuckT += dt;
    if (this.stuckT > 0.5) {
      if (Math.hypot(this.x - this.ox, this.y - this.oy) < speed * 0.12) { this.rawT = 0.9; this.path = []; }
      this.stuckT = 0; this.ox = this.x; this.oy = this.y;
    }
    return false;
  }
  steer(vx: number, vy: number, dt: number) {
    const k = damp(10, dt);
    this.vx += (vx - this.vx) * k; this.vy += (vy - this.vy) * k;
    this.x += this.vx * dt; this.y += this.vy * dt;
  }
  brake(dt: number) { this.steer(0, 0, dt); }

  pose(w: World): MomPose {
    const s = this.state, hug = s === 'hug';
    const p: MomPose = {
      anim: s === 'happy' ? 'idle' : s === 'return' ? 'chase' : s, animT: this.animT, facing: hug ? w.santa.facing : this.facing,
      away: hug ? w.santa.away : (s === 'chase' || s === 'return') && Math.sin(this.dir) < -0.75, speed: clamp(this.speed / MOM.run, 0, 1), country: w.level.country,
    };
    if (s === 'return') { if (this.speed < 12) p.anim = 'idle'; }
    if (s === 'spot') p.bubble = this.t < 0.45 ? 'alert' : 'hearts';
    if (s === 'chase' || hug || s === 'happy') p.bubble = 'hearts';
    return p;
  }
}

function restDir(h: House, x: number, y: number): number {
  let best = 0, bs = -1e9;
  for (const a of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) {
    const t = h.tree, at = t ? Math.atan2((t.y0 + t.y1) / 2 - y, (t.x0 + t.x1) / 2 - x) : 0;
    const sc = Math.min(h.raycast(x, y, a, MOM.see * TILE), MOM.see * TILE) - (t && Math.abs(angDiff(at, a)) < 1.3 ? 1000 : 0);
    if (sc > bs + 1) { bs = sc; best = a; }
  }
  return best;
}

/** Runs with the dogs, on her own storey only. */
export function updateMom(w: World, dt: number) {
  const m = w.mom, s = w.santa;
  if (!m || m.storey !== w.storey) return;
  m.t += dt; m.animT += dt; m.calm -= dt; m.hushT -= dt;
  m.loose = Math.max(0, m.loose - dt);
  const dx = s.x - m.x, dy = s.y - m.y, dist = Math.hypot(dx, dy), hot = m.hunting || m.state === 'dizzy';
  const awake = w.phase === 'play' && !w.hidden && w.time > 1.2;
  const los = awake && dist < MOM.see * 1.4 * TILE && w.house.lineOfSight(m.x, m.y, s.x, s.y);
  m.sees = los && (hot || (dist < MOM.see * TILE && Math.abs(angDiff(Math.atan2(dy, dx), m.dir)) < (MOM.fov * Math.PI) / 360));
  m.hears = awake && w.house.connected(m.x, m.y, s.x, s.y) && (dist < MOM.hear * TILE * w.noise || dist < MOM.r + SANTA.r + 2);
  if (m.sees || m.hears) m.lostT = 0; else m.lostT += dt;
  // She is right behind him: where he slipped to a moment ago is no secret.
  if (awake && m.lostT < 1) { m.lastSeen.x = s.x; m.lastSeen.y = s.y; }

  switch (m.state) {
    case 'idle':
      if (Math.hypot(m.home.x - m.x, m.home.y - m.y) > 20) { m.set('return'); break; }
      m.brake(dt);
      // Dozing, with a glance to one side and then the other.
      if (!m.sees && !m.hears) m.dir = turnTo(m.dir, m.rest + Math.sin(m.animT * 0.8) * 0.45, 1.6 * dt);
      w.sfx('mom_hum', m.x, m.y, 0.45, 9);
      notice(w, m, dist, dt);
      break;
    case 'return':
      if (m.walk(w, m.home, MOM.walk, dt)) { m.set('idle'); m.aware = 0; }
      notice(w, m, dist, dt);
      break;
    case 'spot':
      m.brake(dt); m.dir = turnTo(m.dir, Math.atan2(dy, dx), 10 * dt);
      if (m.t > MOM.spot) m.set('chase');
      break;
    case 'chase': chase(w, m, dist, dt); break;
    case 'hug': hug(w, m); break;
    case 'dizzy':
      m.x += m.vx * dt; m.y += m.vy * dt; m.vx *= Math.exp(-4 * dt); m.vy *= Math.exp(-4 * dt);
      if (m.t > MOM.dizzy) { m.lostT = m.sees ? 0 : m.lostT; m.set('chase'); }
      break;
    case 'happy':
      m.brake(dt);
      if (m.t > MOM.happy) m.set('return');
      break;
  }
  if (m.state !== 'hug') settle(w, m);
  if (Math.abs(Math.cos(m.dir)) > 0.2) m.facing = Math.cos(m.dir) > 0 ? 1 : -1;
  hush(w, m, dt);
}

/** Out of walls and furniture, and never into the lift. */
function settle(w: World, m: Mom) {
  w.house.collide(m, MOM.r, NO_STAIRS);
  const l = w.house.liftAt(toTile(m.x), toTile(m.y));
  if (l) m.y = (l.ty + 1) * TILE + MOM.r;
}

/** The chihuahua is making a scene: she looks up, and after a few yaps she comes. */
export function hearYaps(w: World, x: number, y: number) {
  const m = w.momHere, s = w.santa;
  if (!m || m.calm > 0 || (m.state !== 'idle' && m.state !== 'return') || Math.hypot(x - m.x, y - m.y) > YAP.carry || !w.house.connected(m.x, m.y, x, y)) return;
  m.aware = Math.min(1.05, m.aware + YAP.mom);
  m.lastSeen.x = s.x; m.lastSeen.y = s.y;
}

function notice(w: World, m: Mom, dist: number, dt: number) {
  if (m.calm > 0) { m.aware = 0; return; }
  const up = m.sees ? 1 + 3 * (1 - clamp(dist / (MOM.see * TILE), 0, 1)) : m.hears ? 1.2 : 0;
  if (up) m.dir = turnTo(m.dir, Math.atan2(w.santa.y - m.y, w.santa.x - m.x), 4 * dt);
  m.aware = clamp(m.aware + (up || -0.4) * dt, 0, 1);
  if (m.aware < 1) return;
  m.set('spot'); m.lostT = 0;
  w.fx.ring(m.x, m.y, 60, '#ff9ec4');
  w.sfx('mom_spot', m.x, m.y, 1, 6);
}

function chase(w: World, m: Mom, dist: number, dt: number) {
  const s = w.santa;
  if (m.lostT > MOM.lose) { w.fx.word('Oh well...', m.x, m.y - 110, '#ffd3e4', 24); m.aware = 0; m.set('return'); return; }
  if (!w.hidden && w.phase === 'play' && !s.on && s.z < SANTA.dodgeZ && s.inv <= 0 && dist < MOM.reach && w.house.lineOfSight(m.x, m.y, s.x, s.y)) {
    m.set('hug'); m.loose = 0; m.vx = m.vy = 0; w.grabs++;
    w.fx.shake = Math.max(w.fx.shake, 0.4);
    w.sfx('mom_grab', s.x, s.y); w.sfx('santa_yelp', s.x, s.y, 0.7);
    return;
  }
  if (s.on && m.lostT <= 0) {
    // He is up on the furniture: wait beside it with both arms out.
    if (m.walk(w, beside(w, m), MOM.run, dt)) m.dir = turnTo(m.dir, Math.atan2(s.y - m.y, s.x - m.x), 12 * dt);
    return;
  }
  if (m.walk(w, m.lastSeen, MOM.run, dt) && m.lostT > 0) m.dir += Math.sin(m.t * 3) * 2 * dt;
}

/** The free floor next to his perch that is closest to him (and to her). */
function beside(w: World, m: Mom): Pt {
  const f = w.santa.on!.full, s = w.santa, o = MOM.r + 1, x = clamp(s.x, f.x0 + 8, f.x1 - 8), y = clamp(s.y, f.y0 + 8, f.y1 - 8);
  let best: Pt = { x: m.x, y: m.y }, bs = 1e9;
  for (const k of [0, 40, -40, 80, -80]) for (const p of [{ x: x + k, y: f.y1 + o }, { x: f.x0 - o, y: y + k }, { x: f.x1 + o, y: y + k }, { x: x + k, y: f.y0 - o }]) {
    if (!w.house.circleFree(p.x, p.y, MOM.r - 1, NO_STAIRS)) continue;
    const sc = Math.hypot(p.x - s.x, p.y - s.y) + Math.hypot(p.x - m.x, p.y - m.y) * 0.3;
    if (sc < bs) { bs = sc; best = p; }
  }
  return best;
}

function hug(w: World, m: Mom) {
  const s = w.santa;
  m.x = s.x; m.y = s.y; m.dir = s.facing > 0 ? 0 : Math.PI;
  if (w.phase !== 'play') { letGo(w, m); m.set('return'); return; }
  if (m.t < MOM.hug || (w.trip && w.trip.kind !== 'lift')) return;
  letGo(w, m);
  m.set('happy'); m.calm = MOM.calm; m.aware = 0;
  m.keepsake = biteSanta(w, null) ?? m.keepsake;
  w.sfx('mom_hum', m.x, m.y, 0.9);
}

/** Steps back from him to where there is room. */
function letGo(w: World, m: Mom) {
  const s = w.santa, a = s.facing > 0 ? Math.PI : 0, H = w.house;
  m.loose = 0; m.vx = m.vy = 0; m.x = s.x + Math.cos(a) * 50; m.y = s.y;
  if (!H.circleFree(m.x, m.y, MOM.r, NO_STAIRS)) { const p = H.freeSpot(s.x, s.y, MOM.r); if (p) { m.x = p.x; m.y = p.y; } }
  m.dir = Math.atan2(s.y - m.y, s.x - m.x);
}

/** A jump in her arms: the first loosens the grip, the second within 2 s sets him free. */
export function wriggle(w: World) {
  const m = w.mom, s = w.santa;
  if (!m || m.state !== 'hug') return;
  if (m.loose <= 0) {
    m.loose = MOM.loose;
    w.fx.word('Once more!', s.x, s.y - 150, '#ffd3e4', 28); w.fx.stars(s.x, s.y, 50, 4); w.fx.shake = Math.max(w.fx.shake, 0.25);
    return;
  }
  letGo(w, m);
  const a = Math.atan2(m.y - s.y, m.x - s.x);
  m.set('dizzy'); m.vx = Math.cos(a) * 190; m.vy = Math.sin(a) * 190; m.lostT = 0;
  w.shakes++;
  w.sfx('mom_lost', m.x, m.y); w.fx.stars(m.x, m.y, 80, 8); w.fx.shake = Math.max(w.fx.shake, 0.3);
}

/** Santa left the storey (or the house): she shrugs and goes back to her chair. */
export function momGivesUp(w: World, at?: Pt) {
  const m = w.mom;
  if (!m || !(m.hunting || m.state === 'dizzy')) return;
  if (m.state === 'hug' && at) { m.x = at.x; m.y = at.y; } else if (m.state === 'hug') letGo(w, m);
  m.loose = 0; m.vx = m.vy = 0; m.aware = 0; m.set('return');
}

/** Dogs barking near her get shushed: they keep quiet and forget him sooner. */
function hush(w: World, m: Mom, dt: number) {
  if (m.state === 'hug' || m.state === 'dizzy' || m.state === 'spot') return;
  for (const d of w.dogs) {
    if (Math.hypot(d.x - m.x, d.y - m.y) > MOM.hush * TILE || !w.house.sameRoom(d.x, d.y, m.x, m.y)) continue;
    if (d.state !== 'alert' && d.state !== 'chase' && d.state !== 'search' && d.state !== 'foot' && d.state !== 'door') continue;
    d.barkT += dt;
    if (d.state === 'search') d.t += dt; else if (d.state === 'foot') d.footT += dt; else if (!d.sees && !d.hears) d.lostT += 2 * dt;
    if (m.hushT <= 0) { m.hushT = rand(3.5, 5); w.fx.word('Shh!', m.x, m.y - 110, '#ffd3e4', 26); }
  }
}

/** Called in small steps while Santa is on another storey. */
export function farMom(w: World, dt: number) {
  const m = w.mom!;
  m.t += dt; m.animT += dt; m.calm -= dt; m.aware = 0; m.sees = m.hears = false;
  if (m.state === 'idle') { m.dir = m.rest; return; }
  if (m.state === 'happy' && m.t < MOM.happy) return;
  if (m.state !== 'return') momGivesUp(w);
  m.set('return');
  if (m.walk(w, m.home, MOM.walk, dt)) m.set('idle');
  settle(w, m);
}
