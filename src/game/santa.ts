import { CLOTHING, PLATFORM_Z, type ClothingId, type SantaAnim } from '../types';
import { audio } from '../audio';
import { GIFT, HITSTOP, LATCH, MOM, PERCH, SANTA, stepSfx } from './config';
import type { Dog } from './dog';
import { isHeavyLatcher, tumbleDog } from './dogs';
import { takeGift } from './grinch';
import { wriggle } from './mom';
import type { Controls } from './input';
import { clamp, pick, rand } from './util';
import type { World } from './world';
import { IN_LIFT, NO_STAIRS, OVER_LOW, OVER_PLAT, rectDist, toTile, type Collider, type Pt } from './house';

export interface Santa {
  x: number; y: number; vx: number; vy: number; z: number;
  facing: -1 | 1; away: boolean;
  anim: SantaAnim; animT: number;
  wearing: Record<ClothingId, boolean>;
  /** Seconds in the air, or -1 on the ground. */
  airT: number;
  /** This jump: height it started from, arc height and time, landing spot if any. */
  base: number; arc: number; arcT: number; target: Pt | null; targetOn: Collider | null;
  /** The furniture he stands on. */
  on: Collider | null;
  /** Platform a jump would reach right now (highlighted). */
  aimed: Collider | null;
  jumpCd: number; jumpBuf: number;
  inv: number; boost: number; hurtT: number; cheerT: number;
  latched: Dog[];
  stepD: number;
  /** Unit vector he last walked in: what he is facing for the USE button. */
  lx: number; ly: number;
  /** Squash and stretch, 0 = neutral. */
  squash: number;
  puff: number;
  sneaking: boolean;
  /** Thrown or sliding: he has no say in it until `t` runs out. */
  push: Push | null;
}
export interface Push { vx: number; vy: number; t: number; slide: boolean; done?: () => void }

export const fullWardrobe = (): Record<ClothingId, boolean> =>
  ({ hat: true, beard: true, coat: true, gloves: true, boots: true, trousers: true });
export const wornList = (w: Record<ClothingId, boolean>) => CLOTHING.filter((c) => w[c]);

export function makeSanta(x: number, y: number, wearing: Record<ClothingId, boolean>): Santa {
  return {
    x, y, vx: 0, vy: 0, z: 0, facing: 1, away: false, anim: 'idle', animT: 0, wearing,
    airT: -1, base: 0, arc: 0, arcT: 1, target: null, targetOn: null, on: null, aimed: null, jumpCd: 0, jumpBuf: 0, inv: 0, boost: 0, hurtT: 0, cheerT: 0, latched: [],
    stepD: 0, lx: 0, ly: 1, squash: 0, puff: 0, sneaking: false, push: null,
  };
}

export function setAnim(s: Santa, a: SantaAnim) {
  if (s.anim !== a) { s.anim = a; s.animT = 0; }
}

