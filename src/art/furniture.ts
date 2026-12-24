import { TILE, type CountryId, type FurnitureDef } from '../types';
import { COUNTRY, type CountryPal, OUT } from './palette';
import { type Ctx, blit, dark, dot, ell, fs, glow, hash, heart, light, limb, line, rng, rr, smooth, sprite, star, wob } from './helpers';

const T = TILE;
const TOP_M = 116; // how far a sprite may reach above its footprint

/** 3/4 box: footprint (x, y, w, d) on the floor, raised by H. */
function box(g: Ctx, x: number, y: number, w: number, d: number, H: number, top: string, front: string, r = 4, seed = 1) {
  wob(g, x, y + d - H, w, H, Math.min(r, 3), seed + 3, 0.7); fs(g, front);
  wob(g, x, y - H, w, d, r, seed, 0.8); fs(g, top);
}
function floorShadow(g: Ctx, x: number, y: number, w: number, h: number) {
  g.save(); g.globalAlpha = 0.22; rr(g, x, y, w, h, Math.min(10, h / 2)); g.fillStyle = '#150a1e'; g.fill(); g.restore();
}

// ------------------------------------------------------------ fireplace ----
function fireplace(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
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
function tree(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
  const cx = W / 2, base = D - 22;
  // skirt
  ell(g, cx, base + 6, 50, 17); fs(g, c === 'japan' ? '#f1e8d2' : '#c23a32', 2.4);
  ell(g, cx, base + 6, 40, 12); g.strokeStyle = c === 'japan' ? '#c8473d' : '#fbf3e3'; g.lineWidth = 2; g.stroke();
  if (c === 'vietnam') {
    // kumquat tree in a glazed pot
    smooth(g, [cx - 20, base - 22, cx + 20, base - 22, cx + 15, base + 8, cx - 15, base + 8]); fs(g, '#f3f6fa');
    line(g, [cx - 15, base - 12, cx + 15, base - 12], '#3f6fb5', 2.4); line(g, [cx - 10, base - 2, cx - 4, base - 8, cx + 2, base - 2, cx + 8, base - 8], '#3f6fb5', 1.8);
    rr(g, cx - 22, base - 27, 44, 7, 3); fs(g, '#f3f6fa', 2.2);
    limb(g, cx, base - 26, cx, base - 60, 6, '#7a4a2a');
    const blobs: Array<[number, number, number, number]> = [[0, -64, 46, 30], [-8, -96, 38, 28], [8, -122, 28, 24], [0, -144, 16, 15]];
    for (const [x, y, rx, ry] of blobs) { wob(g, cx + x - rx, base + y - ry, rx * 2, ry * 2, 22, y, 3); fs(g, '#3f8a4a'); }
    for (const [x, y, rx, ry] of blobs) { ell(g, cx + x - rx * 0.25, base + y - ry * 0.3, rx * 0.5, ry * 0.4); g.fillStyle = '#56a85c'; g.fill(); }
    const R = rng(77);
    for (let i = 0; i < 34; i++) {
      const b = blobs[i % 4]; const a = R() * 6.28, rr2 = Math.sqrt(R()) * 0.85;
      const x = cx + b[0] + Math.cos(a) * b[2] * rr2, y = base + b[1] + Math.sin(a) * b[3] * rr2;
      dot(g, x, y, 3.4, '#ff9a2c'); dot(g, x - 1, y - 1, 1.1, '#ffd08a');
    }
    for (const [x, y] of [[-26, -70], [18, -60], [-14, -104], [20, -112], [2, -132]]) { rr(g, cx + x - 3.5, base + y, 7, 10, 1.2); fs(g, '#e0332c', 1.4); dot(g, cx + x, base + y + 5, 1.5, '#f4c551'); }
    return;
  }
  // tub
  smooth(g, [cx - 15, base - 12, cx + 15, base - 12, cx + 12, base + 8, cx - 12, base + 8]); fs(g, P.furn);
  line(g, [cx - 13, base - 4, cx + 13, base - 4], P.furnD, 1.8);
  limb(g, cx, base - 12, cx, base - 26, 8, '#7a4a2a');
  const tiers: Array<[number, number, number]> = [[base - 14, 52, 48], [base - 44, 43, 44], [base - 74, 33, 40], [base - 102, 22, 36]];
  const green = c === 'finland' ? '#2c6b4a' : c === 'japan' ? '#2f7a55' : '#2a7445', greenL = light(green, 0.22), greenD = dark(green, 0.25);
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
  // baubles
  const R = rng(99);
  const cols = c === 'japan' ? ['#f6efe0', '#d9503f', '#f4c551'] : c === 'finland' ? ['#d8392f', '#f6efe0', '#f4c551'] : c === 'switzerland' ? ['#d8392f', '#f6efe0', '#d8392f'] : ['#d8392f', '#3f8fe0', '#f4c551', '#c050c8'];
  for (const [y, half, h] of tiers) for (let i = 0; i < 4; i++) {
    const x = cx + (R() * 2 - 1) * half * 0.7, yy = y - 4 - R() * h * 0.45;
    const col = cols[Math.floor(R() * cols.length)];
    if (c === 'switzerland' && i === 0) { g.fillStyle = '#d8392f'; heart(g, x, yy, 4); fs(g, '#d8392f', 1.4); }
    else { dot(g, x, yy, 4, col); g.strokeStyle = OUT; g.lineWidth = 1.4; g.beginPath(); g.arc(x, yy, 4, 0, 7); g.stroke(); dot(g, x - 1.2, yy - 1.3, 1.2, 'rgba(255,255,255,0.8)'); }
  }
  star(g, cx, base - 146, 11); fs(g, '#f8d24a', 2.2);
  star(g, cx, base - 146, 5); g.fillStyle = '#fff3b0'; g.fill();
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
  const x0 = 5, x1 = W - 5, bot = D - 5;
  floorShadow(g, 3, D - 12, W - 6, 12);
  const armW = armchair ? 11 : 17;
  box(g, x0, 6, x1 - x0, 18, 42, P.fabric, P.fabricD, 6, 1); // back rest
  box(g, x0 + armW - 2, 22, x1 - x0 - armW * 2 + 4, bot - 22, 18, P.fabric, P.fabricD, 5, 2); // seat
  // seat cushions
  const n = armchair ? 1 : 3, sw = (x1 - x0 - armW * 2) / n;
  for (let i = 0; i < n; i++) { wob(g, x0 + armW + i * sw + 1.5, 6, sw - 3, bot - 26, 6, i + 5, 0.9); fs(g, light(P.fabric, 0.12), 2.2); }
  // arms
  box(g, x0, 14, armW, bot - 14, 30, light(P.fabric, 0.08), P.fabricD, 6, 7);
  box(g, x1 - armW, 14, armW, bot - 14, 30, light(P.fabric, 0.08), P.fabricD, 6, 8);
  // throw pillow / blanket
  if (!armchair) {
    wob(g, x0 + armW + 4, -6, 26, 22, 6, 11, 1.2); fs(g, P.cushion, 2.2);
    if (c === 'switzerland') { g.fillStyle = '#c23a32'; g.fillRect(x0 + armW + 15, -1, 4, 12); g.fillRect(x0 + armW + 11, 3, 12, 4); }
    else if (c === 'finland') { line(g, [x0 + armW + 8, 0, x0 + armW + 26, 0], P.fabric, 2); line(g, [x0 + armW + 8, 8, x0 + armW + 26, 8], P.fabric, 2); }
    else { star(g, x0 + armW + 17, 5, 5.5); g.fillStyle = c === 'vietnam' ? '#c8473d' : P.rugA; g.fill(); }
    wob(g, x1 - armW - 34, 2, 30, 34, 5, 12, 1.5); fs(g, P.rugA, 2.2);
    line(g, [x1 - armW - 30, 12, x1 - armW - 8, 12], P.rugB, 2); line(g, [x1 - armW - 30, 24, x1 - armW - 8, 24], P.rugB, 2);
  } else {
    wob(g, W / 2 - 11, -4, 22, 20, 6, 11, 1.2); fs(g, P.cushion, 2.2);
  }
}

// --------------------------------------------------------------- tables ----
function table(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
  if (c === 'japan') { // kotatsu
    floorShadow(g, 2, D - 14, W - 4, 14);
    wob(g, 4, 10, W - 8, D - 16, 16, 3, 2); fs(g, '#3b4f8a');
    g.save(); wob(g, 6, 12, W - 12, D - 20, 15, 3, 2); g.clip();
    for (let y = 14; y < D; y += 16) for (let x = 6 + ((y / 16) % 2) * 8; x < W; x += 16) { star(g, x, y, 3.4); g.fillStyle = '#f1e8d2'; g.fill(); }
    g.restore();
    box(g, 22, 26, W - 44, D - 56, 16, P.furnL, P.furn, 5, 4);
    ell(g, W / 2, D / 2 - 22, 13, 8); fs(g, '#7a3a2a', 2.2);
    for (const [x, y] of [[-5, -2], [4, -1], [0, -6]]) { dot(g, W / 2 + x, D / 2 - 24 + y, 4.2, '#ff9a2c'); g.strokeStyle = OUT; g.lineWidth = 1.3; g.beginPath(); g.arc(W / 2 + x, D / 2 - 24 + y, 4.2, 0, 7); g.stroke(); }
    rr(g, W / 2 + 22, D / 2 - 18, 9, 10, 2); fs(g, '#e8efe6', 1.8);
    return;
  }
  const H = 30, x0 = 9, x1 = W - 9, y0 = 14, y1 = D - 12;
  floorShadow(g, 6, D - 16, W - 12, 14);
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
  const H = futon ? 5 : 18, x0 = 6, x1 = W - 6, y0 = 10, y1 = D - 6;
  floorShadow(g, 3, D - 14, W - 6, 14);
  if (!futon) { wob(g, x0 - 2, y0 - H - 34, x1 - x0 + 4, 40, 6, 3, 1); fs(g, P.furn); line(g, [x0 + 8, y0 - H - 24, x1 - 8, y0 - H - 24], P.furnL, 2); }
  box(g, x0, y0, x1 - x0, y1 - y0, H, '#f6f1e6', futon ? '#ddd6c6' : P.furnD, 6, 1);
  // pillow
  wob(g, W / 2 - 34, y0 - H + 5, 68, 30, 9, 4, 1.4); fs(g, '#fffdf6', 2.2);
  // sleeping child
  const hair = ['#6a3f26', '#2a1c18', '#e0b45a', '#8a2f1c'][variant % 4];
  const hx = W / 2 + (variant % 2 ? 6 : -6), hy = y0 - H + 22;
  ell(g, hx, hy, 12, 11); fs(g, '#f7c9a4', 2.2);
  smooth(g, [hx - 12, hy, hx - 11, hy - 11, hx, hy - 14, hx + 11, hy - 11, hx + 12, hy, hx + 5, hy - 6, hx - 4, hy - 5]); fs(g, hair, 2);
  line(g, [hx - 6.5, hy + 2, hx - 4, hy + 3.5, hx - 1.5, hy + 2], OUT, 1.4); line(g, [hx + 1.5, hy + 2, hx + 4, hy + 3.5, hx + 6.5, hy + 2], OUT, 1.4);
  dot(g, hx - 7, hy + 6, 2.2, 'rgba(240,140,120,0.6)'); dot(g, hx + 7, hy + 6, 2.2, 'rgba(240,140,120,0.6)');
  // blanket
  const q = c === 'usa' ? ['#c23a32', '#2f6b4f', '#f1dfb5'] : c === 'finland' ? ['#35608f', '#f3ead8', '#7fa6c9'] : c === 'switzerland' ? ['#c23a32', '#fbf3e3', '#c23a32'] : c === 'japan' ? ['#d9503f', '#f1e8d2', '#3b4f8a'] : ['#2f8a7a', '#f6d04d', '#c8473d'];
  const by = y0 - H + 32;
  wob(g, x0 - 1, by, x1 - x0 + 2, y1 - H - by + 2, 8, 7, 1.4); fs(g, q[0]);
  g.save(); wob(g, x0 + 1, by + 2, x1 - x0 - 2, y1 - H - by - 2, 7, 7, 1.4); g.clip();
  let k = 0;
  for (let y = by + 14; y < y1; y += 24) for (let x = x0; x < x1; x += 24) { g.fillStyle = q[(k++ + Math.floor(y / 24)) % 3]; g.fillRect(x + 1.5, y + 1.5, 21, 21); }
  // body bump highlight
  g.globalAlpha = 0.16; ell(g, hx, by + 60, 22, 52); g.fillStyle = '#ffffff'; g.fill(); g.globalAlpha = 1;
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
    case 'vietnam': // peach blossom branch
      limb(g, cx, ty, cx - 4, ty - 30, 3.5, '#5a3a26', 4); limb(g, cx - 3, ty - 18, cx + 14, ty - 38, 2.6, '#5a3a26', -3); limb(g, cx - 4, ty - 26, cx - 16, ty - 44, 2.4, '#5a3a26', 3);
      for (const [x, y] of [[-4, -32], [14, -39], [-16, -45], [6, -28], [-10, -36], [10, -46], [-2, -48], [-18, -30]]) { dot(g, cx + x, ty + y, 4, '#f6a6c0'); dot(g, cx + x, ty + y, 1.4, '#e0506a'); }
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
function special(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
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
      box(g, 8, 22, W - 16, y1 - 22, 30, P.furnL, P.furn, 4, 1);
      for (let i = 0; i < 2; i++) { rr(g, 14 + i * (W / 2 - 10), y1 - 25, W / 2 - 18, 18, 1.5); fs(g, '#f4ecd6', 1.6); line(g, [14 + i * (W / 2 - 10) + (W / 2 - 18) / 2, y1 - 25, 14 + i * (W / 2 - 10) + (W / 2 - 18) / 2, y1 - 7], P.furn, 1.4); }
      const ty = 22 - 30 + 16;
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
    case 'vietnam': { // scooter with a kumquat pot on the back
      const by = y1 - 2;
      for (const x of [26, W - 26]) { ell(g, x, by - 12, 12.5, 12.5); fs(g, '#2e2a30', 2.6); ell(g, x, by - 12, 5.5, 5.5); fs(g, '#bdb7c4', 1.6); }
      smooth(g, [16, by - 22, 30, by - 30, 44, by - 22, 50, by - 12, 76, by - 12, 82, by - 30, 96, by - 26, 104, by - 14, 96, by - 8, 20, by - 8]); fs(g, '#f1e2b8');
      smooth(g, [18, by - 22, 30, by - 28, 42, by - 22, 46, by - 14, 22, by - 12]); g.fillStyle = '#d8392f'; g.fill();
      rr(g, 20, by - 40, 42, 10, 5); fs(g, '#5a3a26', 2.2); // seat
      limb(g, W - 30, by - 22, W - 40, by - 52, 5, '#d8392f'); // fork / front shield
      smooth(g, [W - 52, by - 50, W - 34, by - 54, W - 30, by - 22, W - 46, by - 20]); fs(g, '#d8392f', 2.4);
      limb(g, W - 48, by - 56, W - 28, by - 58, 3.4, '#2e2a30'); dot(g, W - 30, by - 48, 4, '#fff3b0'); g.strokeStyle = OUT; g.lineWidth = 1.5; g.beginPath(); g.arc(W - 30, by - 48, 4, 0, 7); g.stroke();
      // kumquat pot strapped on the back
      smooth(g, [8, by - 44, 26, by - 44, 23, by - 30, 11, by - 30]); fs(g, '#f3f6fa', 2);
      wob(g, 0, by - 74, 34, 30, 13, 3, 2.4); fs(g, '#3f8a4a', 2.2);
      const R = rng(31); for (let i = 0; i < 9; i++) dot(g, 5 + R() * 24, by - 70 + R() * 22, 2.8, '#ff9a2c');
      line(g, [10, by - 36, 24, by - 36], '#c8473d', 2);
      break;
    }
  }
}
function specialAnim(ctx: Ctx, c: CountryId, W: number, D: number, t: number) {
  const y1 = D - 5;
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
      const ty = 22 - 30 + 16, a = Math.sin(t * 5) * 0.5;
      ctx.save(); ctx.translate(36, ty - 18); ctx.rotate(a - 0.3);
      limb(ctx, 0, 0, 3, -13, 5.5, '#fffdf6', 0, OUT, 1.8);
      ctx.restore();
      break;
    }
    case 'vietnam':
      glow(ctx, W - 30, y1 - 50, 16, '#fff3b0', 0.35 + Math.sin(t * 2) * 0.1);
      break;
  }
}

