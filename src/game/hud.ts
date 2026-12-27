// In-house HUD, in CSS pixels: clothes, gifts, house number, pause, stick, jump, arrows.
import { CLOTHING, type ClothingId, type CountryId, type FlagId } from '../types';
import { art } from '../art';
import { STICK_R, type Input } from './input';
import type { Renderer, Screen } from './render';
import { CREAM, GOLD, INK, type Ui } from './ui';
import { liftStops } from './travel';
import { clamp } from './util';
import type { Pill } from './rules';
import { SPEECH, type World } from './world';
import { tr, trData } from './i18n';

export interface Insets { top: number; bottom: number }

/** HUD icons are drawn once per size and state. */
const cache = new Map<string, HTMLCanvasElement>();
function icon(key: string, size: number, dpr: number, draw: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const k = `${key}|${size}|${dpr}`;
  let c = cache.get(k);
  if (!c) {
    c = document.createElement('canvas'); c.width = c.height = Math.ceil(size * dpr);
    const x = c.getContext('2d')!; x.scale(dpr, dpr); draw(x);
    cache.set(k, c);
  }
  return c;
}
export function drawBadge(ui: Ui, s: Screen, country: CountryId | FlagId, x: number, y: number, size: number) {
  ui.ctx.drawImage(icon('badge-' + country, size, s.dpr, (c) => art.drawCountryBadge(c, country, size)), x, y, size, size);
}
export function drawClothes(ui: Ui, s: Screen, wearing: Record<ClothingId, boolean>, cx: number, y: number, size: number, pulse?: { id: ClothingId; k: number }) {
  const gap = 4, w = CLOTHING.length * (size + gap) - gap;
  CLOTHING.forEach((id, i) => {
    const on = wearing[id], k = pulse?.id === id ? 1 + pulse.k * 0.7 : 1, sz = size * k;
    const x = cx - w / 2 + i * (size + gap) + (size - sz) / 2;
    ui.ctx.drawImage(icon(`cloth-${id}-${on}`, size, s.dpr, (c) => art.drawClothingIcon(c, id, on, size)), x, y + (size - sz) / 2, sz, sz);
  });
}
function giftIcon(c: CanvasRenderingContext2D, x: number, y: number, sc: number, v = 0) {
  c.save(); c.translate(x, y); c.scale(sc, sc); art.drawGift(c, v); c.restore();
}

/** What Santa just said, in a bubble with its tail on him. */
function drawSpeech(ui: Ui, s: Screen, at: { x: number; y: number }, say: { text: string; t: number }) {
  const c = ui.ctx, k = Math.min(1, say.t / 0.15) * Math.min(1, (SPEECH - say.t) / 0.2);
  ui.text('', 0, 0, 19, { stroke: null });
  // Long lines are broken in the middle.
  let lines = [say.text];
  if (c.measureText(say.text).width > s.w - 60) {
    const m = say.text.length / 2, at = [...say.text.matchAll(/ /g)].map((q) => q.index!).sort((a, b) => Math.abs(a - m) - Math.abs(b - m))[0];
    if (at) lines = [say.text.slice(0, at), say.text.slice(at + 1)];
  }
  const h = 14 + 24 * lines.length, w = Math.min(s.w - 16, Math.max(...lines.map((l) => c.measureText(l).width)) + 30), x = clamp(at.x, w / 2 + 8, s.w - w / 2 - 8);
  c.save(); c.translate(at.x, at.y); c.scale(Math.max(0.01, k), Math.max(0.01, k)); c.translate(x - at.x, 0);
  const tx = at.x - x;
  c.beginPath(); c.moveTo(tx - 9, -14); c.lineTo(tx, 4); c.lineTo(tx + 9, -14); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
  ui.round(-w / 2, -12 - h, w, h, 16, '#fff');
  c.fillStyle = '#fff'; c.fillRect(tx - 7, -16, 14, 4);
  lines.forEach((l, i) => ui.text(l, 0, -12 - h / 2 + 1 + (i - (lines.length - 1) / 2) * 24, 19, { color: INK, stroke: null, max: w - 20 }));
  c.restore();
}

