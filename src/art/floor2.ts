// Round-two floors: plank, earth, straw, snow, terrace, garden, stair tiles,
// raised-floor step edges and the edges of outdoor floors.
import { TILE, type CountryId, type FloorKind } from '../types';
import { type CountryPal, OUT } from './palette';
import { type Ctx, dark, dot, ell, fs, hash, light, line, mix, rng, rr, wob } from './helpers';

const T = TILE;
export const OUTDOOR: Partial<Record<FloorKind, boolean>> = { snow: true, terrace: true, garden: true };
const PLANK: Record<CountryId, string> = { usa: '#b98a5a', finland: '#c9a560', switzerland: '#9a6a3e', japan: '#b08a5c', vietnam: '#a8744a' };

/** Returns true when it drew the tile. */
export function tileFloor2(g: Ctx, kind: FloorKind, P: CountryPal, tx: number, ty: number, country: CountryId): boolean {
  const x = tx * T, y = ty * T;
  const R = rng(tx * 7919 + ty * 104729 + kind.length * 31);
  switch (kind) {
    case 'plank': { // wide painted boards, three to a tile, running left-right
      const base = PLANK[country];
      for (let i = 0; i < 3; i++) {
        const row = ty * 3 + i, py = y + (i * T) / 3, h = T / 3;
        const v = hash(row, 71);
        g.fillStyle = mix(base, v > 0.5 ? light(base, 0.3) : dark(base, 0.25), Math.abs(v - 0.5) * 0.7);
        g.fillRect(x, py, T, h + 0.5);
        g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(x, py + 1.5, T, 2);
        g.fillStyle = dark(base, 0.45); g.fillRect(x, py - 0.8, T, 1.6);
        // butt joints: long boards, a joint every 4 tiles or so
        if (hash(tx, row, 72) > 0.78) { g.fillRect(x + 20 + hash(row, tx) * 24, py, 1.5, h); }
        // worn paint and nail heads
        if (hash(tx, row, 73) > 0.6) { g.globalAlpha = 0.18; ell(g, x + hash(tx, row, 74) * T, py + h / 2, 14, 4); g.fillStyle = light(base, 0.5); g.fill(); g.globalAlpha = 1; }
        if (tx % 3 === 0) { dot(g, x + 4, py + 5, 0.9, dark(base, 0.5)); dot(g, x + 4, py + h - 5, 0.9, dark(base, 0.5)); }
      }
      return true;
    }
    case 'earth': {
      const base = country === 'japan' ? '#8a7560' : '#93795a';
      g.fillStyle = base; g.fillRect(x, y, T, T);
      for (let i = 0; i < 7; i++) { g.globalAlpha = 0.25; wob(g, x + R() * T - 12, y + R() * T - 8, 20 + R() * 18, 12 + R() * 12, 7, i + tx, 2); g.fillStyle = R() > 0.5 ? light(base, 0.25) : dark(base, 0.25); g.fill(); }
      g.globalAlpha = 1;
      for (let i = 0; i < 5; i++) { const px = x + R() * T, py = y + R() * T; ell(g, px, py, 1.6 + R() * 1.6, 1.2 + R()); g.fillStyle = R() > 0.5 ? '#b9a88c' : '#5f4e3c'; g.fill(); }
      if (R() > 0.6) { const px = x + 8 + R() * 40, py = y + 8 + R() * 40; line(g, [px, py, px + 7, py + 3, px + 10, py + 9], dark(base, 0.35), 1); }
      return true;
    }
    case 'straw': {
      g.fillStyle = '#c9a548'; g.fillRect(x, y, T, T);
      for (let i = 0; i < 46; i++) {
        const px = x + R() * T, py = y + R() * T, a = R() * Math.PI, l = 6 + R() * 9;
        line(g, [px - Math.cos(a) * l, py - Math.sin(a) * l * 0.6, px + Math.cos(a) * l, py + Math.sin(a) * l * 0.6], ['#f0d87a', '#e2c45c', '#a8842c', '#f6e6a0'][i % 4], 1.3);
      }
      return true;
    }
    case 'snow': {
      g.fillStyle = '#e6eefb'; g.fillRect(x, y, T, T);
      for (let i = 0; i < 4; i++) { g.globalAlpha = 0.5; wob(g, x + R() * T - 14, y + R() * T - 8, 26 + R() * 20, 12 + R() * 10, 7, i + ty, 2); g.fillStyle = R() > 0.5 ? '#f8fbff' : '#cfdcf2'; g.fill(); }
      g.globalAlpha = 1;
      for (let i = 0; i < 5; i++) dot(g, x + R() * T, y + R() * T, 0.9, '#ffffff');
      const h = hash(tx, ty, 91);
      if (h > 0.72) { // boot prints
        const px = x + 14 + R() * 24, py = y + 14 + R() * 20;
        for (const [dx, dy] of [[0, 0], [12, 14]]) { ell(g, px + dx, py + dy, 4.2, 7, 0.25); g.fillStyle = '#b4c6e6'; g.fill(); ell(g, px + dx - 1, py + dy + 9, 3.4, 2.6, 0.25); g.fill(); }
      } else if (h > 0.5) { // paw prints
        const px = x + 12 + R() * 30, py = y + 12 + R() * 30;
        for (const [dx, dy] of [[0, 0], [14, -9], [26, 3]]) { ell(g, px + dx, py + dy, 2.6, 2.2); g.fillStyle = '#b4c6e6'; g.fill(); for (const a of [-0.9, 0, 0.9]) dot(g, px + dx + Math.sin(a) * 3.4, py + dy - 3.6 - Math.cos(a) * 0.8, 1, '#b4c6e6'); }
      }
      return true;
    }
    case 'terrace': { // clay paving, two by two per tile, moonlit
      for (let i = 0; i < 4; i++) {
        const cx = tx * 2 + (i % 2), cy = ty * 2 + Math.floor(i / 2), v = hash(cx, cy, 81);
        const base = country === 'vietnam' ? '#b8684a' : '#a8a096';
        g.fillStyle = mix(base, v > 0.5 ? light(base, 0.3) : dark(base, 0.3), Math.abs(v - 0.5) * 0.8);
        g.fillRect(cx * 32, cy * 32, 32, 32);
        g.fillStyle = 'rgba(190,210,255,0.14)'; g.fillRect(cx * 32 + 3, cy * 32 + 3, 14, 2.5);
        g.strokeStyle = dark(base, 0.5); g.lineWidth = 1.6; g.strokeRect(cx * 32 + 0.8, cy * 32 + 0.8, 30.4, 30.4);
        if (hash(cx, cy, 82) > 0.86) { g.globalAlpha = 0.6; wob(g, cx * 32 + 2, cy * 32 + 20, 14, 10, 5, cx, 2); g.fillStyle = '#5f8a4a'; g.fill(); g.globalAlpha = 1; }
      }
      g.fillStyle = 'rgba(70,90,160,0.1)'; g.fillRect(x, y, T, T);
      return true;
    }
    case 'garden': {
      if (country === 'japan') { // moss, raked gravel, stepping stones
        const gravel = hash(Math.floor(tx / 2), Math.floor(ty / 2), 61) > 0.55;
        if (gravel) {
          g.fillStyle = '#d6d2c4'; g.fillRect(x, y, T, T);
          g.strokeStyle = '#b4b0a2'; g.lineWidth = 1.2;
          for (let i = 4; i < T; i += 8) { g.beginPath(); g.moveTo(x, y + i); g.bezierCurveTo(x + 16, y + i - 3, x + 48, y + i + 3, x + T, y + i); g.stroke(); }
        } else {
          g.fillStyle = '#5f8a4a'; g.fillRect(x, y, T, T);
          for (let i = 0; i < 9; i++) { g.globalAlpha = 0.6; wob(g, x + R() * T - 10, y + R() * T - 8, 16 + R() * 14, 10 + R() * 10, 6, i, 2); g.fillStyle = R() > 0.5 ? '#77a35c' : '#4a7340'; g.fill(); }
          g.globalAlpha = 1;
        }
        if (hash(tx, ty, 62) > 0.68) { wob(g, x + 12 + R() * 8, y + 16 + R() * 8, 30, 22, 9, tx + ty, 2.4); fs(g, '#9a9ea0', 2); line(g, [x + 22, y + 24, x + 32, y + 22], '#c4c8ca', 1.6); }
        for (let i = 0; i < 2; i++) { g.globalAlpha = 0.6; wob(g, x + R() * T - 8, y + R() * T - 4, 14 + R() * 12, 6 + R() * 5, 3, i + 9, 1.5); g.fillStyle = '#f4f8ff'; g.fill(); } // snow dusting
        g.globalAlpha = 1;
        return true;
      }
      const base = P.snow ? '#7f9a78' : '#5f9a4a';
      g.fillStyle = base; g.fillRect(x, y, T, T);
      for (let i = 0; i < 12; i++) { const px = x + R() * T, py = y + R() * T; line(g, [px, py, px - 2, py - 6], light(base, 0.3), 1.3); line(g, [px, py, px + 2.5, py - 5], dark(base, 0.25), 1.3); }
      if (P.snow) for (let i = 0; i < 4; i++) { g.globalAlpha = 0.8; wob(g, x + R() * T - 10, y + R() * T - 5, 18 + R() * 16, 8 + R() * 6, 4, i + 3, 1.5); g.fillStyle = '#f4f8ff'; g.fill(); g.globalAlpha = 1; }
      else if (R() > 0.6) { const px = x + 10 + R() * 44, py = y + 10 + R() * 44; for (let k = 0; k < 5; k++) dot(g, px + Math.cos(k * 1.26) * 3, py + Math.sin(k * 1.26) * 3, 1.6, '#fff3b0'); dot(g, px, py, 1.4, '#f2822a'); }
      return true;
    }
  }
  return false;
}

