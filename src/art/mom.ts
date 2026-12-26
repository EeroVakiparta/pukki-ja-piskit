// The easter-egg mum. She has her OWN adult rig: tall (about 4.5 heads), long
// legs, small head, hourglass figure in a sleek satin wrap robe. Santa stays
// short and round: the contrast is the joke. Anchor between the feet, drawn
// facing right. The robe is always closed; nothing explicit.
import type { CountryId, MomPose } from '../types';
import { OUT } from './palette';
import { type Ctx, dark, dot, ell, fs, heart, light, limb, line, rr, smooth, star } from './helpers';

/** Anchor (floor) to the top of her head, in world units. Hair/bun adds up to 8 more. */
export const MOM_H = 118;

type Look = { robe: string; trim: string; belt: string; hair: string; slip: string; slipper: string };
const SKIN = '#f3c9a2', SKIN_D = '#d79c7c', LIP = '#cf2b45';
const LOOK: Record<CountryId, Look> = {
  usa: { robe: '#ee86b4', trim: '#fff3f6', belt: '#c95a8c', hair: '#7a4a2e', slip: '#fff3f6', slipper: '#f6b8d2' },
  finland: { robe: '#fbf6ea', trim: '#2f4f8f', belt: '#c8473d', hair: '#e6c67a', slip: '#dfe6f4', slipper: '#b9b4ac' },
  switzerland: { robe: '#c4302b', trim: '#fff8ea', belt: '#8e1f1c', hair: '#6e4024', slip: '#fff8ea', slipper: '#7d7870' },
  japan: { robe: '#2f3f7a', trim: '#dfe6f6', belt: '#c8473d', hair: '#241c24', slip: '#f2c6d2', slipper: '#c8473d' },
  vietnam: { robe: '#c2a8e6', trim: '#f7e9ff', belt: '#9a7cc8', hair: '#1e161e', slip: '#bfe8d0', slipper: '#3f8f8a' },
};

function pattern(ctx: Ctx, c: CountryId, L: Look) {
  switch (c) {
    case 'finland': ctx.fillStyle = L.trim; for (let y = -91; y < -42; y += 10) ctx.fillRect(-22, y, 44, 4.6); break;
    case 'japan':
      ctx.strokeStyle = L.trim; ctx.lineWidth = 1.2;
      for (let y = -88; y < -44; y += 9) for (let x = -12 + ((y / 9) & 1) * 5; x < 16; x += 10) { ctx.beginPath(); ctx.moveTo(x - 1.8, y); ctx.lineTo(x + 1.8, y); ctx.moveTo(x, y - 1.8); ctx.lineTo(x, y + 1.8); ctx.stroke(); }
      break;
    case 'vietnam': for (const [x, y] of [[-8, -86], [11, -80], [-10, -62], [9, -56], [-2, -50], [-11, -48]]) { dot(ctx, x, y, 1.9, '#f7d0ea'); dot(ctx, x, y, 0.8, '#f28ab0'); } break;
    case 'switzerland': ctx.fillStyle = dark(L.robe, 0.16); ctx.fillRect(-20, -70, 40, 2); break;
  }
  // satin sheen
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.moveTo(8, -62); ctx.quadraticCurveTo(13, -56, 10, -46); ctx.lineTo(7, -46); ctx.quadraticCurveTo(10.5, -55, 6, -61); ctx.fill();
  ctx.fillStyle = 'rgba(50,16,40,0.14)'; ctx.fillRect(-22, -96, 9.5, 56);
}

function slipper(ctx: Ctx, c: CountryId, L: Look, fx: number, fy: number, rot = 0) {
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(rot);
  if (c === 'finland') { // woolly ankle sock
    smooth(ctx, [-4, -9, 4, -9, 4.5, -4.5, 9.5, -3.6, 10, 0, -4.5, 0]); fs(ctx, L.slipper, 2);
    line(ctx, [-3.6, -6.6, 4, -6.6], '#c8473d', 1.8);
  } else {
    smooth(ctx, [-5, -4.2, 1, -6.4, 8, -5, 11, -2.2, 9.8, 0, -5, 0]); fs(ctx, L.slipper, 2);
    if (c === 'usa') { dot(ctx, 7, -5.6, 2.6, '#fff3f6'); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(7, -5.6, 2.6, 0, 7); ctx.stroke(); }
    else line(ctx, [0, -5.6, 4.5, -1], dark(L.slipper, 0.3), 1.4);
  }
  ctx.restore();
}