export function drawHud(ui: Ui, s: Screen, w: World, r: Renderer, input: Input, total: number, ins: Insets, hint: string | null, t: number, place: string) {
  const c = ui.ctx, top = ins.top + 10, L = w.level;

  // Row 1: country + house, gifts, pause
  ui.round(10, top, 92, 40, 20, 'rgba(255,246,227,0.92)');
  drawBadge(ui, s, L.detour?.spot?.flag ?? L.country, 15, top + 5, 30);
  ui.text(place, 72, top + 21, 16, { color: INK, stroke: null, max: 50 });

  const gx = s.w / 2 - 66;
  ui.round(gx, top, 132, 40, 20, 'rgba(255,246,227,0.92)');
  giftIcon(c, gx + 21, top + 31, 0.95);
  ui.text(w.giftsLeft > 0 ? tr('hud.left', { n: w.giftsLeft }) : tr('hud.done'), gx + 38, top + 21, 16, { color: w.giftsLeft ? INK : '#2f7a3a', stroke: null, align: 'left', max: 56 });
  ui.text(`${total + (w.grinch ? w.placed : 0)}`, gx + 116, top + 21, 18, { color: '#b3261e', stroke: null });
  c.fillStyle = '#d9c3a3'; c.fillRect(gx + 97, top + 9, 2, 22);

  const down = ui.area('pause', s.w - 64, top - 10, 64, 62);
  ui.round(s.w - 52, top + (down ? 2 : 0), 42, 40, 14, CREAM);
  c.fillStyle = INK; c.fillRect(s.w - 38, top + 12, 5, 16); c.fillRect(s.w - 29, top + 12, 5, 16);

  // Row 2: clothes = health
  const lost = w.lastLost && w.time - w.lastLost.t < 0.5 ? { id: w.lastLost.id, k: 1 - (w.time - w.lastLost.t) / 0.5 } : undefined;
  ui.round(s.w / 2 - 121, top + 46, 242, 40, 20, 'rgba(255,246,227,0.8)', INK, 2.5);
  drawClothes(ui, s, w.santa.wearing, s.w / 2, top + 49, 34, lost);

  if (L.storeys.length > 1) drawStoreys(ui, w, 10, top + 168, t);

  const pill = w.rules?.pill();
  if (pill) drawRulePill(ui, s.w - 10, top + 168, pill);

  const hug = w.hugged || w.held, hang = w.santa.latched.length > 0 || hug || !!w.rules?.hanging;
  const msg = hug ? hint : hang ? null : w.message ? w.message.text : hint;
  drawArrows(ui, s, w, r, top + (msg ? 114 + msg.split('\n').length * 24 : 100), ins.bottom, t);
  if (w.speech && (w.phase === 'play' || w.phase === 'climb')) drawSpeech(ui, s, r.toScreen(w.santa.x, w.santa.y - 118 - (w.phase === 'climb' ? 0 : w.santa.z)), w.speech);

  // Stick
  if (input.stick.active) {
    const k = input.stick, dx = k.x - k.x0, dy = k.y - k.y0, d = Math.hypot(dx, dy), m = Math.min(1, STICK_R / (d || 1));
    c.globalAlpha = 0.5; c.lineWidth = 3; c.strokeStyle = CREAM; c.fillStyle = 'rgba(20,16,40,0.35)';
    c.beginPath(); c.arc(k.x0, k.y0, STICK_R, 0, 7); c.fill(); c.stroke();
    c.globalAlpha = 0.35; c.setLineDash([5, 7]); c.beginPath(); c.arc(k.x0, k.y0, STICK_R / 2, 0, 7); c.stroke(); c.setLineDash([]);
    c.globalAlpha = 0.9; c.fillStyle = d < STICK_R / 2 ? '#a8d5a2' : CREAM; c.strokeStyle = INK;
    c.beginPath(); c.arc(k.x0 + dx * m, k.y0 + dy * m, 24, 0, 7); c.fill(); c.stroke();
    c.globalAlpha = 1;
  }

  // Jump button
  const pulse = hang ? 0.5 + 0.5 * Math.sin(t * 14) : 0;
  const jr = 47 + pulse * 8, jx = s.w - 68, jy = s.h - ins.bottom - 82 + (input.jumpHeld ? 4 : 0);
  c.globalAlpha = hang ? 1 : 0.86;
  c.fillStyle = INK; c.beginPath(); c.arc(jx, s.h - ins.bottom - 76, jr, 0, 7); c.fill();
  c.fillStyle = hang ? `rgb(255,${Math.round(130 + 80 * pulse)},60)` : '#c9352f';
  c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.arc(jx, jy, jr, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 5; c.beginPath(); c.arc(jx, jy, jr - 8, Math.PI * 1.1, Math.PI * 1.6); c.stroke();
  c.globalAlpha = 1;
  ui.text(tr('hud.jump'), jx, jy + 1, 21, { max: 80 });

  drawUse(ui, s, w, input, ins, t);
  if (w.liftPanel) drawLiftPanel(ui, s, w, ins);

  if (hang) {
    const p = r.toScreen(w.santa.x, w.santa.y);
    ui.text(w.hugged && w.mom!.loose > 0 ? tr('hud.again') : tr('hud.jumpNow'), clamp(p.x, 70, s.w - 70), Math.max(top + 120, p.y - 118 * r.scale - 24 - pulse * 6), 32 + pulse * 7, { color: GOLD });
  }

  if (msg) {
    const y = top + 118, lines = msg.split('\n');
    c.font = `800 18px sans-serif`;
    const wd = Math.min(s.w - 24, Math.max(...lines.map((l) => c.measureText(l).width)) + 56), h = 16 + lines.length * 24;
    ui.round((s.w - wd) / 2, y - 20, wd, h, 18, 'rgba(255,246,227,0.95)');
    lines.forEach((l, i) => ui.text(l, s.w / 2, y + i * 24, 18, { color: INK, stroke: null, max: wd - 24 }));
  }
}

/** Two short lines with a red edge when it is serious; `clock` adds a small clock face (1 = midnight). */
export function drawRulePill(ui: Ui, right: number, y: number, { big, small, hot, clock }: Pill) {
  const c = ui.ctx, wd = clock === null ? 96 : 132, x = right - wd;
  ui.round(x, y, wd, 50, 14, 'rgba(255,246,227,0.92)', hot ? '#c9352f' : INK, hot ? 3.5 : 2.5);
  const cx = x + wd - 48;
  ui.text(big, cx, y + 19, 19, { color: hot ? '#c9352f' : INK, stroke: null, max: 84 });
  ui.text(small, cx, y + 38, 12.5, { color: '#7a5a48', stroke: null, max: 86 });
  if (clock === null) return;
  const px = x + 22, py = y + 25;
  c.beginPath(); c.arc(px, py, 15, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
  // The last quarter of an hour of the day.
  const m = -Math.PI / 2 - (1 - clock) * (Math.PI / 2), hr = -Math.PI / 2 - (1 - clock) * 0.13;
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(hr) * 7, py + Math.sin(hr) * 7); c.stroke();
  c.strokeStyle = '#c9352f'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(m) * 12, py + Math.sin(m) * 12); c.stroke();
}

