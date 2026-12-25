// The castle (src/game/castle.ts): the three-headed guard dog, the music boxes, floating
// candles and the stone walls that are painted over the country's own. All our own designs.
import { TILE } from '../types';
import { OUT } from './palette';
import { type Ctx, blit, clamp, dot, ell, fs, glow, hash, lerp, limb, line, poly, rr, smooth, sprite, star } from './helpers';
import { WALL_H } from './walls';

const T = TILE;
const FUR = '#5d4b47', FUR_D = '#43342f', FUR_L = '#8d7667', GOLD = '#e2b24a';
const FONT = '"Baloo 2","Chalkboard SE","Comic Sans MS",system-ui,sans-serif';

// ------------------------------------------------------------ the guard ----

export interface CerberusPose {
  /** Per head, left to right: 0 = up and watching, 1 = down and asleep. */
  down: [number, number, number];
  /** 0 = sitting up, 1 = lying flat. */
  lie: number;
  t: number;
  /** -1..1: where its eyes go (Santa to the left or the right). */
  look: number;
  /** "!" over the heads. */
  alert: boolean;
  /** One head strikes: k 0..1 (pulls back, then shoots out towards dx, dy). */
  snap: { head: number; k: number; dx: number; dy: number } | null;
}

type P2 = [number, number];
const UP: P2[] = [[-50, -72], [0, -94], [50, -72]], DROOP: P2[] = [[-52, -36], [0, -38], [52, -36]], FLAT: P2[] = [[-54, -9], [0, 7], [54, -9]];
const NECK_UP: P2[] = [[-22, -44], [0, -50], [22, -44]], NECK_FLAT: P2[] = [[-28, -18], [0, -16], [28, -18]];
const mixP = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

function head(g: Ctx, x: number, y: number, side: number, down: number, lie: number, look: number, t: number, open: number, i: number) {
  g.save(); g.translate(x, y);
  const tilt = side * (0.16 + 0.2 * down) * (1 - lie * 0.6) + (lie > 0.5 ? side * 0.1 : 0);
  g.rotate(tilt);
  const awake = 1 - down, flop = clamp(down * 1.3, 0, 1);
  // ears: up and sharp when it watches, hanging when it sleeps
  for (const m of [-1, 1]) {
    const ex = m * 12, tipx = m * (16 + 6 * flop), tipy = lerp(-27, -2, flop);
    smooth(g, [ex - 5, -9, tipx, tipy, ex + 5, -7, ex, -4]); fs(g, i === 1 ? FUR_D : FUR, 2.4);
  }
  ell(g, 0, 0, 18, 15.5); fs(g, FUR);
  // brow mark, different on each head
  if (i === 0) { ell(g, -6, -8, 5, 3.4, -0.3); g.fillStyle = FUR_D; g.fill(); } else if (i === 2) { smooth(g, [2, -14, 9, -11, 12, -4, 6, -7]); g.fillStyle = FUR_L; g.fill(); }
  // muzzle, pointing the way this head watches
  const mx = side * 7, my = 7 + open * 2;
  if (open > 0.05) {
    // jaws wide: the strike
    ell(g, mx, my + 6 + open * 7, 11, 6 + open * 5); fs(g, '#7a2c2c', 2.2);
    ell(g, mx, my + 9 + open * 8, 6, 3.4); g.fillStyle = '#e8748a'; g.fill();
    g.fillStyle = '#fff6e0'; for (const k of [-7, -2.5, 2.5, 7]) { poly(g, [mx + k - 2, my + 3, mx + k + 2, my + 3, mx + k, my + 8 + open * 2]); g.fill(); }
  }
  ell(g, mx, my, 12, 8.5); fs(g, FUR_L, 2.4);
  ell(g, mx + side * 2, my - 4, 4.6, 3.3); g.fillStyle = '#2a1a1a'; g.fill();
  if (open <= 0.05) { line(g, [mx - 6, my + 4, mx, my + 6, mx + 6, my + 4], OUT, 1.6); if (down > 0.95 && i === 1) { rr(g, mx - 3, my + 5, 6, 7 + Math.sin(t * 1.6) * 1, 3); fs(g, '#e8748a', 1.6); } }
  // eyes: wide and yellow, half shut while it nods, a line when asleep
  for (const m of [-1, 1]) {
    const exx = m * 7.5 + side * 2.5, ey = -3.5;
    if (awake < 0.12) { line(g, [exx - 3.6, ey, exx, ey + 2.2, exx + 3.6, ey], OUT, 1.8); continue; }
    ell(g, exx, ey, 4.4, 4.4 * clamp(awake * 1.4, 0.3, 1)); fs(g, '#ffd84a', 1.6);
    dot(g, exx + look * 1.8 + side * 0.8, ey + 0.3, 1.9 * clamp(awake + 0.3, 0.5, 1), '#2a1a1a');
    // angry brow
    if (awake > 0.7) line(g, [exx - m * 5.5, ey - 7.5, exx + m * 3.5, ey - 4.5], OUT, 2.2);
    else line(g, [exx - 4.6, ey - 4.4 * awake, exx + 4.6, ey - 4.4 * awake], FUR_D, 3);
  }
  g.restore();
}

