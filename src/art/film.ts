// Bonus houses: traps and fixtures, the pet and what it turns into, and the
// three Lapland herders. All our own designs.
import type { CritterPose, HerderPose, TrapKind } from '../types';
import { OUT } from './palette';
import { type Ctx, clamp, dark, dot, ell, fs, glow, hash, heart, light, limb, line, rr, smooth, star } from './helpers';
import { LATCH } from './santa';

// ---------------------------------------------------------------- traps ----
const CAR_COLS = ['#e0392f', '#3f8fe0', '#f4c551', '#3fa85a', '#c050c8'];
function toyCar(ctx: Ctx, x: number, y: number, rot: number, col: string) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.globalAlpha = 0.25; ell(ctx, 0, 3, 8.5, 3); ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.globalAlpha = 1;
  rr(ctx, -7.5, -3.6, 15, 6.4, 2.4); fs(ctx, col, 1.8);
  rr(ctx, -3.6, -6.6, 7.6, 4.4, 1.8); fs(ctx, light(col, 0.45), 1.5);
  for (const wx of [-4.4, 4.4]) { dot(ctx, wx, 2.9, 2.1, OUT); dot(ctx, wx, 2.9, 0.8, '#d8d8de'); }
  ctx.restore();
}

/** Anchor: tile centre. See ArtApi.drawTrap for `state` per kind. */
export function drawTrap(ctx: Ctx, kind: TrapKind, state: number, t: number): void {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  switch (kind) {
    case 'toycars': {
      const sc = clamp(state);
      const P: Array<[number, number, number]> = [[-15, -8, 0.3], [9, -12, -0.5], [-4, 5, 2.8], [17, 6, 0.9], [-19, 13, -0.2]];
      P.forEach(([x, y, r], i) => {
        const a = hash(i, 5) * 6.283, d = sc * (16 + hash(i, 9) * 14);
        toyCar(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, r + sc * (hash(i, 3) * 4 - 2), CAR_COLS[i]);
      });
      const mx = 4 + sc * 22, my = 16 - sc * 4;
      dot(ctx, mx, my, 3, '#7fd0e6'); ctx.strokeStyle = OUT; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(mx, my, 3, 0, 7); ctx.stroke(); dot(ctx, mx - 1, my - 1, 1, '#fff');
      break;
    }
    case 'paintcan': {
      // a pendulum hung above the tile: pivot high up, the can sweeps across at chest height
      const a = clamp(state, -1, 1) * 0.62, Lr = 78, px = 0, py = -124;
      const cx = px + Math.sin(a) * Lr, cy = py + Math.cos(a) * Lr;
      ctx.globalAlpha = 0.22; ell(ctx, cx * 0.9, 6, 12 - Math.abs(a) * 4, 4); ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.globalAlpha = 1;
      line(ctx, [px, py, cx, cy - 12], '#c9b48a', 2.2);
      dot(ctx, px, py, 2.6, OUT);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-a);
      ctx.beginPath(); ctx.arc(0, -8, 9, Math.PI, 0); ctx.strokeStyle = OUT; ctx.lineWidth = 3.4; ctx.stroke(); ctx.strokeStyle = '#b8bcc6'; ctx.lineWidth = 1.6; ctx.stroke();
      rr(ctx, -10, -9, 20, 20, 2.5); fs(ctx, '#c9ced8', 2.4);
      ctx.fillStyle = '#e0392f'; ctx.fillRect(-8.8, -3, 17.6, 8); ctx.fillStyle = '#fff8ea'; ctx.fillRect(-4, -1.4, 8, 4.6);
      ell(ctx, 0, -9, 10, 3); fs(ctx, '#3f8fe0', 2);
      smooth(ctx, [5, -8, 9.5, -8, 9.8, 0, 7.5, 3.5, 5.6, 0]); fs(ctx, '#3f8fe0', 1.5); // paint running down the side
      ctx.restore();
      const k = (t * 0.9) % 1; ctx.globalAlpha = 1 - k; smooth(ctx, [cx + 7, cy + 4 + k * 26, cx + 9, cy + 8 + k * 26, cx + 7, cy + 10.5 + k * 26, cx + 5, cy + 8 + k * 26]); fs(ctx, '#3f8fe0', 1.2); ctx.globalAlpha = 1;
      break;
    }
    case 'hotknob': {
      // overlay on a door: the knob sits right of the tile centre at hand height
      const s = clamp(state), x = 20, y = 8, pu = 0.85 + 0.15 * Math.sin(t * 7);
      glow(ctx, x, y, 22 * pu, '#ff4a1c', 0.25 + 0.6 * s);
      glow(ctx, x, y, 9, '#ffd24d', 0.3 + 0.6 * s);
      dot(ctx, x, y, 3.4, s > 0.5 ? '#ff7a3c' : '#c8683a'); ctx.strokeStyle = OUT; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.stroke();
      for (let i = 0; i < 3; i++) { const k = (t * 0.8 + i / 3) % 1; ctx.globalAlpha = (1 - k) * (0.3 + 0.6 * s); line(ctx, [x - 6 + i * 6, y - 8 - k * 14, x - 8 + i * 6, y - 12 - k * 14, x - 5 + i * 6, y - 16 - k * 14], '#ffb07a', 1.6); }
      ctx.globalAlpha = 1;
      break;
    }
    case 'tarantula': {
      const ph = state * 6.283;
      ctx.globalAlpha = 0.25; ell(ctx, 0, 5, 17, 5); ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.globalAlpha = 1;
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
        const w = Math.sin(ph + i * 1.6 + (s > 0 ? 0 : Math.PI)) * 3, bx = s * 6, by = -5 + i * 1.5;
        const kx = s * (13 + i * 1.5), ky = -13 + i * 3 + w * 0.4, fx = s * (18 + (i - 1.5) * 2.5) + w * s, fy = 3 + (i - 1.5) * 1.6;
        limb(ctx, bx, by, kx, ky, 3, '#6a4630', 0, OUT, 1.6); limb(ctx, kx, ky, fx, fy, 2.6, '#8a5c3c', 0, OUT, 1.6);
        dot(ctx, kx, ky, 1.5, '#e8a04a');
      }
      ell(ctx, -5, -6, 9.5, 8); fs(ctx, '#5a3a28', 2.2);
      for (let i = 0; i < 7; i++) line(ctx, [-11 + i * 2.2, -12 - (i % 2) * 1.5, -11.6 + i * 2.2, -15 - (i % 2) * 1.5], '#8a5c3c', 1.3);
      ell(ctx, 6, -7, 7, 6.4); fs(ctx, '#7a4e34', 2.2);
      for (const [x, y, r] of [[5, -9, 2.4], [10, -8.6, 2.2], [3, -5, 1.1], [11.6, -4.6, 1.1]]) { dot(ctx, x, y, r, '#fff'); dot(ctx, x + 0.5, y + 0.3, r * 0.55, OUT); }
      line(ctx, [5.5, -3.4, 7.5, -2.2, 9.6, -3.4], OUT, 1.2);
      break;
    }
    case 'puddle': {
      smooth(ctx, [-22, 0, -14, -9, 0, -7, 10, -11, 22, -3, 18, 8, 4, 11, -10, 8]); ctx.fillStyle = 'rgba(110,180,230,0.6)'; ctx.fill(); ctx.strokeStyle = 'rgba(40,90,150,0.6)'; ctx.lineWidth = 1.8; ctx.stroke();
      ell(ctx, 13, 12, 4.5, 2.6); ctx.fillStyle = 'rgba(110,180,230,0.6)'; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, -3); ctx.quadraticCurveTo(-8, -7, -1, -4.6); ctx.stroke();
      const k = (t * 0.5) % 1; ctx.globalAlpha = (1 - k) * 0.6; ell(ctx, 3, 2, 4 + k * 9, 2 + k * 4); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.globalAlpha = 1;
      break;
    }
    case 'lightswitch': {
      // a wall plate at hand height above the tile
      const on = state > 0.5, y = -46;
      if (on) glow(ctx, 0, y, 18, '#ffe9a0', 0.55);
      rr(ctx, -7, y - 10, 14, 20, 2.5); fs(ctx, '#f4efe4', 2.2);
      rr(ctx, -3, y - 6, 6, 12, 1.5); fs(ctx, '#cfc8ba', 1.4);
      rr(ctx, -2.4, on ? y - 5.4 : y + 0.2, 4.8, 5.2, 1.2); fs(ctx, on ? '#ffd24d' : '#8e8a84', 1.2);
      dot(ctx, 0, y + 8, 0.9, OUT); dot(ctx, 0, y - 8, 0.9, OUT);
      break;
    }
  }
  ctx.restore();
}

