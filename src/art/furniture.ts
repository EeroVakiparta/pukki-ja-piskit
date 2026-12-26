import { ENTRY, PLATFORM_Z, TILE, type CountryId, type FurnitureDef } from '../types';
import { COUNTRY, type CountryPal, OUT } from './palette';
import { type Ctx, blit, dark, dot, ell, fs, glow, hash, heart, light, limb, line, rng, rr, smooth, sparkle, sprite, star, wob } from './helpers';

import { box, floorShadow } from './fbase';
import { armourStand, stoneLantern } from './nightingale';
import { altar, altarAnim, bathtub, bathtubAnim, bench, carvedSofa, cow, cowAnim, entry, entryAnim, hay, laundry, laundryAnim, piano, scooter, stove, stoveAnim, watertank } from './furniture2';

const T = TILE;
const TOP_M = 116; // how far a sprite may reach above its footprint

// ------------------------------------------------------------ fireplace ----
function fireplace(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number, v: number) {
  if (v !== ENTRY.fireplace) { entry(g, v, c, P, W, D); return; }
  const brick: Record<CountryId, [string, string]> = {
    usa: ['#b5523c', '#8c3a2c'], finland: ['#f1ece2', '#cfc8ba'], switzerland: ['#9a9aa2', '#76767f'],
    japan: ['#5a5560', '#403c46'], vietnam: ['#d9814a', '#b0602f'],
  };
  const [b1, b2] = brick[c];
  const x0 = 6, x1 = W - 6, bot = D - 4, topY = -26;
  floorShadow(g, 2, D - 10, W - 4, 12);
  // chimney breast
  wob(g, 24, -70, W - 48, 48, 3, 5, 0.8); fs(g, b1);
  g.save(); wob(g, 24, -70, W - 48, 48, 3, 5, 0.8); g.clip();
  for (let r = 0; r < 5; r++) for (let i = -1; i < 6; i++) { g.strokeStyle = b2; g.lineWidth = 1.4; g.strokeRect(24 + i * 18 + (r % 2) * 9, -70 + r * 10, 18, 10); }
  g.restore();
  // surround
  wob(g, x0, topY, x1 - x0, bot - topY, 4, 2, 0.9); fs(g, b1);
  g.save(); wob(g, x0, topY, x1 - x0, bot - topY, 4, 2, 0.9); g.clip();
  for (let r = 0; r < 9; r++) for (let i = -1; i < 8; i++) { g.strokeStyle = b2; g.lineWidth = 1.4; g.strokeRect(x0 + i * 20 + (r % 2) * 10, topY + r * 10, 20, 10); }
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x0, topY, 6, bot - topY);
  g.restore();
  // opening
  g.beginPath(); g.moveTo(36, bot); g.lineTo(36, 22); g.quadraticCurveTo(36, 4, W / 2, 4); g.quadraticCurveTo(W - 36, 4, W - 36, 22); g.lineTo(W - 36, bot); g.closePath();
  fs(g, '#2a1512', 3);
  g.fillStyle = '#4a2418'; g.beginPath(); g.moveTo(42, bot - 1); g.lineTo(42, 26); g.quadraticCurveTo(44, 12, W / 2, 11); g.quadraticCurveTo(W - 44, 12, W - 42, 26); g.lineTo(W - 42, bot - 1); g.closePath(); g.fill();
  // logs
  limb(g, W / 2 - 18, bot - 6, W / 2 + 16, bot - 9, 7, '#7a4a2a'); limb(g, W / 2 - 14, bot - 11, W / 2 + 19, bot - 5, 6, '#8f5a34');
  // mantel
  wob(g, x0 - 5, topY - 9, x1 - x0 + 10, 11, 3, 9, 0.6); fs(g, c === 'finland' ? '#d1a468' : P.furn);
  line(g, [x0, topY - 6, x1, topY - 6], c === 'finland' ? '#e6c088' : P.furnL, 1.6);
  // garland
  g.strokeStyle = '#2f6b3f'; g.lineWidth = 6; g.beginPath();
  for (let i = 0; i < 3; i++) { const a = x0 + (i * (x1 - x0)) / 3, bb = a + (x1 - x0) / 3; g.moveTo(a, topY + 1); g.quadraticCurveTo((a + bb) / 2, topY + 13, bb, topY + 1); }
  g.stroke();
  g.strokeStyle = '#3f8a52'; g.lineWidth = 2; g.stroke();
  for (let i = 0; i <= 3; i++) { const a = x0 + (i * (x1 - x0)) / 3; dot(g, a, topY + 2, 3.2, '#d8392f'); g.strokeStyle = OUT; g.lineWidth = 1.2; g.beginPath(); g.arc(a, topY + 2, 3.2, 0, 7); g.stroke(); }
  // stockings
  const stocking = (x: number, col: string) => {
    smooth(g, [x - 4, topY + 4, x + 4, topY + 4, x + 4.5, topY + 16, x + 10, topY + 19, x + 9, topY + 25, x - 4, topY + 24]); fs(g, col, 2);
    rr(g, x - 5.5, topY + 2, 11, 5.5, 2); fs(g, '#fff7e8', 1.8);
  };
  stocking(19, '#d8392f'); stocking(W - 26, '#2f7d4a');
  if (c === 'japan') { // iron kettle on the mantel
    ell(g, W / 2, topY - 15, 9, 7); fs(g, '#2e2a30', 2); line(g, [W / 2 - 7, topY - 20, W / 2, topY - 27, W / 2 + 7, topY - 20], OUT, 1.8);
  } else { // candles
    for (const x of [W / 2 - 14, W / 2 + 14]) { rr(g, x - 2.5, topY - 21, 5, 12, 1.5); fs(g, '#fff7e8', 1.6); }
    star(g, W / 2, topY - 17, 6); fs(g, '#f4c551', 1.6);
  }
}
function fireplaceAnim(ctx: Ctx, W: number, D: number, t: number) {
  const bot = D - 4, cx = W / 2;
  glow(ctx, cx, bot - 12, 62 + Math.sin(t * 9) * 4, '#ff9a3c', 0.5 + Math.sin(t * 13) * 0.06);
  const flame = (x: number, h: number, w: number, col: string, ph: number) => {
    const s = Math.sin(t * 9 + ph) * 3, s2 = Math.sin(t * 13 + ph * 2) * 2;
    smooth(ctx, [x - w, bot - 8, x - w * 0.7 + s2, bot - 8 - h * 0.5, x + s, bot - 8 - h, x + w * 0.7 + s2, bot - 8 - h * 0.45, x + w, bot - 8, x, bot - 4]);
    ctx.fillStyle = col; ctx.fill();
  };
  flame(cx - 9, 22, 8, '#f2622a', 0); flame(cx + 9, 19, 8, '#f2622a', 2); flame(cx, 30, 11, '#f58a2c', 1);
  flame(cx, 19, 6.5, '#ffd24d', 3); flame(cx - 7, 11, 4, '#ffd24d', 4);
  // sparks
  for (let i = 0; i < 3; i++) { const k = (t * 0.9 + i / 3) % 1; ctx.globalAlpha = 1 - k; dot(ctx, cx + Math.sin(i * 9 + t) * 12, bot - 30 - k * 22, 1.3, '#ffe08a'); }
  ctx.globalAlpha = 1;
}

