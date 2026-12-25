// Outpost 31: six huskies, one of which is something else. Its breath gives it away.
// Shut it in the kennel, or meet it when it stops pretending.
import { TILE, type CreaturePose } from '../types';
import { SET_PIECES } from '../levels/bonus';
import { art } from '../art';
import { LATCH, SANTA } from './config';
import { Beast, creaturesOf, darkSpot, drawBeast, nearby, spread } from './beasts';
import { centre, type Door, type Pt } from './house';
import type { Zone } from './lights';
import { findPath } from './pathfinding';
import { Rules, type Brush, type NightBrush, type Pill } from './rules';
import { biteSanta } from './santa';
import { rand } from './util';
import type { World } from './world';

type S = 'sleep' | 'idle' | 'follow' | 'shoo' | 'bed' | 'snack' | 'wild' | 'turn' | 'reveal' | 'caught'
  | 'prowl' | 'chase' | 'windup' | 'lunge' | 'latched' | 'tumble' | 'gloat' | 'flee';
/** Distances in tiles, speeds in world units, times in seconds. */
const O = {
  wake: 1.7, see: 6, /** They keep this far behind him, out of the 2 tiles that count. */ gap: 2.4, walk: 95, trot: 190, bed: 11,
  near: 2, nearMax: 4, clock: 60, wild: 8, turn: 3, pack: 3,
  run: 246, range: 1.7, windup: 0.42, lungeV: 520, lungeT: 0.34, gen: 10, cool: 60,
};

class Husky extends Beast<S> {
  /** The one that is not a husky (yet still looks like one). */
  fake = false; monster = false; aim = 0; hang = 0; calm = 0;
}

export class Outpost extends Rules {
  readonly list: Husky[];
  state: 'hunt' | 'caught' | 'loose' = 'hunt';
  clock = O.clock; nearT = 0; genCd = 0; howls = 0; private wasShut = false;
  private kennel: Door; private room: number; private beds: Pt[];
  private rec: Array<[number, number]> = [];

  constructor(w: World) {
    super(w);
    const H = w.house, k = SET_PIECES.outpost.kennelDoor, tree = H.tree!;
    this.kennel = H.doorAt(k.tx, k.ty)!;
    this.room = H.roomAt(centre(k.tx), centre(k.ty - 1));
    this.beds = w.plan.furniture.filter((f) => f.kind === 'dogbed').map((f) => ({ x: centre(f.tx), y: centre(f.ty) + 4 }));
    // The rec room stays locked until the thing is dealt with, one way or the other.
    const rec = H.roomAt(tree.x0 + 10, tree.y0 + 10);
    for (const d of H.doors) if ([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([x, y]) => H.room[(d.ty + y) * H.w + d.tx + x] === rec)) { this.rec.push([d.tx, d.ty]); H.lock(d.tx, d.ty, true); }
    this.list = creaturesOf(w).map((c, i) => new Husky('husky', c.storey, c.spot, c.asleep ? 'sleep' : 'idle', 17, i));
    for (const h of this.list) h.opens = false;
    const free = this.list.filter((h) => H.roomAt(h.x, h.y) !== rec);
    free[Math.floor(Math.random() * free.length)].fake = true;
  }
  get fake() { return this.list.find((h) => h.fake)!; }
  get loose() { return this.list.filter((h) => h.monster && h.state !== 'caught'); }
  get latched() { return this.list.filter((h) => h.state === 'latched'); }
  get bodies() { return this.list.filter((h) => h.state !== 'latched').map((h) => ({ x: h.x, y: h.y, hunting: h.monster && (h.state === 'chase' || h.state === 'windup' || h.state === 'lunge') })); }
  get threats() { return this.loose.length; }
  get hanging() { return this.latched.length; }
  get grip() { const l = this.latched; return l.length ? { left: 1 - Math.max(...l.map((c) => c.hang)) / LATCH.tug, y: 122 } : null; }
  get goal() { return this.state === 'hunt' ? { storey: 0, x: centre(this.kennel.tx), y: centre(this.kennel.ty) + TILE } : null; }
  get danger() { return this.latched.length > 0 || this.loose.some((h) => h.state === 'lunge' && Math.hypot(h.x - this.w.santa.x, h.y - this.w.santa.y) < 2 * TILE); }
  private lit(p: Pt) { return !!this.w.lights?.lit(0, p.x, p.y); }