/** A small lamp for the USE button. */
function bulb(g: CanvasRenderingContext2D, on: boolean) {
  g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = 'round';
  g.beginPath(); g.arc(18, 14, 9.5, 0.75 * Math.PI, 0.25 * Math.PI); g.lineTo(23, 26); g.lineTo(13, 26); g.closePath(); g.fillStyle = on ? '#ffe27a' : '#f4efe4'; g.fill(); g.stroke();
  g.fillStyle = '#9aa0ad'; g.beginPath(); g.roundRect(13, 26, 10, 7, 2); g.fill(); g.stroke();
}

/** The house as a stack of storeys: where he is, where the tree and the way out are. */
function drawStoreys(ui: Ui, w: World, x: number, y: number, t: number) {
  const c = ui.ctx, n = w.level.storeys.length, h = 25, wd = 58, goal = w.target.storey;
  ui.round(x, y, wd, n * h + 30, 12, 'rgba(255,246,227,0.9)', INK, 2.5);
  ui.text(`${w.storey + 1} / ${n}`, x + wd / 2, y + 14, 14, { color: INK, stroke: null });
  for (let i = 0; i < n; i++) {
    const yy = y + 25 + (n - 1 - i) * h, here = i === w.storey;
    if (here) ui.round(x + 4, yy + 1, wd - 8, h - 2, 7, '#c9352f', null);
    ui.text(trData(w.level.storeys[i].name), x + 21, yy + h / 2 + 1, 13, { color: here ? CREAM : INK, stroke: null, max: 32 });
    if (i !== goal) continue;
    const k = here ? 1 : 0.85 + 0.15 * Math.sin(t * 6);
    if (w.exitOpen) { c.fillStyle = GOLD; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(x + wd - 13, yy + h / 2, 6.5 * k, 0, 7); c.fill(); c.stroke(); }
    else giftIcon(c, x + wd - 13, yy + h / 2 + 7, 0.5 * k);
  }
}