export function updateSanta(w: World, c: Controls, dt: number) {
  const s = w.santa;
  s.animT += dt;
  s.inv = Math.max(0, s.inv - dt);
  s.hurtT = Math.max(0, s.hurtT - dt);
  s.cheerT = Math.max(0, s.cheerT - dt);
  s.jumpCd = Math.max(0, s.jumpCd - dt);
  s.squash *= Math.exp(-11 * dt);
  if (s.boost > 0) {
    s.boost -= dt;
    if (s.boost <= 0) { s.boost = 0; w.sfx('boost_end', s.x, s.y); }
    else if (Math.random() < dt * 22) w.fx.sparkle(s.x + rand(-12, 12), s.y, rand(10, 60), 1);
  }

  if (w.held) {
    // In somebody's grip: only a jump helps.
    s.vx = s.vy = 0; s.jumpBuf = 0; setAnim(s, 'hurt');
    if (c.jumpPressed) w.rules!.breakFree();
    return;
  }
  if (s.push) c = { x: 0, y: 0, jumpPressed: false, usePressed: false };

  // --- steering ---------------------------------------------------------
  const mag = Math.min(1, Math.hypot(c.x, c.y));
  const top = s.boost > 0 ? SANTA.boost : SANTA.run;
  let want = 0;
  s.sneaking = mag > 0.12 && mag < 0.5;
  if (mag > 0.12) {
    want = mag < 0.5
      ? 38 + ((mag - 0.12) / 0.38) * (SANTA.sneakMax - 38)
      : SANTA.sneakMax * 1.25 + clamp((mag - 0.5) / 0.32, 0, 1) * (top - SANTA.sneakMax * 1.25);
  }
  let slow = 1;
  for (const d of s.latched) slow -= isHeavyLatcher(d) ? LATCH.heavySlow : LATCH.smallSlow;
  slow -= w.rules?.drag ?? 0;
  if (w.hugged) slow *= MOM.slow;
  want *= Math.max(SANTA.minSpeedFactor, slow);
  const air = s.airT >= 0;
  if (air) want *= SANTA.airSpeed;
  else if (s.on) want *= PERCH.speed;
  const nx = mag > 0.12 ? c.x / mag : 0, ny = mag > 0.12 ? c.y / mag : 0;
  const tvx = nx * want, tvy = ny * want;
  const speed0 = Math.hypot(s.vx, s.vy);
  const rate = (want > speed0 * 0.9 ? SANTA.accel : SANTA.decel) * (air ? SANTA.airControl : 1) * dt;
  const dx = tvx - s.vx, dy = tvy - s.vy, dd = Math.hypot(dx, dy);
  if (!air && speed0 > 150 && dd > 260 && s.puff <= 0) { w.fx.dust(s.x, s.y, 4); s.puff = 0.25; }
  s.puff -= dt;
  if (dd <= rate) { s.vx = tvx; s.vy = tvy; } else { s.vx += (dx / dd) * rate; s.vy += (dy / dd) * rate; }

  if (s.push) { s.vx = s.push.vx; s.vy = s.push.vy; }

  // --- jump -------------------------------------------------------------
  if (c.jumpPressed) s.jumpBuf = SANTA.jumpBuffer;
  s.jumpBuf -= dt;
  s.aimed = !air && mag > 0.12 ? w.house.platAhead(s.x, s.y, nx, ny, PERCH.reach, s.on)?.c ?? null : null;
  if (s.jumpBuf > 0 && !air && s.jumpCd <= 0) startJump(w, nx, ny);
  if (s.airT >= 0) {
    s.airT += dt;
    const k = s.airT / s.arcT, z = s.base + 4 * s.arc * k * (1 - k);
    // Only a body that is still high enough comes down on the furniture.
    const under = k > 0.5 && z > PLATFORM_Z - 14 ? w.house.platAt(s.x, s.y, 2) : null, floor = under ? PLATFORM_Z : 0;
    if (k > 0.5 && z <= floor) land(w, under); else s.z = Math.max(0, z);
    if (s.airT >= 0 && s.target) {
      // Guided on to the furniture; the stick can still shift the spot a little.
      const g = s.targetOn ? PLATFORM_Z : 0, end = s.arcT * (0.5 + Math.sqrt(0.25 - (g - s.base) / (4 * s.arc)));
      const left = Math.max(0.02, end - s.airT);
      if (s.targetOn) { s.target.x += nx * 70 * dt; s.target.y += ny * 70 * dt; clampOn(w, s.target, s.targetOn); }
      s.vx = (s.target.x - s.x) / left; s.vy = (s.target.y - s.y) / left;
      const v = Math.hypot(s.vx, s.vy);
      if (v > 340) { s.vx *= 340 / v; s.vy *= 340 / v; }
    }
  }

  // --- move, slide and squeeze round corners ----------------------------
  const px = s.x, py = s.y;
  s.x += s.vx * dt; s.y += s.vy * dt;
  if (mag > 0.12) { s.lx = nx; s.ly = ny; }
  const push = s.push;
  const passLow = (s.airT >= 0 || s.on ? OVER_LOW | OVER_PLAT : 0) | cabin(w);
  if (w.house.collide(s, SANTA.r, passLow) && want > 0) {
    const moved = ((s.x - px) * nx + (s.y - py) * ny) / dt;
    if (moved < want * 0.35) {
      for (const k of [10, -10, 20, -20, 28, -28]) {
        if (w.house.circleFree(s.x - ny * k + nx * 9, s.y + nx * k + ny * 9, SANTA.r - 1, passLow)) {
          const sgn = Math.sign(k) * want * 0.7 * dt;
          s.x += -ny * sgn; s.y += nx * sgn;
          w.house.collide(s, SANTA.r, passLow);
          break;
        }
      }
    }
    // Forget speed that went into the wall, so he leaves it instantly.
    const ax = (s.x - px) / dt, ay = (s.y - py) / dt;
    if (Math.abs(ax) < Math.abs(s.vx)) s.vx = ax;
    if (Math.abs(ay) < Math.abs(s.vy)) s.vy = ay;
  }

  if (push) {
    // Over when the time is up or something solid is in the way.
    push.t -= dt;
    if (push.t <= 0 || Math.hypot(s.x - px, s.y - py) < Math.hypot(push.vx, push.vy) * dt * 0.4) { s.push = null; s.vx *= 0.3; s.vy *= 0.3; push.done?.(); }
  }

  if (s.on && s.airT < 0) stayOrStep(w, px, py);
  w.perchT = s.on ? w.perchT + dt : Math.max(0, w.perchT - 1.2 * dt);

  // --- noise and footsteps ----------------------------------------------
  const speed = Math.hypot(s.vx, s.vy);
  const walkNoise = speed < 12 ? 0 : speed <= SANTA.sneakMax * 1.05 ? 0.12 + 0.2 * (speed / SANTA.sneakMax) : clamp(speed / SANTA.run, 0.55, 1.25);
  w.noise = Math.max(s.airT >= 0 ? 0 : walkNoise, w.noise - dt * 5);
  if (s.airT < 0) {
    s.stepD += speed * dt;
    if (s.stepD > (s.sneaking ? 40 : 58)) {
      s.stepD = 0;
      w.sfx(stepSfx(w.plan.floors[w.plan.grid[toTile(s.y)]?.[toTile(s.x)] as '.']), s.x, s.y, s.sneaking ? 0.15 : 0.45);
      if (speed > SANTA.run * 1.1) w.fx.dust(s.x, s.y, 2, 30);
    }
  }

  // --- look -------------------------------------------------------------
  if (Math.abs(c.x) > 0.15) s.facing = c.x > 0 ? 1 : -1;
  if (mag > 0.12) s.away = c.y < -0.35 && Math.abs(c.y) > Math.abs(c.x) * 0.8;
  if (s.airT >= 0) setAnim(s, 'jump');
  else if (s.hurtT > 0) setAnim(s, 'hurt');
  else if (speed > 14) setAnim(s, 'walk');
  else if (w.placing) setAnim(s, 'place');
  else if (s.cheerT > 0) { s.away = false; setAnim(s, 'cheer'); }
  else setAnim(s, 'idle');
}