/** A flight of steps on one tile. `vertical`: the run goes up-down on screen. */
export function stairTile(g: Ctx, P: CountryPal, tx: number, ty: number, vertical: boolean, country: CountryId) {
  const x = tx * T, y = ty * T, n = 5, wood = country === 'vietnam' ? '#b0a48c' : P.furnL, woodD = country === 'vietnam' ? '#8f846e' : P.furnD;
  g.save(); g.beginPath(); g.rect(x, y, T, T); g.clip();
  g.fillStyle = woodD; g.fillRect(x, y, T, T);
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), col = mix(dark(wood, 0.18), light(wood, 0.22), 1 - k); // lighter = higher (top / left)
    const a = (i * T) / n, s = T / n;
    if (vertical) {
      g.fillStyle = col; g.fillRect(x + 7, y + a, T - 14, s - 3.5);
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x + 7, y + a, T - 14, 1.6);
      g.fillStyle = dark(woodD, 0.35); g.fillRect(x + 7, y + a + s - 3.5, T - 14, 3.5); // riser
      g.fillStyle = OUT; g.fillRect(x + 7, y + a + s - 4.2, T - 14, 1.2);
    } else {
      g.fillStyle = col; g.fillRect(x + a, y + 7, s - 3.5, T - 14);
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x + a, y + 7, 1.6, T - 14);
      g.fillStyle = dark(woodD, 0.35); g.fillRect(x + a + s - 3.5, y + 7, 3.5, T - 14);
      g.fillStyle = OUT; g.fillRect(x + a + s - 4.2, y + 7, 1.2, T - 14);
    }
  }
  // stringers / hand rails along the sides
  const rail = country === 'vietnam' ? '#3f8fb5' : P.furn;
  if (vertical) for (const rx of [x + 1, x + T - 7]) { rr(g, rx, y - 2, 6, T + 4, 2); fs(g, rail, 2); for (let i = 0; i < 3; i++) dot(g, rx + 3, y + 10 + i * 22, 2.4, light(rail, 0.3)); }
  else for (const ry of [y + 1, y + T - 7]) { rr(g, x - 2, ry, T + 4, 6, 2); fs(g, rail, 2); for (let i = 0; i < 3; i++) dot(g, x + 10 + i * 22, ry + 3, 2.4, light(rail, 0.3)); }
  // "up" chevrons
  g.strokeStyle = 'rgba(255,250,230,0.75)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round';
  const cx = x + T / 2, cy = y + T / 2;
  for (const o of [-6, 4]) {
    g.beginPath();
    if (vertical) { g.moveTo(cx - 8, cy + o + 6); g.lineTo(cx, cy + o); g.lineTo(cx + 8, cy + o + 6); }
    else { g.moveTo(cx + o + 6, cy - 8); g.lineTo(cx + o, cy); g.lineTo(cx + o + 6, cy + 8); }
    g.stroke();
  }
  g.restore();
}