/** Second thumb button, above-left of JUMP: lit only when it would do something. */
function drawUse(ui: Ui, s: Screen, w: World, input: Input, ins: Insets, t: number) {
  const c = ui.ctx, u = w.usable, r = 34, x = s.w - 142, y = s.h - ins.bottom - 156;
  Object.assign(input.useAt, { x, y, r });
  const k = u ? 0.5 + 0.5 * Math.sin(t * 6) : 0, dy = input.useHeld ? 4 : 0;
  c.globalAlpha = u ? 1 : 0.42;
  c.fillStyle = INK; c.beginPath(); c.arc(x, y + 5, r, 0, 7); c.fill();
  c.fillStyle = u ? '#3f7d46' : '#6d6a78'; c.strokeStyle = u ? `rgba(255,${Math.round(214 + 30 * k)},${Math.round(110 + 80 * k)},1)` : INK; c.lineWidth = u ? 4 : 3;
  c.beginPath(); c.arc(x, y + dy, r, 0, 7); c.fill(); c.stroke();
  if (u) {
    if (u.kind === 'light') { const on = u.zone.lit; c.drawImage(icon(`bulb-${on}`, 36, s.dpr, (g) => bulb(g, on)), x - 18, y + dy - 28, 36, 36); }
    else if (u.kind === 'thing') c.drawImage(icon(`thing-${u.id}`, 36, s.dpr, u.icon), x - 18, y + dy - 28, 36, 36);
    else {
      const id = u.kind === 'door' ? 'use_door' : 'use_elevator';
      c.drawImage(icon(id, 36, s.dpr, (g) => art.drawButtonIcon(g, id, 36)), x - 18, y + dy - 26, 36, 36);
    }
    ui.text(tr('hud.use'), x, y + dy + 19, 14, { max: 50 });
  } else ui.text(tr('hud.use'), x, y + dy + 1, 16, { max: 56 });
  c.globalAlpha = 1;
}

/** Storey buttons, top storey first, over the thumb. Keys 1..9 count from the bottom. */
function drawLiftPanel(ui: Ui, s: Screen, w: World, ins: Insets) {
  const stops = liftStops(w).reverse(), wd = 128, h = 54, x = s.w - wd - 10, total = stops.length * (h + 6) + 14, y = s.h - ins.bottom - 204 - total;
  ui.area('lift-bg', x, y, wd, total);
  ui.card(x, y, wd, total);
  stops.forEach((p, i) => {
    const yy = y + 10 + i * (h + 6), here = p.storey === w.storey, id = here ? 'lift-close' : `lift-${p.storey}`;
    const down = ui.area(id, x + 6, yy - 3, wd - 12, h + 6);
    ui.round(x + 10, yy + (down ? 3 : 0), wd - 20, h, 14, here ? '#d9c3a3' : '#c9352f');
    ui.text(trData(w.level.storeys[p.storey].name), x + wd / 2, yy + h / 2 + 1 + (down ? 3 : 0), 23, here ? { color: INK, stroke: null } : {});
  });
}