// -------------------------------------------------------------- critter ----
function petBody(ctx: Ctx, t: number, o: { look: number; ears: number; eyes: 'open' | 'shut' | 'happy' | 'scared'; mouth: 'smile' | 'open' | 'chew'; step: number; green: number }) {
  const g = o.green, mixc = (a: string, b: string) => (g <= 0 ? a : g >= 1 ? b : a); // the turn cross-fades two full drawings instead
  const cream = mixc('#f6e6c8', '#7fb04a'), brown = mixc('#8a5a34', '#4f7a2e');
  ctx.globalAlpha *= 1;
  ell(ctx, 0, 1, 12, 3.6); ctx.save(); ctx.globalAlpha *= 0.25; ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.restore();
  // feet
  for (const [x, ph] of [[-6, 0], [5, Math.PI]] as Array<[number, number]>) { ell(ctx, x + Math.sin(o.step + ph) * 2.5, -1.6 - Math.max(0, Math.cos(o.step + ph)) * 2, 4.2, 2.6); fs(ctx, brown, 1.8); }
  // tail tuft
  smooth(ctx, [-9, -9, -15, -13 + Math.sin(t * 6) * 1.5, -13, -5]); fs(ctx, brown, 1.8);
  // round body
  ell(ctx, -1, -9.5, 10, 8.6); fs(ctx, cream, 2.2);
  smooth(ctx, [-10, -11, -6, -17, 0, -17.5, -2, -10, -8, -5]); ctx.fillStyle = brown; ctx.fill();
  // little arms
  limb(ctx, 4, -9, 8.5, -6 - (o.mouth === 'chew' ? 4 : 0), 3, cream, 1, OUT, 1.6);
  // huge ears
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(3 + s * 7, -22 + o.look * 2); ctx.rotate(s * (0.95 + o.ears) + Math.sin(t * 3 + s) * 0.04);
    smooth(ctx, [0, 2, -5, -6, -2, -19, 5, -14, 5, -3]); fs(ctx, brown, 2);
    smooth(ctx, [0.6, -1, -2.4, -7, -0.6, -14, 3, -10.5, 3, -3.4]); ctx.fillStyle = '#f2b6a8'; ctx.fill();
    ctx.restore();
  }
  // head
  const hy = -22 + o.look * 2.2;
  ell(ctx, 3.5, hy, 10.5, 9.2); fs(ctx, cream, 2.2);
  smooth(ctx, [-5.5, hy - 4, -2, hy - 9, 4, hy - 9.4, 2, hy - 4.5, -4, hy + 1]); ctx.fillStyle = brown; ctx.fill();
  for (const x of [0.5, 8.5]) {
    const y = hy - 0.5 + o.look * 0.8;
    if (o.eyes === 'shut') line(ctx, [x - 2.4, y, x, y + 1.4, x + 2.4, y], OUT, 1.5);
    else if (o.eyes === 'happy') line(ctx, [x - 2.4, y + 1, x, y - 1.2, x + 2.4, y + 1], OUT, 1.6);
    else { ell(ctx, x, y, 3.1, 3.5); fs(ctx, '#2a1a16', 1.2); dot(ctx, x + 1, y - 1.3, 1.25, '#fff'); dot(ctx, x - 1, y + 1.2, 0.6, '#fff'); if (o.eyes === 'scared') { line(ctx, [x - 3, y - 5, x + 2, y - 4.2], OUT, 1.1); } }
  }
  dot(ctx, 5.6, hy + 3.4, 1.2, '#c86a5a');
  if (o.mouth === 'smile') line(ctx, [3.4, hy + 5, 5.6, hy + 6.2, 7.8, hy + 5], OUT, 1.2);
  else if (o.mouth === 'open') { ell(ctx, 5.6, hy + 6, 2, 1.8); fs(ctx, '#8a2a2a', 1.1); }
  else { ell(ctx, 5.6, hy + 5.8, 2.4, 1.4 + Math.abs(Math.sin(t * 12)) * 1.2); fs(ctx, '#8a2a2a', 1.1); }
}

