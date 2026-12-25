// World map between countries: a storybook polar map (looking down on the
// North Pole), which suits a tall phone screen: the USA sits at the bottom,
// Europe to the right, Asia at the top, and every route is a true great arc.
import type { CountryId, MapSpot } from '../types';
import { OUT } from './palette';
import { type Ctx, clamp, dot, ell, fs, glow, hash, limb, line, rr, smooth, sparkle, star, wob } from './helpers';
import { drawCountryBadge } from './icons';
import { FONT, sleigh } from './scenes';

type LL = [number, number]; // lon, lat
const PLACE: Record<CountryId, LL> = { usa: [-96, 40], finland: [26, 63], switzerland: [8, 46.5], japan: [138, 36], vietnam: [106, 16] };
const NAME: Record<CountryId, string> = { usa: 'USA', finland: 'Finland', switzerland: 'Switzerland', japan: 'Japan', vietnam: 'Vietnam' };
const POLE: LL = [0, 90];
const LON0 = -96; // this meridian points straight down

// Coarse hand-drawn coastlines (lon, lat pairs).
const LAND: number[][] = [
  // North and Central America
  [-168, 66, -156, 71, -140, 70, -125, 70, -110, 68, -95, 68, -88, 66, -94, 59, -88, 56, -82, 52, -78, 56, -77, 62, -72, 62, -65, 60, -56, 52, -65, 45, -70, 42, -75, 36, -81, 31, -80, 26, -82, 29, -90, 30, -97, 27, -97, 20, -90, 18, -87, 21, -88, 16, -83, 10, -78, 8, -72, 12, -62, 10, -52, 5, -50, -1, -80, -1, -78, 7, -85, 11, -92, 15, -97, 16, -105, 20, -110, 24, -114, 30, -118, 34, -124, 40, -124, 48, -130, 54, -135, 58, -145, 60, -152, 58, -160, 56, -165, 60],
  // Greenland
  [-45, 60, -52, 66, -55, 72, -68, 77, -60, 82, -35, 83, -20, 80, -22, 72, -35, 66],
  // Eurasia
  [-9, 37, -9, 43, -2, 44, -4, 48, 2, 51, 7, 53, 8, 56, 5, 58, 5, 62, 12, 66, 16, 69, 25, 71, 31, 70, 41, 67, 40, 64, 45, 68, 60, 69, 68, 69, 73, 72, 80, 73, 100, 77, 113, 74, 130, 71, 140, 73, 160, 70, 170, 69, 180, 68, 190, 66, 188, 64, 178, 62, 170, 60, 163, 58, 162, 55, 156, 51, 156, 58, 143, 59, 135, 55, 141, 52, 140, 47, 135, 43, 129, 40, 128, 38, 129, 35, 126, 34, 126, 38, 122, 40, 118, 39, 122, 37, 121, 31, 120, 26, 114, 22, 110, 21, 107, 21, 106, 19, 109, 14, 109, 11, 105, 9, 103, 11, 100, 13, 99, 8, 103, 2, 101, 3, 98, 8, 98, 16, 94, 17, 92, 22, 88, 22, 85, 19, 80, 15, 80, 10, 77, 8, 73, 17, 72, 21, 67, 25, 60, 25, 57, 27, 52, 28, 48, 30, 51, 25, 56, 24, 59, 22, 55, 17, 45, 13, 43, 13, 39, 21, 35, 28, 33, 31, 35, 33, 36, 36, 30, 36, 27, 37, 26, 40, 23, 40, 23, 38, 21, 39, 19, 42, 13, 45, 12, 44, 18, 40, 16, 38, 12, 42, 9, 44, 3, 43, 0, 39, -2, 37, -6, 36],
  // Africa (north of the equator)
  [-6, 35, 10, 37, 11, 33, 20, 31, 32, 31, 34, 27, 37, 21, 43, 12, 51, 12, 48, 5, 42, -1, 9, -1, 9, 4, 5, 6, -8, 4, -13, 8, -17, 15, -17, 21, -13, 28, -10, 31],
  // islands
  [-5, 50, 1, 51, 0, 53, -2, 56, -3, 58.5, -6, 58, -5, 55, -3, 54, -5, 52], [-10, 52, -6, 52, -6, 55, -10, 54], [-24, 64, -14, 64.5, -14, 66.5, -22, 66.5],
  [130, 31, 131, 34, 135, 34, 140, 35, 141, 38, 141, 41, 140, 41, 139, 38, 136, 36.5, 132, 35, 130, 33], [140, 42, 145, 43, 142, 45.5, 140, 43],
  [121, 18, 124, 13, 126, 7, 122, 8, 120, 14], [109, 1, 117, 7, 119, 1, 113, -2], [120, 22, 122, 25, 121, 22],
  [52, 71, 57, 71, 68, 77, 60, 76], [12, 78, 25, 80, 20, 77], [-80, 73, -62, 67, -66, 62, -78, 65, -88, 71], [-120, 72, -105, 73, -100, 70, -115, 69], [-90, 76, -65, 82, -75, 78, -88, 80],
  [-84, 22, -75, 20, -74, 20, -80, 23], [-74, 19, -68, 18.5, -70, 20],
];
const BALTIC = [10, 54, 14, 54, 20, 55, 21, 58, 24, 59, 29, 60, 24, 60.5, 22, 61, 21, 64, 25, 65.5, 22, 65.7, 18, 62, 17, 59, 16, 56, 12, 56];

