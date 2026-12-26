// "A Pet for Christmas": a cute pet that adores Santa. Water makes it two, food after
// midnight makes it a biter. Light puts pets to sleep and scares biters away.
import { TILE, type ClothingId, type CritterPose } from '../types';
import { art } from '../art';
import { audio } from '../audio';
import { LATCH, PET, SANTA } from './config';
import { NO_STAIRS, centre, rectDist, toTile, type Pt } from './house';
import { findPath, lineWalkable } from './pathfinding';
import type { Lights, Zone } from './lights';
import { Rules, type Arc, type Brush, type NightBrush, type Pill } from './rules';
import { biteSanta, wornList } from './santa';
import { clamp, pick, rand, turnTo } from './util';
import { Walker } from './walker';
import type { World } from './world';

type CritterState =
  | 'box' | 'follow' | 'asleep' | 'split' | 'food' | 'eat' | 'turn'
  | 'prowl' | 'chase' | 'windup' | 'lunge' | 'latched' | 'tumble' | 'flee' | 'gloat' | 'snack';

export class Critter extends Walker {
  form: 'pet' | 'biter' = 'pet';
  state: CritterState = 'follow'; t = 0; animT = rand(0, 3);
  facing: -1 | 1 = 1;
  z = 0; vz = 0;
  /** Seconds before water can split it again, before it can bite again, until the next sound. */
  dry = 0; cd = 0; voice = rand(2, 5);
  /** Which breadcrumb of Santa's trail it walks to. */
  crumb = 0;
  /** Seconds since Santa left its storey. */
  alone = 0;
  food: Food | null = null; goal: Pt | null = null; /** A biter on its way to water. */ swim: Pt | null = null; aim = 0; hang = 0; piece: ClothingId | null = null; lostT = 9; last: Pt = { x: 0, y: 0 }; wait = 0; stuck = 0;
  constructor(public storey: number, x: number, y: number) { super(PET.r); this.x = x; this.y = y; this.opens = false; }
  set(s: CritterState) { if (this.state !== s) { this.state = s; this.t = 0; this.path = []; } }
  get awake() { return this.state !== 'asleep' && this.state !== 'box'; }
  get hunting() { const s = this.state; return s === 'chase' || s === 'windup' || s === 'lunge' || s === 'latched'; }

  pose(w: World): CritterPose {
    const s = this.state, p: CritterPose = { form: this.form, anim: 'idle', animT: this.animT, facing: s === 'latched' ? w.santa.facing : this.facing, speed: clamp(this.speed / PET.run, 0, 1) };
    if (s === 'split' || s === 'eat' || s === 'turn') { p.anim = s; p.animT = this.t; }
    else if (s === 'snack') p.anim = 'eat';
    else if (s === 'latched') p.anim = 'latched';
    else if (s === 'windup') p.anim = 'cower';
    else if (this.form === 'biter') p.anim = s === 'lunge' ? 'run' : this.speed > 130 ? 'run' : this.speed > 14 ? 'walk' : s === 'flee' ? 'cower' : 'idle';
    else if (this.speed > 14) p.anim = 'walk';
    else if (s === 'follow' && Math.hypot(w.santa.x - this.x, w.santa.y - this.y) < 1.8 * TILE) p.anim = 'adore';
    return p;
  }
}
interface Food { x: number; y: number; /** Cookie index on that storey; -1 = the kitchen counter. */ i: number }

export class Pets extends Rules {
  readonly lights: Lights;
  readonly list: Critter[];
  readonly puddles: Array<{ storey: number; x: number; y: number }>;
  /** Seconds left until midnight; below 0 = after. */
  clock: number;
  /** Never split, never turned. */
  good = true;
  splits = 0; turned = 0;
  private trail: Pt[] = [];
  private base = 0;