  update(dt: number) {
    const w = this.w, s = w.santa;
    this.genCd -= dt;
    if (w.phase === 'play' && this.state === 'hunt') this.watch(dt);
    for (const h of this.list) {
      h.tick(dt); h.calm -= dt;
      if (h.monster) this.wild(h, dt); else this.husky(h, dt);
      if (h.state !== 'latched') w.house.collide(h, h.r);
      if (h.state !== 'windup' && h.state !== 'lunge') h.turn();
      if (h.state === 'latched') { h.x = s.x; h.y = s.y; }
    }
    spread(this.list.filter((h) => h.state !== 'latched' && h.state !== 'sleep' && h.state !== 'bed' && h.state !== 'lunge'), 34);
  }

  /** The door of the kennel, and how long the thing still keeps up the act. */
  private watch(dt: number) {
    const w = this.w, f = this.fake, H = w.house, shut = !this.kennel.want && this.kennel.open < 0.5;
    this.clock -= dt;
    if (this.near(f.x, f.y, O.near)) this.nearT += dt;
    if (shut && !this.wasShut && H.roomAt(w.santa.x, w.santa.y) !== this.room) {
      const inside = this.list.filter((h) => H.roomAt(h.x, h.y) === this.room);
      if (inside.includes(f)) { this.catch(f); return; }
      if (inside.length) this.howl(inside[0]);
    }
    this.wasShut = shut;
    if (this.nearT > O.nearMax || this.clock <= 0) this.reveal(f);
  }
  private open() { this.rec.forEach(([x, y]) => this.w.house.lock(x, y, false)); }
  private catch(f: Husky) {
    const w = this.w;
    this.state = 'caught'; this.open(); w.house.lock(this.kennel.tx, this.kennel.ty, true);
    f.set('caught'); f.monster = true; f.kind = 'impostor';
    w.sfx('impostor_screech', f.x, f.y); w.fx.shake = 0.5; w.say('Got it! It stays in there.\nThe rec room is open.'); w.quote('mid', 0.9);
  }
  private howl(by: Husky) {
    const w = this.w;
    this.howls++;
    w.sfx('husky_howl', by.x, by.y); w.say('That was a real dog!\nLet it out again.');
    for (const h of this.list) if (!h.monster) { h.set('wild'); h.wait = 0; }
  }
  private reveal(f: Husky) {
    const w = this.w;
    this.state = 'loose'; this.open();
    f.set('reveal'); f.monster = true; f.kind = 'impostor'; f.opens = true;
    w.sfx('impostor_reveal', f.x, f.y); w.fx.shake = Math.max(w.fx.shake, 0.6); w.say('It is not a dog! Light scares it.\nThe rec room is open.'); w.quote('mid', 0.8);
  }

