import type { BreedId, DogPose } from '../types';
import { OUT } from './palette';
import { type Ctx, TAU, dark, dot, ell, fs, light, limb, line, rr, smooth } from './helpers';
import { LATCH } from './santa';
import { drawClothing } from './pickups';

type Ear = 'prick' | 'flop' | 'bat' | 'rose' | 'half';
type Tail = 'curl' | 'plume' | 'whip' | 'stub' | 'bushy' | 'sickle';
type Mark = 'none' | 'yorkie' | 'urajiro' | 'tricolor' | 'patches' | 'spectacles' | 'bulldog' | 'ridge' | 'chest';

/** Set by drawDogAs: draws the rig with a breed that is not in BREEDS. */
let OVR: Breed | null = null;
export type DogBreed = Breed;
interface Breed {
  len: number; h: number; leg: number; legW: number; head: number; snout: number; snoutH: number;
  ear: Ear; tail: Tail; mark: Mark;
  body: string; headC: string; legC: string; under: string; muzzle: string; earC: string;
  fluff: number;
  /** Custom looks only: never shows the angry eyes or bared teeth. */
  friendly?: boolean;
  /** Custom looks only: iris colour (the default eye is a plain dark dot). */
  eyeC?: string;
}

const tan = '#d2924a', steel = '#66778f';
export const BREEDS: Record<BreedId, Breed> = {
  yorkie: { len: 27, h: 16, leg: 6, legW: 5, head: 11.2, snout: 5.6, snoutH: 3.9, ear: 'prick', tail: 'plume', mark: 'yorkie', body: steel, headC: tan, legC: tan, under: tan, muzzle: '#e2a862', earC: '#b8763a', fluff: 1 },
  chihuahua: { len: 22, h: 12.5, leg: 9, legW: 4, head: 10.6, snout: 4.6, snoutH: 3.3, ear: 'bat', tail: 'sickle', mark: 'chest', body: '#e3b67c', headC: '#e3b67c', legC: '#e3b67c', under: '#f8e8cc', muzzle: '#f8e8cc', earC: '#e3b67c', fluff: 0 },
  shiba: { len: 30, h: 16, leg: 11, legW: 5, head: 11, snout: 6.5, snoutH: 4.4, ear: 'prick', tail: 'curl', mark: 'urajiro', body: '#de8f40', headC: '#de8f40', legC: '#f2c890', under: '#fcf0dc', muzzle: '#fcf0dc', earC: '#c9762e', fluff: 0.5 },
  spitz: { len: 30, h: 15, leg: 12, legW: 4.6, head: 10, snout: 8, snoutH: 3.8, ear: 'prick', tail: 'curl', mark: 'chest', body: '#c8612a', headC: '#c8612a', legC: '#d67a3c', under: '#eaa468', muzzle: '#e79a5c', earC: '#a84c1e', fluff: 0.7 },
  lapphund: { len: 32, h: 20, leg: 9, legW: 5.6, head: 11.5, snout: 6, snoutH: 4.4, ear: 'prick', tail: 'bushy', mark: 'spectacles', body: '#4a3a34', headC: '#4a3a34', legC: '#c79a62', under: '#c79a62', muzzle: '#d8b07a', earC: '#3a2c28', fluff: 1 },
  bulldog: { len: 30, h: 20, leg: 7, legW: 7, head: 13, snout: 4, snoutH: 6, ear: 'rose', tail: 'stub', mark: 'bulldog', body: '#f4e7d4', headC: '#f4e7d4', legC: '#f4e7d4', under: '#fffaf0', muzzle: '#fffaf0', earC: '#b9773f', fluff: 0 },
  labrador: { len: 42, h: 19, leg: 15, legW: 6, head: 12, snout: 10, snoutH: 5.4, ear: 'flop', tail: 'whip', mark: 'none', body: '#eac77a', headC: '#eac77a', legC: '#eac77a', under: '#f5dda0', muzzle: '#f2d792', earC: '#d3a858', fluff: 0 },
  akita: { len: 44, h: 23, leg: 15, legW: 7, head: 13.8, snout: 8.5, snoutH: 5.6, ear: 'prick', tail: 'curl', mark: 'urajiro', body: '#b8682f', headC: '#b8682f', legC: '#f6e6cc', under: '#fbf1dd', muzzle: '#fbf1dd', earC: '#9a5424', fluff: 0.7 },
  ridgeback: { len: 42, h: 15.5, leg: 18, legW: 4.8, head: 10.8, snout: 10, snoutH: 4.6, ear: 'half', tail: 'sickle', mark: 'ridge', body: '#8c5c36', headC: '#8c5c36', legC: '#8c5c36', under: '#a06c42', muzzle: '#3d2a22', earC: '#6f4628', fluff: 0 },
  bernese: { len: 52, h: 27, leg: 14, legW: 8.5, head: 15, snout: 9.5, snoutH: 6.4, ear: 'flop', tail: 'bushy', mark: 'tricolor', body: '#3a2e2c', headC: '#3a2e2c', legC: '#b8642c', under: '#fbf3e4', muzzle: '#fbf3e4', earC: '#2e2422', fluff: 0.8 },
  stbernard: { len: 56, h: 29, leg: 14, legW: 9, head: 17, snout: 10, snoutH: 7.4, ear: 'flop', tail: 'bushy', mark: 'patches', body: '#f7eddc', headC: '#a9582c', legC: '#f7eddc', under: '#fffaf0', muzzle: '#fbf3e4', earC: '#6f3a20', fluff: 0.6 },
};

