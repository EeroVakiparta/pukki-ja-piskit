// Full-screen page that introduces a new breed. Every claim on it is read from the
// numbers in config.ts, so the page cannot promise something the dog does not do.
import { PLATFORM_Z, type BreedId, type ClothingId, type CountryId, type DogPose, type SantaPose } from '../types';
import { art } from '../art';
import { put } from '../levels/helpers';
import { BREEDS, BULLDOG, DOOR, LEAPERS, PERCH, SANTA } from './config';
import type { Insets } from './hud';
import type { Screen } from './render';
import { CREAM, GOLD, GREEN, INK, RED, type Ui } from './ui';
import { clamp, smooth } from './util';

const FROM: Record<BreedId, string> = {
  yorkie: 'England', chihuahua: 'Mexico', labrador: 'Canada and Britain', bulldog: 'England', lapphund: 'Finnish Lapland', spitz: 'Finland',
  bernese: 'Switzerland', stbernard: 'the Swiss Alps', shiba: 'Japan', akita: 'Japan', ridgeback: 'Phu Quoc, Vietnam',
};
const ALL: Record<ClothingId, boolean> = { hat: true, beard: true, coat: true, gloves: true, boots: true, trousers: true };

type Ctx = CanvasRenderingContext2D;
interface Panel { title: string; text: string; draw: (c: Ctx, t: number) => void; zoom?: number }

// Little pictures: world units, floor at y = 0, about 190 wide, characters stand near x = 0.
function dog(c: Ctx, breed: BreedId, x: number, y: number, p: Partial<DogPose>) {
  c.save(); c.translate(x, y); art.drawDog(c, { breed, anim: 'idle', animT: 0, facing: 1, away: false, z: 0, ...p }); c.restore();
}
function santa(c: Ctx, x: number, y: number, p: Partial<SantaPose>, wearing = ALL) {
  c.save(); c.translate(x, y); art.drawSanta(c, { anim: 'idle', animT: 0, facing: 1, away: false, speed: 1, z: 0, wearing, sack: false, boosted: false, invulnerable: false, ...p }); c.restore();
}
function chair(c: Ctx, x: number, y: number, t: number) { c.save(); c.translate(x, y); art.drawFurniture(c, put('armchair', 0, 0), 'usa', t); c.restore(); }
const cycle = (t: number, n: number) => t % n;
const sec = (v: number) => `${Math.round(v * 10) / 10} s`;