/** A long bare leg from the hip to the foot: thigh, knee, calf, slim ankle. */
function leg(ctx: Ctx, c: CountryId, L: Look, hx: number, hy: number, fx: number, fy: number, rot = 0) {
  const ax = fx, ay = fy - 4, ux = ax - hx, uy = ay - hy, l = Math.hypot(ux, uy) || 1, nx = -uy / l, ny = ux / l;
  const P = (k: number, w: number, o = 0): [number, number, number, number] => [hx + ux * k + nx * (w + o), hy + uy * k + ny * (w + o), hx + ux * k - nx * (w - o), hy + uy * k - ny * (w - o)];
  const a = P(0, 6.4), b = P(0.3, 5.2), k = P(0.5, 3.6), d = P(0.68, 4.3, -0.8), e = P(1, 2.2);
  smooth(ctx, [a[0], a[1], b[0], b[1], k[0], k[1], d[0], d[1], e[0], e[1], e[2], e[3], d[2], d[3], k[2], k[3], b[2], b[3], a[2], a[3]]); fs(ctx, SKIN, 2.2);
  slipper(ctx, c, L, fx, fy, rot);
}

function arm(ctx: Ctx, L: Look, sx: number, sy: number, hx: number, hy: number, bend: number, point = false) {
  limb(ctx, sx, sy, hx, hy, 6.6, L.robe, bend);
  const ux = hx - sx, uy = hy - sy, l = Math.hypot(ux, uy) || 1;
  const bx = (-uy / l) * bend * 0.3, by = (ux / l) * bend * 0.3;
  limb(ctx, sx + ux * 0.8 + bx, sy + uy * 0.8 + by, sx + ux * 0.9 + bx * 0.4, sy + uy * 0.9 + by * 0.4, 7, L.trim, 0, OUT, 2);
  ell(ctx, hx, hy, 3.5, 3.4); fs(ctx, SKIN, 2);
  if (point) limb(ctx, hx + (ux / l) * 2, hy + (uy / l) * 2, hx + (ux / l) * 8, hy + (uy / l) * 8, 2.4, SKIN, 0, OUT, 1.6);
}

function mug(ctx: Ctx, x: number, y: number, t: number) {
  rr(ctx, x - 4.4, y - 5.4, 8.8, 9.6, 2.2); fs(ctx, '#c8362f', 2);
  ctx.beginPath(); ctx.arc(x + 5.2, y - 0.5, 3, -1.3, 1.3); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
  dot(ctx, x - 1, y - 1, 1.4, '#fff8ea');
  for (let i = 0; i < 2; i++) { const k = (t * 0.6 + i * 0.5) % 1; ctx.globalAlpha = (1 - k) * 0.7; line(ctx, [x - 2 + i * 4, y - 7 - k * 8, x - 3.5 + i * 4, y - 10 - k * 8, x - 1 + i * 4, y - 13 - k * 8], '#fff', 1.3); }
  ctx.globalAlpha = 1;
}

