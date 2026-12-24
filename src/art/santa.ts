import type { ClothingId, LatchSpot, SantaPose } from '../types';
import { C, OUT } from './palette';
import { type Ctx, LW, dot, ell, fs, heart, limb, line, rr, smooth, sparkle } from './helpers';

/**
 * Where a latched dog's teeth hold on, relative to Santa's anchor, for Santa
 * FACING RIGHT (facing = 1). Mirror x for facing = -1. y is up-negative and
 * does not include Santa's jump height z.
 */
export const LATCH: Record<LatchSpot, { x: number; y: number }> = {
  beard: { x: 9, y: -50 },
  hat: { x: -23, y: -97 },
  coat: { x: -21, y: -29 },
  glove: { x: 21, y: -33 },
  boot: { x: 15, y: -6 },
  trousers: { x: -11, y: -15 },
};

type W = Record<ClothingId, boolean>;
type Eyes = 'open' | 'shut' | 'happy' | 'wide';
type Mouth = 'smile' | 'o' | 'grin' | 'grit';

const ARM = 21;
/** Grinch night: set while drawSanta runs. */
let GR = false;
const GRINCH = { skin: '#8fc257', skinD: '#6a9a3c', cheek: '#6fa844', nose: '#6a9a3c' };

function leg(ctx: Ctx, hx: number, hy: number, fx: number, fy: number, w: W) {
  limb(ctx, hx, hy, fx, fy - 8, w.trousers ? 11 : 8.5, w.trousers ? C.red : C.skin);
  if (w.boots) {
    smooth(ctx, [fx - 6.5, fy - 15, fx + 6, fy - 15, fx + 6.5, fy - 8, fx + 12.5, fy - 6, fx + 13, fy, fx - 6.5, fy]);
    fs(ctx, C.boot);
    line(ctx, [fx - 2, fy - 4, fx + 7, fy - 3.5], C.bootL, 1.6);
    rr(ctx, fx - 8, fy - 18.5, 16, 6.5, 3.2); fs(ctx, C.fur, 2.2);
  } else {
    ell(ctx, fx + 3, fy - 3.4, 8.5, 4.2); fs(ctx, C.skin, 2.2);
    line(ctx, [fx + 7, fy - 5.2, fx + 7.6, fy - 3.2], C.skinD, 1.1);
    line(ctx, [fx + 9.4, fy - 4.6, fx + 9.8, fy - 3], C.skinD, 1.1);
    if (w.trousers) { rr(ctx, fx - 6.5, fy - 12, 13, 5, 2.4); fs(ctx, C.fur, 2); }
  }
}

function arm(ctx: Ctx, sx: number, sy: number, hx: number, hy: number, bend: number, w: W) {
  if (w.coat) {
    limb(ctx, sx, sy, hx, hy, 10.5, C.red, bend);
    const ux = hx - sx, uy = hy - sy;
    const l = Math.hypot(ux, uy) || 1;
    const bx = (-uy / l) * bend * 0.35, by = (ux / l) * bend * 0.35;
    limb(ctx, sx + ux * 0.74 + bx, sy + uy * 0.74 + by, sx + ux * 0.9 + bx * 0.4, sy + uy * 0.9 + by * 0.4, 10.5, C.fur, 0, OUT, 2.2);
  } else {
    limb(ctx, sx, sy, hx, hy, 8, C.skin, bend);
  }
  if (w.gloves) {
    ell(ctx, hx, hy, 6.6, 6.2); fs(ctx, C.glove, 2.4);
    ell(ctx, hx + 4.5, hy - 3.5, 2.8, 2.4); fs(ctx, C.glove, 2);
    line(ctx, [hx - 3, hy + 1.5, hx + 1, hy + 3], C.gloveD, 1.4);
  } else {
    ell(ctx, hx, hy, 5.2, 5); fs(ctx, C.skin, 2.2);
  }
}

function hat(ctx: Ctx, sway: number) {
  smooth(ctx, [-12, -85, -13, -96, -22 + sway, -101, -8 + sway * 0.4, -107, 9, -101, 17, -85]);
  fs(ctx, C.red);
  line(ctx, [-9, -92, -15 + sway * 0.6, -98], C.redD, 2);
  line(ctx, [4, -100, 10, -93], C.redL, 2);
  ell(ctx, -24 + sway, -99, 5.4, 5.2); fs(ctx, C.fur, 2.2);
  limb(ctx, -12, -84.5, 17, -83.5, 7, C.fur, -2);
}

