// Dev-only art gallery: /art-gallery.html?s=santa|dogs|furn|floor|misc|scene-title|scene-rooftop|scene-gameover|scene-win&t=1.3&c=usa
import { CLOTHING, COUNTRY_ORDER, TILE, type BreedId, type ClothingId, type CountryId, type DogAnim, type EntryStyle, type FurnitureKind, type FurnitureDef, type LatchSpot, type LevelDef, type MomPose, type StoreyDef, type SantaAnim, type SantaPose, type CritterPose, type HerderPose, type TrapKind, type CreatureKind, type CreaturePose } from '../types';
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

type F = { kind: FurnitureKind; w: number; h: number; variant?: number; label?: string };
function grid(list: F[], cols: readonly CountryId[], colW: number, H: number, t: number, extra?: (f: F, c: CountryId, W: number, D: number) => void) {
  const W = cols.length * colW + 20; size(W, H); bg(W, H);
  cols.forEach((c, ci) => {
    const x = 20 + ci * colW; let y = 150, rowH = 0, cx = x; label(c, x + colW / 2 - 10, 14);
    list.forEach((f) => {
      if (cx + f.w * TILE > x + colW - 16) { cx = x; y += rowH + 150; rowH = 0; }
      ctx.save(); ctx.translate(cx, y);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.strokeRect(0, 0, f.w * TILE, f.h * TILE);
      art.drawFurniture(ctx, { kind: f.kind, tx: 0, ty: 0, w: f.w, h: f.h, variant: f.variant }, c, t);
      extra?.(f, c, f.w * TILE, f.h * TILE);
      label(f.label ?? f.kind, f.w * TILE / 2, f.h * TILE + 14);
      ctx.restore();
      cx += f.w * TILE + 16; rowH = Math.max(rowH, f.h * TILE);
    });
  });
}
function newKinds(t: number) {
  grid([
    { kind: 'stove', w: 1, h: 1 }, { kind: 'stove', w: 2, h: 1 }, { kind: 'stove', w: 2, h: 2 }, { kind: 'hay', w: 1, h: 1 },
    { kind: 'scooter', w: 2, h: 1, variant: 0 }, { kind: 'scooter', w: 1, h: 2, variant: 1 }, { kind: 'altar', w: 2, h: 1 },
    { kind: 'watertank', w: 2, h: 2 }, { kind: 'laundry', w: 2, h: 1 }, { kind: 'cow', w: 2, h: 1 },
    { kind: 'bench', w: 2, h: 1 }, { kind: 'bench', w: 1, h: 2 },
    { kind: 'special', w: 2, h: 1, variant: 0, label: 'special 0' }, { kind: 'special', w: 2, h: 1, variant: 1, label: 'special 1' }, { kind: 'special', w: 2, h: 1, variant: 2, label: 'special 2' },
    { kind: 'tree', w: 2, h: 2 },
  ], COUNTRY_ORDER, 440, 1960, t);
}
function entries(t: number) {
  const names = ['fireplace', 'range', 'irori', 'kamado', 'balcony', 'ladder', 'loft'];
  grid(names.map((n, i) => ({ kind: 'fireplace' as FurnitureKind, w: 2, h: 1, variant: i, label: i + ' ' + n })), COUNTRY_ORDER, 310, 1560, t, (_f, _c, W, D) => {
    if (_f.variant === 2 || _f.variant === 4) { ctx.save(); ctx.translate(W + 4, D + 30); art.drawSanta(ctx, sp({ anim: 'idle', animT: t, sack: true, facing: -1 })); ctx.restore(); }
  });
}
function platforms(t: number) {
  const Zp = 26;
  grid([{ kind: 'sofa', w: 3, h: 1 }, { kind: 'armchair', w: 1, h: 1 }, { kind: 'table', w: 2, h: 2 }, { kind: 'bench', w: 2, h: 1 }, { kind: 'bench', w: 1, h: 2 }, { kind: 'bed', w: 2, h: 3 }], COUNTRY_ORDER, 440, 1250, t, (f, _c, W, D) => {
    const one = f.w === 1 && f.h === 1;
    const sx = one ? W / 2 : W * 0.3, sy = D * (f.h > 1 ? 0.6 : 0.62);
    ctx.save(); ctx.translate(sx, sy); ctx.save(); ctx.translate(0, -Zp); art.drawShadow(ctx, 22, 0); ctx.restore(); art.drawSanta(ctx, sp({ anim: 'idle', animT: t, z: Zp, sack: !one })); ctx.restore();
    if (!one) { const dx = f.w === 1 ? W / 2 : W * 0.72, dy = f.w === 1 ? D * 0.25 : D * (f.h > 1 ? 0.45 : 0.62); ctx.save(); ctx.translate(dx, dy); ctx.save(); ctx.translate(0, -Zp); art.drawShadow(ctx, 12, 0); ctx.restore(); art.drawDog(ctx, { breed: 'yorkie', anim: 'bark', animT: t, facing: -1, away: false, z: Zp }); ctx.restore(); }
    // a second yorkie on the floor in front, for scale
    ctx.save(); ctx.translate(W - 10, D + 26); art.drawShadow(ctx, 12, 0); art.drawDog(ctx, { breed: 'yorkie', anim: 'idle', animT: t, facing: -1, away: false, z: 0 }); ctx.restore();
  });
}
function mkLevel(c: CountryId, id: string, storeys: Array<{ grid: string[]; floors: StoreyDef['floors']; furniture: FurnitureDef[] }>, links: LevelDef['links'] = [], elevators: LevelDef['elevators'] = []): LevelDef {
  return { id: c + id, country: c, house: 1, name: 'Gallery', gifts: 1, links, elevators,
    storeys: storeys.map((s2, i) => ({ name: String(i + 1), dogs: [], pickups: [], labels: [], ...s2 })) };
}
function mom(t: number) {
  const anims: Array<[string, MomPose['anim'], number, boolean, MomPose['bubble']]> = [['idle', 'idle', 0.3, false, undefined], ['idle sip/nod', 'idle', q.has('t2') ? Number(q.get('t2')) : 5.4, false, undefined], ['spot a', 'spot', 0.2, false, 'alert'], ['spot b', 'spot', 0.9, false, 'hearts'], ['chase', 'chase', t, false, 'hearts'], ['chase away', 'chase', t, true, undefined], ['dizzy', 'dizzy', t, false, undefined], ['idle away', 'idle', 0.3, true, undefined]];
  const cw = 112, rh = 158;
  size(70 + anims.length * cw + 70, 40 + 5 * rh + 2 * 170);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#b08a62'; ctx.fillRect(0, 0, 3000, 3000);
  ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif';
  anims.forEach((a, i) => ctx.fillText(a[0], 60 + i * cw, 14));
  COUNTRY_ORDER.forEach((c, r) => {
    ctx.fillStyle = '#fff'; ctx.fillText(c, 4, 100 + r * rh);
    ctx.save(); ctx.translate(100 + anims.length * cw, 170 + r * rh); art.drawShadow(ctx, 24, 0); art.drawSanta(ctx, sp({ anim: 'idle', animT: t, facing: -1 })); ctx.restore();
    anims.forEach((a, i) => {
      ctx.save(); ctx.translate(100 + i * cw, 170 + r * rh);
      art.drawShadow(ctx, 18, 0);
      art.drawMom(ctx, { anim: a[1], animT: a[1] === 'idle' && c === 'finland' && i === 1 ? 1.25 : a[2], facing: i === 4 && r % 2 ? -1 : 1, away: a[3], speed: 1, country: c, bubble: a[4] });
      ctx.restore();
    });
    if (r === 0) { ctx.save(); ctx.translate(100 + anims.length * cw - 60, 130); ctx.restore(); }
  });
  // hug together with Santa: walking and jumping, both facings, front and away
  const y0 = 40 + 5 * rh + 150;
  const cases: Array<[SantaPose['anim'], -1 | 1, number, boolean, CountryId]> = [['walk', 1, 0, false, 'usa'], ['walk', -1, 0, false, 'finland'], ['jump', 1, 30, false, 'switzerland'], ['jump', -1, 30, false, 'japan'], ['walk', 1, 0, true, 'vietnam'], ['walk', -1, 0, true, 'usa'], ['idle', 1, 0, false, 'vietnam'], ['walk', 1, 0, false, 'japan']];
  cases.forEach(([an, f, z, aw, c], i) => {
    for (let k = 0; k < 2; k++) {
      ctx.save(); ctx.translate(110 + i * cw, y0 + k * 165);
      const tt = t + k * 0.21;
      art.drawShadow(ctx, 24, z);
      const draw = () => { ctx.save(); ctx.translate(0, -z); art.drawMom(ctx, { anim: 'hug', animT: tt, facing: f, away: aw, speed: 1, country: c, bubble: i === 0 ? 'hearts' : undefined }); ctx.restore(); };
      art.drawSanta(ctx, sp({ anim: an, animT: tt, facing: f, z, away: aw, speed: 1, sack: i !== 7 }));
      draw();
      ctx.restore();
    }
  });
}
function doors(t: number) {
  const cols = [0, 0.5, 1, 0], cw = 100, rh = 118;
  size(40 + cols.length * 2 * cw + 20, 50 + COUNTRY_ORDER.length * rh);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#2a2440'; ctx.fillRect(0, 0, 2000, 2000);
  ctx.fillStyle = '#fff'; ctx.font = '12px sans-serif';
  ['h closed', 'h half', 'h open', 'h shake', 'v closed', 'v half', 'v open', 'v shake'].forEach((s2, i) => ctx.fillText(s2, 50 + i * cw, 18));
  COUNTRY_ORDER.forEach((c, r) => {
    for (let a = 0; a < 2; a++) cols.forEach((o, i) => {
      const x = 44 + (a * 4 + i) * cw, y = 52 + r * rh;
      ctx.save(); ctx.translate(x, y);
      const P = '#8a7a66'; ctx.fillStyle = P; ctx.fillRect(-16, -8, TILE + 32, TILE + 16);
      const nb = a === 0 ? { n: false, e: true, s: false, w: true } : { n: true, e: false, s: true, w: false };
      if (a === 0) { ctx.save(); ctx.translate(-TILE, 0); ctx.beginPath(); ctx.rect(TILE - 16, -60, 16, 130); ctx.clip(); art.drawWall(ctx, c, 0, 0, nb); ctx.restore(); ctx.save(); ctx.translate(TILE, 0); ctx.beginPath(); ctx.rect(0, -60, 16, 130); ctx.clip(); art.drawWall(ctx, c, 0, 0, nb); ctx.restore(); }
      else { ctx.save(); ctx.translate(0, -TILE); ctx.beginPath(); ctx.rect(-4, 0, 72, TILE + 2); ctx.clip(); art.drawWall(ctx, c, 0, 0, { ...nb, s: false }); ctx.restore(); }
      art.drawDoor(ctx, c, a === 0 ? 'h' : 'v', o, i === 3 ? 0.9 : 0);
      if (a === 1) { ctx.save(); ctx.translate(0, TILE); ctx.beginPath(); ctx.rect(-4, -52, 72, 62); ctx.clip(); art.drawWall(ctx, c, 0, 0, nb); ctx.restore(); }
      void t;
      ctx.restore();
    });
  });
}
function lifts() {
  size(760, 330); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#8a7a66'; ctx.fillRect(0, 0, 760, 330);
  [0, 0.5, 1].forEach((o, i) => { ctx.save(); ctx.translate(40 + i * 110, 90); art.drawElevator(ctx, 'vietnam', o, ['1', '3', 'Roof'][i]); ctx.restore(); });
  ctx.save(); ctx.translate(400, 60); ctx.scale(2.6, 2.6); ctx.translate(0, 30); art.drawElevator(ctx, 'vietnam', 1, '2'); ctx.restore();
  const icons = ['jump', 'use_door', 'use_elevator', 'use_generic'] as const;
  icons.forEach((ic, i) => {
    for (const [sz, y] of [[28, 200], [56, 250]] as Array<[number, number]>) {
      const x = 40 + i * 90; ctx.beginPath(); ctx.arc(x + sz / 2, y + sz / 2, sz * 0.72, 0, 7); ctx.fillStyle = '#2a2038'; ctx.fill(); ctx.strokeStyle = '#6a5a8a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.translate(x, y); art.drawButtonIcon(ctx, ic, sz); ctx.restore();
    }
  });
}
function floor2Level(c: CountryId, v: number): LevelDef {
  if (v === 1) return mkLevel(c, '-g1', [{
    grid: [
      '############     ',
      '#.....#,,,,#~~~~~',
      '#.....D,,,,D~~~~~',
      '#.....#,,,,#~~~~~',
      '###d###,,,,#~~~~~',
      '#_____#,,,,#~~~~~',
      '#_____d,,,,D~~~~~',
      '#_____#,,,,#~~~~~',
      '############     ',
    ],
    floors: { '.': 'plank', ',': 'earth', '_': 'straw', '~': 'snow' },
    furniture: [{ kind: 'fireplace', tx: 2, ty: 1, w: 2, h: 1, variant: 1 }, { kind: 'stove', tx: 5, ty: 1, w: 1, h: 1 }, { kind: 'rug', tx: 1, ty: 2, w: 2, h: 1 }, { kind: 'cow', tx: 1, ty: 5, w: 2, h: 1 }, { kind: 'hay', tx: 4, ty: 7, w: 1, h: 1 }, { kind: 'bench', tx: 9, ty: 1, w: 2, h: 1 }, { kind: 'laundry', tx: 13, ty: 4, w: 2, h: 1 }],
  }]);
  if (v === 3) { // round three sample house: doors, window walls, exterior faces, stairs both ways, ladder, elevator
    const g0 = [
      '  #W##W####W#  ',
      '  #....#S#L.#  ',
      '  W....D....W  ',
      '  #....#.S..#  ',
      '  ##D###.S###  ',
      '  #_____#...#  ',
      '  W__S__d.S.W  ',
      '  #_____#...#  ',
      '  #W#D#W##W##  ',
      '  ~~~~~~~~~~~  ',
    ];
    const P0 = (tx: number, ty: number, storey = 0) => ({ storey, tx, ty });
    return mkLevel(c, '-g3', [
      { grid: ['#####', '#S.S#', '#...#', '#####'], floors: { '.': 'stone' }, furniture: [] },
      { grid: g0, floors: { '.': c === 'japan' ? 'tatami' : 'wood', '_': c === 'switzerland' ? 'stone' : 'tile', '~': c === 'vietnam' ? 'terrace' : c === 'japan' ? 'garden' : 'snow' },
        furniture: [{ kind: 'fireplace', tx: 4, ty: 1, w: 2, h: 1 }, { kind: 'plant', tx: 3, ty: 3, w: 1, h: 1 }, { kind: 'kitchen', tx: 4, ty: 5, w: 3, h: 1 }] },
      { grid: ['######', '#S.SS#', '#...L#', '######'], floors: { '.': 'wood' }, furniture: [] },
    ], [
      { kind: 'stairs', a: P0(8, 1, 1), b: P0(1, 1, 2) }, { kind: 'stairs', a: P0(9, 4, 1), b: P0(3, 1, 2) },
      { kind: 'stairs', a: P0(10, 6, 1), b: P0(1, 1, 0) }, { kind: 'ladder', a: P0(5, 6, 1), b: P0(4, 1, 2) },
      { kind: 'ladder', a: P0(3, 1, 0), b: P0(9, 3, 1) },
    ], [{ stops: [P0(10, 1, 1), P0(4, 2, 2)] }]);
  }
  return mkLevel(c, '-g2', [{
    grid: [
      '#############~~~~',
      '#.....#,,,,,#~~~~',
      '#.....D,,,,,D~~~~',
      '#.....#,,,,,#~~~~',
      '##..#####D###~~~~',
      '#______#....#~~~~',
      '#______.....#~~~~',
      '#______#....#~~~~',
      '       ######    ',
    ],
    floors: { '.': c === 'japan' ? 'tatami' : 'wood', ',': 'earth', '_': 'terrace', '~': 'garden' },
    furniture: [{ kind: 'fireplace', tx: 2, ty: 1, w: 2, h: 1, variant: c === 'japan' ? 2 : 5 }, { kind: 'altar', tx: 9, ty: 5, w: 2, h: 1 }, { kind: 'watertank', tx: 1, ty: 5, w: 2, h: 2 }, { kind: 'laundry', tx: 4, ty: 7, w: 2, h: 1 }, { kind: 'scooter', tx: 8, ty: 1, w: 2, h: 1 }, { kind: 'bench', tx: 13, ty: 1, w: 1, h: 2 }, { kind: 'plant', tx: 15, ty: 5, w: 1, h: 1 }],
  }]);
}
function floorLevel(c: CountryId): LevelDef {
  if (q.has('v')) return floor2Level(c, Number(q.get('v')));
  return mkLevel(c, '-g', [{
    grid: [
      '##############',
      '#......#,,,,,#',
      '#......D,,,,,#',
      '#......#,,,,,#',
      '#......###D###',
      '#......#_____#',
      '#......d_____#',
      '##############',
    ],
    floors: { '.': c === 'japan' ? 'tatami' : 'wood', ',': 'carpet', '_': c === 'switzerland' ? 'stone' : 'tile' },
    furniture: [
      { kind: 'fireplace', tx: 2, ty: 1, w: 2, h: 1 }, { kind: 'rug', tx: 2, ty: 3, w: 3, h: 2 }, { kind: 'tree', tx: 4, ty: 5, w: 2, h: 2 },
      { kind: 'sofa', tx: 1, ty: 5, w: 3, h: 1 }, { kind: 'lamp', tx: 5, ty: 1, w: 1, h: 1 }, { kind: 'bed', tx: 11, ty: 1, w: 2, h: 3 },
      { kind: 'kitchen', tx: 9, ty: 5, w: 3, h: 1 }, { kind: 'rug', tx: 8, ty: 2, w: 2, h: 1 }, { kind: 'dogbed', tx: 1, ty: 3, w: 1, h: 1 },
    ],
  }]);
}
function floor(t: number) {
  const full = floorLevel(country), S = 2, si = Math.min(full.storeys.length - 1, q.has('st') ? Number(q.get('st')) : full.storeys.length > 1 ? 1 : 0);
  const lv = { ...full.storeys[si], country: full.country }, bare = q.has('v') && Number(q.get('v')) === 3;
  const cols = lv.grid[0].length, rows = lv.grid.length;
  const W = cols * TILE * S / 2 + 20, H = rows * TILE * S / 2 + 80; size(W, H);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#141028'; ctx.fillRect(0, 0, W, H);
  const fl = art.renderFloor(full, si, 2);
  ctx.translate(10, 70);
  ctx.drawImage(fl as HTMLCanvasElement, 0, 0, cols * TILE, rows * TILE);
  type Item = { y: number; f: () => void };
  const items: Item[] = [];
  const at = (x: number, y: number) => lv.grid[y]?.[x] ?? ' ';
  const wall = (x: number, y: number) => at(x, y) === '#' || at(x, y) === 'W';
  const outside = (x: number, y: number) => at(x, y) === ' ' || at(x, y) === '~';
  const dOpen = q.has('o') ? Number(q.get('o')) : -1, dShake = Number(q.get('sh') ?? 0);
  for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) {
    const c2 = at(tx, ty);
    if (wall(tx, ty)) items.push({ y: (ty + 1) * TILE, f: () => { ctx.save(); ctx.translate(tx * TILE, ty * TILE); art.drawWall(ctx, lv.country, tx, ty, { n: wall(tx, ty - 1), e: wall(tx + 1, ty), s: wall(tx, ty + 1), w: wall(tx - 1, ty), window: c2 === 'W', exterior: outside(tx, ty + 1) }); ctx.restore(); } });
    if (c2 === 'D' || c2 === 'd') items.push({ y: (ty + 1) * TILE, f: () => { ctx.save(); ctx.translate(tx * TILE, ty * TILE); art.drawDoor(ctx, lv.country, wall(tx - 1, ty) || wall(tx + 1, ty) ? 'h' : 'v', dOpen >= 0 ? dOpen : c2 === 'd' ? 1 : 0, c2 === 'D' ? dShake : 0); ctx.restore(); } });
    if (c2 === 'L') items.push({ y: (ty + 1) * TILE - 2, f: () => { ctx.save(); ctx.translate(tx * TILE, ty * TILE); art.drawElevator(ctx, lv.country, dOpen >= 0 ? dOpen : 0, full.storeys[si].name); ctx.restore(); } });
  }
  for (const f of lv.furniture) items.push({ y: (f.ty + f.h) * TILE - 1, f: () => { ctx.save(); ctx.translate(f.tx * TILE, f.ty * TILE); art.drawFurniture(ctx, f, lv.country, t); ctx.restore(); } });
  const ch = (x: number, y: number, f: () => void) => items.push({ y, f: () => { ctx.save(); ctx.translate(x, y); f(); ctx.restore(); } });
  if (!bare) {
  ch(300, 250, () => { art.drawShadow(ctx, 24, 0); art.drawSanta(ctx, sp({ anim: 'walk', animT: t, sack: true })); art.drawDog(ctx, { breed: 'yorkie', anim: 'latched', animT: t, facing: 1, away: false, z: 0, latchSpot: 'beard' }); });
  ch(200, 290, () => { art.drawShadow(ctx, 12, 0); art.drawDog(ctx, { breed: 'yorkie', anim: 'run', animT: t, facing: 1, away: false, z: 0 }); });
  ch(100, 235, () => { art.drawShadow(ctx, 22, 0); art.drawDog(ctx, { breed: 'bulldog', anim: 'sleep', animT: t, facing: 1, away: false, z: 0, bubble: 'sleep' }); });
  ch(600, 230, () => { art.drawShadow(ctx, 30, 0); art.drawDog(ctx, { breed: 'bernese', anim: 'bark', animT: t, facing: -1, away: false, z: 0, bubble: 'alert' }); });
  ch(560, 400, () => { art.drawShadow(ctx, 22, 0); art.drawDog(ctx, { breed: country === 'japan' ? 'shiba' : country === 'vietnam' ? 'ridgeback' : 'labrador', anim: 'walk', animT: t, facing: 1, away: false, z: 0 }); });
  ch(720, 420, () => art.drawPickup(ctx, 'cookie', t));
  ch(400, 150, () => art.drawPickup(ctx, 'hat', t));
  ch(250, 440, () => art.drawGift(ctx, 0)); ch(275, 452, () => art.drawGift(ctx, 1)); ch(232, 456, () => art.drawGift(ctx, 2));
  ch(420, 330, () => art.drawClothing(ctx, 'beard', 0.5));
  } else ch(5 * TILE, 3.5 * TILE, () => { art.drawShadow(ctx, 24, 0); art.drawSanta(ctx, sp({ anim: 'idle', animT: t, sack: true })); });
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