const rad = Math.PI / 180;
function v3([lon, lat]: LL): [number, number, number] { const a = lon * rad, b = lat * rad; return [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)]; }
/** Great-circle interpolation, returned as lon/lat. */
function arc(a: LL, b: LL, k: number): LL {
  const p = v3(a), q = v3(b), d = clamp(p[0] * q[0] + p[1] * q[1] + p[2] * q[2], -1, 1), w = Math.acos(d);
  if (w < 1e-6) return a;
  const s1 = Math.sin((1 - k) * w) / Math.sin(w), s2 = Math.sin(k * w) / Math.sin(w);
  const x = p[0] * s1 + q[0] * s2, y = p[1] * s1 + q[1] * s2, z = p[2] * s1 + q[2] * s2;
  return [Math.atan2(y, x) / rad, Math.asin(clamp(z, -1, 1)) / rad];
}

export function worldmap(ctx: Ctx, W: number, H: number, t: number, from: CountryId | undefined, to: CountryId, p: number, visited: CountryId[], fromSpot?: MapSpot, toSpot?: MapSpot) {
  // layout: pole a little above the middle, scale chosen so Vietnam (top) clears the title band
  const top = Math.min(150, H * 0.18), K = Math.min(3.3, (H - top - 150) / 126), cx = W / 2 + 2, cy = top + 69 * K + 50;
  const proj = ([lon, lat]: LL): [number, number] => { const r = (90 - lat) * K, a = (lon - LON0) * rad; return [cx + r * Math.sin(a), cy + r * Math.cos(a)]; };
  const path = (pts: number[]) => { const o: number[] = []; for (let i = 0; i < pts.length; i += 2) { const [x, y] = proj([pts[i], pts[i + 1]]); o.push(x, y); } return o; };

  // sea
  const sea = ctx.createRadialGradient(cx, cy, 20, cx, cy, 100 * K);
  sea.addColorStop(0, '#5f9ac8'); sea.addColorStop(0.5, '#3f76ac'); sea.addColorStop(1, '#27477f');
  ctx.fillStyle = sea; ctx.fillRect(0, 0, W, H);
  // graticule
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 5]);
  for (const lat of [60, 30, 0]) { ctx.beginPath(); ctx.arc(cx, cy, (90 - lat) * K, 0, 7); ctx.stroke(); }
  for (let lon = 0; lon < 360; lon += 30) { const [x, y] = proj([lon, -10]); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke(); }
  ctx.setLineDash([]);
  // little waves
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 46; i++) { const x = hash(i, 71) * W, y = top * 0.6 + hash(i, 72) * (H - top * 0.6), d = Math.sin(t * 1.2 + i) * 2; ctx.beginPath(); ctx.moveTo(x - 7 + d, y); ctx.quadraticCurveTo(x - 3.5 + d, y - 4, x + d, y); ctx.quadraticCurveTo(x + 3.5 + d, y - 4, x + 7 + d, y); ctx.stroke(); }

  // land: soft drop shadow, green fill, snowy towards the pole
  const lands = LAND.map(path);
  ctx.save(); ctx.translate(2, 4); ctx.globalAlpha = 0.25; for (const l of lands) { smooth(ctx, l); ctx.fillStyle = '#0e1838'; ctx.fill(); } ctx.restore();
  for (const l of lands) { smooth(ctx, l); fs(ctx, '#a9cf82', 2.6); }
  ctx.save(); ctx.beginPath(); for (const l of lands) { ctx.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) ctx.lineTo(l[i], l[i + 1]); ctx.closePath(); } ctx.clip();
  const cap = ctx.createRadialGradient(cx, cy, 14 * K, cx, cy, 86 * K);
  cap.addColorStop(0, 'rgba(250,252,255,0.98)'); cap.addColorStop(0.3, 'rgba(236,244,236,0.8)'); cap.addColorStop(0.55, 'rgba(180,214,140,0)'); cap.addColorStop(0.8, 'rgba(236,214,140,0.5)'); cap.addColorStop(1, 'rgba(236,200,120,0.7)');
  ctx.fillStyle = cap; ctx.fillRect(0, 0, W, H);
  // hills, firs and palms scribbled on the land
  for (let i = 0; i < 70; i++) {
    const lon = hash(i, 81) * 360 - 180, lat = 8 + hash(i, 82) * 62, [x, y] = proj([lon, lat]);
    if (lat > 48) { smooth(ctx, [x - 4, y + 4, x, y - 6, x + 4, y + 4]); ctx.fillStyle = '#4f8a5a'; ctx.fill(); }
    else if (lat > 26) { ctx.strokeStyle = 'rgba(70,110,60,0.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 5, Math.PI, 0); ctx.stroke(); }
    else { line(ctx, [x, y + 5, x + 1, y - 3], 'rgba(120,90,50,0.7)', 1.5); for (const a of [-2.6, -1.57, -0.5]) line(ctx, [x + 1, y - 3, x + 1 + Math.cos(a) * 5, y - 3 + Math.sin(a) * 4 + 2], 'rgba(60,120,70,0.8)', 1.6); }
  }
  ctx.restore();
  smooth(ctx, path(BALTIC)); fs(ctx, '#4f86b8', 1.8);
  // mountains: Rockies, Alps, Himalaya, Fuji
  const peak = (ll: LL, s: number) => { const [x, y] = proj(ll); smooth(ctx, [x - 7 * s, y + 5 * s, x, y - 8 * s, x + 7 * s, y + 5 * s]); fs(ctx, '#8a8f9e', 1.6); smooth(ctx, [x - 3 * s, y - 2 * s, x, y - 8 * s, x + 3 * s, y - 2 * s, x, y - 4 * s]); ctx.fillStyle = '#ffffff'; ctx.fill(); };
  for (const ll of [[-112, 46], [-108, 40], [-116, 52], [86, 29], [80, 32], [92, 30], [12, 47], [100, 50]] as LL[]) peak(ll, 0.9);

  // polar ice and the North Pole
  wob(ctx, cx - 11 * K, cy - 10 * K, 22 * K, 20 * K, 9 * K, 5, 5); fs(ctx, '#f6faff', 2.4, '#a8c0e0');
  glow(ctx, cx, cy, 60, '#ffffff', 0.35);
  ctx.save(); ctx.translate(cx, cy);
  rr(ctx, -16, -4, 14, 11, 2); fs(ctx, '#c8473d', 1.8); smooth(ctx, [-19, -3, -9, -13, 1, -3]); fs(ctx, '#f6faff', 1.8); ctx.fillStyle = '#ffd772'; ctx.fillRect(-11, 0, 4, 4);
  limb(ctx, 8, 8, 8, -20, 5, '#f6f1e6'); ctx.save(); ctx.beginPath(); ctx.rect(5.5, -20, 5, 28); ctx.clip(); ctx.strokeStyle = '#d8392f'; ctx.lineWidth = 3; for (let y = -24; y < 12; y += 7) { ctx.beginPath(); ctx.moveTo(4, y + 5); ctx.lineTo(12, y); ctx.stroke(); } ctx.restore();
  dot(ctx, 8, -23, 4.4, '#f4c551'); ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(8, -23, 4.4, 0, 7); ctx.stroke();
  ctx.restore();

  // sea creatures
  const [wx, wy] = proj([-42, 30]);
  ctx.save(); ctx.translate(wx, wy + Math.sin(t * 1.5) * 2);
  smooth(ctx, [-18, 2, -12, -9, 4, -11, 16, -4, 24, -12, 27, -4, 22, 3, 8, 8, -8, 8]); fs(ctx, '#5a6f9a', 2.2);
  dot(ctx, -9, -2, 1.5, OUT); line(ctx, [-15, 3, -6, 5], '#dfe8ff', 1.4);
  const sp = (t * 0.8) % 1; ctx.globalAlpha = 1 - sp; line(ctx, [-2, -12, -5 - sp * 4, -18 - sp * 8], '#dfe8ff', 2); line(ctx, [-2, -12, 1 + sp * 4, -18 - sp * 8], '#dfe8ff', 2); ctx.globalAlpha = 1;
  ctx.restore();
  const [mx, my] = proj([-150, 38]);
  ctx.save(); ctx.translate(mx, my);
  for (let i = 0; i < 3; i++) { const yy = Math.sin(t * 2 + i * 1.2) * 2; ctx.beginPath(); ctx.arc(i * 17, 4 + yy, 8, Math.PI, 0); ctx.lineWidth = 9; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#4fae8a'; ctx.stroke(); }
  ell(ctx, -13, -6 + Math.sin(t * 2) * 2, 7, 6); fs(ctx, '#4fae8a', 2); dot(ctx, -15, -8 + Math.sin(t * 2) * 2, 1.4, OUT); line(ctx, [-20, -4 + Math.sin(t * 2) * 2, -24, -2 + Math.sin(t * 2) * 2], '#d8392f', 1.6);
  ctx.restore();

  // route: dotted great arc
  const at = (s: MapSpot): LL => [s.lon, s.lat];
  const A = fromSpot ? at(fromSpot) : from ? PLACE[from] : POLE, B = toSpot ? at(toSpot) : PLACE[to], parked = !fromSpot && !toSpot && from === to;
  if (!parked) {
    const N = 44;
    for (let i = 1; i < N; i++) {
      const k = i / N, [x, y] = proj(arc(A, B, k)), done = k <= p;
      dot(ctx, x, y, done ? 3.3 : 2.5, OUT); dot(ctx, x, y, done ? 2.2 : 1.5, done ? '#ffd24d' : '#fff6dc');
    }
  }

  // country badges
  const order: CountryId[] = ['usa', 'finland', 'switzerland', 'japan', 'vietnam'];
  const OFF: Record<CountryId, [number, number, CanvasTextAlign]> = { usa: [0, 30, 'center'], finland: [4, -24, 'center'], switzerland: [-8, 30, 'center'], japan: [0, 30, 'center'], vietnam: [0, -24, 'center'] };
  for (const c of order) {
    const [x, y] = proj(PLACE[c]), isTo = c === to && !toSpot, s = isTo ? 38 : 30;
    if (isTo) { const pu = 0.5 + 0.5 * Math.sin(t * 4); glow(ctx, x, y, 34 + pu * 8, '#ffe36a', 0.6); ctx.strokeStyle = '#ffe36a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, s / 2 + 4 + pu * 4, 0, 7); ctx.stroke(); }
    ctx.save(); ctx.translate(x - s / 2, y - s / 2); drawCountryBadge(ctx, c, s); ctx.restore();
    const [ox, oy0, al] = OFF[c];
    // a detour stop right where the name would be: the name goes to the other side of the badge
    const oy = [fromSpot, toSpot].some((sp) => { if (!sp) return false; const [px, py] = proj(at(sp)); return Math.hypot(px - x - ox, py - y - oy0 * (s / 30)) < 34; }) ? -oy0 : oy0;
    ctx.font = `800 ${isTo ? 15 : 13}px ${FONT}`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.strokeText(NAME[c], x + ox, y + oy * (s / 30)); ctx.fillStyle = isTo ? '#ffe36a' : '#fff6dc'; ctx.fillText(NAME[c], x + ox, y + oy * (s / 30));
    if (visited.includes(c)) { // green tick
      ctx.save(); ctx.translate(x + s * 0.36, y - s * 0.36);
      ell(ctx, 0, 0, 8.5, 8.5); fs(ctx, '#3fa85a', 2.2);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-1, 3.5); ctx.lineTo(4.5, -3.5); ctx.stroke();
      ctx.restore();
    }
  }
  // a detour stop: a place of its own, in none of the run's countries
  for (const sp of [fromSpot, toSpot]) {
    if (!sp) continue;
    const [x, y] = proj(at(sp)), isTo = sp === toSpot, s = isTo ? 30 : 24;
    if (isTo) { const pu = 0.5 + 0.5 * Math.sin(t * 4); glow(ctx, x, y, 30 + pu * 8, '#ffe36a', 0.6); ctx.strokeStyle = '#ffe36a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, s / 2 + 4 + pu * 4, 0, 7); ctx.stroke(); }
    ctx.save(); ctx.translate(x - s / 2, y - s / 2); drawCountryBadge(ctx, sp.flag, s); ctx.restore();
    ctx.font = `800 ${isTo ? 15 : 13}px ${FONT}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const lx = x - s / 2 - 8, ly = y + 1; // beside it, towards open sea: the countries have their names above or below
    ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.strokeText(sp.name, lx, ly); ctx.fillStyle = isTo ? '#ffe36a' : '#fff6dc'; ctx.fillText(sp.name, lx, ly);
  }
  ctx.font = `800 11px ${FONT}`; ctx.textAlign = 'center'; ctx.strokeStyle = OUT; ctx.lineWidth = 3.5; ctx.strokeText('North Pole', cx, cy + 22); ctx.fillStyle = '#fff6dc'; ctx.fillText('North Pole', cx, cy + 22);

  // the sleigh
  const k = parked ? 1 : clamp(p), e = k * k * (3 - 2 * k);
  const [sx, sy] = proj(arc(A, B, e)), [nx, ny] = proj(arc(A, B, Math.min(1, e + 0.02))), [qx, qy] = proj(arc(A, B, Math.max(0, e - 0.02)));
  const flying = !parked && p > 0.001 && p < 0.999;
  let ang = Math.atan2(ny - qy, nx - qx); const left = Math.cos(ang) < 0; if (left) ang = Math.atan2(-(ny - qy), -(nx - qx));
  const lift = flying ? 8 + Math.sin(e * Math.PI) * 9 : 0;
  if (flying) { ctx.save(); ctx.globalAlpha = 0.25; ell(ctx, sx, sy + 2, 10, 3); ctx.fillStyle = '#0e1838'; ctx.fill(); ctx.restore(); }
  if (flying) for (let i = 0; i < 7; i++) { const b = Math.max(0, e - 0.012 * (i + 1.5)), [tx2, ty2] = proj(arc(A, B, b)); ctx.globalAlpha = 0.9 - i * 0.12; sparkle(ctx, tx2 + Math.sin(t * 9 + i) * 1.4, ty2 - lift + Math.cos(t * 7 + i) * 1.4, 2.4 - i * 0.26, '#fff3b0'); }
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(sx + (flying ? 0 : 30), sy - lift + (flying ? 0 : -20));
  ctx.rotate(flying ? clamp(ang, -0.6, 0.6) : 0); ctx.scale((left && flying ? -1 : 1) * 0.225, 0.225); // a small sleigh crossing a big world
  ctx.translate(-40, 20);
  sleigh(ctx, t, null, true, 2, flying);
  ctx.restore();

  // compass rose, bottom right: the needle points at the pole
  const qx2 = W - 46, qy2 = H - 62, na = Math.atan2(cy - qy2, cx - qx2);
  ctx.save(); ctx.translate(qx2, qy2);
  ell(ctx, 0, 0, 27, 27); fs(ctx, '#f4e6c0', 2.6); ell(ctx, 0, 0, 21, 21); ctx.strokeStyle = '#b89a58'; ctx.lineWidth = 1.4; ctx.stroke();
  star(ctx, 0, 0, 18, na + Math.PI / 4); ctx.fillStyle = '#d9b45a'; ctx.fill();
  ctx.rotate(na + Math.sin(t * 2) * 0.05);
  smooth(ctx, [24, 0, 0, -6, -4, 0, 0, 6]); fs(ctx, '#d8392f', 1.8); smooth(ctx, [-20, 0, 0, -5, 0, 5]); fs(ctx, '#f6f1e6', 1.8); dot(ctx, 0, 0, 2.6, OUT);
  ctx.restore();
  ctx.font = `800 12px ${FONT}`; ctx.fillStyle = '#fff6dc'; ctx.strokeStyle = OUT; ctx.lineWidth = 3.5; ctx.textAlign = 'center';
  ctx.strokeText('N', qx2 + Math.cos(na) * 37, qy2 + Math.sin(na) * 37 + 1); ctx.fillText('N', qx2 + Math.cos(na) * 37, qy2 + Math.sin(na) * 37 + 1);

  // night-sky band behind the engine's title, and a soft vignette
  const band = ctx.createLinearGradient(0, 0, 0, top); band.addColorStop(0, 'rgba(15,22,60,0.95)'); band.addColorStop(0.6, 'rgba(15,22,60,0.7)'); band.addColorStop(1, 'rgba(15,22,60,0)');
  ctx.fillStyle = band; ctx.fillRect(0, 0, W, top);
  for (let i = 0; i < 16; i++) { ctx.globalAlpha = 0.4 + 0.5 * Math.sin(t * 2 + i) ** 2; dot(ctx, hash(i, 91) * W, hash(i, 92) * top * 0.6, 1 + hash(i, 93), '#fff8dc'); } ctx.globalAlpha = 1;
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); vg.addColorStop(0, 'rgba(10,14,40,0)'); vg.addColorStop(1, 'rgba(10,14,40,0.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