/** Approximate height of the dog's top above the floor (for bubbles etc.). */
export function dogHeight(breed: BreedId): number {
  const b = OVR ?? BREEDS[breed];
  return b.leg + b.h + b.head * 1.5;
}

type Eye = 'open' | 'shut' | 'angry' | 'dizzy' | 'happy';
interface Rig {
  legs: [number, number, number, number]; // rearFar, rearNear, frontFar, frontNear (0 = straight down, + = forward)
  headDx: number; headDy: number; headRot: number; mouth: number; tail: number; eye: Eye;
  earBack: number; stretch: number; bodyRot: number; tongue: boolean; teeth: boolean; away: boolean;
  skirtSway: number;
}

function mouthTip(b: Breed, r: Rig): [number, number] {
  const hx = b.len / 2 + b.head * 0.32 + r.headDx, hy = -b.leg - b.h * 0.78 - b.head * 0.38 + r.headDy;
  const lx = b.head * 0.62 + b.snout, ly = b.head * 0.34;
  const c = Math.cos(r.headRot), s = Math.sin(r.headRot);
  return [hx + lx * c - ly * s, hy + lx * s + ly * c];
}

function tail(ctx: Ctx, b: Breed, r: Rig, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r.tail);
  switch (b.tail) {
    case 'curl': {
      const R = b.h * 0.42;
      ell(ctx, -R * 0.2, -R * 0.95, R, R * 0.95); fs(ctx, b.body);
      ctx.beginPath(); ctx.arc(-R * 0.15, -R * 0.9, R * 0.45, 0.4, Math.PI * 1.5); ctx.strokeStyle = b.mark === 'urajiro' || b.mark === 'chest' ? b.under : dark(b.body, 0.25); ctx.lineWidth = 2.2; ctx.stroke();
      break;
    }
    case 'plume':
      smooth(ctx, [0, 2, -2, -8, -7, -13, -4, -4, -9, -4, -3, 3]); fs(ctx, b.body, 2.2);
      break;
    case 'bushy': {
      const L = b.h * 0.95;
      smooth(ctx, [2, -3, -L * 0.5, -L * 0.45, -L, -L * 0.1, -L * 0.85, L * 0.3, -L * 0.4, L * 0.28, 1, 4]); fs(ctx, b.body);
      if (b.mark === 'tricolor' || b.mark === 'patches') { ell(ctx, -L * 0.82, L * 0.08, L * 0.16, L * 0.14); ctx.fillStyle = '#fbf3e4'; ctx.fill(); }
      break;
    }
    case 'whip':
      limb(ctx, 0, 0, -b.len * 0.34, -b.h * 0.35, 4.2, b.body, -3);
      break;
    case 'sickle':
      limb(ctx, 0, 0, -b.len * 0.22, -b.h * 0.85, 2.8, b.body, -5);
      break;
    case 'stub':
      ell(ctx, -2, -1, 3.2, 2.8); fs(ctx, b.body, 2.2);
      break;
  }
  ctx.restore();
}

function legDraw(ctx: Ctx, b: Breed, hx: number, hy: number, a: number, far: boolean, front: boolean) {
  const L = b.leg + b.h * 0.22;
  const fx = hx + Math.sin(a) * L, fy = hy + Math.cos(a) * L;
  let col = b.legC;
  if (far) col = dark(col, 0.22);
  limb(ctx, hx, hy, fx, fy - b.legW * 0.35, b.legW, col, front ? -1 : 1.4);
  // paw
  let paw = col;
  if (b.mark === 'tricolor' || b.mark === 'urajiro') paw = far ? '#ddd2c0' : '#fbf3e4';
  ell(ctx, fx + b.legW * 0.25, fy - b.legW * 0.32, b.legW * 0.78, b.legW * 0.46); fs(ctx, paw, 2);
}