function hangs(c: Ctx, b: BreedId, t: number) {
  const q = cycle(t, 2.8), k = clamp((q - 1.8) / SANTA.jumpTime, 0, 1), z = q > 1.8 ? 4 * SANTA.jumpHeight * k * (1 - k) : 0;
  santa(c, -20, 0, { anim: z > 0 ? 'jump' : 'walk', animT: q, z });
  if (q < 1.8) dog(c, b, -20, 0.5, { anim: 'latched', animT: q, latchSpot: 'coat' });
  else { const f = clamp((q - 1.8) / 0.6, 0, 1); dog(c, b, -20 + 82 * smooth(f), 2, { anim: 'tumble', animT: q - 1.8, z: 30 * 4 * f * (1 - f), bubble: f >= 1 ? 'confused' : undefined }); }
}
function drags(c: Ctx, b: BreedId, t: number) {
  const pull = Math.sin(t * 5) * 3;
  santa(c, 28 + pull, 0, { anim: 'walk', animT: t * 0.5 });
  dog(c, b, -26 + pull * 0.4, 3, { anim: 'tug', animT: t, carrying: 'coat' });
}
function bites(c: Ctx, b: BreedId, t: number) {
  const q = cycle(t, 3), hit = q > 0.75, wear = hit ? { ...ALL, hat: false } : ALL;
  santa(c, -46, 0, { anim: hit && q < 1.3 ? 'hurt' : 'idle', animT: q }, wear);
  if (q < 0.45) dog(c, b, 52, 3, { anim: 'bark', animT: q, facing: -1, bubble: 'alert' });
  else if (!hit) dog(c, b, 52 - 66 * ((q - 0.45) / 0.3), 3, { anim: 'lunge', animT: q, facing: -1, z: 12 });
  else dog(c, b, -10 + (q - 0.75) * 75, 3, { anim: 'run', animT: q, facing: 1, carrying: 'hat' });
}
function yaps(c: Ctx, b: BreedId, t: number) {
  const x = Math.sin(t * 1.1) * 14;
  santa(c, -58 + x, 0, { anim: 'walk', animT: t * 0.6, facing: x > 0 ? 1 : -1 });
  dog(c, b, 44 + x, 3, { anim: 'bark', animT: t, facing: -1, z: Math.abs(Math.sin(t * 8)) * 7 });
}
function atDoor(c: Ctx, b: BreedId, country: CountryId, t: number, need: number | null) {
  // One failed try, then the lucky one.
  const q = need ? cycle(t, need + 1.8) : t, open = need ? clamp((q - need) / 0.2, 0, 1) : 0, oops = need ? clamp(1 - Math.abs(q - need + DOOR.tryEvery - 0.3) / 0.3, 0, 1) : 0;
  c.save(); c.translate(-32, -58); art.drawDoor(c, country, 'h', open, open ? 0 : need ? oops : 0.5 + 0.5 * Math.sin(t * 9)); c.restore();
  if (need) dog(c, b, 0, open < 1 ? 12 : 12 - Math.min(50, (q - need - 0.2) * 90), { anim: open < 1 ? 'bark' : 'run', animT: q, away: true, bubble: oops ? 'confused' : open < 1 ? 'alert' : undefined });
  else { dog(c, b, 30, 14, { anim: 'bark', animT: t, facing: -1, bubble: 'confused' }); santa(c, -66, 6, { anim: 'cheer', animT: t }); }
}
function onChair(c: Ctx, b: BreedId, t: number) {
  const q = cycle(t, PERCH.safe + 1.6), up = q > PERCH.safe, k = clamp((q - PERCH.safe) / 1, 0, 1);
  chair(c, -62, -46, t);
  santa(c, -30, -14, { anim: up ? 'hurt' : 'idle', animT: q, z: PLATFORM_Z });
  dog(c, b, 46 - 22 * k, 6, { anim: 'bark', animT: q, facing: -1, z: Math.abs(Math.sin(q * 7)) * 9 + k * 16, bubble: up ? 'alert' : 'confused' });
}

