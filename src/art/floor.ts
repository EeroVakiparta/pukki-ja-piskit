import { TILE, type CountryId, type FloorKind, type FurnitureDef, type LevelDef } from '../types';
import { COUNTRY, type CountryPal, OUT } from './palette';
import { type Ctx, dark, dot, ell, fs, hash, light, line, mix, mk, rng, rr, strSeed, wob } from './helpers';

import { OUTDOOR, outdoorEdge, stairTile, stepEdge, tileFloor2 } from './floor2';

const T = TILE;

function tileFloor(g: Ctx, kind: FloorKind, P: CountryPal, tx: number, ty: number, country: CountryId) {
  const x = tx * T, y = ty * T;
  if (tileFloor2(g, kind, P, tx, ty, country)) return;
  switch (kind) {
    case 'wood': {
      for (let i = 0; i < 4; i++) {
        const row = ty * 4 + i;
        const py = y + i * 16;
        // plank colour varies per plank segment
        const off = Math.floor(hash(row, 7) * 3) * 21;
        for (let sx = -1; sx < 2; sx++) {
          const seg = Math.floor((x + off) / 96) + sx;
          const x0 = seg * 96 - off, x1 = x0 + 96;
          const a = Math.max(x, x0), bnd = Math.min(x + T, x1);
          if (bnd <= a) continue;
          const v = hash(seg, row, 3);
          g.fillStyle = mix(P.wood, v > 0.5 ? light(P.wood, 0.25) : P.woodD, Math.abs(v - 0.5) * 0.9);
          g.fillRect(a, py, bnd - a, 16);
          if (x0 >= x && x0 < x + T) { g.fillStyle = dark(P.woodD, 0.25); g.fillRect(x0 - 0.7, py, 1.4, 16); }
          // grain
          if (hash(seg, row, 9) > 0.45) {
            const gx = a + hash(tx, row, 11) * Math.max(1, bnd - a - 20);
            line(g, [gx, py + 5 + hash(row, tx) * 6, gx + 12 + hash(tx, row, 5) * 10, py + 6 + hash(row, tx, 2) * 5], dark(P.woodD, 0.1), 1);
          }
        }
        g.fillStyle = dark(P.woodD, 0.3); g.fillRect(x, py - 0.6, T, 1.2);
      }
      break;
    }
    case 'carpet': {
      g.fillStyle = P.carpet; g.fillRect(x, y, T, T);
      for (let i = 0; i < 4; i++) {
        const cx = x + (i % 2) * 32 + 16, cy = y + Math.floor(i / 2) * 32 + 16;
        g.beginPath(); g.moveTo(cx, cy - 9); g.lineTo(cx + 9, cy); g.lineTo(cx, cy + 9); g.lineTo(cx - 9, cy); g.closePath();
        g.strokeStyle = P.carpetD; g.lineWidth = 1.6; g.stroke();
        dot(g, cx, cy, 1.6, light(P.carpet, 0.25));
      }
      for (let i = 0; i < 14; i++) dot(g, x + hash(tx, ty, i) * T, y + hash(ty, tx, i + 40) * T, 0.8, i % 2 ? P.carpetD : light(P.carpet, 0.2));
      break;
    }
    case 'tile': {
      for (let i = 0; i < 4; i++) {
        const cx = tx * 2 + (i % 2), cy = ty * 2 + Math.floor(i / 2);
        const alt = (cx + cy) % 2 === 0;
        g.fillStyle = country === 'usa' ? (alt ? '#f4efe2' : '#2e2a30') : alt ? P.tile : mix(P.tile, P.tileB, 0.55);
        g.fillRect(cx * 32, cy * 32, 32, 32);
        g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(cx * 32 + 3, cy * 32 + 3, 12, 2.5);
        g.strokeStyle = dark(P.tile, 0.3); g.lineWidth = 1.4; g.strokeRect(cx * 32 + 0.7, cy * 32 + 0.7, 30.6, 30.6);
      }
      break;
    }
    case 'tatami': {
      // mats are 2x1 tiles; alternate orientation in a 2x2 block pattern
      const bx = Math.floor(tx / 2), by = Math.floor(ty / 2);
      const horiz = (bx + by) % 2 === 0;
      g.fillStyle = hash(bx, by, 5) > 0.5 ? P.tatami : dark(P.tatami, 0.07);
      if (horiz) g.fillStyle = hash(bx, ty, 5) > 0.5 ? P.tatami : dark(P.tatami, 0.07);
      else g.fillStyle = hash(tx, by, 6) > 0.5 ? P.tatami : dark(P.tatami, 0.07);
      g.fillRect(x, y, T, T);
      g.strokeStyle = dark(P.tatami, 0.16); g.lineWidth = 0.8;
      for (let i = 2; i < T; i += 4) {
        g.beginPath();
        if (horiz) { g.moveTo(x, y + i); g.lineTo(x + T, y + i); } else { g.moveTo(x + i, y); g.lineTo(x + i, y + T); }
        g.stroke();
      }
      g.fillStyle = P.tatamiEdge;
      if (horiz) { g.fillRect(x, y, T, 3.5); g.fillRect(x, y + T - 3.5, T, 3.5); if (tx % 2 === 0) g.fillRect(x, y, 1.2, T); }
      else { g.fillRect(x, y, 3.5, T); g.fillRect(x + T - 3.5, y, 3.5, T); if (ty % 2 === 0) g.fillRect(x, y, T, 1.2); }
      break;
    }
    case 'stone': {
      g.fillStyle = dark(P.stoneD, 0.25); g.fillRect(x, y, T, T);
      const R = rng(strSeed(country) + tx * 131 + ty * 977);
      const cells: Array<[number, number, number, number]> = R() > 0.5
        ? [[1, 1, 36, 30], [39, 1, 24, 30], [1, 33, 26, 30], [29, 33, 34, 30]]
        : [[1, 1, 26, 34], [29, 1, 34, 22], [29, 25, 34, 38], [1, 37, 26, 26]];
      cells.forEach((c, i) => {
        wob(g, x + c[0] + 0.5, y + c[1] + 0.5, c[2] - 1, c[3] - 1, 6, tx * 7 + ty * 13 + i, 1.4);
        g.fillStyle = mix(P.stone, R() > 0.5 ? light(P.stone, 0.3) : P.stoneD, R() * 0.6); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(x + c[0] + 5, y + c[1] + 4, c[2] * 0.35, 2);
      });
      break;
    }
  }
}