function ear(ctx: Ctx, b: Breed, r: Rig, near: boolean) {
  const H = b.head;
  const col = near ? b.earC : dark(b.earC, 0.2);
  const back = r.earBack;
  ctx.save();
  switch (b.ear) {
    case 'prick': {
      const x = near ? -H * 0.25 : H * 0.3;
      ctx.translate(x, -H * 0.72); ctx.rotate(-0.25 - back * 0.7);
      smooth(ctx, [-H * 0.34, H * 0.12, -H * 0.1, -H * 0.72, H * 0.02, -H * 0.78, H * 0.34, H * 0.1]); fs(ctx, col, 2.2);
      if (near) { smooth(ctx, [-H * 0.14, 0, -H * 0.03, -H * 0.42, H * 0.14, 0]); ctx.fillStyle = b.mark === 'yorkie' ? '#e7b47a' : '#f0b8a8'; ctx.fill(); }
      break;
    }
    case 'bat': {
      const x = near ? -H * 0.35 : H * 0.35;
      ctx.translate(x, -H * 0.6); ctx.rotate((near ? -0.55 : 0.15) - back * 0.6);
      smooth(ctx, [-H * 0.45, H * 0.15, -H * 0.2, -H * 1.05, H * 0.1, -H * 1.1, H * 0.45, H * 0.12]); fs(ctx, col, 2.2);
      smooth(ctx, [-H * 0.2, 0, -H * 0.06, -H * 0.72, H * 0.2, 0]); ctx.fillStyle = '#f2b6a6'; ctx.fill();
      break;
    }
    case 'half': {
      const x = near ? -H * 0.3 : H * 0.25;
      ctx.translate(x, -H * 0.7); ctx.rotate(-0.35 - back * 0.6);
      smooth(ctx, [-H * 0.3, H * 0.1, -H * 0.18, -H * 0.5, H * 0.2, -H * 0.62, H * 0.42, -H * 0.3, H * 0.3, H * 0.1]); fs(ctx, col, 2.2);
      break;
    }
    case 'flop': {
      if (!near) break;
      ctx.translate(-H * 0.5, -H * 0.5); ctx.rotate(0.15 + back * 0.5 + Math.sin(r.headDy * 0.6) * 0.1);
      smooth(ctx, [-H * 0.3, 0, -H * 0.5, H * 0.75, -H * 0.1, H * 1.15, H * 0.32, H * 0.7, H * 0.3, 0]); fs(ctx, col, 2.2);
      break;
    }
    case 'rose': {
      const x = near ? -H * 0.55 : H * 0.2;
      ctx.translate(x, -H * 0.72); ctx.rotate(near ? -0.5 : 0.3);
      smooth(ctx, [-H * 0.25, H * 0.1, -H * 0.3, -H * 0.2, 0, -H * 0.3, H * 0.28, -H * 0.05, H * 0.2, H * 0.18]); fs(ctx, col, 2.2);
      break;
    }
  }
  ctx.restore();
}

