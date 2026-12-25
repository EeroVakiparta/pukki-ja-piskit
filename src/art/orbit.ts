// Dog Star Station (special house 'orbit'): a little space station of the 1950s kind, drawn in
// the same storybook style. Own floor, bulkheads, sliding hatches, airlock, aluminium tree,
// the dog in its harness, the things that float about, and Santa's bubble helmet.
import { TILE, type ClothingId, type FurnitureDef, type LevelDef, type SantaPose } from '../types';
import { OUT } from './palette';
import { type Ctx, blit, clamp, dark, dot, ell, fs, glow, hash, light, limb, line, mk, rr, smooth, sparkle, sprite, star } from './helpers';
import { drawSanta } from './santa';
import { sleigh } from './scenes';

const T = TILE, WALL_H = 48;
const STEEL = '#dfe5ea', STEEL_D = '#a9b6c3', STEEL_DD = '#7f8c9b', CREAM = '#f1ead8', RED = '#d8523c', GOLD = '#f4c551', SPACE = '#0b1030', GLASS = '#bfe6ff';

/** Set by the engine: is this house on screen, how far Santa leans, does he wear the helmet. */
export const orbitLook = { on: false, tilt: 0, helmet: true };

// ------------------------------------------------------------ space ----
function stars(g: Ctx, x0: number, y0: number, w: number, h: number, n: number, seed: number) {
  for (let i = 0; i < n; i++) {
    const x = x0 + hash(i, seed) * w, y = y0 + hash(i, seed + 1) * h, r = 0.6 + hash(i, seed + 2) * 1.4;
    g.globalAlpha = 0.5 + hash(i, seed + 3) * 0.5; dot(g, x, y, r, hash(i, seed + 4) > 0.8 ? '#ffe9a8' : '#f4f8ff');
  }
  g.globalAlpha = 1;
}
/** The Earth seen from above: sea, a few clouds and a bit of coast. Fills the current clip. */
function earth(g: Ctx, x0: number, y0: number, w: number, h: number) {
  const gr = g.createLinearGradient(x0, y0, x0 + w, y0 + h);
  gr.addColorStop(0, '#2f78c2'); gr.addColorStop(0.6, '#3f93d6'); gr.addColorStop(1, '#2a62a8');
  g.fillStyle = gr; g.fillRect(x0, y0, w, h);
  // coast
  smooth(g, [x0 + w * 0.05, y0 + h * 0.75, x0 + w * 0.2, y0 + h * 0.55, x0 + w * 0.42, y0 + h * 0.62, x0 + w * 0.5, y0 + h * 0.85, x0 + w * 0.36, y0 + h * 1.1, x0 + w * 0.02, y0 + h * 1.1]);
  g.fillStyle = '#7fb77a'; g.fill();
  smooth(g, [x0 + w * 0.12, y0 + h * 0.8, x0 + w * 0.22, y0 + h * 0.68, x0 + w * 0.36, y0 + h * 0.74, x0 + w * 0.34, y0 + h * 0.98, x0 + w * 0.14, y0 + h * 1.0]);
  g.fillStyle = '#c9d6a0'; g.fill();
  smooth(g, [x0 + w * 0.72, y0 - h * 0.05, x0 + w * 0.95, y0 + h * 0.08, x0 + w * 1.05, y0 + h * 0.3, x0 + w * 0.86, y0 + h * 0.26]);
  g.fillStyle = '#7fb77a'; g.fill();
  // clouds
  g.fillStyle = 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 9; i++) {
    const cx = x0 + hash(i, 301) * w, cy = y0 + hash(i, 302) * h, s = 14 + hash(i, 303) * 20;
    for (let k = 0; k < 4; k++) { ell(g, cx + (k - 1.5) * s * 0.7, cy + Math.sin(k * 2.1 + i) * s * 0.25, s * (0.55 + hash(i, k) * 0.4), s * 0.32, 0.2); g.fill(); }
  }
}