// ----------------------------------------------------------------- tree ----
const LIGHT_COLS = ['#ffe36a', '#ff6a5a', '#6ad0ff', '#8aff8a', '#ff9af0'];
function treeLights(W: number): Array<[number, number]> {
  const R = rng(4242), pts: Array<[number, number]> = [];
  for (let i = 0; i < 16; i++) {
    const k = i / 15; // 0 top .. 1 bottom
    pts.push([W / 2 + (R() * 2 - 1) * (6 + k * 40), -128 + k * 118 + R() * 5]);
  }
  return pts;
}
/** part: 0 = whole tree, 1 = skirt and tub only, 2 = trunk and branches without baubles and star. */
function tree(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number, _v = 0, part = 0) {
  const cx = W / 2, base = D - 22;
  if (part !== 2) {
  // skirt
  ell(g, cx, base + 6, 50, 17); fs(g, c === 'japan' ? '#f1e8d2' : c === 'vietnam' ? '#f6d04d' : '#c23a32', 2.4);
  ell(g, cx, base + 6, 40, 12); g.strokeStyle = c === 'japan' ? '#c8473d' : '#fbf3e3'; g.lineWidth = 2; g.stroke();
  // tub
  if (c === 'vietnam') { for (const s2 of [-1, 1]) limb(g, cx, base - 10, cx + s2 * 16, base + 6, 4, '#2f7d4a'); }
  else { smooth(g, [cx - 15, base - 12, cx + 15, base - 12, cx + 12, base + 8, cx - 12, base + 8]); fs(g, P.furn);
  line(g, [cx - 13, base - 4, cx + 13, base - 4], P.furnD, 1.8); }
  }
  if (part === 1) return;
  limb(g, cx, base - 12, cx, base - 26, 8, '#7a4a2a');
  const tiers: Array<[number, number, number]> = [[base - 14, 52, 48], [base - 44, 43, 44], [base - 74, 33, 40], [base - 102, 22, 36]];
  const green = c === 'vietnam' ? '#2f9460' : c === 'finland' ? '#2c6b4a' : c === 'japan' ? '#2f7a55' : '#2a7445', greenL = light(green, 0.22), greenD = dark(green, 0.25);
  for (const [y, half, h] of tiers) {
    const pts = [cx, y - h - 6, cx + half * 0.55, y - h * 0.4, cx + half, y];
    for (let i = 3; i >= -3; i--) pts.push(cx + (i / 3.5) * half * 0.86, y + (Math.abs(i) % 2 ? 7 : 2));
    pts.push(cx - half, y, cx - half * 0.55, y - h * 0.4);
    smooth(g, pts); fs(g, green);
    smooth(g, [cx - half * 0.5, y - h * 0.35, cx - half * 0.15, y - h * 0.75, cx - half * 0.1, y - h * 0.3]); g.fillStyle = greenL; g.fill();
    smooth(g, [cx + half * 0.25, y - 2, cx + half * 0.8, y - 3, cx + half * 0.5, y - h * 0.3]); g.fillStyle = greenD; g.fill();
  }
  // garland
  g.strokeStyle = c === 'japan' ? '#f6efe0' : '#f4c551'; g.lineWidth = 2.6;
  for (const [y, half] of tiers) { g.beginPath(); g.moveTo(cx - half * 0.8, y - 16); g.quadraticCurveTo(cx, y + 2, cx + half * 0.8, y - 20); g.stroke(); }
  if (c === 'vietnam') { // fat shiny tinsel
    for (const [y, half] of tiers) { g.beginPath(); g.moveTo(cx - half * 0.85, y - 24); g.quadraticCurveTo(cx, y - 6, cx + half * 0.85, y - 10); g.setLineDash([2.5, 3]); g.strokeStyle = '#e8eef6'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#e0332c'; g.lineWidth = 2.4; g.stroke(); g.setLineDash([]); }
  }
  if (part === 2) return;
  for (const bb of treeBaubles(c, cx, base)) baubleDraw(g, bb);
  treeStar(g, c, cx, base - 146);
}
const TREE_TIERS = (base: number): Array<[number, number, number]> => [[base - 14, 52, 48], [base - 44, 43, 44], [base - 74, 33, 40], [base - 102, 22, 36]];
type Bauble = { x: number; y: number; col: string; heart: boolean };
function treeBaubles(c: CountryId, cx: number, base: number): Bauble[] {
  const R = rng(99), out: Bauble[] = [];
  const cols = c === 'japan' ? ['#f6efe0', '#d9503f', '#f4c551'] : c === 'finland' ? ['#d8392f', '#f6efe0', '#f4c551'] : c === 'switzerland' ? ['#d8392f', '#f6efe0', '#d8392f'] : ['#d8392f', '#3f8fe0', '#f4c551', '#c050c8'];
  for (const [y, half, h] of TREE_TIERS(base)) for (let i = 0; i < 4; i++) {
    const x = cx + (R() * 2 - 1) * half * 0.7, yy = y - 4 - R() * h * 0.45;
    const col = cols[Math.floor(R() * cols.length)];
    out.push({ x, y: yy, col, heart: c === 'switzerland' && i === 0 });
  }
  return out;
}
function baubleDraw(g: Ctx, b: Bauble, x = b.x, y = b.y) {
  if (b.heart) { g.fillStyle = '#d8392f'; heart(g, x, y, 4); fs(g, '#d8392f', 1.4); }
  else { dot(g, x, y, 4, b.col); g.strokeStyle = OUT; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, 4, 0, 7); g.stroke(); dot(g, x - 1.2, y - 1.3, 1.2, 'rgba(255,255,255,0.8)'); }
}
function treeStar(g: Ctx, c: CountryId, x: number, y: number) {
  if (c === 'vietnam') { // den ong sao: star lantern in a hoop
    g.beginPath(); g.arc(x, y, 14, 0, 7); g.strokeStyle = OUT; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#e0332c'; g.lineWidth = 2.6; g.stroke();
    star(g, x, y, 14); fs(g, '#e0332c', 2); star(g, x, y, 8); g.fillStyle = '#f8d24a'; g.fill();
    for (const s2 of [-1, 1]) line(g, [x + s2 * 6, y + 13, x + s2 * 9, y + 24], '#f8d24a', 1.6);
  } else {
    star(g, x, y, 11); fs(g, '#f8d24a', 2.2);
    star(g, x, y, 5); g.fillStyle = '#fff3b0'; g.fill();
  }
}

/**
 * The tree toppling to the right. Anchor: top-left of the tree's 2x2 footprint,
 * as drawFurniture. p = 0 is the standing furniture piece itself.
 */