  // ------------------------------------------------------------ Huskies ----
  private husky(h: Husky, dt: number) {
    const w = this.w, s = w.santa, H = w.house, play = w.phase === 'play', dist = Math.hypot(s.x - h.x, s.y - h.y);
    const sees = play && dist < O.see * TILE && H.lineOfSight(h.x, h.y, s.x, s.y);
    if (sees) { h.lostT = 0; h.last = { x: s.x, y: s.y }; }
    switch (h.state) {
      case 'sleep':
        if (sees && (dist < O.wake * TILE || dist < 4 * TILE * w.noise && w.noise > 0.5)) { h.set('idle'); h.wait = 0.6; w.sfx('husky_whine', h.x, h.y, 0.8); }
        break;
      case 'idle': {
        if (sees && h.calm <= 0 && this.state === 'hunt' && h.t > 0.6) { h.set('follow'); break; }
        if (h.goal) { if (h.walk(w, h.goal, O.walk, dt) || h.t > 7) { h.goal = null; h.t = 0; h.wait = rand(1, 3); } break; }
        h.brake(dt);
        if (h.wait <= 0) { h.goal = nearby(w, h.home, 2.6); h.wait = 1; }
        break;
      }
      case 'follow': {
        if (h.lostT > 4 || this.state !== 'hunt') { h.calm = 2; h.set('idle'); break; }
        const c = h.fake ? null : this.cookie1(h);
        if (c) { h.set('snack'); h.goal = c; break; }
        // The kennel is home: in there it looks for its bed.
        if (H.roomAt(h.x, h.y) === this.room && h.calm <= 0) {
          const bed = this.beds.find((b) => !this.list.some((o) => o !== h && Math.hypot(o.x - b.x, o.y - b.y) < 30));
          if (bed) { h.set('bed'); h.goal = bed; break; }
        }
        const p = this.gapTo(h);
        if (dist > O.gap * TILE || !sees) h.walk(w, p, O.trot, dt); else { h.brake(dt); h.towards(s); if (h.voice <= 0) { h.voice = rand(5, 11); w.sfx('husky_whine', h.x, h.y, 0.6, 1.5); } }
        break;
      }
      case 'snack': {
        const p = w.pickups.find((q) => q.kind === 'cookie' && !q.taken && h.goal && q.x === h.goal.x && q.y === h.goal.y);
        if (!p || h.t > 6) { h.set('idle'); break; }
        if (h.walk(w, p, O.trot, dt) || Math.hypot(p.x - h.x, p.y - h.y) < 26) { p.taken = true; w.sfx('cookie', h.x, h.y, 0.6); w.fx.word('Yum!', h.x, h.y - 50, '#ffe082', 22); h.set('idle'); h.wait = 1.4; h.t = -0.8; }
        break;
      }
      case 'bed':
        if (h.goal && !h.walk(w, h.goal, O.walk * 1.3, dt) && h.t < 6) break;
        h.goal = null; h.brake(dt);
        if (h.t > O.bed) { h.calm = 5; h.set('idle'); }
        break;
      case 'shoo': if (!h.goal || h.walk(w, h.goal, 236, dt) || h.t > 2) { h.calm = 2.5; h.set('idle'); } break;
      case 'wild':
        if (h.t > O.wild) { h.calm = 1; h.set('idle'); break; }
        if (!h.goal || h.walk(w, h.goal, 225, dt)) h.goal = nearby(w, h, 5);
        if (h.voice <= 0) { h.voice = rand(1.5, 4); w.sfx(Math.random() < 0.4 ? 'husky_howl' : 'husky_whine', h.x, h.y, 0.7, 1); }
        break;
      case 'turn':
        h.brake(dt);
        if (h.t > O.turn) { h.monster = true; h.kind = 'impostor'; h.opens = true; h.set('chase'); w.sfx('impostor_reveal', h.x, h.y); }
        break;
    }
  }
  private gapTo(h: Husky): Pt { return h.lostT < 0.1 ? this.w.santa : h.last; }
  private cookie1(h: Husky): Pt | null {
    const w = this.w, p = w.pickups.find((q) => q.kind === 'cookie' && !q.taken && Math.hypot(q.x - h.x, q.y - h.y) < 3.5 * TILE && w.house.lineOfSight(h.x, h.y, q.x, q.y));
    return p ? { x: p.x, y: p.y } : null;
  }