function biterBody(ctx: Ctx, t: number, o: { step: number; eyes: 'open' | 'scared' | 'sly'; mouth: number; hang?: boolean }) {
  const gr = '#6aa23c', grD = '#3f6e26', grL = '#9cc85a';
  if (!o.hang) { ctx.save(); ctx.globalAlpha *= 0.25; ell(ctx, 0, 1, 12, 3.6); ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.restore(); }
  // wiry legs with clawed feet
  for (const [x, ph] of [[-5, 0], [4, Math.PI]] as Array<[number, number]>) {
    const fx = x + Math.sin(o.step + ph) * 5, fy = -Math.max(0, Math.cos(o.step + ph)) * 3;
    limb(ctx, x, -9, fx, fy - 2, 2.8, gr, 2, OUT, 1.6);
    smooth(ctx, [fx - 2, fy - 3, fx + 6, fy - 2.4, fx + 7, fy, fx - 2, fy]); fs(ctx, grD, 1.5);
  }
  smooth(ctx, [-8, -10, -15, -6, -17, -9 + Math.sin(t * 9) * 2, -9, -14]); fs(ctx, grD, 1.6); // thin tail
  ell(ctx, -1, -13, 7.5, 7.5); fs(ctx, gr, 2.2);
  for (const [x, y] of [[-5, -16], [-1, -18], [-6, -11]]) { ctx.beginPath(); ctx.arc(x, y, 1.8, Math.PI, 0); ctx.strokeStyle = grD; ctx.lineWidth = 1.2; ctx.stroke(); } // scales
  ell(ctx, 0.5, -10.5, 4, 3.6); ctx.fillStyle = grL; ctx.fill();
  // long arms with claws
  const ay = o.hang ? -24 : -9 + Math.sin(o.step) * 2;
  limb(ctx, 4, -15, 12, ay, 2.6, gr, o.hang ? -2 : 3, OUT, 1.6);
  for (const d of [-2, 0, 2]) line(ctx, [12, ay, 14.5, ay + d], OUT, 1.1);
  // bat ears
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(3.5 + s * 7, -25); ctx.rotate(s * 1.0 + Math.sin(t * 7 + s) * 0.06);
    smooth(ctx, [0, 2, -4, -4, -3, -17, 1, -11, 4.5, -13, 4, -3]); fs(ctx, gr, 1.9);
    smooth(ctx, [0.5, -1, -1.6, -5, -1.2, -11, 1.4, -8, 2.6, -4]); ctx.fillStyle = '#b86a7a'; ctx.fill();
    ctx.restore();
  }
  // head
  ell(ctx, 3.5, -24, 9.6, 8.4); fs(ctx, gr, 2.2);
  line(ctx, [-2, -30, 3, -32.4, 8, -30.6], grD, 1.3);
  for (const x of [0.6, 8.2]) {
    const y = -25.4;
    ell(ctx, x, y, 2.9, 2.6); fs(ctx, '#ffe24a', 1.2);
    if (o.eyes === 'scared') dot(ctx, x, y, 0.9, OUT); else { ctx.fillStyle = OUT; ctx.fillRect(x - 0.6, y - 2, 1.2, 4); }
    if (o.eyes !== 'scared') line(ctx, [x - 3.4 * (x < 4 ? 1 : -1), y - 4.6, x + 2.6 * (x < 4 ? 1 : -1), y - 2.6], OUT, 1.5);
  }
  // wide toothy grin
  const m = o.mouth;
  ctx.beginPath(); ctx.moveTo(-2.6, -20.6); ctx.quadraticCurveTo(4.4, -18 + m * 5, 11.4, -21.4); ctx.quadraticCurveTo(4.4, -20 - m * 0.5, -2.6, -20.6); ctx.closePath(); fs(ctx, '#5a1a2a', 1.4);
  ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const x = -0.6 + i * 2.5; ctx.beginPath(); ctx.moveTo(x, -20.5); ctx.lineTo(x + 1.1, -18.6); ctx.lineTo(x + 2.2, -20.7); ctx.fill(); }
}