function head(ctx: Ctx, b: Breed, r: Rig, carrying: DogPose['carrying']) {
  const H = b.head;
  const hx = b.len / 2 + H * 0.32 + r.headDx, hy = -b.leg - b.h * 0.78 - H * 0.38 + r.headDy;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(r.headRot);
  if (r.away) {
    // back of the head: ears and a round skull, no face
    ear(ctx, b, r, false);
    ell(ctx, -H * 0.1, 0, H * 0.95, H * 0.9); fs(ctx, b.headC);
    ear(ctx, b, r, true);
    ctx.restore();
    return;
  }
  ear(ctx, b, r, false);
  const sx = H * 0.62, sy = H * 0.3;
  // lower jaw
  if (r.mouth > 0.02) {
    ctx.save();
    ctx.translate(sx - b.snout * 0.5, sy + b.snoutH * 0.2);
    ctx.rotate(r.mouth * 0.75);
    rr(ctx, -b.snout * 0.2, -b.snoutH * 0.2, b.snout * 1.25, b.snoutH * 0.9, b.snoutH * 0.4); fs(ctx, dark(b.muzzle, 0.12), 2.2);
    rr(ctx, 0, -b.snoutH * 0.2, b.snout * 0.95, b.snoutH * 0.5, b.snoutH * 0.2); ctx.fillStyle = '#8a2a30'; ctx.fill();
    if (r.tongue) { ell(ctx, b.snout * 0.65, b.snoutH * 0.15, b.snout * 0.36, b.snoutH * 0.3); fs(ctx, '#f08a94', 1.4); }
    ctx.restore();
  }
  // skull
  ell(ctx, 0, 0, H, H * 0.93); fs(ctx, b.headC);
  // snout
  rr(ctx, sx - b.snout * 0.6, sy - b.snoutH, b.snout * 1.6, b.snoutH * 1.7, b.snoutH * 0.8); fs(ctx, b.muzzle, 2.4);
  // markings on the face
  if (b.mark === 'urajiro' || b.mark === 'chest') { ell(ctx, H * 0.1, H * 0.5, H * 0.5, H * 0.34); ctx.fillStyle = b.under; ctx.fill(); }
  if (b.mark === 'tricolor') {
    smooth(ctx, [H * 0.2, -H * 0.9, H * 0.5, -H * 0.2, H * 0.75, -H * 0.1, H * 0.6, -H * 0.85]); ctx.fillStyle = '#fbf3e4'; ctx.fill();
    dot(ctx, H * 0.12, -H * 0.42, H * 0.13, '#b8642c');
    ell(ctx, H * 0.05, H * 0.45, H * 0.34, H * 0.26); ctx.fillStyle = '#b8642c'; ctx.fill();
  }
  if (b.mark === 'patches') {
    smooth(ctx, [H * 0.25, -H * 0.9, H * 0.55, -H * 0.2, H * 0.8, -H * 0.1, H * 0.62, -H * 0.85]); ctx.fillStyle = '#fbf3e4'; ctx.fill();
    ell(ctx, H * 0.22, -H * 0.12, H * 0.3, H * 0.26); ctx.fillStyle = '#5a3020'; ctx.fill();
  }
  if (b.mark === 'spectacles') {
    dot(ctx, H * 0.2, -H * 0.42, H * 0.13, '#d8b07a');
    ell(ctx, H * 0.02, H * 0.42, H * 0.36, H * 0.28); ctx.fillStyle = '#c79a62'; ctx.fill();
  }
  if (b.mark === 'bulldog') {
    smooth(ctx, [-H * 0.9, -H * 0.3, -H * 0.5, -H * 0.9, H * 0.1, -H * 0.85, 0, -H * 0.1, -H * 0.6, H * 0.2]); ctx.fillStyle = '#b9773f'; ctx.fill();
    // jowls + wrinkle
    ell(ctx, sx + b.snout * 0.1, sy + b.snoutH * 0.75, b.snout * 0.85, b.snoutH * 0.6); fs(ctx, b.muzzle, 2);
    line(ctx, [H * 0.2, -H * 0.5, H * 0.55, -H * 0.42], dark(b.headC, 0.3), 1.4);
    if (r.mouth < 0.3) { rr(ctx, sx + b.snout * 0.25, sy + b.snoutH * 0.2, 2.2, 3, 0.8); fs(ctx, '#fff', 1); }
  }
  if (b.mark === 'yorkie') {
    // silky face fall
    smooth(ctx, [sx - 1, sy - 1, sx + b.snout, sy + 1, sx + b.snout * 0.7, sy + H * 0.95, sx - 1, sy + H * 0.6, sx - H * 0.7, sy + H * 0.95, sx - H * 0.75, sy]); fs(ctx, b.muzzle, 2);
    line(ctx, [sx, sy + 2, sx - 1, sy + H * 0.6], '#b8763a', 1.2);
  }
  // nose
  const nx = sx + b.snout * 0.95, ny = sy - b.snoutH * 0.55;
  ell(ctx, nx, ny, Math.max(1.6, b.snoutH * 0.42), Math.max(1.3, b.snoutH * 0.36)); ctx.fillStyle = '#2a1a18'; ctx.fill();
  // closed mouth line
  if (r.mouth <= 0.02 && b.mark !== 'yorkie') line(ctx, [sx + b.snout * 0.85, sy + b.snoutH * 0.2, sx + b.snout * 0.2, sy + b.snoutH * 0.45], OUT, 1.3);
  // teeth
  if (r.teeth) {
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); const tx = sx + b.snout * (0.2 + i * 0.28); ctx.moveTo(tx, sy + b.snoutH * 0.55); ctx.lineTo(tx + b.snout * 0.12, sy + b.snoutH * 0.55 + Math.max(2, b.snoutH * 0.5)); ctx.lineTo(tx + b.snout * 0.24, sy + b.snoutH * 0.55); ctx.fill(); }
  }
  // eye
  const ex = H * 0.34, ey = -H * 0.2, er = Math.max(1.5, H * (b === BREEDS.chihuahua ? 0.22 : 0.15));
  if (r.eye === 'shut') line(ctx, [ex - er * 1.2, ey, ex, ey + er * 0.6, ex + er * 1.2, ey], OUT, 1.5);
  else if (r.eye === 'happy') { ctx.beginPath(); ctx.arc(ex, ey + er * 0.5, er * 1.1, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.stroke(); }
  else if (r.eye === 'dizzy') { line(ctx, [ex - er, ey - er, ex + er, ey + er], OUT, 1.5); line(ctx, [ex + er, ey - er, ex - er, ey + er], OUT, 1.5); }
  else {
    if (r.eye === 'angry') { ell(ctx, ex, ey, er * 1.5, er * 1.5); ctx.fillStyle = '#fff'; ctx.fill(); }
    if (b.eyeC) { dot(ctx, ex, ey, er * 1.35, b.eyeC); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(ex, ey, er * 1.35, 0, 7); ctx.stroke(); dot(ctx, ex + er * 0.15, ey, er * 0.6, '#241512'); dot(ctx, ex + er * 0.5, ey - er * 0.5, er * 0.3, '#fff'); }
    else { dot(ctx, ex, ey, er, '#241512'); dot(ctx, ex + er * 0.35, ey - er * 0.35, er * 0.35, '#fff'); }
    if (r.eye === 'angry') line(ctx, [ex - er * 2, ey - er * 2.3, ex + er * 1.8, ey - er * 0.9], OUT, 2);
  }
  if (b.mark === 'yorkie') {
    // top-knot and bow
    smooth(ctx, [-H * 0.3, -H * 0.8, -H * 0.15, -H * 1.6, H * 0.15, -H * 1.7, H * 0.35, -H * 1.45, H * 0.3, -H * 0.8]); fs(ctx, '#e2a862', 2);
  }
  ear(ctx, b, r, true);
  if (b.mark === 'yorkie') {
    ell(ctx, -H * 0.38, -H * 1.02, H * 0.4, H * 0.27, -0.5); fs(ctx, '#e8463f', 1.8);
    ell(ctx, H * 0.42, -H * 1.02, H * 0.4, H * 0.27, 0.5); fs(ctx, '#e8463f', 1.8);
    ell(ctx, 0.02 * H, -H * 1.0, H * 0.18, H * 0.18); fs(ctx, '#b82f2c', 1.4);
  }
  if (b.mark === 'patches') {
    // little barrel
    rr(ctx, H * 0.05, H * 0.8, H * 0.6, H * 0.45, 2.5); fs(ctx, '#9a5a2c', 1.8);
    line(ctx, [H * 0.2, H * 0.8, H * 0.2, H * 1.25], '#f4c551', 1.5); line(ctx, [H * 0.5, H * 0.8, H * 0.5, H * 1.25], '#f4c551', 1.5);
  }
  if (carrying) {
    ctx.save();
    ctx.translate(sx + b.snout * 0.9, sy + b.snoutH * 0.9);
    const s = Math.max(0.45, Math.min(0.8, H / 16));
    ctx.scale(s, s);
    ctx.translate(4, 10);
    drawClothing(ctx, carrying, 0.5 + Math.sin(r.headDy + r.tail * 3) * 0.2);
    ctx.restore();
  }
  ctx.restore();
}