function scene(name: 'title' | 'rooftop' | 'gameover' | 'win' | 'worldmap', t: number) {
  const W = 390, H = 844; size(W, H); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  art.drawScene(ctx, name, W, H, t, { country, p: q.has('p') ? Number(q.get('p')) : 0, wearing: name === 'rooftop' ? wear('hat') : undefined,
    entry: (q.get('e') ?? undefined) as EntryStyle | undefined, from: (q.get('from') ?? undefined) as CountryId | undefined, to: (q.get('to') ?? undefined) as CountryId | undefined,
    visited: q.has('vis') ? (q.get('vis')!.split(',').filter(Boolean) as CountryId[]) : undefined });
}

// ---- film houses ----
function traps(t: number) {
  const zz = Number(q.get('z') ?? 2), cell = 150 * zz / 2, rows: Array<[TrapKind, number[], string[]]> = [
    ['toycars', [0, 0.5, 1], ['lying', 'half', 'scattered']], ['paintcan', [-1, -0.4, 0, 0.6, 1], ['-1', '-0.4', '0', '0.6', '1']],
    ['hotknob', [0, 0.5, 1], ['0', '0.5', '1']], ['tarantula', [t * 0.8, t * 0.8 + 0.25, t * 0.8 + 0.5], ['walk a', 'walk b', 'walk c']],
    ['puddle', [0], ['puddle']], ['lightswitch', [0, 1], ['off', 'on']]];
  const W = 5 * cell + 150, RH = cell + 70 * zz, H = rows.length * RH + 30; size(W, H); bg(W, H);
  rows.forEach(([k, st, lb], r) => {
    const y = 20 + r * RH + RH - 50 * zz / 2 - 20; ctx.textAlign = 'left'; label(k, 40, y); 
    st.forEach((s0, i) => {
      const x = 130 + i * cell + cell / 2;
      at(x, y, () => {
        ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.strokeRect(-32, -32, 64, 64);
        if (k === 'hotknob') { ctx.save(); ctx.translate(-32, -32); art.drawDoor(ctx, country, 'h', 0, 0); ctx.restore(); }
        if (k === 'lightswitch') { ctx.fillStyle = '#d8c8a8'; ctx.fillRect(-32, -80, 64, 48); ctx.strokeRect(-32, -80, 64, 48); }
        art.drawTrap(ctx, k, s0, t);
        if ((k === 'toycars' && i === 0) || (k === 'tarantula' && i === 0) || (k === 'paintcan' && i === 2)) { ctx.save(); ctx.translate(44, 20); art.drawSanta(ctx, sp({ animT: t, facing: -1 })); ctx.restore(); }
      }, zz);
      label(lb[i], x, y + 40 * zz / 2 + 10);
    });
  });
}
function critters(t: number) {
  const zz = Number(q.get('z') ?? 2);
  const pet: Array<[string, CritterPose['anim'], number]> = [['idle', 'idle', t], ['walk', 'walk', t], ['adore', 'adore', t], ['split .15', 'split', 0.15], ['split .35', 'split', 0.35], ['split .6', 'split', 0.6], ['eat', 'eat', t], ['turn .5', 'turn', 0.5], ['turn 1.0', 'turn', 1.0], ['turn 1.3', 'turn', 1.3], ['turn 1.9', 'turn', 1.9], ['cower', 'cower', t]];
  const bit: Array<[string, CritterPose['anim'], number]> = [['idle', 'idle', t], ['walk', 'walk', t], ['run', 'run', t], ['run b', 'run', t + 0.1], ['cower', 'cower', t]];
  const cw = 62 * zz, W = 12 * cw + 40, H = 3 * 90 * zz + 110 * zz; size(W, H); bg(W, H);
  const row = (list: typeof pet, form: CritterPose['form'], y: number, facing: 1 | -1) => list.forEach(([lb, an, tt], i) => {
    const x = 30 + i * cw + cw / 2;
    at(x, y, () => { art.drawShadow(ctx, 11, 0); art.drawCritter(ctx, { form, anim: an, animT: tt, facing, speed: 1 }); }, zz);
    label(lb, x, y + 16);
  });
  row(pet, 'pet', 70 * zz, 1); row(pet, 'pet', 150 * zz, -1); row(bit, 'biter', 230 * zz, 1);
  // scale: next to a yorkie and Santa, and latched on
  const y = 350 * zz;
  at(70 * zz, y, () => { art.drawDog(ctx, { breed: 'yorkie', anim: 'idle', animT: t, facing: 1, away: false, z: 0 }); }, zz);
  at(110 * zz, y, () => { art.drawCritter(ctx, { form: 'pet', anim: 'adore', animT: t, facing: 1, speed: 0 }); }, zz);
  at(160 * zz, y, () => { art.drawSanta(ctx, sp({ animT: t, facing: -1, sack: true })); }, zz);
  at(215 * zz, y, () => { art.drawCritter(ctx, { form: 'biter', anim: 'idle', animT: t, facing: -1, speed: 0 }); }, zz);
  ([[1, 0], [-1, 0], [1, 30]] as Array<[1 | -1, number]>).forEach(([fc, z], i) => at((300 + i * 90) * zz, y, () => {
    art.drawSanta(ctx, sp({ anim: z ? 'jump' : 'walk', animT: t, facing: fc, z }));
    ctx.save(); ctx.translate(0, -z); art.drawCritter(ctx, { form: 'biter', anim: 'latched', animT: t, facing: fc, speed: 0 }); ctx.restore();
  }, zz));
  label('yorkie / pet / Santa / biter / latched (facing 1, -1, jumping)', 300 * zz, y + 16);
}
function herders(t: number) {
  const zz = Number(q.get('z') ?? 2);
  const cols: Array<[string, Partial<HerderPose>]> = [['idle', { anim: 'idle' }], ['walk', { anim: 'walk' }], ['walk left', { anim: 'walk', facing: -1 }], ['spot', { anim: 'spot', animT: 0.15 }], ['run', { anim: 'run' }], ['grab', { anim: 'grab' }], ['stunned', { anim: 'stunned' }], ['idle away', { anim: 'idle', away: true }], ['walk away', { anim: 'walk', away: true }], ['no lantern', { anim: 'idle', lantern: false }]];
  const cw = 60 * zz, rh = 135 * zz, W = (cols.length + 1) * cw + 40, H = 3 * rh + 30; size(W, H); bg(W, H);
  for (let who = 0; who < 3; who++) {
    const y = 20 + who * rh + 112 * zz;
    cols.forEach(([lb, o], i) => {
      const x = 30 + i * cw + cw / 2;
      at(x, y, () => { art.drawShadow(ctx, 20, 0); art.drawHerder(ctx, { anim: 'idle', animT: t, facing: 1, away: false, speed: 1, who, lantern: who === 2 ? true : lb === 'idle', ...o } as HerderPose); }, zz);
      label(lb, x, y + 16);
    });
    at(30 + cols.length * cw + cw / 2, y, () => { art.drawShadow(ctx, 22, 0); art.drawSanta(ctx, sp({ animT: t, facing: -1 })); }, zz);
  }
}
function grinch(t: number) {
  const zz = Number(q.get('z') ?? 2), lost: ClothingId[][] = [[], ['hat'], ['hat', 'beard'], ['hat', 'beard', 'coat', 'gloves'], [...CLOTHING]];
  const cols: Array<[string, Partial<SantaPose>]> = [['idle', {}], ['walk + sack', { anim: 'walk', sack: true }], ['place', { anim: 'place', animT: 0.3 }], ['jump', { anim: 'jump', z: 20 }], ['hurt', { anim: 'hurt', animT: 0.1 }], ['cheer', { anim: 'cheer' }], ['away', { anim: 'walk', away: true, sack: true }], ['left', { facing: -1 }]];
  const slip: Array<[string, Partial<SantaPose>]> = [0, 0.09, 0.18, 0.27].map((d, i) => ['slip ' + i, { anim: 'walk', animT: t + d, slipping: true }] as [string, Partial<SantaPose>]).concat([['slip away', { anim: 'walk', slipping: true, away: true }], ['slip sack', { anim: 'walk', slipping: true, sack: true }], ['slip left', { anim: 'walk', slipping: true, facing: -1 }], ['slip grinch', { anim: 'walk', slipping: true, grinch: true }]]);
  const cw = 66 * zz, rh = 128 * zz, W = cols.length * cw + 40, H = (lost.length * 2) * rh + 30; size(W, H); bg(W, H);
  lost.forEach((ls, r) => {
    const y = 20 + r * rh + 112 * zz;
    cols.forEach(([lb, o], i) => { const x = 30 + i * cw + cw / 2; at(x, y, () => { art.drawShadow(ctx, 22, 0); art.drawSanta(ctx, sp({ animT: t, wearing: wear(...ls), grinch: true, ...o })); }, zz); label(lb, x, y + 16); });
    const y2 = 20 + (lost.length + r) * rh + 112 * zz;
    slip.forEach(([lb, o], i) => { const x = 30 + i * cw + cw / 2; at(x, y2, () => { art.drawShadow(ctx, 22, 0); art.drawSanta(ctx, sp({ animT: t, wearing: wear(...ls), ...o })); }, zz); label(lb, x, y2 + 16); });
  });
}
function treefall(t: number) {
  const ps = q.has('p') ? [Number(q.get('p'))] : [0, 0.001, 0.3, 0.5, 0.65, 0.8, 0.9, 1], zz = Number(q.get('z') ?? 1);
  const cw = 300 * zz, rh = 290 * zz, W = ps.length * cw + 20, H = COUNTRY_ORDER.length * rh + 20; size(W, H); bg(W, H);
  COUNTRY_ORDER.forEach((c, r) => ps.forEach((p, i) => {
    const x = 20 + i * cw, y = 20 + r * rh + 130 * zz;
    at(x, y, () => {
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.strokeRect(0, 0, 128, 128);
      if (i === 0 && ps.length > 1) art.drawFurniture(ctx, { kind: 'tree', tx: 0, ty: 0, w: 2, h: 2 }, c, t); else art.drawTreeFall(ctx, c, p, t);
    }, zz);
    label(i === 0 && ps.length > 1 ? c + ' furniture' : 'p ' + p, x + 64 * zz, y + 150 * zz);
  }));
}
function garden(t: number) {
  grid([{ kind: 'plant', w: 1, h: 1, label: 'plant' }, { kind: 'plant', w: 1, h: 1, variant: 1, label: 'hedge 1' }, { kind: 'plant', w: 1, h: 1, variant: 1, label: '' }, { kind: 'plant', w: 2, h: 1, variant: 1, label: 'hedge 2x1' }, { kind: 'plant', w: 1, h: 2, variant: 1, label: 'hedge 1x2' }, { kind: 'plant', w: 1, h: 1, variant: 2, label: 'topiary 2' },
    { kind: 'watertank', w: 2, h: 2, label: 'tank' }, { kind: 'watertank', w: 2, h: 2, variant: 1, label: 'ice 1' }, { kind: 'watertank', w: 1, h: 1, variant: 1, label: 'ice 1x1' }, { kind: 'watertank', w: 2, h: 2, variant: 2, label: 'angel 2' }, { kind: 'watertank', w: 1, h: 1, variant: 2, label: 'angel 1x1' }], ['usa', 'finland'], 640, 900, t, (f, _c, W, D) => {
    if (f.label === 'topiary 2' || f.label === 'angel 2') { ctx.save(); ctx.translate(W + 34, D); art.drawSanta(ctx, sp({ animT: t, facing: -1 })); ctx.restore(); }
  });
}
function desks(t: number) {
  grid([{ kind: 'table', w: 2, h: 2, label: 'table' }, { kind: 'table', w: 2, h: 2, variant: 1, label: 'table variant 1 = desk' }, { kind: 'table', w: 2, h: 1, variant: 1, label: 'desk 2x1' }, { kind: 'table', w: 3, h: 1, variant: 1, label: 'desk 3x1' }], COUNTRY_ORDER, 470, 520, t, (f, _c, W, D) => {
    if (f.w === 2 && f.h === 2 && f.variant === 1) { ctx.save(); ctx.translate(W + 30, D); art.drawSanta(ctx, sp({ animT: t, facing: -1 })); ctx.restore(); }
  });
}

