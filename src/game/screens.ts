// Title, rooftop cards, country cards, pause and end screens (CSS pixels).
import type { BreedId, ClothingId, CountryId, CreaturePose, EntryStyle, FlagId, LevelDef } from '../types';
import { art } from '../art';
import { ENTRY_INFO } from './entry';
import { drawBadge, drawClothes, type Insets } from './hud';
import type { Screen } from './render';
import { GAME, type Score, type ScoreList } from './scores';
import { specialOf } from './special';
import { CREAM, GOLD, GREEN, INK, RED, type Ui } from './ui';
import { clamp, smooth } from './util';
import { lang, type Lang, tr, trData } from './i18n';

const GOODBYE: Record<CountryId, string> = {
  usa: 'Merry Christmas, America!', finland: 'Hyvää joulua!', switzerland: 'Frohe Weihnachten!',
  japan: 'Meri Kurisumasu!', vietnam: 'Giáng Sinh vui vẻ!',
};
/** Where a house is, in words and as a badge: its country, or the detour stop it has for itself. */
export const placeName = (L: LevelDef) => (L.detour?.spot ? trData(L.detour.spot.name) : tr(`country.${L.country}`));
export const flagOf = (L: LevelDef): CountryId | FlagId => L.detour?.spot?.flag ?? L.country;
/** One column of the end card: a country, or the special houses of the run. */
export type Tally = CountryId | 'special';
export const gifts = (n: number) => tr(n === 1 ? 'gift.one' : 'gift.many', { n });

/** `grinch`: a run has been played to its end on this device, so the night can be played as the Grinch too. */
export function drawTitle(ui: Ui, s: Screen, t: number, ins: Insets, muted: boolean, grinch = false) {
  art.drawScene(ui.ctx, 'title', s.w, s.h, t);
  const k = 1 + Math.sin(t * 3) * 0.025, y = s.h - ins.bottom - Math.max(96, s.h * 0.13);
  ui.button('play', tr('title.play'), s.w / 2, y - 8, 200 * k, 66 * k, RED, 32);
  if (grinch) { ui.button('scores', tr('title.scores'), s.w / 2 - 80, y + 56, 150, 36, '#b9772f', 16); ui.button('grinch', tr('title.grinch'), s.w / 2 + 80, y + 56, 150, 36, '#5c8f2f', 14); }
  else ui.button('scores', tr('title.scores'), s.w / 2, y + 56, 150, 36, '#b9772f', 16);
  soundButton(ui, s, ins, muted); langButtons(ui, s, ins);
}

/** The Finnish flag, or the British one for English, in a box w x h. */
function flag(c: CanvasRenderingContext2D, l: Lang, x: number, y: number, w: number, h: number) {
  const bar = (col: string, ...r: Array<[number, number, number, number]>) => { c.fillStyle = col; for (const [a, b, d, e] of r) c.fillRect(x + a * w, y + b * h, d * w, e * h); };
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 4); c.clip();
  if (l === 'fi') { bar('#ffffff', [0, 0, 1, 1]); bar('#003580', [5 / 18, 0, 3 / 18, 1], [0, 4 / 11, 1, 3 / 11]); }
  else {
    bar('#012169', [0, 0, 1, 1]);
    const cross = (col: string, lw: number) => { c.strokeStyle = col; c.lineWidth = lw * h; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke(); };
    cross('#ffffff', 0.22); cross('#c8102e', 0.08);
    bar('#ffffff', [0.5 - h / w / 6, 0, h / w / 3, 1], [0, 1 / 3, 1, 1 / 3]); bar('#c8102e', [0.5 - h / w / 10, 0, h / w / 5, 1], [0, 0.4, 1, 0.2]);
  }
  c.restore();
}

/** Under a notch the corner buttons move closer to it, to stay clear of the name. */
const cornerY = (ins: Insets) => ins.top + (ins.top > 20 ? 2 : 10);

/** Finnish or English: two flags under the sound button (beside it they would lie on the name on a phone with a notch), the one in
 *  use bright with a gold ring. */