function body(ctx: Ctx, b: Breed, r: Rig, carrying: DogPose['carrying']) {
  const cy = -b.leg - b.h / 2;
  const rx = (b.len / 2) * r.stretch, ry = (b.h / 2) / Math.sqrt(r.stretch);
  const hipR = -rx * 0.62, hipF = rx * 0.6, hipY = cy + ry * 0.35;
  tail(ctx, b, r, -rx * 0.92, cy - ry * 0.35);
  legDraw(ctx, b, hipR + 2.5, hipY, r.legs[0], true, false);
  legDraw(ctx, b, hipF + 2.5, hipY, r.legs[2], true, true);
  if (r.away) head(ctx, b, r, carrying);
  // neck
  const hx = b.len / 2 + b.head * 0.32 + r.headDx, hy = -b.leg - b.h * 0.78 - b.head * 0.38 + r.headDy;
  if (!r.away) limb(ctx, rx * 0.55, cy - ry * 0.25, hx - b.head * 0.25, hy + b.head * 0.2, b.head * 1.25, b.mark === 'patches' ? '#f7eddc' : b.headC === b.body ? b.body : b.mark === 'yorkie' ? b.headC : b.body);
  ell(ctx, 0, cy, rx, ry); fs(ctx, b.body);
  // markings clipped to the body
  ctx.save();
  ell(ctx, 0, cy, rx - 1.2, ry - 1.2); ctx.clip();
  if (b.mark === 'urajiro' || b.mark === 'chest' || b.mark === 'bulldog' || b.mark === 'spectacles') {
    ell(ctx, rx * 0.25, cy + ry * 1.0, rx * 1.0, ry * 0.7); ctx.fillStyle = b.under; ctx.fill();
    ell(ctx, rx * 0.95, cy + ry * 0.1, rx * 0.4, ry * 0.9); ctx.fill();
  }
  if (b.mark === 'bulldog') { ell(ctx, -rx * 0.35, cy - ry * 0.5, rx * 0.5, ry * 0.7); ctx.fillStyle = '#b9773f'; ctx.fill(); }
  if (b.mark === 'tricolor') {
    ell(ctx, rx * 0.95, cy + ry * 0.35, rx * 0.36, ry * 0.95); ctx.fillStyle = '#fbf3e4'; ctx.fill();
  }
  if (b.mark === 'patches') {
    ell(ctx, -rx * 0.3, cy - ry * 0.7, rx * 0.62, ry * 0.9); ctx.fillStyle = '#a9582c'; ctx.fill();
    ell(ctx, rx * 0.55, cy - ry * 0.9, rx * 0.26, ry * 0.5); ctx.fill();
  }
  if (b.mark === 'ridge') { ctx.fillStyle = '#6a4226'; ctx.fillRect(-rx * 0.6, cy - ry, rx * 1.3, ry * 0.36); ell(ctx, 0, cy + ry, rx, ry * 0.5); ctx.fillStyle = b.under; ctx.fill(); }
  if (b.mark === 'yorkie') { ell(ctx, rx * 0.9, cy + ry * 0.3, rx * 0.45, ry); ctx.fillStyle = b.under; ctx.fill(); }
  if (b.mark === 'none') { ell(ctx, 0, cy + ry * 1.1, rx, ry * 0.55); ctx.fillStyle = b.under; ctx.fill(); }
  // soft shade under the belly
  ctx.globalAlpha *= 0.16;
  ell(ctx, -rx * 0.1, cy + ry * 1.05, rx * 1.1, ry * 0.5); ctx.fillStyle = '#2a1612'; ctx.fill();
  ctx.restore();
  // highlight
  line(ctx, [-rx * 0.35, cy - ry * 0.62, rx * 0.2, cy - ry * 0.7], light(b.body, 0.3), 1.8);
  // fluff ruff on the chest
  if (b.fluff > 0.4 && b.mark !== 'yorkie') {
    const c = b.mark === 'tricolor' ? '#fbf3e4' : b.mark === 'urajiro' || b.mark === 'chest' ? b.under : b.mark === 'spectacles' ? '#c79a62' : b.body;
    smooth(ctx, [rx * 0.55, cy - ry * 0.5, rx * 1.05, cy - ry * 0.1, rx * 0.92, cy + ry * 0.5, rx * 1.02, cy + ry * 0.75, rx * 0.7, cy + ry * 1.05, rx * 0.45, cy + ry * 0.6]);
    fs(ctx, c, 2);
  }
  legDraw(ctx, b, hipR, hipY, r.legs[1], false, false);
  legDraw(ctx, b, hipF, hipY, r.legs[3], false, true);
  if (b.mark === 'yorkie') {
    // long silky coat hanging almost to the floor
    const s = r.skirtSway;
    const bot = -1.2;
    smooth(ctx, [-rx * 0.95, cy - ry * 0.5, 0, cy - ry * 1.02, rx * 0.8, cy - ry * 0.4, rx * 0.72 + s, bot - 1, rx * 0.35 + s, bot - 3, rx * 0.05 + s, bot, -rx * 0.35 + s, bot - 3, -rx * 0.7 + s, bot, -rx * 1.02 + s, bot - 3]);
    fs(ctx, b.body, 2.4);
    line(ctx, [-rx * 0.45, cy - ry * 0.2, -rx * 0.5 + s, bot - 4], '#52627a', 1.3);
    line(ctx, [0, cy - ry * 0.3, s, bot - 4], '#52627a', 1.3);
    line(ctx, [rx * 0.4, cy - ry * 0.1, rx * 0.42 + s, bot - 5], '#8496ad', 1.3);
    // tan chest
    smooth(ctx, [rx * 0.5, cy - ry * 0.6, rx * 1.05, cy - ry * 0.1, rx * 0.95 + s * 0.5, bot - 2, rx * 0.6 + s * 0.5, bot - 1]); fs(ctx, b.under, 2);
  }
  if (!r.away) head(ctx, b, r, carrying);
}