/** Torso in the wrap robe: shoulders -92, bust -84, waist -74, hips -60, hem -44 (mid-thigh). */
function body(ctx: Ctx, c: CountryId, L: Look, back: boolean, flap: number, slip = false) {
  const hem = -44;
  // plain slip edge just under the hem
  smooth(ctx, [-13.5 - flap * 0.8, hem - 5, 13.5, hem - 5, 13, hem + 2.6, 0, hem + 3.6, -13.5 - flap * 0.8, hem + 2.6]); fs(ctx, L.slip, 1.8);
  const path = () => smooth(ctx, [-10.5, -92, 0, -94.5, 10.5, -92, 15, -84, 7.6, -74, 15.5, -60, 14 + flap * 0.3, hem, 0, hem + 1, -14.5 - flap, hem - Math.abs(flap) * 0.3, -15.5, -60, -7.6, -74, -11.5, -84]);
  path(); ctx.fillStyle = L.robe; ctx.fill();
  ctx.save(); path(); ctx.clip(); pattern(ctx, c, L);
  if (!back) { ctx.strokeStyle = 'rgba(50,16,40,0.26)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(6.5, -86, 8, 0.12 * Math.PI, 0.82 * Math.PI); ctx.stroke(); }
  ctx.restore();
  path(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.stroke();
  if (!back) {
    // V neckline of the wrap, collar piping crossing to the belt
    smooth(ctx, [-4, -93.5, 8.5, -93.5, 4.4, -78.5]); fs(ctx, SKIN, 1.5);
    line(ctx, [4.2, -85, 4.5, -80], SKIN_D, 1.4);
    limb(ctx, -6, -93.5, 5, -74.5, 3, L.trim, -3, OUT, 1.8);
    limb(ctx, 9.5, -93.5, 5, -77.5, 3, L.trim, 2.2, OUT, 1.8);
    if (c === 'switzerland') for (const [x, y] of [[-4.6, -88.5], [-1, -81.5], [8.8, -87]]) { ctx.save(); star(ctx, x, y, 2.1); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); dot(ctx, x, y, 0.7, '#f4c551'); }
    limb(ctx, -7.6, -74, 7.8, -74, 3.6, L.belt, 1.2, OUT, 1.8);
    ell(ctx, 4.4, -73.6, 2.6, 2.4); fs(ctx, L.belt, 1.6);
    limb(ctx, 3.6, -72, 1.6, -63, 2.2, L.belt, 1, OUT, 1.5);
    limb(ctx, 5.6, -72, 8.2, -64, 2.2, L.belt, -1, OUT, 1.5);
    if (slip) { // the robe has slid off the back shoulder: bare shoulder and the slip's strap
      ell(ctx, -9.6, -90.5, 4.6, 3.8); fs(ctx, SKIN, 1.8);
      line(ctx, [-8.4, -94, -7.6, -87.5], L.slip, 1.8);
      limb(ctx, -14, -86.5, -4.5, -88, 3, L.trim, -1.2, OUT, 1.8);
    }
  } else {
    limb(ctx, -7, -93, 8, -93, 3, L.trim, 1.6, OUT, 1.8);
    limb(ctx, -7.6, -74, 7.8, -74, 3.6, L.belt, 1.2, OUT, 1.8);
  }
}

type Eyes = 'open' | 'shut' | 'happy' | 'wide' | 'dizzy' | 'sleepy' | 'wink';
type Mouth = 'smile' | 'o' | 'grin' | 'pout';

function hairBack(ctx: Ctx, c: CountryId, L: Look, sw: number) {
  switch (c) {
    case 'usa': // long glossy waves
      smooth(ctx, [-3, -117, -11, -112, -13 + sw * 0.3, -101, -10 + sw, -91, -14.5 + sw, -81, -8 + sw, -74, -3, -83, -5.5, -93, -2, -104]); fs(ctx, L.hair, 2.2);
      line(ctx, [-9, -108, -8.5 + sw * 0.6, -95, -11 + sw, -84], light(L.hair, 0.4), 1.4);
      break;
    case 'finland': // top bun, soft nape
      ell(ctx, -4, -120.5, 6.4, 5.4); fs(ctx, L.hair, 2.2); line(ctx, [-7.5, -122, -1.5, -119], dark(L.hair, 0.25), 1.2);
      smooth(ctx, [-4, -116, -10, -110, -9, -100, -4, -98, -2, -106]); fs(ctx, L.hair, 2.2);
      break;
    case 'switzerland': // long braid over the back shoulder
      smooth(ctx, [-4, -116, -10, -110, -9, -101, -4, -99, -2, -106]); fs(ctx, L.hair, 2.2);
      for (let i = 0; i < 6; i++) { ell(ctx, -10 + sw * i * 0.25, -100 + i * 5.6, 3.8 - i * 0.2, 3.7); fs(ctx, L.hair, 1.8); }
      dot(ctx, -10 + sw * 1.5, -66.5, 1.9, '#c8362f');
      break;
    case 'japan': // sleek chin-length bob
      smooth(ctx, [-4, -117, -11.5, -110, -11.5, -99, -6, -95.5, -1, -98, -2, -106]); fs(ctx, L.hair, 2.2);
      break;
    default: // vietnam: long straight hair down the back
      smooth(ctx, [-4, -117, -11, -110, -13 + sw * 0.6, -90, -13.5 + sw * 1.5, -69, -6 + sw * 1.5, -66.5, -4, -90, -2, -104]); fs(ctx, L.hair, 2.2);
      line(ctx, [-9.5, -104, -10 + sw, -78], light(L.hair, 0.3), 1.2);
  }
}

function head(ctx: Ctx, c: CountryId, L: Look, eyes0: Eyes, mouth: Mouth, t: number, sw: number, blush: number) {
  hairBack(ctx, c, L, sw);
  limb(ctx, 0.6, -93, 1.2, -98.5, 4.6, SKIN, 0, OUT, 2); // neck
  // adult face: cheekbone and a defined jaw running to a small chin
  smooth(ctx, [-6.5, -108, -3, -115.5, 5, -116.5, 10.5, -111.5, 11, -105, 9, -99.5, 4.8, -95.4, -0.5, -96.8, -5.5, -102]); fs(ctx, SKIN, 2.2);
  // hair over the crown, side-swept
  const fringe = c === 'japan' ? [-7.2, -106, -7.8, -113.5, -2, -118.5, 6, -118.6, 11.6, -113, 11.4, -110, 4, -111.4, -2.5, -111.4, -4, -107] : [-7.2, -106, -7.8, -113.5, -2, -118.5, 6, -118.6, 11.6, -113, 11.2, -110.4, 6.5, -114, 0, -113.2, -3.6, -108.4];
  smooth(ctx, fringe); fs(ctx, L.hair, 2.2);
  line(ctx, [-3.5, -116, 3, -117.2], light(L.hair, 0.38), 1.3);
  if (c === 'usa') { limb(ctx, -6.4, -113.4, 7.6, -117.4, 2.4, '#f29ac0', -3.4, OUT, 1.2); ctx.save(); ctx.translate(-0.5, -121); ctx.rotate(0.15); rr(ctx, -3.6, -2.3, 7.2, 4.6, 2); fs(ctx, '#f6b8d2', 1.5); ctx.restore(); smooth(ctx, [9, -114, 12.6, -110, 12.4, -101, 10.6, -106]); fs(ctx, L.hair, 1.8); }
  if (c === 'japan' || c === 'vietnam') { smooth(ctx, [8.6, -114, 12.4, -110.5, 12.2, c === 'vietnam' ? -93 : -98.5, 10.4, -104]); fs(ctx, L.hair, 1.8); }
  if (c === 'japan') { rr(ctx, 4, -116.6, 6, 2.8, 1.2); fs(ctx, '#e0506a', 1.2); }
  if (c === 'finland') { line(ctx, [11, -112, 12.6, -106, 11.6, -100.5], L.hair, 1.9); line(ctx, [-6.4, -106, -7.6, -98], L.hair, 1.7); }
  if (c === 'switzerland') { smooth(ctx, [9, -114, 12.4, -110.5, 12, -103.5, 10.4, -107]); fs(ctx, L.hair, 1.8); }
  // eyes: small, almond, set high, with a winged upper lash
  const brow = dark(L.hair, 0.3);
  for (const x of [3.8, 8.9]) {
    const y = -107.2, e: Eyes = eyes0 === 'wink' ? (x > 6 ? 'happy' : 'open') : eyes0;
    const lift = e === 'wide' ? 1.6 : 0;
    line(ctx, [x - 2.2, y - 3.6 - lift, x + 0.4, y - 4.7 - lift, x + 2.4, y - 4 - lift], brow, 1.1);
    if (e === 'open') {
      ctx.globalAlpha *= 0.45; line(ctx, [x - 1.8, y - 1.5, x + 0.2, y - 2.5, x + 2.2, y - 1.7], '#8a5aa8', 1.5); ctx.globalAlpha /= 0.45;
      dot(ctx, x + 0.3, y + 0.5, 1.25, OUT); dot(ctx, x + 0.7, y + 0.1, 0.45, '#fff');
      line(ctx, [x - 2, y + 0.3, x, y - 1.3, x + 2, y - 0.4, x + 3.6, y - 2], OUT, 1.3);
    } else if (e === 'shut' || e === 'sleepy') line(ctx, [x - 2, y - 0.4, x, y + 0.9, x + 2, y - 0.2, x + 3.4, y + 0.7], OUT, 1.3);
    else if (e === 'happy') line(ctx, [x - 2, y + 0.6, x, y - 1.2, x + 2, y + 0.4, x + 3.5, y - 0.9], OUT, 1.4);
    else if (e === 'wide') { ell(ctx, x + 0.2, y, 2.1, 2.4); fs(ctx, '#fff', 1.2); dot(ctx, x + 0.6, y + 0.2, 1.1, OUT); line(ctx, [x + 1.6, y - 2, x + 3.4, y - 3.4], OUT, 1.1); }
    else { ctx.beginPath(); for (let a = 0; a < 9; a += 0.4) { const r = a * 0.27; ctx.lineTo(x + Math.cos(a + t * 9) * r, y + Math.sin(a + t * 9) * r); } ctx.strokeStyle = OUT; ctx.lineWidth = 1.1; ctx.stroke(); }
  }
  line(ctx, [9.7, -104.6, 10.7, -102.6, 9.5, -102.2], SKIN_D, 1.1); // nose
  ctx.globalAlpha *= 0.5; line(ctx, [9.9, -101.4, 7.8, -98.6], SKIN_D, 1.2); ctx.globalAlpha /= 0.5; // cheekbone
  if (blush > 0) { ctx.globalAlpha *= 0.35 * blush; ell(ctx, 7.2, -102, 2.8, 1.3, -0.3); ctx.fillStyle = '#e8707a'; ctx.fill(); ctx.globalAlpha /= 0.35 * blush; }
  // lipstick
  if (mouth === 'smile') { ctx.beginPath(); ctx.moveTo(3.8, -100.2); ctx.quadraticCurveTo(6.6, -99.4, 9.6, -100.7); ctx.quadraticCurveTo(6.9, -96.7, 3.8, -100.2); ctx.closePath(); fs(ctx, LIP, 1.1); }
  else if (mouth === 'o') { ell(ctx, 7, -99, 1.8, 2.2); fs(ctx, '#7a2030', 1.8, LIP); }
  else if (mouth === 'pout') { ell(ctx, 8.4, -99.5, 1.6, 1.8); fs(ctx, LIP, 1.1); }
  else { ctx.beginPath(); ctx.moveTo(3.4, -100.7); ctx.quadraticCurveTo(6.6, -94.6, 10, -101.1); ctx.closePath(); fs(ctx, '#7a2030', 1.9, LIP); ctx.fillStyle = '#fff'; ctx.fillRect(5, -100.4, 3.6, 1.2); }
}

function headBack(ctx: Ctx, c: CountryId, L: Look, sw: number) {
  limb(ctx, 0, -93, 0, -98.5, 4.6, SKIN, 0, OUT, 2);
  ell(ctx, 0, -106.5, 9.6, 10.6); fs(ctx, SKIN, 2.2);
  switch (c) {
    case 'usa':
      smooth(ctx, [-10.4, -106, -10, -114.5, 0, -118.8, 10, -114.5, 10.4, -106, 12.5, -94, 9, -78, 0, -75, -9, -78, -12.5, -94]); fs(ctx, L.hair, 2.2);
      line(ctx, [-4.5, -104, -6, -84], light(L.hair, 0.4), 1.4); line(ctx, [4, -104, 5.5, -84], light(L.hair, 0.4), 1.4);
      limb(ctx, -9, -113.4, 9, -113.4, 2.4, '#f29ac0', 2.4, OUT, 1.2);
      break;
    case 'finland':
      smooth(ctx, [-10.4, -104, -10, -114.5, 0, -118.8, 10, -114.5, 10.4, -104, 6, -97, -6, -97]); fs(ctx, L.hair, 2.2);
      ell(ctx, 0, -121, 6.4, 5.4); fs(ctx, L.hair, 2.2);
      break;
    case 'switzerland':
      smooth(ctx, [-10.4, -104, -10, -114.5, 0, -118.8, 10, -114.5, 10.4, -104, 6, -97, -6, -97]); fs(ctx, L.hair, 2.2);
      for (let i = 0; i < 6; i++) { ell(ctx, sw * i * 0.25, -96 + i * 5.6, 3.8 - i * 0.2, 3.7); fs(ctx, L.hair, 1.8); }
      dot(ctx, sw * 1.5, -62.5, 1.9, '#c8362f');
      break;
    case 'japan':
      smooth(ctx, [-10.6, -106, -10, -114.5, 0, -118.8, 10, -114.5, 10.6, -106, 11.6, -98, 7, -95, -7, -95, -11.6, -98]); fs(ctx, L.hair, 2.2);
      rr(ctx, 3, -113, 6, 2.8, 1.2); fs(ctx, '#e0506a', 1.2);
      break;
    default:
      smooth(ctx, [-10.4, -106, -10, -114.5, 0, -118.8, 10, -114.5, 10.4, -106, 10 + sw, -68, 0 + sw, -65.5, -10 + sw, -68]); fs(ctx, L.hair, 2.2);
      line(ctx, [-3, -108, -3.5 + sw, -72], light(L.hair, 0.3), 1.2); line(ctx, [4, -108, 4 + sw, -72], light(L.hair, 0.3), 1.2);
  }
}

function bubble(ctx: Ctx, kind: 'alert' | 'hearts', y: number, t: number) {
  if (kind === 'alert') {
    const k = Math.min(1, t * 8), s = 1 + Math.sin(t * 12) * 0.05;
    ctx.save(); ctx.translate(0, y); ctx.scale(k * s, k * s);
    smooth(ctx, [-9, -22, 9, -22, 11, -6, 3, -3, 0, 3, -3, -3, -11, -6]); fs(ctx, '#fff8ea', 2.4);
    limb(ctx, 0, -19, 0, -11, 3.6, '#e0392f', 0, OUT, 0); dot(ctx, 0, -6.5, 2, '#e0392f');
    ctx.restore();
  } else {
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.7 + i / 3) % 1;
      ctx.save(); ctx.globalAlpha *= Math.min(1, (1 - k) * 2.2);
      ctx.translate(Math.sin(k * 6 + i * 2) * 7 + (i - 1) * 7, y - k * 24);
      heart(ctx, 0, 0, 3.4 + (1 - k) * 2.2); fs(ctx, '#f2557a', 1.8);
      ctx.restore();
    }
  }
}