/** Keeps a landing spot on the piece and clear of walls and tall furniture. */
function clampOn(w: World, p: Pt, c: Collider) {
  const f = c.top, m = 13;
  p.x = clamp(p.x, f.x0 + m, f.x1 - m); p.y = clamp(p.y, f.y0 + m, f.y1 - m);
  w.house.collide(p, SANTA.r, OVER_LOW | OVER_PLAT);
}
/** Riding, he stands inside the shut lift. */
const cabin = (w: World) => (w.trip?.kind === 'lift' ? IN_LIFT : 0);

/** On furniture: walk on, on to a touching piece, or hop down when there is floor below. */
function stayOrStep(w: World, px: number, py: number) {
  const s = w.santa, c = w.house.platAt(s.x, s.y);
  if (c) { if (c !== s.on) { s.on = c; w.perchT *= 0.6; } return; }
  const f = s.on!.top, cx = clamp(s.x, f.x0, f.x1), cy = clamp(s.y, f.y0, f.y1);
  const d = Math.hypot(s.x - cx, s.y - cy) || 1, ox = (s.x - cx) / d, oy = (s.y - cy) / d;
  for (const k of [22, 34]) for (const side of [0, 14, -14, 28, -28]) {
    const x = cx + ox * k - oy * side, y = cy + oy * k + ox * side;
    if (!w.house.circleFree(x, y, SANTA.r - 1, NO_STAIRS)) continue;
    takeOff(s, PERCH.hopHeight, PERCH.hopTime); s.target = { x, y };
    w.fx.dust(s.x, s.y - PLATFORM_Z, 2, 30);
    return;
  }
  // Nothing to step on to: the edge holds him.
  s.x = clamp(px, f.x0 + 1, f.x1 - 1); s.y = clamp(py, f.y0 + 1, f.y1 - 1);
}

function takeOff(s: Santa, arc: number, time: number) {
  s.base = s.on ? PLATFORM_Z : 0; s.arc = arc; s.arcT = time; s.airT = 0; s.on = null; s.target = null; s.targetOn = null;
}

function startJump(w: World, nx: number, ny: number) {
  const s = w.santa;
  const ahead = nx || ny ? w.house.platAhead(s.x, s.y, nx, ny, PERCH.reach, s.on) : null;
  takeOff(s, SANTA.jumpHeight, SANTA.jumpTime);
  if (ahead) {
    s.targetOn = ahead.c; s.target = { x: s.x + nx * (ahead.d + 26), y: s.y + ny * (ahead.d + 26) };
    clampOn(w, s.target, ahead.c);
  }
  s.jumpBuf = 0; s.squash = -0.22;
  w.fx.dust(s.x, s.y, 6);
  w.sfx('santa_jump', s.x, s.y, 0.8, 0.2);
  w.sfx('whoosh', s.x, s.y, 0.35, 0.2);
  if (s.latched.length) shakeOff(w);
  w.rules?.jumped();
  wriggle(w);
}