function sleeping(ctx: Ctx, b: Breed, t: number) {
  const br = 1 + Math.sin(t * 1.8) * 0.045;
  const rx = b.len * 0.52, ry = b.h * 0.58 * br;
  const cy = -ry * 0.95;
  // tail wrapped in front
  if (b.tail !== 'stub') limb(ctx, -rx * 0.8, cy + ry * 0.4, rx * 0.2, -2.5, Math.max(3, b.h * 0.24), b.body, b.h * 0.3);
  ell(ctx, 0, cy, rx, ry); fs(ctx, b.body);
  ctx.save();
  ell(ctx, 0, cy, rx - 1.2, ry - 1.2); ctx.clip();
  if (b.mark === 'patches') { ell(ctx, -rx * 0.2, cy - ry * 0.6, rx * 0.7, ry * 0.8); ctx.fillStyle = '#a9582c'; ctx.fill(); }
  if (b.mark === 'bulldog') { ell(ctx, -rx * 0.4, cy - ry * 0.4, rx * 0.45, ry * 0.6); ctx.fillStyle = '#b9773f'; ctx.fill(); }
  if (b.mark === 'urajiro' || b.mark === 'chest') { ell(ctx, rx * 0.3, cy + ry, rx * 0.9, ry * 0.5); ctx.fillStyle = b.under; ctx.fill(); }
  if (b.mark === 'ridge') { ctx.fillStyle = '#6a4226'; ctx.fillRect(-rx * 0.6, cy - ry, rx * 1.2, ry * 0.3); }
  ctx.restore();
  line(ctx, [-rx * 0.4, cy - ry * 0.6, rx * 0.1, cy - ry * 0.68], light(b.body, 0.3), 1.8);
  // paws tucked
  ell(ctx, rx * 0.15, -2, b.legW * 0.9, b.legW * 0.5); fs(ctx, b.mark === 'tricolor' || b.mark === 'urajiro' ? '#fbf3e4' : b.legC, 2);
  // head resting on the floor
  const r: Rig = { legs: [0, 0, 0, 0], headDx: 0, headDy: 0, headRot: 0.18, mouth: 0, tail: 0, eye: 'shut', earBack: 0.3, stretch: 1, bodyRot: 0, tongue: false, teeth: false, away: false, skirtSway: 0 };
  ctx.save();
  const hx = b.len / 2 + b.head * 0.32, hy = -b.leg - b.h * 0.78 - b.head * 0.38;
  ctx.translate(rx * 0.55 - hx, -b.head * 0.82 - hy + Math.sin(t * 1.8) * 0.4);
  head(ctx, b, r, undefined);
  ctx.restore();
}

