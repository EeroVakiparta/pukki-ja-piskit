// Title, rooftop cards, country cards, pause and end screens (CSS pixels).
import type { BreedId, ClothingId, CountryId, EntryStyle, LevelDef } from '../types';
import { art } from '../art';
import { TOTAL_HOUSES } from './config';
import { ENTRY_INFO } from './entry';
import { drawBadge, drawClothes, houseNumber, type Insets } from './hud';
import type { Screen } from './render';
import { CREAM, GREEN, INK, RED, type Ui } from './ui';
import { clamp, smooth } from './util';

export const COUNTRY_NAME: Record<CountryId, string> = {
  usa: 'USA', finland: 'Finland', switzerland: 'Switzerland', japan: 'Japan', vietnam: 'Vietnam',
};
const GOODBYE: Record<CountryId, string> = {
  usa: 'Merry Christmas, America!', finland: 'Hyvää joulua!', switzerland: 'Frohe Weihnachten!',
  japan: 'Meri Kurisumasu!', vietnam: 'Giáng Sinh vui vẻ!',
};
export const gifts = (n: number) => `${n} ${n === 1 ? 'gift' : 'gifts'}`;

export function drawTitle(ui: Ui, s: Screen, t: number, ins: Insets, muted: boolean) {
  art.drawScene(ui.ctx, 'title', s.w, s.h, t);
  const k = 1 + Math.sin(t * 3) * 0.025, y = s.h - ins.bottom - Math.max(96, s.h * 0.13);
  ui.button('play', 'Play', s.w / 2, y, 200 * k, 66 * k, RED, 32);
  soundButton(ui, s, ins, muted);
}

function soundButton(ui: Ui, s: Screen, ins: Insets, muted: boolean) {
  const c = ui.ctx, x = s.w - 52, y = ins.top + 10;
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
}

export function drawRoof(ui: Ui, s: Screen, v: RoofView, time: number, ins: Insets) {
  const { level: L } = v, c = ui.ctx;
  art.drawScene(c, 'rooftop', s.w, s.h, time, { country: L.country, p: v.p, wearing: v.wearing, entry: v.entry });
  const w = Math.min(s.w - 32, 360), x = (s.w - w) / 2;
  const slide = (1 - smooth(v.t / 0.3)) * -60, y = ins.top + 22 + slide;
  if (v.stage === 'out') {
    ui.card(x, y, w, 96);
    ui.text('House done!', s.w / 2, y + 34, 28, { color: GREEN, stroke: null });
    ui.text(`${gifts(v.placed)} under the tree`, s.w / 2, y + 68, 18, { color: INK, stroke: null });
    return;
  }
  const dogs = L.storeys.flatMap((d) => d.dogs), breeds = [...new Set(dogs.map((d) => d.breed))];
  const more = L.real ? 40 : 0, h = 198 + more;
  ui.card(x, y, w, h);
  drawBadge(ui, s, L.country, x + 16, y + 14, 48);
  ui.text(COUNTRY_NAME[L.country], x + 76, y + 28, 24, { color: RED, stroke: null, align: 'left' });
  ui.text(L.id === 'demo' ? 'Test house' : `House ${houseNumber(L.country, L.house)} / ${TOTAL_HOUSES}`, x + 76, y + 52, 16, { color: '#7a5a48', stroke: null, align: 'left' });
  ui.text(L.name, s.w / 2, y + 84, 22, { color: INK, stroke: null, max: w - 30 });
  if (L.real) {
    // A real house from a listing: where it is and what the listing says.
    ui.text(L.real.place, s.w / 2, y + 108, 16, { color: '#7a5a48', stroke: null, max: w - 30 });
    ui.text(L.real.facts, s.w / 2, y + 128, 15, { color: '#7a5a48', stroke: null, max: w - 30, weight: 600 });
  }
  const floors = L.storeys.length;
  ui.text(`${gifts(L.gifts)} to deliver  ·  ${floors} ${floors === 1 ? 'floor' : 'floors'}${L.elevators?.length ? ' + lift' : ''}`, s.w / 2, y + 112 + more, 17, { color: GREEN, stroke: null, max: w - 30 });
  drawDogRow(ui, breeds, dogs.length, s.w / 2, y + 174 + more, w - 40, time);
  // Low, over the button: on a short phone it would cover his hat under the card.
  const cy = s.h - ins.bottom - 172;
  ui.round(s.w / 2 - 121, cy, 242, 40, 20, 'rgba(255,246,227,0.85)', INK, 2.5);
  drawClothes(ui, s, v.wearing, s.w / 2, cy + 3, 34);
  if (v.t > 0.4 && v.p <= 0) {
    // Nothing happens until he says so.
    const k = 1 + 0.045 * Math.sin(time * 5), bw = 270 * k, bh = 74 * k, by = s.h - ins.bottom - 76;
    ui.round((s.w - bw) / 2, by - bh / 2 + 6, bw, bh, 26, INK, null);
    ui.round((s.w - bw) / 2, by - bh / 2, bw, bh, 26, RED);
    ui.text('TAP TO GO IN', s.w / 2, by - 11, 27 * k);
    ui.text(ENTRY_INFO[v.entry].go, s.w / 2, by + 17, 17, { color: '#ffe3b0' });
  }
}