  // -------------------------------------------------------- What it is ----
  private wild(h: Husky, dt: number) {
    const w = this.w, s = w.santa, H = w.house, here = w.phase === 'play' && !w.trip, dist = here ? Math.hypot(s.x - h.x, s.y - h.y) : 1e9;
    h.avoid ??= (tx, ty) => (this.lit({ x: centre(tx), y: centre(ty) }) ? 60 : 0);
    const lit = this.lit(h), sees = dist < 7 * TILE && H.lineOfSight(h.x, h.y, s.x, s.y);
    if (sees || (dist < 6 * TILE * w.noise && w.noise > 0.5)) { h.lostT = 0; h.last = { x: s.x, y: s.y }; }
    if (lit && h.state !== 'flee' && h.state !== 'caught' && h.state !== 'reveal' && h.state !== 'tumble') {
      if (h.state === 'latched') this.drop(h, rand(0, 6.28)); else { h.set('flee'); h.goal = darkSpot(w, w.lights!, h); }
      w.sfx('impostor_screech', h.x, h.y, 0.9, 0.5);
    }
    if (h.state !== 'latched' && h.state !== 'reveal' && h.state !== 'caught' && this.loose.length < O.pack) {
      const o = this.list.find((q) => q.state === 'sleep' && Math.hypot(q.x - h.x, q.y - h.y) < 36);
      if (o) { o.set('turn'); w.sfx('impostor_screech', o.x, o.y, 0.8); }
    }
    switch (h.state) {
      case 'reveal': h.vx = h.vy = 0; if (h.t > 1.7) h.set('chase'); break;
      case 'caught':
        h.brake(dt);
        if (h.t > 2 && h.voice <= 0) { h.voice = rand(3, 6); this.kennel.shake = 1; w.sfx('door_locked_thud', centre(this.kennel.tx), centre(this.kennel.ty), 0.6); if (Math.random() < 0.5) w.sfx('impostor_screech', h.x, h.y, 0.5); }
        break;
      case 'prowl': {
        if (h.lostT < 0.1) { h.set('chase'); w.sfx('impostor_screech', h.x, h.y, 0.9, 2); break; }
        if (h.goal) { if (h.walk(w, h.goal, 140, dt) || h.t > 8) { h.goal = null; h.wait = rand(0.3, 1); } break; }
        h.brake(dt);
        if (h.wait <= 0) {
          // Sleeping dogs draw it.
          const o = this.loose.length < O.pack ? this.list.find((q) => q.state === 'sleep' && !this.lit(q) && findPath(H, h.x, h.y, q.x, q.y, { door: 1 })) : null;
          h.goal = o ? { x: o.x, y: o.y } : nearby(w, h, 6); h.t = 0; h.wait = 1;
        }
        break;
      }
      case 'chase':
        if (h.lostT > 3.5 || !here) { h.set('prowl'); break; }
        if (h.cd <= 0 && sees && dist < O.range * TILE && !s.on && s.inv < 0.3 && this.latched.length < 2) { h.set('windup'); h.towards(s); w.sfx('impostor_screech', h.x, h.y, 0.7, 0.8); break; }
        if (h.cd > 0 && dist < 70 || s.on && dist < 90) { h.brake(dt); h.towards(s); break; }
        h.walk(w, h.last, O.run, dt);
        break;
      case 'windup': h.brake(dt); if (h.t > O.windup) { h.aim = Math.atan2(s.y + s.vy * 0.12 - h.y, s.x + s.vx * 0.12 - h.x); h.set('lunge'); } break;
      case 'lunge':
        h.vx = Math.cos(h.aim) * O.lungeV; h.vy = Math.sin(h.aim) * O.lungeV; h.x += h.vx * dt; h.y += h.vy * dt; h.z = Math.sin((h.t / O.lungeT) * Math.PI) * 18;
        if (dist < h.r + SANTA.r + 3 && s.z < SANTA.dodgeZ && !s.on && s.inv <= 0) {
          h.set('latched'); h.hang = 0; h.z = 0; w.latches++;
          w.sfx('bite', s.x, s.y, 0.5); w.sfx('santa_yelp', s.x, s.y, 0.8); w.fx.shake = Math.max(w.fx.shake, 0.35);
        } else if (h.t > O.lungeT) { h.z = 0; h.cd = 1.1; h.set('chase'); }
        break;
      case 'latched':
        if (!here) { this.drop(h, rand(0, 6.28)); break; }
        h.hang += dt;
        if (Math.random() < dt * 6) w.fx.scraps(s.x, s.y, 45, 1);
        if (h.hang < LATCH.tug) break;
        this.drop(h, rand(0, 6.28)); h.set('gloat'); biteSanta(w, null);
        break;
      case 'gloat': h.slide(dt); h.z = Math.max(0, h.z - 200 * dt); if (h.t > 1.6) { h.z = 0; h.cd = 0.8; h.set('chase'); } break;
      case 'tumble':
        h.slide(dt); h.vz -= 900 * dt; h.z = Math.max(0, h.z + h.vz * dt);
        if (h.t > 1.5) { h.z = 0; h.cd = 0.6; h.set('chase'); }
        break;
      case 'flee': {
        if (!lit && h.t > 0.5) { h.set('prowl'); break; }
        if (!h.goal) { h.brake(dt); if (h.t > 1) { h.t = 0; h.goal = darkSpot(w, w.lights!, h); } break; }
        const a = h.avoid; h.avoid = null;
        if (h.walk(w, h.goal, O.run * 1.1, dt)) h.goal = null;
        h.avoid = a;
        break;
      }
    }
  }
  private drop(h: Husky, a: number) {
    const s = this.w.santa;
    h.set('tumble'); h.x = s.x + Math.cos(a) * 18; h.y = s.y + Math.sin(a) * 18; h.z = 30; h.vz = 180; h.vx = Math.cos(a) * 270; h.vy = Math.sin(a) * 270; h.lostT = 0;
  }