function bubble(ctx: Ctx, kind: NonNullable<DogPose['bubble']>, y: number, t: number) {
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (kind === 'sleep') {
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.45 + i / 3) % 1;
      ctx.globalAlpha = Math.sin(k * Math.PI);
      ctx.font = `bold ${9 + k * 9}px "Trebuchet MS", "Arial Rounded MT Bold", sans-serif`;
      ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.fillStyle = '#eaf3ff';
      const x = 8 + k * 14 + Math.sin(k * 6 + i) * 3, yy = y + 6 - k * 26;
      ctx.strokeText('z', x, yy); ctx.fillText('z', x, yy);
    }
  } else {
    const pop = Math.min(1, t * 9);
    const s = 0.6 + 0.4 * pop + Math.sin(t * 12) * 0.03;
    ctx.translate(0, y - 8); ctx.scale(s, s);
    smooth(ctx, [-11, -12, 11, -12, 13, 0, 11, 10, 3, 11, 0, 17, -3, 11, -11, 10, -13, 0]);
    fs(ctx, '#fffdf4', 2.4);
    ctx.font = 'bold 20px "Trebuchet MS", "Arial Rounded MT Bold", sans-serif';
    ctx.fillStyle = kind === 'alert' ? '#e0332c' : '#3f6fd0';
    ctx.fillText(kind === 'alert' ? '!' : '?', 0, 0);
  }
  ctx.restore();
}

