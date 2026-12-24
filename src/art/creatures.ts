// Characters of the second set of bonus houses. All our own designs.
import type { CreaturePose, DogPose } from '../types';
import { OUT } from './palette';
import { type Ctx, clamp, dot, ell, fs, glow, hash, limb, line, rr, smooth, star } from './helpers';
import { type DogBreed, drawDogAs } from './dogs';
import { LATCH } from './santa';

const TAU = Math.PI * 2;

// ---------------------------------------------------------------- husky ----
const HUSKY_BASE: DogBreed = { len: 40, h: 20, leg: 14, legW: 6, head: 12.5, snout: 8.5, snoutH: 5.2, ear: 'prick', tail: 'curl', mark: 'urajiro', body: '#8a93a6', headC: '#8a93a6', legC: '#f4f1ea', under: '#fbf8f0', muzzle: '#fbf8f0', earC: '#6a7284', fluff: 0.7, friendly: true, eyeC: '#8fd6ff' };
const HUSKY_LOOKS: Array<Partial<DogBreed>> = [
  {},
  { body: '#5c6474', headC: '#5c6474', earC: '#454c5a' },
  { body: '#aeb4c0', headC: '#aeb4c0', earC: '#8a90a0', mark: 'chest' },
  { body: '#6f6a70', headC: '#6f6a70', earC: '#544f56', mark: 'spectacles', legC: '#e9e2d6', under: '#e9e2d6', muzzle: '#f4efe6' },
];
const husky = (look: number): DogBreed => ({ ...HUSKY_BASE, ...HUSKY_LOOKS[((Math.floor(look) % 4) + 4) % 4] });

function breathPuff(ctx: Ctx, x: number, y: number, dir: number, t: number) {
  const k = (t % 2) / 0.9;
  if (k >= 1) return;
  ctx.save(); ctx.globalAlpha *= (1 - k) * 0.85;
  for (const [ox, oy, r] of [[0, 0, 3.4], [4, -2.4, 4.2], [8.5, -0.5, 3.2], [5, 2, 2.6]]) dot(ctx, x + dir * (3 + ox * (0.6 + k) + k * 7), y + oy * (0.6 + k) - k * 5, r * (0.5 + k * 0.8), '#f4f8ff');
  ctx.restore();
}

function dogPose(p: CreaturePose, anim: DogPose['anim'], bubble?: DogPose['bubble']): DogPose {
  return { breed: 'labrador', anim, animT: p.animT, facing: p.facing, away: p.away, z: p.z ?? 0, bubble };
}

function drawHusky(ctx: Ctx, p: CreaturePose) {
  const b = husky(p.look ?? 0);
  const anim: DogPose['anim'] = p.anim === 'sleep' ? 'sleep' : p.anim === 'walk' ? 'walk' : p.anim === 'run' ? 'run' : p.anim === 'alert' ? 'bark' : p.anim === 'attack' ? 'lunge' : p.anim === 'stunned' ? 'tumble' : 'idle';
  drawDogAs(ctx, b, dogPose(p, anim, p.anim === 'sleep' ? 'sleep' : undefined));
  // ice-blue eyes are the husky's mark; the rig draws dark ones, so only the breath is added here
  if (p.breath) {
    const z = p.z ?? 0;
    if (p.anim === 'sleep') breathPuff(ctx, p.facing * (b.len * 0.5 + 2), -6 - z, p.facing, p.animT);
    else breathPuff(ctx, p.facing * (b.len / 2 + b.head * 0.9 + b.snout), -b.leg - b.h * 0.78 - b.head * 0.2 - z, p.facing, p.animT);
  }
}