function drawDogRow(ui: Ui, breeds: BreedId[], count: number, cx: number, y: number, w: number, t: number) {
  const c = ui.ctx, step = Math.min(72, w / (breeds.length + 1)), x0 = cx - (step * breeds.length) / 2;
  breeds.forEach((b, i) => {
    c.save(); c.translate(x0 + step * i, y); c.scale(0.72, 0.72);
    art.drawDog(c, { breed: b, anim: 'idle', animT: t + i, facing: 1, away: false, z: 0 });
    c.restore();
  });
  ui.text(count === 1 ? '1 dog' : `${count} dogs`, x0 + step * breeds.length, y - 14, 17, { color: INK, stroke: null });
}

export function drawCountryDone(ui: Ui, s: Screen, country: CountryId, total: number, next: CountryId | null, t: number, wearing: Record<ClothingId, boolean>, entry: EntryStyle) {
  art.drawScene(ui.ctx, 'rooftop', s.w, s.h, t, { country, p: 0, wearing, entry });
  ui.dim(s.w, s.h, 0.25);
  const w = Math.min(s.w - 32, 350), h = 262, x = (s.w - w) / 2, y = Math.max(48, s.h * 0.09);
  ui.card(x, y, w, h);
  drawBadge(ui, s, country, s.w / 2 - 36, y - 30, 72);
  ui.text(`${COUNTRY_NAME[country]} done!`, s.w / 2, y + 76, 30, { color: RED, stroke: null });
  ui.text(GOODBYE[country], s.w / 2, y + 108, 18, { color: '#7a5a48', stroke: null, max: w - 30 });
  ui.text(`${gifts(total)} delivered so far`, s.w / 2, y + 142, 19, { color: INK, stroke: null });
  ui.button('next', next ? `Fly to ${COUNTRY_NAME[next]}` : 'Fly home', s.w / 2, y + 204, Math.min(w - 40, 280), 58, GREEN, 22);
}

export function drawMap(ui: Ui, s: Screen, from: CountryId, to: CountryId, p: number, visited: CountryId[], t: number, ins: Insets) {
  art.drawScene(ui.ctx, 'worldmap', s.w, s.h, t, { from, to, p, visited });
  ui.text(from === to ? `First stop: ${COUNTRY_NAME[to]}` : `${COUNTRY_NAME[from]} to ${COUNTRY_NAME[to]}`, s.w / 2, s.h - ins.bottom - 92, 26, { max: s.w - 30 });
  ui.text('Tap to skip', s.w / 2, s.h - ins.bottom - 54, 16);
}

export function drawEnd(ui: Ui, s: Screen, won: boolean, total: number, t: number, wearing: Record<ClothingId, boolean>, ins: Insets) {
  art.drawScene(ui.ctx, won ? 'win' : 'gameover', s.w, s.h, t, { wearing });
  const k = smooth(t / 0.4), w = Math.min(s.w - 32, 350), h = 206, x = (s.w - w) / 2;
  const y = s.h - ins.bottom - h - 24 + (1 - k) * 260;
  ui.card(x, y, w, h);
  ui.text(won ? 'Christmas is saved!' : 'Caught in your trunks!', s.w / 2, y + 34, 24, { color: won ? GREEN : RED, stroke: null, max: w - 30 });
  const n = Math.round(total * clamp((t - 0.3) / 0.7, 0, 1));
  ui.text(`You delivered ${gifts(n)}`, s.w / 2, y + 78, 26, { color: INK, stroke: null, max: w - 30 });
  if (t > 0.5) ui.button('again', 'Play again', s.w / 2, y + 146, 230, 62, RED, 27);
}

export function drawPause(ui: Ui, s: Screen, muted: boolean) {
  ui.dim(s.w, s.h, 0.55);
  const w = Math.min(s.w - 40, 310), h = 318, x = (s.w - w) / 2, y = (s.h - h) / 2;
  ui.card(x, y, w, h);
  ui.text('Paused', s.w / 2, y + 42, 32, { color: RED, stroke: null });
  ui.button('resume', 'Resume', s.w / 2, y + 108, w - 50, 58, GREEN);
  ui.button('mute', muted ? 'Sound: off' : 'Sound: on', s.w / 2, y + 182, w - 50, 54, '#b9772f', 21);
  ui.button('quit', 'Quit to title', s.w / 2, y + 254, w - 50, 54, RED, 21);
}
