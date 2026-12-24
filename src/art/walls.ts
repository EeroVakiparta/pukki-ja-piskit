import { TILE, type CountryId } from '../types';
import { COUNTRY, type CountryPal, OUT } from './palette';
import { type Ctx, blit, dark, dot, ell, fs, light, line, rr, smooth, sprite } from './helpers';

const T = TILE;
/** How far wall faces rise above the floor, in world units. */
export const WALL_H = 48;

function windowAt(g: Ctx, country: CountryId, P: CountryPal, fy: number) {
  if (country === 'japan') {
    const cx = 32, cy = fy + 19;
    ell(g, cx, cy, 15, 15); fs(g, P.sky, 3, P.wainscot);
    g.save(); ell(g, cx, cy, 13.5, 13.5); g.clip();
    dot(g, cx + 5, cy - 4, 5, '#fff3c8');
    for (const [x, y] of [[-8, -6], [-3, 4], [8, 7], [-9, 6], [2, -9]]) dot(g, cx + x, cy + y, 1.1, '#ffffff');
    line(g, [cx - 14, cy + 9, cx - 2, cy + 3, cx + 6, cy + 6], '#2a1a14', 2);
    dot(g, cx - 4, cy + 3, 2, '#f2a6b8'); dot(g, cx + 3, cy + 5, 1.8, '#f2a6b8');
    g.restore();
    line(g, [cx, cy - 14, cx, cy + 14], P.wainscot, 1.6); line(g, [cx - 14, cy, cx + 14, cy], P.wainscot, 1.6);
    return;
  }
  const x = 13, y = fy + 5, w = 38, h = 27;
  rr(g, x - 3, y - 3, w + 6, h + 6, 3); fs(g, country === 'vietnam' ? P.wainscotD : P.furn, 2.4);
  g.fillStyle = P.sky; g.fillRect(x, y, w, h);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (P.snow) {
    for (const [sx, sy, r] of [[5, 5, 1.3], [14, 12, 1.6], [24, 6, 1.2], [31, 15, 1.5], [9, 19, 1.3], [20, 21, 1.4], [33, 4, 1], [28, 23, 1.2]]) dot(g, x + sx, y + sy, r, '#f4f8ff');
    smooth(g, [x - 2, y + h + 2, x + 6, y + h - 6, x + 18, y + h - 3, x + 30, y + h - 7, x + w + 2, y + h + 2]); g.fillStyle = '#eef4ff'; g.fill();
    if (country === 'finland') { g.globalAlpha = 0.5; smooth(g, [x, y + 6, x + 12, y + 1, x + 26, y + 7, x + w, y + 2, x + w, y + 8, x + 26, y + 12, x + 12, y + 6, x, y + 11]); g.fillStyle = '#7dffc0'; g.fill(); g.globalAlpha = 1; }
    if (country === 'switzerland') { smooth(g, [x + 4, y + h, x + 16, y + 6, x + 22, y + 14, x + 28, y + 9, x + 36, y + h], false); g.lineTo(x + 4, y + h); g.fillStyle = '#c9d4f0'; g.fill(); }
  } else {
    dot(g, x + 28, y + 8, 5, '#ffe9a8');
    line(g, [x + 8, y + h, x + 10, y + 8], '#2f5a3a', 2.4);
    for (const a of [-2.6, -2.1, -1.5, -0.9, -0.4]) line(g, [x + 10, y + 8, x + 10 + Math.cos(a) * 11, y + 8 + Math.sin(a) * 8 + 3], '#3f8a4a', 2.2);
    dot(g, x + 20, y + 20, 2.4, '#ff8a4a'); dot(g, x + 33, y + 22, 2, '#ffcf5a');
  }
  g.restore();
  g.strokeStyle = OUT; g.lineWidth = 1.6; g.strokeRect(x, y, w, h);
  line(g, [x + w / 2, y, x + w / 2, y + h], country === 'vietnam' ? P.wainscotD : P.furn, 2.4);
  line(g, [x, y + h / 2, x + w, y + h / 2], country === 'vietnam' ? P.wainscotD : P.furn, 2.4);
  // sill
  rr(g, x - 5, y + h + 2, w + 10, 5, 2); fs(g, P.snow ? '#f4f8ff' : P.furnL, 2);
  if (country === 'switzerland' || country === 'usa') {
    const cc = country === 'usa' ? P.fabric : '#c23a32';
    smooth(g, [x - 3, y - 3, x + 9, y - 3, x + 6, y + 12, x - 3, y + h + 1]); fs(g, cc, 1.8);
    smooth(g, [x + w + 3, y - 3, x + w - 9, y - 3, x + w - 6, y + 12, x + w + 3, y + h + 1]); fs(g, cc, 1.8);
  }
}

