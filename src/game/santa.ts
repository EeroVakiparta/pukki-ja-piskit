import { CLOTHING, type ClothingId, type SantaAnim } from '../types';
import { audio } from '../audio';
import { GIFT, HITSTOP, LATCH, SANTA } from './config';
import type { Dog } from './dog';
import { isHeavyLatcher, tumbleDog } from './dogs';
import type { Controls } from './input';
import { clamp, pick, rand } from './util';
import type { World } from './world';
import { rectDist } from './house';

export interface Santa {
  x: number; y: number; vx: number; vy: number; z: number;
  facing: -1 | 1; away: boolean;
  anim: SantaAnim; animT: number;
  wearing: Record<ClothingId, boolean>;
  /** Seconds in the air, or -1 on the ground. */
  airT: number;
  jumpCd: number; jumpBuf: number;
  inv: number; boost: number; hurtT: number; cheerT: number;
  latched: Dog[];
  stepD: number;
  /** Squash and stretch, 0 = neutral. */
  squash: number;
  puff: number;
  sneaking: boolean;
}

export const fullWardrobe = (): Record<ClothingId, boolean> =>
  ({ hat: true, beard: true, coat: true, gloves: true, boots: true, trousers: true });
export const wornList = (w: Record<ClothingId, boolean>) => CLOTHING.filter((c) => w[c]);

export function makeSanta(x: number, y: number, wearing: Record<ClothingId, boolean>): Santa {
  return {
    x, y, vx: 0, vy: 0, z: 0, facing: 1, away: false, anim: 'idle', animT: 0, wearing,
    airT: -1, jumpCd: 0, jumpBuf: 0, inv: 0, boost: 0, hurtT: 0, cheerT: 0, latched: [],
    stepD: 0, squash: 0, puff: 0, sneaking: false,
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
  want *= Math.max(SANTA.minSpeedFactor, slow);
  const air = s.airT >= 0;
  if (air) want *= SANTA.airSpeed;
  const nx = mag > 0.12 ? c.x / mag : 0, ny = mag > 0.12 ? c.y / mag : 0;
  const tvx = nx * want, tvy = ny * want;
  const speed0 = Math.hypot(s.vx, s.vy);
  const rate = (want > speed0 * 0.9 ? SANTA.accel : SANTA.decel) * (air ? SANTA.airControl : 1) * dt;
  const dx = tvx - s.vx, dy = tvy - s.vy, dd = Math.hypot(dx, dy);
  if (!air && speed0 > 150 && dd > 260 && s.puff <= 0) { w.fx.dust(s.x, s.y, 4); s.puff = 0.25; }
  s.puff -= dt;
  if (dd <= rate) { s.vx = tvx; s.vy = tvy; } else { s.vx += (dx / dd) * rate; s.vy += (dy / dd) * rate; }

  // --- jump -------------------------------------------------------------
  if (c.jumpPressed) s.jumpBuf = SANTA.jumpBuffer;
  s.jumpBuf -= dt;
  if (s.jumpBuf > 0 && !air && s.jumpCd <= 0) startJump(w);
  if (s.airT >= 0) {
    s.airT += dt;
    const k = s.airT / SANTA.jumpTime;
    if (k >= 1) land(w); else s.z = 4 * SANTA.jumpHeight * k * (1 - k);
  }

  // --- move, slide and squeeze round corners ----------------------------
  const px = s.x, py = s.y;
  s.x += s.vx * dt; s.y += s.vy * dt;
  const passLow = s.airT >= 0;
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

  // --- noise and footsteps ----------------------------------------------
  const speed = Math.hypot(s.vx, s.vy);
  const walkNoise = speed < 12 ? 0 : speed <= SANTA.sneakMax * 1.05 ? 0.12 + 0.2 * (speed / SANTA.sneakMax) : clamp(speed / SANTA.run, 0.55, 1.25);
  w.noise = Math.max(s.airT >= 0 ? 0 : walkNoise, w.noise - dt * 5);
  if (s.airT < 0) {
    s.stepD += speed * dt;
    if (s.stepD > (s.sneaking ? 40 : 58)) {
      s.stepD = 0;
      w.sfx('footstep', s.x, s.y, s.sneaking ? 0.15 : 0.45);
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

function startJump(w: World) {
  const s = w.santa;
  s.airT = 0; s.jumpBuf = 0; s.squash = -0.22;
  w.fx.dust(s.x, s.y, 6);
  w.sfx('santa_jump', s.x, s.y, 0.8, 0.2);
  w.sfx('whoosh', s.x, s.y, 0.35, 0.2);
  if (s.latched.length) shakeOff(w);
}

export function shakeOff(w: World) {
  const s = w.santa, n = s.latched.length;
  const a0 = rand(0, 6.28);
  s.latched.forEach((d, i) => tumbleDog(w, d, a0 + (i / n) * Math.PI * 2));
  s.latched.length = 0;
  w.shakes += n;
  if (n) { w.sfx('dog_tumble', s.x, s.y); w.fx.stars(s.x, s.y, 45, 6); w.fx.shake = Math.max(w.fx.shake, 0.25); }
}

function land(w: World) {
  const s = w.santa;
  s.airT = -1; s.z = 0; s.jumpCd = SANTA.jumpCooldown; s.squash = 0.24;
  w.noise = Math.max(w.noise, 1.1);
  w.fx.dust(s.x, s.y, 7, 80);
  w.sfx('santa_land', s.x, s.y, 0.6);
}

/** One piece of clothing gone. Returns it, or null when nothing was taken. */
export function biteSanta(w: World, dog: Dog, piece?: ClothingId): ClothingId | null {
  const s = w.santa;
  const hanging = new Set(s.latched.filter((d) => d !== dog).map((d) => d.piece));
  const worn = wornList(s.wearing);
  const free = worn.filter((c) => !hanging.has(c));
  const id = piece && s.wearing[piece] ? piece : pick(free.length ? free : worn);
  s.inv = SANTA.invulnerable; s.hurtT = 0.35;
  w.fx.hitstop = HITSTOP; w.fx.shake = 1;
  w.bites++;
  w.sfx('bite', s.x, s.y);
  w.fx.stars(s.x, s.y, 50, 5);
  for (const d of w.dogs) d.cd = Math.max(d.cd, 1);
  if (!id) return null;
  if (!w.god) s.wearing[id] = false;
  w.fx.scraps(s.x, s.y, 45);
  w.sfx('rip', s.x, s.y);
  w.sfx(Math.random() < 0.5 ? 'santa_ouch' : 'santa_yelp', s.x, s.y);
  w.lastLost = { id, t: w.time };
  if (!w.god && !wornList(s.wearing).length) w.lose();
  else if (Math.random() < 0.4) w.later(0.9, () => audio.play('santa_lostclothes', { variant: id }));
  return id;
}

export function updateGifts(w: World, dt: number) {
  const s = w.santa, left = w.level.gifts - w.placed;
  w.placing = false;
  if (left <= 0) return;
  const near = rectDist(w.house.tree, s.x, s.y) < GIFT.reach;
  w.atTree = near;
  if (near && s.airT < 0 && s.hurtT <= 0 && Math.hypot(s.vx, s.vy) < GIFT.maxSpeed) {
    w.placing = true;
    w.placeP += dt / GIFT.time;
    if (w.placeP >= 1) { w.placeP = 0; w.placeGift(); }
  } else w.placeP = Math.max(0, w.placeP - dt * 2);
}