/** Anchor: under the body, on the floor. About 2.4 tiles wide with the heads, 1.6 tall sitting. */
export function drawCerberus(ctx: Ctx, p: CerberusPose): void {
  const g = ctx, L = clamp(p.lie, 0, 1), br = Math.sin(p.t * (L > 0.5 ? 1.5 : 2.6)) * (L > 0.5 ? 1.6 : 0.9);
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  // tail
  const wag = Math.sin(p.t * (p.alert ? 13 : 3)) * (L > 0.5 ? 1 : 5);
  limb(g, lerp(30, 40, L), lerp(-22, -10, L), lerp(54, 66, L) + wag, lerp(-50, -12, L), 8, FUR_D, lerp(-10, 6, L));
  // body: sitting up, or flat like a rug
  ell(g, 0, lerp(-27, -14, L) - br * 0.4, lerp(40, 47, L), lerp(27, 17, L) + br * 0.5); fs(g, FUR);
  ell(g, 0, lerp(-22, -11, L), lerp(19, 24, L), lerp(17, 9, L)); g.fillStyle = FUR_L; g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 1;
  // front legs and paws
  for (const m of [-1, 1]) {
    const sx = m * lerp(16, 22, L), px = m * lerp(19, 26, L), py = lerp(-2, 3, L);
    limb(g, sx, lerp(-20, -8, L), px, py - 3, 11, FUR, m * 2);
    ell(g, px, py, 9.5, 5.5); fs(g, FUR_L, 2.2);
    line(g, [px - 3, py - 1, px - 3, py + 3], OUT, 1.2); line(g, [px + 3, py - 1, px + 3, py + 3], OUT, 1.2);
  }
  const at = (i: number): { n: P2; h: P2; open: number } => {
    const d = p.down[i], sway: P2 = [Math.sin(p.t * 1.7 + i * 2.1) * (1 - d) * 2.2, Math.cos(p.t * 2.1 + i) * (1 - d) * 1.4 - br * (1 - L)];
    let h = mixP(mixP(UP[i], DROOP[i], d), FLAT[i], L * (0.35 + 0.65 * d));
    // a head that has lifted while the body still lies: it peers about, low
    if (L > 0.5 && d < 1) h = mixP(FLAT[i], [UP[i][0] * 0.9, -44], (1 - d) * L);
    h = [h[0] + sway[0], h[1] + sway[1]];
    let open = 0;
    if (p.snap && p.snap.head === i) {
      const k = p.snap.k, f = k < 0.62 ? -0.28 * Math.sin((k / 0.62) * Math.PI * 0.5) : -0.28 + 1.28 * Math.sin(((k - 0.62) / 0.38) * Math.PI);
      h = [h[0] + p.snap.dx * 44 * f, h[1] + p.snap.dy * 30 * f + (k >= 0.62 ? 10 : -4)];
      open = k < 0.62 ? k * 0.5 : 1;
    }
    return { n: mixP(NECK_UP[i], NECK_FLAT[i], L), h, open };
  };
  for (const i of [0, 2, 1]) {
    const { n, h, open } = at(i), side = i - 1;
    limb(g, n[0], n[1], h[0], h[1] + 4, 17, FUR, side * -5 * (1 - L));
    // a red collar on every neck
    const cx = lerp(n[0], h[0], 0.42), cy = lerp(n[1], h[1] + 4, 0.42), a = Math.atan2(h[1] + 4 - n[1], h[0] - n[0]) + Math.PI / 2;
    line(g, [cx - Math.cos(a) * 9.5, cy - Math.sin(a) * 9.5, cx + Math.cos(a) * 9.5, cy + Math.sin(a) * 9.5], OUT, 8);
    line(g, [cx - Math.cos(a) * 9, cy - Math.sin(a) * 9, cx + Math.cos(a) * 9, cy + Math.sin(a) * 9], '#b8342e', 4.6);
    dot(g, cx, cy, 2.2, GOLD);
    head(g, h[0], h[1], side, p.down[i], L, p.look, p.t, open, i);
  }
  // one "z" per sleeping head
  g.font = `800 15px ${FONT}`; g.textAlign = 'center'; g.lineJoin = 'round';
  for (let i = 0; i < 3; i++) if (p.down[i] > 0.97) {
    const { h } = at(i);
    for (let j = 0; j < 2; j++) {
      const k = (p.t * 0.55 + i * 0.37 + j * 0.5) % 1;
      g.globalAlpha = Math.sin(k * Math.PI) * 0.95; g.font = `800 ${11 + k * 9}px ${FONT}`;
      const x = h[0] + 10 + k * 14 + Math.sin(k * 6 + i) * 3, y = h[1] - 16 - k * 30;
      g.lineWidth = 3.5; g.strokeStyle = '#2b2440'; g.strokeText('z', x, y); g.fillStyle = '#d8e6ff'; g.fillText('z', x, y);
    }
    g.globalAlpha = 1;
  }
  if (p.alert) {
    const y = lerp(-128, -70, L) - Math.abs(Math.sin(p.t * 9)) * 4;
    ell(g, 0, y, 12, 12); fs(g, '#fff6e0', 2.4);
    g.font = `800 20px ${FONT}`; g.fillStyle = '#d2332f'; g.textBaseline = 'middle'; g.fillText('!', 0, y + 1); g.textBaseline = 'alphabetic';
  }
  g.restore();
}