// ---------------------------------------------------------------- puppy ----
const PUPPY: DogBreed = { len: 17, h: 11, leg: 4.5, legW: 4, head: 8.6, snout: 4.4, snoutH: 3.2, ear: 'flop', tail: 'whip', mark: 'none', body: '#fbf8f0', headC: '#fbf8f0', legC: '#fbf8f0', under: '#fbf8f0', muzzle: '#fbf8f0', earC: '#2e2a2e', fluff: 0, friendly: true };
function drawPuppy(ctx: Ctx, p: CreaturePose) {
  const look = Math.floor(p.look ?? 0), z = p.z ?? 0, t = p.animT;
  const anim: DogPose['anim'] = p.anim === 'sleep' ? 'sleep' : p.anim === 'walk' ? 'walk' : p.anim === 'run' ? 'run' : p.anim === 'special' ? 'tug' : p.anim === 'alert' ? 'bark' : p.anim === 'stunned' ? 'tumble' : 'idle';
  const b: DogBreed = { ...PUPPY, earC: look % 5 === 4 ? '#fbf8f0' : '#2e2a2e' };
  drawDogAs(ctx, b, dogPose(p, anim, p.anim === 'sleep' ? 'sleep' : undefined));
  if (anim === 'tumble') return;
  // spots sit on the round of the body, well inside its outline
  ctx.save();
  ctx.translate(0, -z); ctx.scale(p.facing, 1);
  const sl = anim === 'sleep', cy = sl ? -5 : -b.leg - b.h / 2 - (anim === 'run' ? Math.abs(Math.sin(t * 16)) * 1.2 : 0), n = 3 + (look % 3);
  for (let i = 0; i < n; i++) {
    const x = (hash(look, i, 1) * 2 - 1) * b.len * 0.3 - 1, y = cy + (hash(look, i, 2) * 2 - 1) * b.h * (sl ? 0.16 : 0.24) - 0.6;
    ell(ctx, x, y, 1.4 + hash(look, i, 3) * 1.5, 1.2 + hash(look, i, 4) * 1.1, hash(look, i, 5) * 3); ctx.fillStyle = '#2e2a2e'; ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------- impostor ----
function tentacle(ctx: Ctx, x: number, y: number, ang: number, len: number, curl: number, w: number, col: string) {
  const pts: number[] = [x, y]; let a = ang, px = x, py = y; const n = 14;
  for (let i = 1; i <= n; i++) { a += (curl * i) / n; px += Math.cos(a) * (len / n); py += Math.sin(a) * (len / n); pts.push(px, py); }
  for (const [lw, c] of [[w + 3, OUT], [w, col]] as Array<[number, string]>) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke();
  }
  for (let i = 6; i < pts.length - 2; i += 6) dot(ctx, pts[i], pts[i + 1], w * 0.22, '#ffd0e0');
}
function huskyHead(ctx: Ctx, x: number, y: number, eyes: 'open' | 'wild' | 'dizzy', mouth: number, t: number) {
  ctx.save(); ctx.translate(x, y);
  for (const s of [-1, 1]) { smooth(ctx, [s * 3 - 2, -7, s * 8 - 3, -19, s * 10 + 1, -6]); fs(ctx, '#6a7284', 2); }
  ell(ctx, 0, 0, 11.5, 10.5); fs(ctx, '#8a93a6', 2.4);
  smooth(ctx, [-9, 2, -4, -4, 1, 1, 6, -4, 11, 1, 8, 9, -5, 9.5]); ctx.fillStyle = '#fbf8f0'; ctx.fill();
  // snout, opening
  ell(ctx, 10, 3.5, 7.5, 4.6); fs(ctx, '#fbf8f0', 2);
  if (mouth > 0.05) {
    smooth(ctx, [4, 5.5, 16, 5, 13, 6 + mouth * 9, 6, 6 + mouth * 8]); fs(ctx, '#7a2030', 1.6);
    ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const tx = 5.5 + i * 2.8; ctx.beginPath(); ctx.moveTo(tx, 5.6); ctx.lineTo(tx + 1.2, 8.2); ctx.lineTo(tx + 2.4, 5.6); ctx.fill(); }
    ell(ctx, 10.5, 7.5 + mouth * 6, 3, 1.8); ctx.fillStyle = '#f08aa0'; ctx.fill();
  }
  dot(ctx, 16.6, 1.6, 2.2, '#2a2228');
  for (const ex of [-1.5, 6]) {
    if (eyes === 'dizzy') { ctx.beginPath(); for (let a = 0; a < 9; a += 0.4) ctx.lineTo(ex + Math.cos(a + t * 9) * a * 0.3, -3.4 + Math.sin(a + t * 9) * a * 0.3); ctx.strokeStyle = OUT; ctx.lineWidth = 1.1; ctx.stroke(); }
    else { ell(ctx, ex, -3.4, 2.6, eyes === 'wild' ? 3 : 2.4); fs(ctx, eyes === 'wild' ? '#ffe24a' : '#bfe6ff', 1.3); dot(ctx, ex + 0.5, -3.2, eyes === 'wild' ? 0.9 : 1.2, '#1a1620'); }
  }
  ctx.restore();
}
function impostorBody(ctx: Ctx, t: number, o: { step: number; reach: number; mouth: number; eyes: 'open' | 'wild' | 'dizzy'; grow: number; shadow: boolean }) {
  const g = o.grow, fur = '#5d566e', furD = '#463f56', pink = '#c86a9a';
  if (o.shadow) { ctx.save(); ctx.globalAlpha *= 0.25; ell(ctx, 0, 2, 30, 7); ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.restore(); }
  const leg = (i: number, far: boolean) => {
    const hx = -18 + i * 6.2, ph = o.step + i * 1.9, dir = i < 3 ? -1 : 1;
    const kx = hx + dir * (6 + (i % 2) * 5) * g, ky = -17 - (4 + (i % 3) * 3) * g + Math.sin(ph) * 2;
    const fx = hx + dir * (9 + (i % 2) * 7) * g + Math.sin(ph) * 5, fy = -Math.max(0, Math.cos(ph)) * 5;
    limb(ctx, hx, -18, kx, ky, 4, far ? furD : fur, 0, OUT, 1.8); limb(ctx, kx, ky, fx, fy - 2, 3.4, far ? furD : fur, 0, OUT, 1.8);
    ell(ctx, fx + 1.5, fy - 1.6, 4, 2.4); fs(ctx, '#f4f1ea', 1.6);
  };
  for (const i of [0, 2, 4, 6]) leg(i, true);
  // curly tentacles off the back
  const tn: Array<[number, number, number, number]> = [[-18, -2.5, 44, -2.6], [-9, -2.0, 50, 2.8], [1, -1.5, 46, -2.9], [-23, -2.9, 38, 2.4], [8, -1.2, 40, 2.6], [-14, -1.75, 54, -2.3]];
  tn.forEach(([bx, a, L, c], i) => tentacle(ctx, bx, -27, a + Math.sin(t * 3 + i * 1.7) * 0.25 + o.reach * (1.6 + i * 0.1), L * g * (1 + o.reach * 0.35), (c + Math.sin(t * 4 + i) * 0.5) * (1 - o.reach * 0.75), 6.2, i % 2 ? pink : '#b85a8a'));
  // eye on a stalk
  if (g > 0.5) { const sx = -10 + Math.sin(t * 2.3) * 3, sy = -48 - Math.cos(t * 2.3) * 2; limb(ctx, -4, -30, sx, sy + 4, 2.4, fur, 3, OUT, 1.5); dot(ctx, sx, sy, 4.6, '#fff'); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, 4.6, 0, 7); ctx.stroke(); dot(ctx, sx + 1.4, sy + 0.4, 1.8, '#1a1620'); }
  // shaggy body
  const pts: number[] = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 1.12 : 0.95; pts.push(-3 + Math.cos(a) * 20 * r, -21 + Math.sin(a) * 12.5 * r); }
  smooth(ctx, pts); fs(ctx, fur, 2.4);
  ell(ctx, -2, -16.5, 13, 5.5); ctx.fillStyle = '#7a7290'; ctx.fill();
  for (const [x, y, r] of [[-12, -25, 2.4], [-3, -28, 1.9]]) { dot(ctx, x, y, r, '#ffe24a'); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); dot(ctx, x + 0.5, y, r * 0.4, '#1a1620'); }
  for (const i of [1, 3, 5]) leg(i, false);
  tentacle(ctx, -14, -28, -1.9 + Math.sin(t * 3.4) * 0.3 + o.reach * 1.5, 48 * g * (1 + o.reach * 0.3), (2.7 + Math.sin(t * 4) * 0.5) * (1 - o.reach * 0.8), 7.4, '#d87aaa');
  tentacle(ctx, 4, -30, -1.25 + Math.cos(t * 3.1) * 0.3 + o.reach * 1.1, 44 * g * (1 + o.reach * 0.3), (-2.9 + Math.cos(t * 4) * 0.5) * (1 - o.reach * 0.8), 6.8, '#d87aaa');
  tentacle(ctx, -6, -24, 2.6 + Math.sin(t * 2.7) * 0.3 - o.reach * 2.2, 36 * g, (-2.4 + Math.sin(t * 3.3) * 0.5) * (1 - o.reach * 0.8), 6, '#d87aaa');
  huskyHead(ctx, 19, -30 + Math.sin(o.step) * 1, o.eyes, o.mouth, t);
}

