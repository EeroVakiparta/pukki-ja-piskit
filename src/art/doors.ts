// Round three: door leaves, the home elevator, linked stair/ladder tiles and
// the on-screen button icons.
import { TILE, type CountryId } from '../types';
import { COUNTRY, type CountryPal, OUT } from './palette';
import { type Ctx, clamp, dark, dot, ell, fs, glow, hash, light, limb, line, rr, smooth, sprite, SPRITE_SCALE, wob } from './helpers';

const T = TILE;
const LEAF_W = 54, LEAF_H = 46;
const DOOR_COL: Record<CountryId, [string, string]> = { usa: ['#f4efe4', '#cfc8ba'], finland: ['#7fa6a0', '#5f8680'], switzerland: ['#74462a', '#56311c'], japan: ['#f4ecd6', '#5a3a28'], vietnam: ['#8a5636', '#6a3f26'] };

/** Door face in leaf space: x 0..LEAF_W, y -LEAF_H..0 (floor line at y = 0). */
function leafFace(g: Ctx, c: CountryId) {
  const [col, colD] = DOOR_COL[c], w = LEAF_W, h = LEAF_H;
  if (c === 'japan') { // shoji / fusuma sliding panel
    rr(g, 0, -h, w, h, 1); fs(g, col, 2.6);
    g.strokeStyle = colD; g.lineWidth = 1.5;
    for (let x = w / 4; x < w - 2; x += w / 4) { g.beginPath(); g.moveTo(x, -h + 2); g.lineTo(x, -14); g.stroke(); }
    for (const y of [-h + 11, -h + 21]) { g.beginPath(); g.moveTo(2, y); g.lineTo(w - 2, y); g.stroke(); }
    g.fillStyle = colD; g.fillRect(1.5, -14, w - 3, 13); g.fillStyle = light(colD, 0.2); g.fillRect(4, -11.5, w - 8, 3);
    rr(g, 0, -h, w, h, 1); g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke();
    rr(g, 2, -h + 2, w - 4, h - 4, 1); g.strokeStyle = colD; g.lineWidth = 2.6; g.stroke();
    ell(g, w - 8, -22, 2.4, 3.6); fs(g, '#2a1a16', 1.2);
    return;
  }
  rr(g, 0, -h, w, h, 2); fs(g, col, 2.6);
  g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(2, -h + 2, 4, h - 4);
  const panel = (x: number, y: number, pw: number, ph: number) => { rr(g, x, y, pw, ph, 1.5); g.fillStyle = colD; g.fill(); g.strokeStyle = dark(colD, 0.35); g.lineWidth = 1.2; g.stroke(); g.fillStyle = light(col, 0.15); g.fillRect(x + 2, y + 2, pw - 4, 1.5); };
  if (c === 'usa') { panel(7, -h + 6, 17, 15); panel(30, -h + 6, 17, 15); panel(7, -h + 25, 17, 15); panel(30, -h + 25, 17, 15); }
  else if (c === 'finland') { // painted board door with a wide frame and Z-brace feel
    for (let x = 9; x < w - 4; x += 9) line(g, [x, -h + 4, x, -4], colD, 1.5);
    g.fillStyle = light(col, 0.25); g.fillRect(3, -h + 6, w - 6, 5); g.fillRect(3, -11, w - 6, 5);
    g.strokeStyle = dark(colD, 0.3); g.lineWidth = 1; g.strokeRect(3, -h + 6, w - 6, 5); g.strokeRect(3, -11, w - 6, 5);
  } else if (c === 'switzerland') { // heavy plank door, iron straps, heart cut-out
    for (let x = 11; x < w - 4; x += 11) line(g, [x, -h + 3, x, -3], colD, 1.8);
    for (const y of [-h + 9, -9]) { rr(g, 1, y - 2.5, w - 14, 5, 2); fs(g, '#2e2a30', 1.2); dot(g, 5, y, 1.2, '#8a8a92'); dot(g, 18, y, 1.2, '#8a8a92'); }
    g.beginPath(); const hx = w / 2, hy = -h / 2 - 1; g.moveTo(hx, hy + 5); g.bezierCurveTo(hx - 8, hy - 1, hx - 4, hy - 7, hx, hy - 2); g.bezierCurveTo(hx + 4, hy - 7, hx + 8, hy - 1, hx, hy + 5); g.fillStyle = '#2a1512'; g.fill();
  } else { // vietnam: wood door with a frosted glass strip and a steel kick plate
    panel(6, -h + 24, w - 12, 15);
    rr(g, 8, -h + 5, w - 16, 15, 2); fs(g, '#bfe0e6', 1.6); for (let x = 14; x < w - 10; x += 7) line(g, [x, -h + 6, x, -h + 19], '#8fc0c8', 1.2);
    g.fillStyle = '#a2a2aa'; g.fillRect(2, -6, w - 4, 4.5);
  }
  // handle on the free edge
  dot(g, w - 7, -21, 3.2, c === 'usa' || c === 'finland' ? '#d9b45a' : '#2e2a30'); g.strokeStyle = OUT; g.lineWidth = 1.3; g.beginPath(); g.arc(w - 7, -21, 3.2, 0, 7); g.stroke();
}