// ------------------------------------------------------------ floor ----
export function orbitFloor(level: LevelDef, storey: number, scale: number): HTMLCanvasElement {
  const st = level.storeys[storey] ?? level.storeys[0], rows = st.grid.length, cols = st.grid[0]?.length ?? 0;
  const c = mk(cols * T * scale, rows * T * scale), g = c.getContext('2d')!;
  g.scale(scale, scale); g.lineJoin = 'round'; g.lineCap = 'round';
  const at = (x: number, y: number) => st.grid[y]?.[x] ?? ' ';
  const isFloor = (q: string) => q === '.' || q === ',' || q === '_' || q === '~';
  const under = (x: number, y: number) => { const q = at(x, y); return isFloor(q) ? q : [at(x, y + 1), at(x + 1, y), at(x, y - 1), at(x - 1, y)].find(isFloor) ?? '.'; };
  // space behind everything
  const sp = g.createLinearGradient(0, 0, cols * T, rows * T); sp.addColorStop(0, '#0b1030'); sp.addColorStop(1, '#141a48');
  g.fillStyle = sp; g.fillRect(0, 0, cols * T, rows * T);
  stars(g, 0, 0, cols * T, rows * T, 170, 11);
  glow(g, cols * T - 90, 70, 60, '#fff3c4', 0.5); dot(g, cols * T - 90, 70, 17, '#fff6dc');
  // the glass floor of the cupola: one picture of the Earth under all its tiles
  let gx0 = 1e9, gy0 = 1e9, gx1 = -1, gy1 = -1;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (at(x, y) === '~') { gx0 = Math.min(gx0, x); gy0 = Math.min(gy0, y); gx1 = Math.max(gx1, x); gy1 = Math.max(gy1, y); }
  if (gx1 >= 0) {
    g.save(); g.beginPath(); g.rect(gx0 * T, gy0 * T, (gx1 - gx0 + 1) * T, (gy1 - gy0 + 1) * T); g.clip();
    earth(g, gx0 * T, gy0 * T, (gx1 - gx0 + 1) * T, (gy1 - gy0 + 1) * T);
    const cx = ((gx0 + gx1 + 1) / 2) * T, cy = ((gy0 + gy1 + 1) / 2) * T;
    g.fillStyle = 'rgba(190,230,255,0.13)'; g.fillRect(gx0 * T, gy0 * T, (gx1 - gx0 + 1) * T, (gy1 - gy0 + 1) * T);
    // the frame of the big window
    for (const [w, col] of [[9, OUT], [5, STEEL]] as const) {
      g.strokeStyle = col; g.lineWidth = w;
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.39; g.beginPath(); g.moveTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 70); g.lineTo(cx + Math.cos(a) * 420, cy + Math.sin(a) * 420); g.stroke(); }
      g.beginPath(); g.arc(cx, cy, 70, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, 205, 0, 7); g.stroke();
    }
    ell(g, cx, cy, 68, 68); g.fillStyle = STEEL_D; g.fill();
    g.strokeStyle = STEEL_DD; g.lineWidth = 2; for (let r = 20; r < 68; r += 16) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
    g.restore();
  }
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const ch = at(x, y), X = x * T, Y = y * T;
    if (ch === ' ' || ch === '~') continue;
    if (ch === '#' || ch === 'W') { g.fillStyle = STEEL_D; g.fillRect(X, Y, T, T); continue; }
    const door = ch === 'D' || ch === 'd', k = door ? under(x, y) : ch;
    if (k === '~' && door) { g.fillStyle = STEEL_D; g.fillRect(X, Y, T, T); }
    else if (k === ',') {
      // bunk room: padded, quilted
      g.fillStyle = '#8fb3c9'; g.fillRect(X, Y, T, T);
      g.strokeStyle = '#7a9fb8'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(X, Y + 32); g.lineTo(X + 32, Y); g.lineTo(X + 64, Y + 32); g.lineTo(X + 32, Y + 64); g.closePath(); g.stroke();
      dot(g, X + 32, Y, 2.6, '#f1ead8'); dot(g, X, Y + 32, 2.6, '#f1ead8'); dot(g, X + 32, Y + 64, 2.6, '#f1ead8'); dot(g, X + 64, Y + 32, 2.6, '#f1ead8');
    } else if (k === '_') {
      // lab: cream panels, riveted
      g.fillStyle = (x + y) % 2 ? '#efe6cf' : '#e9dfc4'; g.fillRect(X, Y, T, T);
      g.strokeStyle = '#cbbf9c'; g.lineWidth = 2; g.strokeRect(X + 1, Y + 1, T - 2, T - 2);
      for (const [dx, dy] of [[7, 7], [57, 7], [7, 57], [57, 57]]) dot(g, X + dx, Y + dy, 2, '#b3a57e');
    } else {
      // airlock and galley: steel tread plate
      g.fillStyle = (x + y) % 2 ? '#c5ced8' : '#bcc6d1'; g.fillRect(X, Y, T, T);
      g.strokeStyle = '#a3afbd'; g.lineWidth = 2; g.strokeRect(X + 1, Y + 1, T - 2, T - 2);
      g.strokeStyle = '#d9e0e7'; g.lineWidth = 2.4;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const px = X + 10 + i * 15, py = Y + 10 + j * 15, f = (i + j) % 2 ? 1 : -1; g.beginPath(); g.moveTo(px - 3, py - 3 * f); g.lineTo(px + 3, py + 3 * f); g.stroke(); }
    }
    if (door) {
      // the sill of a hatch
      g.fillStyle = STEEL_DD; g.fillRect(X, Y, T, T);
      g.save(); g.beginPath(); g.rect(X + 4, Y + 4, T - 8, T - 8); g.clip();
      g.strokeStyle = GOLD; g.lineWidth = 7; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(X + i * 18, Y + T); g.lineTo(X + i * 18 + T, Y); g.stroke(); }
      g.restore();
      g.fillStyle = '#93a0ae'; rr(g, X + 12, Y + 12, T - 24, T - 24, 6); g.fill();
    }
    // a soft shadow under the bulkhead to the north
    const n = at(x, y - 1);
    if (n === '#' || n === 'W') { const sh = g.createLinearGradient(0, Y, 0, Y + 16); sh.addColorStop(0, 'rgba(20,30,70,0.32)'); sh.addColorStop(1, 'rgba(20,30,70,0)'); g.fillStyle = sh; g.fillRect(X, Y, T, 16); }
  }
  // hazard stripe in front of the airlock door
  for (const f of st.furniture) if (f.kind === 'fireplace') {
    const X = f.tx * T, Y = (f.ty + 1) * T;
    g.save(); g.beginPath(); rr(g, X - 6, Y + 4, f.w * T + 12, 16, 4); g.clip();
    g.fillStyle = GOLD; g.fillRect(X - 10, Y, f.w * T + 20, 24);
    g.strokeStyle = '#2c2f3a'; g.lineWidth = 7; for (let i = -1; i < 12; i++) { g.beginPath(); g.moveTo(X + i * 18, Y + 24); g.lineTo(X + i * 18 + 14, Y); g.stroke(); }
    g.restore();
  }
  return c;
}

