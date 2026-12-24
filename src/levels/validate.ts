// Checks every house for mistakes. Runs in dev (console warnings), at
// ?validate in the browser, and with `node src/levels/validate-cli.mjs`.
import { CLOTHING, ENTRY, FURNITURE_HEIGHT, type LevelDef } from '../types';
import { ALT_FOOTPRINT, FOOTPRINT } from './helpers';

export interface Problem { level: string; severity: 'error' | 'warning'; text: string }

export function validateLevel(L: LevelDef): Problem[] {
  const out: Problem[] = [];
  const err = (text: string) => out.push({ level: L.id, severity: 'error', text });
  const warn = (text: string) => out.push({ level: L.id, severity: 'warning', text });
  const w = L.grid[0]?.length ?? 0, h = L.grid.length;

  if (L.id !== `${L.country}-${L.house}`) err(`id should be "${L.country}-${L.house}"`);
  if (L.house < 1 || L.house > 5) err(`house ${L.house} is not 1..5`);
  if (L.gifts < 1 || L.gifts > 4) err(`gifts ${L.gifts} is not 1..4`);
  L.grid.forEach((r, i) => { if (r.length !== w) err(`row ${i} is ${r.length} wide, expected ${w}`); });
  if (out.some((p) => p.text.startsWith('row'))) return out;
  if (w < 9) warn(`only ${w} tiles wide; the screen shows 9`);

  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? ' ' : L.grid[y][x]);
  const floor = (x: number, y: number) => '.,_~DS'.includes(at(x, y)) && at(x, y) !== ' ';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = at(x, y);
    if (!'#.,_~DS '.includes(c)) err(`unknown tile "${c}" at ${x},${y}`);
    if ((c === ',' || c === '_' || c === '~') && !L.floors[c]) err(`tile "${c}" used but floors["${c}"] is not set`);
    if (floor(x, y)) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(x + dx, y + dy) === ' ') err(`house is open to the outside at ${x},${y}`);
    if (c === 'D') {
      const ew = at(x - 1, y) === '#' && at(x + 1, y) === '#', ns = at(x, y - 1) === '#' && at(x, y + 1) === '#';
      if (ew === ns) err(`doorway at ${x},${y} needs walls on two opposite sides`);
    }
    if (c === 'S') {
      const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => floor(x + dx, y + dy)).length;
      if (n < 2) err(`stairs at ${x},${y} lead nowhere`);
    }
  }

  // Furniture
  const used = new Map<string, string>(); // solid and low pieces
  for (const f of L.furniture) {
    const name = `${f.kind} at ${f.tx},${f.ty}`;
    if (f.kind !== 'rug') {
      const [fw, fh] = FOOTPRINT[f.kind];
      if ((f.w !== fw || f.h !== fh) && !ALT_FOOTPRINT[f.kind]?.some(([aw, ah]) => aw === f.w && ah === f.h)) err(`${name} is ${f.w}x${f.h}, expected ${fw}x${fh}`);
    }
    for (let y = f.ty; y < f.ty + f.h; y++) for (let x = f.tx; x < f.tx + f.w; x++) {
      if (!floor(x, y)) { err(`${name} is not on the floor at ${x},${y}`); continue; }
      if (FURNITURE_HEIGHT[f.kind] === 'flat') continue;
      if (at(x, y) === 'D' || at(x, y) === 'S') err(`${name} blocks the ${at(x, y) === 'D' ? 'doorway' : 'stairs'} ${x},${y}`);
      const k = `${x},${y}`, o = used.get(k);
      if (o) err(`${name} overlaps ${o}`);
      used.set(k, name);
    }
  }
  const trees = L.furniture.filter((f) => f.kind === 'tree'), fires = L.furniture.filter((f) => f.kind === 'fireplace');
  if (trees.length !== 1) err(`needs exactly one tree, has ${trees.length}`);
  if (fires.length !== 1) err(`needs exactly one fireplace, has ${fires.length}`);
  if (trees.length !== 1 || fires.length !== 1) return out;

  if (fires[0].variant !== undefined && !Object.values(ENTRY).some((v) => v === fires[0].variant)) err(`fireplace variant ${fires[0].variant} is not in ENTRY`);
  for (const l of L.labels ?? []) {
    if (!floor(l.tx, l.ty)) warn(`label "${l.text}" at ${l.tx},${l.ty} is not on the floor`);
    else if (at(l.tx, l.ty + 1) === '#') warn(`label "${l.text}" at ${l.tx},${l.ty} hides behind the wall below it`);
  }

  // Walking from the fireplace (low furniture and platforms counts as blocked, no jump needed)
  const free = (x: number, y: number) => floor(x, y) && !used.has(`${x},${y}`);
  const F = fires[0], T = trees[0];
  const fronts = [F.tx, F.tx + 1].filter((x) => free(x, F.ty + F.h));
  if (fronts.length < 2) err('both tiles in front of (below) the fireplace must be free');
  if (!fronts.length) return out;
  const reach = new Set<string>(), q: Array<[number, number]> = [[fronts[0], F.ty + F.h]];
  reach.add(`${q[0][0]},${q[0][1]}`);
  while (q.length) {
    const [cx, cy] = q.pop()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = cx + dx, y = cy + dy, k = `${x},${y}`;
      if (free(x, y) && !reach.has(k)) { reach.add(k); q.push([x, y]); }
    }
  }
  const ok = (x: number, y: number) => reach.has(`${x},${y}`);
  let treeSides = 0;
  for (let y = T.ty; y < T.ty + T.h; y++) treeSides += +ok(T.tx - 1, y) + +ok(T.tx + T.w, y);
  for (let x = T.tx; x < T.tx + T.w; x++) treeSides += +ok(x, T.ty - 1) + +ok(x, T.ty + T.h);
  if (!treeSides) err('the tree cannot be reached from the fireplace');
  else if (treeSides < 2) warn('only one tile next to the tree is reachable');
  if (!ok(T.tx, T.ty + T.h) && !ok(T.tx + 1, T.ty + T.h)) warn('gifts are drawn below the tree, but that side is blocked');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (free(x, y) && !ok(x, y)) warn(`floor tile ${x},${y} cannot be reached`);

  // Dogs and pickups
  const taken = new Map<string, string>();
  const place = (what: string, x: number, y: number) => {
    if (!free(x, y)) err(`${what} at ${x},${y} is not on a free floor tile`);
    else if (!ok(x, y)) err(`${what} at ${x},${y} cannot be reached`);
    const k = `${x},${y}`;
    if (taken.has(k)) err(`${what} shares tile ${k} with ${taken.get(k)}`);
    taken.set(k, what);
  };
  for (const d of L.dogs) {
    place(d.breed, d.tx, d.ty);
    if (Math.hypot(d.tx - F.tx - 0.5, d.ty - F.ty - 1) < 3) warn(`${d.breed} starts very close to the fireplace`);
    if (d.asleep && d.patrol?.length) warn(`${d.breed} at ${d.tx},${d.ty} sleeps, its patrol starts only after waking`);
    for (const [x, y] of d.patrol ?? []) if (!ok(x, y)) err(`${d.breed} patrol point ${x},${y} cannot be reached`);
  }
  for (const p of L.pickups) {
    if (p.kind !== 'cookie' && !CLOTHING.includes(p.kind)) err(`unknown pickup ${p.kind}`);
    place(p.kind, p.tx, p.ty);
  }
  if (!L.dogs.length) warn('no dogs');
  return out;
}

export function validateAll(levels: LevelDef[]): Problem[] {
  const out = levels.flatMap(validateLevel), ids = new Set<string>();
  for (const l of levels) { if (ids.has(l.id)) out.push({ level: l.id, severity: 'error', text: 'duplicate id' }); ids.add(l.id); }
  return out;
}