function langButtons(ui: Ui, s: Screen, ins: Insets) {
  const c = ui.ctx, x = s.w - 52, y = cornerY(ins) + 52;
  ui.round(x, y, 42, 74, 14, CREAM);
  (['fi', 'en'] as const).forEach((l, i) => {
    const on = lang() === l, down = ui.area(`lang-${l}`, x - 10, y - 8 + i * 45, 62, 45), fx = x + 5, fy = y + 9 + i * 35 + (down ? 2 : 0);
    if (on) ui.round(fx - 3, fy - 3.5, 38, 28, 7, GOLD, INK, 2);
    c.globalAlpha = on ? 1 : 0.45; flag(c, l, fx, fy, 32, 21); c.globalAlpha = 1;
    if (!on) { c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.roundRect(fx, fy, 32, 21, 4); c.stroke(); }
  });
}

function soundButton(ui: Ui, s: Screen, ins: Insets, muted: boolean) {
  const c = ui.ctx, x = s.w - 52, y = cornerY(ins);
  ui.area('mute', x - 10, y - 10, 62, 60);
  ui.round(x, y, 42, 40, 14, CREAM);
  c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 9, y + 15); c.lineTo(x + 15, y + 15); c.lineTo(x + 22, y + 9); c.lineTo(x + 22, y + 31); c.lineTo(x + 15, y + 25); c.lineTo(x + 9, y + 25); c.fill();
  c.beginPath();
  if (muted) { c.moveTo(x + 27, y + 15); c.lineTo(x + 35, y + 25); c.moveTo(x + 35, y + 15); c.lineTo(x + 27, y + 25); }
  else { c.arc(x + 22, y + 20, 7, -0.8, 0.8); c.moveTo(x + 31, y + 11); c.arc(x + 22, y + 20, 13, -0.75, 0.75); }
  c.stroke();
}

export interface RoofView {
  level: LevelDef;
  /** 'out' = just climbed out of `level`, 'in' = about to drop into it. */
  stage: 'out' | 'in';
  /** Santa's progress into the chimney, 0..1. */
  p: number;
  t: number;
  wearing: Record<ClothingId, boolean>;
  placed: number;
  entry: EntryStyle;
  /** What was left at the tree, or taken from it, and an extra line. */
  grinch?: boolean; note?: string | null; guest?: CreaturePose | null;
  /** "House 4 / 15" */
  place: string;
}