/** The dog rig with a custom look (husky, puppy). `p.breed` is ignored. */
export function drawDogAs(ctx: Ctx, b: Breed, p: DogPose): void {
  OVR = b;
  try { drawDog(ctx, p); } finally { OVR = null; }
}
export function drawDog(ctx: Ctx, p: DogPose): void {
  const b = OVR ?? BREEDS[p.breed];
  const t = p.animT;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  if (p.anim === 'sleep') {
    ctx.save();
    ctx.translate(0, -p.z);
    ctx.scale(p.facing, 1);
    sleeping(ctx, b, t);
    ctx.restore();
    if (p.bubble) bubble(ctx, p.bubble, -b.h * 1.2 - b.head - p.z, t);
    ctx.restore();
    return;
  }

  const r: Rig = {
    legs: [0, 0, 0, 0], headDx: 0, headDy: 0, headRot: 0, mouth: 0, tail: 0, eye: t % 2.7 < 0.1 ? 'shut' : 'open',
    earBack: 0, stretch: 1, bodyRot: 0, tongue: false, teeth: false, away: p.away, skirtSway: 0,
  };
  let bob = 0, ox = 0;
  const small = b.len < 26;
  const barkFx: number[] = [];

  switch (p.anim) {
    case 'idle':
      bob = Math.sin(t * 2.6) * 0.5; r.tail = Math.sin(t * 7) * 0.22; r.headRot = Math.sin(t * 1.3) * 0.06;
      r.mouth = t % 5 > 3.4 ? 0.35 : 0; r.tongue = r.mouth > 0;
      break;
    case 'walk': {
      const ph = t * (small ? 15 : 9.5);
      const a = 0.42;
      r.legs = [Math.sin(ph) * a, -Math.sin(ph) * a, -Math.sin(ph) * a, Math.sin(ph) * a];
      bob = -Math.abs(Math.sin(ph)) * 1.1; r.tail = Math.sin(ph * 0.8) * 0.3; r.headDy = Math.sin(ph * 2) * 0.5;
      r.skirtSway = Math.sin(ph) * 1.2;
      break;
    }
    case 'run': {
      const ph = t * (small ? 26 : 15);
      const s = Math.sin(ph), a = 0.95;
      r.legs = [-s * a - 0.15, -s * a * 0.9 + 0.1, s * a + 0.1, s * a * 0.9 + 0.25];
      r.stretch = 1 + s * 0.07;
      bob = -Math.abs(Math.cos(ph)) * (small ? 2.2 : 3.6); r.bodyRot = Math.cos(ph) * 0.07;
      r.earBack = 0.8; r.tail = -0.25 + Math.sin(ph) * 0.2; r.headDy = -1 + Math.cos(ph) * 0.8; r.headDx = 1.5;
      r.mouth = 0.4; r.tongue = true; r.eye = 'angry'; r.skirtSway = -2.5 + s * 1.5;
      break;
    }
    case 'bark': {
      const k = (t * (small ? 5.5 : 3.6)) % 1;
      const hit = k < 0.3 ? Math.sin((k / 0.3) * Math.PI) : 0;
      r.mouth = 0.25 + hit * 0.95; r.headRot = -0.22 - hit * 0.3; r.headDx = hit * 2.5; r.headDy = -hit * 2;
      bob = -hit * (small ? 4 : 2.5); ox = hit * 2; r.eye = 'angry'; r.teeth = hit > 0.2; r.tail = 0.3;
      r.legs = [-0.2, -0.15, 0.25 + hit * 0.15, 0.3 + hit * 0.15];
      if (hit > 0.05) barkFx.push(hit);
      break;
    }
    case 'lunge': {
      const k = Math.min(1, t * 5);
      r.legs = [-1.0 * k, -0.85 * k, 1.1 * k, 1.25 * k];
      r.stretch = 1 + 0.16 * k; r.bodyRot = -0.16 * k; r.mouth = 1; r.teeth = true; r.eye = 'angry';
      r.earBack = 1; r.headDx = 3 * k; r.headRot = -0.1; r.tail = -0.5; r.skirtSway = -3;
      break;
    }
    case 'tug': {
      const s = Math.sin(t * 22);
      r.bodyRot = 0.2; ox = -2 + s * 1.6; r.legs = [0.5, 0.4, 0.75, 0.85];
      r.headRot = -0.3 + s * 0.16; r.headDy = 3; r.headDx = 1; r.eye = 'angry'; r.earBack = 0.7; r.tail = 0.5 + s * 0.3; r.mouth = 0.25;
      break;
    }
    case 'eat': {
      const s = Math.sin(t * 13);
      r.headRot = 0.75; r.headDy = b.h * 0.5 + b.leg * 0.45 + s * 1.2; r.headDx = -b.head * 0.1;
      r.mouth = 0.3 + s * 0.25; r.tail = Math.sin(t * 16) * 0.5; r.eye = 'happy'; r.legs = [0, 0, 0.25, 0.3]; r.bodyRot = 0.1;
      break;
    }
    case 'tumble':
      r.legs = [-0.9 + Math.sin(t * 20) * 0.3, 0.6, -0.5, 1.0 + Math.cos(t * 20) * 0.3]; r.eye = 'dizzy'; r.mouth = 0.5; r.tongue = true; r.earBack = -0.4;
      break;
    case 'latched': {
      r.eye = 'angry'; r.mouth = 0.18; r.earBack = 0.6; r.teeth = false;
      const s = Math.sin(t * 9);
      r.legs = [0.3 + s * 0.5, 0.1 - s * 0.5, 0.2 - s * 0.4, 0.5 + s * 0.4];
      r.tail = s * 0.4;
      break;
    }
  }

  if (b.friendly) { if (r.eye === 'angry') r.eye = 'happy'; r.teeth = false; }

  if (p.anim === 'latched') {
    const spot = LATCH[p.latchSpot ?? 'coat'];
    const side = (spot.x >= 0 ? 1 : -1) * p.facing; // which screen side of Santa the dog hangs on
    const big = b.len > 46;
    const low = spot.y > -12;
    const hang = low ? 0.05 : big ? 0.42 : spot.y < -60 ? 1.25 : 1.0;
    const swing = Math.sin(t * 6.5) * (low ? 0.06 : big ? 0.08 : 0.3);
    const [mx, my] = mouthTip(b, r);
    ctx.translate(spot.x * p.facing, spot.y - p.z);
    ctx.scale(-side, 1);
    ctx.rotate(-hang + swing);
    // counter-rotate the legs so they dangle
    r.legs = r.legs.map((a) => a + hang * 0.75) as Rig['legs'];
    r.away = false;
    ctx.translate(-mx, -my);
    body(ctx, b, r, undefined);
    // tooth-grip lines
    ctx.translate(mx, my);
    line(ctx, [2, -5, 5, -8], '#fff8d8', 1.6); line(ctx, [4, 0, 8, 0], '#fff8d8', 1.6); line(ctx, [2, 5, 5, 8], '#fff8d8', 1.6);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(0, -p.z);
  ctx.scale(p.facing, 1);
  if (p.anim === 'tumble') {
    const cy = -b.leg - b.h / 2;
    ctx.translate(0, cy); ctx.rotate(-t * 11); ctx.translate(0, -cy);
  } else {
    ctx.translate(ox, bob);
    if (r.bodyRot) { ctx.translate(0, -b.leg); ctx.rotate(r.bodyRot); ctx.translate(0, b.leg); }
  }
  body(ctx, b, r, p.carrying);
  if (barkFx.length && !p.away) {
    const [mx, my] = mouthTip(b, r);
    const h = barkFx[0];
    for (let i = -1; i <= 1; i++) {
      const a = i * 0.45 - 0.2;
      line(ctx, [mx + Math.cos(a) * (5 + h * 3), my + Math.sin(a) * (5 + h * 3), mx + Math.cos(a) * (10 + h * 7), my + Math.sin(a) * (10 + h * 7)], '#fff3c4', 2.2);
    }
  }
  if (p.anim === 'tumble') {
    ctx.restore();
    ctx.save();
    ctx.translate(0, -p.z - dogHeight(p.breed) * 0.8);
    for (let i = 0; i < 3; i++) {
      const a = t * 7 + (i * TAU) / 3;
      const x = Math.cos(a) * b.len * 0.45, y = Math.sin(a) * 3;
      ctx.beginPath();
      for (let k = 0; k < 10; k++) { const aa = (k * Math.PI) / 5, rr2 = k % 2 ? 1.6 : 3.6; if (k) ctx.lineTo(x + Math.cos(aa) * rr2, y + Math.sin(aa) * rr2); else ctx.moveTo(x + rr2, y); }
      ctx.closePath(); ctx.fillStyle = '#ffd94d'; ctx.fill();
    }
  }
  ctx.restore();
  if (p.bubble) bubble(ctx, p.bubble, -dogHeight(p.breed) - 8 - p.z, t);
  ctx.restore();
}