function puff(ctx: Ctx, x: number, y: number, k: number, col = '#fff8ea') {
  ctx.save(); ctx.globalAlpha *= 1 - k;
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; dot(ctx, x + Math.cos(a) * (6 + k * 18), y + Math.sin(a) * (4 + k * 12), 6 * (1 - k * 0.5), col); }
  ctx.restore();
}

/**
 * Anchor: under the body on the floor, about yorkie size. `latched` (biter) is
 * drawn at SANTA's anchor with Santa's facing, like a latched dog, on his coat.
 */
export function drawCritter(ctx: Ctx, p: CritterPose): void {
  const t = p.animT;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (p.form === 'biter') {
    if (p.anim === 'latched') {
      const spot = LATCH.coat, sw = Math.sin(t * 7) * 0.3;
      ctx.translate(spot.x * p.facing, spot.y); ctx.scale(p.facing, 1); ctx.rotate(-0.5 + sw);
      ctx.translate(-12, 24); // its claws (12,-24) hold the bite point
      biterBody(ctx, t, { step: t * 10, eyes: 'sly', mouth: 1, hang: true });
      ctx.restore(); return;
    }
    ctx.scale(p.facing, 1);
    if (p.anim === 'cower') { ctx.translate(Math.sin(t * 40) * 0.8, 0); ctx.scale(1.08, 0.8); biterBody(ctx, t, { step: 0, eyes: 'scared', mouth: 0 }); limb(ctx, 4, -12, 6, -24, 2.6, '#6aa23c', -4, OUT, 1.6); }
    else {
      const run = p.anim === 'run', mv = run || p.anim === 'walk';
      const ph = mv ? t * (run ? 16 : 9) * (0.5 + 0.5 * p.speed) : 0;
      ctx.translate(0, mv ? -Math.abs(Math.sin(ph)) * (run ? 4 : 1.5) : Math.sin(t * 3) * 0.5); ctx.rotate(run ? 0.16 : 0);
      biterBody(ctx, t, { step: ph, eyes: 'sly', mouth: run ? 1 : 0.5 + Math.sin(t * 5) * 0.3 });
    }
    ctx.restore(); return;
  }
  ctx.scale(p.facing, 1);
  switch (p.anim) {
    case 'walk': case 'run': {
      const ph = t * 10 * (0.5 + 0.5 * p.speed);
      ctx.translate(0, -Math.abs(Math.sin(ph)) * 1.6);
      petBody(ctx, t, { look: 0, ears: Math.sin(ph) * 0.06, eyes: t % 2.7 < 0.1 ? 'shut' : 'open', mouth: 'smile', step: ph, green: 0 });
      break;
    }
    case 'adore': {
      ctx.translate(0, -Math.abs(Math.sin(t * 6)) * 2.2);
      petBody(ctx, t, { look: -1, ears: -0.15, eyes: 'open', mouth: 'open', step: 0, green: 0 });
      for (let i = 0; i < 2; i++) { const k = (t * 0.8 + i * 0.5) % 1; ctx.save(); ctx.globalAlpha *= 1 - k; heart(ctx, 8 + i * 7 + Math.sin(k * 6) * 2, -38 - k * 16, 2.6 + (1 - k) * 1.6); fs(ctx, '#f2557a', 1.4); ctx.restore(); }
      break;
    }
    case 'split': { // 0.6 s: squash, pop, and two of them hop apart
      const k = clamp(t / 0.6);
      if (k < 0.35) { const s = k / 0.35; ctx.scale(1 + s * 0.35, 1 - s * 0.25); petBody(ctx, t, { look: 0, ears: 0.3, eyes: 'scared', mouth: 'open', step: 0, green: 0 }); }
      else {
        const s = (k - 0.35) / 0.65, hop = Math.sin(s * Math.PI) * 9;
        for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * s * 15, -hop); ctx.scale(d, 1); petBody(ctx, t + d, { look: 0, ears: 0, eyes: 'happy', mouth: 'smile', step: 0, green: 0 }); ctx.restore(); }
        puff(ctx, 0, -12, s);
      }
      break;
    }
    case 'eat':
      petBody(ctx, t, { look: 0.6, ears: 0.1, eyes: 'happy', mouth: 'chew', step: 0, green: 0 });
      for (let i = 0; i < 3; i++) { const k = (t * 1.6 + i / 3) % 1; dot(ctx, 9 + k * 8 * (i - 1), -14 + k * 12, 1.2, '#d9a15a'); }
      dot(ctx, 9.5, -12, 3, '#d9a15a'); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(9.5, -12, 3, 0, 7); ctx.stroke();
      break;
    case 'turn': { // 2 s: shivers, a cocoon of fuzz, then the green one steps out
      const k = clamp(t / 2), sh = Math.sin(t * 50) * (1 + k * 2);
      ctx.translate(sh * 0.6, 0);
      if (k < 0.55) { ctx.scale(1 + k * 0.2, 1 + k * 0.12); petBody(ctx, t, { look: 0, ears: k, eyes: 'scared', mouth: 'open', step: 0, green: 0 }); ctx.save(); ctx.globalAlpha *= k / 0.55 * 0.6; ell(ctx, 1, -16, 14, 17); ctx.fillStyle = '#7fb04a'; ctx.fill(); ctx.restore(); }
      else { ctx.save(); ctx.globalAlpha *= clamp((k - 0.5) / 0.2); biterBody(ctx, t, { step: 0, eyes: 'sly', mouth: (k - 0.55) / 0.45 }); ctx.restore(); puff(ctx, 1, -16, clamp((k - 0.55) / 0.45), '#b7dc7a'); }
      break;
    }
    case 'cower':
      ctx.translate(Math.sin(t * 36) * 0.6, 0); ctx.scale(1.06, 0.86);
      petBody(ctx, t, { look: 0.8, ears: 0.7, eyes: 'shut', mouth: 'smile', step: 0, green: 0 });
      for (const x of [-1.5, 9]) limb(ctx, x < 0 ? 0 : 6, -10, x, -21, 3, '#f6e6c8', x < 0 ? 2 : -2, OUT, 1.6); // paws over the eyes
      break;
    default:
      ctx.translate(0, Math.sin(t * 2.4) * 0.5);
      petBody(ctx, t, { look: Math.sin(t * 0.9) * 0.3, ears: 0, eyes: t % 3.3 < 0.12 ? 'shut' : 'open', mouth: 'smile', step: 0, green: 0 });
  }
  ctx.restore();
}