function scratches(ctx: Ctx, shake: number) {
  ctx.strokeStyle = 'rgba(58,34,24,0.75)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) { const x = 16 + i * 6, y = -12 - i * 1.5; ctx.beginPath(); ctx.moveTo(x, y - 7 * shake); ctx.lineTo(x - 3, y + 6); ctx.stroke(); }
}
function dust(ctx: Ctx, x: number, y: number, shake: number, ph: number) {
  for (let i = 0; i < 4; i++) { const k = (ph * 1.6 + i / 4) % 1; ctx.globalAlpha = (1 - k) * 0.7 * shake; dot(ctx, x + (i - 1.5) * 12 + Math.sin(i * 7) * 3, y - k * 12, 2.5 + k * 4, '#efe6d6'); }
  ctx.globalAlpha = 1;
}

/** Door leaf on a door tile. See ArtApi.drawDoor. */
export function drawDoor(ctx: Ctx, country: CountryId, axis: 'h' | 'v', open: number, shake: number): void {
  const P = COUNTRY[country], o = clamp(open), sk = clamp(shake);
  const ph = performance.now() / 1000, jig = sk > 0 ? Math.sin(ph * 46) * 1.6 * sk : 0;
  const face = sprite('door_' + country, -3, -LEAF_H - 3, LEAF_W + 6, LEAF_H + 6, (g) => leafFace(g, country));
  const [col, colD] = DOOR_COL[country];
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  /** Draw the leaf standing on the floor from (x0,y0) along (dx,dy) (unit leaf direction on screen). */
  const leaf = (x0: number, y0: number, dx: number, dy: number, tx2: number, ty2: number) => {
    // thickness copy behind, top edge, then the face
    const quad = (ox: number, oy: number, fill: string) => {
      ctx.beginPath(); ctx.moveTo(x0 + ox, y0 + oy); ctx.lineTo(x0 + ox + dx * LEAF_W, y0 + oy + dy * LEAF_W); ctx.lineTo(x0 + ox + dx * LEAF_W, y0 + oy + dy * LEAF_W - LEAF_H); ctx.lineTo(x0 + ox, y0 + oy - LEAF_H); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.stroke();
    };
    // contact shadow
    ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#150a1e'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x0 + 2, y0 + 2); ctx.lineTo(x0 + dx * LEAF_W + 2, y0 + dy * LEAF_W + 2); ctx.stroke(); ctx.restore();
    quad(tx2, ty2, dark(colD, 0.15));
    ctx.beginPath(); ctx.moveTo(x0, y0 - LEAF_H); ctx.lineTo(x0 + dx * LEAF_W, y0 + dy * LEAF_W - LEAF_H); ctx.lineTo(x0 + dx * LEAF_W + tx2, y0 + dy * LEAF_W + ty2 - LEAF_H); ctx.lineTo(x0 + tx2, y0 + ty2 - LEAF_H); ctx.closePath(); ctx.fillStyle = light(col, 0.2); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    if (Math.abs(dx) > 0.12) {
      ctx.save(); ctx.transform(dx, dy, 0, 1, x0, y0);
      ctx.drawImage(face, -3, -LEAF_H - 3, face.width / SPRITE_SCALE, face.height / SPRITE_SCALE);
      if (sk > 0 && o < 0.2) scratches(ctx, sk);
      ctx.restore();
    } else quad(0, 0, colD); // seen edge-on
  };
  const post = (x: number, y: number) => { rr(ctx, x - 3.5, y - 50, 7, 50, 2); fs(ctx, country === 'usa' ? '#f4efe4' : country === 'finland' ? '#f3ead8' : P.furnD, 2.2); };
  if (axis === 'h') {
    const y0 = T - 3;
    post(2, y0 + 2);
    if (country === 'japan') { // slides left, along the wall
      leaf(5 - o * (LEAF_W - 6) + jig, y0, 1, 0, 0, -4);
      // track on the floor
      line(ctx, [-LEAF_W + 10, y0 + 2, T - 4, y0 + 2], P.wainscot, 2);
    } else {
      const a = o * 1.38, dx = Math.cos(a), dy = -Math.sin(a) * 0.78;
      leaf(5 + jig, y0, dx, dy, -5 * Math.sin(a), -4 * dx);
    }
    post(T - 2, y0 + 2);
    if (sk > 0 && o < 0.2) dust(ctx, T / 2, y0 + 4, sk, ph);
  } else {
    // The wall runs north-south: the tile south of the door is a wall whose cap hides the
    // lower part of this tile, so a closed door is read from its TOP: a wide slab in the
    // door colour between two frame blocks, level with the wall caps.
    const x0 = T / 2, HW = 8;
    const slab = (ya: number, yb: number) => { // floor-space y range of the closed slab
      ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#150a1e'; ctx.fillRect(x0 - HW - 5, ya, HW * 2 + 10, yb - ya); ctx.restore();
      rr(ctx, x0 - HW + jig, yb - LEAF_H, HW * 2, LEAF_H, 1.5); fs(ctx, colD, 2.6); // south end face
      rr(ctx, x0 - HW + jig, ya - LEAF_H, HW * 2, yb - ya, 2); fs(ctx, col, 2.6); // top
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x0 - HW + 2 + jig, ya - LEAF_H + 2, 3, yb - ya - 4);
    };
    const frame = (y: number) => { rr(ctx, x0 - 13, y - 50, 26, 9, 2.5); fs(ctx, country === 'usa' ? '#f4efe4' : country === 'finland' ? '#f3ead8' : P.furnD, 2.2); };
    if (country === 'japan') { // slides north, along the wall
      const sh = o * (T - 14);
      line(ctx, [x0, 2, x0, T - 2], P.wainscot, 2); // floor track
      ctx.save(); ctx.beginPath(); ctx.rect(-20, -70, T + 40, T + 80 - 0); ctx.clip();
      slab(4 - sh, T - 4 - sh);
      // lattice on the top so it reads as shoji
      ctx.strokeStyle = colD; ctx.lineWidth = 1.4; for (let y = 12; y < T - 6; y += 9) { ctx.beginPath(); ctx.moveTo(x0 - HW + 2 + jig, y - sh - LEAF_H); ctx.lineTo(x0 + HW - 2 + jig, y - sh - LEAF_H); ctx.stroke(); }
      ctx.restore();
    } else if (o < 0.08) {
      slab(5, T - 3);
      for (let i = 0; i < 3; i++) { rr(ctx, x0 - 4.5 + jig, 10 - LEAF_H + i * 17, 9, 12, 1.5); ctx.fillStyle = colD; ctx.fill(); ctx.strokeStyle = dark(colD, 0.35); ctx.lineWidth = 1; ctx.stroke(); }
      for (const sd of [-1, 1]) { dot(ctx, x0 + sd * (HW + 2.5) + jig, T / 2 - LEAF_H + 6, 3, '#d9b45a'); ctx.strokeStyle = OUT; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(x0 + sd * (HW + 2.5) + jig, T / 2 - LEAF_H + 6, 3, 0, 7); ctx.stroke(); }
      if (sk > 0) { ctx.save(); ctx.translate(x0 + 4, 30 - LEAF_H); scratches(ctx, sk); ctx.restore(); }
    } else {
      // hinged at the north end, swings east into the room
      const a = o * 1.42, dx = Math.sin(a), dy = Math.cos(a) * 0.92;
      leaf(x0 - 4, 8, dx, dy, 8 * Math.cos(a), -5 * Math.sin(a));
    }
    frame(6); frame(T + 2);
    if (sk > 0 && o < 0.2) dust(ctx, x0, 14, sk, ph);
  }
  ctx.restore();
}