export function drawTreeFall(ctx: Ctx, country: CountryId, p: number, t: number): void {
  const W = 2 * T, D = 2 * T, cx = W / 2, base = D - 22;
  if (p <= 0) { drawFurniture(ctx, { kind: 'tree', tx: 0, ty: 0, w: 2, h: 2 }, country, t); return; }
  p = Math.min(1, p);
  const P = COUNTRY[country];
  const part = (n: number) => sprite(`treefall_${n}_${country}`, -12, -TOP_M, W + 24, D + TOP_M + 10, (g) => tree(g, country, P, W, D, 0, n));
  // slow start, fast finish, one small bounce on landing
  const k = p < 0.82 ? Math.pow(p / 0.82, 2.3) : 1 - Math.sin(((p - 0.82) / 0.18) * Math.PI) * 0.045;
  const a = k * 1.5, px = cx, py = base - 12;
  const rot = (x: number, y: number, ang: number): [number, number] => { const dx = x - px, dy = y - py, co = Math.cos(ang), si = Math.sin(ang); return [px + dx * co - dy * si, py + dx * si + dy * co]; };
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // shadow of the lying tree grows along the floor
  ctx.globalAlpha = 0.2 * k; ell(ctx, cx + 70 * k, base + 2, 30 + 62 * k, 12 + 8 * k); ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.globalAlpha = 1;
  blit(ctx, part(1), -12, -TOP_M);
  const bs = treeBaubles(country, cx, base);
  // baubles and the star let go one after another, top first
  const free = (i: number) => 0.16 + (1 - i / bs.length) * 0.5;
  const loose = (sx: number, sy: number, k0: number, i: number, drawIt: (x: number, y: number, r: number) => void) => {
    const a0 = k0 * 1.5, [x0, y0] = rot(sx, sy, a0), tt = (k - k0) * 2.2 + Math.max(0, p - 0.82) * 2.5;
    const fy = base + 2 + hash(i, 7) * 16, vx = 46 + hash(i, 3) * 50;
    let y = y0 + 6 * tt + 420 * tt * tt, x = x0 + vx * tt;
    if (y > fy) { const over = (y - fy) / 420; y = fy - Math.abs(Math.sin(over * 22)) * 10 * Math.max(0, 1 - over * 3); }
    ctx.save(); ctx.globalAlpha = 0.2; ell(ctx, x, fy + 4, 5, 2); ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.restore();
    drawIt(x, y, x * 0.12);
  };
  ctx.save();
  ctx.translate(px, py); ctx.rotate(a); ctx.translate(-px, -py);
  blit(ctx, part(2), -12, -TOP_M);
  bs.forEach((b, i) => { if (k <= free(i)) baubleDraw(ctx, b); });
  if (p < 0.25) { ctx.globalAlpha = 1 - p * 4; treeAnim(ctx, W, D, t); ctx.globalAlpha = 1; }
  const starFree = 0.5;
  if (k <= starFree) treeStar(ctx, country, cx, base - 146);
  ctx.restore();
  bs.forEach((b, i) => { if (k > free(i)) loose(b.x, b.y, free(i), i, (x, y) => baubleDraw(ctx, b, x, y)); });
  if (k > starFree) loose(cx, base - 146, starFree, 40, (x, y, r) => { ctx.save(); ctx.translate(x + 14, y - 6); ctx.rotate(r); treeStar(ctx, country, 0, 0); ctx.restore(); });
  // needles and dust when it lands
  if (p > 0.8) {
    const q = (p - 0.8) / 0.2;
    ctx.globalAlpha = 1 - q;
    for (let i = 0; i < 9; i++) { const x = cx + 30 + i * 13, h = hash(i, 11); dot(ctx, x + (h - 0.5) * 20 * q, base + 6 - q * (10 + h * 22), 5 * (1 - q * 0.5), '#f1e8d8'); line(ctx, [x, base - 4 - q * 30 * h, x + 4, base - 8 - q * 30 * h], '#2a7445', 1.6); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
let LIGHTS: Array<[number, number]> | null = null;
function treeAnim(ctx: Ctx, W: number, D: number, t: number) {
  const pts = (LIGHTS ??= treeLights(W)), base = D - 22;
  glow(ctx, W / 2, base - 146, 22 + Math.sin(t * 3) * 3, '#fff2a0', 0.7);
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i][0], y = base + pts[i][1];
    const tw = 0.5 + 0.5 * Math.sin(t * (2.2 + (i % 4) * 0.7) + i * 1.7);
    const col = LIGHT_COLS[i % LIGHT_COLS.length];
    if (tw > 0.55) glow(ctx, x, y, 10, col, (tw - 0.55) * 1.7);
    ctx.globalAlpha = 0.45 + tw * 0.55;
    dot(ctx, x, y, 2.3, col);
    ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- seats ----
function sofa(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number, armchair: boolean) {
  const x0 = 5, x1 = W - 5, bot = D - 5, Z = PLATFORM_Z;
  floorShadow(g, 3, D - 12, W - 6, 12);
  if (c === 'japan') { // low dais with zabuton cushions and legless zaisu backs
    box(g, x0, 8, x1 - x0, bot - 8, Z - 2, '#c9a878', '#a07c50', 4, 1);
    g.fillStyle = 'rgba(30,14,10,0.5)'; g.fillRect(x0 + 8, bot - Z + 12, x1 - x0 - 16, Z - 14);
    for (const x of [x0 + 2, x1 - 9]) { rr(g, x, bot - Z + 8, 7, Z - 8, 2); fs(g, '#8a6a44', 2); }
    line(g, [x0 + 5, bot - Z + 5, x1 - 5, bot - Z + 5], '#b8946a', 1.4);
    const n = armchair ? 1 : 3, sw = (x1 - x0 - 8) / n;
    for (let i = 0; i < n; i++) {
      const cx = x0 + 4 + sw * (i + 0.5), col = i % 2 ? '#d9503f' : '#3b4f8a';
      wob(g, cx - 19, 8 - Z - 26, 38, 26, 6, i + 20, 0.8); fs(g, '#5f3d2a', 2.2); // zaisu back
      wob(g, cx - 15, 8 - Z - 22, 30, 18, 4, i + 23, 0.8); fs(g, col, 1.8);
      wob(g, cx - 22, 14 - Z, 44, bot - 22, 8, i + 26, 1.2); fs(g, col, 2.2); // zabuton
      dot(g, cx, 14 - Z + (bot - 22) / 2, 2.2, '#f1e8d2');
      for (const [dx, dy] of [[-18, 4], [18, 4], [-18, bot - 26], [18, bot - 26]]) line(g, [cx + dx, 14 - Z + dy, cx + dx * 1.15, 14 - Z + dy + (dy > 10 ? 4 : -4)], '#f1e8d2', 1.4);
    }
    return;
  }
  if (c === 'finland' && armchair) { // keinutuoli: rocking chair with a spindle back
    const wood = '#8a5a34', woodL = '#a87446';
    for (const x of [x0 + 7, x1 - 7]) { g.beginPath(); g.moveTo(x - 4, 4); g.quadraticCurveTo(x - 9, bot - 4, x + 2, bot + 4); g.strokeStyle = OUT; g.lineWidth = 7; g.stroke(); g.strokeStyle = wood; g.lineWidth = 3.6; g.stroke(); } // runners
    for (const x of [x0 + 9, x1 - 9]) limb(g, x, bot - Z + 4, x, bot - 3, 5, wood);
    // high back with spindles
    limb(g, x0 + 7, 10 - Z, x0 + 7, 10 - Z - 44, 5, wood); limb(g, x1 - 7, 10 - Z, x1 - 7, 10 - Z - 44, 5, wood);
    for (let x = x0 + 16; x < x1 - 10; x += 8) line(g, [x, 10 - Z, x, 10 - Z - 40], OUT, 3.6), line(g, [x, 10 - Z, x, 10 - Z - 40], woodL, 1.6);
    wob(g, x0 + 3, 10 - Z - 52, x1 - x0 - 6, 12, 5, 4, 0.8); fs(g, woodL);
    // seat (the platform top) with a striped cushion
    wob(g, x0 + 2, bot - Z, x1 - x0 - 4, 8, 2, 3, 0.6); fs(g, wood);
    wob(g, x0 + 2, 10 - Z, x1 - x0 - 4, bot - 10, 6, 1, 0.9); fs(g, woodL);
    wob(g, x0 + 8, 14 - Z, x1 - x0 - 16, bot - 20, 6, 2, 1); fs(g, '#f3ead8', 2);
    for (let i = 0; i < 4; i++) line(g, [x0 + 14 + i * 10, 17 - Z, x0 + 14 + i * 10, bot - Z - 9], i % 2 ? '#c8473d' : '#35608f', 3);
    // arm rests
    for (const x of [x0 + 2, x1 - 9]) { rr(g, x, 18 - Z - 12, 7, bot - 22, 3); fs(g, wood, 2); }
    return;
  }
  const wooden = c === 'finland' || c === 'switzerland'; // puusohva / painted bench sofa
  const frame = wooden ? P.furn : P.fabric, frameD = wooden ? P.furnD : P.fabricD;
  const armW = armchair ? 11 : 16;
  box(g, x0, 4, x1 - x0, 14, Z + 16, light(frame, 0.05), frameD, 6, 1); // back rest
  if (wooden) for (let x = x0 + armW + 6; x < x1 - armW; x += 14) line(g, [x, 18 - Z - 14, x, 18 - Z - 2], P.furnL, 2);
  box(g, x0 + armW - 2, 16, x1 - x0 - armW * 2 + 4, bot - 16, Z - 2, frame, frameD, 5, 2); // seat = platform top
  // seat cushions
  const n = armchair ? 1 : 3, sw = (x1 - x0 - armW * 2) / n;
  for (let i = 0; i < n; i++) {
    wob(g, x0 + armW + i * sw + 1.5, 16 - Z, sw - 3, bot - 19, 6, i + 5, 0.9); fs(g, wooden ? P.cushion : light(P.fabric, 0.12), 2.2);
    if (c === 'finland') for (let k = 0; k < 3; k++) line(g, [x0 + armW + i * sw + 6, 22 - Z + k * 9, x0 + armW + (i + 1) * sw - 6, 22 - Z + k * 9], k % 2 ? '#c8473d' : P.fabric, 2.4);
  }
  // arms (a touch above the seat, flat enough to stand on)
  box(g, x0, 10, armW, bot - 10, Z + 3, light(frame, 0.08), frameD, 6, 7);
  box(g, x1 - armW, 10, armW, bot - 10, Z + 3, light(frame, 0.08), frameD, 6, 8);
  // throw pillow / blanket, tucked against the back
  if (!armchair) {
    wob(g, x0 + armW + 3, 2 - Z, 24, 18, 6, 11, 1.2); fs(g, c === 'vietnam' ? '#f6d04d' : P.cushion, 2.2);
    if (c === 'switzerland') { g.fillStyle = '#c23a32'; g.fillRect(x0 + armW + 13, 5 - Z, 4, 12); g.fillRect(x0 + armW + 9, 9 - Z, 12, 4); }
    else if (c !== 'finland') { star(g, x0 + armW + 15, 11 - Z, 5); g.fillStyle = c === 'vietnam' ? '#c8473d' : P.rugA; g.fill(); }
    wob(g, x1 - armW - 30, 4 - Z, 26, 22, 5, 12, 1.5); fs(g, P.rugA, 2.2);
    line(g, [x1 - armW - 26, 11 - Z, x1 - armW - 8, 11 - Z], P.rugB, 2); line(g, [x1 - armW - 26, 19 - Z, x1 - armW - 8, 19 - Z], P.rugB, 2);
  } else {
    wob(g, W / 2 - 10, 2 - Z, 20, 16, 6, 11, 1.2); fs(g, P.cushion, 2.2);
  }
}

// --------------------------------------------------------------- tables ----
/** Table variant that draws an office desk (monitor, papers, no plates). */
export const DESK = 1;
function desk(g: Ctx, P: CountryPal, W: number, D: number) {
  const H = PLATFORM_Z, x0 = 7, x1 = W - 7, y0 = 12, y1 = D - 10, top = '#b9a58c', side = '#8c7a66';
  floorShadow(g, 6, D - 16, W - 12, 14);
  // panel legs and a drawer block
  for (const x of [x0 + 4, x1 - 4]) limb(g, x, y1 - H + 4, x, y1 - 3, 7, '#5a5a66');
  rr(g, x1 - 36, y1 - H + 6, 28, H - 8, 2); fs(g, side, 2.2); for (const y of [y1 - H + 12, y1 - H + 19]) line(g, [x1 - 28, y, x1 - 16, y], OUT, 1.4);
  wob(g, x0, y1 - H, x1 - x0, 8, 2, 6, 0.6); fs(g, side);
  wob(g, x0, y0 - H, x1 - x0, y1 - y0, 5, 1, 0.8); fs(g, top);
  line(g, [x0 + 8, y0 - H + 6, x1 - 30, y0 - H + 6], light(top, 0.4), 2);
  const cy = (y0 + y1) / 2 - H, mx = W / 2 - 4;
  // keyboard, mouse, papers, mug
  rr(g, mx - 20, cy + 14, 40, 13, 2.5); fs(g, '#e8e6e0', 2); for (let r = 0; r < 3; r++) line(g, [mx - 16, cy + 18 + r * 3.2, mx + 16, cy + 18 + r * 3.2], '#a8a8ae', 1.2);
  ell(g, mx + 30, cy + 21, 4.2, 5.6); fs(g, '#e8e6e0', 1.8);
  for (const [x, y, r] of [[x0 + 12, cy + 2, -0.2], [x0 + 16, cy + 6, 0.12]] as Array<[number, number, number]>) { g.save(); g.translate(x + 11, y + 14); g.rotate(r); rr(g, -11, -14, 22, 28, 1.5); fs(g, '#fbf8f0', 1.8); for (let i = 0; i < 5; i++) line(g, [-7, -9 + i * 4.4, 7 - (i % 2) * 4, -9 + i * 4.4], '#9aa4b8', 1.1); g.restore(); }
  ell(g, x1 - 14, cy + 20, 6, 4.6); fs(g, '#c23a32', 2); ell(g, x1 - 14, cy + 19, 3.8, 2.6); g.fillStyle = '#5a3424'; g.fill();
  // monitor on a stand, screen glowing
  limb(g, mx, cy + 4, mx, cy - 8, 6, '#4a4a56'); ell(g, mx, cy + 5, 13, 4.5); fs(g, '#4a4a56', 2);
  rr(g, mx - 27, cy - 44, 54, 36, 4); fs(g, '#3a3a46', 2.4);
  rr(g, mx - 23, cy - 40, 46, 28, 2); fs(g, '#9fd0f0', 1.6);
  g.fillStyle = '#f4f8fc'; g.fillRect(mx - 20, cy - 37, 26, 3); g.fillStyle = '#5f9fd8'; for (let i = 0; i < 4; i++) g.fillRect(mx - 20, cy - 31 + i * 4.4, 18 + ((i * 7) % 12), 2.4);
  g.fillStyle = '#f4c551'; g.fillRect(mx + 10, cy - 30, 10, 14);
  void P;
}
function table(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number, v = 0) {
  if (v === DESK) { desk(g, P, W, D); return; }
  if (c === 'japan') { // kotatsu
    floorShadow(g, 2, D - 14, W - 4, 14);
    wob(g, 4, 10, W - 8, D - 16, 16, 3, 2); fs(g, '#3b4f8a');
    g.save(); wob(g, 6, 12, W - 12, D - 20, 15, 3, 2); g.clip();
    for (let y = 14; y < D; y += 16) for (let x = 6 + ((y / 16) % 2) * 8; x < W; x += 16) { star(g, x, y, 3.4); g.fillStyle = '#f1e8d2'; g.fill(); }
    g.restore();
    box(g, 18, 22, W - 36, D - 46, 24, P.furnL, P.furn, 5, 4);
    g.save(); g.translate(0, -8);
    ell(g, W / 2, D / 2 - 22, 13, 8); fs(g, '#7a3a2a', 2.2);
    for (const [x, y] of [[-5, -2], [4, -1], [0, -6]]) { dot(g, W / 2 + x, D / 2 - 24 + y, 4.2, '#ff9a2c'); g.strokeStyle = OUT; g.lineWidth = 1.3; g.beginPath(); g.arc(W / 2 + x, D / 2 - 24 + y, 4.2, 0, 7); g.stroke(); }
    rr(g, W / 2 + 22, D / 2 - 18, 9, 10, 2); fs(g, '#e8efe6', 1.8);
    g.restore();
    return;
  }
  const H = PLATFORM_Z, x0 = 7, x1 = W - 7, y0 = 10, y1 = D - 10;
  floorShadow(g, 6, D - 16, W - 12, 14);
  if (c === 'switzerland') { // Eckbank along the back and the left side
    wob(g, x0 - 4, y0 - H - 16, x1 - x0 + 8, 20, 4, 21, 0.8); fs(g, P.furn); for (let x = x0 + 14; x < x1; x += 30) { heart(g, x, y0 - H - 6, 4.5); g.fillStyle = P.furnD; g.fill(); }
    wob(g, x0 - 5, y0 - H - 16, 9, y1 - y0 + 10, 3, 22, 0.8); fs(g, P.furn);
  }
  for (const x of [x0 + 5, x1 - 5]) limb(g, x, y1 - H + 4, x, y1 - 3, 7, P.furnD);
  wob(g, x0, y1 - H, x1 - x0, 8, 2, 6, 0.6); fs(g, P.furnD);
  wob(g, x0, y0 - H, x1 - x0, y1 - y0, 6, 1, 1); fs(g, P.furn);
  line(g, [x0 + 8, y0 - H + 6, x1 - 30, y0 - H + 6], P.furnL, 2);
  // runner / cloth
  const cloth = c === 'usa' ? '#c23a32' : c === 'finland' ? '#f3ead8' : c === 'switzerland' ? '#fbf3e3' : '#f6efe0';
  wob(g, W / 2 - 22, y0 - H - 1, 44, y1 - y0 + 6, 3, 8, 0.8); fs(g, cloth, 2);
  if (c === 'switzerland') { g.fillStyle = '#c23a32'; for (let y = y0 - H + 3; y < y1 - H; y += 12) for (let x = W / 2 - 18; x < W / 2 + 18; x += 12) g.fillRect(x, y, 6, 6); }
  if (c === 'finland') { line(g, [W / 2 - 16, y0 - H + 3, W / 2 - 16, y1 - H + 2], '#35608f', 2.4); line(g, [W / 2 + 16, y0 - H + 3, W / 2 + 16, y1 - H + 2], '#35608f', 2.4); }
  if (c === 'usa') { line(g, [W / 2 - 16, y0 - H + 3, W / 2 - 16, y1 - H + 2], '#2f6b4f', 2.4); line(g, [W / 2 + 16, y0 - H + 3, W / 2 + 16, y1 - H + 2], '#2f6b4f', 2.4); }
  const cy = (y0 + y1) / 2 - H;
  // plates
  for (const x of [x0 + 20, x1 - 20]) { ell(g, x, cy + 10, 11, 7); fs(g, '#f6f1e6', 2); ell(g, x, cy + 10, 6.5, 4); g.strokeStyle = '#d6cfbf'; g.lineWidth = 1.2; g.stroke(); }
  if (c === 'switzerland') { // fondue pot
    ell(g, W / 2, cy + 4, 15, 9); fs(g, '#c23a32', 2.2); ell(g, W / 2, cy + 1, 12, 6); fs(g, '#f6d776', 1.8);
    line(g, [W / 2 + 6, cy, W / 2 + 22, cy - 14], OUT, 1.8); line(g, [W / 2 - 5, cy, W / 2 - 18, cy - 16], OUT, 1.8);
  } else if (c === 'vietnam') { // teapot + cups
    ell(g, W / 2, cy + 2, 11, 8); fs(g, '#3f9a8c', 2.2); line(g, [W / 2 + 10, cy, W / 2 + 17, cy - 5], OUT, 2.4); dot(g, W / 2, cy - 6, 2.2, '#2c7a6e');
    for (const x of [-18, 20]) { ell(g, W / 2 + x, cy + 20, 4.5, 3.2); fs(g, '#f3f6fa', 1.6); }
  } else if (c === 'finland') { // candle + gingerbread stars
    rr(g, W / 2 - 3, cy - 12, 6, 16, 2); fs(g, '#fff7e8', 1.8); smooth(g, [W / 2 - 2.5, cy - 12, W / 2, cy - 20, W / 2 + 2.5, cy - 12]); g.fillStyle = '#ffc94d'; g.fill();
    for (const [x, y] of [[-12, 22], [10, 24], [0, 30]]) { star(g, W / 2 + x, cy + y, 5); fs(g, '#a8683a', 1.4); }
  } else { // usa: roast-ish centre pie + candle
    ell(g, W / 2, cy + 6, 14, 9); fs(g, '#d9a15a', 2.2); ell(g, W / 2, cy + 5, 9, 5); g.strokeStyle = '#a8683a'; g.lineWidth = 1.4; g.stroke();
    rr(g, W / 2 - 2.5, cy - 24, 5, 14, 2); fs(g, '#c23a32', 1.6); smooth(g, [W / 2 - 2.2, cy - 24, W / 2, cy - 31, W / 2 + 2.2, cy - 24]); g.fillStyle = '#ffc94d'; g.fill();
  }
}

function coffeetable(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
  const H = 13, x0 = 8, x1 = W - 8, y0 = 12, y1 = D - 8;
  floorShadow(g, 6, D - 12, W - 12, 10);
  for (const x of [x0 + 5, x1 - 5]) limb(g, x, y1 - H + 3, x, y1 - 2.5, 5.5, P.furnD);
  wob(g, x0, y1 - H, x1 - x0, 6, 2, 6, 0.6); fs(g, P.furnD);
  wob(g, x0, y0 - H, x1 - x0, y1 - y0, 7, 1, 1); fs(g, P.furnL);
  line(g, [x0 + 8, y0 - H + 5, x1 - 40, y0 - H + 5], light(P.furnL, 0.3), 1.8);
  // magazine + mug
  g.save(); g.translate(x0 + 30, y0 - H + 18); g.rotate(-0.2); rr(g, -13, -9, 26, 18, 1.5); fs(g, c === 'japan' ? '#f1e8d2' : '#6aa7d8', 1.8); line(g, [-8, -3, 8, -3], '#ffffff', 1.6); line(g, [-8, 2, 4, 2], '#ffffff', 1.4); g.restore();
  ell(g, x1 - 26, y0 - H + 16, 7, 5.5); fs(g, '#f6f1e6', 2); ell(g, x1 - 26, y0 - H + 15, 4.5, 3); g.fillStyle = c === 'japan' ? '#7aa05a' : '#6a3a22'; g.fill();
  ctxArc(g, x1 - 18, y0 - H + 16, 3.4);
}
function ctxArc(g: Ctx, x: number, y: number, r: number) { g.beginPath(); g.arc(x, y, r, -1.2, 1.2); g.strokeStyle = OUT; g.lineWidth = 1.8; g.stroke(); }

// ------------------------------------------------------------------ bed ----
function bed(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number, variant: number) {
  const futon = c === 'japan';
  const H = PLATFORM_Z - 2, x0 = 6, x1 = W - 6, y0 = 10, y1 = D - 6;
  floorShadow(g, 3, D - 14, W - 6, 14);
  if (!futon) { wob(g, x0 - 2, y0 - H - 34, x1 - x0 + 4, 40, 6, 3, 1); fs(g, P.furn); line(g, [x0 + 8, y0 - H - 24, x1 - 8, y0 - H - 24], P.furnL, 2); }
  box(g, x0, y0, x1 - x0, y1 - y0, H, '#f6f1e6', futon ? '#a07c50' : P.furnD, 6, 1);
  if (futon) { // thick futon on a low slatted base, so the top sits at platform height
    g.fillStyle = '#f6f1e6'; g.fillRect(x0 + 1.5, y1 - H, x1 - x0 - 3, 9); line(g, [x0 + 1, y1 - H + 9, x1 - 1, y1 - H + 9], OUT, 1.8);
    for (let x = x0 + 12; x < x1 - 4; x += 14) line(g, [x, y1 - H + 11, x, y1 - 2], '#7d5a38', 1.6);
  }
  // pillow
  wob(g, W / 2 - 34, y0 - H + 5, 68, 30, 9, 4, 1.4); fs(g, '#fffdf6', 2.2);
  // sleeping child (variant 4: nobody in it, the Trap House kid is up)
  const empty = variant === 4;
  const hair = ['#6a3f26', '#2a1c18', '#e0b45a', '#8a2f1c'][variant % 4];
  const hx = W / 2 + (variant % 2 ? 6 : -6), hy = y0 - H + 22;
  if (!empty) {
  ell(g, hx, hy, 12, 11); fs(g, '#f7c9a4', 2.2);
  smooth(g, [hx - 12, hy, hx - 11, hy - 11, hx, hy - 14, hx + 11, hy - 11, hx + 12, hy, hx + 5, hy - 6, hx - 4, hy - 5]); fs(g, hair, 2);
  line(g, [hx - 6.5, hy + 2, hx - 4, hy + 3.5, hx - 1.5, hy + 2], OUT, 1.4); line(g, [hx + 1.5, hy + 2, hx + 4, hy + 3.5, hx + 6.5, hy + 2], OUT, 1.4);
  dot(g, hx - 7, hy + 6, 2.2, 'rgba(240,140,120,0.6)'); dot(g, hx + 7, hy + 6, 2.2, 'rgba(240,140,120,0.6)');
  }
  // blanket
  const q = c === 'usa' ? ['#c23a32', '#2f6b4f', '#f1dfb5'] : c === 'finland' ? ['#35608f', '#f3ead8', '#7fa6c9'] : c === 'switzerland' ? ['#c23a32', '#fbf3e3', '#c23a32'] : c === 'japan' ? ['#d9503f', '#f1e8d2', '#3b4f8a'] : ['#2f8a7a', '#f6d04d', '#c8473d'];
  const by = y0 - H + 32;
  wob(g, x0 - 1, by, x1 - x0 + 2, y1 - H - by + 2, 8, 7, 1.4); fs(g, q[0]);
  g.save(); wob(g, x0 + 1, by + 2, x1 - x0 - 2, y1 - H - by - 2, 7, 7, 1.4); g.clip();
  let k = 0;
  for (let y = by + 14; y < y1; y += 24) for (let x = x0; x < x1; x += 24) { g.fillStyle = q[(k++ + Math.floor(y / 24)) % 3]; g.fillRect(x + 1.5, y + 1.5, 21, 21); }
  // body bump highlight
  g.globalAlpha = empty ? 0 : 0.16; ell(g, hx, by + 60, 22, 52); g.fillStyle = '#ffffff'; g.fill(); g.globalAlpha = 1;
  g.restore();
  wob(g, x0 - 1, by, x1 - x0 + 2, 13, 5, 9, 1); fs(g, '#fffdf6', 2.2);
  if (!futon) { // foot board
    wob(g, x0 - 2, y1 - H - 4, x1 - x0 + 4, H + 6, 4, 13, 0.8); fs(g, P.furn); line(g, [x0 + 6, y1 - H + 2, x1 - 6, y1 - H + 2], P.furnL, 2);
  }
}

// ------------------------------------------------------------- storage ----
function bookshelf(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
  const H = 92, x0 = 6, x1 = W - 6, y0 = 22, y1 = D - 5;
  floorShadow(g, 3, D - 11, W - 6, 11);
  box(g, x0, y0, x1 - x0, y1 - y0, H, P.furnL, P.furn, 4, 1);
  const fy = y1 - H;
  const R = rng(W * 13 + c.length * 7);
  const cols = ['#c23a32', '#2f6b4f', '#35608f', '#f0c35a', '#8a4fa8', '#f1dfb5', '#d9814a'];
  for (let s = 0; s < 3; s++) {
    const sy = fy + 6 + s * 28;
    rr(g, x0 + 6, sy, x1 - x0 - 12, 23, 2); fs(g, dark(P.furnD, 0.25), 2);
    let x = x0 + 9;
    while (x < x1 - 16) {
      const bw = 5 + R() * 5, bh = 14 + R() * 7;
      if (R() < 0.12) { x += 9; continue; }
      const lean = R() < 0.1 ? 0.2 : 0;
      g.save(); g.translate(x, sy + 22.5); g.rotate(lean);
      rr(g, 0, -bh, bw, bh, 1); fs(g, cols[Math.floor(R() * cols.length)], 1.4);
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(1.2, -bh + 3, bw - 2.4, 1.6);
      g.restore();
      x += bw + 0.6 + lean * 8;
    }
  }
  // trinket on top
  if (c === 'japan') { ell(g, W / 2, y0 - H + 12, 9, 6); fs(g, '#f6f1e6', 2); dot(g, W / 2, y0 - H + 7, 4, '#ff9a2c'); }
  else if (c === 'vietnam') { rr(g, W / 2 - 5, y0 - H + 2, 10, 16, 3); fs(g, '#3f9a8c', 2); }
  else { rr(g, W / 2 - 14, y0 - H + 6, 12, 14, 2); fs(g, '#f6f1e6', 2); ell(g, W / 2 + 12, y0 - H + 13, 8, 6); fs(g, '#d8392f', 2); }
}

function cabinet(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
  const H = 66, x0 = 6, x1 = W - 6, y0 = 22, y1 = D - 5;
  floorShadow(g, 3, D - 11, W - 6, 11);
  box(g, x0, y0, x1 - x0, y1 - y0, H, P.furnL, P.furn, 4, 2);
  const fy = y1 - H;
  if (c === 'japan') { // tansu drawers with iron fittings
    for (let i = 0; i < 4; i++) { rr(g, x0 + 4, fy + 5 + i * 15, x1 - x0 - 8, 12, 1.5); fs(g, P.furnL, 1.6); rr(g, W / 2 - 5, fy + 9 + i * 15, 10, 4, 1); g.fillStyle = '#2e2a30'; g.fill(); }
  } else {
    rr(g, x0 + 4, fy + 5, (x1 - x0) / 2 - 5.5, H - 22, 2); fs(g, P.furnL, 1.6);
    rr(g, W / 2 + 1.5, fy + 5, (x1 - x0) / 2 - 5.5, H - 22, 2); fs(g, P.furnL, 1.6);
    dot(g, W / 2 - 3.5, fy + H / 2 - 6, 2, P.furnD); dot(g, W / 2 + 3.5, fy + H / 2 - 6, 2, P.furnD);
    rr(g, x0 + 4, fy + H - 14, x1 - x0 - 8, 9, 1.5); fs(g, P.furnL, 1.6);
    if (c === 'switzerland') { g.fillStyle = '#c23a32'; heart(g, W / 2 - 13, fy + 22, 3.6); g.fill(); heart(g, W / 2 + 13, fy + 22, 3.6); g.fill(); }
  }
  // vase on top
  const tx = W / 2, ty = y0 - H + 16;
  smooth(g, [tx - 5, ty, tx - 7, ty - 9, tx - 3, ty - 16, tx + 3, ty - 16, tx + 7, ty - 9, tx + 5, ty]); fs(g, c === 'vietnam' ? '#3f6fb5' : c === 'japan' ? '#e8efe6' : P.cushion, 2);
  line(g, [tx, ty - 16, tx - 4, ty - 27], '#3f8a4a', 1.8); line(g, [tx, ty - 16, tx + 5, ty - 25], '#3f8a4a', 1.8);
  dot(g, tx - 4, ty - 28, 3, c === 'japan' || c === 'vietnam' ? '#f6a6c0' : '#d8392f'); dot(g, tx + 5.5, ty - 26, 2.6, c === 'japan' || c === 'vietnam' ? '#f6a6c0' : '#d8392f');
}

function kitchen(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
  const H = 40, x0 = 5, x1 = W - 5, y0 = 10, y1 = D - 5;
  floorShadow(g, 3, D - 11, W - 6, 11);
  const topC = c === 'japan' ? '#cfc8ba' : c === 'vietnam' ? '#e9e1cf' : c === 'switzerland' ? '#93603a' : '#e6ddd0';
  box(g, x0, y0, x1 - x0, y1 - y0, H, topC, c === 'vietnam' ? P.wainscot : c === 'finland' ? '#f3ead8' : P.furn, 4, 3);
  const fy = y1 - H;
  const door = c === 'vietnam' ? light(P.wainscot, 0.2) : c === 'finland' ? '#ffffff' : P.furnL;
  const dw = (x1 - x0 - 8) / 4;
  for (let i = 0; i < 4; i++) {
    if (i === 1) { // oven
      rr(g, x0 + 4 + i * dw + 1, fy + 4, dw - 2, H - 9, 2); fs(g, '#3a3640', 1.8);
      rr(g, x0 + 4 + i * dw + 5, fy + 11, dw - 10, H - 21, 2); fs(g, '#5a2f1c', 1.4);
      line(g, [x0 + 4 + i * dw + 5, fy + 7.5, x0 + 4 + (i + 1) * dw - 5, fy + 7.5], '#bdb7c4', 2);
    } else { rr(g, x0 + 4 + i * dw + 1, fy + 4, dw - 2, H - 9, 2); fs(g, door, 1.6); dot(g, x0 + 4 + i * dw + dw - 7, fy + H / 2, 1.8, OUT); }
  }
  const ty = y0 - H;
  // hob with pot
  const hx = x0 + 4 + dw * 1.5;
  rr(g, hx - dw / 2 + 3, ty + 5, dw - 6, y1 - y0 - 12, 3); fs(g, '#3a3640', 1.8);
  ell(g, hx - 9, ty + 16, 6, 4); g.strokeStyle = '#8a8496'; g.lineWidth = 1.6; g.stroke();
  ell(g, hx + 8, ty + 30, 10, 6.5); fs(g, '#c23a32', 2); ell(g, hx + 8, ty + 27.5, 10, 6); fs(g, '#d9584c', 2); dot(g, hx + 8, ty + 26, 2, OUT);
  // sink
  const sx = x0 + 4 + dw * 3;
  rr(g, sx - dw / 2 + 5, ty + 8, dw - 10, y1 - y0 - 18, 5); fs(g, '#aeb7c2', 2); rr(g, sx - dw / 2 + 9, ty + 12, dw - 18, y1 - y0 - 26, 4); g.fillStyle = '#8a95a3'; g.fill();
  line(g, [sx, ty + 6, sx, ty - 2, sx + 7, ty - 2, sx + 7, ty + 3], '#cfd6de', 3);
  // board with treat
  rr(g, x0 + 10, ty + 12, 26, 18, 3); fs(g, P.furnL, 1.8);
  if (c === 'japan') { dot(g, x0 + 18, ty + 21, 4, '#fff'); dot(g, x0 + 27, ty + 21, 4, '#f6a6c0'); }
  else if (c === 'vietnam') { rr(g, x0 + 14, ty + 15, 18, 12, 2); fs(g, '#3f8a4a', 1.4); line(g, [x0 + 14, ty + 21, x0 + 32, ty + 21], '#d9a15a', 1.4); line(g, [x0 + 23, ty + 15, x0 + 23, ty + 27], '#d9a15a', 1.4); }
  else { ell(g, x0 + 23, ty + 21, 9, 6); fs(g, '#d9a15a', 1.6); }
}

// ------------------------------------------------------------ small bits ----
function plant(g: Ctx, c: CountryId, _P: CountryPal, W: number, D: number) {
  const cx = W / 2, by = D - 7;
  floorShadow(g, cx - 19, by - 7, 38, 11);
  smooth(g, [cx - 15, by - 24, cx + 15, by - 24, cx + 11, by, cx - 11, by]); fs(g, c === 'japan' ? '#5a6a7a' : c === 'vietnam' ? '#f3f6fa' : '#c8643a');
  rr(g, cx - 17, by - 29, 34, 7, 3); fs(g, c === 'japan' ? '#6a7a8a' : c === 'vietnam' ? '#f3f6fa' : '#d9784a', 2.2);
  if (c === 'vietnam') line(g, [cx - 11, by - 12, cx + 11, by - 12], '#3f6fb5', 2.2);
  const ty = by - 28;
  switch (c) {
    case 'japan': // bonsai pine
      limb(g, cx - 2, ty, cx + 4, ty - 18, 5, '#6a4a30', 6); limb(g, cx + 3, ty - 14, cx - 12, ty - 26, 3.5, '#6a4a30', -3);
      for (const [x, y, r] of [[-14, -30, 12], [8, -26, 13], [0, -42, 11]]) { wob(g, cx + x - r, ty + y - r * 0.6, r * 2, r * 1.2, 7, x + 40, 1.6); fs(g, '#2f7a55', 2.2); }
      break;
    case 'vietnam': // areca palm, an everyday house plant
      for (let i = 0; i < 7; i++) { const an = -Math.PI * 0.95 + (i / 6) * Math.PI * 0.9; limb(g, cx, ty, cx + Math.cos(an) * 22, ty + Math.sin(an) * 40, 5, i % 2 ? '#3f8a4a' : '#2f7a45', i < 3 ? 7 : -7, OUT, 1.8); }
      break;
    case 'usa': // poinsettia
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; limb(g, cx, ty - 8, cx + Math.cos(a) * 17, ty - 8 + Math.sin(a) * 11, 7, '#2f7a45', 0, OUT, 2); }
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.5; smooth(g, [cx, ty - 16, cx + Math.cos(a - 0.35) * 9, ty - 16 + Math.sin(a - 0.35) * 6, cx + Math.cos(a) * 16, ty - 16 + Math.sin(a) * 10, cx + Math.cos(a + 0.35) * 9, ty - 16 + Math.sin(a + 0.35) * 6]); fs(g, '#d8392f', 1.8); }
      dot(g, cx, ty - 16, 3, '#f4c551');
      break;
    case 'finland': // hyacinths
      for (const [x, h, col] of [[-8, 26, '#7a8ae0'], [1, 32, '#f6a6c0'], [10, 24, '#ffffff']] as Array<[number, number, string]>) {
        limb(g, cx + x, ty, cx + x - 5, ty - h * 0.5, 3.4, '#3f8a4a', 2, OUT, 1.6); limb(g, cx + x, ty, cx + x + 5, ty - h * 0.55, 3.4, '#3f8a4a', -2, OUT, 1.6);
        wob(g, cx + x - 5, ty - h - 4, 10, h * 0.6, 5, x + 9, 1.2); fs(g, col, 2);
      }
      break;
    default: // switzerland: fern + edelweiss
      for (let i = 0; i < 7; i++) { const a = -Math.PI + (i / 6) * Math.PI; limb(g, cx, ty, cx + Math.cos(a) * 20, ty + Math.sin(a) * 26 - 4, 4.5, i % 2 ? '#3f8a4a' : '#2f7a45', i < 3 ? 5 : -5, OUT, 1.8); }
      for (const [x, y] of [[-6, -26], [8, -22]]) { star(g, cx + x, ty + y, 5.5); fs(g, '#fffdf6', 1.4); dot(g, cx + x, ty + y, 1.6, '#f4c551'); }
  }
}

function dogbed(g: Ctx, _c: CountryId, P: CountryPal, W: number, D: number) {
  const cx = W / 2, cy = D / 2 + 6;
  floorShadow(g, cx - 28, cy + 6, 56, 14);
  ell(g, cx, cy, 28, 19); fs(g, P.fabric);
  ell(g, cx, cy + 1.5, 20, 12); fs(g, P.cushion, 2.2);
  ell(g, cx - 6, cy - 1, 8, 4); g.fillStyle = light(P.cushion, 0.4); g.fill();
  // bone
  g.save(); g.translate(cx + 14, cy + 12); g.rotate(-0.4);
  limb(g, -6, 0, 6, 0, 3.4, '#fff7e8', 0, OUT, 1.6);
  for (const [x, y] of [[-7, -2], [-7, 2], [7, -2], [7, 2]]) { dot(g, x, y, 2.6, '#fff7e8'); g.strokeStyle = OUT; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.stroke(); }
  limb(g, -6, 0, 6, 0, 3.4, '#fff7e8', 0, OUT, 0);
  g.restore();
}

function toybox(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
  const x0 = 9, x1 = W - 9, y0 = 24, y1 = D - 6, H = 20;
  floorShadow(g, 6, D - 11, W - 12, 10);
  // open lid behind
  wob(g, x0, y0 - H - 16, x1 - x0, 18, 3, 4, 0.8); fs(g, dark(P.rugA, 0.15));
  box(g, x0, y0, x1 - x0, y1 - y0, H, '#3a2218', P.rugA, 4, 2);
  // toys poking out
  const ty = y0 - H + 8;
  ell(g, x0 + 15, ty - 2, 9, 8.5); fs(g, '#c8935a', 2); dot(g, x0 + 9, ty - 10, 3.6, '#c8935a'); dot(g, x0 + 21, ty - 10, 3.6, '#c8935a');
  g.strokeStyle = OUT; g.lineWidth = 1.5; g.beginPath(); g.arc(x0 + 9, ty - 10, 3.6, 2.4, 6); g.stroke(); g.beginPath(); g.arc(x0 + 21, ty - 10, 3.6, 3.4, 7); g.stroke();
  dot(g, x0 + 12, ty - 3, 1.2, OUT); dot(g, x0 + 18, ty - 3, 1.2, OUT); dot(g, x0 + 15, ty + 0.5, 1.5, '#5a3220');
  ell(g, x1 - 14, ty + 2, 8, 8); fs(g, c === 'japan' ? '#d9503f' : '#3f8fe0', 2); line(g, [x1 - 21, ty, x1 - 7, ty + 4], '#f6efe0', 2);
  star(g, W / 2, y1 - H / 2 - 1, 5.5); fs(g, '#f4c551', 1.4);
}

function lamp(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
  const cx = W / 2, by = D - 8;
  floorShadow(g, cx - 16, by - 5, 32, 10);
  if (c === 'japan') { // andon paper lantern
    for (const x of [-12, 12]) limb(g, cx + x, by, cx + x, by - 58, 3.6, P.furn);
    wob(g, cx - 13, by - 54, 26, 40, 3, 5, 0.6); fs(g, '#fff0c8', 2.2);
    line(g, [cx - 13, by - 40, cx + 13, by - 40], P.furn, 1.8); line(g, [cx - 13, by - 27, cx + 13, by - 27], P.furn, 1.8); line(g, [cx, by - 54, cx, by - 14], P.furn, 1.8);
    return;
  }
  if (c === 'vietnam') { // silk lantern on a stand
    limb(g, cx, by, cx, by - 74, 4, P.furn); ell(g, cx, by, 12, 5); fs(g, P.furn, 2.2);
    limb(g, cx, by - 74, cx + 14, by - 74, 3, P.furn); line(g, [cx + 14, by - 74, cx + 14, by - 66], OUT, 1.6);
    smooth(g, [cx + 14, by - 66, cx + 27, by - 52, cx + 14, by - 36, cx + 1, by - 52]); fs(g, '#e0433d', 2.2);
    line(g, [cx + 9, by - 62, cx + 7, by - 42], '#f4c551', 1.4); line(g, [cx + 19, by - 62, cx + 21, by - 42], '#f4c551', 1.4);
    line(g, [cx + 14, by - 36, cx + 14, by - 26], '#f4c551', 2.2);
    return;
  }
  ell(g, cx, by, 13, 5.5); fs(g, P.furnD, 2.2);
  limb(g, cx, by - 2, cx, by - 58, 4, P.furn);
  smooth(g, [cx - 10, by - 78, cx + 10, by - 78, cx + 19, by - 50, cx - 19, by - 50]); fs(g, c === 'switzerland' ? '#f2d9a8' : c === 'finland' ? '#f3ead8' : '#f6d99a');
  line(g, [cx - 14, by - 54, cx + 14, by - 54], c === 'switzerland' ? '#c23a32' : P.rugA, 2.4);
  line(g, [cx + 6, by - 50, cx + 6, by - 42], OUT, 1.2); dot(g, cx + 6, by - 41, 1.6, '#f4c551');
}
function lampAnim(ctx: Ctx, c: CountryId, W: number, D: number, t: number) {
  const cx = W / 2 + (c === 'vietnam' ? 14 : 0), y = D - 8 - (c === 'japan' ? 34 : c === 'vietnam' ? 52 : 60);
  glow(ctx, cx, y, 46 + Math.sin(t * 2.3 + W) * 2, c === 'vietnam' ? '#ff9a6a' : '#ffe2a0', 0.5);
}

// -------------------------------------------------------------- special ----
const JP_TY = 26;
function special(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number, v: number) {
  if (c === 'usa' && v % 3 === 1) { piano(g, P, W, D); return; }
  if (c === 'usa' && v % 3 === 2) { bathtub(g, W, D); return; }
  if (c === 'vietnam') { carvedSofa(g, W, D); return; }
  floorShadow(g, 3, D - 11, W - 6, 11);
  const y1 = D - 5;
  switch (c) {
    case 'usa': { // TV on a stand
      box(g, 8, 26, W - 16, y1 - 26, 24, P.furnL, P.furn, 4, 1);
      rr(g, 16, y1 - 20, 40, 13, 2); fs(g, P.furnD, 1.6); rr(g, W - 56, y1 - 20, 40, 13, 2); fs(g, P.furnD, 1.6);
      rr(g, W / 2 - 14, -4, 28, 8, 2); fs(g, '#2e2a30', 2);
      rr(g, 14, -66, W - 28, 62, 5); fs(g, '#2e2a30', 2.6);
      rr(g, 19, -61, W - 38, 52, 3); g.fillStyle = '#14101c'; g.fill();
      break;
    }
    case 'finland': { // sauna stove with stones, bucket and ladle
      box(g, 10, 20, 66, y1 - 20, 44, '#3a3640', '#2e2a30', 4, 1);
      rr(g, 20, y1 - 30, 46, 22, 3); fs(g, '#1e1a22', 2); rr(g, 26, y1 - 25, 34, 12, 2); g.fillStyle = '#f2622a'; g.fill(); rr(g, 30, y1 - 22, 22, 6, 2); g.fillStyle = '#ffd24d'; g.fill();
      for (let i = 0; i < 4; i++) line(g, [28 + i * 10, y1 - 26, 28 + i * 10, y1 - 12], '#1e1a22', 2);
      const R = rng(5);
      for (let i = 0; i < 11; i++) { const x = 20 + R() * 46, y = -22 + R() * 26; wob(g, x - 7, y - 5, 14, 10, 4, i, 1.4); fs(g, ['#8a8a92', '#a2a2aa', '#73737c'][i % 3], 1.8); }
      // chimney pipe
      limb(g, 43, -22, 43, -70, 10, '#4a4652');
      // bucket
      smooth(g, [88, 18, 118, 18, 114, y1 - 2, 92, y1 - 2]); fs(g, '#d1a468', 2.4);
      line(g, [89, 28, 117, 28], '#8a8a92', 2.2); line(g, [91, 46, 115, 46], '#8a8a92', 2.2);
      ell(g, 103, 18, 15, 5); fs(g, '#7fb8d8', 2);
      limb(g, 108, 16, 122, -8, 3, '#d1a468'); ell(g, 106, 17, 5, 3); fs(g, '#b28a52', 1.6);
      break;
    }
    case 'switzerland': { // dresser with a cuckoo clock above
      box(g, 8, 24, W - 16, y1 - 24, 34, P.furnL, P.furn, 4, 1);
      for (let i = 0; i < 2; i++) { rr(g, 14 + i * (W / 2 - 10), y1 - 28, W / 2 - 18, 20, 2); fs(g, P.furnL, 1.6); g.fillStyle = '#c23a32'; heart(g, 14 + i * (W / 2 - 10) + (W / 2 - 18) / 2, y1 - 18, 4); g.fill(); }
      // cheese + cow bell on the dresser
      smooth(g, [22, 6, 48, -2, 48, 12, 22, 14]); fs(g, '#f6d04d', 2); dot(g, 34, 6, 2, '#d9a92c'); dot(g, 42, 8, 1.5, '#d9a92c');
      // cuckoo clock
      const cx = W - 40;
      line(g, [cx - 8, -34, cx - 8, 4], '#8a8a92', 1.6); line(g, [cx + 8, -34, cx + 8, -6], '#8a8a92', 1.6);
      smooth(g, [cx - 10, 4, cx - 6, 4, cx - 5, 14, cx - 11, 14]); fs(g, '#7a4a2a', 1.6);
      smooth(g, [cx + 6, -6, cx + 10, -6, cx + 11, 4, cx + 5, 4]); fs(g, '#7a4a2a', 1.6);
      rr(g, cx - 19, -70, 38, 38, 3); fs(g, '#74462a', 2.4);
      smooth(g, [cx - 26, -66, cx, -92, cx + 26, -66]); fs(g, '#56311c', 2.4);
      smooth(g, [cx - 24, -67, cx, -90, cx + 24, -67, cx + 18, -67, cx, -83, cx - 18, -67]); g.fillStyle = '#f4f8ff'; g.fill();
      ell(g, cx, -50, 11, 11); fs(g, '#fbf3e3', 2); line(g, [cx, -50, cx, -57], OUT, 1.8); line(g, [cx, -50, cx + 5, -48], OUT, 1.8);
      rr(g, cx - 5, -80, 10, 9, 2); fs(g, '#2a1512', 1.6);
      for (const s of [-1, 1]) { smooth(g, [cx + s * 22, -40, cx + s * 30, -52, cx + s * 26, -36]); fs(g, '#2f7a45', 1.6); }
      break;
    }
    case 'japan': { // new-year shelf: kagami mochi, lucky cat, pine + bamboo
      // tokonoma: alcove with a hanging scroll over a low platform
      rr(g, 8, -108, W - 16, 116, 2); fs(g, '#e4d8b8', 2.4);
      g.fillStyle = 'rgba(60,40,20,0.12)'; g.fillRect(10, -106, W - 20, 16);
      limb(g, 11, -106, 11, 8, 7, '#5a3a28'); limb(g, W - 11, -106, W - 11, 8, 6, '#6a4630');
      rr(g, W / 2 - 13, -100, 26, 78, 1); fs(g, '#f8f2e0', 2.2);
      g.fillStyle = '#3b4f8a'; g.fillRect(W / 2 - 13, -100, 26, 8); g.fillRect(W / 2 - 13, -30, 26, 8); limb(g, W / 2 - 16, -22, W / 2 + 16, -22, 3, '#5a3a28', 0, OUT, 1.6);
      line(g, [W / 2, -84, W / 2, -44], OUT, 3); line(g, [W / 2 - 7, -76, W / 2 + 7, -76], OUT, 2.4); line(g, [W / 2 - 6, -60, W / 2 + 7, -56], OUT, 2.4); dot(g, W / 2 + 7, -38, 3, '#c8473d');
      box(g, 8, 22, W - 16, y1 - 22, 12, P.furnL, P.furn, 4, 1);
      const ty = JP_TY;
      // kagami mochi
      rr(g, 50, ty - 2, 30, 6, 2); fs(g, '#d9503f', 1.8);
      ell(g, 65, ty - 8, 13, 7); fs(g, '#fffdf6', 2); ell(g, 65, ty - 18, 9, 6); fs(g, '#fffdf6', 2);
      dot(g, 65, ty - 26, 4.5, '#ff9a2c'); g.strokeStyle = OUT; g.lineWidth = 1.5; g.beginPath(); g.arc(65, ty - 26, 4.5, 0, 7); g.stroke(); line(g, [65, ty - 30, 68, ty - 33], '#3f8a4a', 2);
      // kadomatsu
      for (const [x, h] of [[98, 34], [104, 44], [110, 30]]) { rr(g, x - 3, ty - h, 6, h, 1.5); fs(g, '#7fb86a', 1.6); line(g, [x - 3, ty - h + 3, x + 3, ty - h], OUT, 1.2); }
      rr(g, 92, ty - 12, 24, 13, 3); fs(g, '#cdb672', 1.8);
      for (const a of [-2.4, -2.0, -0.9, -0.6]) line(g, [104, ty - 14, 104 + Math.cos(a) * 16, ty - 14 + Math.sin(a) * 12], '#2f7a55', 2.4);
      // lucky cat body (the paw is animated)
      ell(g, 28, ty - 8, 11, 11); fs(g, '#fffdf6', 2); ell(g, 28, ty - 24, 9.5, 8.5); fs(g, '#fffdf6', 2);
      smooth(g, [20, -30 + ty, 21, -37 + ty, 26, -32 + ty]); fs(g, '#fffdf6', 1.6); smooth(g, [30, -32 + ty, 35, -37 + ty, 36, -30 + ty]); fs(g, '#fffdf6', 1.6);
      line(g, [24, ty - 25, 26, ty - 24], OUT, 1.5); line(g, [30, ty - 24, 32, ty - 25], OUT, 1.5); dot(g, 28, ty - 21.5, 1.2, '#e0506a');
      line(g, [20, ty - 16, 36, ty - 16], '#d9503f', 2.6); dot(g, 28, ty - 13.5, 2.4, '#f4c551');
      ell(g, 28, ty - 5, 5, 6); fs(g, '#f4c551', 1.4);
      break;
    }
  }
}
function specialAnim(ctx: Ctx, c: CountryId, W: number, D: number, t: number, v: number) {
  const y1 = D - 5;
  if (c === 'usa' && v % 3 === 1) return;
  if (c === 'usa' && v % 3 === 2) { bathtubAnim(ctx, W, D, t); return; }
  if (c === 'vietnam') return;
  switch (c) {
    case 'usa': { // the fireplace channel
      const x = 19, y = -61, w = W - 38, h = 52;
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      ctx.fillStyle = '#3a1c14'; ctx.fillRect(x, y, w, h);
      for (let i = 0; i < 5; i++) {
        const fx = x + 14 + i * ((w - 28) / 4), fh = 20 + Math.sin(t * 8 + i * 2) * 7 + (i === 2 ? 8 : 0);
        smooth(ctx, [fx - 9, y + h, fx - 5, y + h - fh * 0.6, fx + Math.sin(t * 11 + i) * 3, y + h - fh, fx + 6, y + h - fh * 0.55, fx + 9, y + h]);
        ctx.fillStyle = i % 2 ? '#f58a2c' : '#f2622a'; ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26, y); ctx.lineTo(x + 6, y + h); ctx.lineTo(x, y + h); ctx.fill();
      ctx.restore();
      glow(ctx, W / 2, -30, 58, '#ff9a5a', 0.26 + Math.sin(t * 8) * 0.05);
      break;
    }
    case 'finland':
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.35 + i / 3) % 1;
        ctx.globalAlpha = Math.sin(k * Math.PI) * 0.5;
        ell(ctx, 43 + Math.sin(k * 5 + i) * 8, -26 - k * 44, 7 + k * 9, 5 + k * 6); ctx.fillStyle = '#f4f8ff'; ctx.fill();
      }
      ctx.globalAlpha = 1;
      glow(ctx, 43, y1 - 18, 26, '#ff8a3c', 0.45 + Math.sin(t * 10) * 0.07);
      break;
    case 'switzerland': {
      const cx = W - 40, a = Math.sin(t * 4.2) * 0.4;
      ctx.save(); ctx.translate(cx, -32); ctx.rotate(a);
      line(ctx, [0, 0, 0, 22], OUT, 1.8); ell(ctx, 0, 25, 5, 5); fs(ctx, '#f4c551', 1.8);
      ctx.restore();
      if (t % 6 < 0.9) { // cuckoo!
        const k = Math.sin(((t % 6) / 0.9) * Math.PI);
        ell(ctx, cx + k * 8, -76, 5, 4); fs(ctx, '#f6d04d', 1.6); smooth(ctx, [cx + k * 8 + 4, -77, cx + k * 8 + 9, -75.5, cx + k * 8 + 4, -74]); fs(ctx, '#f2622a', 1.2); dot(ctx, cx + k * 8 + 1.5, -77, 0.9, OUT);
      }
      break;
    }
    case 'japan': { // the lucky cat waves
      const ty = JP_TY, a = Math.sin(t * 5) * 0.5;
      ctx.save(); ctx.translate(36, ty - 18); ctx.rotate(a - 0.3);
      limb(ctx, 0, 0, 3, -13, 5.5, '#fffdf6', 0, OUT, 1.8);
      ctx.restore();
      break;
    }
  }
}