function sackShape(ctx: Ctx, cx: number, cy: number, s: number, t: number) {
  const b = Math.sin(t * 5) * 0.6;
  smooth(ctx, [cx - 15 * s, cy + 6 * s, cx - 12 * s, cy - 12 * s + b, cx - 2 * s, cy - 17 * s + b, cx + 11 * s, cy - 10 * s, cx + 13 * s, cy + 7 * s, cx + 4 * s, cy + 17 * s, cx - 9 * s, cy + 15 * s]);
  fs(ctx, C.sack);
  line(ctx, [cx - 9 * s, cy + 3 * s, cx - 5 * s, cy + 11 * s], C.sackD, 2);
  line(ctx, [cx + 6 * s, cy - 4 * s, cx + 8 * s, cy + 6 * s], C.sackD, 2);
  // patch
  rr(ctx, cx - 3 * s, cy + 2 * s, 7 * s, 6 * s, 1.5); fs(ctx, '#c8964f', 1.4);
  // tied neck
  smooth(ctx, [cx - 4 * s, cy - 15 * s, cx - 7 * s, cy - 22 * s + b, cx + 1 * s, cy - 24 * s + b, cx + 6 * s, cy - 20 * s + b, cx + 3 * s, cy - 14 * s]);
  fs(ctx, C.sack, 2.2);
  limb(ctx, cx - 5 * s, cy - 15.5 * s, cx + 4.5 * s, cy - 14.5 * s, 2.4, C.gold, 0, OUT, 1.2);
}

function torso(ctx: Ctx, w: W, away: boolean) {
  // hips
  if (w.trousers) { ell(ctx, 0, -27, 16.5, 9.5); fs(ctx, C.red); }
  else {
    // heart-print boxer trunks
    smooth(ctx, [-18, -34, 18, -34, 19, -22, 17, -13, 3, -12, 0, -18, -3, -12, -17, -13, -19, -22]); fs(ctx, C.shirt);
    ctx.fillStyle = C.heart;
    heart(ctx, -10, -21, 2.6); ctx.fill();
    heart(ctx, 9, -22, 2.6); ctx.fill();
    heart(ctx, -1, -25, 2.2); ctx.fill();
    heart(ctx, 13, -16.5, 1.8); ctx.fill();
    heart(ctx, -13, -15.5, 1.8); ctx.fill();
    limb(ctx, -17, -32.5, 17, -32.5, 2.6, C.heart, 1.5, OUT, 0);
  }
  const egg = [-20, -58, 0, -64, 20, -58, 24.5, -40, 20, -24, 0, -19.5, -20, -24, -24.5, -40];
  const eggS = [-20, -58, 0, -64, 20, -58, 24, -42, 19, -30, 0, -26.5, -19, -30, -24, -42];
  if (w.coat) {
    smooth(ctx, egg); fs(ctx, C.red);
    smooth(ctx, [-21, -52, -23.5, -40, -19.5, -27, -12, -24, -17, -38]);
    ctx.fillStyle = C.redD; ctx.fill();
    limb(ctx, -19, -24.5, 19, -24.5, 6.2, C.fur, 4);
    if (!away) limb(ctx, 5, -60, 6, -27, 5.2, C.fur, 0, OUT, 2.2);
    limb(ctx, -22.5, -39, 23, -39, 5, C.belt, 3.2, OUT, 2);
    if (!away) {
      rr(ctx, 1, -41.5, 10, 9.5, 2.2); fs(ctx, C.gold, 2);
      rr(ctx, 4, -38.5, 4, 3.5, 1); ctx.fillStyle = C.belt; ctx.fill();
    } else {
      limb(ctx, -11, -60, 13, -60, 5, C.fur, 2.5, OUT, 2.2);
    }
  } else {
    smooth(ctx, eggS); fs(ctx, C.skin);
    if (away) smooth(ctx, [-13, -61, -6, -50, 4, -50, 13, -61, 19.5, -52, 23, -42, 18.5, -30.5, 0, -27.5, -18.5, -30.5, -23, -42, -19.5, -52]);
    else smooth(ctx, [-12, -61, -7, -51, 5, -49, 14, -61, 19.5, -52, 23, -42, 18.5, -30.5, 0, -27.5, -18.5, -30.5, -23, -42, -19.5, -52]);
    fs(ctx, C.shirt);
    smooth(ctx, [-20.5, -50, -22.5, -42, -18, -32, -12, -29.5, -17, -40]);
    ctx.fillStyle = C.shirtD; ctx.fill();
    if (!away) {
      line(ctx, [-5, -35, 3, -33, 11, -35], C.shirtD, 1.6);
      // three brave chest hairs
      line(ctx, [-3, -53, -2, -55.5], '#cfc6b8', 1.2);
      line(ctx, [0, -52.5, 1, -55], '#cfc6b8', 1.2);
      line(ctx, [3, -53, 4.5, -55.2], '#cfc6b8', 1.2);
    }
  }
}