export function drawRoof(ui: Ui, s: Screen, v: RoofView, time: number, ins: Insets) {
  const { level: L } = v, c = ui.ctx;
  art.drawScene(c, 'rooftop', s.w, s.h, time, { country: L.country, p: v.p, wearing: v.wearing, entry: v.entry, grinch: v.grinch });
  const w = Math.min(s.w - 32, 360), x = (s.w - w) / 2;
  const slide = (1 - smooth(v.t / 0.3)) * -60, y = ins.top + 22 + slide;
  if (v.stage === 'out') {
    ui.card(x, y, w, v.note ? 124 : 96);
    ui.text(tr('roof.done'), s.w / 2, y + 34, 28, { color: GREEN, stroke: null });
    ui.text(v.grinch ? tr('roof.sack', { gifts: gifts(v.placed) }) : tr('roof.tree', { gifts: gifts(v.placed) }), s.w / 2, y + 68, 18, { color: INK, stroke: null });
    if (v.note) ui.text(v.note, s.w / 2, y + 98, 18, { color: '#b9772f', stroke: null, max: w - 30 });
    if (v.guest) {
      // Somebody has followed him up on to the snowy roof.
      const gx = s.w * 0.3, gy = s.h * 0.87;
      c.save(); c.beginPath(); c.ellipse(gx, gy + 3, 78, 15, 0, 0, 7); c.ellipse(gx + 44, gy + 9, 52, 11, 0, 0, 7); c.fillStyle = '#eef4ff'; c.fill();
      c.translate(gx, gy); c.scale(1.6, 1.6); art.drawCreature(c, { ...v.guest, animT: time }); c.restore();
    }
    return;
  }
  const dogs = L.storeys.flatMap((d) => d.dogs), breeds = [...new Set(dogs.map((d) => d.breed))];
  const sp = specialOf(L), own = sp?.card, more = L.real ? 40 : 0, h = 198 + more + (own ? 14 : 0) + (v.grinch ? 26 : 0);
  ui.card(x, y, w, h);
  drawBadge(ui, s, flagOf(L), x + 16, y + 14, 48);
  ui.text(placeName(L), x + 76, y + 28, 24, { color: RED, stroke: null, align: 'left' });
  ui.text(v.place, x + 76, y + 52, 16, { color: '#7a5a48', stroke: null, align: 'left' });
  ui.text(trData(L.name), s.w / 2, y + 84, 22, { color: INK, stroke: null, max: w - 30 });
  if (L.real) {
    // A real house from a listing: where it is and what the listing says.
    ui.text(L.real.place, s.w / 2, y + 108, 16, { color: '#7a5a48', stroke: null, max: w - 30 });
    ui.text(trData(L.real.facts), s.w / 2, y + 128, 15, { color: '#7a5a48', stroke: null, max: w - 30, weight: 600 });
  }
  const floors = L.storeys.length;
  ui.text(`${tr(v.grinch ? 'roof.take' : 'roof.deliver', { gifts: gifts(L.gifts) })}  ·  ${tr(floors === 1 ? 'floor.one' : 'floor.many', { n: floors })}${L.elevators?.length ? tr('floor.lift') : ''}`, s.w / 2, y + 112 + more, 17, { color: GREEN, stroke: null, max: w - 30 });
  if (v.grinch) ui.text(tr('roof.grinch'), s.w / 2, y + 138 + more, 19, { color: '#4d8a2f', stroke: null, max: w - 30 });
  if (own) own.forEach((l, i) => ui.text(tr(l), s.w / 2, y + 142 + more + i * 24, 17, { color: i >= sp!.warn ? RED : INK, stroke: null, max: w - 30 }));
  else drawDogRow(ui, breeds, dogs.length, s.w / 2, y + 174 + more + (v.grinch ? 26 : 0), w - 40, time);
  // Low, over the button: on a short phone it would cover his hat under the card.
  const cy = s.h - ins.bottom - 172;
  ui.round(s.w / 2 - 121, cy, 242, 40, 20, 'rgba(255,246,227,0.85)', INK, 2.5);
  drawClothes(ui, s, v.wearing, s.w / 2, cy + 3, 34);
  if (v.t > 0.4 && v.p <= 0) {
    // Nothing happens until he says so.
    const k = 1 + 0.045 * Math.sin(time * 5), bw = 270 * k, bh = 74 * k, by = s.h - ins.bottom - 76;
    ui.round((s.w - bw) / 2, by - bh / 2 + 6, bw, bh, 26, INK, null);
    ui.round((s.w - bw) / 2, by - bh / 2, bw, bh, 26, RED);
    ui.text(tr('roof.tapIn'), s.w / 2, by - 11, 27 * k);
    ui.text(tr(ENTRY_INFO[v.entry].go), s.w / 2, by + 17, 17, { color: '#ffe3b0' });
  }
}

function drawDogRow(ui: Ui, breeds: BreedId[], count: number, cx: number, y: number, w: number, t: number) {
  const c = ui.ctx, step = Math.min(72, w / (breeds.length + 1)), x0 = cx - (step * breeds.length) / 2;
  breeds.forEach((b, i) => {
    c.save(); c.translate(x0 + step * i, y); c.scale(0.72, 0.72);
    art.drawDog(c, { breed: b, anim: 'idle', animT: t + i, facing: 1, away: false, z: 0 });
    c.restore();
  });
  ui.text(tr(count === 1 ? 'dog.one' : 'dog.many', { n: count }), x0 + step * breeds.length, y - 14, 17, { color: INK, stroke: null });
}