/** Timber step where a raised floor meets beaten earth: side = edge of the earth tile. */
export function stepEdge(g: Ctx, tx: number, ty: number, side: 'n' | 'e' | 's' | 'w') {
  const x = tx * T, y = ty * T, beam = '#5a3a28', hi = '#8a6040';
  const sh = (x0: number, y0: number, x1: number, y1: number, r: number[]) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(20,8,10,0.4)'); gr.addColorStop(1, 'rgba(20,8,10,0)'); g.fillStyle = gr; g.fillRect(r[0], r[1], r[2], r[3]); };
  if (side === 'n') { sh(0, y, 0, y + 16, [x, y, T, 16]); g.fillStyle = OUT; g.fillRect(x, y - 4.5, T, 10); g.fillStyle = beam; g.fillRect(x, y - 3, T, 7); g.fillStyle = hi; g.fillRect(x, y - 3, T, 1.8); }
  if (side === 's') { sh(0, y + T, 0, y + T - 8, [x, y + T - 8, T, 8]); g.fillStyle = OUT; g.fillRect(x, y + T - 3.5, T, 7); g.fillStyle = beam; g.fillRect(x, y + T - 2.2, T, 4.4); }
  if (side === 'w') { sh(x, 0, x + 12, 0, [x, y, 12, T]); g.fillStyle = OUT; g.fillRect(x - 4, y, 8, T); g.fillStyle = beam; g.fillRect(x - 2.6, y, 5.2, T); g.fillStyle = hi; g.fillRect(x - 2.6, y, 1.6, T); }
  if (side === 'e') { sh(x + T, 0, x + T - 10, 0, [x + T - 10, y, 10, T]); g.fillStyle = OUT; g.fillRect(x + T - 4, y, 8, T); g.fillStyle = beam; g.fillRect(x + T - 2.6, y, 5.2, T); g.fillStyle = hi; g.fillRect(x + T - 2.6, y, 1.6, T); }
}