function eyesFront(ctx: Ctx, eyes: Eyes, t: number) {
  const ex = [4, 12], ey = -77;
  for (const x of ex) {
    if (GR && eyes !== 'shut') { // yellow, narrowed, with a slit pupil
      ell(ctx, x, ey, 3.4, eyes === 'wide' ? 3.4 : 2.5); fs(ctx, '#ffe23a', 1.5);
      ell(ctx, x + 0.6, ey, 0.9, eyes === 'wide' ? 2.2 : 1.7); ctx.fillStyle = OUT; ctx.fill();
      continue;
    }
    if (eyes === 'open') { dot(ctx, x, ey, 2, OUT); dot(ctx, x + 0.6, ey - 0.7, 0.7, '#fff'); }
    else if (eyes === 'shut') line(ctx, x < 8 ? [x - 2.2, ey - 1.8, x + 1.6, ey, x - 2.2, ey + 1.8] : [x + 2.2, ey - 1.8, x - 1.6, ey, x + 2.2, ey + 1.8], OUT, 1.7);
    else if (eyes === 'happy') { ctx.beginPath(); ctx.arc(x, ey + 1, 2.4, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke(); }
    else {
      ell(ctx, x, ey, 3.3, 3.6); fs(ctx, '#fff', 1.5);
      dot(ctx, x + Math.sin(t * 9) * 1.2, ey + 0.4, 1.5, OUT);
    }
  }
}

function headFront(ctx: Ctx, w: W, eyes: Eyes, mouth: Mouth, sway: number, t: number, blush: number) {
  // back hair tuft + ear
  smooth(ctx, [-9, -80, -15, -76, -14, -66, -8, -64, -6, -72]); fs(ctx, C.fur, 2.2);
  ell(ctx, 2, -74, 15, 14); fs(ctx, C.skin);
  ell(ctx, -10.5, -73, 3.2, 4.2); fs(ctx, C.skin, 2);
  if (!w.hat) {
    line(ctx, [-2, -85, 4, -86.5], '#fff3e2', 2);
    line(ctx, [-6, -86, -7.5, -89.5], C.furD, 1.4);
    line(ctx, [-3, -87.5, -3.5, -91], C.furD, 1.4);
  }
  ctx.globalAlpha *= 0.55 + blush * 0.45;
  dot(ctx, -3, -69.5, 3.6 + blush, C.cheek); dot(ctx, 14, -69.5, 3.2 + blush, C.cheek);
  ctx.globalAlpha /= 0.55 + blush * 0.45;
  eyesFront(ctx, eyes, t);
  if (GR) { limb(ctx, 0.5, -84.5, 7, -80.8, 2.4, C.fur, 0, OUT, 1.3); limb(ctx, 10.5, -80.8, 16, -84, 2.4, C.fur, 0, OUT, 1.3); }
  else {
  limb(ctx, 1, -82 - (eyes === 'wide' ? 1.5 : 0), 7, -83, 2.4, C.fur, 0, OUT, 1.3);
  limb(ctx, 10.5, -83, 15, -81.5 - (eyes === 'wide' ? 1.5 : 0), 2.4, C.fur, 0, OUT, 1.3);
  }
  if (w.beard) {
    const s = sway * 0.5;
    smooth(ctx, [-13, -72, -15.5 + s, -60, -9 + s, -49, 2 + s, -43.5, 13 + s, -49, 19.5 + s, -60, 17.5, -72, 13, -66, 8, -67.5, 2, -66, -4, -67.5, -9, -66.5]);
    fs(ctx, C.fur);
    line(ctx, [-8 + s, -58, -5 + s, -52], C.furD, 1.6);
    line(ctx, [2 + s, -55, 3 + s, -48.5], C.furD, 1.6);
    line(ctx, [12 + s, -57, 10 + s, -52], C.furD, 1.6);
    if (mouth === 'o') { ell(ctx, 8.5, -63.5, 3, 3.6); fs(ctx, '#7a2a26', 1.6); }
    else if (mouth === 'grin') { smooth(ctx, [3.5, -65, 8.5, -60, 13.5, -65]); fs(ctx, '#7a2a26', 1.6); }
    else if (mouth === 'grit') { rr(ctx, 4, -65.5, 9, 4.5, 1.5); fs(ctx, '#fff', 1.5); line(ctx, [8.5, -65.5, 8.5, -61], OUT, 1); }
    else if (GR) { smooth(ctx, [1.5, -64.5, 8, -62.6, 17, -67, 9, -58.6]); fs(ctx, '#5a1a2a', 1.5); ctx.fillStyle = '#fff8e0'; ctx.fillRect(5, -63.4, 8, 1.8); }
    ell(ctx, 3.5, -68, 5.8, 3.1, -0.28); fs(ctx, C.fur, 2);
    ell(ctx, 13.5, -68, 5.6, 3.1, 0.28); fs(ctx, C.fur, 2);
  } else {
    // bare chin with stubble
    ctx.beginPath(); ctx.arc(8, -64.5, 4.5, 0.25, Math.PI - 0.25); ctx.strokeStyle = C.skinD; ctx.lineWidth = 1.5; ctx.stroke();
    for (const [x, y] of [[-2, -65], [1, -62.5], [4, -60.8], [12, -60.8], [15, -63], [-4, -68]]) dot(ctx, x, y, 0.7, '#c9b6a6');
    if (mouth === 'o') { ell(ctx, 8.5, -66.5, 2.6, 3); fs(ctx, '#7a2a26', 1.5); }
    else if (mouth === 'grin') { smooth(ctx, [4, -68, 8.5, -64, 13, -68]); fs(ctx, '#7a2a26', 1.5); }
    else if (mouth === 'grit') { rr(ctx, 4, -68.5, 9, 4, 1.5); fs(ctx, '#fff', 1.4); line(ctx, [8.5, -68.5, 8.5, -64.5], OUT, 1); }
    else if (GR) { smooth(ctx, [1.5, -67.5, 8, -66, 17, -70, 9, -62]); fs(ctx, '#5a1a2a', 1.5); ctx.fillStyle = '#fff8e0'; ctx.fillRect(5, -66.6, 8, 1.7); }
    else { ctx.beginPath(); ctx.arc(8.5, -69, 3.6, 0.3, Math.PI - 0.3); ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.stroke(); }
  }
  ell(ctx, 9, -72.2, 3.7, 3.3); fs(ctx, C.nose, 2);
  dot(ctx, 8, -73.4, 1, '#ffd0c2');
  if (w.hat) hat(ctx, sway);
}

function headBack(ctx: Ctx, w: W, sway: number) {
  if (w.beard) {
    ell(ctx, -13, -63, 4.5, 6.5); fs(ctx, C.fur, 2.2);
    ell(ctx, 17, -63, 4.5, 6.5); fs(ctx, C.fur, 2.2);
  }
  ell(ctx, 2, -74, 15, 14); fs(ctx, C.skin);
  ell(ctx, -12.5, -73, 2.8, 4); fs(ctx, C.skin, 2);
  ell(ctx, 16.5, -73, 2.8, 4); fs(ctx, C.skin, 2);
  smooth(ctx, [-13, -76, -13.5, -65, -5, -59.5, 2, -58.5, 9, -59.5, 17.5, -65, 17, -76, 10, -71, 2, -69.5, -6, -71]);
  fs(ctx, C.fur);
  line(ctx, [-4, -66, -3, -62], C.furD, 1.5);
  line(ctx, [5, -65.5, 5, -61], C.furD, 1.5);
  if (!w.hat) line(ctx, [-2, -85, 5, -86.5], '#fff3e2', 2);
  else hat(ctx, sway);
}

export function drawSanta(ctx: Ctx, p: SantaPose): void {
  if (!p.grinch) { santa(ctx, p); return; }
  // same suit, green skin: swap the skin tones for the length of this call
  const keep = { skin: C.skin, skinD: C.skinD, cheek: C.cheek, nose: C.nose };
  Object.assign(C, GRINCH); GR = true;
  try { santa(ctx, p); } finally { Object.assign(C, keep); GR = false; }
}
function santa(ctx: Ctx, p: SantaPose): void {
  const t = p.animT;
  const w = p.wearing;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (p.invulnerable && Math.floor(t * 14) % 2) ctx.globalAlpha *= 0.4;

  let bob = 0, lean = 0, sx = 1, sy = 1, dx = 0, crouch = 0;
  let fF = 7, fB = -7, liftF = 0, liftB = 0;
  let aF = 0.22, aB = -0.2, bendF = 3, bendB = -3;
  let handF: [number, number] | null = null, handB: [number, number] | null = null;
  let eyes: Eyes = t % 3.4 < 0.12 ? 'shut' : 'open';
  let mouth: Mouth = 'smile';
  let sway = 0, blush = 0, headTilt = 0;

  switch (p.anim) {
    case 'idle':
      bob = Math.sin(t * 2.4) * 0.9; sy = 1 + Math.sin(t * 2.4) * 0.012; sway = Math.sin(t * 1.7) * 0.8;
      break;
    case 'walk': {
      const sp = 0.35 + 0.65 * Math.min(1, p.speed);
      const ph = t * (7.5 + 5.5 * p.speed);
      const st = 8 * sp;
      fF = 7 + Math.sin(ph) * st; fB = -7 - Math.sin(ph) * st;
      liftF = Math.max(0, Math.cos(ph)) * 6 * sp; liftB = Math.max(0, -Math.cos(ph)) * 6 * sp;
      bob = -Math.abs(Math.sin(ph)) * 2.6 * sp;
      aF = -Math.sin(ph) * 0.75 * sp + 0.1; aB = Math.sin(ph) * 0.75 * sp - 0.1;
      lean = 0.07 * p.speed + (p.boosted ? 0.08 : 0);
      sway = Math.sin(ph + 1) * 2.4 * sp;
      break;
    }
    case 'jump': {
      if (p.z <= 0.5 && t < 0.08) { sx = 1.13; sy = 0.86; }
      else if (p.z <= 0.5) { sx = 1.1; sy = 0.9; }
      else { sx = 0.94; sy = 1.07; }
      fF = 10; fB = -10; liftF = p.z > 0.5 ? 7 : 0; liftB = p.z > 0.5 ? 5 : 0;
      aF = 2.3; aB = -2.3; bendF = -4; bendB = 4;
      eyes = 'wide'; mouth = 'o'; sway = -3;
      break;
    }
    case 'hurt': {
      const k = Math.max(0, 1 - t * 1.6);
      dx = Math.sin(t * 42) * 2.4 * k; lean = -0.2 * k;
      aF = 2.1 + Math.sin(t * 30) * 0.25; aB = -2.1 - Math.cos(t * 30) * 0.25;
      liftF = 5 * k; fF = 11;
      eyes = 'shut'; mouth = 'o'; blush = 1; sway = 4 * k;
      break;
    }
    case 'place': {
      const k = Math.sin(Math.min(1, t / 0.6) * Math.PI);
      lean = 0.42 * k; crouch = 7 * k; aF = 0.5 + 0.9 * k; aB = -0.2 + 0.5 * k;
      fF = 10; fB = -8; eyes = 'happy'; headTilt = 0.1 * k;
      break;
    }
    case 'climb': {
      const s = Math.sin(t * 11);
      aF = 2.75 + s * 0.3; aB = -2.75 + s * 0.3; bendF = -5; bendB = 5;
      liftF = Math.max(0, s) * 8; liftB = Math.max(0, -s) * 8; bob = s * 1.5;
      eyes = 'happy';
      break;
    }
    case 'cheer': {
      const h = Math.abs(Math.sin(t * 6.5));
      bob = -h * 6; liftF = h * 5; liftB = h * 5;
      aF = 2.75 + Math.sin(t * 13) * 0.25; aB = -2.75 - Math.sin(t * 13) * 0.25; bendF = -4; bendB = 4;
      eyes = 'happy'; mouth = 'grin'; sway = Math.sin(t * 13) * 2.5;
      break;
    }
    case 'shame': {
      dx = Math.sin(t * 27) * 0.8; fF = 3.5; fB = -3.5;
      handF = [5 + Math.sin(t * 5) * 1.5, -29]; handB = [-3, -45 + Math.sin(t * 5 + 1) * 1.5];
      bendF = 7; bendB = -7;
      eyes = 'wide'; mouth = 'grit'; blush = 1; lean = 0.05; crouch = 3;
      break;
    }
  }
  if (p.boosted && p.anim !== 'shame') eyes = eyes === 'open' ? 'happy' : eyes;
  if (p.slipping) { // sliding on toy cars: leaning back, feet shooting forward, arms windmilling
    const wv = t * 17;
    lean = -0.34 + Math.sin(t * 9) * 0.06; dx = Math.sin(t * 38) * 1.2; bob = 2; sx = 1; sy = 1; crouch = 0;
    fF = 19; fB = 8; liftF = 7 + Math.sin(wv) * 3; liftB = 1 + Math.max(0, Math.cos(wv)) * 3;
    aF = wv; aB = wv + Math.PI; bendF = 2; bendB = -2; handF = null; handB = null;
    eyes = 'wide'; mouth = 'o'; sway = -4; headTilt = -0.08;
  }

  // boost sparkles trail behind (drawn before flip so they stay behind the movement)
  if (p.boosted) {
    for (let i = 0; i < 5; i++) {
      const ph = (t * 2.2 + i * 0.2) % 1;
      const bx = -p.facing * (16 + ph * 34), by = -18 - i * 15 - Math.sin(ph * 6 + i) * 4 - p.z;
      ctx.globalAlpha *= 1 - ph;
      sparkle(ctx, bx, by, 5 * (1 - ph) + 2, i % 2 ? '#fff3b0' : '#ffd24d');
      ctx.globalAlpha /= 1 - ph;
    }
  }

  ctx.translate(dx, -p.z);
  ctx.scale(p.facing * sx, sy);

  const SF: [number, number] = [14, -55], SB: [number, number] = [-14, -55];
  const hf: [number, number] = handF ?? [SF[0] + Math.sin(aF) * ARM, SF[1] + Math.cos(aF) * ARM];
  let hb: [number, number] = handB ?? [SB[0] + Math.sin(aB) * ARM, SB[1] + Math.cos(aB) * ARM];
  const carrying = p.sack && !p.slipping && p.anim !== 'cheer' && p.anim !== 'climb' && p.anim !== 'shame' && p.anim !== 'hurt';
  if (carrying && !handB) { hb = [-11, -62]; bendB = -8; }

  if (!p.away) {
    if (p.sack) {
      ctx.save();
      ctx.translate(0, bob + crouch); ctx.translate(0, -26); ctx.rotate(lean * 0.6); ctx.translate(0, 26);
      sackShape(ctx, -23, -48, 1.05, t);
      ctx.restore();
    }
    // far arm
    ctx.save();
    ctx.translate(0, bob + crouch); ctx.translate(0, -26); ctx.rotate(lean); ctx.translate(0, 26);
    arm(ctx, SB[0], SB[1], hb[0], hb[1], bendB, w);
    ctx.restore();
    leg(ctx, -6, -25 + crouch, fB, -liftB, w);
    leg(ctx, 6, -25 + crouch, fF, -liftF, w);
    ctx.translate(0, bob + crouch); ctx.translate(0, -26); ctx.rotate(lean); ctx.translate(0, 26);
    torso(ctx, w, false);
    ctx.save();
    ctx.translate(2, -62); ctx.rotate(headTilt); ctx.translate(-2, 62);
    headFront(ctx, w, eyes, mouth, sway, t, blush);
    ctx.restore();
    arm(ctx, SF[0], SF[1], hf[0], hf[1], bendF, w);
    if (p.anim === 'shame') {
      // sweat drop
      const k = (t * 1.3) % 1;
      ctx.globalAlpha *= 1 - k;
      smooth(ctx, [20, -88 + k * 10, 22.5, -83 + k * 10, 20, -80.5 + k * 10, 17.5, -83 + k * 10]); fs(ctx, '#9fd8ff', 1.4);
      ctx.globalAlpha /= 1 - k;
    }
  } else {
    leg(ctx, -6, -25 + crouch, fB, -liftB, w);
    leg(ctx, 6, -25 + crouch, fF, -liftF, w);
    ctx.translate(0, bob + crouch); ctx.translate(0, -26); ctx.rotate(lean * 0.5); ctx.translate(0, 26);
    arm(ctx, SF[0], SF[1], hf[0], hf[1], bendF, w);
    torso(ctx, w, true);
    arm(ctx, SB[0], SB[1], hb[0], hb[1], bendB, w);
    headBack(ctx, w, sway);
    if (p.sack) sackShape(ctx, -3, -40, 1.15, t);
  }
  ctx.restore();
}

export { LW };