function rug(g: Ctx, f: FurnitureDef, country: CountryId, P: CountryPal) {
  const x = f.tx * T + 7, y = f.ty * T + 7, w = f.w * T - 14, h = f.h * T - 14;
  const long = w >= h;
  g.save();
  // fringe on the short ends
  g.strokeStyle = P.rugB; g.lineWidth = 1.6;
  if (long) for (let i = 3; i < h - 2; i += 5) { g.beginPath(); g.moveTo(x - 5, y + i); g.lineTo(x + 2, y + i); g.moveTo(x + w - 2, y + i); g.lineTo(x + w + 5, y + i); g.stroke(); }
  else for (let i = 3; i < w - 2; i += 5) { g.beginPath(); g.moveTo(x + i, y - 5); g.lineTo(x + i, y + 2); g.moveTo(x + i, y + h - 2); g.lineTo(x + i, y + h + 5); g.stroke(); }
  // soft shadow
  g.globalAlpha = 0.18; rr(g, x + 2, y + 3, w, h, 8); g.fillStyle = '#1a0e08'; g.fill(); g.globalAlpha = 1;
  wob(g, x, y, w, h, 9, f.tx * 31 + f.ty * 17, 1.3); fs(g, P.rugA, 2.4);
  g.save();
  wob(g, x + 2, y + 2, w - 4, h - 4, 8, f.tx * 31 + f.ty * 17, 1.0); g.clip();
  switch (country) {
    case 'finland': { // striped rag rug
      const cols = [P.rugA, P.rugB, P.rugC, P.rugB, light(P.rugA, 0.3)];
      let i = 0;
      if (long) for (let px = x; px < x + w; px += 9) { g.fillStyle = cols[i++ % cols.length]; g.fillRect(px, y, 9, h); }
      else for (let py = y; py < y + h; py += 9) { g.fillStyle = cols[i++ % cols.length]; g.fillRect(x, py, w, 9); }
      break;
    }
    case 'switzerland': { // red with white crosses border
      rr(g, x + 7, y + 7, w - 14, h - 14, 5); g.strokeStyle = P.rugB; g.lineWidth = 3; g.stroke();
      g.fillStyle = P.rugB;
      for (let cx = x + 24; cx < x + w - 14; cx += 34) for (let cy = y + 24; cy < y + h - 14; cy += 34) { g.fillRect(cx - 2, cy - 7, 4, 14); g.fillRect(cx - 7, cy - 2, 14, 4); }
      break;
    }
    case 'japan': { // indigo with wave circles
      g.strokeStyle = light(P.rugA, 0.35); g.lineWidth = 1.6;
      for (let cy = y + 8, r = 0; cy < y + h + 12; cy += 12, r++) for (let cx = x + (r % 2) * 12; cx < x + w + 12; cx += 24) {
        g.beginPath(); g.arc(cx, cy, 11, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(cx, cy, 6, Math.PI, 0); g.stroke();
      }
      rr(g, x + 5, y + 5, w - 10, h - 10, 5); g.strokeStyle = P.rugC; g.lineWidth = 3; g.stroke();
      break;
    }
    case 'vietnam': { // woven mat, check weave
      for (let cy = y, r = 0; cy < y + h; cy += 10, r++) for (let cx = x, c = 0; cx < x + w; cx += 10, c++) {
        g.fillStyle = (r + c) % 2 ? P.rugB : P.rugA; g.fillRect(cx, cy, 10, 10);
      }
      rr(g, x + 5, y + 5, w - 10, h - 10, 5); g.strokeStyle = P.rugC; g.lineWidth = 4; g.stroke();
      break;
    }
    default: { // usa: border and centre oval
      rr(g, x + 6, y + 6, w - 12, h - 12, 6); g.strokeStyle = P.rugB; g.lineWidth = 3.5; g.stroke();
      rr(g, x + 12, y + 12, w - 24, h - 24, 5); g.strokeStyle = P.rugC; g.lineWidth = 2; g.stroke();
      ell(g, x + w / 2, y + h / 2, Math.max(6, w * 0.22), Math.max(6, h * 0.22)); fs(g, P.rugB, 1.6, P.rugC);
      ell(g, x + w / 2, y + h / 2, Math.max(3, w * 0.1), Math.max(3, h * 0.1)); g.fillStyle = P.rugC; g.fill();
    }
  }
  g.restore();
  g.restore();
}

export function renderFloor(level: LevelDef, scale: number): HTMLCanvasElement {
  const rows = level.grid.length, cols = level.grid[0]?.length ?? 0;
  const c = mk(cols * T * scale, rows * T * scale);
  const g = c.getContext('2d')!;
  g.scale(scale, scale);
  g.lineJoin = 'round'; g.lineCap = 'round';
  const P = COUNTRY[level.country];
  const at = (tx: number, ty: number) => (ty < 0 || ty >= rows || tx < 0 || tx >= cols ? ' ' : level.grid[ty][tx] ?? ' ');
  const isWall = (tx: number, ty: number) => at(tx, ty) === '#';
  const kindOf = (ch: string): FloorKind => (ch === ',' || ch === '_' || ch === '~' ? level.floors[ch] ?? level.floors['.'] : level.floors['.']);
  const isFloorCh = (q: string) => q === '.' || q === ',' || q === '_' || q === '~';
  const open = (tx: number, ty: number) => { const q = at(tx, ty); return q !== '#' && q !== ' '; };
  /** Floor kind under any walkable tile (doors and stairs borrow a neighbour's). */
  const kindAt = (tx: number, ty: number): FloorKind | null => {
    const ch = at(tx, ty);
    if (ch === '#' || ch === ' ') return null;
    if (isFloorCh(ch)) return kindOf(ch);
    const n = [at(tx, ty + 1), at(tx + 1, ty), at(tx, ty - 1), at(tx - 1, ty)].find(isFloorCh);
    return kindOf(n ?? '.');
  };
  const stairs: Array<[number, number, boolean]> = [];

  for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) {
    const ch = at(tx, ty);
    if (ch === ' ') continue;
    if (ch === '#') { g.fillStyle = P.cap; g.fillRect(tx * T, ty * T, T, T); continue; }
    const k = kindAt(tx, ty)!;
    if (ch === 'S') {
      // run direction: towards the rooms it joins (ignoring neighbouring stair tiles)
      const room = (x: number, y: number) => open(x, y) && at(x, y) !== 'S';
      const ns = +room(tx, ty - 1) + +room(tx, ty + 1), ew = +room(tx - 1, ty) + +room(tx + 1, ty);
      const sideS = at(tx - 1, ty) === 'S' || at(tx + 1, ty) === 'S', vertS = at(tx, ty - 1) === 'S' || at(tx, ty + 1) === 'S';
      stairs.push([tx, ty, ns > ew ? true : ew > ns ? false : vertS ? true : sideS ? !ew : true]);
    }
    g.save();
    g.beginPath(); g.rect(tx * T, ty * T, T, T); g.clip();
    tileFloor(g, k, P, tx, ty, level.country);
    g.restore();
  }

  // seams between different floor kinds
  g.strokeStyle = dark(P.woodD, 0.45); g.lineWidth = 2;
  for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) {
    const a = at(tx, ty);
    if (a === '#' || a === ' ' || a === 'D' || a === 'S') continue;
    const r = at(tx + 1, ty), d = at(tx, ty + 1);
    if (r !== a && r !== '#' && r !== ' ' && r !== 'D' && r !== 'S') { g.beginPath(); g.moveTo((tx + 1) * T, ty * T); g.lineTo((tx + 1) * T, (ty + 1) * T); g.stroke(); }
    if (d !== a && d !== '#' && d !== ' ' && d !== 'D' && d !== 'S') { g.beginPath(); g.moveTo(tx * T, (ty + 1) * T); g.lineTo((tx + 1) * T, (ty + 1) * T); g.stroke(); }
  }

  // stairs, raised-floor step edges, edges of outdoor floors
  for (const [tx, ty, v] of stairs) stairTile(g, P, tx, ty, v, level.country);
  const RAISED: Partial<Record<FloorKind, boolean>> = { wood: true, tatami: true, plank: true, carpet: true };
  const SIDES: Array<['n' | 'e' | 's' | 'w', number, number]> = [['n', 0, -1], ['e', 1, 0], ['s', 0, 1], ['w', -1, 0]];
  for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) {
    const k = kindAt(tx, ty);
    if (!k || at(tx, ty) === 'S') continue;
    for (const [side, dx, dy] of SIDES) {
      const nk = kindAt(tx + dx, ty + dy);
      if (k === 'earth' && nk && RAISED[nk] && at(tx + dx, ty + dy) !== 'S') stepEdge(g, tx, ty, side);
      if (OUTDOOR[k] && at(tx + dx, ty + dy) === ' ') outdoorEdge(g, k, P, tx, ty, side, level.country);
    }
  }

  // rugs
  for (const f of level.furniture) if (f.kind === 'rug') rug(g, f, level.country, P);

  // doors: threshold + jambs
  for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) {
    if (at(tx, ty) !== 'D') continue;
    const x = tx * T, y = ty * T;
    const horizWall = isWall(tx - 1, ty) || isWall(tx + 1, ty);
    g.fillStyle = P.furn;
    if (horizWall) {
      rr(g, x + 1, y + 22, T - 2, 20, 3); fs(g, P.furn, 2.2);
      line(g, [x + 5, y + 28, x + T - 5, y + 28], P.furnL, 1.6);
      line(g, [x + 5, y + 36, x + T - 5, y + 36], P.furnD, 1.4);
      rr(g, x - 3, y + 16, 9, 32, 2.5); fs(g, P.furnD, 2.2); rr(g, x + T - 6, y + 16, 9, 32, 2.5); fs(g, P.furnD, 2.2);
    } else {
      rr(g, x + 22, y + 1, 20, T - 2, 3); fs(g, P.furn, 2.2);
      line(g, [x + 28, y + 5, x + 28, y + T - 5], P.furnL, 1.6);
      line(g, [x + 36, y + 5, x + 36, y + T - 5], P.furnD, 1.4);
      rr(g, x + 16, y - 3, 32, 9, 2.5); fs(g, P.furnD, 2.2); rr(g, x + 16, y + T - 6, 32, 9, 2.5); fs(g, P.furnD, 2.2);
    }
  }

  // contact shadows where walls meet the floor + skirting line
  for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) {
    const ch = at(tx, ty);
    if (ch === '#' || ch === ' ') continue;
    const x = tx * T, y = ty * T;
    if (isWall(tx, ty - 1)) {
      const gr = g.createLinearGradient(0, y, 0, y + 20);
      gr.addColorStop(0, 'rgba(20,8,20,0.42)'); gr.addColorStop(1, 'rgba(20,8,20,0)');
      g.fillStyle = gr; g.fillRect(x, y, T, 20);
      g.fillStyle = OUT; g.fillRect(x, y - 1.3, T, 2.6);
    }
    if (isWall(tx - 1, ty)) {
      const gr = g.createLinearGradient(x, 0, x + 12, 0);
      gr.addColorStop(0, 'rgba(20,8,20,0.3)'); gr.addColorStop(1, 'rgba(20,8,20,0)');
      g.fillStyle = gr; g.fillRect(x, y, 12, T);
      g.fillStyle = OUT; g.fillRect(x - 1.3, y, 2.6, T);
    }
    if (isWall(tx + 1, ty)) {
      const gr = g.createLinearGradient(x + T, 0, x + T - 8, 0);
      gr.addColorStop(0, 'rgba(20,8,20,0.2)'); gr.addColorStop(1, 'rgba(20,8,20,0)');
      g.fillStyle = gr; g.fillRect(x + T - 8, y, 8, T);
      g.fillStyle = OUT; g.fillRect(x + T - 1.3, y, 2.6, T);
    }
    if (isWall(tx, ty + 1)) { g.fillStyle = OUT; g.fillRect(x, y + T - 1.3, T, 2.6); }
  }

  // paper grain over everything
  const R = rng(strSeed(level.id) + 99);
  const n = Math.min(9000, Math.floor(cols * rows * 14));
  for (let i = 0; i < n; i++) {
    const x = R() * cols * T, y = R() * rows * T;
    const ch = at(Math.floor(x / T), Math.floor(y / T));
    if (ch === ' ' || ch === '#') continue;
    g.globalAlpha = 0.05 + R() * 0.07;
    g.fillStyle = R() > 0.5 ? '#fff6dc' : '#2a1408';
    const l = 1 + R() * 3.5;
    g.fillRect(x, y, l, 0.9);
  }
  g.globalAlpha = 1;
  return c;
}
