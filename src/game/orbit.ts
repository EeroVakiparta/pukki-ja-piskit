// Dog Star Station: no gravity. Santa cannot walk. He holds on to a wall, a piece of furniture or
// a floor handle, points the stick and pushes off with JUMP: then he flies in a straight line at
// a constant speed until he reaches something to grab. A gentle stick crawls along what he holds.
// The station dog floats too, and jumps at the place where Santa WAS when it coiled up.
import { TILE } from '../types';
import { orbitArt, orbitLook } from '../art/orbit';
import { ORBIT_SET } from '../levels/special-orbit';
import { SANTA } from './config';
import type { Controls } from './input';
import { rectDist, type Door, type Pt } from './house';
import { tileRect } from './doors';
import { Rules, type Brush, type NightBrush, type Pill } from './rules';
import { biteSanta, setAnim } from './santa';
import { angDiff, clamp, damp, rand } from './util';
import type { Pickup, World } from './world';

/** Every feel number of the station. Speeds in world units per second (a tile is 64). */
export const ORBIT = {
  /** Push-off speed; with a cookie in him; tumbling after a bump or a shake-off. */
  fly: 235, jet: 300, spin: 135,
  crawl: 62,
  /** He cannot grab again before he has travelled this far. */
  grabAfter: 10,
  /** A flight that passes this close to a floor handle stops there. */
  handle: 24,
  /** The aim bends this far (radians) towards a handle, a hatch or the tree. */
  snap: 0.24,
  /** Changes of direction per flight, from the sack. A cookie makes them free for `jetTime` s. */
  puffs: 1, jetTime: 6,
  noisePush: 0.55, noiseGrab: 0.4, noiseClang: 1.25, noiseHatch: 0.6,
  /** USE in flight shuts an open hatch this close behind him. */
  kickShut: 130,
  hatchTime: 0.3,
  dog: {
    r: 13, drift: 58, paddle: 125, kick: 390, dazed: 110,
    /** Tiles, and the width of what it sees ahead (radians). */
    see: 6.5, fov: 2.4, hear: 5.5,
    /** Seconds: curled up before it jumps; on the wall after a miss; a nap; awake between naps. */
    coil: 0.6, cling: 1.1, nap: [5, 9], awake: [13, 21],
    /** Seconds until a piece is gone, JUMP presses that shake it off, seconds it tumbles afterwards. */
    tug: 2.3, presses: 3, tumble: 2.4,
    reach: 31,
  },
  drone: { r: 16 }, loose: { r: 9 },
};
const O = ORBIT, D = O.dog, R = SANTA.r;
const px = (t: number) => (t + 0.5) * TILE;
const unit = (x: number, y: number): Pt => { const l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; };

type Mode = 'hold' | 'fly' | 'spin';
type DogState = 'sleep' | 'drift' | 'seek' | 'coil' | 'kick' | 'cling' | 'latch' | 'dazed';
interface Aim { dx: number; dy: number; x: number; y: number; len: number; handle: boolean }
interface SpaceDog extends Pt { vx: number; vy: number; dir: number; rot: number; state: DogState; t: number; aware: number; far: number; awake: number; nap: number; lost: number; tx: number; ty: number; presses: number; voice: number }
interface Drone extends Pt { a: Pt; b: Pt; k: number; way: 1 | -1; speed: number; cd: number }
interface Loose extends Pt { vx: number; vy: number; rot: number; vr: number; kind: 'wrench' | 'tube' | 'bauble' | 'mug'; loud: boolean; cd: number }

export class Orbit extends Rules {
  mode: Mode = 'hold';
  private v: Pt = { x: 0, y: 1 };
  private far = 0;
  puffs = O.puffs;
  private tilt = 0;
  aim: Aim | null = null;
  /** The handle he is being pulled on to. */
  private pull: Pt | null = null;
  private fromHandle: Pt | null = null;
  readonly handles: Pt[] = ORBIT_SET.handles.map(([x, y]) => ({ x: px(x), y: px(y) }));
  readonly dog: SpaceDog;
  readonly drones: Drone[];
  readonly loose: Loose[];
  private drift = new Map<Pickup, Pt>();
  launches = 0; misses = 0; hits = 0; bumps = 0; crawled = 0; blockedT = 0;
  private radio = 3;