// ------------------------------------------------------------- elevator ----
/** Home lift on an 'L' tile, opening to the south. */
export function drawElevator(ctx: Ctx, country: CountryId, open: number, label: string): void {
  const o = clamp(open), P = COUNTRY[country];
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const top = -58, y1 = T - 2;
  // cabin interior (visible when the doors part)
  if (o > 0.02) {
    rr(ctx, 5, top + 8, T - 10, y1 - top - 8, 2); fs(ctx, '#f6e2b0', 2);
    ctx.fillStyle = '#e6c88a'; ctx.fillRect(7, top + 10, T - 14, 22);
    line(ctx, [9, top + 34, T - 9, top + 34], '#b89a58', 3); // hand rail
    glow(ctx, T / 2, top + 30, 46, '#ffd98a', 0.55 * o);
  }
  // steel doors
  const half = (T - 12) / 2, slide = o * (half - 5);
  for (const s of [-1, 1]) {
    const x = s < 0 ? 6 - slide : T / 2 + slide, w = half;
    ctx.save(); ctx.beginPath(); ctx.rect(4, top, T - 8, y1 - top + 2); ctx.clip();
    rr(ctx, x, top + 8, w, y1 - top - 8, 1.5); fs(ctx, '#c4ccd6', 2.2);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 3, top + 11, 3, y1 - top - 14);
    ctx.fillStyle = '#9aa6b4'; ctx.fillRect(x + w - 6, top + 11, 3, y1 - top - 14);
    ctx.restore();
  }
  // frame and header with the lit storey indicator
  ctx.strokeStyle = OUT; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(3, y1 + 2); ctx.lineTo(3, top + 6); ctx.lineTo(T - 3, top + 6); ctx.lineTo(T - 3, y1 + 2); ctx.stroke();
  ctx.strokeStyle = '#8a96a4'; ctx.lineWidth = 5.4; ctx.stroke();
  rr(ctx, 0, top - 10, T, 18, 3); fs(ctx, '#5a6474', 2.6);
  rr(ctx, T / 2 - 15, top - 7, 30, 12, 2); fs(ctx, '#1a1420', 1.6);
  glow(ctx, T / 2, top - 1, 16, '#ff7a3c', 0.5);
  ctx.font = '800 10px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffb04a'; ctx.fillText(label.slice(0, 4), T / 2, top - 0.5);
  // little arrows either side
  ctx.fillStyle = '#ffd98a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(T / 2 + s * 24, top - 1 - s * 3.5); ctx.lineTo(T / 2 + s * 24 - 3.5, top - 1 + s * 2.5); ctx.lineTo(T / 2 + s * 24 + 3.5, top - 1 + s * 2.5); ctx.fill(); }
  // call button on the right post
  rr(ctx, T - 7, y1 - 30, 7, 13, 2); fs(ctx, '#e6e2ea', 1.5); dot(ctx, T - 3.5, y1 - 26, 1.8, o > 0.5 ? '#ffb04a' : '#3fa85a'); dot(ctx, T - 3.5, y1 - 21, 1.8, '#8a8a92');
  void P;
  ctx.restore();
}