/** The chain from the ring in the floor to the dog. World coordinates. */
export function drawChain(ctx: Ctx, x0: number, y0: number, x1: number, y1: number): void {
  const g = ctx, n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
  g.save();
  ell(g, x0, y0, 8, 4.5); g.lineWidth = 5.5; g.strokeStyle = OUT; g.stroke(); g.lineWidth = 2.6; g.strokeStyle = '#9aa0ad'; g.stroke();
  for (let i = 1; i <= n; i++) {
    const k = i / (n + 1), x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * 5;
    ell(g, x, y, i % 2 ? 4.6 : 2.6, 2.8); g.lineWidth = 3.4; g.strokeStyle = OUT; g.stroke(); g.lineWidth = 1.4; g.strokeStyle = '#b4bac6'; g.stroke();
  }
  g.restore();
}

// --------------------------------------------------------- music boxes ----

function note(g: Ctx, x: number, y: number, s: number, col: string) {
  g.save(); g.translate(x, y); g.scale(s, s);
  ell(g, 0, 0, 4.2, 3.2, -0.4); fs(g, col, 1.8);
  line(g, [3.6, -1, 3.6, -13], OUT, 3.6); line(g, [3.6, -1, 3.6, -13], col, 1.6);
  smooth(g, [3.6, -13, 9, -10, 8, -5], false); g.lineWidth = 3.6; g.strokeStyle = OUT; g.stroke(); g.lineWidth = 1.6; g.strokeStyle = col; g.stroke();
  g.restore();
}