export function drawMom(ctx: Ctx, p: MomPose): void {
  const t = p.animT, c = p.country, L = LOOK[c];
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  if (p.anim === 'hug') { hug(ctx, p, L); if (p.bubble) bubble(ctx, p.bubble, -MOM_H - 12, t); ctx.restore(); return; }

  let bob = 0, lean = 0, dx = 0, sy = 1, flap = 0, tilt = 0, sw = 0, blush = 0;
  let fF = 5, fB = -5, liftF = 0, liftB = 0;
  let hF: [number, number] = [13, -61], hB: [number, number] = [-12, -61], bendF = 2, bendB = -2, point = false;
  let eyes: Eyes = t % 3.1 < 0.12 ? 'shut' : 'open', mouth: Mouth = 'smile';
  let holdMug = false, stars = false, slip = false, kiss = -1;

  switch (p.anim) {
    case 'idle': {
      // 7 s loop: hand on hip, a wink, then her head sinks as she nods off and jerks back up
      const u = t % 7;
      bob = Math.sin(t * 1.9) * 0.8; sy = 1 + Math.sin(t * 1.9) * 0.008;
      const nod = u > 3.2 ? Math.min(1, (u - 3.2) / 2.6) : 0, snap = u > 6.2 ? 1 - (u - 6.2) / 0.25 : 1;
      tilt = nod * 0.4 * Math.max(0, Math.min(1, snap)); lean = tilt * 0.08 - 0.02;
      eyes = nod > 0.25 && u < 6.3 ? 'sleepy' : u > 6.3 && u < 6.7 ? 'wide' : u > 2.2 && u < 2.9 ? 'wink' : eyes;
      if (c === 'finland') { holdMug = true; const sip = u > 0.6 && u < 1.9 ? Math.sin(((u - 0.6) / 1.3) * Math.PI) : 0; hF = [14 - sip * 3, -70 - sip * 26 + nod * 4]; bendF = 5; if (sip > 0.6) { mouth = 'pout'; eyes = 'shut'; } hB = [-9, -63]; bendB = -9; }
      else { hF = [10.5, -63 + nod]; bendF = 10; hB = [-12.5, -62]; bendB = -2; }
      break;
    }
    case 'spot': {
      if (t < 0.6) { // startled hop, hands up beside her face
        const k = Math.sin(Math.min(1, t / 0.32) * Math.PI);
        bob = -9 * k; liftF = 5 * k; liftB = 5 * k; hF = [20, -103]; hB = [-11, -101]; bendF = -8; bendB = 7;
        eyes = 'wide'; mouth = 'o'; blush = 1; flap = 2 * k;
      } else if (t < 1.4) { // blows him a kiss, other hand on her hip
        const k = Math.min(1, (t - 0.6) / 0.8), e = k * k * (3 - 2 * k);
        hF = [13 + 15 * e, -98 + 8 * e]; bendF = -6; hB = [-9, -63]; bendB = -9; lean = 0.04 - 0.04 * e;
        eyes = 'wink'; mouth = k < 0.6 ? 'pout' : 'smile'; blush = 1; kiss = k;
      } else { // delighted, pointing at him
        bob = -Math.abs(Math.sin(t * 9)) * 2.2; lean = 0.07;
        hF = [38, -90 + Math.sin(t * 14) * 1.2]; bendF = -2; point = true; hB = [-9, -63]; bendB = -9;
        eyes = 'happy'; mouth = 'grin'; blush = 1;
      }
      break;
    }
    case 'chase': {
      const sp = 0.4 + 0.6 * Math.min(1, p.speed), ph = t * (7 + 5 * p.speed);
      fF = 4 + Math.sin(ph) * 14 * sp; fB = -4 - Math.sin(ph) * 14 * sp;
      liftF = Math.max(0, Math.cos(ph)) * 8 * sp; liftB = Math.max(0, -Math.cos(ph)) * 8 * sp;
      bob = -Math.abs(Math.sin(ph)) * 3 * sp; lean = 0.13 + Math.sin(ph) * 0.04; dx = Math.sin(ph) * 1.8; // hip sway
      flap = 3 + Math.sin(ph * 1.3) * 2; sw = 3 + Math.sin(ph) * 2; slip = true;
      hF = [38, -89 + Math.sin(ph * 2) * 2.5]; hB = [34, -80 + Math.cos(ph * 2) * 2.5]; bendF = -3; bendB = 3;
      eyes = 'happy'; mouth = 'grin'; blush = 1;
      break;
    }
    case 'dizzy': {
      lean = Math.sin(t * 5) * 0.12; dx = Math.sin(t * 2.6) * 4; tilt = Math.sin(t * 5 + 1) * 0.22;
      fF = 8 + Math.sin(t * 5) * 3; fB = -8 + Math.sin(t * 5) * 3;
      hF = [25, -68 + Math.sin(t * 7) * 4]; hB = [-23, -69 + Math.cos(t * 7) * 4];
      eyes = 'dizzy'; mouth = 'o'; stars = true; sw = Math.sin(t * 5) * 3;
      break;
    }
  }

  // "Shh!" at a dog: a finger to her lips, the other hand flicking it out of the room.
  if (p.hush !== undefined && p.anim !== 'dizzy') { hF = [6, -98]; bendF = -7; point = true; hB = [-25 + Math.sin(t * 15) * 3, -72]; bendB = 4; mouth = 'pout'; eyes = 'open'; holdMug = false; kiss = -1; }

  ctx.translate(dx, 0);
  ctx.scale(p.facing, sy);
  const SF: [number, number] = [9.5, -89.5], SB: [number, number] = [slip ? -11.5 : -9.5, slip ? -87.5 : -89.5];
  const HIP = -57;
  const tr = () => { ctx.translate(0, bob); ctx.translate(0, -52); ctx.rotate(lean); ctx.translate(0, 52); };

  if (!p.away) {
    ctx.save(); tr(); arm(ctx, L, SB[0], SB[1], hB[0], hB[1], bendB); ctx.restore();
    leg(ctx, c, L, -3.6, HIP + bob, fB, -liftB); leg(ctx, c, L, 3.6, HIP + bob, fF, -liftF);
    tr();
    body(ctx, c, L, false, flap, slip);
    ctx.save(); ctx.translate(1, -96); ctx.rotate(tilt); ctx.translate(-1, 96);
    head(ctx, c, L, eyes, mouth, t, sw, blush);
    ctx.restore();
    arm(ctx, L, SF[0], SF[1], hF[0], hF[1], bendF, point);
    if (holdMug) mug(ctx, hF[0] + 2, hF[1] - 3, t);
    if (kiss > 0.35) { const k = (kiss - 0.35) / 0.65; ctx.globalAlpha *= 1 - k * 0.5; heart(ctx, hF[0] + 8 + k * 16, hF[1] - 4 - k * 9, 3 + k * 2); fs(ctx, '#f2557a', 1.6); ctx.globalAlpha /= 1 - k * 0.5; }
  } else {
    leg(ctx, c, L, -3.6, HIP + bob, fB * 0.6, -liftB); leg(ctx, c, L, 3.6, HIP + bob, fF * 0.6, -liftF);
    tr();
    // from behind the arms reach away from us: keep them close to the body
    const far = p.anim === 'chase' || (p.anim === 'spot' && t >= 1.4);
    arm(ctx, L, SF[0], SF[1], far ? 16 : Math.max(12, hF[0] * 0.5 + 6), far ? -100 : Math.max(-100, hF[1]), bendF);
    arm(ctx, L, SB[0], SB[1], far ? -16 : -13, far ? -100 : Math.max(-100, hB[1]), bendB);
    body(ctx, c, L, true, flap);
    ctx.save(); ctx.translate(0, -96); ctx.rotate(tilt * 0.5); ctx.translate(0, 96);
    headBack(ctx, c, L, sw);
    ctx.restore();
  }
  if (stars) for (let i = 0; i < 3; i++) { const a = t * 4 + (i * Math.PI * 2) / 3; ctx.save(); star(ctx, 1 + Math.cos(a) * 15, -124 + Math.sin(a) * 4.5, 4, a); fs(ctx, '#ffd24d', 1.6); ctx.restore(); }
  ctx.restore();
  // bubbles are not mirrored
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (p.bubble) bubble(ctx, p.bubble, -MOM_H - 12 + (p.anim === 'spot' && t < 0.6 ? -6 : 0), t);
  ctx.restore();
}

