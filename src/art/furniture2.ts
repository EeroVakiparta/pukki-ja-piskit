// Round-two furniture: stoves, scooter, altar, water tank, laundry, hay, cow,
// bench, the USA piano and bathtub, the Vietnamese carved sofa set and the
// entry/exit variants of the 'fireplace' piece (see ENTRY in types.ts).
import { ENTRY, PLATFORM_Z, type CountryId } from '../types';
import { type CountryPal, OUT } from './palette';
import { type Ctx, dark, dot, ell, fs, glow, heart, light, limb, line, rng, rr, smooth, star, wob } from './helpers';
import { box, floorShadow } from './fbase';

const ring = (g: Ctx, x: number, y: number, r: number, lw = 1.5) => { g.strokeStyle = OUT; g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
/** Vertical cylinder standing on the floor: base ellipse centre (cx, by). */
function cyl(g: Ctx, cx: number, by: number, rx: number, ry: number, H: number, side: string, top: string) {
  g.beginPath(); g.moveTo(cx - rx, by - H); g.lineTo(cx - rx, by); g.ellipse(cx, by, rx, ry, 0, Math.PI, 0, true); g.lineTo(cx + rx, by - H); g.closePath(); fs(g, side);
  g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(cx - rx * 0.7, by - H, rx * 0.28, H + ry); g.fillStyle = 'rgba(30,10,10,0.16)'; g.fillRect(cx + rx * 0.5, by - H, rx * 0.5, H + ry); g.restore();
  ell(g, cx, by - H, rx, ry); fs(g, top);
}
function tiles(g: Ctx, x: number, y: number, w: number, h: number, s: number, col: string) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.strokeStyle = col; g.lineWidth = 1.3;
  for (let yy = y; yy < y + h; yy += s) for (let xx = x; xx < x + w; xx += s) { g.strokeRect(xx + 0.5, yy + 0.5, s, s); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(xx + 3, yy + 3, s * 0.4, 1.6); }
  g.restore();
}

// ---------------------------------------------------------------- stove ----
export function stove(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
  floorShadow(g, 3, D - 12, W - 6, 12);
  if (W > 100 && D > 100) { // Kachelofen with a bench round it
    const tile = c === 'switzerland' ? '#3f8a5c' : c === 'finland' ? '#f1ece2' : '#5f8f9a', tileD = dark(tile, 0.3);
    box(g, 4, 34, W - 8, D - 40, 20, light(P.furn, 0.15), P.furn, 4, 1); // bench
    line(g, [10, 22, W - 10, 22], P.furnL, 1.6);
    box(g, 20, 22, W - 40, D - 52, 66, light(tile, 0.12), tile, 5, 2); // body
    tiles(g, 22, D - 30 - 64, W - 44, 64, 21.5, tileD);
    box(g, 30, 30, W - 60, D - 76, 100, light(tile, 0.2), tile, 5, 3); // upper tier
    tiles(g, 32, D - 46 - 98, W - 64, 30, 21.5, tileD);
    wob(g, 17, D - 30 - 70, W - 34, 7, 2, 4, 0.5); fs(g, light(tile, 0.3), 2);
    // iron door + hearts
    rr(g, W / 2 - 15, D - 62, 30, 26, 4); fs(g, '#2e2a30', 2.2); rr(g, W / 2 - 10, D - 56, 20, 9, 2); g.fillStyle = '#f2822a'; g.fill();
    for (const x of [36, W - 36]) { heart(g, x, D - 76, 5); fs(g, '#fbf3e3', 1.3); }
    // cushion + mitten drying on the bench
    wob(g, 10, 20, 26, 14, 5, 6, 1); fs(g, '#c23a32', 2); wob(g, W - 34, 22, 20, 12, 5, 7, 1); fs(g, '#fbf3e3', 2);
    return;
  }
  if (W > 100) { // wide: hibachi brazier (Japan) / iron cook stove
    if (c === 'japan') {
      box(g, 14, 20, W - 28, D - 30, 22, P.furnL, P.furn, 5, 1);
      ell(g, W / 2, 12, 40, 15); fs(g, '#3f5a8a'); ell(g, W / 2, 11, 33, 11); fs(g, '#cfc8ba', 2);
      for (const [x, y] of [[-12, 0], [0, 3], [12, -1], [5, -4]]) dot(g, W / 2 + x, 11 + y, 3.6, '#f2622a');
      line(g, [W / 2 + 18, 4, W / 2 + 30, -22], '#8a8a92', 2.2); line(g, [W / 2 + 22, 5, W / 2 + 34, -20], '#8a8a92', 2.2);
      ell(g, W / 2 - 22, 0, 10, 8); fs(g, '#2e2a30', 2); line(g, [W / 2 - 30, -5, W / 2 - 22, -14, W / 2 - 14, -5], OUT, 1.8);
      return;
    }
    box(g, 10, 18, W - 20, D - 26, 40, '#3a3640', '#2e2a30', 4, 1);
    for (const x of [W / 2 - 26, W / 2 + 26]) { ell(g, x, -4, 15, 7); fs(g, '#4a4652', 1.8); ell(g, x, -4, 8, 3.6); ring(g, x, -4, 0.1); }
    rr(g, W / 2 - 24, D - 38, 48, 22, 3); fs(g, '#1e1a22', 2); rr(g, W / 2 - 18, D - 33, 36, 9, 2); g.fillStyle = '#f2822a'; g.fill();
    limb(g, W - 26, -14, W - 26, -112, 11, '#4a4652');
    return;
  }
  if (c === 'finland' || c === 'usa') { // ponttouuni: tall round sheet-metal stove
    const metal = c === 'finland' ? '#6f9488' : '#4a4652', by = D - 14;
    cyl(g, W / 2, by, 24, 9, 94, metal, light(metal, 0.25));
    for (const h of [8, 34, 64, 88]) { g.beginPath(); g.ellipse(W / 2, by - h, 24, 9, 0, 0, Math.PI); g.strokeStyle = dark(metal, 0.35); g.lineWidth = 2; g.stroke(); }
    g.beginPath(); g.ellipse(W / 2, by - 94, 27, 10, 0, 0, Math.PI); g.lineWidth = 4; g.strokeStyle = OUT; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#d9b45a'; g.stroke();
    rr(g, W / 2 - 11, by - 30, 22, 20, 3); fs(g, '#2e2a30', 2.2); rr(g, W / 2 - 7, by - 26, 14, 7, 2); g.fillStyle = '#f2822a'; g.fill();
    rr(g, W / 2 - 8, by - 60, 16, 10, 2); fs(g, '#d9b45a', 1.8);
    // base plate and firewood
    ell(g, W / 2, by + 4, 28, 9); g.strokeStyle = OUT; g.lineWidth = 2; g.stroke();
    limb(g, 6, D - 6, 20, D - 9, 6, '#f1e6cf'); limb(g, 8, D - 12, 21, D - 14, 5, '#e6d6b4');
    return;
  }
  // pot-belly iron stove with a pipe
  const by = D - 12;
  limb(g, W / 2, -10, W / 2, -112, 10, '#4a4652');
  ell(g, W / 2, by - 24, 24, 27); fs(g, '#3a3640');
  ell(g, W / 2, by - 50, 19, 6); fs(g, '#4a4652', 2);
  rr(g, W / 2 - 11, by - 34, 22, 20, 4); fs(g, '#1e1a22', 2); for (let i = 0; i < 3; i++) line(g, [W / 2 - 6 + i * 6, by - 30, W / 2 - 6 + i * 6, by - 18], '#f2822a', 2.6);
  for (const s of [-1, 1]) limb(g, W / 2 + s * 14, by - 4, W / 2 + s * 20, by + 4, 5, '#2e2a30');
}
export function stoveAnim(ctx: Ctx, c: CountryId, W: number, D: number, t: number) {
  const f = 0.42 + Math.sin(t * 9) * 0.07;
  if (W > 100 && D > 100) glow(ctx, W / 2, D - 50, 46, '#ff9a3c', f);
  else if (W > 100 && c === 'japan') glow(ctx, W / 2, 8, 36, '#ff8a3c', f);
  else glow(ctx, W / 2, D - 36, 30, '#ff9a3c', f);
}