  constructor(w: World) {
    super(w);
    // He comes in holding the rim of the airlock, right above the first hatch.
    const H = w.floors[0].house, f = H.fireplace, sp = H.spawn, first = H.doors.find((o) => o.axis === 'h');
    if (f && sp) { sp.x = first ? px(first.tx) : sp.x; sp.y = f.y1 + R + 1; }
    const [dx, dy] = ORBIT_SET.dog.at;
    this.dog = { x: px(dx), y: px(dy), vx: 0, vy: 0, dir: -2.2, rot: 0, state: 'sleep', t: 0, aware: 0, far: 0, awake: rand(D.awake[0], D.awake[1]), nap: 1e9, lost: 0, tx: 0, ty: 0, presses: 0, voice: 2 };
    this.drones = ORBIT_SET.drones.map((d, i) => { const a = { x: px(d.a[0]), y: px(d.a[1]) }, b = { x: px(d.b[0]), y: px(d.b[1]) }, k = i ? 0.6 : 0.2; return { a, b, k, way: 1 as const, speed: d.speed, cd: 0, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; });
    this.loose = ORBIT_SET.loose.map((l) => { const a = rand(0, 6.3), sp2 = rand(12, 22); return { x: px(l.at[0]), y: px(l.at[1]), vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2, rot: rand(0, 6), vr: rand(-1.5, 1.5), kind: l.kind, loud: l.loud, cd: 0 }; });
    for (const p of w.floors[0].pickups) { const a = rand(0, 6.3), sp2 = rand(7, 14); this.drift.set(p, { x: Math.cos(a) * sp2, y: Math.sin(a) * sp2 }); }
  }

  // ------------------------------------------------------------ Santa ----
  /** Called instead of the walking code (santa.ts). */
  steer(c: Controls, dt: number): boolean {
    const w = this.w, s = w.santa;
    w.noise = Math.max(0, w.noise - dt * 5);
    s.on = null; s.sneaking = false; s.aimed = null;
    const mag = Math.min(1, Math.hypot(c.x, c.y)), dir = mag > 0.12 ? unit(c.x, c.y) : null;
    if (dir) { s.lx = dir.x; s.ly = dir.y; if (Math.abs(dir.x) > 0.25) s.facing = dir.x < 0 ? -1 : 1; s.away = dir.y < -0.5; }
    if (this.mode === 'hold') this.holding(c, dir, mag, dt); else this.flying(c, dir, dt);
    s.z = 9 + Math.sin(w.time * 1.7) * 2.5;
    this.tilt += (this.mode === 'spin' ? 7.5 * dt : angDiff(this.mode === 'fly' ? clamp(this.v.x * 0.5, -0.5, 0.5) : 0, this.tilt) * damp(9, dt));
    if (this.mode !== 'spin' && Math.abs(this.tilt) > Math.PI) this.tilt -= Math.sign(this.tilt) * 2 * Math.PI;
    return true;
  }

  private holding(c: Controls, dir: Pt | null, mag: number, dt: number) {
    const w = this.w, s = w.santa;
    s.vx = s.vy = 0; s.airT = -1;
    if (this.pull) { const q = damp(14, dt); s.x += (this.pull.x - s.x) * q; s.y += (this.pull.y - s.y) * q; if (Math.hypot(this.pull.x - s.x, this.pull.y - s.y) < 0.5) this.pull = null; }
    this.aim = dir ? this.plan(dir) : null;
    if (dir && mag < 0.5) {
      // Hand over hand: only as far as there is something to hold.
      const p = { x: s.x + dir.x * O.crawl * dt, y: s.y + dir.y * O.crawl * dt };
      w.house.collide(p, R);
      if (this.touching(p)) { this.crawled += Math.hypot(p.x - s.x, p.y - s.y); s.vx = (p.x - s.x) / dt; s.vy = (p.y - s.y) / dt; s.x = p.x; s.y = p.y; this.pull = null; }
    }
    setAnim(s, w.placing ? 'place' : Math.hypot(s.vx, s.vy) > 8 ? 'walk' : 'idle');
    if (!c.jumpPressed) { this.blockedT = Math.max(0, this.blockedT - dt); return; }
    const a = this.aim ?? this.plan(this.awayFromWall());
    if (a.len < 14) { this.blockedT = 2.5; s.squash = 0.12; w.sfx('orbit_grab', s.x, s.y, 0.5, 0.2); return; }
    this.launch(a.dx, a.dy, 'fly');
    w.sfx('orbit_push', s.x, s.y, 0.9); w.fx.dust(s.x, s.y, 5, 70); w.noise = Math.max(w.noise, O.noisePush);
    this.launches++;
  }

  private launch(dx: number, dy: number, mode: Mode) {
    const s = this.w.santa;
    this.mode = mode; this.v = { x: dx, y: dy }; this.far = 0; this.aim = null; this.pull = null;
    this.fromHandle = this.handles.find((h) => Math.hypot(h.x - s.x, h.y - s.y) < O.handle + 4) ?? null;
    this.puffs = mode === 'fly' ? O.puffs : 0;
    s.airT = 0; s.squash = -0.18; setAnim(s, mode === 'fly' ? 'jump' : 'hurt');
  }

  private flying(c: Controls, dir: Pt | null, dt: number) {
    const w = this.w, s = w.santa;
    s.airT += dt;
    const speed = this.mode === 'spin' ? O.spin : s.boost > 0 ? O.jet : O.fly;
    if (c.jumpPressed && dir && this.mode === 'fly' && s.airT > 0.12 && (this.puffs > 0 || s.boost > 0)) {
      // One puff from the sack: a new line.
      if (s.boost <= 0) this.puffs--;
      this.v = dir; this.fromHandle = null;
      w.sfx('whoosh', s.x, s.y, 0.45); w.fx.sparkle(s.x - dir.x * 14, s.y - dir.y * 14, 26, 8);
    }
    if (c.usePressed) this.kickShut();
    const d = speed * dt, hit = this.step(s, this.v, d, this.far, this.fromHandle);
    this.far += d;
    s.vx = this.v.x * speed; s.vy = this.v.y * speed;
    if (this.mode === 'fly' && Math.abs(this.v.x) > 0.25) s.facing = this.v.x < 0 ? -1 : 1;
    if (hit) this.grab(hit === 'handle');
  }

  private grab(handle: boolean) {
    const w = this.w, s = w.santa, spun = this.mode === 'spin';
    this.mode = 'hold'; s.airT = -1; s.vx = s.vy = 0; s.squash = 0.16; this.puffs = O.puffs;
    this.pull = handle ? this.handles.reduce((a, b) => (Math.hypot(a.x - s.x, a.y - s.y) < Math.hypot(b.x - s.x, b.y - s.y) ? a : b)) : null;
    w.sfx('orbit_grab', s.x, s.y, spun ? 1 : 0.8); w.noise = Math.max(w.noise, O.noiseGrab);
    if (!handle) w.fx.dust(s.x, s.y, 3, 40);
    setAnim(s, 'idle');
  }

  /** One step of a flight, for him and for the aim line alike. */
  private step(p: Pt, v: Pt, d: number, far: number, not: Pt | null): 'wall' | 'handle' | null {
    const x = p.x + v.x * d, y = p.y + v.y * d;
    p.x = x; p.y = y;
    this.w.house.collide(p, R);
    if (far > O.grabAfter && Math.hypot(p.x - x, p.y - y) > d * 0.5) return 'wall';
    if (far > 30) for (const h of this.handles) {
      if (h === not) continue;
      const hx = h.x - p.x, hy = h.y - p.y;
      // At its nearest to the handle.
      if (hx * hx + hy * hy < O.handle * O.handle && hx * v.x + hy * v.y <= d) return 'handle';
    }
    return null;
  }
  /** Where a push-off that way would take him. */
  private trace(from: Pt, v: Pt, max: number): { x: number; y: number; len: number; handle: boolean; free: boolean } {
    const p = { x: from.x, y: from.y }, not = this.handles.find((h) => Math.hypot(h.x - from.x, h.y - from.y) < O.handle + 4) ?? null;
    for (let far = 0; far < max; far += 3) {
      const hit = this.step(p, v, 3, far, not);
      if (hit) return { x: p.x, y: p.y, len: Math.hypot(p.x - from.x, p.y - from.y), handle: hit === 'handle', free: false };
    }
    return { x: p.x, y: p.y, len: Math.hypot(p.x - from.x, p.y - from.y), handle: false, free: true };
  }
  /** What the aim bends towards: handles, hatches, the way out. */
  private targets(): Pt[] {
    const H = this.w.house, f = H.fireplace;
    return [...this.handles, ...H.doors.map((o) => ({ x: px(o.tx), y: px(o.ty) })), ...(f ? [{ x: this.w.spawn.x, y: f.y1 + R }] : [])];
  }
  private plan(d: Pt): Aim {
    const s = this.w.santa, a0 = Math.atan2(d.y, d.x);
    let best = d, bd = O.snap;
    for (const t of this.targets()) {
      const dx = t.x - s.x, dy = t.y - s.y, L = Math.hypot(dx, dy);
      if (L < 44) continue;
      const a = Math.abs(angDiff(Math.atan2(dy, dx), a0));
      if (a >= bd) continue;
      const u = { x: dx / L, y: dy / L }, r = this.trace(s, u, L - 30);
      if (r.free || Math.hypot(r.x - t.x, r.y - t.y) < 40) { bd = a; best = u; }
    }
    const r = this.trace(s, best, 1500);
    return { dx: best.x, dy: best.y, x: r.x, y: r.y, len: r.len, handle: r.handle };
  }
  private touching(p: Pt) { return !this.w.house.circleFree(p.x, p.y, R + 5) || this.handles.some((h) => Math.hypot(h.x - p.x, h.y - p.y) < O.handle + 2); }
  /** JUMP without the stick: straight away from what he holds. */
  private awayFromWall(): Pt {
    const s = this.w.santa, H = this.w.house;
    let x = 0, y = 0;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; if (!H.circleFree(s.x + Math.cos(a) * 9, s.y + Math.sin(a) * 9, R)) { x -= Math.cos(a); y -= Math.sin(a); } }
    return Math.hypot(x, y) > 0.3 ? unit(x, y) : { x: s.lx, y: s.ly };
  }
  private kickShut() {
    const w = this.w, s = w.santa;
    for (const o of w.house.doors) {
      const dx = px(o.tx) - s.x, dy = px(o.ty) - s.y;
      if (!o.want || Math.hypot(dx, dy) > O.kickShut || dx * this.v.x + dy * this.v.y > 0) continue;
      this.hatch(o, false); return;
    }
  }
  private hatch(o: Door, open: boolean) {
    const w = this.w;
    o.want = open; o.queue = 0; o.rate = 1 / O.hatchTime;
    w.sfx('orbit_hatch', px(o.tx), px(o.ty), 0.9); w.noise = Math.max(w.noise, O.noiseHatch);
  }
  usesDoor(o: Door) { this.hatch(o, !o.want); return true; }