/**
 * Hug: drawn at SANTA's anchor with Santa's facing, AFTER Santa. She stands
 * behind him, bends down from her full height, arms over his shoulders and
 * clasped under his beard, cheek on his hat. Her torso stays behind his head
 * (x < -15) so his face is never covered. That is the hold 'hug'; 'arm' has her
 * a step behind him, both hands round his arm, leaning back and heaving; 'piggyback'
 * is the hug with her feet off the floor and her knees up at his sides.
 */
function hug(ctx: Ctx, p: MomPose, L: Look) {
  const t = p.animT, c = p.country;
  const wig = Math.sin(t * 9), sq = Math.sin(t * 4.5) * 0.015;
  ctx.scale(p.facing, 1);
  const hold = p.hold ?? 'hug', up = hold === 'piggyback';
  if (up) ctx.translate(0, -12 + wig * 0.6);
  if (hold === 'arm' && !p.away) {
    const X = -47 - wig * 1.2;
    leg(ctx, c, L, X - 3.6, -55, X + 5, 0, 0); leg(ctx, c, L, X + 3.6, -55, X + 12, 0, 0);
    ctx.translate(X, -56); ctx.rotate(-0.16 - wig * 0.03); ctx.translate(0, 56);
    arm(ctx, L, -9.5, -89.5, 29, -52, 3);
    body(ctx, c, L, false, 2 + wig);
    head(ctx, c, L, 'happy', 'grin', t, 2 + wig, 1);
    arm(ctx, L, 9.5, -89.5, 31, -58, -3);
    return;
  }
  if (p.away) {
    // Santa walks away from us: she is on the camera side, seen from behind, off to one side
    ctx.translate(-25, 8);
    leg(ctx, c, L, -3.6, -57, -7 + wig, 0, 0.1); leg(ctx, c, L, 3.6, -57, 6 - wig, 0, -0.05);
    ctx.translate(0, -52); ctx.rotate(0.2); ctx.translate(0, 52);
    arm(ctx, L, 9.5, -89.5, 30, -66, -6); arm(ctx, L, -9.5, -89.5, 16, -58, 6);
    body(ctx, c, L, true, 1);
    ctx.save(); ctx.translate(0, -96); ctx.rotate(0.2); ctx.translate(0, 96);
    headBack(ctx, c, L, wig);
    ctx.restore();
    return;
  }
  const X = -45, ROT = 0.5;
  if (up) { leg(ctx, c, L, X - 4.6, -55, X + 9 + wig * 2, -16, 0.5); leg(ctx, c, L, X + 2.6, -55, X + 15 - wig * 2, -19, 0.5); }
  else { leg(ctx, c, L, X - 4.6, -55, X - 9 + wig * 0.8, 0, 0.05); leg(ctx, c, L, X + 2.6, -55, X + 1 - wig * 0.8, 0, 0); }
  ctx.save();
  ctx.translate(X, -56); ctx.rotate(ROT); ctx.scale(1 + sq, 1 - sq); ctx.translate(0, 56);
  body(ctx, c, L, false, 3 + wig);
  ctx.restore();
  // head craned forward onto the back of his hat (hat spans y -85..-107)
  ctx.save();
  ctx.translate(-24, -8 + sq * 60); ctx.translate(1, -96); ctx.rotate(0.42); ctx.translate(-1, 96);
  head(ctx, c, L, 'happy', 'grin', t, 2 + wig, 1);
  ctx.restore();
  // arms: down behind his shoulders, forearms round his chest, hands clasped under the beard
  const sx = X + 19, sy = -84;
  ell(ctx, 12.5, -43, 3.5, 3.4); fs(ctx, SKIN, 2);
  limb(ctx, sx, sy, -21, -56, 6.6, L.robe, -3);
  arm(ctx, L, -21, -56, 9, -41.5 + sq * 40, 3);
}