  constructor(w: World) {
    super(w);
    this.lights = w.lights!;
    const p = w.level.pet;
    this.list = [];
    if (p) {
      // A litter: the box and the free tiles of its room closest to it.
      const H = w.floors[p.storey].house, room = H.roomAt(centre(p.tx), centre(p.ty)), d = ([x, y]: [number, number]) => Math.hypot(x - p.tx, y - p.ty);
      const near = H.reachable.filter(([x, y]) => (x !== p.tx || y !== p.ty) && H.isFree(x, y) && H.roomAt(centre(x), centre(y)) === room).sort((a, b) => d(a) - d(b));
      for (const [x, y] of [[p.tx, p.ty] as [number, number], ...near].slice(0, PET.litter)) this.list.push(new Critter(p.storey, centre(x), centre(y)));
    }
    for (const c of this.list) c.set('box');
    this.puddles = (w.level.traps ?? []).filter((t) => t.kind === 'puddle').map((t) => ({ storey: t.at.storey, x: centre(t.at.tx), y: centre(t.at.ty) }));
    this.clock = w.level.midnight ?? PET.midnight;
  }
  get here() { return this.list.filter((c) => c.storey === this.w.storey); }
  get latched() { return this.list.filter((c) => c.state === 'latched'); }
  get late() { return this.clock <= 0; }
  /** Is there room for one more? The ones about to come out of the water count already. */
  private get room() { return this.list.length + this.list.filter((c) => c.state === 'split').length < PET.max; }
  get bodies() { return this.here.filter((c) => c.state !== 'latched'); }
  /** The music follows the biters, hunting or not. */
  get threats() { return this.here.filter((c) => c.form === 'biter').length; }
  winces() { return false; }
  lampOn(z: Zone) { if (this.here.some((c) => c.form === 'biter' && this.lights.at(c.storey, c.x, c.y) === z)) this.w.quote('hit', 0.2); }
  get hanging() { return this.latched.length; }
  get grip() { const l = this.latched; return l.length ? { left: 1 - Math.max(...l.map((c) => c.hang)) / LATCH.tug, y: 122 } : null; }