function drawImpostor(ctx: Ctx, p: CreaturePose) {
  const t = p.animT, ph = p.phase === undefined ? 1 : clamp(p.phase), z = p.z ?? 0;
  if (p.anim === 'latched') {
    const spot = LATCH.coat, sw = Math.sin(t * 6) * 0.22;
    ctx.translate(spot.x * p.facing, spot.y - z); ctx.scale(p.facing, 1); ctx.rotate(-0.55 + sw);
    ctx.translate(-33, 26);
    impostorBody(ctx, t, { step: t * 11, reach: 0.7, mouth: 0.5, eyes: 'wild', grow: 1, shadow: false });
    return;
  }
  if (ph < 0.55) { // still mostly a husky: it shudders and things start to poke out
    ctx.save(); ctx.translate(Math.sin(t * 46) * ph * 3, 0);
    drawDogAs(ctx, { ...husky(p.look ?? 0), friendly: false }, dogPose(p, ph > 0.2 ? 'bark' : 'idle'));
    ctx.restore();
    ctx.save(); ctx.translate(0, -z); ctx.scale(p.facing, 1);
    const g = ph / 0.55;
    tentacle(ctx, -8, -30, -1.9 + Math.sin(t * 5) * 0.3, 26 * g, -2.4, 3.6, '#c86a9a'); tentacle(ctx, 2, -31, -1.3 + Math.cos(t * 5) * 0.3, 20 * g, 2.6, 3.2, '#c86a9a');
    if (g > 0.6) { dot(ctx, -3, -26, 2.2, '#ffe24a'); dot(ctx, -2.5, -26, 0.9, '#1a1620'); }
    ctx.restore();
    return;
  }
  const g = 0.55 + ((ph - 0.55) / 0.45) * 0.45;
  ctx.translate(0, -z); ctx.scale(p.facing, 1);
  switch (p.anim) {
    case 'stunned':
      ctx.translate(0, -34); ctx.scale(1, -1);
      impostorBody(ctx, t, { step: t * 14, reach: 0, mouth: 0.4, eyes: 'dizzy', grow: g, shadow: false });
      ctx.scale(1, -1);
      for (let i = 0; i < 3; i++) { const a = t * 4 + (i * TAU) / 3; star(ctx, 14 + Math.cos(a) * 16, -34 + Math.sin(a) * 5, 4.2, a); fs(ctx, '#ffd24d', 1.5); }
      break;
    case 'attack': {
      const k = Math.sin(clamp(t / 0.45) * Math.PI);
      ctx.translate(k * 12, -k * 5); ctx.rotate(-k * 0.12);
      impostorBody(ctx, t, { step: t * 20, reach: k, mouth: 0.4 + k * 0.6, eyes: 'wild', grow: g, shadow: true });
      break;
    }
    case 'run': case 'walk': {
      const sp = p.anim === 'run' ? 17 : 9, st = t * sp * (0.5 + 0.5 * p.speed);
      ctx.translate(0, -Math.abs(Math.sin(st)) * (p.anim === 'run' ? 2.5 : 1));
      impostorBody(ctx, t, { step: st, reach: p.anim === 'run' ? 0.25 : 0, mouth: p.anim === 'run' ? 0.5 : 0.15, eyes: 'wild', grow: g, shadow: true });
      break;
    }
    default:
      impostorBody(ctx, t, { step: Math.sin(t * 2) * 0.4, reach: 0, mouth: 0.15, eyes: 'open', grow: g, shadow: true });
  }
}

// ----------------------------------------------------------- scissorman ----
const SM = { black: '#2c2a33', blackL: '#45424f', pale: '#eef0f3', paleD: '#cfd3da', steel: '#dfe6ee', steelD: '#9aa6b4' };
function blades(ctx: Ctx, x: number, y: number, ang: number, open: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  for (const [a, L] of [[-open, 19], [open, 19], [open * 2.2 + 0.25, 13], [-open * 2.2 - 0.25, 12]] as Array<[number, number]>) {
    ctx.save(); ctx.rotate(a);
    smooth(ctx, [0, -2, L * 0.6, -2.4, L, 0, L * 0.6, 1.2, 0, 1.6]); fs(ctx, SM.steel, 1.6);
    line(ctx, [2, -0.6, L * 0.7, -0.9], '#fff', 1);
    ctx.restore();
  }
  dot(ctx, 0, 0, 3.6, SM.blackL); ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, 7); ctx.stroke(); dot(ctx, 0, 0, 1.1, SM.steelD);
  ctx.restore();
}
function smLeg(ctx: Ctx, hx: number, hy: number, fx: number, fy: number) {
  limb(ctx, hx, hy, fx, fy - 8, 9.5, SM.black);
  smooth(ctx, [fx - 6.5, fy - 14, fx + 6, fy - 14, fx + 7, fy - 7, fx + 12, fy - 5, fx + 13, fy, fx - 6.5, fy]); fs(ctx, SM.black);
  rr(ctx, fx - 3, fy - 11.5, 6, 3.6, 1); fs(ctx, SM.steel, 1.3);
}
function smHair(ctx: Ctx, cx: number, t: number, back: boolean) {
  const pts: number[] = [];
  // back layer: the whole wild mane; front layer: only a short fringe above the brow
  const n = back ? 13 : 9, a0 = back ? -0.08 : 0.2, a1 = back ? 1.08 : 0.8;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (a0 + (i / n) * (a1 - a0)) + Math.PI, r = (back ? 15 : 13) + (i % 2 ? (back ? 9 : 6) + hash(i, 4) * 6 : 1.5) + Math.sin(t * 2 + i) * 0.6;
    pts.push(cx + Math.cos(a) * r, -76 + Math.sin(a) * r * 0.95);
  }
  if (back) pts.push(cx + 15, -64, cx, -60, cx - 15, -64); else pts.push(cx + 9, -86, cx + 3, -84, cx - 3, -86.5, cx - 8, -84.5);
  smooth(ctx, pts); fs(ctx, '#1e1c24', 2.4);
  line(ctx, [cx - 8, -92, cx - 11, -100], '#4a4658', 1.4); line(ctx, [cx + 5, -93, cx + 8, -102], '#4a4658', 1.4);
}