// ---- garden pieces of the bonus houses: hedge (plant 1), topiary (plant 2), ice block (watertank 1), ice angel (watertank 2)
function leaves(g: Ctx, x: number, y: number, w: number, h: number, seed: number, col: string) {
  const R = rng(seed);
  g.strokeStyle = col; g.lineWidth = 1.5;
  for (let i = 0; i < (w * h) / 55; i++) { const lx = x + 4 + R() * (w - 8), ly = y + 4 + R() * (h - 8), a = R() * 3; g.beginPath(); g.arc(lx, ly, 3, a, a + 2.2); g.stroke(); }
}
function hedge(g: Ctx, W: number, D: number) {
  // square to the tile edges so neighbours join into walls and mazes
  const H = 34, top = '#3f9455', front = '#2c7442';
  floorShadow(g, 0, D - 6, W, 10);
  rr(g, 0, D - H, W, H, 3); fs(g, front);
  leaves(g, 0, D - H, W, H, 7, '#1f5a32');
  rr(g, 0, -H, W, D, 5); fs(g, top);
  leaves(g, 0, -H, W, D, 3, '#2c7442'); leaves(g, 0, -H, W, D, 5, '#6cbc74');
  // a little snow on top
  const R = rng(11);
  for (let i = 0; i < Math.max(2, (W * D) / 1500); i++) { const x = 8 + R() * (W - 30), y = -H + 5 + R() * (D - 18); wob(g, x, y, 14 + R() * 12, 6 + R() * 4, 4, i + 2, 1.2); fs(g, '#fbfdff', 1.6, '#b8cfe0'); }
}
function topiary(g: Ctx, W: number, D: number) {
  const cx = W / 2, by = D - 6, gr = '#3f9455';
  floorShadow(g, cx - 24, by - 8, 48, 12);
  rr(g, cx - 22, by - 14, 44, 14, 4); fs(g, '#2c7442'); leaves(g, cx - 22, by - 14, 44, 14, 4, '#1f5a32');
  // a sitting dog, clipped out of the hedge
  smooth(g, [cx - 20, by - 26, cx - 27, by - 38, cx - 22, by - 44, cx - 15, by - 30]); fs(g, gr, 2.2); // tail
  smooth(g, [cx - 19, by - 12, cx - 20, by - 34, cx - 8, by - 48, cx + 8, by - 48, cx + 14, by - 30, cx + 15, by - 12]); fs(g, gr);
  for (const s of [-1, 1]) { smooth(g, [cx + 5 + s * 5, by - 62, cx + 7 + s * 10, by - 80, cx + 12 + s * 8, by - 60]); fs(g, gr, 2.2); }
  ell(g, cx + 7, by - 56, 13.5, 12); fs(g, gr);
  ell(g, cx + 19, by - 52, 8, 5.5); fs(g, gr, 2.2);
  dot(g, cx + 25.5, by - 53.5, 2, '#1f5a32'); dot(g, cx + 10, by - 59, 1.8, '#1f5a32');
  g.save(); smooth(g, [cx - 19, by - 12, cx - 20, by - 34, cx - 8, by - 48, cx + 8, by - 48, cx + 14, by - 30, cx + 15, by - 12]); g.clip(); leaves(g, cx - 20, by - 48, 36, 36, 9, '#2c7442'); leaves(g, cx - 20, by - 48, 36, 36, 12, '#6cbc74'); g.restore();
  g.save(); ell(g, cx + 7, by - 56, 12, 10.5); g.clip(); leaves(g, cx - 6, by - 67, 26, 22, 14, '#6cbc74'); g.restore();
  for (const [x, y, w] of [[cx - 2, by - 70, 14], [cx - 14, by - 48, 12]]) { wob(g, x, y, w, 5, 3, x, 1); fs(g, '#fbfdff', 1.5, '#b8cfe0'); }
  for (const [x, y, r] of [[cx + 26, by - 3, 0.5], [cx - 27, by - 1, 2.2], [cx + 21, by + 2, 1.4]]) { g.save(); g.translate(x, y); g.rotate(r); ell(g, 0, 0, 3.4, 1.6); fs(g, '#6cbc74', 1.2); g.restore(); } // clippings
}
function iceBlock(g: Ctx, W: number, D: number) {
  const m = 8, H = 50, x0 = m, x1 = W - m, y0 = m + 6, y1 = D - m, edge = '#5f9fd0';
  floorShadow(g, x0 - 2, y1 - 8, x1 - x0 + 4, 14);
  rr(g, x0, y1 - H, x1 - x0, H, 4); fs(g, '#9fd0f0', 2.4, edge);
  rr(g, x0, y0 - H, x1 - x0, y1 - y0, 6); fs(g, '#d6f0ff', 2.4, edge);
  g.save(); rr(g, x0 + 2, y1 - H + 2, x1 - x0 - 4, H - 4, 3); g.clip();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.moveTo(x0 + 10, y1 - H); g.lineTo(x0 + 24, y1 - H); g.lineTo(x0 + 6, y1); g.lineTo(x0 - 8, y1); g.fill();
  g.beginPath(); g.moveTo(x0 + 32, y1 - H); g.lineTo(x0 + 38, y1 - H); g.lineTo(x0 + 20, y1); g.lineTo(x0 + 14, y1); g.fill();
  g.restore();
  line(g, [x1 - 30, y1 - H + 8, x1 - 22, y1 - H + 20, x1 - 28, y1 - H + 30, x1 - 18, y1 - 8], '#f4fbff', 1.6); line(g, [x1 - 22, y1 - H + 20, x1 - 12, y1 - H + 24], '#f4fbff', 1.4);
  line(g, [x0 + 10, y0 - H + 8, x1 - 24, y0 - H + 8], '#ffffff', 2.2);
  for (const [x, y, r] of [[x1 - 14, y0 - H + 14, 5], [x0 + 16, y1 - H - 10, 3.5]]) { sparkle(g, x, y, r, '#ffffff'); }
}
function iceAngel(g: Ctx, W: number, D: number) {
  const cx = W / 2, by = D - 10, ice = '#cfeaff', iceD = '#9fd0f0', edge = '#5f9fd0';
  floorShadow(g, cx - 36, by - 8, 72, 14);
  rr(g, cx - 34, by - 14, 68, 14, 3); fs(g, iceD, 2.4, edge); rr(g, cx - 34, by - 26, 68, 16, 5); fs(g, '#d6f0ff', 2.4, edge);
  for (const s of [-1, 1]) { // wings, feathered
    smooth(g, [cx + s * 6, by - 72, cx + s * 30, by - 96, cx + s * 44, by - 78, cx + s * 40, by - 56, cx + s * 30, by - 46, cx + s * 14, by - 44]); fs(g, ice, 2.4, edge);
    for (let i = 0; i < 3; i++) line(g, [cx + s * (14 + i * 7), by - 72 - i * 5, cx + s * (22 + i * 7), by - 50 - i * 2], iceD, 1.5);
  }
  smooth(g, [cx - 9, by - 78, cx + 9, by - 78, cx + 22, by - 22, cx - 22, by - 22]); fs(g, ice, 2.4, edge); // robe
  for (const x of [-9, 0, 9]) line(g, [cx + x * 0.5, by - 60, cx + x * 1.4, by - 26], iceD, 1.5);
  for (const s of [-1, 1]) limb(g, cx + s * 9, by - 72, cx + s * 2, by - 58, 6, ice, s * 3, edge, 2); // hands folded
  ell(g, cx, by - 58, 4.4, 3.4); fs(g, '#eaf7ff', 1.8, edge);
  ell(g, cx, by - 90, 11, 10.5); fs(g, ice, 2.4, edge);
  smooth(g, [cx - 11, by - 90, cx - 9, by - 100, cx, by - 102, cx + 9, by - 100, cx + 11, by - 90, cx + 6, by - 96, cx - 6, by - 96]); fs(g, iceD, 1.8, edge); // hair
  for (const x of [-4, 4]) { g.beginPath(); g.arc(cx + x, by - 89, 2, 0.2, Math.PI - 0.2); g.strokeStyle = edge; g.lineWidth = 1.4; g.stroke(); }
  g.beginPath(); g.arc(cx, by - 85.5, 2.4, 0.3, Math.PI - 0.3); g.stroke();
  g.beginPath(); g.ellipse(cx, by - 107, 9, 3, 0, 0, 7); g.strokeStyle = edge; g.lineWidth = 3.6; g.stroke(); g.strokeStyle = '#f4fbff'; g.lineWidth = 1.8; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.moveTo(cx - 6, by - 76); g.lineTo(cx - 1, by - 76); g.lineTo(cx - 10, by - 26); g.lineTo(cx - 17, by - 26); g.fill();
  for (const [x, y, r] of [[cx + 36, by - 92, 4.5], [cx - 30, by - 40, 3.5], [cx + 16, by - 30, 3]]) sparkle(g, x, y, r, '#ffffff');
}

