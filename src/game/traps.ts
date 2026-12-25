// The Trap House: toy cars, swinging paint cans, a hot door knob and a tarantula.
import { TILE, type ClothingId, type TrapKind } from '../types';
import { art } from '../art';
import { NEIGHBOURS, SANTA, TRAPS } from './config';
import { centre, toTile, type Door, type Pt } from './house';
import { lineWalkable } from './pathfinding';
import { biteSanta } from './santa';
import { Rules, type Brush, type NightBrush, type Pill } from './rules';
import { damp, pick, rand } from './util';
import type { World } from './world';

export interface Trap {
  kind: TrapKind; storey: number; tx: number; ty: number; x: number; y: number;
  /** Toy cars: seconds since they were kicked about (-1 = still lying in wait). */
  t: number;
  /** Tarantula. */
  goal: Pt | null; wait: number; step: number; facing: -1 | 1; cd: number;
}

/** Where the paint can is in its swing, -1..1. */
export const swing = (w: World, p: Trap) => Math.sin((w.time / TRAPS.period) * Math.PI * 2 + p.tx);
/** ...and how far that is to the side of its tile (the picture's own geometry). */
export const canX = (w: World, p: Trap) => p.x + Math.sin(swing(w, p) * 0.62) * 78;

export class Traps extends Rules {
  readonly list: Trap[];
  /** Loud crashes so far; the third wakes the neighbours. */
  crashes = 0;
  /** Seconds until they are at the door; -1 = sound asleep. */
  alarm = -1;
  /** What has caught him, for the tests and the hints. */
  hits: Partial<Record<TrapKind, number>> = {};

  constructor(w: World) {
    super(w);
    this.list = (w.level.traps ?? []).filter((t) => t.kind !== 'lightswitch').map((t) => ({
      kind: t.kind, storey: t.at.storey, tx: t.at.tx, ty: t.at.ty, x: centre(t.at.tx), y: centre(t.at.ty), t: -1, goal: null, wait: rand(0, 1), step: 0, facing: 1, cd: 0,
    }));
  }
  get here() { return this.list.filter((t) => t.storey === this.w.storey); }
  hot(o: Door): Trap | null { return this.here.find((t) => t.kind === 'hotknob' && t.tx === o.tx && t.ty === o.ty) ?? null; }
  private count(k: TrapKind) { this.hits[k] = (this.hits[k] ?? 0) + 1; }

  update(dt: number) {
    const w = this.w, s = w.santa;
    for (const p of this.here) {
      if (p.t >= 0) p.t += dt;
      if (p.kind === 'tarantula') this.crawl(p, dt);
      if (w.phase !== 'play' || w.trip) continue;
      const dx = s.x - p.x, dy = s.y - p.y, floor = s.airT < 0 && !s.on;
      if (p.kind === 'toycars' && p.t < 0 && !s.push && floor && Math.hypot(dx, dy) < 30 && Math.hypot(s.vx, s.vy) > SANTA.sneakMax * 1.15) this.slip(p);
      if (p.kind === 'paintcan' && s.inv <= 0 && !s.push) {
        const cx = canX(w, p);
        if (Math.abs(cx - p.x) < TRAPS.low && Math.abs(s.x - cx) < TRAPS.can && Math.abs(dy) < TRAPS.can) this.bonk(p, cx);
      }
      if (p.kind === 'tarantula' && p.cd <= 0 && !s.push && floor && Math.hypot(dx, dy) < SANTA.r + 15) {
        this.count(p.kind); p.cd = 2.5; p.goal = null; p.wait = 0.5;
        w.sfx('trap_spider', s.x, s.y); w.noise = 1.3; w.fx.word('Eek!', s.x, s.y - 110, '#ffd9d0', 28);
        this.knock(dx, dy, 230, 0.28);
      }
    }
    if (this.alarm > 0 && w.phase === 'play') {
      this.alarm = Math.max(0, this.alarm - dt);
      if (this.alarm <= 0) { if (w.god) w.say('The neighbours are here!'); else w.lose('The neighbours caught you!'); }
    }
  }

  /** Thrown off his feet: no control for `t` seconds. */
  private knock(dx: number, dy: number, v: number, t: number) {
    const d = Math.hypot(dx, dy) || 1;
    this.w.santa.push = { vx: (dx / d) * v, vy: (dy / d) * v, t, slide: false };
  }

  private slip(p: Trap) {
    const w = this.w, s = w.santa, v = Math.hypot(s.vx, s.vy);
    this.count(p.kind); p.t = 0;
    // He stops short of a paint can on the way.
    let far = 3 * TILE;
    for (const q of this.here) if (q.kind === 'paintcan') { const k = ((q.x - s.x) * s.vx + (q.y - s.y) * s.vy) / v, side = Math.abs((q.x - s.x) * s.vy - (q.y - s.y) * s.vx) / v; if (side < 50 && k > 80 && k < far + 80) far = k - 80; }
    s.push = {
      vx: (s.vx / v) * TRAPS.slide, vy: (s.vy / v) * TRAPS.slide, t: far / TRAPS.slide, slide: true,
      // One accident at a time: whatever he slides into lets him off.
      done: () => { s.inv = Math.max(s.inv, 0.9); s.hurtT = 0.5; w.fx.dust(s.x, s.y, 12, 110); this.crash(); w.quote('mid', 0.35); },
    };
    w.sfx('trap_slide', s.x, s.y);
    w.fx.word('Whoa!', s.x, s.y - 110, '#fff3c4', 30);
  }

