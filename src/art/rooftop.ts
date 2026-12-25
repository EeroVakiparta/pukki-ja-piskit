// Rooftop card: the roof and the way in match the house's entry style.
import type { ClothingId, CountryId, EntryStyle } from '../types';
import { COUNTRY, OUT } from './palette';
import { type Ctx, clamp, dark, dot, ell, fs, glow, lerp, light, limb, line, rng, rr, smooth, wob } from './helpers';
import { drawSanta } from './santa';
import { drawShadow } from './pickups';
import { moon, pose, skyline, sky, sleigh, snowfall, stars } from './scenes';

type Wearing = Record<ClothingId, boolean>;
type Roof = 'chimney' | 'thatch' | 'tile' | 'balcony' | 'terrace';
const ROOF: Record<EntryStyle, Roof> = { fireplace: 'chimney', range: 'chimney', irori: 'thatch', loft: 'thatch', kamado: 'tile', balcony: 'balcony', ladder: 'terrace', airlock: 'terrace' };

export function rooftop(ctx: Ctx, W: number, H: number, t: number, country: CountryId, p: number, wearing: Wearing, entry: EntryStyle) {
  const P = COUNTRY[country], kind = ROOF[entry] ?? 'chimney', flat = kind === 'terrace';
  sky(ctx, W, H, P.sky, P.sky2, country === 'vietnam' ? '#b0607a' : '#7a7ab8', 0.7);
  stars(ctx, W, H * 0.5, t, 60);
  moon(ctx, W * 0.18, H * 0.16, 30);
  const sy = H * 0.58;
  skyline(ctx, country, W, sy, t);
  const hz = ctx.createLinearGradient(0, sy - 30, 0, sy + 30); hz.addColorStop(0, 'rgba(20,24,60,0)'); hz.addColorStop(1, 'rgba(20,24,60,0.55)');
  ctx.fillStyle = hz; ctx.fillRect(0, sy - 30, W, 70);

  // ---- the roof we stand on
  const ry0 = flat ? H * 0.665 : H * 0.7, ry1 = flat ? H * 0.665 : H * 0.64;
  const roofY = (x: number) => lerp(ry0, ry1, x / W);
  const stand = flat ? 62 : -6; // where feet go, relative to the roof line
  const roofCol: Record<CountryId, [string, string]> = { usa: ['#5a4a52', '#463a42'], finland: ['#a83a32', '#862c28'], switzerland: ['#74462a', '#56311c'], japan: ['#4a5560', '#38424c'], vietnam: ['#c8643a', '#a84c2a'] };
  let [rc, rd] = roofCol[country];
  if (kind === 'thatch') { rc = '#b89a58'; rd = '#8a7038'; }
  if (flat) { rc = country === 'vietnam' ? '#b8684a' : '#a8a096'; rd = dark(rc, 0.35); }
  ctx.beginPath(); ctx.moveTo(-10, ry0); ctx.lineTo(W + 10, ry1); ctx.lineTo(W + 10, H + 10); ctx.lineTo(-10, H + 10); ctx.closePath(); ctx.fillStyle = rc; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = rd; ctx.lineWidth = 2;
  if (flat) { // paving in perspective
    for (let r = 0; r < 9; r++) { const yy = ry0 + 8 + r * r * 4.2 + r * 12; ctx.beginPath(); ctx.moveTo(-10, yy); ctx.lineTo(W + 10, yy); ctx.stroke(); }
    for (let i = -8; i <= 16; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + (i - 4) * 34, ry0); ctx.lineTo(W / 2 + (i - 4) * 90, H + 10); ctx.stroke(); }
    ctx.fillStyle = 'rgba(70,90,160,0.18)'; ctx.fillRect(0, ry0, W, H);
  } else if (kind === 'thatch') {
    const R = rng(17);
    for (let i = 0; i < 260; i++) { const x = R() * W, y = roofY(x) + 10 + R() * (H - ry1); ctx.strokeStyle = R() > 0.5 ? rd : '#d6bc7a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (R() - 0.5) * 5, y + 12 + R() * 12); ctx.stroke(); }
    ctx.strokeStyle = rd; ctx.lineWidth = 3; for (let r = 1; r < 5; r++) { ctx.beginPath(); ctx.moveTo(-10, ry0 + r * 60); ctx.lineTo(W + 10, ry1 + r * 60); ctx.stroke(); }
  } else {
    const round = country === 'japan' || country === 'vietnam' || kind === 'tile';
    for (let r = 0; r < 14; r++) {
      const yy = ry0 + 26 + r * 22;
      ctx.beginPath(); ctx.moveTo(-10, yy); ctx.lineTo(W + 10, yy - (ry0 - ry1)); ctx.stroke();
      for (let x = (r % 2) * 16; x < W + 20; x += 32) {
        const y0 = yy - ((ry0 - ry1) * x) / W;
        if (round) { ctx.beginPath(); ctx.arc(x, y0 - 11, 15, 0.25, Math.PI - 0.25); ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 - 22); ctx.stroke(); }
      }
    }
  }
  ctx.restore();
  if (flat) { // parapet along the back with a string of washing, tank and plants
    rr(ctx, -10, ry0 - 16, W + 20, 20, 3); fs(ctx, country === 'vietnam' ? '#f3e2b0' : '#d6cfbf', 2.6);
    line(ctx, [-10, ry0 + 1, W + 10, ry0 + 1], 'rgba(60,40,30,0.35)', 3);
    // water tank on its frame
    const tx = W * 0.4, ty = ry0 + 26;
    for (const x of [tx - 30, tx + 30]) { limb(ctx, x, ty, x, ty - 30, 5, '#8a8a92'); limb(ctx, x - 9, ty, x + 9, ty - 22, 3, '#8a8a92'); }
    ctx.beginPath(); ctx.moveTo(tx - 34, ty - 84); ctx.lineTo(tx + 34, ty - 84); ctx.ellipse(tx + 34, ty - 56, 11, 28, 0, -Math.PI / 2, Math.PI / 2); ctx.lineTo(tx - 34, ty - 28); ctx.ellipse(tx - 34, ty - 56, 11, 28, 0, Math.PI / 2, -Math.PI / 2); ctx.closePath(); fs(ctx, '#c9d2dc', 3);
    ctx.save(); ctx.clip(); ctx.fillStyle = '#eef3f8'; ctx.fillRect(tx - 50, ty - 78, 100, 8); ctx.fillStyle = '#9aa6b4'; ctx.fillRect(tx - 50, ty - 42, 100, 16); ctx.fillStyle = '#3f6fb5'; ctx.fillRect(tx - 20, ty - 64, 40, 13); ctx.restore();
    rr(ctx, tx - 8, ty - 91, 16, 8, 3); fs(ctx, '#a2a2aa', 2);
    // washing line
    const lx0 = W * 0.56, lx1 = W * 0.98, ly = ry0 - 54;
    limb(ctx, lx0, ry0 + 6, lx0, ly - 6, 4, '#8a8a92'); limb(ctx, lx1, ry0 + 6, lx1, ly - 6, 4, '#8a8a92');
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(lx0, ly); ctx.quadraticCurveTo((lx0 + lx1) / 2, ly + 10, lx1, ly); ctx.stroke();
    const wash: Array<[number, string, number, number]> = [[0.14, '#f6f1e6', 22, 30], [0.34, '#3f6fb5', 16, 22], [0.52, '#e0506a', 24, 26], [0.72, '#f6d04d', 15, 20], [0.88, '#f6f1e6', 18, 28]];
    wash.forEach(([k, col, w, h], i) => { const x = lerp(lx0, lx1, k), y = ly + Math.sin(k * Math.PI) * 5; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.6 + i * 1.3) * 0.08); wob(ctx, -w / 2, 0, w, h, 2, i + 3, 1); fs(ctx, col, 2); ctx.restore(); });
    // pot plants
    for (const [x, s] of [[W * 0.05, 1], [W * 0.95, 0.9], [W * 0.63, 0.8]] as Array<[number, number]>) {
      const y = ry0 + 34;
      for (const a of [-2.6, -2.1, -1.57, -1.0, -0.5]) limb(ctx, x, y - 16 * s, x + Math.cos(a) * 24 * s, y - 16 * s + Math.sin(a) * 28 * s, 5 * s, '#3f8a4a', 4, OUT, 2);
      smooth(ctx, [x - 13 * s, y - 18 * s, x + 13 * s, y - 18 * s, x + 10 * s, y + 4 * s, x - 10 * s, y + 4 * s]); fs(ctx, '#c8643a', 2.4);
    }
  } else if (P.snow) {
    const pts = [-10, ry0 - 9];
    for (let i = 0; i <= 10; i++) pts.push((i / 10) * (W + 20) - 10, roofY((i / 10) * W) - 10 - (i % 2) * 3);
    for (let i = 10; i >= 0; i--) pts.push((i / 10) * (W + 20) - 10, roofY((i / 10) * W) + 16 + ((i * 7) % 3) * 6);
    smooth(ctx, pts); fs(ctx, '#f2f6ff', 2.6, '#aab6dc');
  } else { ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, ry0); ctx.lineTo(W + 10, ry1); ctx.stroke(); line(ctx, [-10, ry0 + 6, W + 10, ry1 + 6], rd, 5); }

  // ---- sleigh on the left
  ctx.save(); ctx.translate(W * 0.15, roofY(W * 0.15) + (flat ? 58 : -8)); ctx.rotate(-Math.atan2(ry0 - ry1, W)); ctx.scale(1.05, 1.05);
  sleigh(ctx, t, null, false, 1, false);
  ctx.restore();

  const k1 = clamp(p / 0.6), k2 = clamp((p - 0.6) / 0.4);
  const sx0 = W * (kind === 'balcony' ? 0.44 : 0.56), sY0 = roofY(sx0) + stand;
  const santaAt = (x: number, y: number, clipY: number | null, alpha = 1, sc = 1.55) => {
    ctx.save();
    if (clipY !== null) { ctx.beginPath(); ctx.rect(0, 0, W, clipY); ctx.clip(); }
    ctx.globalAlpha = alpha;
    ctx.translate(x, y); ctx.scale(sc, sc);
    if (p <= 0.001) drawSanta(ctx, pose('idle', t, wearing, { sack: true }));
    else if (k2 > 0) drawSanta(ctx, pose(kind === 'balcony' ? 'walk' : 'climb', t, wearing, { sack: false }));
    else drawSanta(ctx, pose('jump', 0.2, wearing, { sack: true, z: 10 }));
    ctx.restore();
    if (p <= 0.001) { ctx.save(); ctx.translate(sx0, sY0 + 8); drawShadow(ctx, 30, 0); ctx.restore(); }
  };
  const puffs = (x: number, y: number) => { if (k2 > 0.2) for (let i = 0; i < 4; i++) { const q = (t * 1.5 + i / 4) % 1; ctx.globalAlpha = 1 - q; dot(ctx, x + Math.sin(i * 3 + t) * 20, y - 6 - q * 30, 5 + q * 8, '#cfd6ea'); } ctx.globalAlpha = 1; };

  if (kind === 'balcony') {
    // upper storey with a laundry balcony on the right
    const wx = W * 0.58, deckY = roofY(W * 0.8) - 2, wallTop = H * 0.33;
    const plaster = country === 'japan' ? '#e9e1cf' : P.wall, timber = country === 'japan' ? '#4a3226' : P.wainscot;
    rr(ctx, wx, wallTop, W - wx + 20, deckY - wallTop + 60, 2); fs(ctx, plaster, 3);
    for (const x of [wx + 3, W - 4]) line(ctx, [x, wallTop, x, deckY + 40], timber, 7);
    line(ctx, [wx, wallTop + 46, W + 10, wallTop + 46], timber, 5);
    // eave of the upper roof
    smooth(ctx, [wx - 26, wallTop + 8, wx - 8, wallTop - 14, W + 20, wallTop - 30, W + 20, wallTop + 2]); fs(ctx, roofCol[country][0], 3);
    if (P.snow) { smooth(ctx, [wx - 28, wallTop + 2, wx - 8, wallTop - 20, W + 20, wallTop - 36, W + 20, wallTop - 22, wx - 6, wallTop - 6]); fs(ctx, '#f2f6ff', 2.4, '#aab6dc'); }
    // open sliding door, warm inside
    const dx0 = W * 0.7, dx1 = W * 0.93, dTop = deckY - 128;
    rr(ctx, dx0, dTop, dx1 - dx0, deckY - dTop, 2); fs(ctx, '#ffd98a', 3);
    glow(ctx, (dx0 + dx1) / 2, deckY - 60, 90, '#ffd98a', 0.35 + Math.sin(t * 2) * 0.03);
    rr(ctx, dx0 + (dx1 - dx0) * 0.52, dTop, (dx1 - dx0) * 0.48, deckY - dTop, 1); fs(ctx, 'rgba(244,236,214,0.92)', 2.4, timber);
    for (let i = 1; i < 4; i++) line(ctx, [dx0 + (dx1 - dx0) * 0.52, dTop + i * 32, dx1, dTop + i * 32], timber, 1.8);
    line(ctx, [dx0 + (dx1 - dx0) * 0.76, dTop, dx0 + (dx1 - dx0) * 0.76, deckY], timber, 1.8);
    rr(ctx, dx0, dTop, dx1 - dx0, deckY - dTop, 2); ctx.strokeStyle = OUT; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = timber; ctx.lineWidth = 4.4; ctx.stroke();
    // laundry pole
    const py = dTop - 16;
    for (const x of [wx + 14, W - 8]) limb(ctx, x, py + 26, x, py - 4, 4, timber);
    line(ctx, [wx + 6, py, W + 4, py - 4], OUT, 6); line(ctx, [wx + 6, py, W + 4, py - 4], '#9ab8a0', 3.4);
    const wash: Array<[number, string, number, number]> = [[wx + 26, '#f6f1e6', 22, 30], [wx + 52, '#e0506a', 16, 22], [W - 26, '#3f6fb5', 18, 26]];
    wash.forEach(([x, col, w, h], i) => { ctx.save(); ctx.translate(x, py + 1); ctx.rotate(Math.sin(t * 1.6 + i * 1.3) * 0.07); wob(ctx, -w / 2, 0, w, h, 2, i + 3, 1); fs(ctx, col, 2); ctx.restore(); });
    // deck
    rr(ctx, wx - 8, deckY, W - wx + 30, 16, 3); fs(ctx, '#a07c50', 3);
    for (let x = wx; x < W; x += 18) line(ctx, [x, deckY + 3, x, deckY + 13], '#6a4e34', 1.6);
    // Santa: hop over the rail, then walk in through the door
    const cx = W * 0.76, arc = Math.sin(k1 * Math.PI) * 130;
    const x = lerp(sx0, cx, k1) + k2 * 26, y = lerp(sY0, deckY + 2, k1) - arc;
    santaAt(x, y, null, 1 - k2 * k2, 1.55 - k2 * 0.2);
    // rail in front
    for (let rx = wx - 4; rx < W + 8; rx += 15) line(ctx, [rx, deckY + 6, rx, deckY - 30], OUT, 5), line(ctx, [rx, deckY + 6, rx, deckY - 30], timber, 2.6);
    line(ctx, [wx - 10, deckY - 30, W + 10, deckY - 30], OUT, 8); line(ctx, [wx - 10, deckY - 30, W + 10, deckY - 30], light(timber, 0.15), 4.6);
    if (P.snow) { smooth(ctx, [wx - 12, deckY - 33, wx + 30, deckY - 38, W * 0.8, deckY - 35, W + 10, deckY - 38, W + 10, deckY - 31, wx - 12, deckY - 30]); fs(ctx, '#f2f6ff', 2, '#aab6dc'); }
    if (P.snow) snowfall(ctx, W, H, t, 55);
    return;
  }

  // ---- an opening Santa drops into: chimney, smoke vent or roof hatch
  const cx = W * 0.8, base = roofY(cx) + (flat ? 62 : 0);
  const cw = kind === 'chimney' ? 74 : kind === 'terrace' ? 84 : 92;
  const cTop = base - (kind === 'chimney' ? 96 : kind === 'terrace' ? 22 : 54), cBot = base + (flat ? 8 : 40);
  ell(ctx, cx, cTop, cw / 2 + 4, kind === 'terrace' ? 15 : 11); fs(ctx, '#1e1216', 3); // back rim / the dark inside
  if (kind === 'thatch' || kind === 'tile') glow(ctx, cx, cTop + 4, 46, '#ff9a3c', 0.35 + Math.sin(t * 7) * 0.05); // hearth glow from below
  const sx = lerp(sx0, cx, k1), arc = Math.sin(k1 * Math.PI) * 120;
  santaAt(sx, lerp(sY0, cTop + 4, k1) - arc + k2 * 150, cTop + 6 + (k1 < 1 ? H : 0));
  ctx.save();
  if (kind === 'chimney') {
    const brick = country === 'finland' ? ['#f1ece2', '#cfc8ba'] : country === 'japan' ? ['#6a6570', '#4d4954'] : country === 'switzerland' ? ['#9a9aa2', '#76767f'] : ['#b5523c', '#8c3a2c'];
    wob(ctx, cx - cw / 2, cTop, cw, cBot - cTop, 3, 3, 1); fs(ctx, brick[0], 3);
    wob(ctx, cx - cw / 2, cTop, cw, cBot - cTop, 3, 3, 1); ctx.clip();
    ctx.strokeStyle = brick[1]; ctx.lineWidth = 1.8;
    for (let r = 0; r < 12; r++) for (let i = -1; i < 5; i++) ctx.strokeRect(cx - cw / 2 + i * 24 + (r % 2) * 12, cTop + r * 12, 24, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(cx - cw / 2, cTop, 9, cBot - cTop);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(cx, cTop, cw / 2 + 4, 11, 0, 0, Math.PI); ctx.lineTo(cx - cw / 2 - 4, cTop + 9); ctx.ellipse(cx, cTop + 9, cw / 2 + 4, 11, 0, Math.PI, 0, true); ctx.closePath();
    fs(ctx, P.snow ? '#f2f6ff' : brick[1], 3, P.snow ? '#aab6dc' : OUT);
  } else if (kind === 'terrace') {
    // hatch curb with a ladder poking out and the lid leaning open
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(cx, cTop, cw / 2 + 4, 15, 0, 0, Math.PI); ctx.lineTo(cx - cw / 2 - 4, cTop + 22); ctx.ellipse(cx, cTop + 22, cw / 2 + 4, 15, 0, Math.PI, 0, true); ctx.closePath();
    fs(ctx, '#d6cfbf', 3);
    for (const s of [-1, 1]) { limb(ctx, cx + s * 16 - 16, cTop - 6, cx + s * 16 - 16, cTop - 62, 5, '#3f8fb5'); }
    ctx.strokeStyle = OUT; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx - 32, cTop - 60); ctx.quadraticCurveTo(cx - 16, cTop - 78, cx, cTop - 60); ctx.stroke(); ctx.strokeStyle = '#3f8fb5'; ctx.lineWidth = 4.4; ctx.stroke();
    smooth(ctx, [cx + cw / 2 - 2, cTop + 6, cx + cw / 2 + 34, cTop - 46, cx + cw / 2 + 44, cTop - 40, cx + cw / 2 + 10, cTop + 14]); fs(ctx, '#8a8a92', 3);
  } else {
    // smoke vent: a little louvred lantern roof, open at the top
    const wood = kind === 'thatch' ? '#7a5a3a' : '#5a4a42';
    wob(ctx, cx - cw / 2, cTop, cw, cBot - cTop, 3, 3, 1); fs(ctx, wood, 3);
    for (let i = 0; i < 4; i++) { const y = cTop + 14 + i * 11; line(ctx, [cx - cw / 2 + 6, y, cx + cw / 2 - 6, y], OUT, 5); line(ctx, [cx - cw / 2 + 6, y, cx + cw / 2 - 6, y], light(wood, 0.2), 2.4); }
    for (const s of [-1, 1]) limb(ctx, cx + s * (cw / 2 - 3), cTop + 2, cx + s * (cw / 2 - 3), cBot - 10, 6, dark(wood, 0.2));
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(cx, cTop, cw / 2 + 4, 11, 0, 0, Math.PI); ctx.lineTo(cx - cw / 2 - 4, cTop + 9); ctx.ellipse(cx, cTop + 9, cw / 2 + 4, 11, 0, Math.PI, 0, true); ctx.closePath();
    fs(ctx, P.snow ? '#f2f6ff' : rc, 3, P.snow ? '#aab6dc' : OUT);
    // rope down into the house
    ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - cw / 2 - 16, cBot - 2); ctx.quadraticCurveTo(cx - cw / 2 - 6, cTop - 22, cx - 12, cTop + 2); ctx.stroke(); ctx.strokeStyle = '#d9b97a'; ctx.lineWidth = 2.6; ctx.stroke();
    limb(ctx, cx - cw / 2 - 16, cBot + 2, cx - cw / 2 - 16, cBot - 16, 5, wood);
  }
  if (!flat) { // roof in front of the foot
    ctx.fillStyle = P.snow ? '#f2f6ff' : rc;
    smooth(ctx, [cx - cw / 2 - 14, cBot + 6, cx - cw / 2, cBot - 14, cx, cBot - 8, cx + cw / 2, cBot - 16, cx + cw / 2 + 14, cBot + 6]); ctx.fill();
  }
  puffs(cx, cTop);
  if (P.snow) snowfall(ctx, W, H, t, 55);
}