function drawScissorman(ctx: Ctx, p: CreaturePose) {
  const t = p.animT;
  let bob = 0, lean = 0, dx = 0, fF = 6, fB = -6, liftF = 0, liftB = 0;
  let aF = 0.35, aB = -0.3, bendF = 3, bendB = -3, openF = 0.16, openB = 0.16, headTilt = 0;
  let eyes: 'open' | 'happy' | 'wide' | 'down' = t % 3.7 < 0.12 ? 'down' : 'open', mouth: 'shy' | 'o' | 'grin' | 'sad' = 'shy', blush = 0.25, chips = false, sweat = false;
  switch (p.anim) {
    case 'walk': case 'run': {
      const sp = 0.4 + 0.5 * Math.min(1, p.speed), ph = t * (6 + 3 * p.speed);
      fF = 6 + Math.sin(ph) * 7 * sp; fB = -6 - Math.sin(ph) * 7 * sp;
      liftF = Math.max(0, Math.cos(ph)) * 5 * sp; liftB = Math.max(0, -Math.cos(ph)) * 5 * sp;
      bob = -Math.abs(Math.sin(ph)) * 2 * sp; lean = 0.04;
      aF = 0.5 - Math.sin(ph) * 0.25; aB = -0.2 + Math.sin(ph) * 0.25; // he carries the blades carefully, a little out
      break;
    }
    case 'alert': { // delighted: both hands up, blades fluttering
      const h = Math.abs(Math.sin(t * 6));
      bob = -h * 4; liftF = h * 3; liftB = h * 3;
      aF = 2.3 + Math.sin(t * 14) * 0.3; aB = -2.3 - Math.sin(t * 14 + 1) * 0.3; bendF = -4; bendB = 4;
      openF = 0.2 + Math.abs(Math.sin(t * 16)) * 0.4; openB = 0.2 + Math.abs(Math.cos(t * 16)) * 0.4;
      eyes = 'happy'; mouth = 'grin'; blush = 0.7;
      break;
    }
    case 'attack': { // reaches out to help... snip
      const k = clamp(t / 0.5), r = Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5);
      lean = 0.16 * r; aF = 0.4 + 1.15 * r; bendF = -2; fF = 10; fB = -8;
      openF = k < 0.6 ? 0.55 : 0.03; aB = -0.5;
      eyes = k < 0.6 ? 'happy' : 'wide'; mouth = k < 0.6 ? 'shy' : 'o';
      break;
    }
    case 'stunned': // ashamed: shrinks, hides the blades behind him
      lean = 0.1; bob = 3; headTilt = 0.22; dx = Math.sin(t * 20) * 0.5;
      aF = -0.5; aB = -0.9; bendF = 6; bendB = -2; openF = 0.02; openB = 0.02;
      eyes = 'down'; mouth = 'sad'; blush = 1; sweat = true;
      break;
    case 'special': { // sculpting: quick alternating snips in front
      const s = Math.sin(t * 13);
      lean = 0.12; aF = 1.35 + s * 0.3; aB = 0.9 - s * 0.3; bendF = -3; bendB = 5;
      openF = 0.08 + Math.abs(Math.sin(t * 13)) * 0.45; openB = 0.08 + Math.abs(Math.cos(t * 13)) * 0.45;
      eyes = 'happy'; mouth = 'shy'; bob = Math.abs(s) * -1.2; chips = true;
      break;
    }
    default: bob = Math.sin(t * 2.1) * 0.9; openF = 0.14 + Math.max(0, Math.sin(t * 1.3)) * 0.12;
  }
  ctx.translate(dx, -(p.z ?? 0));
  ctx.scale(p.facing, 1);
  const ARM = 19, SF: [number, number] = [13, -55], SB: [number, number] = [-13, -55];
  const hf: [number, number] = [SF[0] + Math.sin(aF) * ARM, SF[1] + Math.cos(aF) * ARM], hb: [number, number] = [SB[0] + Math.sin(aB) * ARM, SB[1] + Math.cos(aB) * ARM];
  const tr = () => { ctx.translate(0, bob); ctx.translate(0, -26); ctx.rotate(lean); ctx.translate(0, 26); };
  const armDraw = (S: [number, number], h: [number, number], bend: number, open: number) => {
    limb(ctx, S[0], S[1], h[0], h[1], 8.5, SM.black, bend);
    blades(ctx, h[0], h[1], Math.atan2(h[1] - S[1], h[0] - S[0]), open);
  };
  const torso = () => {
    ell(ctx, 0, -27, 14, 8); fs(ctx, SM.black);
    smooth(ctx, [-16, -58, 0, -62, 16, -58, 19, -40, 16, -23, 0, -19, -16, -23, -19, -40]); fs(ctx, SM.black);
    smooth(ctx, [-17, -52, -18.5, -40, -16, -26, -10, -24, -13, -38]); ctx.fillStyle = '#1e1c24'; ctx.fill();
    if (!p.away) for (const [y, w] of [[-50, 15], [-41, 17.5], [-32, 16.5]] as Array<[number, number]>) { limb(ctx, -w, y, w, y + 0.5, 3.2, SM.blackL, 2.5, OUT, 1.5); rr(ctx, 2, y - 1, 5.5, 5, 1); fs(ctx, SM.steel, 1.3); }
    else line(ctx, [0, -58, 0, -22], SM.blackL, 1.8);
  };
  if (!p.away) {
    ctx.save(); tr(); armDraw(SB, hb, bendB, openB); ctx.restore();
    smLeg(ctx, -5.5, -25, fB, -liftB); smLeg(ctx, 5.5, -25, fF, -liftF);
    tr();
    torso();
    ctx.save(); ctx.translate(2, -62); ctx.rotate(headTilt); ctx.translate(-2, 62);
    smHair(ctx, 1, t, true);
    ell(ctx, 2, -74, 13.5, 13); fs(ctx, SM.pale);
    ell(ctx, -9.5, -73, 2.8, 3.8); fs(ctx, SM.pale, 2);
    ctx.save(); ctx.globalAlpha *= blush; dot(ctx, -2, -69, 3.2, '#f2a6a6'); dot(ctx, 13, -69, 2.9, '#f2a6a6'); ctx.restore();
    for (const x of [4, 11.5]) {
      const y = -76.5;
      ell(ctx, x, y + 0.6, 3.4, 3.6); ctx.fillStyle = '#c7c3d6'; ctx.fill(); // tired shadows
      if (eyes === 'happy') { ctx.beginPath(); ctx.arc(x, y + 1, 2.3, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = OUT; ctx.lineWidth = 1.7; ctx.stroke(); }
      else if (eyes === 'wide') { ell(ctx, x, y, 3, 3.3); fs(ctx, '#fff', 1.4); dot(ctx, x + 0.6, y + 0.2, 1.2, OUT); }
      else { dot(ctx, x + (eyes === 'down' ? -0.4 : 0), y + (eyes === 'down' ? 1.4 : 0), 1.9, OUT); if (eyes !== 'down') dot(ctx, x + 0.6, y - 0.7, 0.6, '#fff'); }
    }
    const sadB = mouth === 'sad' || eyes === 'down' ? 1.6 : 0;
    line(ctx, [1.5, -82.5 - sadB, 6.5, -81.5 + sadB * 0.3], OUT, 1.5); line(ctx, [9.5, -81.5 + sadB * 0.3, 14, -82.5 - sadB], OUT, 1.5);
    line(ctx, [-4, -72, 0, -67], SM.paleD, 1.2); line(ctx, [-3.4, -69.6, -1, -70.6], SM.paleD, 1); // a small old scar
    ell(ctx, 8.4, -71.6, 2.2, 1.9); fs(ctx, SM.paleD, 1.4);
    if (mouth === 'o') { ell(ctx, 8.5, -65.5, 2.4, 2.9); fs(ctx, '#6a3a4a', 1.4); }
    else if (mouth === 'grin') { smooth(ctx, [4.5, -67.5, 8.5, -63.5, 12.5, -67.5]); fs(ctx, '#6a3a4a', 1.4); }
    else if (mouth === 'sad') { ctx.beginPath(); ctx.arc(8.5, -63.6, 3, Math.PI * 1.2, Math.PI * 1.8); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(8.8, -68, 2.6, 0.35, Math.PI - 0.6); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke(); }
    smHair(ctx, 1, t, false);
    if (sweat) { const k = (t * 1.3) % 1; ctx.save(); ctx.globalAlpha *= 1 - k; smooth(ctx, [19, -86 + k * 10, 21.5, -81 + k * 10, 19, -78.5 + k * 10, 16.5, -81 + k * 10]); fs(ctx, '#9fd8ff', 1.4); ctx.restore(); }
    ctx.restore();
    armDraw(SF, hf, bendF, openF);
  } else {
    smLeg(ctx, -5.5, -25, fB, -liftB); smLeg(ctx, 5.5, -25, fF, -liftF);
    tr();
    armDraw(SF, [Math.min(hf[0], 24), hf[1]], bendF, openF);
    torso();
    armDraw(SB, hb, bendB, openB);
    ell(ctx, 0, -74, 13.5, 13); fs(ctx, '#1e1c24');
    smHair(ctx, 0, t, true);
  }
  if (chips) for (let i = 0; i < 5; i++) { const k = (t * 1.7 + i / 5) % 1; ctx.save(); ctx.globalAlpha *= 1 - k; ctx.translate(34 + k * (8 + i * 3), -42 - Math.sin(k * 3) * 14 + k * 26); ctx.rotate(k * 7 + i); ctx.fillStyle = i % 2 ? '#3f9a55' : '#d6f0ff'; ctx.fillRect(-2, -1.2, 4, 2.4); ctx.restore(); }
}