// -------------------------------------------------------------- herders ----
type HLook = { s: number; coat: string; coatD: string; trim: string; trousers: string; boot: string; hat: string; beard: string | null };
const HERD: HLook[] = [
  { s: 1, coat: '#8a5f3a', coatD: '#6a4628', trim: '#e6d6bf', trousers: '#5a4636', boot: '#3a2a22', hat: '#6a4a34', beard: '#cfcfd2' },
  { s: 1.13, coat: '#a8322c', coatD: '#7e2420', trim: '#f4efe4', trousers: '#3a4660', boot: '#3a2a22', hat: '#3f5f8f', beard: null },
  { s: 0.78, coat: '#3f6f9f', coatD: '#2f5578', trim: '#e6d6bf', trousers: '#4a4a52', boot: '#6a4b3e', hat: '#3f6f9f', beard: null },
];
const HSKIN = '#f2c6a0';

function lanternShape(ctx: Ctx, x: number, y: number, t: number) {
  glow(ctx, x, y + 6, 20 + Math.sin(t * 9) * 1.5, '#ffd98a', 0.6);
  ctx.beginPath(); ctx.arc(x, y - 1, 4, Math.PI, 0); ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();
  rr(ctx, x - 5, y, 10, 12, 2); fs(ctx, '#ffe9a0', 2);
  smooth(ctx, [x - 1.8, y + 10, x, y + 4 + Math.sin(t * 12), x + 1.8, y + 10]); ctx.fillStyle = '#ff9a2c'; ctx.fill();
  line(ctx, [x, y, x, y + 12], OUT, 1.2);
  rr(ctx, x - 6, y - 2, 12, 3, 1.2); fs(ctx, '#4a4a52', 1.5); rr(ctx, x - 6, y + 11, 12, 3, 1.2); fs(ctx, '#4a4a52', 1.5);
}

function hLeg(ctx: Ctx, L: HLook, hx: number, hy: number, fx: number, fy: number) {
  limb(ctx, hx, hy, fx, fy - 8, 10.5, L.trousers);
  smooth(ctx, [fx - 6.5, fy - 14, fx + 6, fy - 14, fx + 7, fy - 7, fx + 13, fy - 5.5, fx + 14.5, fy - 2, fx + 12, fy, fx - 6.5, fy]); fs(ctx, L.boot);
  rr(ctx, fx - 7.5, fy - 17, 15, 5.5, 2.6); fs(ctx, L.trim, 2); // fur-topped boot with a curled toe
}
function hArm(ctx: Ctx, L: HLook, sx: number, sy: number, hx: number, hy: number, bend: number) {
  limb(ctx, sx, sy, hx, hy, 10, L.coat, bend);
  ell(ctx, hx, hy, 5.8, 5.6); fs(ctx, '#7a5a3a', 2.2); // mitten
  ell(ctx, hx + 4, hy - 3, 2.4, 2.2); fs(ctx, '#7a5a3a', 1.8);
}