  cookie(p: Pickup) {
    const w = this.w, s = w.santa;
    p.taken = true; s.boost = O.jetTime;
    w.fx.sparkle(p.x, p.y, 14); w.fx.word('Cookie jet!', p.x, p.y - 70, '#ffe082', 26);
    w.sfx('cookie', p.x, p.y); w.sfx('santa_munch', p.x, p.y); w.later(0.25, () => w.sfx('boost_start', s.x, s.y));
    return true;
  }

  // -------------------------------------------------------- everything ----
  update(dt: number) {
    const w = this.w, s = w.santa, play = w.phase === 'play';
    orbitLook.tilt = play ? this.tilt : 0; orbitLook.helmet = true;
    if ((this.radio -= dt) <= 0) { this.radio = rand(6, 11); w.sfx('orbit_radio', s.x, s.y, 0.35); }
    this.floaters(dt);
    this.updateDog(dt);
    if (!play) { this.aim = null; return; }
    // Things in his way.
    for (const k of this.drones) {
      if (k.cd > 0 || Math.hypot(k.x - s.x, k.y - s.y) > R + O.drone.r || this.held) continue;
      k.cd = 0.9; this.bumps++;
      const n = unit(s.x - k.x, s.y - k.y), away = unit(n.x + (k.b.x - k.a.x) * k.way * 0.004, n.y + (k.b.y - k.a.y) * k.way * 0.004);
      this.launch(away.x, away.y, 'spin');
      w.sfx('door_locked_thud', s.x, s.y, 0.9); w.fx.word('Bump!', s.x, s.y - 90, '#cfeaff', 24); w.fx.stars(s.x, s.y, 40, 4); w.noise = Math.max(w.noise, 0.9);
    }
    for (const l of this.loose) {
      if (l.cd > 0 || Math.hypot(l.x - s.x, l.y - s.y) > R + O.loose.r) continue;
      l.cd = 0.6;
      const n = unit(l.x - s.x, l.y - s.y), fast = this.mode !== 'hold';
      l.vx = n.x * (fast ? 150 : 40); l.vy = n.y * (fast ? 150 : 40); l.vr = rand(-9, 9);
      if (!fast) continue;
      // Knocked off his line, a little.
      const side = Math.sign(n.x * this.v.y - n.y * this.v.x) || 1, a = Math.atan2(this.v.y, this.v.x) + side * rand(0.22, 0.4);
      this.v = { x: Math.cos(a), y: Math.sin(a) }; this.bumps++;
      if (l.loud) { w.sfx('trap_crash', l.x, l.y, 0.55, 0.3); w.fx.word('Clang!', l.x, l.y - 60, '#ffd9d0', 24); w.noise = Math.max(w.noise, O.noiseClang); }
      else w.sfx('orbit_grab', l.x, l.y, 0.6, 0.1);
    }
  }

