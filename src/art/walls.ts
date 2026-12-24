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

/** Outside wall face (seen from the yard / street), optionally with a window lit from inside. */
function exteriorFace(g: Ctx, country: CountryId, P: CountryPal, win: boolean) {
  const fy = T - WALL_H, fh = WALL_H;
  g.save();
  g.beginPath(); g.rect(0, fy, T, fh); g.clip();
  switch (country) {
    case 'usa': // white clapboard on a brick footing
      g.fillStyle = '#e9eef2'; g.fillRect(0, fy, T, fh);
      for (let y = fy + 7; y < fy + fh - 8; y += 7) { g.fillStyle = '#b9c4d0'; g.fillRect(0, y, T, 1.5); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(0, y + 1.5, T, 1.2); }
      g.fillStyle = '#9a4a3a'; g.fillRect(0, fy + fh - 9, T, 9);
      g.strokeStyle = '#6e3026'; g.lineWidth = 1; for (let x = 0; x <= T; x += 16) { g.beginPath(); g.moveTo(x, fy + fh - 9); g.lineTo(x, fy + fh - 4.5); g.moveTo(x + 8, fy + fh - 4.5); g.lineTo(x + 8, fy + fh); g.stroke(); }
      g.fillStyle = '#6e3026'; g.fillRect(0, fy + fh - 5, T, 1);
      break;
    case 'finland': // vertical board-and-batten, yellow, on a grey plinth
      g.fillStyle = '#e2c05a'; g.fillRect(0, fy, T, fh);
      for (let x = 0; x < T; x += 8) { g.fillStyle = '#b8963a'; g.fillRect(x + 6.4, fy, 1.6, fh); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(x, fy, 1.4, fh); }
      g.fillStyle = '#8e8f96'; g.fillRect(0, fy + fh - 8, T, 8); g.fillStyle = '#f4f8ff'; g.fillRect(0, fy + fh - 9.5, T, 2.2);
      break;
    case 'switzerland': // dark stacked timber above a whitewashed stone base
      g.fillStyle = '#6a4028'; g.fillRect(0, fy, T, fh);
      for (let y = fy + 8; y < fy + fh - 14; y += 8) { g.fillStyle = '#48291a'; g.fillRect(0, y, T, 1.8); g.fillStyle = 'rgba(255,220,170,0.14)'; g.fillRect(0, y + 1.8, T, 1.4); }
      g.fillStyle = '#e6e0d4'; g.fillRect(0, fy + fh - 15, T, 15);
      g.strokeStyle = '#a8a294'; g.lineWidth = 1.2;
      for (const [x, y, w, h] of [[3, 3, 14, 5], [21, 2, 11, 6], [37, 3, 15, 5], [10, 9, 13, 4.5], [30, 9, 16, 4.5], [50, 9, 11, 4.5]]) { rr(g, x, fy + fh - 15 + y, w, h, 2); g.stroke(); }
      g.fillStyle = '#48291a'; g.fillRect(0, fy + fh - 16.5, T, 2.4);
      break;
    case 'japan': // white plaster over charred cedar boards
      g.fillStyle = '#efe9da'; g.fillRect(0, fy, T, fh);
      g.fillStyle = '#3a2c28'; g.fillRect(0, fy + 22, T, fh - 22);
      for (let x = 0; x < T; x += 8) { g.fillStyle = '#231a18'; g.fillRect(x + 6.6, fy + 22, 1.4, fh - 22); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x, fy + 22, 1.2, fh - 22); }
      g.fillStyle = '#5a3a28'; g.fillRect(0, fy + 20, T, 3); g.fillRect(0, fy, T, 3.5);
      break;
    default: { // vietnam: painted render with a darker dado, stains and a tiled foot
      g.fillStyle = '#f0d48a'; g.fillRect(0, fy, T, fh);
      g.fillStyle = '#d9b566'; g.fillRect(0, fy + fh - 16, T, 16);
      g.fillStyle = 'rgba(120,90,50,0.16)'; for (const [x, w, h] of [[8, 5, 14], [30, 3, 9], [47, 6, 18]]) g.fillRect(x, fy + 3, w, h);
      g.fillStyle = '#3f8f8a'; g.fillRect(0, fy + fh - 6, T, 6); g.fillStyle = '#ffffff'; g.fillRect(0, fy + fh - 17.5, T, 1.8);
      line(g, [18, fy + 30, 22, fy + 36, 20, fy + 41], '#b8964e', 1);
    }
  }
  if (win) {
    // window lit from inside, warm, with curtains / blinds
    const jp = country === 'japan';
    const x = 14, y = fy + (jp ? 5 : 6), w = 36, h = jp ? 14 : 24;
    const frame = country === 'usa' ? '#ffffff' : country === 'finland' ? '#fbf6ea' : country === 'switzerland' ? '#3a2014' : jp ? '#5a3a28' : '#7a4a30';
    if (country === 'switzerland' || country === 'usa' || country === 'vietnam') { // shutters
      const sc = country === 'usa' ? '#2f4a3a' : country === 'vietnam' ? '#3f8f8a' : '#3f7a4a';
      for (const sx of [x - 11, x + w + 3]) { rr(g, sx, y - 1, 8, h + 2, 1.5); fs(g, sc, 1.8); for (let yy = y + 3; yy < y + h; yy += 4) line(g, [sx + 1.5, yy, sx + 6.5, yy], dark(sc, 0.3), 1); }
    }
    rr(g, x - 3, y - 3, w + 6, h + 6, 2.5); fs(g, frame, 2.4);
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#ffe08a'); gr.addColorStop(1, '#ffb85a');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (jp) { g.strokeStyle = '#8a6a48'; g.lineWidth = 1.2; for (let xx = x + 6; xx < x + w; xx += 6) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); } }
    else if (country === 'vietnam') { g.strokeStyle = '#3a3038'; g.lineWidth = 1.6; for (let xx = x + 6; xx < x + w; xx += 6) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); } }
    else {
      const cc = country === 'finland' ? '#ffffff' : country === 'usa' ? '#c8473d' : '#c23a32';
      smooth(g, [x - 2, y - 2, x + 12, y - 2, x + 8, y + 12, x - 2, y + h + 2]); fs(g, cc, 1.4);
      smooth(g, [x + w + 2, y - 2, x + w - 12, y - 2, x + w - 8, y + 12, x + w + 2, y + h + 2]); fs(g, cc, 1.4);
      if (country === 'finland') { dot(g, x + w / 2, y + 9, 3.4, '#fff6c8'); line(g, [x + w / 2, y, x + w / 2, y + 6], '#8a6a48', 1); } // paper star
    }
    g.restore();
    g.strokeStyle = OUT; g.lineWidth = 1.6; g.strokeRect(x, y, w, h);
    if (!jp) { line(g, [x + w / 2, y, x + w / 2, y + h], frame, 2.2); line(g, [x, y + h / 2, x + w, y + h / 2], frame, 2.2); }
    rr(g, x - 5, y + h + 2, w + 10, 4.5, 2); fs(g, P.snow ? '#f4f8ff' : frame, 1.8);
    // light spilling on the wall
    const gl = g.createRadialGradient(x + w / 2, y + h / 2, 6, x + w / 2, y + h / 2, 34); gl.addColorStop(0, 'rgba(255,214,120,0.28)'); gl.addColorStop(1, 'rgba(255,214,120,0)');
    g.fillStyle = gl; g.fillRect(0, fy, T, fh);
  }
  const sh = g.createLinearGradient(0, fy, 0, fy + 9);
  sh.addColorStop(0, 'rgba(30,12,10,0.3)'); sh.addColorStop(1, 'rgba(30,12,10,0)');
  g.fillStyle = sh; g.fillRect(0, fy, T, 9);
  g.restore();
}