type Painter = (g: Ctx, c: CountryId, P: CountryPal, W: number, D: number, variant: number) => void;
const PAINT: Partial<Record<FurnitureDef['kind'], Painter>> = {
  fireplace, tree,
  sofa: (g, c, P, W, D) => sofa(g, c, P, W, D, false),
  armchair: (g, c, P, W, D) => sofa(g, c, P, W, D, true),
  table, coffeetable, bed, bookshelf, cabinet, kitchen, dogbed, toybox, lamp, special,
  plant: (g, c, P, W, D, v) => (v === 1 ? hedge(g, W, D) : v === 2 ? topiary(g, W, D) : v === 3 ? stoneLantern(g, W, D) : v === 4 ? armourStand(g, W, D) : plant(g, c, P, W, D)),
  watertank: (g, c, P, W, D, v) => (v === 1 ? iceBlock(g, W, D) : v === 2 ? iceAngel(g, W, D) : watertank(g, c, P, W, D)),
  stove, scooter, altar, laundry, hay, cow, bench,
};
/** Which kinds have looks that depend on `variant` (others ignore it). */
const VARIANTS: Partial<Record<FurnitureDef['kind'], number>> = { bed: 5, scooter: 4, special: 3, fireplace: 7, table: 2, plant: 5, watertank: 3 };