// ------------------------------------------------------------ walls ----
export function orbitWall(ctx: Ctx, tx: number, ty: number, nb: { n: boolean; e: boolean; s: boolean; w: boolean; window?: boolean }) {
  const mask = (nb.n ? 1 : 0) | (nb.e ? 2 : 0) | (nb.s ? 4 : 0) | (nb.w ? 8 : 0), win = !!nb.window && !nb.s, stripe = (tx + ty) % 3 === 0;
  const spr = sprite(`orbit_wall_${mask}_${win ? 1 : 0}_${stripe ? 1 : 0}`, -3, -WALL_H - 3, T + 6, T + WALL_H + 6, (g) => {
    g.lineJoin = 'round'; g.lineCap = 'round';
    if (!nb.s) {
      // the face of the bulkhead
      const y0 = T - WALL_H;
      const gr = g.createLinearGradient(0, y0, 0, T); gr.addColorStop(0, '#b9c5d1'); gr.addColorStop(1, '#93a1b1');
      g.fillStyle = gr; g.fillRect(0, y0, T, WALL_H);
      g.fillStyle = RED; g.fillRect(0, y0 + 31, T, 6);
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, y0 + 2, T, 3);
      for (const x of [8, 32, 56]) { dot(g, x, y0 + 10, 2, STEEL_DD); dot(g, x, y0 + 43, 2, STEEL_DD); }
      if (win) {
        const cx = 32, cy = y0 + 20;
        ell(g, cx, cy, 17, 17); fs(g, GOLD, 2.4);
        g.save(); ell(g, cx, cy, 12.5, 12.5); g.clip();
        g.fillStyle = SPACE; g.fillRect(cx - 14, cy - 14, 28, 28);
        ell(g, cx - 4, cy + 20, 22, 16); g.fillStyle = '#3f93d6'; g.fill();
        dot(g, cx + 5, cy - 6, 1.2, '#fff'); dot(g, cx - 6, cy - 3, 0.9, '#fff'); dot(g, cx + 1, cy - 9, 0.8, '#ffe9a8');
        g.restore();
        ell(g, cx, cy, 12.5, 12.5); g.strokeStyle = OUT; g.lineWidth = 2; g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 9, 3.5, 4.5); g.stroke();
        for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; dot(g, cx + Math.cos(a) * 14.8, cy + Math.sin(a) * 14.8, 1.3, '#8a6a20'); }
      }
      g.strokeStyle = OUT; g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(0, T); g.lineTo(T, T); g.stroke();
      if (!nb.w) { g.beginPath(); g.moveTo(0, y0); g.lineTo(0, T); g.stroke(); }
      if (!nb.e) { g.beginPath(); g.moveTo(T, y0); g.lineTo(T, T); g.stroke(); }
    }
    // the top
    g.fillStyle = STEEL; g.fillRect(0, -WALL_H, T, T);
    if (stripe) { g.fillStyle = CREAM; g.fillRect(6, -WALL_H + 6, T - 12, T - 12); }
    g.strokeStyle = '#c3ccd6'; g.lineWidth = 1.6; g.strokeRect(5, -WALL_H + 5, T - 10, T - 10);
    for (const [dx, dy] of [[9, 9], [55, 9], [9, 55], [55, 55]]) dot(g, dx, -WALL_H + dy, 1.8, STEEL_DD);
    g.strokeStyle = OUT; g.lineWidth = 2.6;
    const edge = (x0: number, y0: number, x1: number, y1: number) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    if (!nb.n) edge(0, -WALL_H, T, -WALL_H);
    if (!nb.s) edge(0, T - WALL_H, T, T - WALL_H);
    if (!nb.w) edge(0, -WALL_H, 0, T - WALL_H);
    if (!nb.e) edge(T, -WALL_H, T, T - WALL_H);
  });
  blit(ctx, spr, -3, -WALL_H - 3);
}

// ---------------------------------------------------------- hatches ----
/** A hatch slides into the bulkhead. Anchor: the tile's top-left corner on the floor. */
export function orbitDoor(ctx: Ctx, axis: 'h' | 'v', open: number, shake: number) {
  const k = clamp(open), jig = shake > 0 ? Math.sin(performance.now() / 22) * 1.6 * shake : 0;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (axis === 'h') {
    // in a wall that runs east-west: the lid stands across the tile and slides to the left
    const w = (T - 4) * (1 - k);
    if (w > 3) {
      const x = 2 + jig, y0 = 30 - WALL_H, top = y0 - 9;
      ctx.save(); ctx.beginPath(); ctx.rect(x - 2, top - 3, w + 4, WALL_H + 16); ctx.clip();
      rr(ctx, x, top, T - 4, 12, 3); fs(ctx, STEEL, 2.4);
      rr(ctx, x, y0, T - 4, WALL_H, 4); fs(ctx, '#c7d1db', 2.6);
      const cx = x + (T - 4) / 2, cy = y0 + WALL_H / 2;
      ell(ctx, cx, cy, 19, 19); fs(ctx, GOLD, 2.4);
      ell(ctx, cx, cy, 13, 13); fs(ctx, '#8f9cab', 2);
      ctx.strokeStyle = OUT; ctx.lineWidth = 4.5; for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI + 0.3; ctx.beginPath(); ctx.moveTo(cx - Math.cos(a) * 11, cy - Math.sin(a) * 11); ctx.lineTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11); ctx.stroke(); }
      ctx.strokeStyle = '#e9eef3'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI + 0.3; ctx.beginPath(); ctx.moveTo(cx - Math.cos(a) * 11, cy - Math.sin(a) * 11); ctx.lineTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11); ctx.stroke(); }
      dot(ctx, cx, cy, 3.4, RED);
      ctx.restore();
    }
  } else {
    // in a wall that runs north-south: seen from its edge, it slides up into the wall
    const len = T * (1 - k);
    if (len > 3) {
      const x = 25 + jig;
      rr(ctx, x, -WALL_H, 14, len, 3); fs(ctx, STEEL, 2.4);
      ctx.save(); ctx.beginPath(); ctx.rect(x + 2, -WALL_H + 2, 10, Math.max(0, len - 4)); ctx.clip();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 5; for (let i = -1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(x, -WALL_H + i * 14 + 12); ctx.lineTo(x + 14, -WALL_H + i * 14); ctx.stroke(); }
      ctx.restore();
      rr(ctx, x, -WALL_H + len - 2, 14, WALL_H, 3); fs(ctx, '#c7d1db', 2.6);
      dot(ctx, x + 7, -WALL_H + len + 12, 3, RED); dot(ctx, x + 7, -WALL_H + len + 30, 2.4, STEEL_DD);
    }
  }
  ctx.restore();
}