// -------------------------------------------------------------- scooter ----
export function scooter(g: Ctx, _c: CountryId, _P: CountryPal, W: number, D: number, v: number) {
  const body = ['#d8392f', '#3f6fb5', '#f1e2b8', '#2f8a7a'][v % 4];
  if (W >= D) { // side view
    floorShadow(g, 6, D - 11, W - 12, 11);
    const by = D - 7, ox = (W - 128) / 2;
    g.save(); g.translate(ox, 0);
    for (const x of [26, 102]) { ell(g, x, by - 13, 13.5, 13.5); fs(g, '#2e2a30', 2.6); ell(g, x, by - 13, 6, 6); fs(g, '#bdb7c4', 1.6); }
    limb(g, 98, by - 24, 86, by - 62, 6, '#8a8a92'); // fork
    smooth(g, [14, by - 24, 28, by - 36, 46, by - 30, 52, by - 14, 78, by - 14, 84, by - 34, 92, by - 30, 96, by - 12, 86, by - 8, 20, by - 8]); fs(g, body);
    smooth(g, [78, by - 58, 92, by - 62, 96, by - 24, 82, by - 22]); fs(g, body, 2.4); // front shield
    line(g, [22, by - 22, 44, by - 20], light(body, 0.4), 2.4);
    rr(g, 14, by - 46, 50, 12, 6); fs(g, '#3a2a26', 2.2); // seat
    rr(g, 4, by - 40, 14, 6, 2); fs(g, '#8a8a92', 1.8); // rack
    limb(g, 76, by - 66, 98, by - 68, 4, '#2e2a30'); // handlebar
    dot(g, 94, by - 54, 5, '#fff3b0'); ring(g, 94, by - 54, 5);
    line(g, [80, by - 68, 76, by - 80], OUT, 1.8); ell(g, 75, by - 83, 4.5, 3.4); fs(g, '#cfe0ea', 1.5);
    // helmet on the seat
    g.beginPath(); g.arc(38, by - 48, 11, Math.PI, 0); g.closePath(); fs(g, '#f6d04d', 2.2); line(g, [27, by - 48, 51, by - 48], OUT, 2);
    g.restore();
    return;
  }
  // parked nose-up: seen from behind
  floorShadow(g, 10, D - 12, W - 20, 12);
  const cx = W / 2, by = D - 8;
  rr(g, cx - 7, by - 30, 14, 30, 6); fs(g, '#2e2a30', 2.4); // rear wheel
  smooth(g, [cx - 19, by - 22, cx - 21, by - 58, cx - 12, by - 80, cx + 12, by - 80, cx + 21, by - 58, cx + 19, by - 22]); fs(g, body);
  rr(g, cx - 9, by - 34, 18, 9, 3); fs(g, '#e0332c', 1.8); // tail light
  rr(g, cx - 11, by - 22, 22, 9, 1.5); fs(g, '#f6f1e6', 1.6); line(g, [cx - 7, by - 17.5, cx + 7, by - 17.5], OUT, 1.6); // plate
  wob(g, cx - 15, by - 100, 30, 44, 10, 3, 1); fs(g, '#3a2a26', 2.4); // seat
  line(g, [cx - 9, by - 92, cx + 9, by - 92], '#5a4640', 1.6);
  smooth(g, [cx - 18, by - 98, cx - 20, by - 124, cx + 20, by - 124, cx + 18, by - 98]); fs(g, body, 2.4); // front shield
  limb(g, cx - 27, by - 126, cx + 27, by - 126, 4.5, '#2e2a30'); // handlebar
  for (const s of [-1, 1]) { line(g, [cx + s * 22, by - 128, cx + s * 26, by - 140], OUT, 1.8); ell(g, cx + s * 27, by - 143, 5, 3.8); fs(g, '#cfe0ea', 1.5); }
  g.beginPath(); g.arc(cx, by - 100, 11, Math.PI, 0); g.closePath(); fs(g, '#f6d04d', 2.2);
}