function decor(g: Ctx, country: CountryId, P: CountryPal, fy: number) {
  switch (country) {
    case 'usa': // framed picture
      rr(g, 17, fy + 5, 30, 22, 2); fs(g, P.furnL, 2.4);
      g.fillStyle = '#bcd9e8'; g.fillRect(20.5, fy + 8.5, 23, 15);
      smooth(g, [20.5, fy + 23.5, 27, fy + 14, 33, fy + 19, 38, fy + 13, 43.5, fy + 23.5]); g.fillStyle = '#4f8a5a'; g.fill();
      dot(g, 39, fy + 12, 2, '#fff3b0');
      break;
    case 'finland': // woven wall rug
      rr(g, 20, fy + 4, 24, 26, 1.5); fs(g, P.rugA, 2.2);
      for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? P.rugB : P.rugC; g.fillRect(22, fy + 7 + i * 6, 20, 2.6); }
      for (let i = 0; i < 6; i++) line(g, [22 + i * 4, fy + 30, 22 + i * 4, fy + 34], P.rugB, 1.4);
      break;
    case 'switzerland': // cow bell on a strap
      rr(g, 28, fy + 3, 8, 10, 2); fs(g, '#c23a32', 2);
      smooth(g, [25, fy + 13, 39, fy + 13, 43, fy + 28, 21, fy + 28]); fs(g, '#d9a441', 2.4);
      line(g, [27, fy + 20, 31, fy + 16], '#fbe3a0', 1.8);
      dot(g, 32, fy + 29.5, 2.4, OUT);
      break;
    case 'japan': // hanging scroll
      rr(g, 23, fy + 2, 18, 32, 1); fs(g, '#f8f2e0', 2.2);
      g.fillStyle = P.cushion; g.fillRect(23, fy + 2, 18, 4); g.fillRect(23, fy + 30, 18, 4);
      line(g, [32, fy + 10, 32, fy + 26], OUT, 2.4); line(g, [27, fy + 14, 37, fy + 14], OUT, 2); line(g, [28, fy + 21, 36, fy + 23], OUT, 2);
      break;
    case 'vietnam': // conical hat on a hook
      smooth(g, [15, fy + 26, 32, fy + 6, 49, fy + 26, 32, fy + 31]); fs(g, '#ecd9a0', 2.4);
      line(g, [32, fy + 7, 24, fy + 27], '#cdb672', 1.2); line(g, [32, fy + 7, 32, fy + 30], '#cdb672', 1.2); line(g, [32, fy + 7, 40, fy + 27], '#cdb672', 1.2);
      break;
  }
}

function face(g: Ctx, country: CountryId, P: CountryPal, variant: number) {
  const fy = T - WALL_H, fh = WALL_H;
  g.save();
  g.beginPath(); g.rect(0, fy, T, fh); g.clip();
  g.fillStyle = P.wall; g.fillRect(0, fy, T, fh);
  const wy = fy + fh - 14; // wainscot top
  switch (country) {
    case 'usa':
      g.fillStyle = P.wall2; for (let x = 4; x < T; x += 16) g.fillRect(x, fy, 6, fh);
      g.fillStyle = P.wainscot; g.fillRect(0, wy, T, 14);
      g.fillStyle = P.wainscotD; for (let x = 0; x < T; x += 16) g.fillRect(x + 3, wy + 4, 10, 7);
      g.fillStyle = light(P.wainscot, 0.25); g.fillRect(0, wy, T, 2.4);
      break;
    case 'finland':
      for (let y = fy; y < fy + fh; y += 12) { g.fillStyle = dark(P.wall2, 0.15); g.fillRect(0, y + 10.6, T, 1.4); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(0, y, T, 1.6); }
      ell(g, 12, fy + 17, 2.4, 1.5); g.fillStyle = P.wainscotD; g.fill(); ell(g, 50, fy + 40, 2.2, 1.4); g.fill();
      g.fillStyle = P.wainscotD; g.fillRect(0, fy + fh - 4, T, 4);
      break;
    case 'switzerland':
      for (let x = 0; x < T; x += 16) { g.fillStyle = P.wall2; g.fillRect(x + 14.6, fy, 1.4, fh); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x, fy, 1.6, fh); }
      g.fillStyle = P.wainscot; g.fillRect(0, fy, T, 8); g.fillRect(0, fy + fh - 6, T, 6);
      g.fillStyle = '#f7efe0';
      for (let x = 8; x < T; x += 16) { g.beginPath(); g.moveTo(x, fy + 6.5); g.bezierCurveTo(x - 5, fy + 3, x - 2.5, fy + 0.5, x, fy + 3); g.bezierCurveTo(x + 2.5, fy + 0.5, x + 5, fy + 3, x, fy + 6.5); g.fill(); }
      break;
    case 'japan':
      if (variant === 3) { // fusuma: two plain sliding panels with a painted hill line and round pulls
        g.fillStyle = '#efe6cc'; g.fillRect(0, fy, T, fh);
        g.fillStyle = 'rgba(90,120,110,0.28)'; g.beginPath(); g.moveTo(0, fy + 34); g.quadraticCurveTo(14, fy + 18, 30, fy + 30); g.quadraticCurveTo(46, fy + 20, T, fy + 32); g.lineTo(T, fy + fh); g.lineTo(0, fy + fh); g.fill();
        g.fillStyle = 'rgba(200,170,90,0.35)'; for (const [x, y] of [[10, 9], [22, 13], [44, 8], [54, 14]]) g.fillRect(x, fy + y, 7, 2);
        g.fillStyle = '#2a1a16'; g.fillRect(0, fy, 2, fh); g.fillRect(T - 2, fy, 2, fh); g.fillRect(31, fy, 2.4, fh);
        for (const x of [26, 38]) { g.beginPath(); g.arc(x, fy + 26, 2.6, 0, 7); g.fillStyle = '#2a1a16'; g.fill(); }
        g.fillStyle = P.wainscot; g.fillRect(0, fy, T, 4); g.fillRect(0, fy + fh - 5, T, 5);
        break;
      }
      g.strokeStyle = P.wainscot; g.lineWidth = 2;
      for (let x = 0; x <= T; x += 16) { g.beginPath(); g.moveTo(x, fy); g.lineTo(x, fy + fh); g.stroke(); }
      for (const y of [fy + 11, fy + 23, fy + 35]) { g.beginPath(); g.moveTo(0, y); g.lineTo(T, y); g.stroke(); }
      g.fillStyle = P.wainscot; g.fillRect(0, fy, T, 4); g.fillRect(0, fy + fh - 7, T, 7);
      break;
    case 'vietnam':
      g.fillStyle = P.wall2; g.fillRect(0, fy, T, 5);
      g.fillStyle = P.wainscot; g.fillRect(0, wy - 2, T, 16);
      g.fillStyle = '#c8473d'; g.fillRect(0, wy - 4, T, 2.4);
      g.fillStyle = P.wainscotD; g.fillRect(0, fy + fh - 4, T, 4);
      line(g, [44, fy + 8, 48, fy + 14, 46, fy + 19], dark(P.wall2, 0.15), 1);
      break;
  }
  if (variant === 1) windowAt(g, country, P, fy);
  else if (variant === 2) decor(g, country, P, fy);
  // soft shade under the cap
  const gr = g.createLinearGradient(0, fy, 0, fy + 9);
  gr.addColorStop(0, 'rgba(30,12,10,0.3)'); gr.addColorStop(1, 'rgba(30,12,10,0)');
  g.fillStyle = gr; g.fillRect(0, fy, T, 9);
  g.restore();
}

