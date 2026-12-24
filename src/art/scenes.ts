import type { ClothingId, CountryId, SantaPose } from '../types';
import { C, COUNTRY, OUT } from './palette';
import { type Ctx, clamp, dot, ell, fs, glow, hash, lerp, limb, line, rng, rr, smooth, sparkle, star, wob } from './helpers';
import { drawSanta } from './santa';
import { drawDog } from './dogs';
import { drawClothing, drawShadow } from './pickups';

type Wearing = Record<ClothingId, boolean>;
const ALL: Wearing = { hat: true, beard: true, coat: true, gloves: true, boots: true, trousers: true };
const NONE: Wearing = { hat: false, beard: false, coat: false, gloves: false, boots: false, trousers: false };
const FONT = '"Baloo 2", "Fredoka One", "Chalkboard SE", "Marker Felt", "Comic Sans MS", "Arial Rounded MT Bold", "Trebuchet MS", sans-serif';

function sky(ctx: Ctx, W: number, H: number, top: string, mid: string, low: string, horizon: number) {
  const g = ctx.createLinearGradient(0, 0, 0, H * horizon);
  g.addColorStop(0, top); g.addColorStop(0.7, mid); g.addColorStop(1, low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function stars(ctx: Ctx, W: number, H: number, t: number, n = 60) {
  for (let i = 0; i < n; i++) {
    const x = hash(i, 1) * W, y = hash(i, 2) * H, tw = 0.5 + 0.5 * Math.sin(t * (1 + hash(i, 3) * 2) + i);
    ctx.globalAlpha = 0.35 + tw * 0.65;
    if (i % 9 === 0) sparkle(ctx, x, y, 3.5 + tw * 2, '#fff8dc'); else dot(ctx, x, y, 0.8 + hash(i, 4) * 1.1, '#fff8dc');
  }
  ctx.globalAlpha = 1;
}
function moon(ctx: Ctx, x: number, y: number, r: number) {
  glow(ctx, x, y, r * 2.4, '#fff3c0', 0.55);
  ell(ctx, x, y, r, r); fs(ctx, '#fff5cf', 3, '#e6cf8a');
  ctx.globalAlpha = 0.35;
  dot(ctx, x - r * 0.35, y - r * 0.2, r * 0.2, '#e3cd8c'); dot(ctx, x + r * 0.3, y + r * 0.3, r * 0.26, '#e3cd8c'); dot(ctx, x + r * 0.15, y - r * 0.5, r * 0.12, '#e3cd8c');
  ctx.globalAlpha = 1;
}
function snowfall(ctx: Ctx, W: number, H: number, t: number, n = 70) {
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < n; i++) {
    const sp = 22 + hash(i, 5) * 40, r = 1 + hash(i, 6) * 2.2;
    const y = ((hash(i, 7) * H + t * sp) % (H + 20)) - 10;
    const x = (hash(i, 8) * W + Math.sin(t * 0.8 + i) * 14 + W) % W;
    ctx.globalAlpha = 0.45 + hash(i, 9) * 0.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
/** Filled ground below a smooth ridge line given as points left to right. */
function ground(ctx: Ctx, ridge: number[], W: number, H: number, col: string) {
  smooth(ctx, ridge, false);
  ctx.lineTo(W + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
}
function fir(ctx: Ctx, x: number, y: number, s: number, col: string, snow: boolean) {
  for (let i = 0; i < 3; i++) {
    const yy = y - i * 16 * s, hw = (20 - i * 5) * s;
    smooth(ctx, [x, yy - 26 * s, x + hw * 0.6, yy - 8 * s, x + hw, yy, x, yy + 3 * s, x - hw, yy, x - hw * 0.6, yy - 8 * s]); ctx.fillStyle = col; ctx.fill();
    if (snow) { smooth(ctx, [x, yy - 26 * s, x + hw * 0.45, yy - 10 * s, x, yy - 13 * s, x - hw * 0.45, yy - 10 * s]); ctx.fillStyle = '#eef4ff'; ctx.fill(); }
  }
}
function cottage(ctx: Ctx, x: number, y: number, s: number, wall: string, roof: string, snow: boolean, t: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(ctx, -30, -34, 60, 34, 2); fs(ctx, wall, 2.4);
  smooth(ctx, [-38, -32, 0, -62, 38, -32]); fs(ctx, roof, 2.4);
  if (snow) { smooth(ctx, [-36, -33, 0, -61, 36, -33, 26, -34, 14, -38, 0, -52, -14, -38, -26, -34]); ctx.fillStyle = '#f2f6ff'; ctx.fill(); }
  rr(ctx, 14, -64, 10, 18, 1.5); fs(ctx, '#8c4a3a', 2);
  for (const wx of [-20, 6]) { rr(ctx, wx, -24, 13, 13, 1.5); fs(ctx, '#ffd772', 2); line(ctx, [wx + 6.5, -24, wx + 6.5, -11], OUT, 1.2); line(ctx, [wx, -17.5, wx + 13, -17.5], OUT, 1.2); }
  for (let i = 0; i < 3; i++) { const k = (t * 0.25 + i / 3) % 1; ctx.globalAlpha = (1 - k) * 0.6; dot(ctx, 19 + Math.sin(k * 5 + i) * 6 + k * 10, -68 - k * 38, 4 + k * 7, '#dfe6f5'); }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function lettering(ctx: Ctx, text: string, cx: number, y: number, size: number, t: number, fill: string, shadow: string) {
  ctx.save();
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const widths = [...text].map((ch) => ctx.measureText(ch).width * 0.96);
  const total = widths.reduce((a, b) => a + b, 0);
  let x = cx - total / 2;
  [...text].forEach((ch, i) => {
    const w = widths[i];
    ctx.save();
    ctx.translate(x + w / 2, y + Math.sin(t * 2.2 + i * 0.9) * size * 0.035 + (i % 2 ? size * 0.03 : -size * 0.03));
    ctx.rotate((i % 2 ? 1 : -1) * 0.07 + Math.sin(t * 1.6 + i) * 0.02);
    ctx.lineWidth = size * 0.26; ctx.strokeStyle = OUT; ctx.strokeText(ch, 0, size * 0.07);
    ctx.fillStyle = shadow; ctx.fillText(ch, 0, size * 0.08);
    ctx.lineWidth = size * 0.2; ctx.strokeStyle = OUT; ctx.strokeText(ch, 0, 0);
    ctx.fillStyle = fill; ctx.fillText(ch, 0, 0);
    // snow highlight on the top of each letter
    ctx.save();
    ctx.beginPath(); ctx.rect(-w, -size * 0.6, w * 2, size * 0.34); ctx.clip();
    ctx.fillStyle = '#fffdf6'; ctx.fillText(ch, 0, 0);
    ctx.restore();
    ctx.restore();
    x += w;
  });
  ctx.restore();
}

function pose(anim: SantaPose['anim'], t: number, wearing: Wearing, extra: Partial<SantaPose> = {}): SantaPose {
  return { anim, animT: t, facing: 1, away: false, speed: 1, z: 0, wearing, sack: false, boosted: false, invulnerable: false, ...extra };
}

// -------------------------------------------------------------- sleigh ----
function reindeer(ctx: Ctx, t: number, sil: string | null, lead: boolean, gallop: boolean) {
  const c = (col: string) => sil ?? col;
  const o = sil ?? OUT;
  const ph = t * 9;
  const legs = gallop ? [Math.sin(ph) * 0.8 - 0.3, Math.sin(ph + 0.6) * 0.8 - 0.3, Math.sin(ph + 3) * 0.8 + 0.3, Math.sin(ph + 3.6) * 0.8 + 0.3] : [0.05, -0.05, 0.05, -0.08];
  const L = (hx: number, a: number, far: boolean) => { const fx = hx + Math.sin(a) * 19, fy = -14 + Math.cos(a) * 19; limb(ctx, hx, -16, fx, fy, 4.2, c(far ? '#7a5234' : '#946640'), gallop ? -3 : 0, o, sil ? 0 : 2); dot(ctx, fx, fy + 1, 2.6, c('#2e2a30')); };
  L(-12, legs[0], true); L(12, legs[2], true);
  ell(ctx, -19, -24, 4, 3.4); fs(ctx, c('#f6efe0'), sil ? 0 : 1.8, o);
  limb(ctx, 14, -24, 24, -42, 8, c('#946640'), 0, o, sil ? 0 : 2.2);
  ell(ctx, 0, -22, 19, 10.5); fs(ctx, c('#946640'), sil ? 0 : 2.4, o);
  if (!sil) { ell(ctx, 2, -17, 13, 5); ctx.fillStyle = '#b98a5a'; ctx.fill(); line(ctx, [-6, -27, 10, -26], '#c23a32', 3); dot(ctx, 2, -21, 2.2, '#f4c551'); }
  L(-12, legs[1], false); L(12, legs[3], false);
  // head
  ell(ctx, 28, -45, 8, 6.4, -0.2); fs(ctx, c('#946640'), sil ? 0 : 2.2, o);
  ell(ctx, 34, -43, 5.5, 4.4); fs(ctx, c('#b98a5a'), sil ? 0 : 2, o);
  ell(ctx, 21, -50, 2.6, 4.6, -0.8); fs(ctx, c('#946640'), sil ? 0 : 1.6, o);
  dot(ctx, 39, -43.5, 2.6, lead ? '#ff4a3c' : c('#2e2a30'));
  if (lead && !sil) glow(ctx, 39, -43.5, 9, '#ff6a5a', 0.7);
  if (!sil) dot(ctx, 29, -47, 1.4, OUT);
  ctx.strokeStyle = c('#d9b98a'); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(26, -51); ctx.quadraticCurveTo(24, -62, 30, -68); ctx.moveTo(26, -58); ctx.lineTo(20, -64); ctx.moveTo(27, -63); ctx.lineTo(34, -62); ctx.stroke();
}
function sleigh(ctx: Ctx, t: number, sil: string | null, withSanta: boolean, deer: number, gallop: boolean) {
  const c = (col: string) => sil ?? col;
  const o = sil ?? OUT, lw = sil ? 0 : 2.6;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // reins
  ctx.strokeStyle = c('#5a3a26'); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(26, -34); ctx.quadraticCurveTo(52, -24, 64 + (deer - 1) * 58, -26); ctx.stroke();
  for (let i = deer - 1; i >= 0; i--) {
    ctx.save(); ctx.translate(76 + i * 58, (gallop ? Math.sin(t * 9 + i) * 3 : 0) - (gallop ? i * 6 : 0)); reindeer(ctx, t + i * 0.25, sil, i === deer - 1, gallop); ctx.restore();
  }
  // runners
  ctx.strokeStyle = o; ctx.lineWidth = sil ? 4 : 7; ctx.beginPath(); ctx.moveTo(-44, -3); ctx.lineTo(28, -3); ctx.quadraticCurveTo(44, -4, 44, -18); ctx.stroke();
  if (!sil) { ctx.strokeStyle = C.gold; ctx.lineWidth = 3.4; ctx.stroke(); }
  line(ctx, [-30, -4, -30, -14], o, 3); line(ctx, [14, -4, 14, -14], o, 3);
  // sack
  wob(ctx, -40, -58, 34, 38, 14, 3, 2); fs(ctx, c(C.sack), lw, o);
  if (!sil) { rr(ctx, -34, -66, 13, 12, 2); fs(ctx, '#2f8a5a', 2); rr(ctx, -20, -64, 11, 10, 2); fs(ctx, '#f0c040', 2); }
  if (withSanta) {
    ell(ctx, 2, -42, 13, 14); fs(ctx, c(C.red), lw, o);
    ell(ctx, 6, -60, 8.5, 8); fs(ctx, c(C.skin), lw, o);
    smooth(ctx, [0, -58, 2, -48, 9, -46, 15, -52, 14, -59]); fs(ctx, c(C.fur), sil ? 0 : 2, o);
    smooth(ctx, [-3, -63, -2, -72, -14, -74, 2, -78, 13, -66]); fs(ctx, c(C.red), sil ? 0 : 2.2, o);
    dot(ctx, -14, -73, 3.4, c(C.fur));
    limb(ctx, 8, -46, 24, -36, 6, c(C.red), 0, o, sil ? 0 : 2);
  }
  // body
  smooth(ctx, [-46, -40, -40, -14, 30, -14, 36, -30, 46, -40, 34, -42, 24, -30, -26, -30, -30, -44]); fs(ctx, c(C.red), lw, o);
  if (!sil) { line(ctx, [-38, -18, 28, -18], C.gold, 3); smooth(ctx, [-18, -26, -8, -22, 6, -26], false); ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.restore();
}

// --------------------------------------------------------------- title ----
function title(ctx: Ctx, W: number, H: number, t: number) {
  sky(ctx, W, H, '#0d1640', '#27306e', '#5a5aa0', 0.62);
  stars(ctx, W, H * 0.5, t, 70);
  moon(ctx, W * 0.8, H * 0.1, 34);
  const hy = H * 0.52;
  // far hills
  ground(ctx, [-20, hy + 10, W * 0.2, hy - 34, W * 0.5, hy - 6, W * 0.78, hy - 40, W + 20, hy], W, H, '#8f9bd0');
  for (const [x, s] of [[0.06, 1], [0.92, 1.2], [0.62, 0.8], [0.7, 1.05]]) fir(ctx, W * x, hy - 8, s, '#2a4a5a', true);
  cottage(ctx, W * 0.2, hy - 12, 1.15, '#b5523c', '#5a3226', true, t);
  // near snow
  ground(ctx, [-20, hy + 30, W * 0.3, hy + 6, W * 0.7, hy + 26, W + 20, hy + 8], W, H, '#e9effc');
  const g = ctx.createLinearGradient(0, hy + 20, 0, H); g.addColorStop(0, 'rgba(180,196,236,0)'); g.addColorStop(1, 'rgba(150,170,225,0.75)');
  ctx.fillStyle = g; ctx.fillRect(0, hy + 20, W, H - hy);
  // logo
  lettering(ctx, 'Pukki', W / 2 - 16, H * 0.15, 80, t, '#e0463a', '#8c2424');
  lettering(ctx, 'ja', W / 2 + 122, H * 0.205, 36, t + 1, '#f4c551', '#a8782c');
  lettering(ctx, 'Piskit', W / 2 - 4, H * 0.27, 80, t + 2, '#f2a03c', '#9a5a1e');
  // the chase
  const gy = hy + 78;
  const run = (x: number, s: number, f: () => void) => { ctx.save(); ctx.translate(x, gy); ctx.scale(s, s); f(); ctx.restore(); };
  // paw prints
  ctx.fillStyle = 'rgba(120,140,200,0.55)';
  for (let i = 0; i < 6; i++) { ell(ctx, 6 + i * 16, gy + 26 + (i % 2) * 7, 3.2, 2.2); ctx.fill(); }
  run(W * 0.72, 1.75, () => {
    drawShadow(ctx, 26, 0);
    drawSanta(ctx, pose('walk', t, ALL, { sack: true, speed: 1 }));
    drawDog(ctx, { breed: 'yorkie', anim: 'latched', animT: t, facing: 1, away: false, z: 0, latchSpot: 'coat' });
  });
  run(W * 0.36, 1.75, () => { drawShadow(ctx, 14, 0); drawDog(ctx, { breed: 'yorkie', anim: 'run', animT: t, facing: 1, away: false, z: 0 }); });
  ctx.save(); ctx.translate(0, 14); run(W * 0.13, 1.75, () => { drawShadow(ctx, 14, 0); drawDog(ctx, { breed: 'yorkie', anim: 'bark', animT: t + 0.4, facing: 1, away: false, z: 0 }); }); ctx.restore();
  snowfall(ctx, W, H, t, 60);
}

// ------------------------------------------------------------- rooftop ----
function skyline(ctx: Ctx, country: CountryId, W: number, y: number, t: number) {
  const dk = '#1a1f44', md = '#2b3266';
  const win = (x: number, yy: number) => { ctx.fillStyle = '#ffd772'; ctx.fillRect(x, yy, 5, 6); };
  switch (country) {
    case 'usa':
      rr(ctx, W * 0.78, y - 88, 26, 20, 4); ctx.fillStyle = md; ctx.fill(); ctx.fillRect(W * 0.78 + 3, y - 70, 3, 70); ctx.fillRect(W * 0.78 + 20, y - 70, 3, 70);
      for (let i = 0; i < 7; i++) {
        const x = -10 + i * 64, h = 34 + hash(i, 21) * 30;
        ctx.fillStyle = i % 2 ? dk : md; ctx.fillRect(x, y - h, 56, h + 4);
        smooth(ctx, [x - 5, y - h + 2, x + 28, y - h - 24, x + 61, y - h + 2]); ctx.fill();
        smooth(ctx, [x - 4, y - h + 1, x + 28, y - h - 23, x + 60, y - h + 1, x + 28, y - h - 13]); ctx.fillStyle = '#dfe8ff'; ctx.fill();
        win(x + 10, y - h + 12); if (hash(i, 22) > 0.4) win(x + 36, y - h + 12);
      }
      break;
    case 'finland': {
      ctx.globalAlpha = 0.45;
      for (let k = 0; k < 2; k++) {
        const pts: number[] = [];
        for (let i = 0; i <= 8; i++) pts.push((i / 8) * (W + 40) - 20, y - 190 + k * 46 + Math.sin(i * 0.9 + t * 0.5 + k * 2) * 20);
        for (let i = 8; i >= 0; i--) pts.push((i / 8) * (W + 40) - 20, y - 150 + k * 46 + Math.sin(i * 0.9 + t * 0.5 + k * 2 + 0.6) * 22);
        smooth(ctx, pts); ctx.fillStyle = k ? '#6affc8' : '#7ad8ff'; ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 16; i++) fir(ctx, i * 28 + hash(i, 31) * 10 - 8, y + 4, 0.9 + hash(i, 32) * 0.9, i % 2 ? dk : '#1f3a4a', true);
      cottage(ctx, W * 0.72, y + 2, 0.9, '#a83a32', '#3a2a2a', true, t);
      break;
    }
    case 'switzerland':
      smooth(ctx, [-20, y, W * 0.12, y - 70, W * 0.26, y - 40, W * 0.42, y - 130, W * 0.5, y - 100, W * 0.56, y - 112, W * 0.74, y - 30, W * 0.9, y - 84, W + 20, y - 20, W + 20, y + 6, -20, y + 6]); ctx.fillStyle = '#5c68a8'; ctx.fill();
      smooth(ctx, [W * 0.34, y - 84, W * 0.42, y - 130, W * 0.5, y - 100, W * 0.56, y - 112, W * 0.62, y - 78, W * 0.54, y - 88, W * 0.47, y - 76, W * 0.41, y - 96]); ctx.fillStyle = '#eef3ff'; ctx.fill();
      smooth(ctx, [W * 0.82, y - 58, W * 0.9, y - 84, W * 0.97, y - 50, W * 0.9, y - 62]); ctx.fill();
      for (const [x, s] of [[0.14, 0.9], [0.66, 1.0], [0.88, 0.8]]) cottage(ctx, W * x, y + 2, s, '#74462a', '#3f2518', true, t + x * 9);
      for (const x of [0.03, 0.3, 0.5, 0.78]) fir(ctx, W * x, y + 4, 1, dk, true);
      break;
    case 'japan':
      smooth(ctx, [W * 0.3, y + 4, W * 0.52, y - 112, W * 0.6, y - 114, W * 0.86, y + 4]); ctx.fillStyle = '#5c5aa0'; ctx.fill();
      smooth(ctx, [W * 0.45, y - 74, W * 0.52, y - 112, W * 0.6, y - 114, W * 0.68, y - 76, W * 0.62, y - 84, W * 0.57, y - 74, W * 0.52, y - 86]); ctx.fillStyle = '#eef3ff'; ctx.fill();
      // pagoda
      for (let i = 0; i < 4; i++) { const yy = y - 18 - i * 22, hw = 30 - i * 5; ctx.fillStyle = dk; ctx.fillRect(W * 0.18 - hw * 0.55, yy, hw * 1.1, 20); smooth(ctx, [W * 0.18 - hw - 8, yy + 3, W * 0.18 - hw * 0.6, yy - 3, W * 0.18, yy - 9, W * 0.18 + hw * 0.6, yy - 3, W * 0.18 + hw + 8, yy + 3, W * 0.18, yy + 1]); ctx.fillStyle = md; ctx.fill(); win(W * 0.18 - 2.5, yy + 8); }
      ctx.fillStyle = dk; ctx.fillRect(W * 0.18 - 1.5, y - 116, 3, 22);
      // torii
      ctx.strokeStyle = '#c8473d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(W * 0.86, y + 2); ctx.lineTo(W * 0.865, y - 34); ctx.moveTo(W * 0.96, y + 2); ctx.lineTo(W * 0.955, y - 34); ctx.moveTo(W * 0.83, y - 36); ctx.quadraticCurveTo(W * 0.91, y - 42, W * 0.99, y - 36); ctx.moveTo(W * 0.85, y - 26); ctx.lineTo(W * 0.97, y - 26); ctx.stroke();
      for (let i = 0; i < 5; i++) { ctx.fillStyle = dk; ctx.fillRect(W * 0.34 + i * 34, y - 16 - hash(i, 41) * 14, 30, 34); win(W * 0.34 + i * 34 + 6, y - 10); }
      break;
    case 'vietnam': {
      const cols = ['#3a2f66', '#4a3a78', '#33285a'];
      for (let i = 0; i < 9; i++) {
        const x = -6 + i * 48, h = 50 + hash(i, 51) * 60;
        ctx.fillStyle = cols[i % 3]; ctx.fillRect(x, y - h, 42, h + 4);
        ctx.fillRect(x + 6, y - h - 10, 30, 10);
        for (let k = 0; k < Math.floor(h / 24); k++) { ctx.fillStyle = hash(i, k, 52) > 0.35 ? '#ffd772' : '#6a5a9a'; ctx.fillRect(x + 8, y - h + 8 + k * 22, 10, 12); ctx.fillRect(x + 24, y - h + 8 + k * 22, 10, 12); }
      }
      // palms
      for (const px of [0.08, 0.55, 0.93]) {
        const x = W * px;
        limb(ctx, x, y + 4, x + 8, y - 96, 6, '#2a2448', 8, '#2a2448', 0);
        for (const a of [-2.9, -2.4, -1.9, -1.2, -0.7, -0.2]) limb(ctx, x + 8, y - 96, x + 8 + Math.cos(a) * 38, y - 96 + Math.sin(a) * 22 + 12, 5, '#234a3a', a < -1.5 ? -10 : 10, '#234a3a', 0);
      }
      // lantern string
      ctx.strokeStyle = '#2a2448'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, y - 40); ctx.quadraticCurveTo(W / 2, y - 6, W, y - 44); ctx.stroke();
      for (let i = 1; i < 9; i++) { const k = i / 9, lx = k * W, ly = lerp(lerp(y - 40, y - 6, k), lerp(y - 6, y - 44, k), k) + 6; glow(ctx, lx, ly, 13, '#ff8a4a', 0.6 + Math.sin(t * 2 + i) * 0.15); ell(ctx, lx, ly, 5, 6.5); ctx.fillStyle = i % 2 ? '#e0433d' : '#f6c64d'; ctx.fill(); }
      break;
    }
  }
}

function rooftop(ctx: Ctx, W: number, H: number, t: number, country: CountryId, p: number, wearing: Wearing) {
  const P = COUNTRY[country];
  sky(ctx, W, H, P.sky, P.sky2, country === 'vietnam' ? '#b0607a' : '#7a7ab8', 0.7);
  stars(ctx, W, H * 0.5, t, 60);
  moon(ctx, W * 0.18, H * 0.16, 30);
  const sy = H * 0.58;
  skyline(ctx, country, W, sy, t);
  // haze between skyline and the roof
  const hz = ctx.createLinearGradient(0, sy - 30, 0, sy + 30); hz.addColorStop(0, 'rgba(20,24,60,0)'); hz.addColorStop(1, 'rgba(20,24,60,0.55)');
  ctx.fillStyle = hz; ctx.fillRect(0, sy - 30, W, 70);
  // the roof we stand on
  const ry0 = H * 0.7, ry1 = H * 0.64;
  const roofY = (x: number) => lerp(ry0, ry1, x / W);
  const roofCol: Record<CountryId, [string, string]> = { usa: ['#5a4a52', '#463a42'], finland: ['#a83a32', '#862c28'], switzerland: ['#74462a', '#56311c'], japan: ['#4a5560', '#38424c'], vietnam: ['#c8643a', '#a84c2a'] };
  const [rc, rd] = roofCol[country];
  ctx.beginPath(); ctx.moveTo(-10, ry0); ctx.lineTo(W + 10, ry1); ctx.lineTo(W + 10, H + 10); ctx.lineTo(-10, H + 10); ctx.closePath(); ctx.fillStyle = rc; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = rd; ctx.lineWidth = 2;
  for (let r = 0; r < 14; r++) {
    const yy = ry0 + 26 + r * 22;
    ctx.beginPath(); ctx.moveTo(-10, yy); ctx.lineTo(W + 10, yy - (ry0 - ry1)); ctx.stroke();
    for (let x = (r % 2) * 16; x < W + 20; x += 32) {
      const y0 = yy - ((ry0 - ry1) * x) / W;
      if (country === 'japan' || country === 'vietnam') { ctx.beginPath(); ctx.arc(x, y0 - 11, 15, 0.25, Math.PI - 0.25); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 - 22); ctx.stroke(); }
    }
  }
  ctx.restore();
  if (P.snow) {
    const pts = [-10, ry0 - 9];
    for (let i = 0; i <= 10; i++) pts.push((i / 10) * (W + 20) - 10, roofY((i / 10) * W) - 10 - (i % 2) * 3);
    for (let i = 10; i >= 0; i--) pts.push((i / 10) * (W + 20) - 10, roofY((i / 10) * W) + 16 + ((i * 7) % 3) * 6);
    smooth(ctx, pts); fs(ctx, '#f2f6ff', 2.6, '#aab6dc');
  } else { ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, ry0); ctx.lineTo(W + 10, ry1); ctx.stroke(); line(ctx, [-10, ry0 + 6, W + 10, ry1 + 6], rd, 5); }

  // sleigh on the left
  ctx.save(); ctx.translate(W * 0.15, roofY(W * 0.15) - 8); ctx.rotate(-Math.atan2(ry0 - ry1, W)); ctx.scale(1.05, 1.05);
  sleigh(ctx, t, null, false, 1, false);
  ctx.restore();

  // chimney
  const cx = W * 0.8, cw = 74, cTop = roofY(cx) - 96, cBot = roofY(cx) + 40;
  const brick = country === 'finland' ? ['#f1ece2', '#cfc8ba'] : country === 'japan' ? ['#6a6570', '#4d4954'] : country === 'switzerland' ? ['#9a9aa2', '#76767f'] : ['#b5523c', '#8c3a2c'];
  // opening (back rim)
  ell(ctx, cx, cTop, cw / 2 + 4, 11); fs(ctx, '#1e1216', 3);
  // Santa hopping in / out
  const k1 = clamp(p / 0.6), k2 = clamp((p - 0.6) / 0.4);
  const sx0 = W * 0.56, sY0 = roofY(sx0) - 6;
  const sx = lerp(sx0, cx, k1), arc = Math.sin(k1 * Math.PI) * 120;
  const syy = lerp(sY0, cTop + 4, k1) - arc + k2 * 150;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, cTop + 6 + (k1 < 1 ? H : 0)); ctx.clip();
  ctx.translate(sx, syy); ctx.scale(1.55, 1.55);
  if (p <= 0.001) drawSanta(ctx, pose('idle', t, wearing, { sack: true }));
  else if (k2 > 0) drawSanta(ctx, pose('climb', t, wearing, { sack: false }));
  else drawSanta(ctx, pose('jump', 0.2, wearing, { sack: true, z: 10 }));
  ctx.restore();
  if (p <= 0.001) { ctx.save(); ctx.translate(sx0, sY0 + 2); drawShadow(ctx, 30, 0); ctx.restore(); }
  // chimney body (covers Santa as he sinks in)
  ctx.save();
  wob(ctx, cx - cw / 2, cTop, cw, cBot - cTop, 3, 3, 1); fs(ctx, brick[0], 3);
  wob(ctx, cx - cw / 2, cTop, cw, cBot - cTop, 3, 3, 1); ctx.clip();
  ctx.strokeStyle = brick[1]; ctx.lineWidth = 1.8;
  for (let r = 0; r < 12; r++) for (let i = -1; i < 5; i++) ctx.strokeRect(cx - cw / 2 + i * 24 + (r % 2) * 12, cTop + r * 12, 24, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(cx - cw / 2, cTop, 9, cBot - cTop);
  ctx.restore();
  // front rim
  ctx.beginPath(); ctx.ellipse(cx, cTop, cw / 2 + 4, 11, 0, 0, Math.PI); ctx.lineTo(cx - cw / 2 - 4, cTop + 9); ctx.ellipse(cx, cTop + 9, cw / 2 + 4, 11, 0, Math.PI, 0, true); ctx.closePath();
  fs(ctx, P.snow ? '#f2f6ff' : brick[1], 3, P.snow ? '#aab6dc' : OUT);
  // roof in front of the chimney foot
  ctx.fillStyle = P.snow ? '#f2f6ff' : rc;
  smooth(ctx, [cx - cw / 2 - 14, cBot + 6, cx - cw / 2, cBot - 14, cx, cBot - 8, cx + cw / 2, cBot - 16, cx + cw / 2 + 14, cBot + 6]); ctx.fill();
  if (k2 > 0.2) for (let i = 0; i < 4; i++) { const q = (t * 1.5 + i / 4) % 1; ctx.globalAlpha = 1 - q; dot(ctx, cx + Math.sin(i * 3 + t) * 20, cTop - 6 - q * 30, 5 + q * 8, '#cfd6ea'); }
  ctx.globalAlpha = 1;
  if (P.snow) snowfall(ctx, W, H, t, 55);
}

// ------------------------------------------------------------ gameover ----
function gameover(ctx: Ctx, W: number, H: number, t: number, wearing: Wearing) {
  ctx.fillStyle = '#1a1230'; ctx.fillRect(0, 0, W, H);
  const fy = H * 0.5;
  // wall + floor
  ctx.fillStyle = '#2b2148'; ctx.fillRect(0, 0, W, fy - 40);
  ctx.fillStyle = '#3a2a3c'; ctx.fillRect(0, fy - 40, W, H);
  ctx.strokeStyle = '#2c1f30'; ctx.lineWidth = 2;
  for (let y = fy - 40; y < H; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = '#231a3a'; ctx.fillRect(0, fy - 48, W, 8);
  // crooked picture and window
  ctx.save(); ctx.translate(W * 0.2, H * 0.15); ctx.rotate(-0.12); rr(ctx, -30, -22, 60, 44, 3); fs(ctx, '#6a4a3a', 3); ctx.fillStyle = '#3a3560'; ctx.fillRect(-24, -16, 48, 32); star(ctx, 0, 0, 10); ctx.fillStyle = '#8a7a50'; ctx.fill(); ctx.restore();
  rr(ctx, W * 0.66, H * 0.07, 84, 70, 4); fs(ctx, '#4a3a5a', 3); ctx.fillStyle = '#141a40'; ctx.fillRect(W * 0.66 + 6, H * 0.07 + 6, 72, 58);
  for (let i = 0; i < 8; i++) dot(ctx, W * 0.66 + 10 + hash(i, 61) * 64, H * 0.07 + 8 + ((hash(i, 62) * 54 + t * 14) % 54), 1.6, '#e8eeff');
  // spotlight
  glow(ctx, W / 2, fy - 30, W * 0.72, '#ffd9a0', 0.5);
  ctx.globalAlpha = 0.3; ell(ctx, W / 2, fy + 46, W * 0.42, 30); ctx.fillStyle = '#ffe2b0'; ctx.fill(); ctx.globalAlpha = 1;
  // scattered clothes Santa is not wearing
  const lost: Array<[ClothingId, number, number, number]> = [['trousers', 0.4, 150, -0.4], ['coat', 0.88, 150, 0.3], ['gloves', 0.14, 30, 0.2]];
  for (const [id, x, y, r] of lost) if (!wearing[id]) { ctx.save(); ctx.translate(W * x, fy + y); ctx.scale(1.5, 1.5); drawClothing(ctx, id, r); ctx.restore(); }
  const put = (x: number, y: number, s: number, f: () => void) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); f(); ctx.restore(); };
  put(W / 2, fy + 50, 2.7, () => { drawShadow(ctx, 26, 0); drawSanta(ctx, pose('shame', t, wearing)); });
  put(W * 0.3, fy + 104, 2.0, () => { drawShadow(ctx, 12, 0); drawDog(ctx, { breed: 'yorkie', anim: 'run', animT: t, facing: -1, away: false, z: 0, carrying: wearing.beard ? undefined : 'beard' }); });
  put(W * 0.84, fy + 54, 1.75, () => { drawShadow(ctx, 24, 0); drawDog(ctx, { breed: 'labrador', anim: 'idle', animT: t, facing: -1, away: false, z: 0, carrying: wearing.hat ? undefined : 'hat' }); });
  put(W * 0.68, fy + 112, 1.9, () => { drawShadow(ctx, 20, 0); drawDog(ctx, { breed: 'bulldog', anim: 'tug', animT: t, facing: 1, away: false, z: 0, carrying: wearing.boots ? undefined : 'boots' }); });
  // vignette
  const v = ctx.createRadialGradient(W / 2, fy, W * 0.3, W / 2, fy, Math.max(W, H) * 0.75);
  v.addColorStop(0, 'rgba(10,6,24,0)'); v.addColorStop(1, 'rgba(10,6,24,0.8)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

// ------------------------------------------------------------------ win ----
function win(ctx: Ctx, W: number, H: number, t: number) {
  sky(ctx, W, H, '#0b1238', '#232c6c', '#6a62a8', 0.66);
  stars(ctx, W, H * 0.6, t, 90);
  const mx = W / 2, my = H * 0.25, mr = Math.min(W * 0.3, H * 0.17);
  moon(ctx, mx, my, mr);
  // sleigh flying across the moon, looping
  const k = (t * 0.11) % 1;
  const sxp = lerp(-220, W + 160, k), syp = my + 30 - Math.sin(k * Math.PI) * 70;
  for (let i = 0; i < 14; i++) {
    const q = i / 14, kk = k - q * 0.09;
    if (kk < 0) continue;
    const x = lerp(-220, W + 160, kk) - 40, y = my + 30 - Math.sin(kk * Math.PI) * 70 - 12 + Math.sin(i * 2.4 + t * 3) * 7;
    ctx.globalAlpha = (1 - q) * 0.9;
    sparkle(ctx, x, y, 6 * (1 - q) + 1.5, i % 2 ? '#fff3b0' : '#ffd24d');
  }
  ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(sxp, syp); ctx.rotate(-0.16 + Math.cos(k * Math.PI) * -0.12); ctx.scale(0.85, 0.85);
  sleigh(ctx, t, '#241a3c', true, 3, true);
  ctx.restore();
  // village
  const vy = H * 0.6;
  ground(ctx, [-20, vy + 10, W * 0.25, vy - 18, W * 0.6, vy + 4, W + 20, vy - 14], W, H, '#8f9bd0');
  for (const [x, s, c1, c2] of [[0.14, 0.85, '#b5523c', '#5a3226'], [0.36, 0.7, '#74462a', '#3f2518'], [0.6, 0.9, '#a83a32', '#3a2a2a'], [0.84, 0.75, '#b5523c', '#4a2a22']] as Array<[number, number, string, string]>) cottage(ctx, W * x, vy + 6 - Math.sin(x * 9) * 6, s, c1, c2, true, t + x * 5);
  for (const x of [0.03, 0.26, 0.48, 0.72, 0.95]) fir(ctx, W * x, vy + 10, 0.9, '#2a4a5a', true);
  ground(ctx, [-20, vy + 34, W * 0.3, vy + 16, W * 0.7, vy + 32, W + 20, vy + 18], W, H, '#e9effc');
  const g = ctx.createLinearGradient(0, vy + 24, 0, H); g.addColorStop(0, 'rgba(180,196,236,0)'); g.addColorStop(1, 'rgba(150,170,225,0.75)');
  ctx.fillStyle = g; ctx.fillRect(0, vy + 24, W, H - vy);
  snowfall(ctx, W, H, t, 50);
}

export function drawScene(
  ctx: Ctx, scene: 'title' | 'rooftop' | 'gameover' | 'win', w: number, h: number, t: number,
  opts?: { country?: CountryId; p?: number; wearing?: Record<ClothingId, boolean> },
): void {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // design space is 400 units wide
  const s = w / 400, W = 400, H = h / s;
  ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  ctx.scale(s, s);
  if (scene === 'title') title(ctx, W, H, t);
  else if (scene === 'rooftop') rooftop(ctx, W, H, t, opts?.country ?? 'usa', clamp(opts?.p ?? 0), opts?.wearing ?? ALL);
  else if (scene === 'gameover') gameover(ctx, W, H, t, opts?.wearing ?? NONE);
  else win(ctx, W, H, t);
  ctx.restore();
}