/** The one thing this breed does that others do not. */
function special(b: BreedId): Panel | null {
  const B = BREEDS[b];
  switch (b) {
    case 'chihuahua': return { title: 'Calls every dog in earshot', text: 'Sleepers wake up, the others come running.', draw: (c, t) => {
      const q = cycle(t, 3.4), k = smooth((q - 1.4) / 1);
      for (let i = 0; i < 2; i++) { const r = (t * 1.3 + i / 2) % 1; c.strokeStyle = `rgba(255,150,60,${1 - r})`; c.lineWidth = 5; c.beginPath(); c.ellipse(-56, -8, 24 + 120 * r, 12 + 54 * r, 0, 0, 7); c.stroke(); }
      dog(c, b, -56, 2, { anim: 'bark', animT: t, z: Math.abs(Math.sin(t * 8)) * 6 });
      dog(c, 'yorkie', 92 - 66 * k, 6, { anim: k > 0 && k < 1 ? 'run' : 'bark', animT: q, facing: -1, bubble: 'alert' });
      dog(c, 'bulldog', 62 - 40 * smooth((q - 2) / 1), -14, { anim: q < 1.8 ? 'sleep' : 'run', animT: q, facing: -1, bubble: q < 1.8 ? 'sleep' : undefined });
    } };
    case 'labrador': return { title: 'Loves cookies', text: 'Finds a cookie, forgets all about you.', draw: (c, t) => {
      const q = cycle(t, 3.6), k = smooth(q / 1);
      if (q < 1.9) { c.save(); c.translate(46, 0); art.drawPickup(c, 'cookie', t); c.restore(); }
      dog(c, b, -56 + 72 * k, 3, { anim: k < 1 ? 'run' : 'eat', animT: q });
    } };
    case 'bulldog': return { title: 'Tires quickly', text: `Runs ${sec(BULLDOG.burst)}, then rests ${sec(BULLDOG.rest)}. Sleeps deeply.`, draw: (c, t) => {
      const T = BULLDOG.burst, q = cycle(t, T + BULLDOG.rest), run = q < T;
      dog(c, b, run ? -80 + 110 * (q / T) : 30, 3, { anim: run ? 'run' : 'idle', animT: q });
      if (!run) for (let i = 0; i < 3; i++) { const k = (q * 1.6 + i / 3) % 1; c.globalAlpha = 1 - k; c.fillStyle = '#fff'; c.beginPath(); c.arc(62 + k * 18, -34 - k * 12, 4 + k * 5, 0, 7); c.fill(); c.globalAlpha = 1; }
    } };
    case 'lapphund': return { title: 'Howls the house awake', text: 'Its howl wakes every dog in the room.', draw: (c, t) => {
      const q = cycle(t, 3);
      if (q > 0.5 && q < 1.6) { const k = (q - 0.5) / 1.1; c.strokeStyle = `rgba(255,190,80,${1 - k})`; c.lineWidth = 5; c.beginPath(); c.ellipse(-44, -8, 30 + 110 * k, 16 + 50 * k, 0, 0, 7); c.stroke(); }
      dog(c, b, -44, 2, { anim: q > 0.5 && q < 1.8 ? 'bark' : 'idle', animT: q });
      dog(c, 'yorkie', 52, 4, { anim: q < 1.2 ? 'sleep' : 'bark', animT: q, facing: -1, bubble: q < 1.2 ? 'sleep' : 'alert' });
    } };
    case 'spitz': return { title: 'Runs in zig-zags', text: 'Hard to read. Watch for the moment it stops.', draw: (c, t) => {
      const q = cycle(t, 2.6) / 2.6, at = (k: number) => ({ x: -84 + 168 * k, y: -6 + Math.sin(k * 16) * 17 });
      c.strokeStyle = 'rgba(201,53,47,0.5)'; c.lineWidth = 4; c.setLineDash([7, 8]); c.beginPath(); for (let k = 0; k < q; k += 0.02) c.lineTo(at(k).x, at(k).y); c.stroke(); c.setLineDash([]);
      dog(c, b, at(q).x, at(q).y, { anim: 'run', animT: t });
    } };
    case 'shiba': return { title: 'Strikes from afar', text: `Waits, then leaps ${Math.round((B.lungeV * B.lungeT) / 64)} tiles in one go. Jump!`, draw: (c, t) => {
      const q = cycle(t, 2.4), k = clamp((q - 1.3) / B.lungeT, 0, 1);
      c.fillStyle = `rgba(255,90,60,${k > 0 ? 0 : 0.35 * clamp(q - 0.4, 0, 1)})`; c.fillRect(-62, -10, 150, 18);
      dog(c, b, -64 + 128 * k, 3, { anim: q < 1.3 ? 'idle' : k < 1 ? 'lunge' : 'idle', animT: q, z: 60 * k * (1 - k), bubble: q > 0.6 && q < 1.3 ? 'alert' : undefined });
    } };
    case 'akita': return { title: 'Guards its spot', text: 'Will not follow you far. Lure it away.', draw: (c, t) => {
      const x = Math.sin(t * 1.3) * 34;
      c.strokeStyle = 'rgba(201,53,47,0.55)'; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.ellipse(-22, -4, 66, 26, 0, 0, 7); c.stroke(); c.setLineDash([]);
      c.save(); c.translate(-22, -14); art.drawGift(c, 0); c.restore();
      dog(c, b, -22 + x, 6, { anim: 'walk', animT: t, facing: Math.cos(t * 1.3) > 0 ? 1 : -1 }); santa(c, 74, 4, { facing: -1, animT: t });
    } };
    case 'ridgeback': return LEAPERS.has(b) ? { zoom: 0.55, title: 'Leaps on furniture', text: 'Standing on a chair does not save you from this one.', draw: (c, t) => {
      const q = cycle(t, 2.4), k = clamp((q - 0.9) / 0.4, 0, 1);
      chair(c, 6, -46, t); dog(c, b, -62 + 100 * k, k > 0.5 ? -12 : 3, { anim: k > 0 && k < 1 ? 'lunge' : 'bark', animT: q, z: PLATFORM_Z * k + 70 * k * (1 - k), bubble: k ? undefined : 'alert' });
    } } : null;
    case 'bernese': case 'stbernard': {
      if (B.run >= SANTA.run) return null;
      const r = B.run / SANTA.run, wide = B.pad > 10;
      return { title: 'You can outrun it', text: wide ? 'Slow, but its bite reaches wide.' : `Only ${Math.round(r * 100)} % of your speed.`, draw: (c, t) => {
        const q = cycle(t, 2.2) / 2.2; santa(c, -50 + 130 * q, 0, { anim: 'walk', animT: t });
        dog(c, b, -92 + 130 * q * r, 4, { anim: 'run', animT: t * r });
      } };
    }
    default: return null;
  }
}