function wallSprite(country: CountryId, mask: number, variant: number) {
  const key = `wall_${country}_${mask}_${variant}`;
  return sprite(key, -3, -WALL_H - 3, T + 6, T + WALL_H + 6, (g) => {
    const P = COUNTRY[country];
    const n = !!(mask & 1), e = !!(mask & 2), s = !!(mask & 4), w = !!(mask & 8);
    const top = -WALL_H, bot = T - WALL_H;
    // cap (top surface of the wall)
    g.fillStyle = P.cap; g.fillRect(0, top, T, T);
    g.fillStyle = P.capL;
    const ix0 = w ? 0 : 5, ix1 = e ? T : T - 5, iy0 = n ? top : top + 5, iy1 = s ? bot : bot - 5;
    g.fillRect(ix0, iy0, ix1 - ix0, iy1 - iy0);
    g.fillStyle = 'rgba(255,240,210,0.1)'; g.fillRect(ix0, iy0, ix1 - ix0, 2);
    if (!s) face(g, country, P, variant);
    g.strokeStyle = OUT; g.lineWidth = 2.6; g.lineCap = 'round';
    const L = (x1: number, y1: number, x2: number, y2: number) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    if (!n) L(0, top, T, top);
    if (!w) L(0, top, 0, s ? bot : T);
    if (!e) L(T, top, T, s ? bot : T);
    if (!s) { L(0, bot, T, bot); L(0, T, T, T); }
  });
}

export function drawWall(ctx: Ctx, country: CountryId, tx: number, ty: number, nb: { n: boolean; e: boolean; s: boolean; w: boolean }): void {
  const mask = (nb.n ? 1 : 0) | (nb.e ? 2 : 0) | (nb.s ? 4 : 0) | (nb.w ? 8 : 0);
  let variant = 0;
  if (!nb.s && nb.e && nb.w) {
    const m = ((tx % 4) + 4) % 4;
    variant = m === 1 ? 1 : m === 3 && (tx + ty) % 2 === 0 ? 2 : 0;
    // Japan: paper partitions, shoji lattice alternating with fusuma panels; few round windows
    if (country === 'japan') variant = m === 1 && ty % 3 === 0 ? 1 : m === 3 && (tx + ty) % 2 === 0 ? 2 : (Math.floor(tx / 2) + ty) % 2 === 0 ? 3 : 0;
  }
  blit(ctx, wallSprite(country, mask, variant), -3, -WALL_H - 3);
}