// --------------------------------------------------- linked stair tiles ----
export type StairLook = { up: boolean; ladder: boolean; /** 0 = far end north, 1 = east, 2 = south, 3 = west */ dir: number };

/** One 'S' tile, drawn in the floor layer. Canonical frame: you step on from the south, the far end is north. */
export function linkedStair(g: Ctx, P: CountryPal, tx: number, ty: number, look: StairLook, country: CountryId) {
  const x = tx * T, y = ty * T;
  const metal = country === 'vietnam';
  const wood = metal ? '#b9b4ac' : P.furnL, woodD = metal ? '#7d7870' : P.furnD, rail = metal ? '#3f8fb5' : P.furn;
  g.save();
  g.beginPath(); g.rect(x, y, T, T); g.clip();
  g.translate(x + T / 2, y + T / 2); g.rotate((look.dir * Math.PI) / 2); g.translate(-T / 2, -T / 2);
  // the arrow is drawn last in SCREEN space: up = warm arrow pointing up, down = cool arrow pointing down
  let mark: [boolean, string] | null = null;
  const arrow = (_cy: number, upw: boolean, col: string) => { mark = [upw, col]; };
  const finish = () => {
    g.restore();
    if (!mark) return;
    const [upw, col] = mark as [boolean, string], cx = x + T / 2, cy = y + T / 2;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [lw, c2] of [[7.5, OUT], [4, col]] as Array<[number, string]>) {
      g.strokeStyle = c2; g.lineWidth = lw; g.beginPath();
      g.moveTo(cx, cy + 11); g.lineTo(cx, cy - 11);
      if (upw) { g.moveTo(cx - 8, cy - 3); g.lineTo(cx, cy - 11); g.lineTo(cx + 8, cy - 3); }
      else { g.moveTo(cx - 8, cy + 3); g.lineTo(cx, cy + 11); g.lineTo(cx + 8, cy + 3); }
      g.stroke();
    }
    g.restore();
  };
  if (look.ladder) {
    if (look.up) { // ladder leaning on the far wall, hatch glow above
      g.fillStyle = 'rgba(20,10,10,0.28)'; g.fillRect(10, 4, T - 20, T - 10);
      const gr = g.createLinearGradient(0, 0, 0, 26); gr.addColorStop(0, 'rgba(200,225,255,0.6)'); gr.addColorStop(1, 'rgba(200,225,255,0)'); g.fillStyle = gr; g.fillRect(12, 0, T - 24, 26);
      for (let i = 0; i < 5; i++) { const yy = 10 + i * 10.5; limb(g, 18, yy, T - 18, yy, 3.6, light(wood, 0.1), 0, OUT, 1.8); }
      limb(g, 17, T - 4, 17, 1, 5, wood); limb(g, T - 17, T - 4, T - 17, 1, 5, wood);
      arrow(T / 2 - 2, true, '#fff3b0');
    } else { // hatch in the floor with the ladder top poking out
      rr(g, 9, 9, T - 18, T - 18, 4); fs(g, '#1a1016', 2.6);
      const gr = g.createLinearGradient(0, 12, 0, T - 12); gr.addColorStop(0, 'rgba(0,0,0,0.7)'); gr.addColorStop(1, 'rgba(90,70,60,0.5)'); g.fillStyle = gr; g.fillRect(11, 11, T - 22, T - 22);
      for (let i = 0; i < 3; i++) { const yy = 24 + i * 11; g.globalAlpha = 0.9 - i * 0.25; limb(g, 20, yy, T - 20, yy, 3.2, wood, 0, OUT, 1.6); }
      g.globalAlpha = 1;
      limb(g, 19, T - 14, 19, 4, 5, wood); limb(g, T - 19, T - 14, T - 19, 4, 5, wood);
      rr(g, 6, 6, T - 12, T - 12, 5); g.strokeStyle = OUT; g.lineWidth = 6; g.stroke(); g.strokeStyle = woodD; g.lineWidth = 3; g.stroke();
      arrow(T / 2 + 6, false, '#bfe6ff');
    }
    finish(); return;
  }
  const n = 5, s = T / n;
  if (look.up) { // a flight climbing away: treads get lighter and narrower, risers face you
    g.fillStyle = woodD; g.fillRect(0, 0, T, T);
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), yy = T - (i + 1) * s, inset = 6 + k * 5;
      g.fillStyle = dark(woodD, 0.3); g.fillRect(inset, yy + s - 5, T - inset * 2, 5); // riser
      g.fillStyle = light(wood, 0.05 + k * 0.3); g.fillRect(inset, yy, T - inset * 2, s - 5);
      g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(inset, yy, T - inset * 2, 1.6);
      g.fillStyle = OUT; g.fillRect(inset, yy + s - 5.6, T - inset * 2, 1.2);
    }
    const gr = g.createLinearGradient(0, 0, 0, 20); gr.addColorStop(0, 'rgba(255,236,170,0.55)'); gr.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = gr; g.fillRect(8, 0, T - 16, 20);
    for (const [xa, xb] of [[2, 9], [T - 2, T - 9]]) { g.beginPath(); g.moveTo(xa, T); g.lineTo(xb, 0); g.strokeStyle = OUT; g.lineWidth = 7; g.stroke(); g.strokeStyle = rail; g.lineWidth = 4; g.stroke(); for (let i = 0; i < 3; i++) dot(g, xa + (xb - xa) * (0.15 + i * 0.35), T - T * (0.15 + i * 0.35), 2.2, light(rail, 0.35)); }
    arrow(T / 2, true, '#fff3b0');
  } else { // stairwell opening: steps drop into the dark, railing round the hole
    g.fillStyle = '#140c14'; g.fillRect(0, 0, T, T);
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), yy = T - (i + 1) * s, inset = 7 + k * 6;
      g.globalAlpha = 1 - k * 0.8;
      g.fillStyle = light(wood, 0.1); g.fillRect(inset, yy + 3, T - inset * 2, s - 6);
      g.fillStyle = dark(woodD, 0.2); g.fillRect(inset, yy + 0.5, T - inset * 2, 2.5);
    }
    g.globalAlpha = 1;
    const gr = g.createLinearGradient(0, 0, 0, T); gr.addColorStop(0, 'rgba(10,6,14,0.9)'); gr.addColorStop(0.7, 'rgba(10,6,14,0)'); g.fillStyle = gr; g.fillRect(0, 0, T, T);
    // railing on three sides (open towards you)
    g.strokeStyle = OUT; g.lineWidth = 7; g.beginPath(); g.moveTo(3.5, T); g.lineTo(3.5, 3.5); g.lineTo(T - 3.5, 3.5); g.lineTo(T - 3.5, T); g.stroke(); g.strokeStyle = rail; g.lineWidth = 4; g.stroke();
    for (const [px, py] of [[3.5, 3.5], [T - 3.5, 3.5], [3.5, T - 4], [T - 3.5, T - 4], [T / 2, 3.5]]) { dot(g, px, py, 3.6, light(rail, 0.3)); g.strokeStyle = OUT; g.lineWidth = 1.4; g.beginPath(); g.arc(px, py, 3.6, 0, 7); g.stroke(); }
    arrow(T / 2 + 2, false, '#bfe6ff');
  }
  finish();
}