/** Anchor: middle of its tile, on the floor. `left` 0..1 = how much of the tune is left (0 = silent). */
export function drawMusicBox(ctx: Ctx, harp: boolean, left: number, t: number): void {
  const g = ctx, on = left > 0;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  if (on) glow(g, 0, -34, 58 + Math.sin(t * 5) * 4, harp ? '#ffe9a0' : '#ffd0e8', 0.55);
  if (harp) {
    rr(g, -17, -9, 34, 10, 3); fs(g, '#6a5a72');
    // strings first, then the golden frame over their ends
    for (let i = 0; i < 7; i++) {
      const k = i / 6, x0 = lerp(-10, 13, k), y0 = lerp(-62, -52, k) + Math.sin(k * Math.PI) * 5, x1 = lerp(-10, -1, k), y1 = lerp(-12, -11, k);
      const w = on ? Math.sin(t * 30 + i * 1.9) * 1.6 * Math.sin(((t * 2.2 + i * 0.31) % 1) * Math.PI) : 0;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + w, (y0 + y1) / 2, x1, y1); g.strokeStyle = on ? '#fff6c8' : '#d8cfae'; g.lineWidth = 1.3; g.stroke();
    }
    limb(g, -13, -10, -13, -66, 5.5, GOLD);
    limb(g, -13, -66, 17, -50, 6, GOLD, -9);
    limb(g, 17, -50, -3, -10, 7, '#c8923a', 5);
    ell(g, -13, -68, 5, 5); fs(g, '#f6d77a', 2.2);
  } else {
    // a three-legged stool, the box on it with its lid up
    limb(g, -9, -16, -13, -1, 3.4, '#6a4028'); limb(g, 9, -16, 13, -1, 3.4, '#6a4028'); limb(g, 0, -16, 0, 0, 3.4, '#6a4028');
    rr(g, -17, -21, 34, 6, 2.5); fs(g, '#8a5a34', 2.4);
    poly(g, [-15, -38, 15, -38, 12, -58, -12, -58]); fs(g, '#7a2e3a', 2.4);
    poly(g, [-11, -41, 11, -41, 9, -55, -9, -55]); g.fillStyle = '#c9a0a8'; g.fill();
    rr(g, -16, -40, 32, 19, 3); fs(g, '#a8404e');
    rr(g, -16, -40, 32, 5, 2); g.fillStyle = '#c85a66'; g.fill();
    for (const x of [-11, 11]) dot(g, x, -27, 2, GOLD);
    line(g, [-16, -30, 16, -30], GOLD, 1.6);
    // the little star that turns on its pin
    line(g, [0, -40, 0, -48], OUT, 2);
    g.save(); g.translate(0, -50); g.scale(Math.cos(on ? t * 5 : 0.4), 1); star(g, 0, 0, 6.5); fs(g, '#ffe36a', 1.8); g.restore();
    // crank
    const a = on ? t * 7 : 0.9;
    line(g, [16, -30, 22, -30], OUT, 4); line(g, [22, -30, 22 + Math.cos(a) * 2, -30 + Math.sin(a) * 6], OUT, 4); dot(g, 22 + Math.cos(a) * 2, -30 + Math.sin(a) * 6, 3, GOLD);
  }
  if (on) for (let i = 0; i < 3; i++) {
    const k = (t * 0.6 + i / 3) % 1;
    g.globalAlpha = Math.sin(k * Math.PI);
    note(g, (i - 1) * 16 + Math.sin(k * 5 + i) * 7, -62 - k * 44, 0.9 + k * 0.4, ['#ffe36a', '#ffb0d0', '#bfe6ff'][i]);
  }
  g.globalAlpha = 1;
  g.restore();
}

/** The picture on the USE button, 36 x 36. */
export function noteIcon(g: Ctx): void {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  for (const [x, y] of [[11, 26], [25, 22]]) { ell(g, x, y, 5.4, 4.2, -0.4); fs(g, '#fff6dc', 2.4, '#2b1d2e'); }
  g.strokeStyle = '#2b1d2e'; g.lineWidth = 6.5; g.beginPath(); g.moveTo(15.5, 25); g.lineTo(15.5, 9); g.lineTo(29.5, 5); g.lineTo(29.5, 21); g.stroke();
  g.strokeStyle = '#fff6dc'; g.lineWidth = 3; g.stroke();
  g.restore();
}

/** A candle hanging in the air. Anchor: the floor under it. */
export function drawCandle(ctx: Ctx, t: number, seed: number): void {
  const g = ctx, bob = Math.sin(t * 1.3 + seed * 5) * 5, y = -104 + bob, f = 1 + Math.sin(t * 17 + seed * 9) * 0.12 + Math.sin(t * 7.3 + seed) * 0.1;
  g.save();
  g.globalAlpha = 0.16; ell(g, 0, 0, 9, 3.5); g.fillStyle = '#1a1020'; g.fill(); g.globalAlpha = 1;
  glow(g, 0, y - 12, 34 * f, '#ffd98a', 0.75);
  rr(g, -3.6, y - 6, 7.2, 20, 2.4); fs(g, '#f6ecd6', 2);
  line(g, [-1.4, y - 2, -1.4, y + 6], '#ffffff', 1.4);
  ell(g, 0, y - 12, 3.4 * f, 6.4 * f); g.fillStyle = '#ffb33e'; g.fill();
  ell(g, 0, y - 10.5, 1.7, 3.4 * f); g.fillStyle = '#fff3b8'; g.fill();
  g.restore();
}