export function drawCountryDone(ui: Ui, s: Screen, country: CountryId, total: number, next: CountryId | null, t: number, wearing: Record<ClothingId, boolean>, entry: EntryStyle, grinch = false) {
  art.drawScene(ui.ctx, 'rooftop', s.w, s.h, t, { country, p: 0, wearing, entry, grinch });
  ui.dim(s.w, s.h, 0.25);
  const w = Math.min(s.w - 32, 350), h = 262, x = (s.w - w) / 2, y = Math.max(48, s.h * 0.09);
  ui.card(x, y, w, h);
  drawBadge(ui, s, country, s.w / 2 - 36, y - 30, 72);
  ui.text(tr(`done.${country}`), s.w / 2, y + 76, 30, { color: RED, stroke: null });
  ui.text(GOODBYE[country], s.w / 2, y + 108, 18, { color: '#7a5a48', stroke: null, max: w - 30 });
  ui.text(tr(grinch ? 'country.soFarGrinch' : 'country.soFar', { gifts: gifts(total) }), s.w / 2, y + 142, 19, { color: INK, stroke: null, max: w - 30 });
  ui.button('next', tr(next ? `fly.${next}` : 'fly.home'), s.w / 2, y + 204, Math.min(w - 40, 280), 58, GREEN, 22);
}

/** Santa's home: the night starts there and ends there. */
export const HOME: CountryId = 'finland';
/** `from` null: the first stop of the night. `detour`: `to` is a special house off the route. `home`: Santa's home is Finland, which is
 *  where the first flight starts ('from') and where the last one ends ('to': `to` is then the house he leaves, as `from` is). */
export function drawMap(ui: Ui, s: Screen, from: LevelDef | null, to: LevelDef, detour: boolean, p: number, visited: CountryId[], t: number, ins: Insets, home: 'from' | 'to' | null = null) {
  const back = home === 'to';
  art.drawScene(ui.ctx, 'worldmap', s.w, s.h, t, { from: home === 'from' ? HOME : (from ?? to).country, to: back ? HOME : to.country, p, visited, fromSpot: from?.detour?.spot, toSpot: back ? undefined : to.detour?.spot });
  if (back) detour = false;
  const title = back ? tr('map.home') : !from ? tr('map.first', { to: placeName(to) }) : detour ? tr('map.detour', { to: to.detour ? trData(to.detour.label) : tr(`back.${to.country}`) }) : tr('map.leg', { from: placeName(from), to: placeName(to) });
  ui.text(title, s.w / 2, s.h - ins.bottom - 92, 26, { ...(detour ? { color: '#ffe36a' } : {}), max: s.w - 30 });
  ui.text(tr('map.skip'), s.w / 2, s.h - ins.bottom - 54, 16);
}