  private floaters(dt: number) {
    const H = this.w.house;
    for (const k of this.drones) {
      k.cd = Math.max(0, k.cd - dt);
      k.k += (k.way * k.speed * dt) / Math.hypot(k.b.x - k.a.x, k.b.y - k.a.y);
      if (k.k >= 1) { k.k = 1; k.way = -1; } else if (k.k <= 0) { k.k = 0; k.way = 1; }
      k.x = k.a.x + (k.b.x - k.a.x) * k.k; k.y = k.a.y + (k.b.y - k.a.y) * k.k;
    }
    const float = (p: Pt, v: Pt, r: number, slow: number) => {
      const x = p.x + v.x * dt, y = p.y + v.y * dt;
      p.x = x; p.y = y; H.collide(p, r);
      const nx = p.x - x, ny = p.y - y, n = Math.hypot(nx, ny);
      if (n > 1e-4) { const k = (2 * (v.x * nx + v.y * ny)) / (n * n); if (k < 0) { v.x -= k * nx; v.y -= k * ny; } }
      // Back to a lazy drift after a knock.
      const sp = Math.hypot(v.x, v.y); if (sp > slow) { const q = Math.max(slow / sp, Math.exp(-1.6 * dt)); v.x *= q; v.y *= q; }
    };
    for (const l of this.loose) {
      l.cd = Math.max(0, l.cd - dt); l.rot += l.vr * dt; l.vr *= Math.exp(-0.5 * dt); if (Math.abs(l.vr) < 0.6) l.vr = Math.sign(l.vr || 1) * 0.6;
      const v = { x: l.vx, y: l.vy }; float(l, v, O.loose.r, 22); l.vx = v.x; l.vy = v.y;
    }
    for (const p of this.w.pickups) { const v = this.drift.get(p); if (v && !p.taken) float(p, v, 12, 14); }
  }