/** Elevator tile in the floor layer: steel plate and threshold. */
export function elevatorFloor(g: Ctx, tx: number, ty: number) {
  const x = tx * T, y = ty * T;
  g.fillStyle = '#9aa6b4'; g.fillRect(x, y, T, T);
  g.strokeStyle = '#7d8896'; g.lineWidth = 1.2;
  for (let i = -T; i < T; i += 9) { g.beginPath(); g.moveTo(x + Math.max(0, i), y + Math.max(0, -i)); g.lineTo(x + Math.min(T, i + T), y + Math.min(T, T - i)); g.stroke(); }
  for (let i = 0; i < 8; i++) dot(g, x + 8 + hash(tx, ty, i) * 48, y + 8 + hash(ty, tx, i) * 44, 0.9, '#dfe6ee');
  g.fillStyle = OUT; g.fillRect(x, y + T - 8.5, T, 8.5); g.fillStyle = '#c4ccd6'; g.fillRect(x + 1, y + T - 7, T - 2, 5.5);
  g.fillStyle = '#7d8896'; g.fillRect(x + 4, y + T - 5, T - 8, 1.4);
}

/** Door tile in the floor layer: threshold and frame feet only (the leaf is drawDoor's). */
export function doorSill(g: Ctx, P: CountryPal, tx: number, ty: number, horiz: boolean) {
  const x = tx * T, y = ty * T;
  if (horiz) {
    rr(g, x + 1, y + T - 13, T - 2, 12, 2.5); fs(g, P.furn, 2.2);
    line(g, [x + 6, y + T - 9, x + T - 6, y + T - 9], P.furnL, 1.6); line(g, [x + 6, y + T - 5, x + T - 6, y + T - 5], P.furnD, 1.3);
  } else {
    rr(g, x + T / 2 - 7, y + 1, 14, T - 2, 2.5); fs(g, P.furn, 2.2);
    line(g, [x + T / 2 - 3, y + 6, x + T / 2 - 3, y + T - 6], P.furnL, 1.6); line(g, [x + T / 2 + 3, y + 6, x + T / 2 + 3, y + T - 6], P.furnD, 1.3);
  }
}