function creatures(t: number) {
  const zz = Number(q.get('z') ?? 2), only = q.get('k');
  type CP = Partial<CreaturePose>;
  const rows: Array<[CreatureKind, number, Array<[string, CP]>]> = [
    ['husky', 62, [['idle', { anim: 'idle', breath: true, animT: 0.4 }], ['walk 1', { anim: 'walk', look: 1, breath: true, animT: 2.5 }], ['run 2', { anim: 'run', look: 2 }], ['sleep 3', { anim: 'sleep', look: 3, breath: true, animT: 0.5 }], ['alert', { anim: 'alert' }], ['idle left', { anim: 'idle', facing: -1, look: 1, breath: true, animT: 0.2 }], ['away', { anim: 'walk', away: true }], ['no breath', { anim: 'idle', look: 2 }]]],
    ['impostor', 84, [['phase .2', { anim: 'run', phase: 0.2 }], ['phase .5', { anim: 'run', phase: 0.5 }], ['phase .7', { anim: 'run', phase: 0.7 }], ['run', { anim: 'run' }], ['attack', { anim: 'attack', animT: 0.22 }], ['stunned', { anim: 'stunned' }], ['idle left', { anim: 'idle', facing: -1 }]]],
    ['puppy', 48, [['idle', { anim: 'idle' }], ['walk 1', { anim: 'walk', look: 1 }], ['run 2', { anim: 'run', look: 2 }], ['sleep 3', { anim: 'sleep', look: 3 }], ['idle 4', { anim: 'idle', look: 4 }], ['left 5', { anim: 'walk', look: 5, facing: -1 }], ['away 6', { anim: 'walk', look: 6, away: true }], ['alert 7', { anim: 'alert', look: 7 }]]],
    ['scissorman', 62, [['idle', { anim: 'idle' }], ['walk', { anim: 'walk' }], ['alert', { anim: 'alert' }], ['attack .2', { anim: 'attack', animT: 0.2 }], ['attack .45', { anim: 'attack', animT: 0.45 }], ['stunned', { anim: 'stunned' }], ['special', { anim: 'special' }], ['away', { anim: 'walk', away: true }], ['left', { anim: 'idle', facing: -1 }]]],
    ['ghostdog', 70, [['idle', { anim: 'idle' }], ['walk', { anim: 'walk' }], ['run', { anim: 'run' }], ['attack', { anim: 'attack', animT: 0.25 }], ['phase .5', { anim: 'walk', phase: 0.5 }], ['phase 1', { anim: 'walk', phase: 1 }], ['away', { anim: 'walk', away: true }], ['left', { anim: 'run', facing: -1 }]]],
    ['trike', 62, [['walk', { anim: 'walk' }], ['run', { anim: 'run' }], ['run left', { anim: 'run', facing: -1 }], ['away', { anim: 'walk', away: true }], ['walk b', { anim: 'walk', animT: t + 0.3 }]]],
    ['cat', 56, [['idle', { anim: 'idle' }], ['walk', { anim: 'walk' }], ['run', { anim: 'run' }], ['alert', { anim: 'alert' }], ['attack z30', { anim: 'attack', animT: 0.2, z: 30 }], ['attack z8', { anim: 'attack', animT: 0.5, z: 8 }], ['stunned', { anim: 'stunned' }], ['sleep', { anim: 'sleep' }], ['idle away', { anim: 'idle', away: true }], ['on table', { anim: 'idle', z: 26, facing: -1 }]]],
  ];
  const show = rows.filter((r) => !only || only.split(',').includes(r[0]));
  const rh = (k: CreatureKind) => (k === 'scissorman' || k === 'impostor' ? 135 : 118) * zz;
  const W = 40 + 11 * 70 * zz, H = show.reduce((a, r) => a + rh(r[0]), 0) + 30 + 140 * zz; size(W, H); bg(W, H);
  ctx.fillStyle = '#4a3a52'; ctx.fillRect(0, 0, W, H); // dim room, as in play
  let y = 10;
  for (const [kind, cw0, cols] of show) {
    const cw = cw0 * zz; y += rh(kind); ctx.textAlign = 'left'; label(kind, 6, y - rh(kind) + 24);
    cols.forEach(([lb, o], i) => {
      const x = 40 + i * cw + cw / 2;
      at(x, y - 22, () => {
        if (kind !== 'ghostdog' && kind !== 'trike' && kind !== 'cat') art.drawShadow(ctx, kind === 'puppy' ? 8 : 16, 0);
        if (lb === 'on table') { ctx.fillStyle = '#8a6a4a'; ctx.fillRect(-20, -26, 40, 26); }
        art.drawCreature(ctx, { kind, anim: 'idle', animT: t, facing: 1, away: false, speed: 1, ...o });
      }, zz);
      label(lb, x, y - 4);
    });
    at(40 + cols.length * cw + 30 * zz, y - 22, () => { art.drawShadow(ctx, 22, 0); art.drawSanta(ctx, sp({ animT: t, facing: -1 })); }, zz);
  }
  // scenes: impostor latched, puppies tugging at the feet
  y += 132 * zz;
  ([[1, 0], [-1, 0], [1, 28]] as Array<[1 | -1, number]>).forEach(([fc, z], i) => at((80 + i * 110) * zz, y, () => {
    art.drawSanta(ctx, sp({ anim: z ? 'jump' : 'walk', animT: t, facing: fc, z }));
    art.drawCreature(ctx, { kind: 'impostor', anim: 'latched', animT: t, facing: fc, away: false, speed: 0, z });
  }, zz));
  at(440 * zz, y, () => {
    art.drawSanta(ctx, sp({ anim: 'walk', animT: t, speed: 0.3 }));
    ([[-22, 4, 1, 0], [24, 6, -1, 1], [34, -8, -1, 2], [-34, -6, 1, 3], [4, 12, 1, 5]] as Array<[number, number, 1 | -1, number]>).forEach(([x, yy, fc, lk]) => { ctx.save(); ctx.translate(x, yy); art.drawCreature(ctx, { kind: 'puppy', anim: lk % 2 ? 'special' : 'run', animT: t + lk, facing: fc, away: false, speed: 1, look: lk }); ctx.restore(); });
  }, zz);
  at(560 * zz, y, () => { art.drawDog(ctx, { breed: 'yorkie', anim: 'idle', animT: t, facing: 1, away: false, z: 0 }); ctx.translate(34, 0); art.drawCreature(ctx, { kind: 'puppy', anim: 'idle', animT: t, facing: 1, away: false, speed: 0, look: 2 }); ctx.translate(40, 0); art.drawDog(ctx, { breed: 'labrador', anim: 'idle', animT: t, facing: 1, away: false, z: 0 }); ctx.translate(62, 0); art.drawCreature(ctx, { kind: 'husky', anim: 'idle', animT: t, facing: 1, away: false, speed: 0, breath: true }); }, zz);
  if (q.has('dk')) { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = 'rgba(14,18,54,0.5)'; ctx.fillRect(0, 0, W, H); } // the game's darkness overlay
  ctx.textAlign = 'center'; label('impostor latched (facing 1, -1, jumping)  ·  puppy swarm  ·  yorkie / puppy / labrador / husky', 380 * zz, y + 16);
}

function frame(t: number) {
  if (section === 'santa') santa(t);
  else if (section === 'dogs') dogs(t);
  else if (section === 'furn') furn(t);
  else if (section === 'new') newKinds(t);
  else if (section === 'entry') entries(t);
  else if (section === 'plat') platforms(t);
  else if (section === 'floor') floor(t);
  else if (section === 'doors') doors(t);
  else if (section === 'mom') mom(t);
  else if (section === 'lifts') lifts();
  else if (section === 'traps') traps(t);
  else if (section === 'critter') critters(t);
  else if (section === 'herders') herders(t);
  else if (section === 'grinch') grinch(t);
  else if (section === 'treefall') treefall(t);
  else if (section === 'desk') desks(t);
  else if (section === 'creatures') creatures(t);
  else if (section === 'garden') garden(t);
  else if (section === 'misc') misc(t);
  else if (section.startsWith('scene-')) scene(section.slice(6) as 'title', t);
}
if (fixedT !== null) { frame(fixedT); (window as unknown as { ready: boolean }).ready = true; }
else { const t0 = performance.now(); const loop = () => { frame((performance.now() - t0) / 1000); requestAnimationFrame(loop); }; loop(); }