  private bonk(p: Trap, cx: number) {
    const w = this.w, s = w.santa, moving = Math.hypot(s.vx, s.vy) > 30;
    this.count(p.kind);
    w.sfx('trap_paint', cx, p.y);
    w.fx.paint(s.x, s.y, 60);
    // Back the way he came.
    if (moving) this.knock(-s.vx, -s.vy, 260, 0.24); else this.knock(s.x - cx || 1, 8, 260, 0.24);
    biteSanta(w, null);
    this.crash();
  }

  /** USE on the glowing knob. */
  burn(p: Trap) {
    const w = this.w, s = w.santa;
    if (s.inv > 0) return;
    this.count(p.kind);
    w.sfx('trap_hot', s.x, s.y);
    w.fx.word('Hot!', p.x, p.y - 50, '#ff9a6b', 34);
    this.knock(s.x - p.x, s.y - p.y, 150, 0.16);
    if (s.wearing.gloves) biteSanta(w, null, 'gloves', true); else { s.inv = 0.8; s.hurtT = 0.35; w.fx.shake = 0.3; }
    w.say('Find another way round!');
  }

  private crash() {
    const w = this.w, s = w.santa;
    w.sfx('trap_crash', s.x, s.y); w.fx.shake = Math.max(w.fx.shake, 0.7); w.noise = 1.4;
    if (this.alarm >= 0 || w.phase !== 'play') return;
    this.crashes++;
    if (this.crashes < NEIGHBOURS.crashes) return;
    this.alarm = NEIGHBOURS.time;
    w.say('The neighbours are awake!\nGet out in 40 seconds!');
  }

  private crawl(p: Trap, dt: number) {
    const H = this.w.house;
    p.cd -= dt; p.wait -= dt;
    if (p.wait > 0) return;
    if (!p.goal) {
      const room = H.roomAt(p.x, p.y), near = H.reachable.filter(([x, y]) => H.room[y * H.w + x] === room && H.isFree(x, y) && (x !== toTile(p.x) || y !== toTile(p.y)));
      if (!near.length) { p.wait = 1; return; }
      const [x, y] = pick(near), g = { x: centre(x), y: centre(y) };
      if (!lineWalkable(H, p.x, p.y, g.x, g.y, 14)) { p.wait = 0.05; return; }
      p.goal = g;
    }
    const dx = p.goal.x - p.x, dy = p.goal.y - p.y, d = Math.hypot(dx, dy);
    if (d < 5) { p.goal = null; p.wait = rand(0.4, 1.4); return; }
    p.x += (dx / d) * TRAPS.crawl * dt; p.y += (dy / d) * TRAPS.crawl * dt; p.step = (p.step + dt * 1.8) % 1;
    if (Math.abs(dx) > 6) p.facing = dx > 0 ? 1 : -1;
  }

  /** Grinch night: nobody lives here to wake, but that crash is heard next door. */
  treeFell() {
    if (this.alarm < 0) { this.crashes = NEIGHBOURS.crashes; this.alarm = NEIGHBOURS.time; }
    return `The neighbours are awake!\nGet out in ${Math.ceil(this.alarm)} seconds!`;
  }
  /** "Keep the coat" only when it is the coat. */
  winces(lost: ClothingId) { return lost === 'coat'; }
  usesDoor(o: Door) {
    const hot = o.want ? null : this.hot(o);
    if (hot) this.burn(hot);
    return !!hot;
  }
  hint() {
    const w = this.w, u = w.usable;
    for (const p of this.here) {
      if (p.kind === 'hotknob' && u?.kind === 'door' && u.door.tx === p.tx && u.door.ty === p.ty) return 'That knob is glowing red...';
      if (p.kind === 'toycars' && p.t < 0 && this.near(p.x, p.y, 2)) return 'Toy cars! Tiptoe or go round';
      if (p.kind === 'paintcan' && this.near(p.x, p.y, 2.2)) return 'Paint can! Slip through behind it';
      if (p.kind === 'tarantula' && this.near(p.x, p.y, 2.2)) return 'Jump over the spider!';
    }
    return null;
  }
  pill(): Pill {
    const a = this.alarm;
    return a >= 0 ? { big: `${Math.ceil(a)} s`, small: 'Neighbours', hot: a < 15 || Math.sin(this.w.time * 6) > 0, clock: null }
      : { big: `${this.crashes} / ${NEIGHBOURS.crashes}`, small: 'Crashes', hot: this.crashes > 0, clock: null };
  }
  snapshot() { return { traps: { crashes: this.crashes, alarm: +this.alarm.toFixed(1), hits: this.hits } }; }

  drawSprites({ ctx, w, seen, add }: Brush) {
    for (const p of this.here) if (seen(p)) {
      const at = (state: number, flip = false, ox = 0) => () => { ctx.save(); ctx.translate(p.x + ox, p.y); if (flip) ctx.scale(-1, 1); art.drawTrap(ctx, p.kind, state, w.time); ctx.restore(); };
      if (p.kind === 'toycars') add(p.y - 14, at(p.t < 0 ? 0 : damp(6, p.t))); // rolled apart
      if (p.kind === 'paintcan') add(p.y, at(swing(w, p)));
      if (p.kind === 'hotknob') add(p.y + TILE / 2, at(0.55 + 0.3 * Math.sin(w.time * 3), false, w.house.doorAt(p.tx, p.ty)?.axis === 'v' ? -20 : 0));
      if (p.kind === 'tarantula') add(p.y, at(p.step, p.facing < 0));
    }
  }
  drawNight({ spot }: NightBrush) {
    for (const p of this.here) { const can = p.kind === 'paintcan'; spot(p.x, p.y - (can ? 45 : 0), can ? 110 : 70, 0.55); }
  }
}