// --------------------------------------------------------- button icons ----
export function drawButtonIcon(ctx: Ctx, icon: 'jump' | 'use_door' | 'use_elevator' | 'use_generic', size: number): void {
  const s = size / 64, ink = '#2a1a2e', lightC = '#fff6dc', gold = '#ffd24d';
  ctx.save();
  ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const shape = (fill: string, lw = 5) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke(); };
  switch (icon) {
    case 'jump': {
      // boot leaving the ground, spring lines under it
      ctx.save(); ctx.translate(31, 26); ctx.rotate(-0.14);
      ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(4, -22); ctx.lineTo(4, -4); ctx.quadraticCurveTo(22, -4, 23, 8); ctx.lineTo(23, 14); ctx.lineTo(-14, 14); ctx.closePath(); shape(lightC);
      ctx.fillStyle = ink; ctx.fillRect(-14, 8, 37, 6); ctx.fillStyle = '#2a1a2e'; ctx.fillRect(-2, 11, 6, 5);
      rr(ctx, -17, -27, 24, 10, 4); shape(gold, 4.4);
      ctx.restore();
      ctx.strokeStyle = gold; ctx.lineWidth = 5;
      for (const [x, l] of [[17, 8], [31, 12], [45, 8]]) { ctx.beginPath(); ctx.moveTo(x, 50); ctx.lineTo(x, 50 + l); ctx.stroke(); }
      break;
    }
    case 'use_door': {
      rr(ctx, 15, 6, 34, 52, 3); shape('#b8a488', 4.4); // frame
      smooth(ctx, [19, 10, 43, 15, 43, 56, 19, 54], true); ctx.beginPath(); ctx.moveTo(19, 9); ctx.lineTo(44, 14); ctx.lineTo(44, 57); ctx.lineTo(19, 54); ctx.closePath(); shape(lightC, 4.4);
      dot(ctx, 38, 36, 4.2, gold); ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(38, 36, 4.2, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#d6c8a8'; ctx.lineWidth = 2.4; ctx.strokeRect(24, 16, 13, 12); ctx.strokeRect(24, 40, 13, 10);
      break;
    }
    case 'use_elevator': {
      rr(ctx, 9, 7, 46, 50, 7); shape(lightC, 4.6);
      ctx.strokeStyle = '#cfc4a4'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(32, 10); ctx.lineTo(32, 54); ctx.stroke();
      ctx.fillStyle = gold; ctx.strokeStyle = ink; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(32, 12); ctx.lineTo(46, 28); ctx.lineTo(18, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(32, 52); ctx.lineTo(46, 36); ctx.lineTo(18, 36); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    default: { // open hand (Santa's mitten-less palm)
      for (const [x, y0, y1] of [[20, 30, 14], [29, 28, 8], [38, 28, 10], [46, 31, 17]]) { ctx.strokeStyle = ink; ctx.lineWidth = 12.5; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
      ctx.strokeStyle = ink; ctx.lineWidth = 12.5; ctx.beginPath(); ctx.moveTo(20, 42); ctx.lineTo(9, 32); ctx.stroke();
      wob(ctx, 14, 26, 38, 32, 12, 3, 0); shape(lightC, 4.6);
      for (const [x, y0, y1] of [[20, 32, 14], [29, 30, 8], [38, 30, 10], [46, 33, 17]]) { ctx.strokeStyle = lightC; ctx.lineWidth = 7.6; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
      ctx.strokeStyle = lightC; ctx.lineWidth = 7.6; ctx.beginPath(); ctx.moveTo(21, 43); ctx.lineTo(9, 32); ctx.stroke();
      ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(33, 43, 7, 0.3, 2.6); ctx.stroke();
    }
  }
  ctx.restore();
}
