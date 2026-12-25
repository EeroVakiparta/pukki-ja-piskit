// Set pieces of the Nightingale Floor house: the singing boards with their bird marks, the
// notes of a chirp, and two garden and hall pieces (stone lantern, suit of armour on its box).
import { TILE } from '../types';
import { COUNTRY, OUT } from './palette';
import { type Ctx, clamp, dark, dot, ell, fs, glow, light, limb, line, rr, smooth, wob } from './helpers';
import { box, floorShadow } from './fbase';

const T = TILE;
/** Half the width of a singing board, world units. The engine uses the same number. */
export const BOARD_HALF = 11;

/** A small bird, beak to the right, about 20 wide. Anchor: its middle. */
function bird(g: Ctx, fill: string, edge: string, lw: number) {
  smooth(g, [-9, -1, -3, -6, 4, -5, 7, 0, 3, 5, -4, 4]); fs(g, fill, lw, edge); // body
  smooth(g, [-7, 0, -13, -5, -12, 2]); fs(g, fill, lw, edge); // tail
  ell(g, 6, -5, 4.2, 4); fs(g, fill, lw, edge); // head
  smooth(g, [9.5, -6, 13.5, -4.6, 9.5, -3.4]); fs(g, fill, lw * 0.8, edge); // beak
  smooth(g, [-4, -1, 1, 2, 4, -1], false); g.strokeStyle = edge; g.lineWidth = lw * 0.8; g.stroke(); // wing
}

/**
 * One singing board on its tile. Anchor: top-left of the tile.
 *  dir  'h' = the corridor runs left-right (the board is thin in x), 'v' = it runs up-down.
 *  near 0..1 = how close Santa is: the bird mark goes from a faint brand to a clear, glowing one.
 *  sung seconds since it last chirped (large = long ago): it dips and flashes.
 */
export function drawSingingBoard(ctx: Ctx, dir: 'h' | 'v', near: number, sung: number, t: number): void {
  const P = COUNTRY.japan, pale = light(P.wood, 0.34), k = clamp(1 - sung / 0.5), h = BOARD_HALF;
  ctx.save();
  ctx.translate(T / 2, T / 2);
  ctx.save();
  if (dir === 'v') ctx.rotate(Math.PI / 2);
  // The plank: a little paler than the floor, with its own joints and two iron clamps.
  ctx.fillStyle = 'rgba(40,22,14,0.28)'; ctx.fillRect(-h - 1.5, -T / 2, 2 * h + 3, T);
  ctx.fillStyle = k > 0 ? light(pale, 0.5 * k) : pale; ctx.fillRect(-h, -T / 2, 2 * h, T);
  ctx.fillStyle = light(pale, 0.3); ctx.fillRect(-h, -T / 2, 2.2, T);
  ctx.fillStyle = dark(P.woodD, 0.1); ctx.fillRect(h - 1.6, -T / 2, 1.6, T);
  ctx.globalAlpha = 0.5;
  line(ctx, [-4, -26, -3, -12], dark(P.wood, 0.12), 1); line(ctx, [4, 9, 5, 25], dark(P.wood, 0.12), 1); line(ctx, [-5, 16, -4.5, 27], dark(P.wood, 0.1), 1);
  ctx.globalAlpha = 1;
  for (const y of [-T / 2 + 5, T / 2 - 5]) { rr(ctx, -h - 3, y - 1.6, 2 * h + 6, 3.2, 1.2); ctx.fillStyle = '#4a4650'; ctx.fill(); dot(ctx, -h - 1, y, 1.1, '#8a8a92'); dot(ctx, h + 1, y, 1.1, '#8a8a92'); }
  ctx.restore();
  // The bird mark stays upright whichever way the board lies.
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.2), a = 0.26 + 0.74 * near;
  if (near > 0.05) glow(ctx, 0, 0, 20 + 4 * pulse, '#ffe7a0', near * (0.3 + 0.2 * pulse));
  ctx.globalAlpha = a;
  ctx.translate(-0.5, 0.5 - 1.5 * k);
  ctx.scale(0.74 + 0.1 * near, 0.74 + 0.1 * near);
  bird(ctx, near > 0.5 ? '#f6d46a' : dark(P.woodD, 0.25), near > 0.5 ? OUT : dark(P.woodD, 0.5), near > 0.5 ? 1.8 : 1.2);
  if (near > 0.5) dot(ctx, 7, -5.6, 0.9, OUT);
  ctx.restore();
}