// -------------------------------------------------------- furniture ----
function airlock(ctx: Ctx, W: number, t: number) {
  // the outer door, set into the north bulkhead
  rr(ctx, 4, -96, W - 8, 98, 10); fs(ctx, '#c7d1db', 3);
  ctx.fillStyle = RED; ctx.fillRect(8, -18, W - 16, 7);
  const cx = W / 2, cy = -52;
  ell(ctx, cx, cy, 41, 41); fs(ctx, GOLD, 3);
  ctx.save(); ell(ctx, cx, cy, 33, 33); ctx.clip();
  ctx.fillStyle = SPACE; ctx.fillRect(cx - 40, cy - 40, 80, 80);
  stars(ctx, cx - 36, cy - 36, 72, 72, 16, 51);
  ctx.fillStyle = 'rgba(190,230,255,0.16)'; ctx.fillRect(cx - 40, cy - 40, 80, 80);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, 25, 3.5, 4.6); ctx.stroke();
  ctx.restore();
  ell(ctx, cx, cy, 33, 33); ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.stroke();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; dot(ctx, cx + Math.cos(a) * 37, cy + Math.sin(a) * 37, 1.8, '#8a6a20'); }
  // lamps: green, and one that blinks
  const on = Math.sin(t * 4) > 0;
  dot(ctx, 16, -84, 5, OUT); dot(ctx, 16, -84, 3.4, '#5fd08a');
  dot(ctx, W - 16, -84, 5, OUT); dot(ctx, W - 16, -84, 3.4, on ? '#ff6a4a' : '#7a2f24');
  if (on) glow(ctx, W - 16, -84, 14, '#ff6a4a', 0.5);
  // the collar he floats in through
  ell(ctx, cx, 8, 50, 13); fs(ctx, STEEL_D, 2.6); ell(ctx, cx, 8, 38, 8); fs(ctx, '#56606e', 2);
}
function alumTree(ctx: Ctx, W: number, D: number, t: number) {
  const cx = W / 2, by = D - 26;
  // tied down, four straps
  for (const [x, y] of [[14, D - 10], [W - 14, D - 10], [10, 42], [W - 10, 42]] as const) {
    ell(ctx, x, y, 6, 3); fs(ctx, STEEL_DD, 1.8);
    line(ctx, [x, y, cx + (x < cx ? -12 : 12), by - 60], OUT, 4); line(ctx, [x, y, cx + (x < cx ? -12 : 12), by - 60], '#f08a3c', 2);
  }
  ell(ctx, cx, by + 4, 26, 9); fs(ctx, STEEL_D, 2.6);
  limb(ctx, cx, by + 2, cx, by - 30, 7, '#b9c5d1');
  // tinsel tiers
  for (let i = 0; i < 6; i++) {
    const y = by - 22 - i * 22, hw = 46 - i * 7, pts: number[] = [];
    for (let k = 0; k <= 8; k++) { const x = cx - hw + (k / 8) * hw * 2; pts.push(x, y + (k % 2 ? 9 : 0) + Math.abs(k - 4) * 1.2); }
    pts.push(cx + hw * 0.45, y - 24, cx - hw * 0.45, y - 24);
    smooth(ctx, pts); fs(ctx, i % 2 ? '#e7edf4' : '#cfd8e3', 2.4);
    line(ctx, [cx - hw * 0.5, y - 6, cx - hw * 0.2, y - 14], 'rgba(255,255,255,0.9)', 2.2);
  }
  const B: Array<[number, number, string]> = [[-30, -30, RED], [22, -36, '#3f8fe0'], [-14, -58, GOLD], [14, -80, RED], [-20, -84, '#3f8fe0'], [4, -110, GOLD], [30, -14, GOLD], [-8, -20, '#3f8fe0']];
  for (const [x, y, col] of B) { ell(ctx, cx + x, by + y, 5, 5); fs(ctx, col, 1.8); dot(ctx, cx + x - 1.5, by + y - 1.5, 1.3, '#fff'); }
  ctx.save(); ctx.translate(cx, by - 152); star(ctx, 0, 0, 12, -Math.PI / 2 + Math.sin(t * 2) * 0.1); fs(ctx, GOLD, 2.4); ctx.restore();
  for (let i = 0; i < 4; i++) { const a = (t * 1.3 + i * 1.7) % 4; if (a < 1) sparkle(ctx, cx + (hash(i, 7) - 0.5) * 70, by - 30 - hash(i, 8) * 100, 5 * Math.sin(a * Math.PI), '#ffffff'); }
}
function consoleDesk(ctx: Ctx, W: number, D: number, t: number) {
  rr(ctx, 4, 8, W - 8, D - 10, 5); fs(ctx, '#8f9cab', 2.6);
  rr(ctx, 4, -44, W - 8, 56, 7); fs(ctx, CREAM, 2.6);
  ctx.fillStyle = RED; ctx.fillRect(8, 2, W - 16, 5);
  // a round scope with a sweeping line
  const cx = 34, cy = -18;
  ell(ctx, cx, cy, 19, 19); fs(ctx, '#3b4654', 2.4); ell(ctx, cx, cy, 15, 15); ctx.fillStyle = '#143a2c'; ctx.fill();
  ctx.strokeStyle = '#6dffb0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(t * 2) * 14, cy + Math.sin(t * 2) * 14); ctx.stroke();
  dot(ctx, cx + 6, cy - 5, 1.8, '#6dffb0');
  for (let i = 0; i < 6; i++) { const on = Math.sin(t * 3 + i * 1.9) > 0.2; dot(ctx, 66 + (i % 3) * 14, -30 + Math.floor(i / 3) * 14, 4.4, OUT); dot(ctx, 66 + (i % 3) * 14, -30 + Math.floor(i / 3) * 14, 3, on ? [GOLD, '#6dffb0', '#ff6a4a'][i % 3] : '#5a6472'); }
  for (let i = 0; i < 2; i++) { ell(ctx, 108, -28 + i * 18, 7, 7); fs(ctx, '#3b4654', 2); const a = t * (i ? -1.4 : 1) + i; line(ctx, [108, -28 + i * 18, 108 + Math.cos(a) * 5, -28 + i * 18 + Math.sin(a) * 5], '#f1ead8', 2); }
  for (let i = 0; i < 5; i++) { rr(ctx, 14 + i * 21, 20, 14, 9, 2); fs(ctx, i === 2 ? RED : '#dfe5ea', 1.6); }
}
/** The pieces that look different up here; false = the usual picture will do. */
export function orbitFurniture(ctx: Ctx, f: FurnitureDef, t: number): boolean {
  if (f.kind !== 'fireplace' && f.kind !== 'tree' && f.kind !== 'special') return false;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (f.kind === 'fireplace') airlock(ctx, f.w * T, t); else if (f.kind === 'tree') alumTree(ctx, f.w * T, f.h * T, t); else consoleDesk(ctx, f.w * T, f.h * T, t);
  ctx.restore();
  return true;
}