export function shakeOff(w: World) {
  const s = w.santa, n = s.latched.length;
  const a0 = rand(0, 6.28);
  s.latched.forEach((d, i) => tumbleDog(w, d, a0 + (i / n) * Math.PI * 2));
  s.latched.length = 0;
  w.shakes += n;
  if (n) { w.sfx('dog_tumble', s.x, s.y); w.fx.stars(s.x, s.y, 45, 6); w.fx.shake = Math.max(w.fx.shake, 0.25); }
}

function land(w: World, on: Collider | null) {
  const s = w.santa, big = s.arc > 20;
  s.airT = -1; s.target = null; s.targetOn = null; s.on = on; s.z = on ? PLATFORM_Z : 0;
  if (on) {
    w.mounts++;
    s.vx *= 0.45; s.vy *= 0.45;
    w.fx.dust(s.x, s.y - PLATFORM_Z, 6, 70);
    w.fx.ring(s.x, s.y - PLATFORM_Z, 34, '#fff3c4');
  } else if (!w.house.circleFree(s.x, s.y, SANTA.r - 4, cabin(w))) {
    // Came down on a toy box or a table edge: bounce to the nearest free floor.
    const p = w.house.freeSpot(s.x, s.y, SANTA.r);
    if (p) { takeOff(s, 12, 0.2); s.target = p; return; }
  }
  s.jumpCd = SANTA.jumpCooldown; s.squash = 0.24;
  if (!big) { s.jumpCd = 0.05; s.squash = 0.14; }
  w.noise = Math.max(w.noise, big ? 1.1 : 0.6);
  if (!on) w.fx.dust(s.x, s.y, big ? 7 : 4, 80);
  w.sfx('santa_land', s.x, s.y, big ? 0.6 : 0.35);
  if (on) w.sfx('perch_land', s.x, s.y, 0.7);
}

/** One piece of clothing gone (dog = null: a person or a trap took it; quiet = the sound of it is already playing). Returns it, or null when nothing was taken. */
export function biteSanta(w: World, dog: Dog | null, piece?: ClothingId, quiet = false): ClothingId | null {
  const s = w.santa;
  const hanging = new Set(s.latched.filter((d) => d !== dog).map((d) => d.piece));
  const worn = wornList(s.wearing);
  const free = worn.filter((c) => !hanging.has(c));
  const id = piece && s.wearing[piece] ? piece : pick(free.length ? free : worn);
  s.inv = SANTA.invulnerable; s.hurtT = 0.35;
  w.fx.hitstop = HITSTOP; w.fx.shake = dog ? 1 : 0.4;
  w.bites++;
  if (dog) w.sfx('bite', s.x, s.y);
  w.fx.stars(s.x, s.y, 50, 5);
  for (const d of w.dogs) d.cd = Math.max(d.cd, 1);
  if (!id) return null;
  if (!w.god) s.wearing[id] = false;
  w.fx.scraps(s.x, s.y, 45);
  w.sfx('rip', s.x, s.y);
  if (!quiet) w.sfx(Math.random() < 0.5 ? 'santa_ouch' : 'santa_yelp', s.x, s.y);
  w.lastLost = { id, t: w.time };
  if (!w.god && !wornList(s.wearing).length) w.lose();
  else if ((w.rules?.winces(id) ?? true) && w.quote('hit', 0.8)) return id;
  else if (Math.random() < 0.4) w.later(0.9, () => audio.play('santa_lostclothes', { variant: id }));
  return id;
}

export function updateGifts(w: World, dt: number) {
  const s = w.santa, left = w.level.gifts - w.placed;
  w.placing = false;
  if (left <= 0 || w.hugged || w.held || s.push) { w.atTree = false; w.placeP = 0; return; }
  const near = !!w.house.tree && rectDist(w.house.tree, s.x, s.y) < GIFT.reach;
  w.atTree = near && !s.on;
  if (near && s.airT < 0 && !s.on && s.hurtT <= 0 && Math.hypot(s.vx, s.vy) < GIFT.maxSpeed) {
    w.placing = true;
    w.placeP += dt / (w.rules?.giftTime ?? GIFT.time);
    if (w.placeP >= 1) { w.placeP = 0; if (w.grinch) takeGift(w); else w.placeGift(); }
  } else w.placeP = Math.max(0, w.placeP - dt * 2);
}