function wallSprite(country: CountryId, mask: number, variant: number, ext = false) {
  const key = `wall_${country}_${mask}_${variant}_${ext ? 1 : 0}`;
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
    if (!s) { if (ext) exteriorFace(g, country, P, variant === 1); else face(g, country, P, variant); }
    // a window wall seen from above: glazing strip on the cap, so side and north windows read too
    if (variant === 1 && s) { const vert = n; g.fillStyle = OUT; if (vert) g.fillRect(T / 2 - 6, top + 8, 12, T - 16); else g.fillRect(8, top + T / 2 - 6, T - 16, 12); g.fillStyle = '#9fd0e6'; if (vert) g.fillRect(T / 2 - 3.5, top + 10.5, 7, T - 21); else g.fillRect(10.5, top + T / 2 - 3.5, T - 21, 7); g.fillStyle = 'rgba(255,255,255,0.6)'; if (vert) g.fillRect(T / 2 - 2, top + 13, 2, T - 26); else g.fillRect(13, top + T / 2 - 2, T - 26, 2); }
    g.strokeStyle = OUT; g.lineWidth = 2.6; g.lineCap = 'round';
    const L = (x1: number, y1: number, x2: number, y2: number) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    if (!n) L(0, top, T, top);
    if (!w) L(0, top, 0, s ? bot : T);
    if (!e) L(T, top, T, s ? bot : T);
    if (!s) { L(0, bot, T, bot); L(0, T, T, T); }
  });
}

export function drawWall(ctx: Ctx, country: CountryId, tx: number, ty: number, nb: { n: boolean; e: boolean; s: boolean; w: boolean; window?: boolean; exterior?: boolean }): void {
  const mask = (nb.n ? 1 : 0) | (nb.e ? 2 : 0) | (nb.s ? 4 : 0) | (nb.w ? 8 : 0);
  let variant = 0;
  const ext = !!nb.exterior && !nb.s;
  if (nb.window) variant = 1;
  else if (!nb.s && !ext && nb.e && nb.w) {
    // windows come only from 'W' tiles now; plain faces get the odd picture, and in Japan paper panels
    const m = ((tx % 4) + 4) % 4;
    variant = m === 3 && (tx + ty) % 2 === 0 ? 2 : 0;
    if (country === 'japan' && variant === 0 && (Math.floor(tx / 2) + ty) % 2 === 0) variant = 3;
  }
  blit(ctx, wallSprite(country, mask, variant, ext), -3, -WALL_H - 3);
}