export interface EndView {
  won: boolean;
  /** A run as the Grinch: the gifts were stolen, not delivered. */
  grinch?: boolean;
  /** Something other than his clothes ended it. */
  why?: string | null;
  total: number;
  /** Gifts in the whole run. */
  of: number;
  countries: Array<{ country: Tally; done: number; of: number }>;
  wearing: Record<ClothingId, boolean>;
  seconds: number;
  diehard: boolean;
  /** What the mum took home, if she did. */
  keepsake: ClothingId | null;
  /** The name form or the high scores are open: no buttons on this card. */
  form: boolean;
}
export const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/** Draws the end card; returns the place for the name form. */
export function drawEnd(ui: Ui, s: Screen, v: EndView, t: number, ins: Insets): { x: number; y: number; w: number } {
  const c = ui.ctx;
  art.drawScene(c, v.won ? 'win' : 'gameover', s.w, s.h, t, { wearing: v.wearing });
  const w = Math.min(s.w - 24, 360), h = v.keepsake ? 366 : 340, x = (s.w - w) / 2;
  const y = s.h - ins.bottom - h - 14 + (1 - smooth(t / 0.4)) * (h + 60);
  ui.card(x, y, w, h);
  ui.text(v.won ? (v.grinch ? tr('end.haul') : tr('end.saved')) : v.why ?? tr('end.trunks'), s.w / 2, y + 28, 24, { color: v.won ? GREEN : RED, stroke: null, max: w - 30 });
  const n = Math.round(v.total * clamp((t - 0.3) / 0.7, 0, 1));
  ui.text(tr(v.grinch ? 'end.stolen' : 'end.delivered', { n, gifts: gifts(v.of) }), s.w / 2, y + 60, 22, { color: INK, stroke: null, max: w - 30 });
  const step = Math.min(66, (w - 24) / v.countries.length), x0 = s.w / 2 - (step * (v.countries.length - 1)) / 2;
  v.countries.forEach((k, i) => {
    const cx = x0 + i * step;
    if (!k.done) c.globalAlpha = 0.45;
    if (k.country === 'special') starBadge(c, cx, y + 98, 18); else drawBadge(ui, s, k.country, cx - 18, y + 80, 36);
    c.globalAlpha = 1;
    for (let j = 0; j < k.of; j++) tick(c, cx + (j - (k.of - 1) / 2) * 15, y + 127, j < k.done);
  });
  drawClothes(ui, s, v.wearing, s.w / 2, y + 144, 32);
  ui.text(tr('end.time', { time: clock(v.seconds), mode: tr(v.diehard ? 'mode.hard' : 'mode.normal') }), s.w / 2, y + 194, 16, { color: '#7a5a48', stroke: null, max: w - 30 });
  let b = y + 212;
  if (v.keepsake) { ui.text(tr(`keep.${v.keepsake}`), s.w / 2, y + 219, 17, { color: '#c2477c', stroke: null, max: w - 30 }); b += 26; }
  if (!v.form && t > 0.5) {
    ui.button('again', tr('end.again'), s.w / 2, b + 32, 230, 54, RED, 25);
    ui.button('scores', tr('title.scores'), s.w / 2, b + 92, 170, 38, '#b9772f', 17);
  }
  return { x: x + 16, y: b + 4, w: w - 32 };
}

/** The special houses of the run, beside the flags. */
function starBadge(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.beginPath(); c.arc(x, y, r - 1.5, 0, Math.PI * 2); c.fillStyle = '#7a3fa0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.3 : r * 0.68; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = '#ffd24d'; c.fill();
}

function tick(c: CanvasRenderingContext2D, x: number, y: number, on: boolean) {
  c.beginPath(); c.arc(x, y, 6.5, 0, Math.PI * 2); c.fillStyle = on ? GREEN : '#e3cfae'; c.fill();
  c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke();
  if (!on) return;
  c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x - 0.6, y + 2.8); c.lineTo(x + 3.4, y - 2.8); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}