/** A note that floats up from a board that sang. Anchor: the note head. k 0..1 = its life. */
export function drawChirpNote(ctx: Ctx, k: number, variant: number): void {
  const col = ['#fff3c4', '#c9f0d2', '#ffd9d0'][variant % 3];
  ctx.save();
  ctx.globalAlpha = clamp((1 - k) * 2.2);
  ctx.rotate(Math.sin(k * 6 + variant) * 0.25);
  const s = 0.75 + 0.5 * Math.min(1, k * 5);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  line(ctx, [4.6, 0, 4.6, -17], OUT, 4.4); line(ctx, [4.6, 0, 4.6, -17], col, 2.2);
  if (variant % 2) { line(ctx, [4.6, -17, 12, -13], OUT, 4.6); line(ctx, [4.6, -17, 12, -13], col, 2.4); }
  else { smooth(ctx, [4.6, -17, 11, -14, 10, -8], false); ctx.strokeStyle = OUT; ctx.lineWidth = 4.4; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke(); }
  ell(ctx, 0, 0, 5.4, 4.2, -0.4); fs(ctx, col, 2);
  ctx.restore();
}

/** Stone garden lantern with snow on its cap (the engine adds the light). Painter for a 1x1 piece. */
export function stoneLantern(g: Ctx, W: number, D: number): void {
  const cx = W / 2, by = D - 7, st = '#9a9ea0', stD = '#72787a', stL = '#b9bdbf';
  floorShadow(g, cx - 22, by - 7, 44, 12);
  wob(g, cx - 19, by - 9, 38, 11, 4, 3, 1); fs(g, stD); // foot
  wob(g, cx - 14, by - 15, 28, 8, 3, 5, 0.8); fs(g, st);
  limb(g, cx, by - 14, cx, by - 40, 12, st); line(g, [cx - 3, by - 36, cx - 3, by - 18], stL, 1.6); // post
  wob(g, cx - 17, by - 47, 34, 9, 3, 7, 0.8); fs(g, st); // table
  rr(g, cx - 12, by - 67, 24, 21, 2); fs(g, stD); // fire box
  rr(g, cx - 7, by - 63, 14, 13, 2); fs(g, '#ffd98a', 1.8); line(g, [cx, by - 63, cx, by - 50], OUT, 1.4); line(g, [cx - 7, by - 56.5, cx + 7, by - 56.5], OUT, 1.4);
  smooth(g, [cx - 25, by - 66, cx - 14, by - 80, cx, by - 84, cx + 14, by - 80, cx + 25, by - 66, cx + 17, by - 68, cx - 17, by - 68]); fs(g, st); // cap
  smooth(g, [cx - 19, by - 73, cx - 11, by - 81, cx, by - 85, cx + 11, by - 81, cx + 19, by - 73, cx + 9, by - 76, cx - 8, by - 76]); fs(g, '#fbfdff', 1.6, '#b8cfe0'); // snow
  ell(g, cx, by - 87, 4.2, 4.6); fs(g, st, 2); // jewel
  for (const [x, y] of [[-9, -5], [6, -22], [-4, -30]]) dot(g, cx + x, by + y, 1.5, '#5f8a4a'); // moss
}
/** Its warm window: call each frame over the cached picture. */
export function stoneLanternGlow(ctx: Ctx, W: number, D: number, t: number): void {
  glow(ctx, W / 2, D - 7 - 56, 34 + Math.sin(t * 2.1 + W) * 2, '#ffd98a', 0.5);
}