export function drawFurniture(ctx: Ctx, f: FurnitureDef, country: CountryId, t: number): void {
  if (f.kind === 'rug') return; // rugs are baked into the floor
  const paint = PAINT[f.kind];
  if (!paint) return;
  const W = f.w * T, D = f.h * T, nv = VARIANTS[f.kind] ?? 1;
  // entry style and signature piece default to 0; beds and scooters vary by position
  // `variant: 'desk'` is accepted too, should the contract grow that spelling
  const fv = (f.variant as unknown) === 'desk' ? DESK : f.variant;
  const v = (fv ?? (f.kind === 'fireplace' || f.kind === 'special' || f.kind === 'table' || f.kind === 'plant' || f.kind === 'watertank' ? 0 : Math.floor(hash(f.tx, f.ty) * 4))) % nv;
  const key = `f_${f.kind}_${country}_${f.w}x${f.h}_${v}`;
  const top = Math.max(TOP_M, f.kind === 'scooter' ? 30 : 0);
  const spr = sprite(key, -12, -top, W + 24, D + top + 10, (g) => paint(g, country, COUNTRY[country], W, D, v));
  blit(ctx, spr, -12, -top);
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  switch (f.kind) {
    case 'fireplace': if (v === ENTRY.fireplace) fireplaceAnim(ctx, W, D, t); else entryAnim(ctx, v, country, W, D, t); break;
    case 'tree': treeAnim(ctx, W, D, t + f.tx); break;
    case 'lamp': lampAnim(ctx, country, W, D, t); break;
    case 'special': specialAnim(ctx, country, W, D, t, v); break;
    case 'stove': stoveAnim(ctx, country, W, D, t); break;
    case 'altar': altarAnim(ctx, country, W, D, t); break;
    case 'laundry': laundryAnim(ctx, W, D, t + f.tx); break;
    case 'cow': cowAnim(ctx, W, D, t + f.tx * 0.7); break;
  }
  ctx.restore();
}