// -------------------------------------------------------------- ghostdog ----
let GH: HTMLCanvasElement | null = null;
const GS = 2, GW = 110, GHH = 90, GOX = 50, GOY = 74;
function drawGhostdog(ctx: Ctx, p: CreaturePose) {
  const t = p.animT, fade = 1 - clamp(p.phase ?? 0) * 0.85, z = p.z ?? 0;
  GH ??= Object.assign(document.createElement('canvas'), { width: GW * GS, height: GHH * GS });
  const g = GH.getContext('2d')!;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, GH.width, GH.height);
  g.setTransform(GS, 0, 0, GS, GOX * GS, GOY * GS);
  g.lineJoin = 'round'; g.lineCap = 'round';
  const fill = '#e4f5ff', edge = '#7fbfee', inner = '#bfe4fb';
  const lunge = p.anim === 'attack' ? Math.sin(clamp(t / 0.5) * Math.PI) : 0, mv = p.anim === 'run' ? 1 : p.anim === 'walk' ? 0.5 : 0.15;
  const st = 1 + lunge * 0.3 + (p.anim === 'run' ? 0.12 : 0), w = (i: number) => Math.sin(t * (4 + mv * 5) + i * 1.3) * (1.5 + mv * 2);
  g.translate(lunge * 12, 0);
  const sft = (pts: number[], f: string, lw = 2.2) => { smooth(g, pts); g.fillStyle = f; g.fill(); g.strokeStyle = edge; g.lineWidth = lw; g.stroke(); };
  if (p.away) {
    sft([-11, -30, 0, -34, 11, -30, 12, -14, 7 + w(0), -4, 2, -9 + w(1), -4 + w(2), -2, -8, -10 + w(3), -12, -14], fill);
    for (const s of [-1, 1]) sft([s * 4, -42, s * 9, -54, s * 11, -40], fill, 2);
    g.beginPath(); g.ellipse(0, -40, 10.5, 9.5, 0, 0, 7); g.fillStyle = fill; g.fill(); g.strokeStyle = edge; g.lineWidth = 2.2; g.stroke();
  } else {
    // body tapering into a wispy tail, ragged hem instead of legs
    sft([-30 * st + w(0), -19 + w(1) * 0.6, -18 * st, -27, -2, -30, 12 * st, -27, 15 * st, -17, 11 * st, -9 + w(2), 5 * st, -14, 0, -6 + w(3), -6 * st, -13, -12 * st, -7 + w(4), -19 * st, -14], fill);
    smooth(g, [-14 * st, -24, -2, -26.5, 8 * st, -24, 2, -20, -8 * st, -19.5]); g.fillStyle = inner; g.fill();
    const hx = 17 * st, hy = -33 + w(5) * 0.3;
    for (const s of [-1, 1]) sft([hx - 2 + s * 4, hy - 6, hx - 2 + s * 6 - lunge * 4, hy - 19, hx + 3 + s * 6, hy - 5], fill, 2);
    g.beginPath(); g.ellipse(hx, hy, 10.5, 9.5, 0, 0, 7); g.fillStyle = fill; g.fill(); g.strokeStyle = edge; g.lineWidth = 2.2; g.stroke();
    g.beginPath(); g.ellipse(hx + 9, hy + 3, 6.5, 4.2, 0, 0, 7); g.fillStyle = fill; g.fill(); g.stroke();
    if (lunge > 0.1 || p.anim === 'run') { const m = Math.max(lunge, 0.35); smooth(g, [hx + 4, hy + 5, hx + 14, hy + 5, hx + 11, hy + 6 + m * 9, hx + 6, hy + 6 + m * 7]); g.fillStyle = '#3f6fa8'; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.5; g.stroke(); }
    dot(g, hx + 14.5, hy + 1.4, 1.8, '#3f6fa8');
    for (const ex of [hx - 1, hx + 6]) {
      g.beginPath(); g.ellipse(ex, hy - 2.5, 2.7, lunge > 0.1 ? 2.4 : 3.3, 0, 0, 7); g.fillStyle = '#2f5a96'; g.fill();
      dot(g, ex + 0.7, hy - 3.2, 1, '#ffffff');
      if (lunge > 0.1) line(g, [ex - 3.4, hy - 7.5, ex + 2.8, hy - 5.2], '#2f5a96', 1.6);
    }
  }
  const bobY = -9 - z + Math.sin(t * 2.6) * 2.5;
  ctx.save();
  ctx.scale(p.facing, 1);
  ctx.globalAlpha *= 0.3 * fade; ell(ctx, 0, 1, 20, 5); ctx.fillStyle = '#9fdcff'; ctx.fill(); ctx.globalAlpha /= 0.3 * fade;
  glow(ctx, 2, -24 + bobY, 40, '#9fdcff', 0.4 * fade);
  ctx.globalAlpha *= 0.82 * fade;
  ctx.drawImage(GH, -GOX, -GOY + bobY, GW, GHH);
  ctx.globalAlpha /= 0.82 * fade;
  // frost motes
  for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1; ctx.save(); ctx.globalAlpha *= (1 - k) * fade; star(ctx, -22 - k * 16 + lunge * 30 * (i % 2), -22 + bobY + (i - 1.5) * 7 + Math.sin(k * 6 + i) * 3, 2.2 + (i % 2), k * 3); ctx.fillStyle = '#f4fbff'; ctx.fill(); ctx.restore(); }
  ctx.restore();
}