// ------------------------------------------------------------ Santa ----
function bubble(ctx: Ctx, x: number, y: number, r: number) {
  ell(ctx, x, y, r, r); ctx.fillStyle = 'rgba(200,236,255,0.16)'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = r * 0.14; ctx.beginPath(); ctx.arc(x, y, r * 0.74, 3.5, 4.5); ctx.stroke();
  ctx.lineWidth = r * 0.09; ctx.beginPath(); ctx.arc(x, y, r * 0.74, 4.75, 4.95); ctx.stroke();
}
/** Santa afloat: leaning the way he flies, with a glass bubble over his head. */
export function orbitSanta(ctx: Ctx, pose: SantaPose) {
  ctx.save();
  ctx.translate(0, -pose.z - 36); ctx.rotate(orbitLook.tilt); ctx.translate(0, pose.z + 36);
  drawSanta(ctx, pose);
  if (orbitLook.helmet) {
    const y = -pose.z - 66;
    rr(ctx, -15, y + 19, 30, 8, 4); fs(ctx, STEEL, 2.2);
    bubble(ctx, 1, y, 27);
  }
  ctx.restore();
}

// ------------------------------------------------- the dog and co. ----
export interface SpaceDogPose { state: 'sleep' | 'drift' | 'seek' | 'coil' | 'kick' | 'cling' | 'latch' | 'dazed'; rot: number; t: number; left: boolean; k: number }
function dog(ctx: Ctx, p: SpaceDogPose) {
  const st = p.state, t = p.t;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (st === 'coil') ctx.translate(Math.sin(t * 40) * 1.5 * p.k, 0);
  ctx.rotate(p.rot); if (p.left) ctx.scale(-1, 1);
  const sx = st === 'kick' ? 1.22 : st === 'coil' ? 1 - 0.2 * p.k : 1, sy = st === 'kick' ? 0.86 : st === 'coil' ? 1 + 0.16 * p.k : 1;
  ctx.scale(sx, sy);
  const pad = st === 'drift' || st === 'seek' ? Math.sin(t * (st === 'seek' ? 14 : 5)) : st === 'kick' ? -1.6 : 0;
  // tail
  ctx.strokeStyle = OUT; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(-13, -2); ctx.quadraticCurveTo(-21, -6 + Math.sin(t * 9) * (st === 'sleep' ? 0 : 3), -20, -15); ctx.stroke();
  ctx.strokeStyle = '#f6f1e6'; ctx.lineWidth = 3.4; ctx.stroke();
  // far legs, body, near legs
  const leg = (x: number, a: number, col: string) => limb(ctx, x, 5, x + Math.sin(a) * 7, 15 + Math.cos(a) * 1.5, 5, col, 0, OUT, 2);
  leg(-8, 0.4 + pad * 0.5, '#e2d8c6'); leg(8, -0.3 - pad * 0.5, '#e2d8c6');
  ell(ctx, 0, 0, 16, 10); fs(ctx, '#f6f1e6', 2.4);
  ctx.save(); ell(ctx, 0, 0, 16, 10); ctx.clip(); ell(ctx, -9, -5, 9, 7); ctx.fillStyle = '#b9804c'; ctx.fill(); ctx.restore();
  leg(-10, -0.3 - pad * 0.5, '#f6f1e6'); leg(10, 0.4 + pad * 0.5, '#f6f1e6');
  // harness and its little pack
  ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(3, -10); ctx.lineTo(4, 10); ctx.moveTo(-6, -10); ctx.lineTo(-6, 10); ctx.stroke();
  ctx.strokeStyle = RED; ctx.lineWidth = 3.2; ctx.stroke();
  rr(ctx, -9, -17, 15, 9, 3); fs(ctx, STEEL, 2);
  line(ctx, [-5, -17, -8, -25], OUT, 1.8); dot(ctx, -8, -26, 2.2, Math.sin(t * 5) > 0 ? '#ff6a4a' : '#7a2f24');
  // head
  const hx = 17, hy = -7;
  smooth(ctx, [hx - 7, hy - 5, hx - 6, hy - 17, hx + 1, hy - 8]); fs(ctx, '#b9804c', 2);
  ell(ctx, hx, hy, 9.5, 9); fs(ctx, '#f6f1e6', 2.4);
  ell(ctx, hx + 8, hy + 2.5, 5.5, 4.3); fs(ctx, '#f6f1e6', 2);
  smooth(ctx, [hx + 2, hy - 7, hx + 7, hy - 15, hx + 8, hy - 5]); fs(ctx, '#b9804c', 2);
  dot(ctx, hx + 12.5, hy + 1, 2.2, OUT);
  if (st === 'sleep') { ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(hx + 3, hy - 1, 2.6, 0.2, Math.PI - 0.2); ctx.stroke(); }
  else if (st === 'dazed') { ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(hx + 1, hy - 3); ctx.lineTo(hx + 5, hy + 1); ctx.moveTo(hx + 5, hy - 3); ctx.lineTo(hx + 1, hy + 1); ctx.stroke(); }
  else { dot(ctx, hx + 3, hy - 1.5, st === 'drift' ? 2 : 2.8, OUT); dot(ctx, hx + 3.7, hy - 2.3, 0.8, '#fff'); }
  if (st === 'latch' || st === 'kick') { smooth(ctx, [hx + 6, hy + 4, hx + 12, hy + 5, hx + 9, hy + 9]); fs(ctx, '#c8473d', 1.6); }
  else if (st === 'seek' || st === 'coil') line(ctx, [hx + 6, hy + 5.5, hx + 11, hy + 5], OUT, 1.6);
  // the glass bubble
  rr(ctx, hx - 12, hy + 6, 14, 6, 3); fs(ctx, STEEL, 1.8);
  bubble(ctx, hx + 2, hy - 1, 15);
  ctx.restore();
  if (st === 'sleep') { ctx.font = '800 15px system-ui, sans-serif'; ctx.fillStyle = '#fff6dd'; ctx.strokeStyle = OUT; ctx.lineWidth = 3; for (let i = 0; i < 2; i++) { const k = (t * 0.5 + i * 0.5) % 1; ctx.globalAlpha = 1 - k; ctx.strokeText('z', 16 + k * 12 + i * 4, -24 - k * 22); ctx.fillText('z', 16 + k * 12 + i * 4, -24 - k * 22); } ctx.globalAlpha = 1; }
}
function drone(ctx: Ctx, t: number, hit: boolean) {
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { const a = t * 9 * s; line(ctx, [s * 13, 3, s * 13 + Math.cos(a) * 6, 3 + Math.sin(a) * 3], OUT, 2.2); line(ctx, [s * 13, 3, s * 13 - Math.cos(a) * 6, 3 - Math.sin(a) * 3], OUT, 2.2); }
  ell(ctx, 0, 4, 17, 10); fs(ctx, '#56606e', 2.4);
  ell(ctx, 0, 0, 17, 10); fs(ctx, '#9fd8c8', 2.4);
  ell(ctx, 0, -1, 9, 5); fs(ctx, '#e9f6f1', 1.8);
  line(ctx, [0, -5, 0, -15], OUT, 2); const on = hit || Math.sin(t * 6) > 0.3;
  dot(ctx, 0, -16, 3.6, OUT); dot(ctx, 0, -16, 2.4, hit ? '#ff6a4a' : on ? GOLD : '#7a6a2a');
  dot(ctx, -5, -1, 1.5, OUT); dot(ctx, 5, -1, 1.5, OUT);
  ctx.restore();
}
function loose(ctx: Ctx, kind: 'wrench' | 'tube' | 'bauble' | 'mug', rot: number) {
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.rotate(rot);
  if (kind === 'wrench') {
    line(ctx, [-9, 0, 8, 0], OUT, 8); line(ctx, [-9, 0, 8, 0], '#b9c5d1', 4.6);
    ell(ctx, 10, 0, 6, 6); fs(ctx, '#b9c5d1', 2); ctx.fillStyle = OUT; ctx.fillRect(10, -2.2, 8, 4.4); ell(ctx, -10, 0, 4.5, 4.5); fs(ctx, '#b9c5d1', 2); dot(ctx, -10, 0, 1.6, OUT);
  } else if (kind === 'tube') {
    smooth(ctx, [-11, -6, 6, -5, 6, 5, -11, 6]); fs(ctx, '#f6f1e6', 2); ctx.fillStyle = '#5fb0d8'; ctx.fillRect(-5, -5, 6, 10);
    rr(ctx, 6, -3, 6, 6, 1.5); fs(ctx, '#f08a3c', 1.8);
  } else if (kind === 'bauble') {
    ell(ctx, 0, 1, 8, 8); fs(ctx, RED, 2); dot(ctx, -3, -2, 2, 'rgba(255,255,255,0.8)'); rr(ctx, -2.5, -11, 5, 4, 1); fs(ctx, GOLD, 1.6);
  } else {
    ctx.strokeStyle = OUT; ctx.lineWidth = 5.4; ctx.beginPath(); ctx.arc(8, 0, 4.5, -1.3, 1.3); ctx.stroke(); ctx.strokeStyle = CREAM; ctx.lineWidth = 2.4; ctx.stroke();
    rr(ctx, -8, -8, 15, 16, 3); fs(ctx, CREAM, 2); ctx.fillStyle = RED; ctx.fillRect(-7, -2, 13, 3.4);
  }
  ctx.restore();
}
/** A grab handle on the floor. Anchor: its middle. */
function handle(ctx: Ctx) {
  const spr = sprite('orbit_handle', -24, -24, 48, 40, (g) => {
    g.lineJoin = 'round'; g.lineCap = 'round';
    ell(g, 0, 5, 21, 9); g.fillStyle = 'rgba(30,40,80,0.22)'; g.fill();
    ell(g, 0, 4, 18, 7.5); fs(g, '#93a0ae', 2);
    for (const [w, col] of [[9, OUT], [5, GOLD]] as const) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(-12, 4); g.lineTo(-12, -9); g.quadraticCurveTo(-12, -14, -7, -14); g.lineTo(7, -14); g.quadraticCurveTo(12, -14, 12, -9); g.lineTo(12, 4); g.stroke(); }
    line(g, [-6, -15.5, 4, -15.5], 'rgba(255,255,255,0.8)', 1.6);
  });
  blit(ctx, spr, -24, -24);
}
function tether(ctx: Ctx, x0: number, y0: number, x1: number, y1: number) {
  for (const [w, col] of [[4.5, OUT], [2, '#f08a3c']] as const) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 10, Math.max(y0, y1) + 12, x1, y1); ctx.stroke(); }
}
/** Where a push-off takes him: dots, and a ring where he will grab hold. */
function aimLine(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, ok: boolean, onHandle: boolean, t: number) {
  const L = Math.hypot(x1 - x0, y1 - y0);
  ctx.save(); ctx.lineCap = 'round';
  if (!ok) { ctx.strokeStyle = 'rgba(255,120,100,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 - 7, y0 - 7); ctx.lineTo(x0 + 7, y0 + 7); ctx.moveTo(x0 + 7, y0 - 7); ctx.lineTo(x0 - 7, y0 + 7); ctx.stroke(); ctx.restore(); return; }
  const ux = (x1 - x0) / L, uy = (y1 - y0) / L, off = (t * 60) % 16;
  for (let d = 22 + off; d < L - 12; d += 16) { ctx.globalAlpha = 0.35; dot(ctx, x0 + ux * d, y0 + uy * d, 3.6, '#1a2350'); ctx.globalAlpha = 0.95; dot(ctx, x0 + ux * d, y0 + uy * d, 2.3, '#ffffff'); }
  ctx.globalAlpha = 1;
  const col = onHandle ? GOLD : '#ffffff', pu = 1 + Math.sin(t * 6) * 0.08;
  ctx.strokeStyle = 'rgba(26,35,80,0.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x1, y1, 17 * pu, 11 * pu, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(x1, y1, 17 * pu, 11 * pu, 0, 0, 7); ctx.stroke();
  ctx.restore();
}
/** The line the dog is about to take. */
function kickLine(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, k: number, t: number) {
  ctx.save(); ctx.lineCap = 'round';
  ctx.globalAlpha = 0.25 + 0.55 * clamp(k); ctx.strokeStyle = '#ff5a44'; ctx.lineWidth = 3; ctx.setLineDash([7, 9]); ctx.lineDashOffset = -t * 50;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
  const r = 22 - 8 * clamp(k);
  ctx.beginPath(); ctx.ellipse(x1, y1, r, r * 0.62, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1 - r - 5, y1); ctx.lineTo(x1 - r + 6, y1); ctx.moveTo(x1 + r - 6, y1); ctx.lineTo(x1 + r + 5, y1); ctx.stroke();
  ctx.restore();
}
export const orbitArt = { dog, drone, loose, handle, tether, aimLine, kickLine };

// ---------------------------------------------- badge and docking card ----
/** Map badge: the station over the edge of the world. 64 x 64. */
export function orbitBadge(g: Ctx) {
  g.fillStyle = SPACE; g.fillRect(0, 0, 64, 64);
  stars(g, 0, 0, 64, 40, 14, 77);
  ell(g, 30, 78, 50, 32); g.fillStyle = '#3f93d6'; g.fill(); ell(g, 18, 62, 12, 6); g.fillStyle = '#7fb77a'; g.fill();
  g.save(); g.translate(33, 27); g.rotate(-0.35); station(g, 0.3); g.restore();
}
/** The station from outside, about 150 wide at scale 1. Middle = the hub. */
function station(g: Ctx, s: number) {
  g.save(); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  const lw = Math.max(2.6, 1.6 / s);
  // solar wings
  for (const d of [-1, 1]) {
    line(g, [d * 40, 0, d * 62, 0], OUT, lw + 3); line(g, [d * 40, 0, d * 62, 0], STEEL_D, 3);
    rr(g, d > 0 ? 60 : -116, -22, 56, 44, 3); fs(g, '#3f6fb5', lw);
    g.strokeStyle = '#9fc2ee'; g.lineWidth = 1.4; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo((d > 0 ? 60 : -116) + i * 14, -22); g.lineTo((d > 0 ? 60 : -116) + i * 14, 22); g.stroke(); } g.beginPath(); g.moveTo(d > 0 ? 60 : -116, 0); g.lineTo(d > 0 ? 116 : -60, 0); g.stroke();
  }
  // the modules: a cross of tin cans
  rr(g, -44, -17, 88, 34, 14); fs(g, STEEL, lw);
  rr(g, -16, -52, 32, 104, 13); fs(g, CREAM, lw);
  g.fillStyle = RED; g.fillRect(-44 + 9, -4, 14, 8); g.fillRect(44 - 23, -4, 14, 8); g.fillRect(-14, -40, 28, 6); g.fillRect(-14, 34, 28, 6);
  ell(g, 0, 0, 13, 13); fs(g, GOLD, lw); ell(g, 0, 0, 8.5, 8.5); fs(g, '#bfe6ff', Math.max(1.6, 1 / s));
  for (const [x, y] of [[-30, -6], [30, 6], [0, -26], [0, 24]]) { ell(g, x, y, 4, 4); fs(g, '#ffe9a8', Math.max(1.4, 1 / s)); }
  // aerial and dish
  line(g, [0, -52, 0, -74], OUT, lw); dot(g, 0, -76, 4, OUT); dot(g, 0, -76, 2.6, '#ff6a4a');
  g.strokeStyle = OUT; g.lineWidth = lw; g.beginPath(); g.arc(28, -34, 10, 2.2, 5.4); g.stroke(); line(g, [22, -28, 12, -18], OUT, lw);
  g.restore();
}
const ALL: Record<ClothingId, boolean> = { hat: true, beard: true, coat: true, gloves: true, boots: true, trousers: true };
/** The card before he goes in: the sleigh parked by the airlock, the Earth far below. 400 wide. */
export function orbitRooftop(ctx: Ctx, W: number, H: number, t: number, p: number, wearing: Record<ClothingId, boolean> = ALL) {
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#070a22'); sky.addColorStop(0.7, '#141a48'); sky.addColorStop(1, '#27367a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 110; i++) { ctx.globalAlpha = 0.35 + 0.6 * Math.sin(t * (0.8 + hash(i, 5)) + i) ** 2; dot(ctx, hash(i, 21) * W, hash(i, 22) * H * 0.8, 0.7 + hash(i, 23) * 1.5, hash(i, 24) > 0.85 ? '#ffe9a8' : '#f4f8ff'); }
  ctx.globalAlpha = 1;
  // the Earth, far below
  const ey = H * 0.8;
  glow(ctx, W / 2, ey + 520, 620, '#6fc0ff', 0.5);
  ctx.save(); ell(ctx, W / 2, ey + 520, 600, 560); ctx.clip();
  earth(ctx, -60, ey - 50, W + 120, 320);
  const sh = ctx.createLinearGradient(0, ey - 40, 0, H + 40); sh.addColorStop(0, 'rgba(255,255,255,0.25)'); sh.addColorStop(0.25, 'rgba(10,20,70,0)'); sh.addColorStop(1, 'rgba(10,20,70,0.45)');
  ctx.fillStyle = sh; ctx.fillRect(0, ey - 60, W, 400);
  ctx.restore();
  ell(ctx, W / 2, ey + 520, 600, 560); ctx.strokeStyle = 'rgba(190,230,255,0.8)'; ctx.lineWidth = 3; ctx.stroke();
  // the station
  const sx = W * 0.6, sy = H * 0.47 + Math.sin(t * 0.7) * 4;
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.12 + Math.sin(t * 0.4) * 0.02); station(ctx, 1.45); ctx.restore();
  // the sleigh waits beside it
  const lx = W * 0.2, ly = H * 0.6 + Math.sin(t * 1.1) * 5;
  ctx.save(); ctx.translate(lx, ly); ctx.rotate(-0.08); ctx.scale(0.62, 0.62); ctx.translate(-60, 10); sleigh(ctx, t, null, false, 2, false); ctx.restore();
  // Santa floats across to the airlock (the hub)
  const k = clamp(p), e = k * k * (3 - 2 * k), x = lx + 36 + (sx - lx - 36) * e, y = ly - 30 + (sy + 34 - ly + 30) * e - Math.sin(e * Math.PI) * 30, sc = 0.62 * (1 - 0.55 * clamp((k - 0.7) / 0.3));
  if (k < 0.995) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = 1 - clamp((k - 0.85) / 0.15);
    const keep = orbitLook.tilt, hk = orbitLook.helmet; orbitLook.tilt = 0.25 + Math.sin(t * 1.3) * 0.12 + e * 0.5; orbitLook.helmet = true;
    orbitSanta(ctx, { anim: 'jump', animT: 0.2, facing: 1, away: false, speed: 0, z: 0, wearing, sack: true } as SantaPose);
    orbitLook.tilt = keep; orbitLook.helmet = hk;
    ctx.restore();
  }
  void dark; void light;
}