// ---------------------------------------------------------- stone walls ----

function stones(g: Ctx, fy: number, fh: number, seed: number) {
  g.fillStyle = '#7d7a86'; g.fillRect(0, fy, T, fh);
  for (let r = 0, y = fy; y < fy + fh; r++, y += 12) {
    const off = r % 2 ? 0 : 16;
    for (let x = -16 + off; x < T; x += 32) {
      const k = hash(seed, r, x);
      g.fillStyle = k < 0.33 ? '#86838f' : k < 0.66 ? '#747180' : '#7d7a86';
      g.fillRect(x + 1, y + 1, 30, 10.4);
      g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(x + 1, y + 1, 30, 1.6);
    }
  }
  g.fillStyle = '#5a5764'; for (let y = fy; y < fy + fh; y += 12) g.fillRect(0, y, T, 1);
}

function faceDecor(g: Ctx, v: number, fy: number) {
  if (v === 1) { // lancet window: night sky and snow
    g.beginPath(); g.moveTo(20, fy + 40); g.lineTo(20, fy + 18); g.quadraticCurveTo(20, fy + 5, 32, fy + 3); g.quadraticCurveTo(44, fy + 5, 44, fy + 18); g.lineTo(44, fy + 40); g.closePath();
    fs(g, '#1c2a55', 3);
    g.save(); g.clip();
    for (const [x, y, r] of [[25, 12, 1.2], [38, 9, 1], [31, 20, 1.4], [40, 26, 1.1], [26, 30, 1.2], [35, 34, 1]]) dot(g, x, fy + y, r, '#f4f8ff');
    dot(g, 37, fy + 15, 4, '#fff3c8');
    g.restore();
    line(g, [32, fy + 4, 32, fy + 40], '#3a3644', 2); line(g, [20, fy + 22, 44, fy + 22], '#3a3644', 2);
    rr(g, 16, fy + 40, 32, 4.5, 2); fs(g, '#f4f8ff', 1.8);
  } else if (v === 2) { // a suit of armour on a little plinth
    rr(g, 20, fy + 42, 24, 5, 2); fs(g, '#55525e', 2);
    limb(g, 27, fy + 30, 27, fy + 42, 6, '#aab0bd'); limb(g, 37, fy + 30, 37, fy + 42, 6, '#aab0bd');
    rr(g, 22, fy + 14, 20, 18, 5); fs(g, '#bcc2ce', 2.4);
    line(g, [32, fy + 15, 32, fy + 31], '#8a90a0', 1.4);
    limb(g, 22, fy + 17, 17, fy + 29, 5, '#aab0bd'); limb(g, 42, fy + 17, 46, fy + 27, 5, '#aab0bd');
    ell(g, 32, fy + 9, 7.5, 7.5); fs(g, '#c8ced9', 2.4);
    line(g, [27, fy + 9, 37, fy + 9], OUT, 2.2); line(g, [32, fy + 9, 32, fy + 15], OUT, 1.4);
    smooth(g, [32, fy + 1.5, 37, fy - 3, 40, fy + 3], false); g.strokeStyle = '#c23a32'; g.lineWidth = 3; g.stroke();
    line(g, [47, fy + 2, 47, fy + 44], '#6a4028', 2.6); poly(g, [47, fy - 6, 50, fy + 3, 44, fy + 3]); fs(g, '#c8ced9', 1.6);
  } else if (v === 3) { // a plain banner: a snowflake, no crest
    line(g, [16, fy + 5, 48, fy + 5], '#6a4028', 3);
    poly(g, [19, fy + 5, 45, fy + 5, 45, fy + 36, 32, fy + 30, 19, fy + 36]); fs(g, '#7a2e4e', 2.4);
    g.strokeStyle = GOLD; g.lineWidth = 1.8;
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; g.beginPath(); g.moveTo(32 - Math.cos(a) * 7, fy + 18 - Math.sin(a) * 7); g.lineTo(32 + Math.cos(a) * 7, fy + 18 + Math.sin(a) * 7); g.stroke(); }
    line(g, [19, fy + 9, 45, fy + 9], GOLD, 1.6);
  } else if (v === 4) { // torch in an iron ring
    line(g, [32, fy + 36, 32, fy + 18], '#6a4028', 4.4); line(g, [26, fy + 26, 38, fy + 26], '#3a3644', 3);
    glow(g, 32, fy + 12, 22, '#ffc060', 0.8);
    smooth(g, [32, fy + 2, 38, fy + 12, 32, fy + 19, 26, fy + 12]); fs(g, '#ffb33e', 1.8);
    smooth(g, [32, fy + 8, 35, fy + 13, 32, fy + 17, 29, fy + 13]); g.fillStyle = '#fff3b8'; g.fill();
  }
}