// ----------------------------------------------------------------- trike ----
function wheel(ctx: Ctx, x: number, y: number, r: number, rot: number, far = false) {
  dot(ctx, x, y, r, far ? '#2a242c' : '#3a323a'); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  dot(ctx, x, y, r * 0.66, far ? '#c9c4bc' : '#f4efe4');
  for (let i = 0; i < 4; i++) { const a = rot + (i * Math.PI) / 4; line(ctx, [x - Math.cos(a) * r * 0.64, y - Math.sin(a) * r * 0.64, x + Math.cos(a) * r * 0.64, y + Math.sin(a) * r * 0.64], '#9a948c', 1.1); }
  dot(ctx, x, y, r * 0.2, '#d8392f');
}
function drawTrike(ctx: Ctx, p: CreaturePose) {
  const t = p.animT, sp = p.anim === 'run' ? 1.6 : p.anim === 'walk' ? 1 : 0, rot = t * (5 + 6 * p.speed) * sp, red = '#d8392f', redD = '#a92a2b';
  ctx.translate(0, -(p.z ?? 0));
  ctx.save(); ctx.globalAlpha *= 0.25; ell(ctx, 0, 1, 24, 5); ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.restore();
  ctx.scale(p.facing, 1);
  ctx.translate(0, -1); ctx.rotate(Math.sin(t * 5.3) * 0.035 * sp); ctx.translate(0, 1);
  if (p.away) { // seen from behind: two small wheels, the seat, the bars above
    limb(ctx, 0, -27, 0, -14, 3.4, redD, 0, OUT, 1.8);
    ell(ctx, 0, -13, 3.2, 11.5); fs(ctx, '#3a323a', 2);
    limb(ctx, -13, -31, 13, -31, 3.4, '#c9ced8', 0, OUT, 1.8);
    for (const s of [-1, 1]) { rr(ctx, s * 13 - 3, -33.5, 6, 5, 2); fs(ctx, '#2c2a33', 1.6); for (const d of [-1.5, 1.5]) line(ctx, [s * 15, -30, s * 16 + d, -24 + Math.sin(t * 9 + d) * 1.5 * sp], d < 0 ? '#f4c551' : '#3f8fe0', 1.3); }
    limb(ctx, -13, -8, 13, -8, 3.6, red, 0, OUT, 1.8);
    for (const s of [-1, 1]) { ell(ctx, s * 14, -7, 3.4, 7); fs(ctx, '#3a323a', 2); ell(ctx, s * 14, -7, 1.6, 4.6); ctx.fillStyle = '#f4efe4'; ctx.fill(); }
    ell(ctx, 0, -20, 9, 5.5); fs(ctx, red, 2.2); ell(ctx, 0, -21.5, 6, 2.6); ctx.fillStyle = '#ee6a55'; ctx.fill();
    return;
  }
  wheel(ctx, -11, -8, 6.5, rot * 1.7, true);
  // frame: back axle up to the head tube, fork down to the front hub
  limb(ctx, -14, -7, 9, -25, 4.2, red, -5, OUT, 2);
  limb(ctx, 10, -29, 13, -11, 3.6, redD, 0, OUT, 2);
  wheel(ctx, 13, -11, 11, rot);
  { const cxp = 13 + Math.cos(rot) * 5.5, cyp = -11 + Math.sin(rot) * 5.5; line(ctx, [13, -11, cxp, cyp], OUT, 2.4); rr(ctx, cxp - 3.4, cyp - 1.5, 6.8, 3, 1); fs(ctx, '#f4efe4', 1.4); }
  wheel(ctx, -15, -6.5, 6.5, rot * 1.7);
  // step plate, seat, bars with tassels, bell
  ell(ctx, -6, -21.5, 8.5, 4.2); fs(ctx, red, 2.2); ell(ctx, -6.5, -22.6, 5.5, 1.9); ctx.fillStyle = '#ee6a55'; ctx.fill();
  limb(ctx, -6, -18, -5, -13, 3, redD, 0, OUT, 1.6);
  limb(ctx, 9.5, -30, 4, -33.5, 3.2, '#c9ced8', 0, OUT, 1.8);
  rr(ctx, -1, -36.5, 7, 5.4, 2.4); fs(ctx, '#2c2a33', 1.6);
  for (const d of [-1.6, 0, 1.6]) line(ctx, [0, -32, -2 + d - sp * 3, -25 + Math.sin(t * 9 + d) * 1.6 * sp], d === 0 ? '#fbf8f0' : d < 0 ? '#f4c551' : '#3f8fe0', 1.3);
  dot(ctx, 9.5, -31.5, 2.6, '#f4c551'); ctx.strokeStyle = OUT; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(9.5, -31.5, 2.6, 0, 7); ctx.stroke();
  if (sp > 1) for (let i = 0; i < 3; i++) { const k = (t * 3 + i / 3) % 1; ctx.save(); ctx.globalAlpha *= 1 - k; line(ctx, [-26 - k * 14, -8 - i * 9, -34 - k * 14, -8 - i * 9], '#fff8e0', 1.6); ctx.restore(); }
}