/** Where an outdoor floor meets "outside": fence, drift, parapet or bamboo. */
export function outdoorEdge(g: Ctx, kind: FloorKind, P: CountryPal, tx: number, ty: number, side: 'n' | 'e' | 's' | 'w', country: CountryId) {
  const x = tx * T, y = ty * T;
  g.save();
  if (kind === 'terrace') { // low rendered parapet
    const c1 = country === 'vietnam' ? '#f3e2b0' : '#d6cfbf', c2 = dark(c1, 0.25);
    if (side === 'n') { rr(g, x - 1, y - 4, T + 2, 16, 2); fs(g, c1, 2.2); g.fillStyle = c2; g.fillRect(x, y + 7, T, 4); }
    if (side === 's') { rr(g, x - 1, y + T - 12, T + 2, 15, 2); fs(g, c1, 2.2); g.fillStyle = c2; g.fillRect(x, y + T - 2, T, 4); }
    if (side === 'w') { rr(g, x - 3, y - 1, 11, T + 2, 2); fs(g, c1, 2.2); }
    if (side === 'e') { rr(g, x + T - 8, y - 1, 11, T + 2, 2); fs(g, c1, 2.2); }
    g.restore(); return;
  }
  if (kind === 'garden' && country === 'japan') { // bamboo fence
    const bam = '#b8a658', tie = '#3a2a22';
    if (side === 'n' || side === 's') { const yy = side === 'n' ? y + 2 : y + T - 12; for (let i = 3; i < T; i += 8) { rr(g, x + i, yy - (side === 'n' ? 10 : 6), 5, 18, 2); fs(g, bam, 1.6); } line(g, [x, yy, x + T, yy], tie, 2.4); }
    else { const xx = side === 'w' ? x + 3 : x + T - 3; for (let i = 3; i < T; i += 8) { ell(g, xx, y + i + 2, 3.4, 3.4); fs(g, bam, 1.6); } }
    g.restore(); return;
  }
  // snow / grass: picket fence on the far side, drifts elsewhere
  const snowy = kind === 'snow' || P.snow;
  if (side === 'n') {
    for (let i = 4; i < T; i += 12) { g.beginPath(); g.moveTo(x + i, y + 12); g.lineTo(x + i, y - 12); g.lineTo(x + i + 3.5, y - 17); g.lineTo(x + i + 7, y - 12); g.lineTo(x + i + 7, y + 12); g.closePath(); fs(g, country === 'finland' ? '#a83a32' : '#b98a5a', 1.8); if (snowy) { ell(g, x + i + 3.5, y - 14, 4.4, 2.6); g.fillStyle = '#f8fbff'; g.fill(); } }
    line(g, [x, y - 2, x + T, y - 2], OUT, 5); line(g, [x, y - 2, x + T, y - 2], country === 'finland' ? '#c2524a' : '#d1a468', 2.6);
  }
  if (snowy) {
    const drift = (px: number, py: number, w: number, h: number, s: number) => { wob(g, px, py, w, h, Math.min(w, h) / 2, s, 2.2); g.fillStyle = '#f8fbff'; g.fill(); g.strokeStyle = '#b4c6e6'; g.lineWidth = 1.6; g.stroke(); };
    if (side === 's') { drift(x - 4, y + T - 12, 40, 18, tx + ty); drift(x + 30, y + T - 9, 38, 16, tx * 3 + ty); }
    if (side === 'w') { drift(x - 8, y - 2, 17, 38, tx + ty * 5); drift(x - 6, y + 32, 14, 34, tx * 2 + ty); }
    if (side === 'e') { drift(x + T - 9, y - 2, 17, 36, tx * 7 + ty); drift(x + T - 8, y + 30, 15, 36, tx + ty * 2); }
    if (side === 'n') { drift(x - 2, y + 4, 36, 12, tx + ty * 9); drift(x + 30, y + 6, 36, 11, tx * 5 + ty); }
  } else if (side !== 'n') { g.strokeStyle = dark('#5f9a4a', 0.4); g.lineWidth = 3; g.beginPath(); if (side === 's') { g.moveTo(x, y + T - 1.5); g.lineTo(x + T, y + T - 1.5); } else { const xx = side === 'w' ? x + 1.5 : x + T - 1.5; g.moveTo(xx, y); g.lineTo(xx, y + T); } g.stroke(); }
  g.restore();
}