  // -------------------------------------------------------------- dog ----
  get bodies() { const d = this.dog; return d.state === 'latch' ? [] : [{ x: d.x, y: d.y, hunting: this.hunting }]; }
  private get hunting() { const s = this.dog.state; return s === 'seek' || s === 'coil' || s === 'kick'; }
  get threats() { return this.hunting || this.dog.state === 'latch' ? 1 : 0; }
  get held() { return this.dog.state === 'latch'; }
  get grip() { const d = this.dog; return d.state === 'latch' ? { left: 1 - d.t / D.tug, y: 128 } : null; }
  /** It is about to jump at the place where he is. */
  get danger() { const d = this.dog, s = this.w.santa; return d.state === 'coil' && this.mode === 'hold' && Math.hypot(d.tx - s.x, d.ty - s.y) < 46; }

  private sees(wide: boolean) {
    const w = this.w, d = this.dog, s = w.santa, dist = Math.hypot(s.x - d.x, s.y - d.y);
    if (w.phase !== 'play' || s.inv > 0 || dist > D.see * TILE || !w.house.lineOfSight(d.x, d.y, s.x, s.y)) return false;
    return wide || dist < 1.4 * TILE || Math.abs(angDiff(Math.atan2(s.y - d.y, s.x - d.x), d.dir)) < D.fov / 2;
  }
  private set(st: DogState) { const d = this.dog; d.state = st; d.t = 0; }
  private bark(vol = 0.9) { const d = this.dog; this.w.sfx('orbit_bark', d.x, d.y, vol, 0.5); }
  /** Moves it; true = it ran into something (and `bounce` turns it round). */
  private move(dt: number, bounce: boolean): boolean {
    const d = this.dog, x = d.x + d.vx * dt, y = d.y + d.vy * dt;
    d.x = x; d.y = y; this.w.house.collide(d, D.r);
    const nx = d.x - x, ny = d.y - y, n = Math.hypot(nx, ny);
    if (n < 1e-4) return false;
    if (bounce) { const k = (2 * (d.vx * nx + d.vy * ny)) / (n * n); if (k < 0) { d.vx -= k * nx; d.vy -= k * ny; } }
    return n > Math.hypot(d.vx, d.vy) * dt * 0.35;
  }
  private wander() {
    const w = this.w, d = this.dog, H = w.house;
    // Now and then on through an open hatch it can see, else anywhere.
    const hatches = H.doors.filter((o) => o.open > 0.9 && Math.hypot(px(o.tx) - d.x, px(o.ty) - d.y) > 70 && H.lineOfSight(d.x, d.y, px(o.tx), px(o.ty)));
    let a = Math.atan2(d.vy, d.vx) + rand(-0.9, 0.9);
    if (hatches.length && Math.random() < 0.45) { const o = hatches[Math.floor(Math.random() * hatches.length)]; a = Math.atan2(px(o.ty) - d.y, px(o.tx) - d.x); }
    d.vx = Math.cos(a) * D.drift; d.vy = Math.sin(a) * D.drift;
  }
  private updateDog(dt: number) {
    const w = this.w, d = this.dog, s = w.santa, H = w.house, play = w.phase === 'play';
    d.t += dt; d.voice -= dt;
    const dist = Math.hypot(s.x - d.x, s.y - d.y), to = Math.atan2(s.y - d.y, s.x - d.x);
    d.aware = clamp(d.aware + (this.hunting ? 4 : -1.5) * dt, 0, 1);
    switch (d.state) {
      case 'sleep': {
        d.vx = d.vy = 0; d.rot = Math.sin(w.time * 0.8) * 0.12;
        const heard = play && w.noise > 0.5 && dist < D.hear * TILE * w.noise && H.connected(d.x, d.y, s.x, s.y);
        if (d.voice <= 0) { d.voice = rand(3, 4.5); w.sfx('snore', d.x, d.y, 0.5); }
        if (heard || (play && dist < 1.25 * TILE && H.lineOfSight(d.x, d.y, s.x, s.y)) || d.t > d.nap) {
          this.set('drift'); d.awake = rand(D.awake[0], D.awake[1]); d.dir = heard ? to : d.dir;
          const a = heard ? to + rand(-0.5, 0.5) : rand(0, 6.3); d.vx = Math.cos(a) * D.drift; d.vy = Math.sin(a) * D.drift;
          if (heard || dist < 2 * TILE) { this.bark(0.7); w.fx.word('?', d.x, d.y - 50, '#fff6dd', 28); }
        }
        break;
      }
      case 'drift':
        if (this.move(dt, true)) this.wander();
        d.dir += angDiff(Math.atan2(d.vy, d.vx) + Math.sin(w.time * 0.9) * 1.1, d.dir) * damp(3, dt);
        d.rot += 0.5 * dt;
        if (this.sees(false)) { this.spot(); break; }
        if ((d.awake -= dt) <= 0 && play) { this.set('sleep'); d.nap = rand(D.nap[0], D.nap[1]); }
        break;
      case 'seek': {
        // To the nearest wall: there is nothing to jump off in the middle of a room.
        d.dir += angDiff(to, d.dir) * damp(10, dt); d.rot += angDiff(0, d.rot) * damp(6, dt);
        if (this.sees(true)) d.lost = 0; else if ((d.lost += dt) > 1.6 || !play) { this.set('drift'); this.wander(); break; }
        if (this.move(dt, false) || !H.circleFree(d.x, d.y, D.r + 3)) { this.set('coil'); d.vx = d.vy = 0; d.tx = s.x; d.ty = s.y; w.sfx('growl_small', d.x, d.y, 0.6, 0.6); }
        break;
      }
      case 'coil':
        d.dir = Math.atan2(d.ty - d.y, d.tx - d.x);
        if (!play) { this.set('drift'); this.wander(); break; }
        if (d.t < D.coil) break;
        this.set('kick'); d.far = 0; d.vx = Math.cos(d.dir) * D.kick; d.vy = Math.sin(d.dir) * D.kick;
        this.bark(1); w.sfx('whoosh', d.x, d.y, 0.5);
        break;
      case 'kick':
        d.far += D.kick * dt; d.rot += 3 * dt;
        if (play && dist < D.reach && s.inv <= 0) { this.latch(); break; }
        if (this.move(dt, false) && d.far > 14) { this.misses++; this.set('cling'); d.vx = d.vy = 0; w.sfx('orbit_grab', d.x, d.y, 0.7); w.fx.dust(d.x, d.y, 4, 50); if (this.misses === 1) w.quote('mid', 0.3); }
        break;
      case 'cling':
        d.dir += angDiff(to, d.dir) * damp(6, dt); d.rot += angDiff(0, d.rot) * damp(6, dt);
        if (d.t < D.cling) break;
        if (this.sees(true)) { this.set('coil'); d.tx = s.x; d.ty = s.y; w.sfx('growl_small', d.x, d.y, 0.6, 0.6); } else { this.set('drift'); d.vx = Math.cos(d.dir) * D.drift; d.vy = Math.sin(d.dir) * D.drift; }
        break;
      case 'latch':
        d.x = s.x + s.facing * -12; d.y = s.y + 1; d.rot = Math.sin(w.time * 22) * 0.3;
        this.tilt = Math.sin(w.time * 9) * 0.25;
        if (!play) { this.set('dazed'); break; }
        if (d.t > D.tug) { biteSanta(w, null); this.apart(false); }
        break;
      case 'dazed':
        d.rot += 9 * dt; this.move(dt, true);
        { const q = Math.exp(-0.5 * dt); d.vx *= q; d.vy *= q; }
        if (d.t > D.tumble) { this.set('drift'); this.wander(); d.awake = Math.max(d.awake, 6); }
        break;
    }
  }
  private spot() {
    const w = this.w, d = this.dog, H = w.house;
    this.set('seek'); d.lost = 0;
    this.bark(); w.fx.word('!', d.x, d.y - 50, '#ffd9d0', 34);
    let best = 0, bl = 1e9;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, l = H.raycast(d.x, d.y, a, 600); if (l < bl) { bl = l; best = a; } }
    d.vx = Math.cos(best) * D.paddle; d.vy = Math.sin(best) * D.paddle;
  }
  private latch() {
    const w = this.w, d = this.dog, s = w.santa;
    this.hits++; w.latches++; this.set('latch'); d.presses = 0; d.vx = d.vy = 0;
    this.mode = 'hold'; this.aim = null; this.pull = null; s.airT = -1; s.vx = s.vy = 0;
    // The first piece goes with the hit.
    biteSanta(w, null);
    w.sfx('bite', s.x, s.y);
  }
  breakFree() {
    const d = this.dog;
    if (d.state !== 'latch') return;
    this.w.santa.squash = 0.2; this.w.fx.dust(d.x, d.y, 3, 60);
    if (++d.presses >= D.presses) { this.w.shakes++; this.apart(true); }
  }
  /** Both go tumbling, each his own way. */
  private apart(shaken: boolean) {
    const w = this.w, d = this.dog, s = w.santa, a = rand(0, 6.3);
    this.set('dazed'); d.vx = Math.cos(a) * D.dazed; d.vy = Math.sin(a) * D.dazed; d.x = s.x + Math.cos(a) * 20; d.y = s.y + Math.sin(a) * 20; w.house.collide(d, D.r);
    if (w.phase !== 'play') return;
    this.launch(-Math.cos(a), -Math.sin(a), 'spin');
    s.inv = Math.max(s.inv, 1.2);
    w.sfx('dog_tumble', d.x, d.y, 0.8); w.fx.stars(d.x, d.y, 30, 5);
    if (shaken) w.fx.word('Off!', s.x, s.y - 100, '#fff6dd', 26);
  }

  // ------------------------------------------------------ told, drawn ----
  hint(key: string) {
    const w = this.w, touch = key.startsWith('Tap'), u = w.usable;
    if (this.danger) return 'Push off! It jumps at where you are';
    if (this.mode === 'hold' && u?.kind === 'door' && !u.door.want) return `${key} to open the hatch`;
    if (this.launches === 0) return w.time < 1 ? null : touch ? 'No gravity! Point the stick,\nthen JUMP to push off' : 'No gravity! Hold an arrow key,\nthen SPACE to push off';
    if (this.blockedT > 0) return touch ? 'No room that way. A gentle push\non the stick crawls along the wall' : 'No room that way. Shift + arrow\ncrawls along the wall';
    if (this.launches < 3) return this.mode === 'hold' ? 'The line shows where you will land' : 'You fly straight until you grab something';
    if (this.launches < 6 && this.mode === 'fly' && this.puffs > 0 && w.santa.airT > 0.25) return touch ? 'Stick + JUMP in flight:\none puff from the sack' : 'Arrow + SPACE in flight:\none puff from the sack';
    if (this.dog.state === 'sleep' && this.near(this.dog.x, this.dog.y, 4)) return 'Shhh... loose things clang';
    return null;
  }
  pill(): Pill | null {
    const d = this.dog.state;
    if (d === 'dazed') return { big: 'Dizzy', small: ORBIT_SET.dog.name, hot: false, clock: null };
    if (this.w.santa.boost > 0) return { big: `${Math.ceil(this.w.santa.boost)} s`, small: 'Cookie jet', hot: false, clock: null };
    return this.mode === 'fly' ? { big: this.puffs > 0 ? 'Puff' : '-', small: this.puffs > 0 ? 'Stick + JUMP' : 'Used up', hot: false, clock: null } : null;
  }
  note() { return this.misses ? `${ORBIT_SET.dog.name} missed you ${this.misses === 1 ? 'once' : `${this.misses} times`}.` : null; }
  snapshot() {
    const d = this.dog;
    return { orbit: { mode: this.mode, puffs: this.puffs, launches: this.launches, bumps: this.bumps, crawled: Math.round(this.crawled), aim: this.aim && { x: Math.round(this.aim.x), y: Math.round(this.aim.y), handle: this.aim.handle }, dog: { state: d.state, x: Math.round(d.x), y: Math.round(d.y), misses: this.misses, hits: this.hits } } };
  }

  drawFloor(b: Brush) {
    const { ctx, w } = b, d = this.dog, s = w.santa;
    for (const h of this.handles) { ctx.save(); ctx.translate(h.x, h.y); orbitArt.handle(ctx); ctx.restore(); }
    const [bx, by] = ORBIT_SET.dog.at;
    if (d.state === 'sleep' && Math.hypot(d.x - px(bx), d.y - px(by)) < 90) orbitArt.tether(ctx, px(bx), px(by) + 8, d.x, d.y - 22);
    if (d.state === 'drift' || d.state === 'seek') b.cone(d, D.fov, D.see * TILE, d.state === 'seek' ? '#ff7a5c' : '#fff3c4');
    if (d.state === 'coil' || d.state === 'kick') orbitArt.kickLine(ctx, d.x, d.y, d.tx, d.ty, d.state === 'coil' ? d.t / D.coil : 1, w.time);
    const a = this.aim;
    if (a && this.mode === 'hold' && w.phase === 'play') orbitArt.aimLine(ctx, s.x, s.y, a.x, a.y, a.len >= 14, a.handle, w.time);
  }
  drawSprites(b: Brush) {
    const { ctx, w } = b, d = this.dog;
    for (const k of this.drones) if (b.seen(k)) b.add(k.y, () => { b.shadow(k.x, k.y, 15, 12); ctx.save(); ctx.translate(k.x, k.y - 12); orbitArt.drone(ctx, w.time, k.cd > 0); ctx.restore(); });
    for (const l of this.loose) if (b.seen(l)) b.add(l.y, () => { b.shadow(l.x, l.y, 8, 22); ctx.save(); ctx.translate(l.x, l.y - 22); orbitArt.loose(ctx, l.kind, l.rot); ctx.restore(); });
    if (d.state !== 'latch' && b.seen(d)) b.add(d.y, () => {
      b.shadow(d.x, d.y, 13, 22);
      ctx.save(); ctx.translate(d.x, d.y - 22);
      orbitArt.dog(ctx, { state: d.state, rot: d.rot, t: w.time, left: Math.cos(d.dir) < 0, k: d.state === 'coil' ? d.t / D.coil : 0 });
      ctx.restore();
    });
  }
  drawOnSanta(b: Brush) {
    const { ctx, w } = b, d = this.dog, s = w.santa;
    if (d.state !== 'latch') return;
    ctx.save(); ctx.translate(d.x, d.y - 30 - s.z);
    orbitArt.dog(ctx, { state: 'latch', rot: d.rot, t: w.time, left: s.facing > 0, k: 0 });
    ctx.restore();
  }
  drawNight({ spot }: NightBrush) { const d = this.dog; spot(d.x, d.y - 22, 80, 0.6); }

  // ------------------------------------------------------- the test bot ----
  private brain = { wait: 0.6, press: 0, dodge: false, wasDanger: false, lost: 0, use: 0, goal: null as Pt | null };
  /** How the test bot plays here (bot.ts hands over). */
  bot(skill: number, dt: number, c: Controls): Controls {
    const w = this.w, s = w.santa, B = this.brain, d = this.dog;
    B.use -= dt; B.press -= dt;
    if (this.held) { if (B.press <= 0) { c.jumpPressed = true; B.press = 0.12 + (1 - skill) * 0.62; } return c; }
    const T = w.tree, f = w.hearth;
    // The station as he knows it: start, three handles, the two sides of the tree.
    const N: Pt[] = [{ x: w.spawn.x, y: f.y1 + R }, ...this.handles, { x: this.handles[1].x, y: T.y0 - R }, { x: T.x0 - R, y: this.handles[2].y }];
    const E = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5]], goals = w.exitOpen ? [0] : [4, 5];
    const cost = N.map(() => 1e9), open = [...goals];
    for (const g of goals) cost[g] = 0;
    while (open.length) { const i = open.shift()!; for (const [a, b2] of E) { const j = a === i ? b2 : b2 === i ? a : -1; if (j >= 0 && cost[j] > cost[i] + 1) { cost[j] = cost[i] + 1; open.push(j); } } }
    const at = N.findIndex((n) => Math.hypot(n.x - s.x, n.y - s.y) < 34);
    if (this.mode !== 'hold') {
      // Knocked off his line: the puff takes him back on to it.
      const g = B.goal;
      if (this.mode === 'fly' && g && this.puffs > 0 && s.airT > 0.2 && skill > 0.45) {
        const r = this.trace(s, this.v, 1500);
        if (Math.hypot(r.x - g.x, r.y - g.y) > 60) { const u = unit(g.x - s.x, g.y - s.y), r2 = this.trace(s, u, 1500); if (Math.hypot(r2.x - g.x, r2.y - g.y) < 40) { c.x = u.x; c.y = u.y; c.jumpPressed = true; } }
      }
      B.wait = 0.1 + (1 - skill) * rand(0.25, 1.1);
      return c;
    }
    // Wait for the hatch he asked for.
    const u = w.usable;
    if (u?.kind === 'door' && !u.door.want) { if (B.use <= 0) { c.usePressed = true; B.use = 0.6; B.wait = Math.max(B.wait, 0.4); } return c; }
    if (w.house.doors.some((o) => o.want && o.open < 1 && rectDist(tileRect(o), s.x, s.y) < 60)) return c;
    const danger = this.danger;
    if (danger && !B.wasDanger) B.dodge = Math.random() < 0.2 + 0.8 * skill;
    B.wasDanger = danger;
    const mustGo = danger && B.dodge && d.t > 0.1 + (1 - skill) * 0.3;
    if (!mustGo) {
      if (!w.exitOpen && w.atTree) return c;           // the gifts take a moment
      if (w.exitOpen && at === 0) return c;
      if ((B.wait -= dt) > 0) return c;
    }
    // Where next: along the plan, else to any place on it that he can reach in one push.
    let to: Pt | null = null;
    if (at >= 0) {
      const next = E.map(([a, b2]) => (a === at ? b2 : b2 === at ? a : -1)).filter((j) => j >= 0).sort((a, b2) => cost[a] - cost[b2]);
      const pickN = mustGo && cost[at] === 0 ? next[0] : next.find((j) => cost[j] < cost[at]);
      if (pickN !== undefined) to = N[pickN];
    }
    if (!to) {
      let bs = 1e9;
      N.forEach((n, i) => {
        const L = Math.hypot(n.x - s.x, n.y - s.y); if (L < 34) return;
        const v = unit(n.x - s.x, n.y - s.y), r = this.trace(s, v, 1500);
        if (Math.hypot(r.x - n.x, r.y - n.y) < 36 && cost[i] + L / 2000 < bs) { bs = cost[i] + L / 2000; to = n; }
      });
    }
    if (!to) {
      // Lost: hand over hand towards the nearest place he knows, or just off the wall.
      B.lost += dt;
      const n = N.reduce((a, b2) => (Math.hypot(a.x - s.x, a.y - s.y) < Math.hypot(b2.x - s.x, b2.y - s.y) ? a : b2)), v = unit(n.x - s.x, n.y - s.y);
      if (B.lost > 1.2) { B.lost = 0; const a = rand(0, 6.3); c.x = Math.cos(a); c.y = Math.sin(a); c.jumpPressed = true; return c; }
      c.x = v.x * 0.4; c.y = v.y * 0.4; return c;
    }
    B.lost = 0;
    const v = unit((to as Pt).x - s.x, (to as Pt).y - s.y);
    c.x = v.x; c.y = v.y;
    // A careful player lets the robot vacuum pass first.
    if (!mustGo && skill > 0.45 && this.crossed(s, v)) return c;
    c.jumpPressed = true; B.goal = to; B.wait = 0.25;
    return c;
  }
  /** Would a push that way meet a robot vacuum? */
  private crossed(from: Pt, v: Pt): boolean {
    for (const k of this.drones) {
      let kk = k.k, way: number = k.way;
      const len = Math.hypot(k.b.x - k.a.x, k.b.y - k.a.y);
      for (let t = 0; t < 4; t += 0.05) {
        const x = from.x + v.x * O.fly * t, y = from.y + v.y * O.fly * t;
        kk += (way * k.speed * 0.05) / len; if (kk >= 1) { kk = 1; way = -1; } else if (kk <= 0) { kk = 0; way = 1; }
        if (Math.hypot(k.a.x + (k.b.x - k.a.x) * kk - x, k.a.y + (k.b.y - k.a.y) * kk - y) < R + O.drone.r + 8) return true;
        if (!this.w.house.circleFree(x, y, R - 2)) break;
      }
    }
    return false;
  }
}