  /** Shakes the thing off; a real dog close by gets out of the way. */
  jumped() {
    const w = this.w, s = w.santa, L = this.latched, H = w.house;
    L.forEach((h, i) => this.drop(h, (i / L.length) * 6.28 + rand(0, 1)));
    if (L.length) { w.shakes += L.length; w.sfx('dog_tumble', s.x, s.y); w.fx.stars(s.x, s.y, 45, 6); w.fx.shake = Math.max(w.fx.shake, 0.25); }
    for (const h of this.list) if (!h.monster && h.state !== 'shoo' && h.state !== 'turn' && h.state !== 'wild' && this.near(h.x, h.y, 2)) {
      const dx = h.x - s.x, dy = h.y - s.y;
      let best: Pt | null = null, bs = 0;
      for (const [tx, ty] of H.reachable) {
        const x = centre(tx), y = centre(ty), d = Math.hypot(x - h.x, y - h.y);
        if (d > 5 * TILE || !H.isFree(tx, ty)) continue;
        const v = ((x - h.x) * dx + (y - h.y) * dy) / (Math.hypot(dx, dy) || 1) - d * 0.3;
        if (v > bs && H.lineOfSight(h.x, h.y, x, y)) { bs = v; best = { x, y }; }
      }
      h.set('shoo'); h.goal = best; w.sfx('husky_whine', h.x, h.y, 0.9, 0.3);
    }
  }
  lampOn(z: Zone) {
    const w = this.w, g = SET_PIECES.outpost.generatorSwitch;
    if (z.at.tx !== g.tx || z.at.ty !== g.ty) return;
    if (this.genCd > 0) { w.say(`The generator needs\n${Math.ceil(this.genCd)} s to cool down.`); return; }
    this.genCd = O.cool;
    for (const o of w.lights!.zones) { o.lit = true; o.left = O.gen; }
    w.sfx('generator_on', w.santa.x, w.santa.y); w.fx.shake = Math.max(w.fx.shake, 0.4);
  }
  /** Grinch night: the lamps go out, the real dogs run about howling, and the kennel door does not hold what is in there. */
  treeFell(at: Pt) {
    const w = this.w, was = this.state;
    w.lights?.blow();
    if (was === 'caught') { this.state = 'loose'; w.house.lock(this.kennel.tx, this.kennel.ty, false); this.kennel.shake = 1; }
    for (const h of this.list) {
      if (h.monster) {
        if (h.state === 'latched') continue;
        if (h.state === 'caught' || h.state === 'flee') { h.opens = true; h.set('prowl'); }
        h.lostT = 0; h.last = { x: at.x, y: at.y };
      } else if (h.state !== 'turn') { h.set('wild'); h.wait = 0; h.voice = rand(0, 1.2); }
    }
    w.sfx('husky_howl', at.x, at.y);
    return was === 'caught' ? 'The kennel door flew open!\nIt is out, and the lamps are dead!' : was === 'loose' ? 'The lamps went out!\nEverybody is awake!' : null;
  }
  lockedLine(o: Door) { return o === this.kennel ? 'That door stays shut!' : 'Locked. First find the husky\nthat has no breath!'; }