// ------------------------------------------------------------------- cat ----
// dark plum-grey with a pale rim instead of the usual brown outline, so it still reads in an unlit room
const CAT = '#3d384c', CATL = '#7a7296', CATO = '#a49cc4';
function catHead(ctx: Ctx, x: number, y: number, eyes: 'open' | 'wide' | 'shut' | 'dizzy' | 'slit' | 'none', mouth: boolean, t: number, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  for (const s of [-1, 1]) { smooth(ctx, [s * 2.4 - 1, -4.5, s * 6.6 - 1, -14, s * 8, -3]); fs(ctx, CAT, 1.9, CATO); if (eyes !== 'none') { smooth(ctx, [s * 4 - 0.6, -5.5, s * 6.2 - 0.6, -10.6, s * 6.8, -5]); ctx.fillStyle = '#b86a7a'; ctx.fill(); } }
  ell(ctx, 0, 0, 8.6, 7.4); fs(ctx, CAT, 2.1, CATO);
  ctx.beginPath(); ctx.arc(-1, -1, 6.6, Math.PI * 1.1, Math.PI * 1.55); ctx.strokeStyle = CATL; ctx.lineWidth = 1.3; ctx.stroke();
  if (eyes !== 'none') {
    for (const ex of [-2.2, 4.4]) {
      if (eyes === 'shut') { ctx.beginPath(); ctx.arc(ex, -0.4, 2.1, 0.2, Math.PI - 0.2); ctx.strokeStyle = '#ffe24a'; ctx.lineWidth = 1.4; ctx.stroke(); }
      else if (eyes === 'dizzy') { ctx.beginPath(); for (let a = 0; a < 9; a += 0.4) ctx.lineTo(ex + Math.cos(a + t * 9) * a * 0.27, -0.8 + Math.sin(a + t * 9) * a * 0.27); ctx.strokeStyle = '#ffe24a'; ctx.lineWidth = 1.1; ctx.stroke(); }
      else { ell(ctx, ex, -0.8, 2.9, eyes === 'slit' ? 2.2 : 3.1); ctx.fillStyle = '#ffe24a'; ctx.fill(); ell(ctx, ex + 0.3, -0.8, eyes === 'wide' ? 2 : 0.8, eyes === 'wide' ? 2.3 : 2.4); ctx.fillStyle = '#120f18'; ctx.fill(); dot(ctx, ex + 1.1, -1.9, 0.6, '#fff'); }
    }
    dot(ctx, 3.4, 2.6, 0.9, '#e88aa0');
    if (mouth) { smooth(ctx, [1.4, 3.6, 5.6, 3.6, 3.5, 7]); ctx.fillStyle = '#b8405a'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(1.8, 3.6, 1, 1.6); ctx.fillRect(4.4, 3.6, 1, 1.6); }
    for (const s of [-1, 1]) for (const d of [-0.5, 1]) line(ctx, [s * 5 + 1, 2.6 + d, s * 11.5 + 1, 2 + d * 2.4], '#d8d4e4', 0.8);
  }
  ctx.restore();
}
function catTail(ctx: Ctx, pts: number[]) {
  for (const [lw, c] of [[5.6, CATO], [3.4, CAT]] as Array<[number, string]>) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); }
}
const catLeg = (ctx: Ctx, x: number, y: number, a: number, L: number, far = false) => { const fx = x + Math.sin(a) * L, fy = y + Math.cos(a) * L; limb(ctx, x, y, fx, fy, 3.6, far ? '#2e2a3a' : CAT, 0, far ? '#7a7296' : CATO, 1.7); ell(ctx, fx + 1.2, fy, 2.8, 1.7); fs(ctx, far ? '#2e2a3a' : CAT, 1.5, far ? '#7a7296' : CATO); };
const catShadow = (ctx: Ctx, rx: number) => { ctx.save(); ctx.globalAlpha *= 0.25; ell(ctx, 0, 1, rx, 4); ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.restore(); };