  update(dt: number) {
    const w = this.w, was = this.clock;
    if (w.phase === 'play') this.clock -= dt;
    if (was > 0 && this.clock <= 0) { audio.play('clock_midnight'); w.say('Midnight!\nNo more food for the pets!'); w.quote('mid', 0.6); }
    this.dropCrumbs();
    for (const c of [...this.list]) if (c.storey === w.storey) this.tick(c, dt); else w.elsewhere(c.storey, () => this.tick(c, dt));
    const L = this.here.filter((c) => c.state !== 'latched');
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, o = PET.r * 2 + 4 - d;
      if (o > 0) { a.x -= (dx / d) * o * 0.5; a.y -= (dy / d) * o * 0.5; b.x += (dx / d) * o * 0.5; b.y += (dy / d) * o * 0.5; }
    }
  }

  /** Santa took the stairs: what hangs on him comes along, the rest is on its own. */
  arrives() {
    for (const c of this.list) { if (c.state === 'latched') c.storey = this.w.storey; else if (c.form === 'biter') c.set('prowl'); c.alone = 0; }
    this.base += this.trail.length; this.trail = [];
  }

  private dropCrumbs() {
    const s = this.w.santa, l = this.trail[this.trail.length - 1];
    if (this.w.trip || s.airT >= 0 || s.on || (l && Math.hypot(l.x - s.x, l.y - s.y) < 26)) return;
    this.trail.push({ x: s.x, y: s.y });
    if (this.trail.length > 400) { this.trail.splice(0, 100); this.base += 100; }
  }

  private tick(c: Critter, dt: number) {
    const w = this.w;
    c.t += dt; c.animT += dt; c.dry -= dt; c.cd -= dt; c.voice -= dt; c.lostT += dt;
    if (c.form === 'pet') this.pet(c, dt); else this.biter(c, dt);
    if (c.state === 'latched') { c.x = w.santa.x; c.y = w.santa.y; return; }
    w.house.collide(c, c.r, NO_STAIRS);
    if (c.speed > 20 && Math.abs(c.vx) > 12) c.facing = c.vx > 0 ? 1 : -1;
  }

  // --------------------------------------------------------------- Pets ----

  private pet(c: Critter, dt: number) {
    const w = this.w, s = w.santa, lit = this.lights.lit(c.storey, c.x, c.y), dist = w.away ? 1e9 : Math.hypot(s.x - c.x, s.y - c.y);
    switch (c.state) {
      case 'box':
        // Wakes in its box as soon as he is there, light or no light.
        if (w.phase === 'play' && w.time > 1.4 && dist < 9 * TILE) { c.set('follow'); c.crumb = this.base; w.sfx('pet_coo', c.x, c.y); w.fx.word('!', c.x, c.y - 50, '#ffe082', 30); }
        return;
      case 'split': c.brake(dt); if (c.t >= PET.split) this.born(c); return;
      case 'eat': c.brake(dt); if (c.t >= PET.eat) { c.set('turn'); w.sfx('pet_turn', c.x, c.y); } return;
      case 'turn':
        c.brake(dt);
        if (c.t < PET.turn) return;
        c.form = 'biter'; c.set('prowl'); c.cd = 0.6; this.good = false; this.turned++;
        w.sfx('biter_cackle', c.x, c.y);
        return;
      case 'asleep':
        c.brake(dt);
        if (lit) return;
        if (c.t > 0.8) { c.set('follow'); c.crumb = this.base + Math.max(0, this.trail.length - 3); }
        return;
    }
    if (lit) { c.set('asleep'); c.food = null; return; }
    if (c.dry <= 0 && this.room && this.wet(c)) {
      c.set('split'); c.vx = c.vy = 0; this.good = false; this.splits++;
      w.sfx('pet_split', c.x, c.y);
      return;
    }
    if (this.late && c.state === 'follow' && (c.food = this.findFood(c))) { c.set('food'); w.sfx('pet_coo', c.x, c.y); }
    if (c.state === 'food') {
      const f = c.food;
      if (!f || (f.i >= 0 && w.pickups[f.i].taken)) { c.set('follow'); return; }
      const there = c.walk(w, f, PET.run * 0.8, dt);
      if (Math.hypot(f.x - c.x, f.y - c.y) < 26) { if (f.i >= 0) w.pickups[f.i].taken = true; w.sfx('cookie', c.x, c.y, 0.6); c.set('eat'); c.food = null; }
      else if (there || c.t > 5) c.set('follow');
      return;
    }
    if (w.away) { this.upAndDown(c, dt); return; }
    if (c.voice <= 0) { c.voice = rand(4, 9); w.sfx('pet_coo', c.x, c.y, 0.6, 1.5); }
    // Along his own footsteps, so the player decides which way they go.
    const rank = Math.min(7, this.list.indexOf(c)), keep = 46 + rank * 22;
    if (dist < keep) { c.brake(dt); c.stuck = 0; c.crumb = this.base + this.trail.length; c.dir = turnTo(c.dir, Math.atan2(s.y - c.y, s.x - c.x), 6 * dt); c.facing = s.x > c.x ? 1 : -1; return; }
    const v = dist > 4 * TILE ? PET.run : PET.follow;
    c.crumb = Math.max(c.crumb, this.base);
    let p = this.trail[c.crumb - this.base];
    while (p && Math.hypot(p.x - c.x, p.y - c.y) < 18) p = this.trail[++c.crumb - this.base];
    if (!p) { if (this.trail.length && dist > keep + 30) c.crumb = this.base + Math.max(0, this.trail.length - 2); p = { x: s.x, y: s.y }; }
    if (lineWalkable(w.house, c.x, c.y, p.x, p.y, 8)) { const d = Math.hypot(p.x - c.x, p.y - c.y) || 1; c.steer(((p.x - c.x) / d) * v, ((p.y - c.y) / d) * v, dt); c.path = []; }
    else c.walk(w, p, v, dt);
    // Lost the thread (he jumped over something, a door shut): cut to the newest footsteps.
    c.stuck = c.speed < 25 ? c.stuck + dt : 0;
    if (c.stuck > 0.7) { c.stuck = 0; c.crumb = this.base + Math.max(0, this.trail.length - 2); }
  }

  /** Waits a little at the stairs, then finds its way, if no door is in between. */
  private upAndDown(c: Critter, dt: number) {
    const w = this.w;
    c.brake(dt);
    c.alone += dt;
    if (c.alone < PET.stairs || w.phase !== 'play' || w.trip) return;
    const l = w.level.links.find((k) => [k.a, k.b].some((p) => p.storey === c.storey) && [k.a, k.b].some((p) => p.storey === w.realStorey));
    const from = l && (l.a.storey === c.storey ? l.a : l.b), to = l && (l.a.storey === c.storey ? l.b : l.a);
    if (!from || !to || !findPath(w.house, c.x, c.y, centre(from.tx), centre(from.ty))) { c.alone = 2; return; }
    const [ex, ey] = w.floors[to.storey].house.exitDir(to.tx, to.ty);
    c.storey = to.storey; c.x = centre(to.tx) + ex * TILE; c.y = centre(to.ty) + ey * TILE; c.vx = c.vy = 0; c.alone = 0; c.crumb = this.base;
  }

  private wet(c: Critter): boolean {
    if (this.puddles.some((p) => p.storey === c.storey && Math.abs(p.x - c.x) < 26 && Math.abs(p.y - c.y) < 20)) return true;
    // The bathroom floor: tiles in a room with a tub in it.
    const H = this.w.house, tx = toTile(c.x), ty = toTile(c.y);
    return H.plan.grid[ty]?.[tx] === '_' && H.colliders.some((k) => k.f.kind === 'special' && k.f.variant === 2 && H.roomAt(centre(k.f.tx), centre(k.f.ty)) === H.roomAt(c.x, c.y));
  }
  /** The drawing shows both hopping apart; then there really are two. A biter comes out as two biters. */
  private born(c: Critter) {
    const side = this.w.house.circleFree(c.x + 30, c.y, PET.r) ? 1 : -1, n = new Critter(c.storey, c.x + side * 26, c.y), wild = c.form === 'biter';
    c.set(wild ? 'prowl' : 'follow'); n.form = c.form; if (wild) { n.set('prowl'); n.cd = c.cd = 0.6; c.goal = c.swim = null; }
    c.dry = n.dry = wild ? PET.swim : PET.dry; n.crumb = c.crumb; n.facing = c.facing;
    this.list.push(n);
  }
  /** The closest water in the dark that a biter can walk to. */
  private pool(c: Critter): Pt | null {
    let best: Pt | null = null, bd = PET.thirst * TILE;
    for (const p of this.puddles) {
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      if (p.storey !== c.storey || d >= bd || this.lights.lit(c.storey, p.x, p.y) || !findPath(this.w.house, c.x, c.y, p.x, p.y)) continue;
      bd = d; best = { x: p.x, y: p.y };
    }
    return best;
  }

  private findFood(c: Critter): Food | null {
    const w = this.w, H = w.house;
    let best: Food | null = null, bd = PET.smell * TILE;
    const add = (x: number, y: number, i: number) => { const d = Math.hypot(x - c.x, y - c.y); if (d < bd && H.lineOfSight(c.x, c.y, x, y) && !this.lights.lit(c.storey, x, y)) { bd = d; best = { x, y, i }; } };
    w.pickups.forEach((p, i) => { if (p.kind === 'cookie' && !p.taken) add(p.x, p.y, i); });
    for (const k of H.colliders) if (k.f.kind === 'kitchen') add(clamp(c.x, k.full.x0 + 20, k.full.x1 - 20), k.full.y1 + 16, -1);
    return best;
  }

  // ------------------------------------------------------------- Biters ----

  private biter(c: Critter, dt: number) {
    const w = this.w, s = w.santa, here = !w.away && w.phase === 'play' && !w.hidden, dist = here ? Math.hypot(s.x - c.x, s.y - c.y) : 1e9;
    c.avoid ??= (tx, ty) => (this.lights.lit(c.storey, centre(tx), centre(ty)) ? 60 : 0);
    const lit = this.lights.lit(c.storey, c.x, c.y);
    if (lit && c.state === 'latched') { this.drop(c, rand(0, 6.28)); w.sfx('biter_hiss', c.x, c.y); }
    if (lit && c.state !== 'flee' && c.state !== 'tumble') { c.set('flee'); c.goal = this.dark(c); w.sfx('biter_hiss', c.x, c.y, 1, 0.3); }
    const sees = here && dist < PET.see * TILE && w.house.lineOfSight(c.x, c.y, s.x, s.y);
    if (sees || (here && dist < 5 * TILE * w.noise && w.house.connected(c.x, c.y, s.x, s.y))) { c.lostT = 0; c.last.x = s.x; c.last.y = s.y; }
    if (c.voice <= 0 && c.state !== 'latched') { c.voice = rand(2.5, 6); w.sfx('biter_cackle', c.x, c.y, 0.8, 1); }

    // Water does to a biter what it does to a pet, and a biter looks for it.
    if (c.state === 'split') { c.brake(dt); if (c.t >= PET.split) this.born(c); return; }
    if (c.dry <= 0 && (c.state === 'prowl' || c.state === 'chase') && this.room && this.wet(c)) {
      c.set('split'); c.vx = c.vy = 0; this.good = false; this.splits++;
      w.sfx('pet_split', c.x, c.y);
      return;
    }
    switch (c.state) {
      case 'prowl':
        if (c.lostT < 0.1) { c.set('chase'); w.sfx('biter_cackle', c.x, c.y); break; }
        c.wait -= dt;
        if (!c.swim && c.dry <= 0 && this.room && (c.swim = this.pool(c))) { c.goal = null; c.t = 0; }
        // Straight to the water, at a run.
        if (c.swim) { if (c.dry > 0 || c.walk(w, c.swim, PET.run * 0.8, dt) || c.t > 8) { c.swim = null; c.wait = rand(0.4, 1.6); } break; }
        if (c.goal) { if (c.walk(w, c.goal, 95, dt) || c.t > 6) { c.goal = null; c.wait = rand(0.4, 1.6); } break; }
        c.brake(dt);
        if (c.wait <= 0) { const H = w.house, near = H.reachable.filter(([x, y]) => Math.hypot(centre(x) - c.x, centre(y) - c.y) < 4 * TILE && !this.lights.lit(c.storey, centre(x), centre(y))); if (near.length) { const [x, y] = pick(near); c.goal = { x: centre(x), y: centre(y) }; c.t = 0; } c.wait = 1; }
        break;
      case 'chase': {
        if (c.lostT > 3 || !here) { c.set('prowl'); c.goal = null; break; }
        // Bait: a cookie on the way is hard to walk past.
        const f = this.findFood(c);
        if (f && f.i >= 0 && Math.hypot(f.x - c.x, f.y - c.y) < PET.bait * TILE) {
          c.walk(w, f, PET.run, dt);
          if (Math.hypot(f.x - c.x, f.y - c.y) < 22) { w.pickups[f.i].taken = true; w.sfx('cookie', c.x, c.y, 0.6); c.set('snack'); }
          break;
        }
        if (c.cd <= 0 && sees && dist < PET.range * TILE && !s.on && s.inv < 0.3 && this.latched.length < LATCH.maxDogs) { c.set('windup'); c.aim = Math.atan2(s.y - c.y, s.x - c.x); w.sfx('biter_hiss', c.x, c.y, 0.8, 0.2); break; }
        if (c.cd > 0 && dist < 60 || s.on && dist < 80) { c.brake(dt); c.facing = s.x > c.x ? 1 : -1; break; }
        // It does not step into the light: it waits at the edge.
        c.walk(w, c.last, PET.run, dt);
        break;
      }
      case 'windup': c.brake(dt); if (c.t > PET.windup) { c.aim = Math.atan2(s.y + s.vy * 0.12 - c.y, s.x + s.vx * 0.12 - c.x); c.set('lunge'); } break;
      case 'lunge':
        c.vx = Math.cos(c.aim) * PET.lungeV; c.vy = Math.sin(c.aim) * PET.lungeV; c.x += c.vx * dt; c.y += c.vy * dt; c.z = Math.sin((c.t / PET.lungeT) * Math.PI) * 16;
        if (here && dist < c.r + SANTA.r + 3 && s.z < SANTA.dodgeZ && !s.on && s.inv <= 0 && !w.held) {
          c.set('latched'); c.hang = 0; c.z = 0; w.latches++;
          w.sfx('bite', s.x, s.y, 0.5); w.sfx('santa_yelp', s.x, s.y, 0.8); w.fx.shake = Math.max(w.fx.shake, 0.3);
          break;
        }
        if (c.t > PET.lungeT) { c.z = 0; c.cd = 1.1; c.set('chase'); }
        break;
      case 'latched':
        if (w.phase !== 'play') { this.drop(c, rand(0, 6.28)); break; }
        c.hang += dt;
        if (Math.random() < dt * 6) w.fx.scraps(s.x, s.y, 45, 1);
        if (c.hang < LATCH.tug) break;
        this.drop(c, rand(0, 6.28)); c.set('gloat');
        if (wornList(s.wearing).length) biteSanta(w, null);
        w.sfx('biter_cackle', c.x, c.y);
        break;
      case 'gloat': if (c.t > 1.6) { c.cd = 0.8; c.set('chase'); } else { c.vx *= Math.exp(-3 * dt); c.vy *= Math.exp(-3 * dt); c.x += c.vx * dt; c.y += c.vy * dt; } break;
      case 'snack': c.brake(dt); if (c.t > PET.snack) { c.set('chase'); c.cd = 0.4; } break;
      case 'tumble':
        c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= Math.exp(-3.2 * dt); c.vy *= Math.exp(-3.2 * dt);
        c.vz -= 900 * dt; c.z = Math.max(0, c.z + c.vz * dt);
        if (c.t > 1.4) { c.z = 0; c.cd = 0.5; c.set(lit ? 'flee' : 'chase'); if (lit) c.goal = this.dark(c); }
        break;
      case 'flee':
        // Bright light! Out of here, or into the corner when there is no way out.
        if (!lit && c.t > 0.4) { c.set('prowl'); c.goal = null; c.wait = 0.8; break; }
        if (!c.goal) { c.brake(dt); if (c.t > 1) { c.t = 0; c.goal = this.dark(c); } break; }
        c.avoid = null;
        if (c.walk(w, c.goal, PET.run * 1.1, dt)) c.goal = null;
        c.avoid = (tx, ty) => (this.lights.lit(c.storey, centre(tx), centre(ty)) ? 60 : 0);
        break;
    }
  }
  /** The closest dark spot it can get to. */
  private dark(c: Critter): Pt | null {
    const H = this.w.house;
    let best: Pt | null = null, bd = 1e9;
    for (const [x, y] of H.reachable) {
      const px = centre(x), py = centre(y), d = Math.hypot(px - c.x, py - c.y);
      if (d >= bd || !H.isFree(x, y) || this.lights.lit(c.storey, px, py) || !findPath(H, c.x, c.y, px, py)) continue;
      bd = d; best = { x: px, y: py };
    }
    return best;
  }
  private drop(c: Critter, a: number) {
    const s = this.w.santa;
    c.set('tumble'); c.x = s.x + Math.cos(a) * 18; c.y = s.y + Math.sin(a) * 18; c.z = 30; c.vz = 180; c.vx = Math.cos(a) * 260; c.vy = Math.sin(a) * 260; c.lostT = 0;
  }
  /** Dev link (devjump.ts): the house as full as `n`, around Santa. `wild`: biters, else pets at his heels. */
  crowd(n: number, wild: boolean) {
    const w = this.w, s = w.santa, H = w.house, d = ([x, y]: [number, number]) => Math.hypot(centre(x) - s.x, centre(y) - s.y);
    const near = H.reachable.filter((p) => H.isFree(p[0], p[1]) && d(p) > (wild ? 2.5 : 0.8) * TILE && H.connected(centre(p[0]), centre(p[1]), s.x, s.y)).sort((a, b) => d(a) - d(b));
    for (const c of this.list) { if (c.state === 'box') { c.set('follow'); c.crumb = this.base; } if (wild) { c.form = 'biter'; c.set('prowl'); } }
    for (const [x, y] of near) { if (this.list.length >= Math.min(n, PET.max)) break; const c = new Critter(w.storey, centre(x), centre(y)); if (wild) { c.form = 'biter'; c.set('prowl'); c.dry = PET.swim; } c.crumb = this.base; this.list.push(c); }
    if (wild) this.good = false;
  }
  /** Santa jumped. */
  jumped() {
    const w = this.w, L = this.latched;
    L.forEach((c, i) => this.drop(c, (i / L.length) * Math.PI * 2 + rand(0, 1)));
    w.shakes += L.length;
    if (L.length) { w.sfx('biter_hiss', w.santa.x, w.santa.y); w.fx.stars(w.santa.x, w.santa.y, 45, 6); w.fx.shake = Math.max(w.fx.shake, 0.25); }
  }

  /** Grinch night: the tree takes the fuse with it. Every lamp is out, so whoever slept in the light is up again, and the biters come to look. */
  treeFell(at: Pt, storey: number) {
    this.lights.blow();
    for (const c of this.list) {
      if (c.state === 'box') { c.set('follow'); c.crumb = this.base; }
      if (c.form === 'biter' && c.storey === storey && c.state !== 'latched') { c.lostT = 0; c.last.x = at.x; c.last.y = at.y; }
    }
    return 'The fuse blew!\nEverybody is awake!';
  }
  /** Nobody furry may be up when he leaves: asleep in the light or behind a shut door is fine. */
  blockExit(): string | null {
    const w = this.w, f = w.hearth, x = (f.x0 + f.x1) / 2, y = f.y1 + 30, dark = !this.lights.lit(w.storey, x, y);
    if (dark && this.here.some((k) => k.form === 'biter' && k.state !== 'flee' && rectDist(f, k.x, k.y) < PET.exit * TILE && w.house.connected(k.x, k.y, x, y))) return 'The biters would get out!\nSwitch on the light.';
    const up = this.list.some((k) => {
      if (k.form !== 'pet' || !k.awake) return false;
      if (k.storey === w.storey) return w.house.connected(k.x, k.y, x, y);
      const l = w.level.links.map((q) => (q.a.storey === k.storey ? q.a : q.b)).find((p) => p.storey === k.storey);
      return !!l && !!findPath(w.floors[k.storey].house, k.x, k.y, centre(l.tx), centre(l.ty));
    });
    return up ? 'The pet is still up! Put it to\nbed: a lit room or a shut door.' : null;
  }

  hint(key: string) {
    const w = this.w, u = w.usable;
    if (this.hanging) return null;
    if (u?.kind === 'light') return u.zone.lit ? null : `${key} to switch on the light`;
    if (this.here.some((c) => c.hunting)) return 'Biters hate the light!';
    return w.time > 3 && w.time < 6 && this.here.some((c) => c.state === 'follow') ? 'It walks where you walk.\nKeep it off the water!' : null;
  }
  pill(): Pill {
    const late = this.late;
    return { big: late ? 'No food!' : `${Math.ceil(this.clock)} s`, small: late ? 'Past midnight' : 'To midnight', hot: this.clock < 5, clock: late ? 1 : Math.min(1, 1 - this.clock / (this.w.level.midnight ?? PET.midnight)) };
  }
  note() { return this.good ? 'You followed the rules!' : null; }
  snapshot() {
    return { pets: { clock: +this.clock.toFixed(1), good: this.good, splits: this.splits, turned: this.turned, list: this.list.map((c) => ({ form: c.form, state: c.state, storey: c.storey, x: Math.round(c.x), y: Math.round(c.y) })) } };
  }

  drawFloor({ ctx, w }: Brush) {
    for (const p of this.puddles) if (p.storey === w.storey) { ctx.save(); ctx.translate(p.x, p.y); art.drawTrap(ctx, 'puddle', 0, w.time); ctx.restore(); }
  }
  drawSprites(b: Brush) { for (const c of this.bodies) if (b.seen(c)) b.add(c.y, () => this.draw(b, c)); }
  drawOnSanta(b: Brush) { for (const c of this.latched) this.draw(b, c); }
  private draw({ ctx, w, shadow }: Brush, c: Critter) {
    const s = w.santa;
    ctx.save();
    if (c.state === 'latched') ctx.translate(s.x, s.y - s.z);
    else {
      ctx.translate(c.x, c.y);
      shadow(c.x, c.y, 12, c.z);
      ctx.translate(0, -c.z);
      if (c.state === 'asleep') ctx.scale(1.08, 0.86 + 0.02 * Math.sin(c.animT * 2)); // curled up
      if (c.state === 'tumble') ctx.rotate(c.t * 9 * (c.vx > 0 ? 1 : -1) * Math.max(0, 1 - c.t));
    }
    art.drawCritter(ctx, c.pose(w));
    ctx.restore();
  }
  drawNight({ spot }: NightBrush) { for (const c of this.here) spot(c.x, c.y - 14, c.hunting ? 90 : 75, 0.6); }
  drawMeters(ctx: CanvasRenderingContext2D, _arc: Arc) {
    ctx.save(); ctx.globalAlpha = 0.9; ctx.font = '800 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3d2417'; ctx.lineWidth = 4;
    for (const c of this.here) if (c.state === 'asleep') { const q = (c.animT * 0.7) % 1, x = c.x + 16 + q * 8, y = c.y - 34 - q * 20; ctx.strokeText('z', x, y); ctx.fillText('z', x, y); }
    ctx.restore();
  }
}
