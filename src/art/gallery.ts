// Dev-only art gallery: /art-gallery.html?s=santa|dogs|furn|floor|misc|scene-title|scene-rooftop|scene-gameover|scene-win&t=1.3&c=usa
import { CLOTHING, COUNTRY_ORDER, TILE, type BreedId, type ClothingId, type CountryId, type DogAnim, type FurnitureKind, type LatchSpot, type LevelDef, type SantaAnim, type SantaPose } from '../types';
import { art } from './index';

const q = new URLSearchParams(location.search);
const section = q.get('s') ?? 'santa';
const fixedT = q.has('t') ? Number(q.get('t')) : null;
const country = (q.get('c') ?? 'usa') as CountryId;
const cv = document.getElementById('c') as HTMLCanvasElement;
const ctx = cv.getContext('2d')!;
const DPR = window.devicePixelRatio || 1;
const Z = 2; // css px per world unit

function size(w: number, h: number) { cv.width = w * DPR; cv.height = h * DPR; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
function label(s: string, x: number, y: number) { ctx.fillStyle = '#cfc8ff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(s, x, y); }
const wear = (...lost: ClothingId[]) => Object.fromEntries(CLOTHING.map((c) => [c, !lost.includes(c)])) as Record<ClothingId, boolean>;
const sp = (o: Partial<SantaPose>): SantaPose => ({ anim: 'idle', animT: 0, facing: 1, away: false, speed: 1, z: 0, wearing: wear(), sack: false, boosted: false, invulnerable: false, ...o });
function at(x: number, y: number, f: () => void, z = Z) { ctx.save(); ctx.translate(x, y); ctx.scale(z, z); f(); ctx.restore(); }
function bg(w: number, h: number) { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#b08152'; ctx.fillRect(0, 0, w, h); }

const BREEDS: BreedId[] = ['yorkie', 'chihuahua', 'shiba', 'spitz', 'lapphund', 'bulldog', 'labrador', 'akita', 'ridgeback', 'bernese', 'stbernard'];
const DANIMS: DogAnim[] = ['sleep', 'idle', 'walk', 'run', 'bark', 'lunge', 'tumble', 'eat', 'tug'];
const SANIMS: SantaAnim[] = ['idle', 'walk', 'jump', 'hurt', 'place', 'climb', 'cheer', 'shame'];
const KINDS: FurnitureKind[] = ['fireplace', 'tree', 'sofa', 'armchair', 'table', 'coffeetable', 'bed', 'bookshelf', 'cabinet', 'kitchen', 'plant', 'dogbed', 'toybox', 'lamp', 'special'];
const FOOT: Record<string, [number, number]> = { fireplace: [2, 1], tree: [2, 2], sofa: [3, 1], armchair: [1, 1], table: [2, 2], coffeetable: [2, 1], bed: [2, 3], bookshelf: [2, 1], cabinet: [1, 1], kitchen: [3, 1], plant: [1, 1], dogbed: [1, 1], toybox: [1, 1], lamp: [1, 1], special: [2, 1] };

function santa(t: number) {
  const W = 1180, H = 1150; size(W, H); bg(W, H);
  SANIMS.forEach((a, i) => {
    const x = 80 + i * 140;
    at(x, 230, () => { art.drawShadow(ctx, 24, a === 'jump' ? 26 : 0); art.drawSanta(ctx, sp({ anim: a, animT: t, z: a === 'jump' ? 26 : 0, sack: i < 3 })); });
    label(a, x, 250);
    at(x, 470, () => { art.drawShadow(ctx, 24, 0); art.drawSanta(ctx, sp({ anim: a, animT: t + 0.13, wearing: wear('hat', 'beard', 'coat', 'gloves', 'boots', 'trousers'), z: a === 'jump' ? 26 : 0 })); });
  });
  const states: ClothingId[][] = [[], ['hat'], ['beard'], ['coat'], ['gloves', 'boots'], ['trousers'], ['hat', 'coat'], ['beard', 'trousers', 'boots']];
  states.forEach((lost, i) => {
    const x = 80 + i * 140;
    at(x, 700, () => { art.drawShadow(ctx, 24, 0); art.drawSanta(ctx, sp({ anim: 'walk', animT: t + i * 0.07, wearing: wear(...lost), facing: i % 2 ? -1 : 1, sack: i % 3 === 0 })); });
    label('lost: ' + (lost.join(',') || '-'), x, 720);
    at(x, 930, () => { art.drawShadow(ctx, 24, 0); art.drawSanta(ctx, sp({ anim: 'walk', animT: t + i * 0.07, wearing: wear(...lost), away: true, sack: i % 2 === 0, boosted: i === 3, facing: i % 2 ? -1 : 1 })); });
  });
  label('away view', 80, 950);
  const spots: LatchSpot[] = ['beard', 'hat', 'coat', 'glove', 'boot', 'trousers'];
  spots.forEach((s, i) => {
    const x = 90 + i * 180, f = i % 2 ? -1 : 1 as -1 | 1;
    at(x, 1120, () => {
      art.drawShadow(ctx, 24, 0); art.drawSanta(ctx, sp({ anim: 'walk', animT: t, facing: f }));
      art.drawDog(ctx, { breed: i === 2 ? 'bernese' : i === 4 ? 'chihuahua' : 'yorkie', anim: 'latched', animT: t, facing: f, away: false, z: 0, latchSpot: s });
    }, 1.6);
    label('latched: ' + s, x, 1140);
  });
}

function dogs(t: number) {
  const z = Number(q.get('z') ?? 1.6), list = q.has('b') ? (q.get('b')!.split(',') as BreedId[]) : BREEDS;
  const cw = 76 * z, rh = 76 * z;
  const W = cw * 10 + 40, H = rh * list.length + 40; size(W, H); bg(W, H);
  list.forEach((b, r) => {
    const y = rh * (r + 1) - 6;
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(b, 6, y - rh + 30);
    DANIMS.forEach((a, i) => {
      const x = cw * (i + 0.6);
      at(x, y, () => { const zz = a === 'tumble' ? 14 : 0; art.drawShadow(ctx, 14, zz); art.drawDog(ctx, { breed: b, anim: a, animT: t + i * 0.11, facing: 1, away: false, z: zz, bubble: a === 'sleep' ? 'sleep' : a === 'bark' ? 'alert' : undefined, carrying: a === 'walk' ? 'hat' : a === 'idle' && r % 2 ? 'boots' : undefined }); }, z);
      if (r === 0) label(a, x, 16);
    });
    at(cw * 9.6, y, () => { art.drawShadow(ctx, 14, 0); art.drawDog(ctx, { breed: b, anim: 'run', animT: t, facing: -1, away: true, z: 0, bubble: 'confused' }); }, z);
    if (r === 0) label('run away/left', cw * 9.6, 16);
  });
}

function furn(t: number) {
  const cols = COUNTRY_ORDER; const W = 5 * 440 + 20, H = 1560; size(W, H); bg(W, H);
  cols.forEach((c, ci) => {
    let x = 20 + ci * 440, y = 150; label(c, x + 200, 14);
    let rowH = 0, cx = x;
    KINDS.forEach((k) => {
      const [fw, fh] = FOOT[k];
      if (cx + fw * TILE * 1.0 > x + 420) { cx = x; y += rowH + 96; rowH = 0; }
      ctx.save(); ctx.translate(cx, y);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.strokeRect(0, 0, fw * TILE, fh * TILE);
      art.drawFurniture(ctx, { kind: k, tx: 0, ty: 0, w: fw, h: fh, variant: ci }, c, t);
      ctx.restore();
      cx += fw * TILE + 12; rowH = Math.max(rowH, fh * TILE);
    });
  });
}

function floorLevel(c: CountryId): LevelDef {
  return {
    id: c + '-g', country: c, house: 1, name: 'Gallery',
    grid: [
      '##############',
      '#......#,,,,,#',
      '#......D,,,,,#',
      '#......#,,,,,#',
      '#......###D###',
      '#......#_____#',
      '#......D_____#',
      '##############',
    ],
    floors: { '.': c === 'japan' ? 'tatami' : 'wood', ',': 'carpet', '_': c === 'switzerland' ? 'stone' : 'tile' },
    furniture: [
      { kind: 'fireplace', tx: 2, ty: 1, w: 2, h: 1 }, { kind: 'rug', tx: 2, ty: 3, w: 3, h: 2 }, { kind: 'tree', tx: 4, ty: 5, w: 2, h: 2 },
      { kind: 'sofa', tx: 1, ty: 5, w: 3, h: 1 }, { kind: 'lamp', tx: 5, ty: 1, w: 1, h: 1 }, { kind: 'bed', tx: 11, ty: 1, w: 2, h: 3 },
      { kind: 'kitchen', tx: 9, ty: 5, w: 3, h: 1 }, { kind: 'rug', tx: 8, ty: 2, w: 2, h: 1 }, { kind: 'dogbed', tx: 1, ty: 3, w: 1, h: 1 },
    ],
    dogs: [], pickups: [], gifts: 2,
  };
}
function floor(t: number) {
  const lv = floorLevel(country), S = 2;
  const cols = lv.grid[0].length, rows = lv.grid.length;
  const W = cols * TILE * S / 2 + 20, H = rows * TILE * S / 2 + 80; size(W, H);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#141028'; ctx.fillRect(0, 0, W, H);
  const fl = art.renderFloor(lv, 2);
  ctx.translate(10, 70);
  ctx.drawImage(fl as HTMLCanvasElement, 0, 0, cols * TILE, rows * TILE);
  type Item = { y: number; f: () => void };
  const items: Item[] = [];
  const wall = (x: number, y: number) => (lv.grid[y]?.[x] ?? ' ') === '#';
  for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) if (wall(tx, ty)) items.push({ y: (ty + 1) * TILE, f: () => { ctx.save(); ctx.translate(tx * TILE, ty * TILE); art.drawWall(ctx, lv.country, tx, ty, { n: wall(tx, ty - 1), e: wall(tx + 1, ty), s: wall(tx, ty + 1), w: wall(tx - 1, ty) }); ctx.restore(); } });
  for (const f of lv.furniture) items.push({ y: (f.ty + f.h) * TILE - 1, f: () => { ctx.save(); ctx.translate(f.tx * TILE, f.ty * TILE); art.drawFurniture(ctx, f, lv.country, t); ctx.restore(); } });
  const ch = (x: number, y: number, f: () => void) => items.push({ y, f: () => { ctx.save(); ctx.translate(x, y); f(); ctx.restore(); } });
  ch(300, 250, () => { art.drawShadow(ctx, 24, 0); art.drawSanta(ctx, sp({ anim: 'walk', animT: t, sack: true })); art.drawDog(ctx, { breed: 'yorkie', anim: 'latched', animT: t, facing: 1, away: false, z: 0, latchSpot: 'beard' }); });
  ch(200, 290, () => { art.drawShadow(ctx, 12, 0); art.drawDog(ctx, { breed: 'yorkie', anim: 'run', animT: t, facing: 1, away: false, z: 0 }); });
  ch(100, 235, () => { art.drawShadow(ctx, 22, 0); art.drawDog(ctx, { breed: 'bulldog', anim: 'sleep', animT: t, facing: 1, away: false, z: 0, bubble: 'sleep' }); });
  ch(600, 230, () => { art.drawShadow(ctx, 30, 0); art.drawDog(ctx, { breed: 'bernese', anim: 'bark', animT: t, facing: -1, away: false, z: 0, bubble: 'alert' }); });
  ch(560, 400, () => { art.drawShadow(ctx, 22, 0); art.drawDog(ctx, { breed: country === 'japan' ? 'shiba' : country === 'vietnam' ? 'ridgeback' : 'labrador', anim: 'walk', animT: t, facing: 1, away: false, z: 0 }); });
  ch(720, 420, () => art.drawPickup(ctx, 'cookie', t));
  ch(400, 150, () => art.drawPickup(ctx, 'hat', t));
  ch(250, 440, () => art.drawGift(ctx, 0)); ch(275, 452, () => art.drawGift(ctx, 1)); ch(232, 456, () => art.drawGift(ctx, 2));
  ch(420, 330, () => art.drawClothing(ctx, 'beard', 0.5));
  items.sort((a, b) => a.y - b.y).forEach((i) => i.f());
  // night ambience preview
  const amb = art.ambience(lv.country);
  ctx.fillStyle = amb.darkness; ctx.globalAlpha = 0.6; ctx.fillRect(0, -70, cols * TILE, rows * TILE + 70); ctx.globalAlpha = 1;
}

function misc(t: number) {
  const W = 900, H = 520; size(W, H); bg(W, H);
  CLOTHING.forEach((c, i) => {
    at(70 + i * 130, 90, () => art.drawPickup(ctx, c, t + i)); label('pickup ' + c, 70 + i * 130, 120);
    at(70 + i * 130, 190, () => art.drawClothing(ctx, c, i * 0.4)); 
    ctx.save(); ctx.translate(40 + i * 130, 240); ctx.fillStyle = '#1b2040'; ctx.fillRect(-4, -4, 108, 56); art.drawClothingIcon(ctx, c, true, 48); ctx.translate(52, 0); art.drawClothingIcon(ctx, c, false, 48); ctx.restore();
  });
  at(70, 380, () => art.drawPickup(ctx, 'cookie', t)); label('cookie', 70, 410);
  for (let i = 0; i < 6; i++) at(200 + i * 70, 390, () => art.drawGift(ctx, i));
  COUNTRY_ORDER.forEach((c, i) => { ctx.save(); ctx.translate(60 + i * 90, 440); art.drawCountryBadge(ctx, c, 64); ctx.restore(); });
  ctx.save(); ctx.translate(620, 440); ctx.fillStyle = '#1b2040'; ctx.fillRect(-6, -6, 240, 44); CLOTHING.forEach((c, i) => { ctx.save(); ctx.translate(i * 38, 0); art.drawClothingIcon(ctx, c, i !== 1 && i !== 4, 32); ctx.restore(); }); ctx.restore();
}

function scene(name: 'title' | 'rooftop' | 'gameover' | 'win', t: number) {
  const W = 390, H = 844; size(W, H); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  art.drawScene(ctx, name, W, H, t, { country, p: q.has('p') ? Number(q.get('p')) : 0, wearing: name === 'rooftop' ? wear('hat') : undefined });
}

function frame(t: number) {
  if (section === 'santa') santa(t);
  else if (section === 'dogs') dogs(t);
  else if (section === 'furn') furn(t);
  else if (section === 'floor') floor(t);
  else if (section === 'misc') misc(t);
  else if (section.startsWith('scene-')) scene(section.slice(6) as 'title', t);
}
if (fixedT !== null) { frame(fixedT); (window as unknown as { ready: boolean }).ready = true; }
else { const t0 = performance.now(); const loop = () => { frame((performance.now() - t0) / 1000); requestAnimationFrame(loop); }; loop(); }