function drawCat(ctx: Ctx, p: CreaturePose) {
  const t = p.animT, z = p.z ?? 0, face = p.away ? 'none' : null;
  if (p.anim !== 'attack') { ctx.save(); ctx.translate(0, -z); catShadow(ctx, p.anim === 'idle' ? 11 : 16); ctx.restore(); }
  ctx.translate(0, -z); ctx.scale(p.facing, 1);
  switch (p.anim) {
    case 'sleep': {
      const br = Math.sin(t * 1.8) * 0.5;
      ell(ctx, 0, -7, 13.5, 7.6 + br); fs(ctx, CAT, 2.2, CATO);
      ctx.beginPath(); ctx.arc(0, -7, 10, Math.PI * 1.15, Math.PI * 1.7); ctx.strokeStyle = CATL; ctx.lineWidth = 1.4; ctx.stroke();
      catHead(ctx, 8, -6, 'shut', false, t, 0.25);
      catTail(ctx, [-12, -4, -8, 3, 6, 3, 13, -2]);
      for (let i = 0; i < 2; i++) { const k = (t * 0.5 + i * 0.5) % 1; ctx.save(); ctx.globalAlpha *= 1 - k; ctx.fillStyle = '#e8e4f4'; ctx.font = `bold ${6 + k * 4}px sans-serif`; ctx.scale(p.facing, 1); ctx.fillText('z', p.facing * (12 + k * 8) - 2, -18 - k * 12); ctx.restore(); }
      break;
    }
    case 'stunned': {
      catTail(ctx, [-14, -4, -22, -3, -24, -9, -20, -12]);
      ell(ctx, 0, -5.5, 15, 5.5); fs(ctx, CAT, 2.2, CATO);
      for (const [x, a] of [[-8, 3.4], [-3, 2.9], [5, 3.3], [10, 2.8]] as Array<[number, number]>) catLeg(ctx, x, -8, a + Math.sin(t * 9 + x) * 0.2, 9);
      catHead(ctx, 15, -6, 'dizzy', true, t, 0.5);
      for (let i = 0; i < 3; i++) { const a = t * 4 + (i * TAU) / 3; star(ctx, 14 + Math.cos(a) * 12, -22 + Math.sin(a) * 4, 3.4, a); fs(ctx, '#ffd24d', 1.3); }
      break;
    }
    case 'alert': { // crouched, rear up and wiggling, eyes locked on
      const wg = Math.sin(t * 19) * 1.6;
      catTail(ctx, [-12 + wg, -17, -20 + wg, -20, -22, -12 + Math.sin(t * 8) * 3, -27, -9 + Math.sin(t * 8) * 4]);
      catLeg(ctx, -9 + wg, -13, 0.25, 12, true); catLeg(ctx, 8, -6, 0.9, 6, true);
      ctx.save(); ctx.translate(0, -11); ctx.rotate(0.3); ell(ctx, wg * 0.5, 0, 14.5, 6.4); fs(ctx, CAT, 2.2, CATO); ctx.restore();
      catLeg(ctx, -11 + wg, -12, 0.1, 11.5); catLeg(ctx, 9, -6, 1.1, 7);
      catHead(ctx, 16, -8.5, face ?? 'wide', false, t, 0.12);
      break;
    }
    case 'attack': { // pounce: z comes from the engine, the body stretches along the arc
      ctx.save(); ctx.translate(0, z); catShadow(ctx, 15 - Math.min(6, z * 0.1)); ctx.restore();
      const k = clamp(t / 0.6), tilt = -0.45 + k * 0.9;
      ctx.translate(0, -12); ctx.rotate(tilt);
      catTail(ctx, [-16, 0, -24, 2, -28, -4, -32, 0]);
      catLeg(ctx, -12, 2, -1.2, 11, true); catLeg(ctx, 12, 1, 1.45, 12, true);
      ell(ctx, 0, 0, 18, 5.6); fs(ctx, CAT, 2.2, CATO);
      catLeg(ctx, -13, 3, -1.0, 11); catLeg(ctx, 13, 3, 1.25, 12.5);
      for (const [x, y] of [[24.5, 6.5], [23.5, 2]]) for (const d of [-1.4, 0, 1.4]) line(ctx, [x, y + d, x + 3.4, y + d * 1.6 + 0.6], '#fff', 0.9); // claws out
      catHead(ctx, 19, -5, face ?? 'slit', true, t, -0.1);
      break;
    }
    case 'walk': case 'run': {
      const run = p.anim === 'run', ph = t * (run ? 15 : 7.5) * (0.5 + 0.5 * p.speed), st = run ? 1 + Math.sin(ph) * 0.14 : 1, by = run ? -15 - Math.abs(Math.sin(ph)) * 3 : -12.5 - Math.abs(Math.sin(ph)) * 0.6, A = run ? 0.9 : 0.45;
      catTail(ctx, run ? [-15 * st, by - 1, -24, by - 2, -28, by - 8, -33, by - 6 + Math.sin(ph) * 2] : [-14, by - 1, -22, by - 3, -19, by - 15, -25, by - 19 + Math.sin(t * 3) * 1.5]);
      const LL = -by - 4;
      catLeg(ctx, -10 * st, by + 3, Math.sin(ph + 1) * A, LL, true); catLeg(ctx, 10 * st, by + 3, Math.sin(ph + (run ? 0.6 : 4.1)) * A, LL, true);
      ell(ctx, 0, by, 15.5 * st, run ? 5.8 : 6.2); fs(ctx, CAT, 2.2, CATO);
      ctx.beginPath(); ctx.ellipse(0, by, 12 * st, 4, 0, Math.PI * 1.1, Math.PI * 1.75); ctx.strokeStyle = CATL; ctx.lineWidth = 1.3; ctx.stroke();
      catLeg(ctx, -11 * st, by + 3, Math.sin(ph + (run ? 0.4 : Math.PI)) * A, LL); catLeg(ctx, 11 * st, by + 3, Math.sin(ph + (run ? 1 : 1 + Math.PI)) * A, LL);
      catHead(ctx, 17 * st, by - (run ? 4 : 3), face ?? (run ? 'slit' : 'open'), false, t, run ? -0.05 : 0.08); // prowling: head low and level
      break;
    }
    default: { // sitting upright, tail curled round the paws, slow blink
      const sw = Math.sin(t * 1.6);
      if (p.away) catTail(ctx, [0, -3, 10, 2, 16, -4 + sw * 2, 13, -12 + sw * 3]);
      smooth(ctx, [-8.5, 0, -9.5, -11, -4, -22, 4, -22, 8.5, -11, 8.5, 0]); fs(ctx, CAT, 2.2, CATO);
      ctx.beginPath(); ctx.arc(-1, -10, 8, Math.PI * 0.95, Math.PI * 1.4); ctx.strokeStyle = CATL; ctx.lineWidth = 1.4; ctx.stroke();
      if (!p.away) { for (const x of [1.5, 6]) { limb(ctx, x, -12, x + 0.5, -2, 3.4, CAT, 0, CATO, 1.6); ell(ctx, x + 1.2, -1.4, 2.8, 1.8); fs(ctx, CAT, 1.5, CATO); } catTail(ctx, [-8, -3, -14, 3, 2, 5, 9 + sw, 0.5]); }
      catHead(ctx, p.away ? 0 : 2.5, -27, face ?? (t % 4.2 < 0.16 ? 'shut' : 'open'), false, t, sw * 0.04);
    }
  }
}

/** Anchor: between the feet / under the body. `latched` (impostor) is drawn at Santa's anchor with Santa's facing. */
export function drawCreature(ctx: Ctx, p: CreaturePose): void {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  switch (p.kind) {
    case 'husky': drawHusky(ctx, p); break;
    case 'puppy': drawPuppy(ctx, p); break;
    case 'impostor': drawImpostor(ctx, p); break;
    case 'scissorman': drawScissorman(ctx, p); break;
    case 'ghostdog': drawGhostdog(ctx, p); break;
    case 'trike': drawTrike(ctx, p); break;
    case 'cat': drawCat(ctx, p); break;
  }
  ctx.restore();
}