// ---------------------------------------------------------------- altar ----
export function altar(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
  floorShadow(g, 3, D - 11, W - 6, 11);
  const y1 = D - 5;
  if (c === 'japan') { // butsudan: lacquer cabinet, doors open, gold inside
    box(g, 14, 22, W - 28, y1 - 22, 30, '#3a2620', '#2a1a16', 4, 1);
    rr(g, 26, y1 - 24, W - 52, 14, 2); fs(g, '#3a2620', 1.6); dot(g, W / 2, y1 - 17, 2, '#d9b45a');
    rr(g, 24, -104, W - 48, 100, 3); fs(g, '#2a1a16', 2.6);
    rr(g, 31, -97, W - 62, 86, 2); fs(g, '#e0b64a', 2);
    g.save(); rr(g, 31, -97, W - 62, 86, 2); g.clip(); g.fillStyle = '#f4d67a'; g.fillRect(31, -97, W - 62, 30); g.fillStyle = '#c99a34'; g.fillRect(31, -40, W - 62, 4); g.fillRect(31, -24, W - 62, 4); g.restore();
    // open doors
    for (const s of [-1, 1]) { smooth(g, [W / 2 + s * (W / 2 - 24), -104, W / 2 + s * (W / 2 - 6), -96, W / 2 + s * (W / 2 - 6), -8, W / 2 + s * (W / 2 - 24), -4]); fs(g, '#3a2620', 2.4); line(g, [W / 2 + s * (W / 2 - 15), -88, W / 2 + s * (W / 2 - 15), -16], '#d9b45a', 1.4); }
    // small seated figure, offerings, bell
    ell(g, W / 2, -58, 9, 12); fs(g, '#c99a34', 1.8); dot(g, W / 2, -74, 5.5, '#c99a34'); ring(g, W / 2, -74, 5.5);
    ell(g, W / 2, -84, 13, 5); g.strokeStyle = '#fff3b0'; g.lineWidth = 1.5; g.stroke();
    rr(g, W / 2 - 24, -34, 8, 10, 2); fs(g, '#fffdf6', 1.5); dot(g, W / 2 + 20, -30, 4.5, '#ff9a2c'); ring(g, W / 2 + 20, -30, 4.5, 1.3);
    ell(g, W / 2, -12, 8, 5); fs(g, '#8a6a2a', 1.8); line(g, [W / 2 + 12, -12, W / 2 + 24, -18], '#7a4a2a', 2.6);
    return;
  }
  // Vietnamese ancestor altar: dark red cabinet, photo, incense, fruit, candles
  const wood = '#6a2a22', woodD = '#4d1b16';
  box(g, 8, 22, W - 16, y1 - 22, 46, '#7a3228', wood, 4, 1);
  for (let i = 0; i < 2; i++) { rr(g, 15 + i * (W / 2 - 10), y1 - 40, W / 2 - 20, 32, 2); fs(g, woodD, 1.6); g.strokeStyle = '#d9b45a'; g.lineWidth = 1.3; g.beginPath(); g.arc(15 + i * (W / 2 - 10) + (W / 2 - 20) / 2, y1 - 24, 8, 0, 7); g.stroke(); }
  // back board with gold scrolls
  rr(g, 12, -108, W - 24, 86, 3); fs(g, wood, 2.6);
  rr(g, 18, -102, W - 36, 16, 2); fs(g, '#c8473d', 1.6); for (let i = 0; i < 4; i++) { rr(g, W / 2 - 30 + i * 17, -98, 9, 8, 1.5); g.fillStyle = '#f6d04d'; g.fill(); }
  for (const x of [20, W - 30]) { rr(g, x, -82, 10, 54, 1.5); fs(g, '#c8473d', 1.5); for (let k = 0; k < 4; k++) dot(g, x + 5, -75 + k * 13, 2.4, '#f6d04d'); }
  // framed photo
  rr(g, W / 2 - 15, -80, 30, 36, 2); fs(g, '#d9b45a', 2.2); g.fillStyle = '#e9e1cf'; g.fillRect(W / 2 - 11, -76, 22, 28);
  dot(g, W / 2, -66, 5.5, '#8a8078'); smooth(g, [W / 2 - 9, -48, W / 2 - 7, -58, W / 2 + 7, -58, W / 2 + 9, -48]); g.fillStyle = '#8a8078'; g.fill();
  const ty = -24 + 6;
  // incense bowl
  smooth(g, [W / 2 - 11, ty - 12, W / 2 + 11, ty - 12, W / 2 + 8, ty, W / 2 - 8, ty]); fs(g, '#d9b45a', 2);
  for (const dx of [-4, 0, 4]) line(g, [W / 2 + dx, ty - 12, W / 2 + dx * 1.8, ty - 34], '#c8473d', 1.4);
  // fruit plate (five fruits) and flowers
  ell(g, 44, ty + 2, 17, 6); fs(g, '#f3f6fa', 1.8);
  for (const [x, y, col] of [[36, -5, '#ff9a2c'], [46, -7, '#f6d04d'], [54, -4, '#7fb86a'], [41, -13, '#e0506a'], [50, -14, '#ff9a2c']] as Array<[number, number, string]>) { dot(g, x, ty + y, 5.2, col); ring(g, x, ty + y, 5.2, 1.3); }
  smooth(g, [W - 50, ty - 12, W - 38, ty - 12, W - 40, ty + 2, W - 48, ty + 2]); fs(g, '#3f6fb5', 1.8);
  for (const [x, y] of [[-50, -22], [-44, -28], [-38, -21]]) { line(g, [W - 44, ty - 12, W + x, ty + y + 4], '#3f8a4a', 1.6); dot(g, W + x, ty + y, 4.2, '#f6d04d'); ring(g, W + x, ty + y, 4.2, 1.2); }
  // red electric candles (flame is animated)
  for (const x of [22, W - 22]) { rr(g, x - 3.5, ty - 20, 7, 22, 2); fs(g, '#e0332c', 1.8); ell(g, x, ty + 2, 7, 3); fs(g, '#d9b45a', 1.5); }
}
export function altarAnim(ctx: Ctx, c: CountryId, W: number, _D: number, t: number) {
  if (c === 'japan') { glow(ctx, W / 2, -60, 44, '#ffd77a', 0.3 + Math.sin(t * 1.5) * 0.05); return; }
  const ty = -18;
  for (const x of [22, W - 22]) {
    glow(ctx, x, ty - 24, 20, '#ff5a3c', 0.5 + Math.sin(t * 3 + x) * 0.08);
    smooth(ctx, [x - 2.6, ty - 20, x, ty - 29, x + 2.6, ty - 20]); ctx.fillStyle = '#ffd24d'; ctx.fill();
  }
  for (let i = 0; i < 3; i++) { // incense smoke
    const k = (t * 0.3 + i / 3) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.35;
    ell(ctx, W / 2 + Math.sin(k * 6 + i) * 6, ty - 38 - k * 40, 3 + k * 6, 3 + k * 5); ctx.fillStyle = '#f4f8ff'; ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------ watertank ----
export function watertank(g: Ctx, _c: CountryId, _P: CountryPal, W: number, D: number) {
  floorShadow(g, 4, D - 16, W - 8, 16);
  const by = D - 8, x0 = 10, x1 = W - 10, ry = Math.min(34, D * 0.27), cy = by - 34 - ry;
  // frame
  for (const x of [x0 + 12, x1 - 12]) { limb(g, x, by, x, cy + ry - 6, 5, '#8a8a92'); limb(g, x - 10, by, x + 10, by - 26, 3, '#8a8a92'); }
  line(g, [x0 + 4, by - 30, x1 - 4, by - 30], OUT, 5); line(g, [x0 + 4, by - 30, x1 - 4, by - 30], '#a2a2aa', 2.4);
  // horizontal stainless cylinder
  g.beginPath(); g.moveTo(x0 + 12, cy - ry); g.lineTo(x1 - 12, cy - ry); g.ellipse(x1 - 12, cy, 12, ry, 0, -Math.PI / 2, Math.PI / 2); g.lineTo(x0 + 12, cy + ry); g.ellipse(x0 + 12, cy, 12, ry, 0, Math.PI / 2, -Math.PI / 2); g.closePath();
  fs(g, '#c9d2dc');
  g.save(); g.clip();
  g.fillStyle = '#eef3f8'; g.fillRect(x0, cy - ry + 7, W, 9); g.fillStyle = '#9aa6b4'; g.fillRect(x0, cy + ry - 16, W, 16); g.fillStyle = '#b4bfcc'; g.fillRect(x0, cy + 2, W, 8);
  g.fillStyle = '#3f6fb5'; g.fillRect(W / 2 - 24, cy - 10, 48, 15); g.fillStyle = '#f6f1e6'; star(g, W / 2 - 14, cy - 2.5, 5); g.fill(); g.fillRect(W / 2 - 5, cy - 5, 24, 2.4); g.fillRect(W / 2 - 5, cy, 16, 2.4);
  g.strokeStyle = '#8a96a4'; g.lineWidth = 1.6; for (const k of [0.22, 0.78]) { const x = x0 + (x1 - x0) * k; g.beginPath(); g.ellipse(x, cy, 7, ry, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); }
  g.restore();
  rr(g, W / 2 - 9, cy - ry - 7, 18, 9, 3); fs(g, '#a2a2aa', 2); // lid
  limb(g, x1 - 6, cy + 6, x1 - 2, by, 4.5, '#3f6fb5', 6); // pipe
}

// -------------------------------------------------------------- laundry ----
const WASH: Array<[number, string, number, number]> = [[0.12, '#f6f1e6', 20, 28], [0.3, '#3f6fb5', 16, 22], [0.47, '#e0506a', 22, 26], [0.66, '#f6d04d', 14, 18], [0.83, '#f6f1e6', 18, 30]];
export function laundry(g: Ctx, _c: CountryId, _P: CountryPal, W: number, D: number) {
  floorShadow(g, 6, D - 10, W - 12, 9);
  const by = D - 6, top = by - 40;
  for (const x of [12, W - 12]) { limb(g, x - 8, by, x + 6, top, 3.4, '#bdb7c4'); limb(g, x + 8, by, x - 6, top, 3.4, '#bdb7c4'); }
  for (const dy of [0, 7]) { line(g, [8, top + dy, W - 8, top + dy], OUT, 3.6); line(g, [8, top + dy, W - 8, top + dy], '#e6e2ea', 1.6); }
  // basket
  smooth(g, [W / 2 - 13, by - 12, W / 2 + 13, by - 12, W / 2 + 10, by, W / 2 - 10, by]); fs(g, '#d9a15a', 2); line(g, [W / 2 - 11, by - 6, W / 2 + 11, by - 6], '#a8683a', 1.4);
}
export function laundryAnim(ctx: Ctx, W: number, D: number, t: number) {
  const top = D - 46;
  WASH.forEach(([k, col, w, h], i) => {
    const x = 8 + (W - 16) * k, a = Math.sin(t * 1.6 + i * 1.3) * 0.09;
    ctx.save(); ctx.translate(x, top + (i % 2) * 7); ctx.rotate(a);
    if (i === 2) { smooth(ctx, [-w / 2, 0, -w / 2 - 6, 6, -w / 2 - 2, 11, -w / 2 + 2, 8, -w / 2 + 2, h, w / 2 - 2, h, w / 2 - 2, 8, w / 2 + 2, 11, w / 2 + 6, 6, w / 2, 0]); fs(ctx, col, 2); }
    else if (i === 3) { smooth(ctx, [-4, 0, 4, 0, 4.5, h - 6, 10, h - 3, 9, h + 2, -4, h + 1]); fs(ctx, col, 2); }
    else { wob(ctx, -w / 2, 0, w, h, 2, i + 3, 1); fs(ctx, col, 2); if (i === 1) line(ctx, [-w / 2 + 3, h * 0.5, w / 2 - 3, h * 0.5], '#f6f1e6', 2); }
    dot(ctx, -w / 2 + 3, 0, 1.8, '#c8473d'); dot(ctx, w / 2 - 3, 0, 1.8, '#c8473d');
    ctx.restore();
  });
}

// ------------------------------------------------------------------ hay ----
export function hay(g: Ctx, _c: CountryId, _P: CountryPal, W: number, D: number) {
  floorShadow(g, 4, D - 10, W - 8, 10);
  const x0 = 6, y0 = 18, w = W - 12, d = D - 26, H = 20;
  box(g, x0, y0, w, d, H, '#e6c45a', '#c9a23a', 5, 3);
  const R = rng(W * 7 + D);
  for (let i = 0; i < 26; i++) { const x = x0 + 4 + R() * (w - 12), y = y0 - H + 3 + R() * (d + H - 8); line(g, [x, y, x + 5 + R() * 6, y + (R() - 0.5) * 3], R() > 0.5 ? '#f6e08a' : '#a8842a', 1.2); }
  for (const k of [0.3, 0.7]) { const x = x0 + w * k; line(g, [x, y0 - H + 1, x, y0 + d - 1], '#7a4a2a', 2); }
  // loose straws poking out
  for (const [x, y, dx, dy] of [[x0, y0 + 4, -6, -4], [x0 + w, y0 + 10, 7, -3], [x0 + 12, y0 + d, -3, 5], [x0 + w - 8, y0 - H, 4, -6]]) line(g, [x, y, x + dx, y + dy], '#e6c45a', 1.6);
}

// ------------------------------------------------------------------ cow ----
// Head position (animated jaw, ear and bell live there).
const cowHead = (W: number, D: number): [number, number] => [W - 30, D - 40];
export function cow(g: Ctx, _c: CountryId, _P: CountryPal, W: number, D: number) {
  floorShadow(g, 4, D - 12, W - 8, 12);
  const by = D - 6, coat = '#b5683a', white = '#fbf3e3';
  // straw bed
  ell(g, W / 2, by - 4, W / 2 - 4, 12); g.fillStyle = '#e6c45a'; g.fill();
  const R = rng(61); for (let i = 0; i < 16; i++) { const x = 8 + R() * (W - 16); line(g, [x, by - 2 - R() * 6, x + 8, by - 4 - R() * 6], '#c9a23a', 1.2); }
  // tail
  limb(g, 14, by - 26, 6, by - 8, 3, coat, -4); wob(g, 1, by - 10, 9, 8, 4, 2, 1); fs(g, white, 1.6);
  // lying body
  smooth(g, [12, by - 6, 10, by - 30, 26, by - 46, 62, by - 48, 88, by - 40, 98, by - 20, 92, by - 5, 50, by - 2]); fs(g, coat);
  g.save(); smooth(g, [12, by - 6, 10, by - 30, 26, by - 46, 62, by - 48, 88, by - 40, 98, by - 20, 92, by - 5, 50, by - 2]); g.clip();
  wob(g, 30, by - 54, 26, 26, 10, 4, 3); g.fillStyle = white; g.fill(); wob(g, 58, by - 22, 30, 24, 10, 5, 3); g.fill(); wob(g, 6, by - 20, 16, 18, 8, 6, 2); g.fill();
  g.restore();
  // folded legs
  limb(g, 78, by - 6, 96, by - 3, 8, white, 2); rr(g, 94, by - 8, 9, 8, 3); fs(g, '#3a2a26', 1.8);
  limb(g, 26, by - 6, 44, by - 3, 8, coat, 2); rr(g, 42, by - 8, 9, 8, 3); fs(g, '#3a2a26', 1.8);
  // neck + head (jaw is animated)
  const [hx, hy] = cowHead(W, D);
  limb(g, 86, by - 34, hx - 6, hy + 4, 20, coat);
  for (const s of [-1, 1]) { smooth(g, [hx + s * 9, hy - 13, hx + s * 17, hy - 22, hx + s * 13, hy - 9]); fs(g, '#f1e6cf', 1.8); } // horns
  ell(g, hx - 17, hy - 6, 8, 4.5, -0.3); fs(g, coat, 2); // far ear
  wob(g, hx - 14, hy - 15, 28, 26, 10, 8, 1); fs(g, coat);
  smooth(g, [hx - 4, hy - 14, hx + 4, hy - 14, hx + 5, hy + 2, hx - 5, hy + 2]); g.fillStyle = white; g.fill(); // blaze
  // sleepy eyes
  line(g, [hx - 9, hy - 4, hx - 6, hy - 2.5, hx - 3, hy - 4], OUT, 1.6); line(g, [hx + 3, hy - 4, hx + 6, hy - 2.5, hx + 9, hy - 4], OUT, 1.6);
}
export function cowAnim(ctx: Ctx, W: number, D: number, t: number) {
  const [hx, hy] = cowHead(W, D);
  const chew = Math.sin(t * 5), jx = chew * 2.2, jy = Math.abs(Math.cos(t * 5)) * 1.6;
  // jaw under the muzzle, then the muzzle
  ell(ctx, hx + jx, hy + 13 + jy, 9, 5); fs(ctx, '#e8b4a0', 2);
  ell(ctx, hx, hy + 8, 12, 8); fs(ctx, '#f4c8b4', 2.2);
  dot(ctx, hx - 4.5, hy + 7, 1.6, OUT); dot(ctx, hx + 4.5, hy + 7, 1.6, OUT);
  line(ctx, [hx + 8 + jx, hy + 14 + jy, hx + 15 + jx, hy + 17 + jy], '#e6c45a', 1.4); // a straw
  // near ear flicks now and then
  const fl = t % 4 < 0.4 ? Math.sin(((t % 4) / 0.4) * Math.PI) * 0.5 : 0;
  ctx.save(); ctx.translate(hx + 13, hy - 7); ctx.rotate(0.3 - fl); ell(ctx, 6, 0, 8, 4.5); fs(ctx, '#b5683a', 2); ctx.restore();
  // bell
  const sw = Math.sin(t * 5) * 0.08;
  ctx.save(); ctx.translate(hx - 8, hy + 14); ctx.rotate(sw);
  line(ctx, [-6, -3, 6, -3], '#c23a32', 4);
  smooth(ctx, [-5, 0, 5, 0, 7, 11, -7, 11]); fs(ctx, '#d9a441', 2); dot(ctx, 0, 12, 2, OUT);
  ctx.restore();
  // Zzz
  const k = (t * 0.4) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.8;
  ctx.font = `bold ${8 + k * 5}px sans-serif`; ctx.fillStyle = '#f4f8ff'; ctx.fillText('z', hx + 16 + k * 8, hy - 20 - k * 18);
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- bench ----
export function bench(g: Ctx, c: CountryId, P: CountryPal, W: number, D: number) {
  floorShadow(g, 3, D - 10, W - 6, 10);
  const H = PLATFORM_Z, wide = W >= D;
  const x0 = wide ? 4 : 10, x1 = W - (wide ? 4 : 10), y0 = wide ? 12 : 6, y1 = D - (wide ? 8 : 5);
  const painted = c === 'finland' ? '#7fa6a0' : null;
  const top = c === 'japan' ? '#c9a878' : painted ? light(painted, 0.2) : P.furnL, front = c === 'japan' ? '#a07c50' : painted ?? P.furn;
  if (c === 'switzerland' && wide) { // Eckbank back board with heart cut-outs
    wob(g, x0, y0 - H - 30, x1 - x0, 34, 4, 5, 0.8); fs(g, P.furn);
    line(g, [x0 + 6, y0 - H - 22, x1 - 6, y0 - H - 22], P.furnL, 1.8);
    for (let x = x0 + 22; x < x1 - 10; x += 34) { heart(g, x, y0 - H - 10, 5); g.fillStyle = P.furnD; g.fill(); }
  }
  if (c === 'switzerland' && !wide) { wob(g, x0 - 4, y0 - H - 4, 10, y1 - y0 + 4, 3, 5, 0.8); fs(g, P.furn); }
  // legs (dark gap under the seat), then the seat slab
  g.fillStyle = 'rgba(30,14,10,0.55)'; g.fillRect(x0 + 6, y1 - H + 8, x1 - x0 - 12, H - 10);
  for (const x of [x0 + 2, x1 - 9]) { rr(g, x, y1 - H + 6, 7, H - 6, 2); fs(g, dark(front, 0.15), 2); }
  wob(g, x0, y1 - H, x1 - x0, 9, 2, 3, 0.6); fs(g, front);
  wob(g, x0, y0 - H, x1 - x0, y1 - y0, 4, 1, 0.8); fs(g, top);
  // boards
  if (wide) for (let y = y0 - H + 12; y < y1 - H - 4; y += 12) line(g, [x0 + 4, y, x1 - 4, y], dark(top, 0.18), 1.3);
  else for (let x = x0 + 12; x < x1 - 4; x += 12) line(g, [x, y0 - H + 4, x, y1 - H - 4], dark(top, 0.18), 1.3);
  // dressing
  const cx = W / 2, cy = (y0 + y1) / 2 - H;
  if (c === 'switzerland') { wob(g, cx - 20, cy - 9, 40, 18, 5, 7, 1); fs(g, '#c23a32', 2); g.fillStyle = '#fbf3e3'; g.fillRect(cx - 2, cy - 6, 4, 12); g.fillRect(cx - 6, cy - 2, 12, 4); }
  else if (c === 'japan') { wob(g, cx - 13, cy - 11, 26, 22, 5, 7, 1); fs(g, '#3b4f8a', 2); dot(g, cx, cy, 2, '#f1e8d2'); }
  else if (c === 'finland') { for (let i = 0; i < 5; i++) { g.fillStyle = ['#c8473d', '#f3ead8', '#35608f', '#f3ead8', '#c8473d'][i]; if (wide) g.fillRect(cx - 20 + i * 8, y0 - H + 3, 8, y1 - y0 - 6); else g.fillRect(x0 + 3, cy - 20 + i * 8, x1 - x0 - 6, 8); } }
  else if (c === 'vietnam') { ell(g, cx, cy, 9, 6); fs(g, '#3f9a8c', 2); line(g, [cx + 8, cy - 2, cx + 14, cy - 6], OUT, 2); }
}

// ------------------------------------------------- USA piano + bathtub ----
export function piano(g: Ctx, P: CountryPal, W: number, D: number) {
  floorShadow(g, 3, D - 11, W - 6, 11);
  const y1 = D - 5, wood = '#4d2b19', woodL = '#6a3f26';
  box(g, 8, 14, W - 16, 18, 74, woodL, wood, 4, 1); // upright case
  rr(g, 18, -52, W - 36, 32, 2); fs(g, dark(wood, 0.2), 1.8);
  // music desk with a carol sheet
  smooth(g, [W / 2 - 20, -22, W / 2 + 20, -22, W / 2 + 17, -48, W / 2 - 17, -48]); fs(g, '#fffdf6', 2);
  for (let i = 0; i < 4; i++) line(g, [W / 2 - 13, -43 + i * 5, W / 2 + 13, -43 + i * 5], '#8a8078', 1); dot(g, W / 2 - 6, -36, 1.8, OUT); dot(g, W / 2 + 4, -31, 1.8, OUT);
  // keyboard
  box(g, 6, 30, W - 12, y1 - 36, 30, woodL, wood, 3, 2);
  rr(g, 12, 3, W - 24, 12, 1.5); fs(g, '#fffdf6', 2);
  for (let x = 17; x < W - 14; x += 5.2) line(g, [x, 4, x, 14], '#b9b2a4', 0.9);
  g.fillStyle = OUT; for (let i = 0, x = 15.5; x < W - 16; x += 5.2, i++) if (i % 7 !== 2 && i % 7 !== 6) g.fillRect(x, 3.5, 3, 7);
  for (const s of [-1, 1]) limb(g, W / 2 + s * (W / 2 - 14), y1 - 26, W / 2 + s * (W / 2 - 14), y1 - 2, 6, wood);
  // candle + holly on top
  rr(g, 22, -76, 6, 14, 2); fs(g, '#fff7e8', 1.6); smooth(g, [22.5, -76, 25, -84, 27.5, -76]); g.fillStyle = '#ffc94d'; g.fill();
  for (const [x, a] of [[W - 34, -0.4], [W - 26, 0.5]]) { ell(g, x, -64, 7, 3.4, a); fs(g, '#2f7d4a', 1.4); } dot(g, W - 30, -63, 2.6, '#d8392f'); dot(g, W - 27, -66, 2.2, '#d8392f');
  void P;
}
export function bathtub(g: Ctx, W: number, D: number) {
  floorShadow(g, 4, D - 10, W - 8, 10);
  const by = D - 5, x0 = 8, x1 = W - 8, rim = by - 38;
  for (const x of [x0 + 14, x1 - 14]) { smooth(g, [x - 6, by - 12, x + 6, by - 12, x + 8, by, x - 8, by]); fs(g, '#d9b45a', 2); } // claw feet
  smooth(g, [x0, rim, x1, rim, x1 - 6, by - 10, x1 - 22, by - 5, x0 + 22, by - 5, x0 + 6, by - 10]); fs(g, '#fbf7ee');
  line(g, [x0 + 12, by - 12, x1 - 20, by - 12], '#d6cfbf', 2);
  g.beginPath(); g.ellipse(W / 2, rim, (x1 - x0) / 2 + 3, 15, 0, 0, 7); fs(g, '#fffdf6');
  g.beginPath(); g.ellipse(W / 2, rim + 1, (x1 - x0) / 2 - 5, 10, 0, 0, 7); fs(g, '#a8d8e8', 2);
  // faucet
  limb(g, x0 + 10, rim + 2, x0 + 10, rim - 22, 4, '#d9b45a'); limb(g, x0 + 10, rim - 22, x0 + 22, rim - 16, 4, '#d9b45a'); dot(g, x0 + 4, rim - 14, 3, '#c23a32'); ring(g, x0 + 4, rim - 14, 3, 1.3);
  // rubber duck
  ell(g, W / 2 + 18, rim, 8, 5.5); fs(g, '#f6d04d', 1.8); dot(g, W / 2 + 24, rim - 7, 5, '#f6d04d'); ring(g, W / 2 + 24, rim - 7, 5); smooth(g, [W / 2 + 28, rim - 7.5, W / 2 + 33, rim - 6, W / 2 + 28, rim - 4.5]); fs(g, '#f2822a', 1.2); dot(g, W / 2 + 25, rim - 8.5, 1, OUT);
  // towel over the foot end
  wob(g, x1 - 22, rim - 6, 18, 30, 3, 4, 1); fs(g, '#c23a32', 2); line(g, [x1 - 20, rim + 16, x1 - 6, rim + 16], '#fbf3e3', 2);
}
export function bathtubAnim(ctx: Ctx, W: number, D: number, t: number) {
  const rim = D - 43;
  for (let i = 0; i < 7; i++) {
    const k = (t * 0.25 + i / 7) % 1, x = W / 2 - 34 + ((i * 37) % 44) + Math.sin(t + i) * 2;
    ctx.globalAlpha = 0.85 * (1 - k * k);
    ctx.beginPath(); ctx.arc(x, rim - 2 - k * 26, 3 + (i % 3) * 1.6, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill(); ctx.strokeStyle = '#8ab8cc'; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// ------------------------------------ Vietnam: carved wooden sofa set ----
export function carvedSofa(g: Ctx, W: number, D: number) {
  floorShadow(g, 3, D - 11, W - 6, 11);
  const y1 = D - 5, wood = '#5a2a1c', woodL = '#7a3f28', woodD = '#3f1c12', pearl = '#e8e4d6';
  // tall carved back
  smooth(g, [8, -18, 8, -58, 30, -64, W / 2, -78, W - 30, -64, W - 8, -58, W - 8, -18]); fs(g, wood);
  rr(g, 20, -54, W - 40, 30, 3); fs(g, woodD, 1.8);
  // mother-of-pearl inlay: crane, pine and clouds
  ell(g, W / 2, -40, 9, 5.5); g.fillStyle = pearl; g.fill(); line(g, [W / 2 + 7, -42, W / 2 + 15, -49], pearl, 2); line(g, [W / 2 - 2, -35, W / 2 - 4, -27], pearl, 1.4); line(g, [W / 2 + 2, -35, W / 2 + 3, -27], pearl, 1.4);
  for (const x of [34, W - 34]) for (const [dx, dy] of [[0, 0], [-5, 5], [5, 5], [0, 9]]) dot(g, x + dx, -44 + dy, 2.4, pearl);
  star(g, W / 2, -68, 4.5); g.fillStyle = '#d9b45a'; g.fill();
  // seat
  box(g, 6, 12, W - 12, y1 - 12, 24, woodL, wood, 4, 1);
  for (let x = 18; x < W - 12; x += 13) line(g, [x, y1 - 20, x, y1 - 5], woodD, 1.4);
  line(g, [10, y1 - 22, W - 10, y1 - 22], '#d9b45a', 1.4);
  // scroll arms
  for (const s of [-1, 1]) { const x = W / 2 + s * (W / 2 - 9); limb(g, x, -20, x, 6, 9, wood); g.beginPath(); g.arc(x, -22, 6.5, 0, 7); fs(g, woodL, 2); dot(g, x, -22, 2, '#d9b45a'); }
  // red cushions, tea tray
  for (const x of [26, W - 58]) { wob(g, x, -10, 32, 18, 5, x, 1); fs(g, '#c8473d', 2); line(g, [x + 6, -1, x + 26, -1], '#f6d04d', 1.4); }
  ell(g, W / 2, 0, 12, 6); fs(g, '#3f1c12', 1.6); ell(g, W / 2 - 2, -3, 6, 4.5); fs(g, '#f3f6fa', 1.6); line(g, [W / 2 + 4, -4, W / 2 + 8, -7], OUT, 1.6); ell(g, W / 2 + 8, 1, 2.6, 1.8); fs(g, '#f3f6fa', 1.2);
}

// ------------------------------------------------------- entry variants ----
/** Night-sky opening: the visible promise that this is the way out. */
function skyHole(g: Ctx, x: number, y: number, w: number, h: number, r: number) {
  rr(g, x, y, w, h, r); fs(g, '#1b2452', 2.6);
  g.save(); rr(g, x, y, w, h, r); g.clip();
  const R = rng(w * 3 + h);
  for (let i = 0; i < 9; i++) dot(g, x + R() * w, y + R() * h, 0.9 + R() * 0.7, '#ffffff');
  dot(g, x + w * 0.72, y + h * 0.36, Math.min(w, h) * 0.2, '#fff3c8');
  g.restore();
}
function ladderShape(g: Ctx, x0: number, y0: number, x1: number, y1: number, w: number, col: string, rungs: number) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = (-dy / l) * w / 2, ny = (dx / l) * w / 2;
  for (let i = 1; i <= rungs; i++) { const k = i / (rungs + 1); limb(g, x0 + dx * k + nx, y0 + dy * k + ny, x0 + dx * k - nx, y0 + dy * k - ny, 3.4, light(col, 0.15), 0, OUT, 1.8); }
  limb(g, x0 + nx, y0 + ny, x1 + nx, y1 + ny, 5, col); limb(g, x0 - nx, y0 - ny, x1 - nx, y1 - ny, 5, col);
}

export function entry(g: Ctx, v: number, c: CountryId, P: CountryPal, W: number, D: number) {
  const bot = D - 4, cx = W / 2;
  floorShadow(g, 2, D - 10, W - 4, 12);
  switch (v) {
    case ENTRY.range: {
      if (c === 'switzerland') { // open hearth on a stone base under a wide smoke hood
        box(g, 8, 10, W - 16, bot - 10, 16, '#a2a2aa', '#76767f', 4, 1);
        tiles(g, 8, bot - 16, W - 16, 16, 22, '#5d5d66');
        // back wall, sooty
        rr(g, 16, -66, W - 32, 62, 3); fs(g, '#4a3a36', 2.4);
        // hood: big plastered funnel
        smooth(g, [2, -52, 26, -86, 44, -112, W - 44, -112, W - 26, -86, W - 2, -52]); fs(g, '#e9e1cf');
        line(g, [6, -54, W - 6, -54], '#7a4a2a', 6); line(g, [6, -54, W - 6, -54], P.furnL, 2);
        skyHole(g, cx - 13, -110, 26, 15, 3);
        // swing arm with a kettle
        limb(g, 24, -8, 24, -46, 4, '#2e2a30'); limb(g, 24, -44, 62, -44, 3.4, '#2e2a30'); line(g, [58, -44, 58, -26], OUT, 2);
        smooth(g, [46, -26, 70, -26, 66, -8, 50, -8]); fs(g, '#3a3640', 2.2);
        // logs
        limb(g, cx + 4, -6, cx + 36, -9, 7, '#7a4a2a'); limb(g, cx + 8, -11, cx + 38, -5, 6, '#8f5a34');
        // heart towel
        rr(g, W - 30, -48, 12, 20, 2); fs(g, '#fbf3e3', 1.6); heart(g, W - 24, -38, 3.4); g.fillStyle = '#c23a32'; g.fill();
        return;
      }
      // Finnish puuhella + leivinuuni: white plastered block, iron range, hood, white stack
      const white = '#f4efe4', whiteD = '#d6cfbf';
      rr(g, 40, -116, W - 80, 60, 2); fs(g, white, 2.6); // chimney stack
      line(g, [46, -112, 46, -60], '#ffffff', 2);
      smooth(g, [4, -40, 22, -64, W - 22, -64, W - 4, -40]); fs(g, white); // hood
      line(g, [6, -40, W - 6, -40], OUT, 5); line(g, [6, -40, W - 6, -40], '#2e2a30', 2);
      skyHole(g, cx - 10, -112, 20, 12, 2);
      rr(g, 10, -38, W - 20, 40, 2); fs(g, whiteD, 2.2); // back wall
      // bread-oven mouth (left) with its iron door ajar
      g.beginPath(); g.moveTo(18, -4); g.lineTo(18, -22); g.quadraticCurveTo(34, -36, 50, -22); g.lineTo(50, -4); g.closePath(); fs(g, '#2a1512', 2.4);
      smooth(g, [50, -24, 60, -20, 60, -2, 50, -4]); fs(g, '#3a3640', 2);
      box(g, 6, 12, W - 12, bot - 12, 30, white, whiteD, 3, 1);
      // iron top with rings
      rr(g, 54, -15, W - 64, 24, 2); fs(g, '#2e2a30', 2.2);
      for (const x of [74, 102]) { ell(g, x, -3, 11, 6); g.strokeStyle = '#6a6570'; g.lineWidth = 1.6; g.stroke(); ell(g, x, -3, 5, 2.6); g.stroke(); }
      // fire door + ash door
      rr(g, 62, bot - 26, 30, 16, 2); fs(g, '#2e2a30', 2); rr(g, 66, bot - 22, 22, 7, 1.5); g.fillStyle = '#f2822a'; g.fill();
      rr(g, 98, bot - 24, 16, 10, 2); fs(g, '#2e2a30', 1.8);
      // coffee pot + porridge pot
      smooth(g, [96, -22, 108, -22, 110, -6, 94, -6]); fs(g, '#3f6fb5', 2); line(g, [108, -18, 115, -22], OUT, 2.4); dot(g, 102, -24, 2.2, OUT);
      ell(g, 74, -7, 11, 6); fs(g, '#8a8a92', 2); ell(g, 74, -9, 8, 3.6); fs(g, '#fffdf6', 1.4);
      // firewood basket
      smooth(g, [12, bot - 14, 38, bot - 14, 35, bot, 15, bot]); fs(g, '#d9a15a', 2); for (const x of [18, 25, 32]) { ell(g, x, bot - 15, 4, 3); fs(g, '#f1e6cf', 1.4); }
      return;
    }
    case ENTRY.irori: {
      // sunken hearth in a wooden frame, kettle on a hook, rope up to the smoke vent
      skyHole(g, cx - 20, -116, 40, 16, 3);
      for (const s of [-1, 1]) line(g, [cx + s * 20, -100, cx + s * 30, -94], '#7a5a3a', 3); // vent louvres
      wob(g, 6, 6, W - 12, bot - 6, 4, 2, 0.8); fs(g, P.furnL);
      wob(g, 17, 14, W - 34, bot - 26, 3, 3, 0.8); fs(g, '#b9b2a4', 2.2);
      g.save(); wob(g, 17, 14, W - 34, bot - 26, 3, 3, 0.8); g.clip(); g.fillStyle = 'rgba(30,14,10,0.35)'; g.fillRect(17, 14, W - 34, 7); const R = rng(8); for (let i = 0; i < 30; i++) dot(g, 20 + R() * (W - 40), 18 + R() * (bot - 34), 0.9, '#8a8078'); g.restore();
      // charcoal and logs
      limb(g, cx - 20, 34, cx + 14, 30, 6.5, '#5a3a26'); limb(g, cx - 12, 28, cx + 22, 36, 6, '#6a4630');
      for (const [x, y] of [[-6, 33], [4, 30], [12, 35], [-14, 30]]) dot(g, cx + x, y, 3.2, '#f2622a');
      // corner tea cup and tongs
      ell(g, 30, 46, 5, 3.6); fs(g, '#f3f6fa', 1.5); line(g, [W - 32, 22, W - 22, 44], '#8a8a92', 2);
      return;
    }
    case ENTRY.kamado: {
      // clay cooking range with two pots under a smoke opening
      const clay = '#c9966a', clayD = '#a8744c';
      skyHole(g, cx - 22, -116, 44, 18, 3);
      for (let i = 0; i < 4; i++) line(g, [cx - 22 + i * 14.6, -116, cx - 22 + i * 14.6, -98], '#5a3a28', 2.4); // vent slats
      rr(g, 10, -40, W - 20, 44, 3); fs(g, '#e9e1cf', 2.2); g.fillStyle = 'rgba(40,20,14,0.25)'; g.beginPath(); g.ellipse(cx, -40, 36, 26, 0, 0, Math.PI); g.fill(); // sooty wall
      box(g, 8, 10, W - 16, bot - 10, 30, light(clay, 0.15), clay, 9, 1);
      for (const x of [cx - 28, cx + 28]) {
        g.beginPath(); g.moveTo(x - 13, bot); g.lineTo(x - 13, bot - 12); g.quadraticCurveTo(x, bot - 28, x + 13, bot - 12); g.lineTo(x + 13, bot); g.closePath(); fs(g, '#2a1512', 2.4); // fire mouth
        ell(g, x, -12, 20, 10); fs(g, clayD, 2); // pot seat
        smooth(g, [x - 16, -14, x + 16, -14, x + 12, -30, x - 12, -30]); fs(g, '#2e2a30', 2.2); // iron pot
        ell(g, x, -30, 14, 5); fs(g, '#d1a468', 2); rr(g, x - 9, -36, 18, 4, 1.5); fs(g, '#a87d46', 1.5); // wooden lid
      }
      limb(g, 16, bot - 3, 30, bot - 6, 5, '#f1e6cf'); // kindling
      return;
    }
    case ENTRY.balcony: {
      // sliding door to the laundry deck: night sky, rail, pole with washing
      const fx0 = 6, fx1 = W - 6, fy0 = -104, fy1 = 8, frame = c === 'japan' ? '#5a3a28' : P.furn;
      rr(g, fx0, fy0, fx1 - fx0, fy1 - fy0, 2); fs(g, '#1b2452');
      g.save(); g.beginPath(); g.rect(fx0, fy0, fx1 - fx0, fy1 - fy0); g.clip();
      const R = rng(12); for (let i = 0; i < 18; i++) dot(g, fx0 + R() * (fx1 - fx0), fy0 + R() * 60, 0.8 + R() * 0.8, '#ffffff');
      dot(g, fx1 - 26, fy0 + 20, 9, '#fff3c8');
      // far roofs
      g.fillStyle = '#2b3266'; smooth(g, [fx0, -36, 30, -52, 54, -38, 80, -56, fx1, -40, fx1, fy1, fx0, fy1]); g.fill();
      g.fillStyle = '#ffd772'; g.fillRect(34, -40, 5, 6); g.fillRect(86, -44, 5, 6);
      // deck boards
      g.fillStyle = '#8a6a48'; g.fillRect(fx0, -18, fx1 - fx0, 30); for (let x = fx0; x < fx1; x += 13) { g.fillStyle = '#6a4e34'; g.fillRect(x, -18, 1.4, 30); }
      if (P.snow) { g.fillStyle = '#eef4ff'; smooth(g, [fx0, -18, 30, -22, 60, -17, 96, -22, fx1, -18, fx1, -13, fx0, -13]); g.fill(); }
      // rail
      for (let x = fx0 + 8; x < fx1; x += 14) line(g, [x, -44, x, -18], '#3a2a26', 2.4);
      line(g, [fx0, -44, fx1, -44], '#3a2a26', 4);
      // laundry pole with washing
      line(g, [fx0, -78, fx1, -74], '#9ab8a0', 3.4);
      rr(g, 22, -77, 18, 24, 2); fs(g, '#f6f1e6', 1.6); rr(g, 46, -76, 14, 18, 2); fs(g, '#e0506a', 1.6);
      g.restore();
      // sliding panels: left one pushed open, right one glass
      rr(g, cx + 2, fy0, fx1 - cx - 2, fy1 - fy0, 1); g.fillStyle = 'rgba(190,220,255,0.16)'; g.fill(); g.strokeStyle = frame; g.lineWidth = 5; g.stroke();
      line(g, [cx + 2, -50, fx1, -50], frame, 3); line(g, [cx + 26, fy0, cx + 26, fy1], frame, 3);
      line(g, [cx + 12, fy0 + 10, cx + 22, fy0 + 30], 'rgba(255,255,255,0.4)', 2);
      rr(g, fx0, fy0, fx1 - fx0, fy1 - fy0, 2); g.strokeStyle = OUT; g.lineWidth = 8; g.stroke(); g.strokeStyle = frame; g.lineWidth = 4.6; g.stroke();
      // threshold step with slippers
      box(g, 4, 22, W - 8, bot - 22, 12, '#c9a878', '#a07c50', 3, 2);
      for (const x of [cx - 34, cx - 22]) { ell(g, x, 26, 4.5, 8); fs(g, '#c8473d', 1.6); ell(g, x, 23, 4, 4); g.fillStyle = '#e8695a'; g.fill(); }
      return;
    }
    case ENTRY.ladder: {
      // roof-terrace hatch with a steel stair-ladder
      const steel = '#3f8fb5';
      rr(g, 8, -44, W - 16, 48, 2); fs(g, P.wall, 2.2); g.fillStyle = P.wainscot; g.fillRect(9.5, -12, W - 19, 14);
      // hatch at the top with the lid tipped open
      skyHole(g, cx - 4, -114, 52, 30, 3);
      smooth(g, [cx - 6, -86, cx + 48, -86, cx + 58, -104, cx + 44, -116]); g.fillStyle = 'rgba(0,0,0,0)';
      smooth(g, [cx - 8, -112, cx - 30, -98, cx - 28, -90, cx - 6, -84]); fs(g, '#8a8a92', 2.2);
      // landing pad
      box(g, 6, 16, W - 12, bot - 16, 8, '#b0a48c', '#8f846e', 3, 1);
      ladderShape(g, 30, bot - 8, cx + 22, -88, 30, steel, 6);
      // hand rail
      line(g, [14, bot - 34, cx + 4, -108], OUT, 4.4); line(g, [14, bot - 34, cx + 4, -108], '#f6d04d', 2.2); limb(g, 14, bot - 10, 14, bot - 34, 3, '#f6d04d');
      // potted plant and plastic stool
      smooth(g, [W - 34, bot - 22, W - 12, bot - 22, W - 15, bot - 2, W - 31, bot - 2]); fs(g, '#c8643a', 2);
      for (const a of [-2.5, -2.0, -1.57, -1.1, -0.6]) limb(g, W - 23, bot - 22, W - 23 + Math.cos(a) * 20, bot - 22 + Math.sin(a) * 22, 4, '#3f8a4a', 3, OUT, 1.6);
      return;
    }
    case ENTRY.loft: {
      // ladder up to a gable window in the thatch
      smooth(g, [0, -40, cx, -118, W, -40, W, -30, cx, -104, 0, -30]); fs(g, '#b89a58'); // thatch edge
      for (let i = 0; i < 9; i++) line(g, [10 + i * 13, -44 + Math.abs(i - 4) * -1, 12 + i * 13, -34], '#8a7038', 1.4);
      smooth(g, [14, -30, cx, -100, W - 14, -30]); fs(g, '#3a2a22', 2.4); // dark loft
      skyHole(g, cx - 15, -80, 30, 34, 2);
      line(g, [cx, -80, cx, -46], '#5a3a28', 2.6); line(g, [cx - 15, -63, cx + 15, -63], '#5a3a28', 2.6);
      // loft floor beam + slats
      line(g, [6, -30, W - 6, -30], OUT, 8); line(g, [6, -30, W - 6, -30], '#7a5a3a', 4.6);
      for (let x = 14; x < W - 8; x += 12) line(g, [x, -27, x, -20], '#5a3a28', 2.4);
      // landing mat
      wob(g, 8, 18, W - 16, bot - 18, 4, 3, 1); fs(g, '#d6c47a', 2.2); for (let y = 24; y < bot - 2; y += 6) line(g, [12, y, W - 12, y], '#b8a658', 1);
      ladderShape(g, cx - 34, bot - 6, cx - 6, -42, 28, '#a07c50', 6);
      // straw sandals and a lantern on a post
      limb(g, W - 20, bot - 4, W - 20, -6, 4, '#5a3a28'); rr(g, W - 28, -24, 16, 20, 3); fs(g, '#fff3c8', 2); line(g, [W - 28, -14, W - 12, -14], '#5a3a28', 1.4);
      return;
    }
  }
}

export function entryAnim(ctx: Ctx, v: number, c: CountryId, W: number, D: number, t: number) {
  const bot = D - 4, cx = W / 2, fl = Math.sin(t * 9) * 0.06;
  const flame = (x: number, y: number, h: number, w: number, col: string, ph: number) => {
    const s = Math.sin(t * 9 + ph) * 2.5;
    smooth(ctx, [x - w, y, x - w * 0.6, y - h * 0.5, x + s, y - h, x + w * 0.6, y - h * 0.45, x + w, y, x, y + 3]); ctx.fillStyle = col; ctx.fill();
  };
  // moonbeam falling through the opening: "this is the way out"
  const beam = (x: number, y0: number, w0: number, y1: number, w1: number) => {
    const a = 0.13 + Math.sin(t * 1.3) * 0.03;
    const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, `rgba(200,225,255,${a * 2})`); gr.addColorStop(1, 'rgba(200,225,255,0)');
    ctx.beginPath(); ctx.moveTo(x - w0, y0); ctx.lineTo(x + w0, y0); ctx.lineTo(x + w1, y1); ctx.lineTo(x - w1, y1); ctx.closePath(); ctx.fillStyle = gr; ctx.fill();
    for (let i = 0; i < 4; i++) { const k = (t * 0.22 + i / 4) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.8; dot(ctx, x + Math.sin(i * 5 + t * 0.7) * w1 * 0.6, lerpN(y0, y1, k), 1.2, '#ffffff'); }
    ctx.globalAlpha = 1;
  };
  switch (v) {
    case ENTRY.range:
      if (c === 'switzerland') {
        glow(ctx, cx + 20, -14, 48, '#ff9a3c', 0.5 + fl);
        flame(cx + 12, -10, 18, 7, '#f2622a', 0); flame(cx + 28, -10, 15, 6, '#f2622a', 2); flame(cx + 20, -10, 24, 8, '#f58a2c', 1); flame(cx + 20, -10, 14, 5, '#ffd24d', 3);
        beam(cx, -100, 12, -50, 30);
      } else {
        glow(ctx, 77, bot - 18, 34, '#ff9a3c', 0.5 + fl);
        for (let i = 0; i < 3; i++) { const k = (t * 0.3 + i / 3) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.4; ell(ctx, 102 + Math.sin(k * 5 + i) * 4, -28 - k * 26, 3 + k * 5, 3 + k * 4); ctx.fillStyle = '#f4f8ff'; ctx.fill(); }
        ctx.globalAlpha = 1;
        beam(cx, -100, 9, -42, 24);
      }
      break;
    case ENTRY.irori: {
      beam(cx, -100, 18, 20, 46);
      // rope with the pot hook and kettle, swaying a little
      const sw = Math.sin(t * 1.4) * 2.5;
      ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, -116); ctx.quadraticCurveTo(cx + sw * 0.5, -70, cx + sw, -22); ctx.stroke();
      ctx.strokeStyle = '#d9b97a'; ctx.lineWidth = 2.6; ctx.setLineDash([4, 2.5]); ctx.stroke(); ctx.setLineDash([]);
      smooth(ctx, [cx + sw - 16, -40, cx + sw - 4, -46, cx + sw + 12, -42, cx + sw + 17, -37, cx + sw + 10, -35, cx + sw - 4, -37]); fs(ctx, '#7a5a3a', 1.8); dot(ctx, cx + sw + 9, -40, 1.1, OUT); // fish lever
      line(ctx, [cx + sw, -22, cx + sw, -10], OUT, 2.2);
      ell(ctx, cx + sw, 6, 13, 11); fs(ctx, '#2e2a30', 2.2); line(ctx, [cx + sw - 10, 0, cx + sw, -11, cx + sw + 10, 0], OUT, 1.8); line(ctx, [cx + sw + 11, 3, cx + sw + 18, -2], OUT, 3);
      glow(ctx, cx, 32, 44, '#ff8a3c', 0.5 + fl);
      flame(cx - 6, 32, 12, 5, '#f58a2c', 0); flame(cx + 8, 33, 10, 4, '#ffd24d', 2);
      break;
    }
    case ENTRY.kamado:
      beam(cx, -98, 20, -30, 40);
      for (const x of [cx - 28, cx + 28]) { glow(ctx, x, bot - 8, 26, '#ff9a3c', 0.55 + fl); flame(x, bot - 2, 14, 6, '#f2622a', x); flame(x, bot - 2, 8, 3.5, '#ffd24d', x + 2); }
      for (let i = 0; i < 4; i++) { const k = (t * 0.3 + i / 4) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.4; ell(ctx, cx + (i % 2 ? 28 : -28) + Math.sin(k * 5 + i) * 5, -40 - k * 50, 4 + k * 7, 3 + k * 5); ctx.fillStyle = '#f4f8ff'; ctx.fill(); }
      ctx.globalAlpha = 1;
      break;
    case ENTRY.balcony: {
      glow(ctx, W - 32, -84, 26, '#fff3c8', 0.3 + Math.sin(t * 1.3) * 0.05);
      beam(cx - 30, -20, 24, 40, 40);
      break;
    }
    case ENTRY.ladder:
      beam(cx + 22, -86, 24, 10, 40);
      glow(ctx, cx + 22, -100, 30, '#cfe0ff', 0.3 + Math.sin(t * 1.3) * 0.05);
      break;
    case ENTRY.loft:
      beam(cx, -48, 14, 30, 40);
      glow(ctx, W - 20, -14, 22, '#ffd77a', 0.5 + fl);
      break;
  }
}
const lerpN = (a: number, b: number, k: number) => a + (b - a) * k;