function hTorso(ctx: Ctx, who: number, L: HLook, away: boolean) {
  ell(ctx, 0, -27, 15.5, 9); fs(ctx, L.trousers);
  const long = who !== 1;
  smooth(ctx, long ? [-19, -58, 0, -63, 19, -58, 23, -40, 22, -20, 0, -15, -22, -20, -23, -40] : [-19, -58, 0, -63, 19, -58, 23, -40, 19, -25, 0, -21, -19, -25, -23, -40]); fs(ctx, L.coat);
  smooth(ctx, [-20, -52, -22.5, -40, -20, -24, -13, -22, -16, -38]); ctx.fillStyle = L.coatD; ctx.fill();
  if (who === 0) { // reindeer-leather coat: fur hem and front, a wide belt with a knife sheath
    limb(ctx, -21, -19.5, 21, -19.5, 5.4, L.trim, 4, OUT, 2);
    if (!away) limb(ctx, 5, -59, 6, -22, 4.4, L.trim, 0, OUT, 2);
    limb(ctx, -22, -38, 22.5, -38, 4.4, '#3a2a22', 3, OUT, 1.8);
    if (!away) { rr(ctx, 12, -38, 5, 12, 2); fs(ctx, '#c8932c', 1.6); }
  } else if (who === 1) { // wool jumper: zigzag band and ribbed hem
    ctx.save(); smooth(ctx, [-19, -58, 0, -63, 19, -58, 23, -40, 19, -25, 0, -21, -19, -25, -23, -40]); ctx.clip();
    ctx.strokeStyle = L.trim; ctx.lineWidth = 2.2; ctx.beginPath(); for (let x = -26; x <= 26; x += 6) ctx.lineTo(x, -46 + ((x / 6) & 1 ? 4.5 : 0)); ctx.stroke();
    for (let x = -22; x <= 22; x += 7) { ctx.save(); star(ctx, x, -37, 2.2); ctx.fillStyle = L.trim; ctx.fill(); ctx.restore(); }
    ctx.restore();
    limb(ctx, -18, -25.5, 18, -25.5, 4, L.coatD, 3.4, OUT, 1.8);
    smooth(ctx, [-19, -58, 0, -63, 19, -58, 23, -40, 19, -25, 0, -21, -19, -25, -23, -40]); ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.stroke();
  } else { // oversized parka: fur hem, big pocket, zip
    limb(ctx, -21, -19.5, 21, -19.5, 5.4, L.trim, 4, OUT, 2);
    if (!away) { line(ctx, [4, -58, 5, -22], '#d8d8de', 1.8); rr(ctx, 9, -38, 10, 9, 2); fs(ctx, L.coatD, 1.6); }
  }
}

