// Checks every house for mistakes. Runs in dev (console warnings), at
// ?validate in the browser, and with `node src/levels/validate-cli.mjs`.
import { CLOTHING, ENTRY, FURNITURE_HEIGHT, type CreatureKind, type LevelDef, type StoreyPos } from '../types';
import { isWallChar, stairExit } from '../game/house';
import { ALT_FOOTPRINT, FOOTPRINT } from './helpers';

export interface Problem { level: string; severity: 'error' | 'warning'; text: string }

const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const OUTDOOR: ReadonlySet<string> = new Set(['snow', 'terrace', 'garden']);

export function validateLevel(L: LevelDef): Problem[] {
  const out: Problem[] = [];
  const err = (text: string) => out.push({ level: L.id, severity: 'error', text });
  const warn = (text: string) => out.push({ level: L.id, severity: 'warning', text });
  const errors = () => out.filter((p) => p.severity === 'error').length;

  if (L.id !== 'demo' && !L.bonus && L.id !== `${L.country}-${L.house}`) err(`id should be "${L.country}-${L.house}"`);
  if (!L.bonus && (L.house < 1 || L.house > 5)) err(`house ${L.house} is not 1..5`);
  if (L.gifts < 1 || L.gifts > 4) err(`gifts ${L.gifts} is not 1..4`);
  if (!L.storeys.length) { err('no storeys'); return out; }

  // ------------------------------------------------ each storey on its own
  const where = (s: number) => (L.storeys.length > 1 ? `storey "${L.storeys[s]?.name}": ` : '');
  const at = (s: number, x: number, y: number) => L.storeys[s]?.grid[y]?.[x] ?? ' ';
  const floor = (s: number, x: number, y: number) => '.,_~DdSL'.includes(at(s, x, y));
  const used = L.storeys.map(() => new Map<string, string>()); // furniture that blocks walking
  const free = (s: number, x: number, y: number) => floor(s, x, y) && !used[s].has(`${x},${y}`);

  L.storeys.forEach((S, s) => S.grid.forEach((r, i) => { if (r.length !== S.grid[0].length) err(`${where(s)}row ${i} is ${r.length} wide, expected ${S.grid[0].length}`); }));
  if (errors()) return out;
  const names = new Set<string>();
  L.storeys.forEach((S, s) => {
    const w = S.grid[0].length, h = S.grid.length, W = where(s), a = (x: number, y: number) => at(s, x, y);
    if (names.has(S.name)) err(`two storeys are called "${S.name}"`);
    names.add(S.name);
    if (S.name.length > 5) warn(`storey name "${S.name}" is too long for the lift buttons`);
    if (w < 9) warn(`${W}only ${w} tiles wide; the screen shows 9`);
    for (const f of S.furniture) {
      const name = `${f.kind} at ${f.tx},${f.ty}`;
      if (f.kind !== 'rug') {
        const [fw, fh] = FOOTPRINT[f.kind];
        if ((f.w !== fw || f.h !== fh) && !ALT_FOOTPRINT[f.kind]?.some(([aw, ah]) => aw === f.w && ah === f.h)) err(`${W}${name} is ${f.w}x${f.h}, expected ${fw}x${fh}`);
      }
      for (let y = f.ty; y < f.ty + f.h; y++) for (let x = f.tx; x < f.tx + f.w; x++) {
        if (!floor(s, x, y)) { err(`${W}${name} is not on the floor at ${x},${y}`); continue; }
        if (FURNITURE_HEIGHT[f.kind] === 'flat') continue;
        if ('DdSL'.includes(a(x, y))) err(`${W}${name} blocks the ${a(x, y) === 'S' ? 'stairs' : a(x, y) === 'L' ? 'lift' : 'door'} at ${x},${y}`);
        const k = `${x},${y}`, o = used[s].get(k);
        if (o) err(`${W}${name} overlaps ${o}`);
        used[s].set(k, name);
      }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = a(x, y);
      if (!'#W.,_~DdSL '.includes(c)) err(`${W}unknown tile "${c}" at ${x},${y}`);
      if ((c === ',' || c === '_' || c === '~') && !S.floors[c]) err(`${W}tile "${c}" used but floors["${c}"] is not set`);
      const outdoor = '.,_~'.includes(c) && OUTDOOR.has(S.floors[c as '.'] ?? '');
      if (floor(s, x, y) && !outdoor) for (const [dx, dy] of SIDES) if (a(x + dx, y + dy) === ' ') err(`${W}house is open to the outside at ${x},${y}`);
      if (c === 'D' || c === 'd') {
        const solid = (px: number, py: number) => isWallChar(a(px, py)) && a(px, py) !== ' ';
        const ew = solid(x - 1, y) && solid(x + 1, y), ns = solid(x, y - 1) && solid(x, y + 1);
        if (ew === ns) err(`${W}door at ${x},${y} needs walls on two opposite sides and floor on the other two`);
        else for (const k of [-1, 1]) if (!free(s, ew ? x : x + k, ew ? y + k : y)) warn(`${W}door at ${x},${y} is blocked by furniture on one side`);
      }
      if (c === 'S') {
        const n = SIDES.filter(([dx, dy]) => free(s, x + dx, y + dy) && a(x + dx, y + dy) !== 'S').length;
        if (!n) err(`${W}stairs at ${x},${y} cannot be stepped on from anywhere`);
        const ends = L.links.filter((l) => [l.a, l.b].some((p) => p.storey === s && p.tx === x && p.ty === y)).length;
        if (ends !== 1) err(`${W}'S' at ${x},${y} is in ${ends} links, expected 1`);
      }
      if (c === 'L') {
        if (!free(s, x, y + 1)) err(`${W}the lift at ${x},${y} opens to the south, but ${x},${y + 1} is not free floor`);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) if (floor(s, x + dx, y + dy)) err(`${W}the lift at ${x},${y} needs a wall at ${x + dx},${y + dy}`);
        const ends = (L.elevators ?? []).flatMap((e) => e.stops).filter((p) => p.storey === s && p.tx === x && p.ty === y).length;
        if (ends !== 1) err(`${W}'L' at ${x},${y} is in ${ends} elevators, expected 1`);
      }
      // The cap of a wall covers three quarters of the tile north of it.
      if (c === 'S' && isWallChar(a(x, y + 1)) && a(x, y + 1) !== ' ') warn(`${W}stairs at ${x},${y} are mostly hidden by the wall south of them`);
    }
    for (const l of S.labels ?? []) {
      if (!floor(s, l.tx, l.ty)) warn(`${W}label "${l.text}" at ${l.tx},${l.ty} is not on the floor`);
      else if (isWallChar(a(l.tx, l.ty + 1))) warn(`${W}label "${l.text}" at ${l.tx},${l.ty} hides behind the wall below it`);
    }
  });

  // -------------------------------------------------------- links and lifts
  const pos = (p: StoreyPos) => `${L.storeys[p.storey]?.name ?? '?'} ${p.tx},${p.ty}`;
  for (const l of L.links) {
    for (const p of [l.a, l.b]) if (at(p.storey, p.tx, p.ty) !== 'S') err(`${l.kind} end at ${pos(p)} is not on an 'S' tile`);
    if (l.a.storey === l.b.storey) err(`${l.kind} ${pos(l.a)} - ${pos(l.b)} stays on the same storey`);
    else if (Math.abs(l.a.storey - l.b.storey) > 1) warn(`${l.kind} ${pos(l.a)} - ${pos(l.b)} skips a storey`);
  }
  for (const e of L.elevators ?? []) {
    if (e.stops.length < 2) err('an elevator needs at least two stops');
    if (new Set(e.stops.map((p) => p.storey)).size !== e.stops.length) err('an elevator stops twice on the same storey');
    if (e.stops.length > 6) warn('more than 6 lift buttons do not fit on a small phone');
    for (const p of e.stops) if (at(p.storey, p.tx, p.ty) !== 'L') err(`elevator stop at ${pos(p)} is not on an 'L' tile`);
  }

  // ---------------------------------------------------------- the way round
  const find = (kind: 'tree' | 'fireplace') => L.storeys.flatMap((S, s) => S.furniture.filter((f) => f.kind === kind).map((f) => ({ s, f })));
  const trees = find('tree'), fires = find('fireplace');
  if (trees.length !== 1) err(`needs exactly one tree, has ${trees.length}`);
  if (fires.length !== 1) err(`needs exactly one fireplace, has ${fires.length}`);
  if (trees.length !== 1 || fires.length !== 1) return out;
  const { s: fs, f: F } = fires[0], { s: ts, f: T } = trees[0];
  if (F.variant !== undefined && !Object.values(ENTRY).some((v) => v === F.variant)) err(`fireplace variant ${F.variant} is not in ENTRY`);
  const fronts = [F.tx, F.tx + 1].filter((x) => free(fs, x, F.ty + F.h));
  if (fronts.length < 2) err(`${where(fs)}both tiles in front of (below) the fireplace must be free`);
  if (!fronts.length) return out;

  /** Everything he can walk to: doors count as open, stairs and lifts carry him over. */
  const flood = (start: Array<[number, number, number]>, shut?: ReadonlySet<string>) => {
    const seen = new Set<string>(), q: Array<[number, number, number]> = [];
    const visit = (s: number, x: number, y: number) => { const k = `${s}:${x},${y}`; if (!seen.has(k) && !shut?.has(k)) { seen.add(k); q.push([s, x, y]); } };
    for (const [s, x, y] of start) if (free(s, x, y)) visit(s, x, y);
    while (q.length) {
      const [s, x, y] = q.pop()!, c = at(s, x, y);
      if (c === 'S') {
        // The tile whisks him away; he comes out on one side of the other end.
        for (const l of L.links) for (const [p, o] of [[l.a, l.b], [l.b, l.a]]) if (p.storey === s && p.tx === x && p.ty === y && at(o.storey, o.tx, o.ty) === 'S') {
          seen.add(`${o.storey}:${o.tx},${o.ty}`);
          const [dx, dy] = stairExit((ax, ay) => free(o.storey, ax, ay) && at(o.storey, ax, ay) !== 'S', o.tx, o.ty);
          if (free(o.storey, o.tx + dx, o.ty + dy)) visit(o.storey, o.tx + dx, o.ty + dy);
        }
        continue;
      }
      if (c === 'L') for (const e of L.elevators ?? []) if (e.stops.some((p) => p.storey === s && p.tx === x && p.ty === y)) for (const p of e.stops) if (at(p.storey, p.tx, p.ty) === 'L') visit(p.storey, p.tx, p.ty);
      for (const [dx, dy] of SIDES) if (free(s, x + dx, y + dy)) visit(s, x + dx, y + dy);
    }
    return seen;
  };
  const reach = flood([[fs, fronts[0], F.ty + F.h]]);
  const ok = (s: number, x: number, y: number) => reach.has(`${s}:${x},${y}`);
  const around: Array<[number, number, number]> = [];
  for (let y = T.ty; y < T.ty + T.h; y++) around.push([ts, T.tx - 1, y], [ts, T.tx + T.w, y]);
  for (let x = T.tx; x < T.tx + T.w; x++) around.push([ts, x, T.ty - 1], [ts, x, T.ty + T.h]);
  const sides = around.filter((p) => ok(...p));
  if (!sides.length) err('the tree cannot be reached from the fireplace');
  else {
    if (sides.length < 2) warn('only one tile next to the tree is reachable');
    if (!flood(sides).has(`${fs}:${fronts[0]},${F.ty + F.h}`)) err('there is no way back from the tree to the fireplace');
  }
  if (!ok(ts, T.tx, T.ty + T.h) && !ok(ts, T.tx + 1, T.ty + T.h)) warn('gifts are drawn below the tree, but that side is blocked');

  L.storeys.forEach((S, s) => {
    const W = where(s);
    for (let y = 0; y < S.grid.length; y++) for (let x = 0; x < S.grid[0].length; x++) if (free(s, x, y) && !ok(s, x, y)) warn(`${W}floor tile ${x},${y} cannot be reached`);
    // Dogs and pickups
    const taken = new Map<string, string>();
    const place = (what: string, x: number, y: number) => {
      if (!free(s, x, y) || 'DdSL'.includes(at(s, x, y))) err(`${W}${what} at ${x},${y} is not on a free floor tile`);
      else if (!ok(s, x, y)) err(`${W}${what} at ${x},${y} cannot be reached`);
      const k = `${x},${y}`;
      if (taken.has(k)) err(`${W}${what} shares tile ${k} with ${taken.get(k)}`);
      taken.set(k, what);
    };
    const arrivals = [...L.links.flatMap((l) => [l.a, l.b]), ...(L.elevators ?? []).flatMap((e) => e.stops)].filter((p) => p.storey === s);
    for (const d of S.dogs) {
      place(d.breed, d.tx, d.ty);
      if (s === fs && Math.hypot(d.tx - F.tx - 0.5, d.ty - F.ty - 1) < 3) warn(`${W}${d.breed} starts very close to the fireplace`);
      if (!d.asleep && arrivals.some((p) => Math.hypot(d.tx - p.tx, d.ty - p.ty) < 2)) warn(`${W}${d.breed} at ${d.tx},${d.ty} is awake right where Santa arrives`);
      if (d.asleep && d.patrol?.length) warn(`${W}${d.breed} at ${d.tx},${d.ty} sleeps, its patrol starts only after waking`);
      for (const [x, y] of d.patrol ?? []) {
        if (!ok(s, x, y)) err(`${W}${d.breed} patrol point ${x},${y} cannot be reached`);
        else if (at(s, x, y) === 'S' || at(s, x, y) === 'L') err(`${W}${d.breed} patrol point ${x},${y} is on the stairs or in the lift`);
      }
    }
    if (L.mom?.storey === s) {
      place('the mum', L.mom.tx, L.mom.ty);
      const m = L.mom;
      if (s === fs && Math.hypot(m.tx - F.tx - 0.5, m.ty - F.ty - 1) < 3) warn(`${W}the mum stands very close to the fireplace`);
      if (arrivals.some((p) => Math.hypot(m.tx - p.tx, m.ty - p.ty) < 2)) warn(`${W}the mum stands right where Santa arrives`);
    }
    // Special houses: traps, the pet and the herders
    for (const { kind, at: p } of L.traps ?? []) if (p.storey === s) {
      const c = at(s, p.tx, p.ty), door = c === 'D' || c === 'd';
      if (kind === 'hotknob') { if (!door) err(`${W}hotknob at ${p.tx},${p.ty} is not on a door`); }
      else if (kind === 'paintcan' && door) { if (!ok(s, p.tx, p.ty)) err(`${W}paintcan at ${p.tx},${p.ty} cannot be reached`); }
      else place(kind, p.tx, p.ty);
      if (kind === 'lightswitch' && !SIDES.some(([dx, dy]) => isWallChar(at(s, p.tx + dx, p.ty + dy)))) err(`${W}lightswitch at ${p.tx},${p.ty} is not next to a wall`);
      if (kind !== 'lightswitch' && kind !== 'puddle' && s === fs && fronts.some((x) => x === p.tx && p.ty === F.ty + F.h)) err(`${W}${kind} at ${p.tx},${p.ty} is right where Santa lands`);
      for (const l of L.links) for (const e of [l.a, l.b]) if (kind !== 'lightswitch' && kind !== 'puddle' && e.storey === s) {
        const [dx, dy] = stairExit((ax, ay) => free(s, ax, ay) && at(s, ax, ay) !== 'S', e.tx, e.ty);
        if (e.tx + dx === p.tx && e.ty + dy === p.ty) err(`${W}${kind} at ${p.tx},${p.ty} hits Santa as he steps off the stairs`);
      }
    }
    if (L.pet?.storey === s) place('the pet', L.pet.tx, L.pet.ty);
    for (const p of L.herders ?? []) if (p.storey === s) {
      place('a herder', p.tx, p.ty);
      if (s === fs && Math.hypot(p.tx - F.tx - 0.5, p.ty - F.ty - 1) < 4) warn(`${W}a herder at ${p.tx},${p.ty} starts very close to the way in`);
    }
    for (const c of L.creatures ?? []) {
      if (c.at.storey === s) {
        place(c.kind, c.at.tx, c.at.ty);
        if (s === fs && !c.asleep && Math.hypot(c.at.tx - F.tx - 0.5, c.at.ty - F.ty - 1) < 3) warn(`${W}${c.kind} at ${c.at.tx},${c.at.ty} starts very close to the way in`);
        if (!c.asleep && arrivals.some((p) => Math.hypot(c.at.tx - p.tx, c.at.ty - p.ty) < 2)) warn(`${W}${c.kind} at ${c.at.tx},${c.at.ty} is awake right where Santa arrives`);
      }
      for (const p of c.route ?? []) if (p.storey === s && !ok(s, p.tx, p.ty)) err(`${W}${c.kind} route point ${p.tx},${p.ty} cannot be reached`);
    }
    for (const p of S.pickups) {
      if (p.kind !== 'cookie' && !CLOTHING.includes(p.kind)) err(`${W}unknown pickup ${p.kind}`);
      place(p.kind, p.tx, p.ty);
    }
  });
  if (L.mom) {
    if (L.mom.storey !== ts) err(`the mum is on storey "${L.storeys[L.mom.storey]?.name}", but the tree is on "${L.storeys[ts].name}"`);
    if (L.house === 1 && L.id !== 'demo') warn('the first house of a country should not have the mum');
  }
  if (!L.special && !L.storeys.some((S) => S.dogs.length)) warn('no dogs');
  if ((L.special === 'pet') !== !!L.pet) err('special "pet" and the pet position go together');
  if ((L.special === 'herders') !== !!L.herders?.length) err('special "herders" and the herder positions go together');
  if (L.special === 'traps' && !L.traps?.length) err('special "traps" needs traps');
  const cast: Partial<Record<NonNullable<LevelDef['special']>, [CreatureKind, number]>> = { outpost: ['husky', 6], puppies: ['puppy', 15], scissors: ['scissorman', 1], ghosts: ['ghostdog', 4], hotel: ['trike', 1], cat: ['cat', 1], castle: ['cat', 1] };
  const [who, many] = (L.special && cast[L.special]) ?? [null, 0], crew = L.creatures ?? [];
  if (crew.length !== many || crew.some((c) => c.kind !== who)) err(who ? `special "${L.special}" needs ${many} x ${who} and no other creatures` : 'creatures without a special house that uses them');
  for (const c of crew) {
    if (!L.storeys[c.at.storey]) err(`${c.kind} is on storey ${c.at.storey}, which does not exist`);
    // Storey -1 divides a route into two loops. Each loop must run over walkable tiles, and in the
    // trike's case in straight lines, as nothing steers it round furniture.
    const loops: StoreyPos[][] = [[]];
    for (const p of c.route ?? []) if (p.storey === -1) loops.push([]); else loops[loops.length - 1].push(p);
    for (const loop of loops) loop.forEach((p, i) => {
      if (!L.storeys[p.storey]) { err(`${c.kind} route point ${p.tx},${p.ty} is on storey ${p.storey}, which does not exist`); return; }
      if (c.kind !== 'trike') return;
      const q = loop[(i + 1) % loop.length], dx = Math.sign(q.tx - p.tx), dy = Math.sign(q.ty - p.ty);
      if (q.storey !== p.storey || (dx && dy)) err(`trike route ${p.tx},${p.ty} - ${q.tx},${q.ty} is not a straight line`);
      else for (let x = p.tx, y = p.ty; x !== q.tx || y !== q.ty; x += dx, y += dy) if (!free(p.storey, x, y)) err(`trike route is blocked at ${x},${y}`);
    });
  }
  if (L.midnight !== undefined && L.special !== 'pet') warn('midnight only matters in the pet house');
  for (const p of [...(L.traps ?? []).map((t) => t.at), ...(L.pet ? [L.pet] : []), ...(L.herders ?? [])]) if (!L.storeys[p.storey]) err(`a trap, pet or herder is on storey ${p.storey}, which does not exist`);
  // Everything must stay reachable without touching a trap; only paint cans may be timed instead.
  const shut = new Set((L.traps ?? []).filter((t) => ['hotknob', 'toycars'].includes(t.kind)).map((t) => `${t.at.storey}:${t.at.tx},${t.at.ty}`));
  if (shut.size) {
    const safe = flood([[fs, fronts[0], F.ty + F.h]], shut);
    for (const k of reach) if (!shut.has(k) && !safe.has(k)) warn(`floor tile ${k} can only be reached across a trap`);
    if (!sides.some((p) => safe.has(p.join(':').replace(/:(\d+)$/, ',$1')))) err('the tree can only be reached across a trap');
  }
  return out;
}

export function validateAll(levels: LevelDef[]): Problem[] {
  const out = levels.flatMap(validateLevel), ids = new Set<string>();
  for (const l of levels) { if (ids.has(l.id)) out.push({ level: l.id, severity: 'error', text: 'duplicate id' }); ids.add(l.id); }
  return out;
}