/** Three panels: how it attacks, its trick (or the furniture), and doors. */
function panels(b: BreedId, country: CountryId): Panel[] {
  const B = BREEDS[b], need = B.opensDoors ? (B.firstTry ?? DOOR.firstTry) + DOOR.tryEvery : null, out: Panel[] = [];
  if (B.attack === 'bark') out.push({ title: 'All bark, no bite', text: 'It never touches you. It keeps its distance and yaps.', draw: (c, t) => yaps(c, b, t) });
  else if (B.attack === 'latch') out.push(B.size === 'small'
    ? { title: 'Hangs on!', text: 'JUMP to shake it off, or it rips a piece away.', draw: (c, t) => hangs(c, b, t) }
    : { title: 'Grabs and drags', text: 'Heavy as an anchor. JUMP to get loose.', draw: (c, t) => drags(c, b, t) });
  else out.push({ title: 'Bites and runs', text: 'Jump over the leap, or it takes a piece of clothing.', draw: (c, t) => bites(c, b, t) });
  out.push(special(b) ?? { title: 'Too small for the sofa...', text: `...for ${sec(PERCH.safe)}. Then it scrambles up!`, zoom: 0.5, draw: (c, t) => onChair(c, b, t) });
  out.push(need
    ? { title: 'Opens doors', text: `Paws at it: ${Math.round(DOOR.tryChance * 100)} % each second.`, draw: (c, t) => atDoor(c, b, country, t, need) }
    : { title: 'Stopped by doors', text: B.attack === 'bark' ? 'Shut one between you and it goes quiet.' : 'Shut the door behind you!', draw: (c, t) => atDoor(c, b, country, t, need) });
  return out;
}

function bars(ui: Ui, b: BreedId, x: number, y: number, w: number) {
  const B = BREEDS[b], c = ui.ctx, all = Object.values(BREEDS), top = (f: (q: typeof B) => number) => Math.max(...all.map(f));
  const fast = Math.max(SANTA.run, top((q) => q.run)) * 1.05, cw = w / 3;
  const row: Array<[string, number, string]> = [['Speed', B.run / fast, '#e0703a'], ['Eyes', B.see / top((q) => q.see), '#3f7fb5'], ['Ears', B.hear / top((q) => q.hear), '#8a5bb0']];
  row.forEach(([name, k, col], i) => {
    const bx = x + i * cw + 8, bw = cw - 16;
    ui.text(name, bx, y, 15, { color: INK, stroke: null, align: 'left' });
    ui.round(bx, y + 11, bw, 14, 7, '#e3cfae', INK, 2);
    ui.round(bx + 1, y + 12, Math.max(12, (bw - 2) * k), 12, 6, col, null);
    if (i) return;
    // Santa's own running speed, for comparison.
    const m = bx + bw * (SANTA.run / fast);
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(m, y + 7); c.lineTo(m, y + 29); c.stroke();
    ui.text('you', m, y - 1, 12, { color: '#7a5a48', stroke: null });
  });
}