/** A suit of samurai armour sitting on its box, helmet with a crescent crest. Painter for a 1x1 piece. */
export function armourStand(g: Ctx, W: number, D: number): void {
  const cx = W / 2, y1 = D - 6, lac = '#2a2630', lacL = '#4a4454', cord = '#c8473d', gold = '#f4c551';
  floorShadow(g, 6, y1 - 6, W - 12, 12);
  // the armour box, black lacquer with a crest and iron corners
  box(g, 9, 30, W - 18, y1 - 30, 22, '#3a3340', lac, 3, 4);
  ell(g, cx, y1 - 11, 6, 6); fs(g, null, 1.6, gold); line(g, [cx - 3.5, y1 - 11, cx + 3.5, y1 - 11], gold, 1.5); line(g, [cx, y1 - 14.5, cx, y1 - 7.5], gold, 1.5);
  for (const x of [11, W - 17]) { rr(g, x, y1 - 21, 6, 6, 1); g.fillStyle = '#8a8a92'; g.fill(); }
  const ty = 30 - 22 + 8; // top of the box
  // skirt plates, laced
  for (let i = -2; i <= 2; i++) { rr(g, cx + i * 8.4 - 4.4, ty - 21, 8.8, 19, 1.6); fs(g, i % 2 ? lacL : lac, 1.6); line(g, [cx + i * 8.4 - 3, ty - 12, cx + i * 8.4 + 3, ty - 12], cord, 1.6); line(g, [cx + i * 8.4 - 3, ty - 6.5, cx + i * 8.4 + 3, ty - 6.5], cord, 1.4); }
  // cuirass
  smooth(g, [cx - 17, ty - 20, cx - 19, ty - 44, cx - 9, ty - 53, cx + 9, ty - 53, cx + 19, ty - 44, cx + 17, ty - 20]); fs(g, lac);
  for (const y of [-27, -34, -41]) line(g, [cx - 15, ty + y, cx + 15, ty + y], cord, 1.8);
  line(g, [cx - 13, ty - 47, cx - 10, ty - 47], gold, 2); line(g, [cx + 10, ty - 47, cx + 13, ty - 47], gold, 2);
  // shoulder guards
  for (const s of [-1, 1]) { smooth(g, [cx + s * 15, ty - 51, cx + s * 28, ty - 49, cx + s * 30, ty - 31, cx + s * 18, ty - 30]); fs(g, lacL, 2); line(g, [cx + s * 19, ty - 43, cx + s * 28, ty - 42], cord, 1.6); line(g, [cx + s * 19, ty - 36.5, cx + s * 29, ty - 35.5], cord, 1.6); }
  // mask
  smooth(g, [cx - 8, ty - 60, cx - 8, ty - 52, cx, ty - 48, cx + 8, ty - 52, cx + 8, ty - 60]); fs(g, '#5a2a24', 2);
  line(g, [cx - 5, ty - 53.5, cx, ty - 51.5, cx + 5, ty - 53.5], '#f6efe0', 1.5); dot(g, cx - 3.6, ty - 58, 1.3, '#14101c'); dot(g, cx + 3.6, ty - 58, 1.3, '#14101c');
  // helmet: bowl, neck guard, crescent
  smooth(g, [cx - 20, ty - 57, cx - 22, ty - 63, cx - 13, ty - 66, cx + 13, ty - 66, cx + 22, ty - 63, cx + 20, ty - 57, cx + 9, ty - 61, cx - 9, ty - 61]); fs(g, lacL, 2);
  smooth(g, [cx - 13, ty - 62, cx - 12, ty - 74, cx, ty - 79, cx + 12, ty - 74, cx + 13, ty - 62]); fs(g, lac);
  line(g, [cx, ty - 78, cx, ty - 63], lacL, 1.5); line(g, [cx - 7, ty - 75, cx - 8, ty - 63], lacL, 1.2); line(g, [cx + 7, ty - 75, cx + 8, ty - 63], lacL, 1.2);
  smooth(g, [cx - 15, ty - 86, cx - 9, ty - 72, cx, ty - 69, cx + 9, ty - 72, cx + 15, ty - 86, cx + 6, ty - 76, cx, ty - 74.5, cx - 6, ty - 76]); fs(g, gold, 1.8);
  dot(g, cx, ty - 66.5, 2.2, gold);
}