export interface Board {
  /** null = still asking. */
  list: ScoreList | null;
  offline: boolean;
  /** The score sent from this end screen. */
  mine: Score | null;
  /** Opened from the title or from the end screen. */
  from: 'title' | 'end';
}
const TOP = 10;
export function drawBoard(ui: Ui, s: Screen, b: Board, t: number, ins: Insets) {
  ui.hits = [];
  ui.dim(s.w, s.h, 0.5);
  const rowH = Math.min(33, (s.h - ins.top - ins.bottom - 220) / (TOP + 1)), w = Math.min(s.w - 20, 370), h = 84 + rowH * (TOP + 1) + 84;
  const x = (s.w - w) / 2, y = Math.max(ins.top + 10, (s.h - h) / 2);
  const cols = { gifts: x + w - 118, houses: x + w - 72, time: x + w - 14 }, grey = { color: '#7a5a48', stroke: null };
  ui.card(x, y, w, h);
  ui.text(tr('title.scores'), s.w / 2, y + 32, 28, { color: RED, stroke: null });
  const row = (n: number, q: Score, ry: number, mine: boolean) => {
    if (mine) ui.round(x + 7, ry - rowH / 2 + 1, w - 14, rowH - 2, 10, '#ffd27a', INK, 2);
    const o = { color: INK, stroke: null };
    ui.text(`${n}`, x + 28, ry, 16, { ...o, color: n <= 3 ? RED : '#7a5a48' });
    ui.text(q.name, x + 46, ry, 17, { ...o, align: 'left', max: w - 46 - (q.mode === 'diehard' ? 210 : 178) - (q.continued ? 16 : 0) });
    if (q.mode === 'diehard') { ui.round(cols.gifts - 52, ry - 8, 28, 16, 5, RED, null); ui.text(tr('mode.hardBadge'), cols.gifts - 38, ry + 0.5, 11, { stroke: null, max: 24 }); }
    // Which game the run was played in (one list for both), and a turned arrow for a run picked up again after a reload.
    const game = q.game ?? GAME, gx = cols.gifts - (q.mode === 'diehard' ? 84 : 52);
    ui.round(gx, ry - 8, 28, 16, 5, game === '3d' ? '#2f6f9f' : '#9a8676', null); ui.text(game === '3d' ? '3D' : '2D', gx + 14, ry + 0.5, 11, { stroke: null });
    if (q.continued) ui.text('\u21bb', gx - 9, ry, 14, grey);
    ui.text(`${q.gifts}`, cols.gifts, ry, 17, o);
    ui.text(`${q.houses}`, cols.houses, ry, 16, grey);
    ui.text(clock(q.time), cols.time, ry, 15, { ...grey, align: 'right' });
  };
  const top = y + 84, mid = top + (rowH * TOP) / 2 - 10;
  if (b.offline) {
    ui.text(tr('score.none'), s.w / 2, mid, 22, { color: INK, stroke: null });
    if (b.mine) ui.text(tr('score.notSaved'), s.w / 2, mid + 30, 16, { ...grey, max: w - 30 });
  } else if (!b.list) ui.text(`${tr(b.mine ? 'score.sending' : 'score.loading')}${'.'.repeat(1 + (Math.floor(t * 3) % 3))}`, s.w / 2, mid, 20, grey);
  else if (!b.list.scores.length) ui.text(tr('score.empty'), s.w / 2, mid, 19, { ...grey, max: w - 30 });
  else {
    ui.text(tr('score.gifts'), cols.gifts, y + 64, 13, grey); ui.text(tr('score.houses'), cols.houses, y + 64, 13, grey); ui.text(tr('score.time'), cols.time, y + 64, 13, { ...grey, align: 'right' });
    const rank = b.mine ? b.list.rank : null;
    b.list.scores.slice(0, TOP).forEach((q, i) => row(i + 1, q, top + rowH * (i + 0.5), rank === i + 1));
    if (b.mine && rank && rank > TOP) row(rank, b.mine, top + rowH * (TOP + 0.6), true);
    else if (b.mine && !rank) ui.text(tr('score.notOn'), s.w / 2, top + rowH * (TOP + 0.6), 15, grey);
  }
  if (b.from === 'end') ui.button('again', tr('end.again'), s.w / 2, y + h - 42, 220, 52, RED, 24);
  else ui.button('close', tr('score.back'), s.w / 2, y + h - 42, 170, 50, GREEN, 22);
}

export function drawPause(ui: Ui, s: Screen, muted: boolean) {
  ui.dim(s.w, s.h, 0.55);
  const w = Math.min(s.w - 40, 310), h = 318, x = (s.w - w) / 2, y = (s.h - h) / 2;
  ui.card(x, y, w, h);
  ui.text(tr('pause.title'), s.w / 2, y + 42, 32, { color: RED, stroke: null });
  ui.button('resume', tr('pause.resume'), s.w / 2, y + 108, w - 50, 58, GREEN);
  ui.button('mute', muted ? tr('pause.off') : tr('pause.on'), s.w / 2, y + 182, w - 50, 54, '#b9772f', 21);
  ui.button('quit', tr('pause.quit'), s.w / 2, y + 254, w - 50, 54, RED, 21);
}