/** `t` = seconds on this page. */
export function drawDogIntro(ui: Ui, s: Screen, b: BreedId, country: CountryId, page: number, pages: number, t: number, ins: Insets) {
  const c = ui.ctx, B = BREEDS[b];
  const bg = c.createLinearGradient(0, 0, 0, s.h); bg.addColorStop(0, '#1b2450'); bg.addColorStop(1, '#40306a');
  c.fillStyle = bg; c.fillRect(0, 0, s.w, s.h);
  c.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 40; i++) { const y = ((i * 97.3 + t * (14 + (i % 5) * 5)) % (s.h + 20)) - 10; c.beginPath(); c.arc((i * 61.7 + Math.sin(t + i) * 12) % s.w, y, 1.3 + (i % 3) * 0.7, 0, 7); c.fill(); }

  // Drawn on a 390 x 740 sheet that is scaled to fit the phone.
  const W = 390, H = 740, k = Math.min(s.w / W, (s.h - ins.top - ins.bottom - 12) / H);
  c.save(); c.translate((s.w - W * k) / 2, ins.top + 6 + Math.max(0, (s.h - ins.top - ins.bottom - 12 - H * k) / 2)); c.scale(k, k);
  const pop = 1 - (1 - smooth(t / 0.35)) * 0.12;
  c.translate(W / 2, H / 2); c.scale(pop, pop); c.translate(-W / 2, -H / 2);

  ui.text('New dog!', W / 2, 24, 22, { color: GOLD });
  if (pages > 1) ui.text(`${page + 1} / ${pages}`, W - 34, 24, 16);
  ui.text(B.label, W / 2, 58, 34, { max: W - 30 });
  ui.text(`From ${FROM[b]}`, W / 2, 86, 16, { color: '#ffe9c4', max: W - 30 });

  // The stage: walks in, barks, attacks.
  const gy = 246;
  c.save(); c.beginPath(); c.roundRect(14, 104, W - 28, 164, 20); c.fillStyle = '#7d5638'; c.fill(); c.clip();
  c.fillStyle = '#c98f56'; c.fillRect(0, 196, W, 90);
  c.strokeStyle = 'rgba(90,52,28,0.35)'; c.lineWidth = 2; for (let y = 210; y < 270; y += 17) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  const glow = c.createRadialGradient(W / 2, 190, 10, W / 2, 190, 190); glow.addColorStop(0, 'rgba(255,220,140,0.55)'); glow.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = glow; c.fillRect(0, 100, W, 180);
  const q = cycle(t, 7), sc = B.size === 'small' ? 3 : B.size === 'medium' ? 2.4 : 2.1;
  c.translate(W / 2, gy);
  if (q < 1.6) { c.scale(sc, sc); dog(c, b, (-150 + 150 * smooth(q / 1.6)) / sc * 1.2, 0, { anim: 'walk', animT: q }); }
  else if (q < 3.6) { c.scale(sc, sc); dog(c, b, 0, 0, { anim: 'bark', animT: q - 1.6 }); }
  else { c.scale(1.08, 1.08); (B.attack === 'bark' ? yaps : B.attack === 'bite' ? bites : B.size === 'small' ? hangs : drags)(c, b, q - 3.6); }
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(14, 104, W - 28, 164, 20); c.stroke();

  ui.card(14, 280, W - 28, 52);
  bars(ui, b, 20, 296, W - 40);

  panels(b, country).forEach((p, i) => {
    const y = 344 + i * 112, a = smooth((t - 0.15 - i * 0.12) / 0.3);
    c.save(); c.globalAlpha = a; c.translate((1 - a) * 40, 0);
    ui.card(14, y, W - 28, 102);
    c.save(); c.beginPath(); c.roundRect(22, y + 8, 146, 86, 12); c.fillStyle = '#e8c593'; c.fill(); c.clip();
    c.fillStyle = '#d3a468'; c.fillRect(22, y + 56, 146, 40);
    c.translate(95, y + 80); const z = p.zoom ?? 0.6; c.scale(z, z); p.draw(c, t + i * 0.4); c.restore();
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.roundRect(22, y + 8, 146, 86, 12); c.stroke();
    ui.text(p.title, 180, y + 25, 18, { color: i === 2 && !B.opensDoors ? GREEN : RED, stroke: null, align: 'left', max: 188 });
    wrap(ui, p.text, 180, y + 48, 14.5, 188);
    c.restore();
  });
  if (t > 0.5) { c.globalAlpha = 0.65 + 0.35 * Math.sin(t * 5); ui.text(page + 1 < pages ? 'Tap for the next dog' : 'Tap to go on', W / 2, 710, 22, { color: CREAM }); c.globalAlpha = 1; }
  c.restore();
}

function wrap(ui: Ui, text: string, x: number, y: number, size: number, w: number) {
  ui.text('', x, y, size, { weight: 600, stroke: null });
  let line = '', yy = y;
  const out = () => { ui.text(line, x, yy, size, { color: INK, stroke: null, align: 'left', weight: 600 }); yy += size * 1.25; };
  for (const word of text.split(' ')) { const n = line ? `${line} ${word}` : word; if (line && ui.ctx.measureText(n).width > w) { out(); line = word; } else line = n; }
  out();
}