function drawArrows(ui: Ui, s: Screen, w: World, r: Renderer, top: number, bottom: number, t: number) {
  if (w.phase !== 'play') return;
  const c = ui.ctx, m = 30;
  const edge = (wx: number, wy: number, slack: number, draw: (x: number, y: number, a: number) => void) => {
    const p = r.toScreen(wx, wy);
    if (p.x > -slack && p.x < s.w + slack && p.y > top - 40 - slack && p.y < s.h + slack) return false;
    const x = clamp(p.x, m, s.w - m), y = clamp(p.y, top + 20, s.h - bottom - 150);
    draw(x, y, Math.atan2(p.y - y, p.x - x));
    return true;
  };
  const wedge = (x: number, y: number, a: number, col: string, k: number) => {
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(27 + k * 5, 0); c.lineTo(12, -14); c.lineTo(12, 14); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill(); c.stroke();
    c.restore();
  };
  const k = 0.5 + 0.5 * Math.sin(t * 8);
  // The goal: the tree, then the fireplace.
  const hop = w.trip ? null : w.router.next(w.target);
  if (w.trip) return;
  if (hop) {
    // It is on another storey: show the stairs or the lift that lead there.
    const up = hop.to.storey > w.storey, col = w.exitOpen ? GOLD : '#7cc47f';
    const chevrons = (x: number, y: number) => {
      c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 4;
      for (const o of [-4, 4]) { const d = up ? -4 : 4; c.beginPath(); c.moveTo(x - 7, y + o - d / 2); c.lineTo(x, y + o + d / 2); c.lineTo(x + 7, y + o - d / 2); c.stroke(); }
    };
    if (edge(hop.x, hop.y, -10, (x, y, a) => { wedge(x, y, a, col, k); chevrons(x, y); })) { /* drawn at the edge */ }
    else {
      const p = r.toScreen(hop.x, hop.y), y = p.y - (hop.kind === 'lift' ? 150 : 78) * r.scale - 8 * k;
      c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(p.x, y, 17, 0, 7); c.fill(); c.stroke();
      chevrons(p.x, y);
    }
  }
  const own = w.rules?.goal, g = own ? { x0: own.x, x1: own.x, y0: own.y, y1: own.y } : w.exitOpen ? w.wayOut : w.tree, gx = (g.x0 + g.x1) / 2;
  const off = hop !== null || edge(gx, w.exitOpen ? g.y1 : (g.y0 + g.y1) / 2, -10, (x, y, a) => {
    wedge(x, y, a, w.exitOpen || own ? GOLD : '#7cc47f', k);
    if (own) ui.text('?', x, y + 1, 22, { stroke: null, color: INK }); else if (w.exitOpen) ui.text('^', x, y + 5, 24, { stroke: null, color: INK }); else giftIcon(c, x, y + 10, 0.85);
  });
  if (!off && (w.exitOpen || own)) {
    const p = r.toScreen(gx, g.y1);
    const y = p.y - 116 * r.scale - 10 * k;
    c.fillStyle = GOLD; c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(p.x, y + 26); c.lineTo(p.x - 18, y + 4); c.lineTo(p.x - 7, y + 4); c.lineTo(p.x - 7, y - 16); c.lineTo(p.x + 7, y - 16); c.lineTo(p.x + 7, y + 4); c.lineTo(p.x + 18, y + 4); c.closePath(); c.fill(); c.stroke();
  }
  // Hunting dogs you cannot see.
  for (const d of w.dogs) if (d.hunting && d.state !== 'latched') {
    edge(d.x, d.y, -4, (x, y, a) => { wedge(x, y, a, '#ff6b4a', k); ui.text('!', x, y + 1, 22); });
  }
  for (const d of w.held ? [] : w.rules?.bodies ?? []) if (d.hunting) edge(d.x, d.y - 20, -4, (x, y, a) => { wedge(x, y, a, '#ff6b4a', k); ui.text('!', x, y + 1, 22); });
  const mum = w.momHere;
  if (mum?.hunting && mum.state !== 'hug') edge(mum.x, mum.y - 40, -4, (x, y, a) => {
    wedge(x, y, a, '#ff8fc0', k);
    c.fillStyle = '#c2185b'; c.beginPath(); c.moveTo(x, y + 8); c.bezierCurveTo(x - 15, y - 3, x - 6, y - 12, x, y - 4); c.bezierCurveTo(x + 6, y - 12, x + 15, y - 3, x, y + 8); c.fill();
  });
}