type Painter = (g: Ctx, c: CountryId, P: CountryPal, W: number, D: number, variant: number) => void;
const PAINT: Partial<Record<FurnitureDef['kind'], Painter>> = {
  fireplace, tree,
  sofa: (g, c, P, W, D) => sofa(g, c, P, W, D, false),
  armchair: (g, c, P, W, D) => sofa(g, c, P, W, D, true),
  table, coffeetable, bed, bookshelf, cabinet, kitchen, plant, dogbed, toybox, lamp, special,
};

export function drawFurniture(ctx: Ctx, f: FurnitureDef, country: CountryId, t: number): void {
  if (f.kind === 'rug') return; // rugs are baked into the floor
  const paint = PAINT[f.kind];
  if (!paint) return;
  const W = f.w * T, D = f.h * T, v = f.variant ?? Math.floor(hash(f.tx, f.ty) * 4);
  const key = `f_${f.kind}_${country}_${f.w}x${f.h}_${f.kind === 'bed' ? v % 4 : 0}`;
  const spr = sprite(key, -12, -TOP_M, W + 24, D + TOP_M + 10, (g) => paint(g, country, COUNTRY[country], W, D, v));
  blit(ctx, spr, -12, -TOP_M);
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (f.kind === 'fireplace') fireplaceAnim(ctx, W, D, t);
  else if (f.kind === 'tree') treeAnim(ctx, W, D, t + f.tx);
  else if (f.kind === 'lamp') lampAnim(ctx, country, W, D, t);
  else if (f.kind === 'special') specialAnim(ctx, country, W, D, t);
  ctx.restore();
}