function wallSprite(mask: number, v: number, seed: number) {
  return sprite(`castle_wall_${mask}_${v}_${seed}`, -3, -WALL_H - 3, T + 6, T + WALL_H + 6, (g) => {
    const n = !!(mask & 1), e = !!(mask & 2), s = !!(mask & 4), w = !!(mask & 8), top = -WALL_H, bot = T - WALL_H;
    g.fillStyle = '#4a4855'; g.fillRect(0, top, T, T);
    g.fillStyle = '#5c5a68';
    const ix0 = w ? 0 : 5, ix1 = e ? T : T - 5, iy0 = n ? top : top + 5, iy1 = s ? bot : bot - 5;
    g.fillRect(ix0, iy0, ix1 - ix0, iy1 - iy0);
    // flagstones on the top of the wall
    g.fillStyle = 'rgba(30,26,40,0.35)'; g.fillRect(ix0, top + 20 + (seed % 3) * 6, ix1 - ix0, 1); g.fillRect(16 + (seed % 2) * 22, iy0, 1, iy1 - iy0);
    if (!s) {
      g.save(); g.beginPath(); g.rect(0, bot, T, WALL_H); g.clip();
      stones(g, bot, WALL_H, seed);
      faceDecor(g, v, bot);
      const gr = g.createLinearGradient(0, bot, 0, bot + 10); gr.addColorStop(0, 'rgba(20,14,30,0.4)'); gr.addColorStop(1, 'rgba(20,14,30,0)');
      g.fillStyle = gr; g.fillRect(0, bot, T, 10);
      g.fillStyle = 'rgba(20,14,30,0.22)'; g.fillRect(0, T - 5, T, 5);
      g.restore();
    } else if (v === 1) {
      const vert = n; g.fillStyle = OUT; if (vert) g.fillRect(T / 2 - 6, top + 8, 12, T - 16); else g.fillRect(8, top + T / 2 - 6, T - 16, 12);
      g.fillStyle = '#6f8fc8'; if (vert) g.fillRect(T / 2 - 3.5, top + 10.5, 7, T - 21); else g.fillRect(10.5, top + T / 2 - 3.5, T - 21, 7);
    }
    g.strokeStyle = OUT; g.lineWidth = 2.6; g.lineCap = 'round';
    const L = (x1: number, y1: number, x2: number, y2: number) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    if (!n) L(0, top, T, top);
    if (!w) L(0, top, 0, s ? bot : T);
    if (!e) L(T, top, T, s ? bot : T);
    if (!s) { L(0, bot, T, bot); L(0, T, T, T); }
  });
}

/** A stone wall tile, to paint over the country's wall. Anchor: top-left of the tile. */
export function drawCastleWall(ctx: Ctx, tx: number, ty: number, nb: { n: boolean; e: boolean; s: boolean; w: boolean; window: boolean }): void {
  const mask = (nb.n ? 1 : 0) | (nb.e ? 2 : 0) | (nb.s ? 4 : 0) | (nb.w ? 8 : 0);
  let v = 0;
  if (nb.window) v = 1;
  else if (!nb.s && nb.e && nb.w) { const k = hash(tx * 3 + 1, ty * 7 + 2); v = (tx + ty) % 3 === 0 ? (k < 0.4 ? 2 : k < 0.7 ? 3 : 4) : 0; }
  blit(ctx, wallSprite(mask, v, (tx * 7 + ty * 13) % 4), -3, -WALL_H - 3);
}