function hHead(ctx: Ctx, who: number, L: HLook, eyes: 'open' | 'wide' | 'angry' | 'dizzy' | 'happy', mouth: 'flat' | 'o' | 'grin', t: number) {
  ell(ctx, 2, -74, 14.5, 13.5); fs(ctx, HSKIN);
  ell(ctx, -10, -73, 3, 4); fs(ctx, HSKIN, 2);
  dot(ctx, 13.5, -69.5, 3, '#ee9a86'); dot(ctx, -2.5, -69.5, 3.2, '#ee9a86');
  for (const x of [4, 12]) {
    const y = -77;
    if (eyes === 'wide') { ell(ctx, x, y, 3.2, 3.5); fs(ctx, '#fff', 1.5); dot(ctx, x + 0.8, y + 0.3, 1.4, OUT); }
    else if (eyes === 'dizzy') { ctx.beginPath(); for (let a = 0; a < 9; a += 0.4) ctx.lineTo(x + Math.cos(a + t * 9) * a * 0.32, y + Math.sin(a + t * 9) * a * 0.32); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke(); }
    else if (eyes === 'happy') { ctx.beginPath(); ctx.arc(x, y + 1, 2.4, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke(); }
    else { dot(ctx, x, y, 1.9, OUT); dot(ctx, x + 0.6, y - 0.7, 0.6, '#fff'); }
  }
  const bcol = who === 0 ? '#cfcfd2' : who === 1 ? '#8a5a34' : '#b98a4a', ang = eyes === 'angry' || who === 0 ? 1.6 : 0;
  limb(ctx, 1, -82 + ang, 7, -82.4 + (eyes === 'wide' ? -1.5 : ang * 0.4), who === 2 ? 1.6 : 2.6, bcol, 0, OUT, 1.2);
  limb(ctx, 10.5, -82.4 + (eyes === 'wide' ? -1.5 : ang * 0.4), 15, -81.5 + ang, who === 2 ? 1.6 : 2.6, bcol, 0, OUT, 1.2);
  if (L.beard) { // long grey beard and moustache
    smooth(ctx, [-12, -72, -14, -60, -8, -48, 3, -42, 13, -48, 18.5, -60, 17, -72, 12, -66, 2, -65, -8, -66.5]); fs(ctx, L.beard);
    line(ctx, [-6, -58, -3, -51], '#a8a8ae', 1.5); line(ctx, [9, -57, 8, -50], '#a8a8ae', 1.5);
    if (mouth !== 'flat') { ell(ctx, 8.5, -63, 2.8, mouth === 'o' ? 3.4 : 2); fs(ctx, '#7a2a26', 1.5); }
    ell(ctx, 3.5, -68, 5.6, 2.8, -0.28); fs(ctx, L.beard, 1.9); ell(ctx, 13.5, -68, 5.4, 2.8, 0.28); fs(ctx, L.beard, 1.9);
  } else {
    if (who === 1) for (const [x, y] of [[-2, -65], [2, -62.5], [6, -61.4], [11, -61.4], [15, -64]]) dot(ctx, x, y, 0.8, '#a8826a'); // stubble
    if (mouth === 'o') { ell(ctx, 8.5, -66, 2.8, 3.2); fs(ctx, '#7a2a26', 1.5); }
    else if (mouth === 'grin') { smooth(ctx, [4, -68, 8.5, -63.5, 13, -68]); fs(ctx, '#7a2a26', 1.5); ctx.fillStyle = '#fff'; ctx.fillRect(6, -67.6, 5, 1.4); }
    else line(ctx, [5, -66.5, 12, -66.8], OUT, 1.7);
    if (who === 2) for (const [x, y] of [[0, -71], [2.5, -70], [15, -71], [12.6, -70]]) dot(ctx, x, y, 0.6, '#c8865a'); // freckles
  }
  ell(ctx, 9, -72, who === 1 ? 4.2 : 3.4, 3.1); fs(ctx, '#e89a84', 2);
  hHat(ctx, who, L, false);
}

function hHat(ctx: Ctx, who: number, L: HLook, away: boolean) {
  const cx = away ? 0 : 2;
  if (who === 0) { // big round fur hat
    smooth(ctx, [cx - 15.5, -80, cx - 16, -92, cx - 6, -100, cx + 8, -100, cx + 16.5, -92, cx + 16, -80]); fs(ctx, L.hat);
    for (let i = 0; i < 7; i++) line(ctx, [cx - 12 + i * 4, -96 + (i % 2) * 3, cx - 13 + i * 4, -91 + (i % 2) * 3], dark(L.hat, 0.3), 1.4);
    limb(ctx, cx - 15, -81.5, cx + 15.5, -81.5, 6, dark(L.hat, 0.15), -2, OUT, 2);
  } else if (who === 1) { // hat with ear flaps and a tie on top
    smooth(ctx, [cx - 15, -80, cx - 14.5, -93, cx, -98, cx + 15, -93, cx + 15.5, -80]); fs(ctx, L.hat);
    rr(ctx, cx - 17.5, -84, 7.5, 19, 3.4); fs(ctx, L.hat, 2.2); if (away) { rr(ctx, cx + 10.5, -84, 7.5, 19, 3.4); fs(ctx, L.hat, 2.2); }
    limb(ctx, cx - 10, -84, cx + 15.5, -84, 5.4, L.trim, -2, OUT, 2);
    dot(ctx, cx, -98.5, 2.4, L.trim); ctx.strokeStyle = OUT; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(cx, -98.5, 2.4, 0, 7); ctx.stroke();
  } else { // parka hood with a fur rim, much too big
    if (away) { smooth(ctx, [-17, -66, -18, -88, 0, -98, 18, -88, 17, -66, 0, -60]); fs(ctx, L.hat); line(ctx, [0, -97, 0, -62], dark(L.hat, 0.3), 1.6); limb(ctx, -15, -64, 15, -64, 4.4, L.trim, 3, OUT, 1.8); }
    else {
      ctx.beginPath(); ctx.arc(cx, -75, 17.5, Math.PI * 0.72, Math.PI * 2.12); ctx.strokeStyle = OUT; ctx.lineWidth = 9.5; ctx.stroke(); ctx.strokeStyle = L.trim; ctx.lineWidth = 6; ctx.stroke();
      smooth(ctx, [cx - 16, -83, cx - 14, -95, cx, -100, cx + 13, -95, cx + 12, -90, cx, -93.5, cx - 10, -88]); fs(ctx, L.hat, 2.2);
    }
  }
}

/** The three Lapland herders, on Santa's chibi rig. Anchor between the feet. */
export function drawHerder(ctx: Ctx, p: HerderPose): void {
  const t = p.animT, who = ((Math.floor(p.who) % 3) + 3) % 3, L = HERD[who];
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  let bob = 0, lean = 0, dx = 0, fF = 7, fB = -7, liftF = 0, liftB = 0;
  let aF = 0.22, aB = -0.2, bendF = 3, bendB = -3;
  let eyes: 'open' | 'wide' | 'angry' | 'dizzy' | 'happy' = 'open', mouth: 'flat' | 'o' | 'grin' = 'flat', stars = false;
  switch (p.anim) {
    case 'idle': bob = Math.sin(t * 2.2) * 0.9; break;
    case 'walk': case 'run': {
      const run = p.anim === 'run', sp = (run ? 0.7 : 0.35) + 0.5 * Math.min(1, p.speed), ph = t * ((run ? 10 : 7) + 4 * p.speed);
      fF = 7 + Math.sin(ph) * 9 * sp; fB = -7 - Math.sin(ph) * 9 * sp;
      liftF = Math.max(0, Math.cos(ph)) * 7 * sp; liftB = Math.max(0, -Math.cos(ph)) * 7 * sp;
      bob = -Math.abs(Math.sin(ph)) * 2.8 * sp; lean = run ? 0.16 : 0.06;
      aF = -Math.sin(ph) * 0.8 * sp + 0.1; aB = Math.sin(ph) * 0.8 * sp - 0.1;
      if (run) { eyes = 'angry'; mouth = who === 2 ? 'o' : 'grin'; if (who !== 2) { aF = 1.45; bendF = -2; } }
      break;
    }
    case 'spot': {
      const k = Math.sin(Math.min(1, t / 0.3) * Math.PI);
      bob = -8 * k; liftF = 4 * k; liftB = 4 * k; aF = 1.5; bendF = -2; aB = who === 2 ? -2.6 : -0.6;
      eyes = 'wide'; mouth = 'o';
      break;
    }
    case 'grab':
      lean = 0.22; aF = 1.5 + Math.sin(t * 14) * 0.08; aB = 1.2; bendF = -3; bendB = 3; fF = 11; fB = -9;
      eyes = 'angry'; mouth = 'grin';
      break;
    case 'stunned':
      lean = Math.sin(t * 5) * 0.14; dx = Math.sin(t * 2.6) * 3; aF = 0.7 + Math.sin(t * 7) * 0.2; aB = -0.7 - Math.cos(t * 7) * 0.2;
      eyes = 'dizzy'; mouth = 'o'; stars = true;
      break;
  }
  ctx.translate(dx, 0);
  ctx.scale(p.facing * L.s, L.s);
  const ARM = 21, SF: [number, number] = [14, -55], SB: [number, number] = [-14, -55];
  let hf: [number, number] = [SF[0] + Math.sin(aF) * ARM, SF[1] + Math.cos(aF) * ARM];
  const hb: [number, number] = [SB[0] + Math.sin(aB) * ARM, SB[1] + Math.cos(aB) * ARM];
  // the lantern is held out in front, a little raised
  if (p.lantern && p.anim !== 'grab' && p.anim !== 'stunned') { hf = [SF[0] + 17, SF[1] + 9 + Math.sin(t * 3) * 0.8]; bendF = 4; }
  const tr = () => { ctx.translate(0, bob); ctx.translate(0, -26); ctx.rotate(lean); ctx.translate(0, 26); };
  if (!p.away) {
    ctx.save(); tr(); hArm(ctx, L, SB[0], SB[1], hb[0], hb[1], bendB); ctx.restore();
    hLeg(ctx, L, -6, -25, fB, -liftB); hLeg(ctx, L, 6, -25, fF, -liftF);
    tr();
    hTorso(ctx, who, L, false);
    hHead(ctx, who, L, eyes, mouth, t);
    hArm(ctx, L, SF[0], SF[1], hf[0], hf[1], bendF);
    if (p.lantern) lanternShape(ctx, hf[0] + 1, hf[1] + 6, t);
  } else {
    hLeg(ctx, L, -6, -25, fB, -liftB); hLeg(ctx, L, 6, -25, fF, -liftF);
    tr();
    if (p.lantern) lanternShape(ctx, hf[0] - 4, hf[1] + 4, t);
    hArm(ctx, L, SF[0], SF[1], Math.min(hf[0], 22), hf[1], bendF);
    hTorso(ctx, who, L, true);
    hArm(ctx, L, SB[0], SB[1], hb[0], hb[1], bendB);
    ell(ctx, 0, -74, 14.5, 13.5); fs(ctx, who === 0 ? '#cfcfd2' : who === 1 ? '#8a5a34' : HSKIN);
    if (who < 2) { // ears, neck and hair strands so the back of the head does not read as a blank face
      for (const s of [-1, 1]) { ell(ctx, s * 14, -73, 2.8, 4); fs(ctx, HSKIN, 2); }
      smooth(ctx, [-9, -64, 0, -61, 9, -64, 6, -59.5, -6, -59.5]); fs(ctx, HSKIN, 1.8);
      for (const x of [-8, -3, 2, 7]) line(ctx, [x, -78, x + 1, -67 - (x & 1) * 2], who === 0 ? '#a8a8ae' : '#6a4426', 1.5);
    }
    hHat(ctx, who, L, true);
  }
  if (stars) for (let i = 0; i < 3; i++) { const a = t * 4 + (i * Math.PI * 2) / 3; ctx.save(); star(ctx, 2 + Math.cos(a) * 18, -104 + Math.sin(a) * 5, 4.4, a); fs(ctx, '#ffd24d', 1.6); ctx.restore(); }
  ctx.restore();
}