  // ----------------------------------------------------- Told and shown ----
  hint(key: string) {
    const w = this.w, H = w.house, u = w.usable;
    if (this.latched.length) return 'Jump to shake it off!';
    if (this.state === 'loose') return this.loose.some((h) => h.state === 'chase') && !this.lit(w.santa) ? 'It keeps out of lit rooms.\nFind a light switch!' : null;
    if (this.state === 'caught') return null;
    if (u?.kind === 'door' && u.door.locked) return 'Locked until the odd dog\nis in the kennel';
    const out = H.roomAt(w.santa.x, w.santa.y) !== this.room, k = this.kennel;
    if (out && k.want && u?.kind === 'door' && u.door === k && this.list.some((h) => H.roomAt(h.x, h.y) === this.room)) return `No breath on that one?\n${key} to shut it in!`;
    if (w.time < 6) return 'Five huskies breathe out fog.\nOne does not...';
    if (w.time < 14) return 'Huskies follow you. Lead the odd\none to the kennel, shut the door!';
    return null;
  }
  pill(): Pill | null {
    if (this.state === 'caught') return { big: 'Caught', small: 'The odd dog', hot: false, clock: null };
    if (this.state === 'loose') return { big: String(this.loose.length), small: 'On the loose', hot: true, clock: null };
    return { big: `${Math.max(0, Math.ceil(this.clock))} s`, small: 'No breath?', hot: this.clock < 15 || this.nearT > O.nearMax * 0.6, clock: null };
  }
  guest(): CreaturePose { return { kind: 'husky', anim: 'idle', animT: 0, facing: 1, away: false, speed: 0, breath: false, look: 0 }; }
  snapshot() { return { outpost: { state: this.state, clock: +this.clock.toFixed(1), nearT: +this.nearT.toFixed(2), genCd: +this.genCd.toFixed(1), howls: this.howls, loose: this.loose.length, list: this.list.map((h) => ({ state: h.state, fake: h.fake, monster: h.monster, x: Math.round(h.x), y: Math.round(h.y) })) } }; }

  private look(h: Husky): CreaturePose {
    if (h.state === 'turn') return h.pose('idle', { kind: 'impostor', phase: (h.t / O.turn) * 0.95 });
    if (!h.monster) return h.pose(h.state === 'sleep' || (h.state === 'bed' && !h.goal) ? 'sleep' : h.state === 'follow' && h.speed < 16 && Math.sin(h.animT * 0.7) > 0.8 ? 'alert' : h.gait(140), { breath: !h.fake });
    if (h.state === 'reveal' || h.state === 'caught') return h.pose('special', { phase: Math.min(1, h.t / 1.6) });
    return h.pose(h.state === 'windup' || h.state === 'lunge' ? 'attack' : h.state === 'tumble' ? 'stunned' : h.gait(140), { phase: 1 });
  }
  drawSprites(b: Brush) { for (const h of this.list) if (h.state !== 'latched') drawBeast(b, h, this.look(h), h.monster ? 0 : 19); }
  drawOnSanta({ ctx, w }: Brush) {
    const s = w.santa;
    for (const h of this.latched) { ctx.save(); ctx.translate(s.x, s.y); art.drawCreature(ctx, h.pose('latched', { facing: s.facing, z: s.z, phase: 1 })); ctx.restore(); }
  }
  drawNight({ spot }: NightBrush) { for (const h of this.list) if (h.state !== 'latched') spot(h.x, h.y - 14, h.monster ? 100 : 80, h.monster ? 0.65 : 0.6); }
}
