import { OUT } from './palette';

export type Ctx = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
/** Default outline width in world units. */
export const LW = 2.6;

/** Deterministic 0..1 hash of up to three numbers. */
export function hash(a: number, b = 0, c = 0): number {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function strSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => t * t * (3 - 2 * t);

function hex(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const mixCache = new Map<string, string>();
export function mix(a: string, b: string, t: number): string {
  const k = a + b + t;
  let r = mixCache.get(k);
  if (r) return r;
  const A = hex(a), B = hex(b);
  r = '#' + [0, 1, 2].map((i) => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0')).join('');
  mixCache.set(k, r);
  return r;
}
export const dark = (c: string, k = 0.2) => mix(c, '#2a1612', k);
export const light = (c: string, k = 0.2) => mix(c, '#fff6e0', k);

export function ell(ctx: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU);
}

/** Fill then stroke the current path in the storybook style. */
export function fs(ctx: Ctx, fill: string | null, lw = LW, stroke: string = OUT) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}

export function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function poly(ctx: Ctx, pts: number[], closed = true) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  if (closed) ctx.closePath();
}

/** Smooth closed/open curve through points (quadratic through midpoints). */
export function smooth(ctx: Ctx, pts: number[], closed = true) {
  const n = pts.length / 2;
  ctx.beginPath();
  if (closed) {
    const mx = (pts[0] + pts[2 * n - 2]) / 2, my = (pts[1] + pts[2 * n - 1]) / 2;
    ctx.moveTo(mx, my);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      ctx.quadraticCurveTo(pts[2 * i], pts[2 * i + 1], (pts[2 * i] + pts[2 * j]) / 2, (pts[2 * i + 1] + pts[2 * j + 1]) / 2);
    }
    ctx.closePath();
  } else {
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 1; i < n - 1; i++) {
      ctx.quadraticCurveTo(pts[2 * i], pts[2 * i + 1], (pts[2 * i] + pts[2 * i + 2]) / 2, (pts[2 * i + 1] + pts[2 * i + 3]) / 2);
    }
    ctx.lineTo(pts[2 * n - 2], pts[2 * n - 1]);
  }
}

/** Slightly wobbly hand-drawn rounded rectangle. */
export function wob(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, seed = 1, amt = 1.1) {
  const R = rng(seed * 7919 + 13);
  const j = () => (R() - 0.5) * 2 * amt;
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r + j(), y + j());
  ctx.quadraticCurveTo(x + w / 2, y + j() * 1.4, x + w - r + j(), y + j());
  ctx.quadraticCurveTo(x + w + j() * 0.5, y + j() * 0.5, x + w + j(), y + r + j());
  ctx.quadraticCurveTo(x + w + j() * 1.4, y + h / 2, x + w + j(), y + h - r + j());
  ctx.quadraticCurveTo(x + w + j() * 0.5, y + h + j() * 0.5, x + w - r + j(), y + h + j());
  ctx.quadraticCurveTo(x + w / 2, y + h + j() * 1.4, x + r + j(), y + h + j());
  ctx.quadraticCurveTo(x + j() * 0.5, y + h + j() * 0.5, x + j(), y + h - r + j());
  ctx.quadraticCurveTo(x + j() * 1.4, y + h / 2, x + j(), y + r + j());
  ctx.quadraticCurveTo(x + j() * 0.5, y + j() * 0.5, x + r, y);
  ctx.closePath();
}

/** Thick outlined line: arms, legs, tails. Optional bend (perpendicular offset of the mid point). */
export function limb(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, w: number, color: string, bend = 0, out: string = OUT, lw = LW) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const l = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / l) * bend, cy = my + (dx / l) * bend;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2);
  if (lw > 0) { ctx.strokeStyle = out; ctx.lineWidth = w + lw * 2; ctx.stroke(); }
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}

export function line(ctx: Ctx, pts: number[], color: string = OUT, lw = 1.6) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}

export function dot(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = color; ctx.fill();
}

/** Four-point sparkle. */
export function sparkle(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = color; ctx.fill();
}

export function star(ctx: Ctx, x: number, y: number, r: number, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath();
}

export function heart(ctx: Ctx, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.7, y - s * 1.1, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
  ctx.closePath();
}

export function mk(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

const sprites = new Map<string, HTMLCanvasElement>();
/** Pixels per world unit used for cached sprites. */
export const SPRITE_SCALE = 2;

/**
 * Cached sprite covering world rect (x0,y0)-(x0+w,y0+h); `draw` paints in
 * world units. Returns the canvas; blit with `blit`.
 */
export function sprite(key: string, x0: number, y0: number, w: number, h: number, draw: (ctx: Ctx) => void): HTMLCanvasElement {
  let c = sprites.get(key);
  if (!c) {
    c = mk(w * SPRITE_SCALE, h * SPRITE_SCALE);
    const g = c.getContext('2d')!;
    g.scale(SPRITE_SCALE, SPRITE_SCALE);
    g.translate(-x0, -y0);
    g.lineJoin = 'round'; g.lineCap = 'round';
    draw(g);
    sprites.set(key, c);
  }
  return c;
}
export function blit(ctx: Ctx, c: HTMLCanvasElement, x0: number, y0: number) {
  ctx.drawImage(c, x0, y0, c.width / SPRITE_SCALE, c.height / SPRITE_SCALE);
}

/** Soft round glow sprite (radial gradient baked once per colour). */
export function glow(ctx: Ctx, x: number, y: number, r: number, color: string, alpha = 1) {
  const c = sprite('glow' + color, -32, -32, 64, 64, (g) => {
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 32);
    gr.addColorStop(0, color);
    const [r, gg, b] = hex(color);
    gr.addColorStop(0.5, `rgba(${r},${gg},${b},0.35)`);
    gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.globalAlpha = 0.9;
    g.fillStyle = gr;
    g.fillRect(-32, -32, 64, 64);
  });
  const a = ctx.globalAlpha;
  ctx.globalAlpha = a * alpha;
  ctx.drawImage(c, x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = a;
}
