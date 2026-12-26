// Which houses one playthrough visits: 15, of which houses 3, 6, 9 and 15 are special ones
// (docs/DESIGN.md, "Round: specials in the run"). The other 11 are drawn per country from its
// pool of five, any of them in any order; only a new player's very first house is fixed (usa-1).
import { CLOTHING, COUNTRY_ORDER, type ClothingId, type CountryId, type LevelDef } from '../types';
import { LEVELS } from '../levels';
import { DEMO } from '../levels/demo';
import { DIEHARD_LEVELS } from '../levels/diehard';
import { BONUS_LEVELS } from '../levels/bonus';
import { CASTLE_LEVELS } from '../levels/special-castle';
import { NIGHTINGALE } from '../levels/special-nightingale';
import { MODE } from './config';

/** Normal houses per country, in COUNTRY_ORDER. A special house follows the USA, Finland, Switzerland and Vietnam. */
export const HOUSES_PER_VISIT: Record<CountryId, number> = { usa: 2, finland: 2, switzerland: 2, japan: 3, vietnam: 2 };
/** The special house comes after these countries: houses 3, 6, 9 and 15 of the run. */
const SPECIAL_AFTER: readonly CountryId[] = ['usa', 'finland', 'switzerland', 'vietnam'];
export const SPECIAL_SLOTS = [3, 6, 9, 15] as const;
const pool = LEVELS.filter((l) => !l.bonus);
/** The tower: the longest one. Only ever the finale; always the finale in Die Hard mode. */
const BONUS: LevelDef[] = DIEHARD_LEVELS;
/** Everything outside the country pools: the special houses of a run, and the dev menu's list. */
export const EXTRA: LevelDef[] = [...DIEHARD_LEVELS, ...BONUS_LEVELS, NIGHTINGALE, ...CASTLE_LEVELS];
/** A new player's house 1: the smallest one, one gift and one dog. Every other normal house is drawn. */
const GENTLE = 'usa-1';
/** Whoever has met no special house yet is new, however many runs he began. */
const isNew = (h: History) => h.runs === 0 || !h.seen.length;
/** How often the tower is the finale, for a player who has finished or started a run before. */
const TOWER_CHANCE = 0.25;

// ---- What this player has met before (this device only) ----
const RUNS = 'pukki.runs', SEEN = 'pukki.seen', FINISHED = 'pukki.finished';
const read = (k: string) => { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } };
const write = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* private mode, or no storage at all */ } };
export interface History { /** Runs started on this device. 0 = first playthrough. */ runs: number; /** Ids of the special houses he has dropped into. */ seen: string[]; /** Runs played to their end screen, won or lost: the first one opens the Grinch run on the title. */ finished: number }
export const history = (): History => ({ runs: Math.max(0, Math.floor(Number(read(RUNS)) || 0)), seen: read(SEEN).split(',').filter((id) => EXTRA.some((l) => l.id === id)), finished: Math.max(0, Math.floor(Number(read(FINISHED)) || 0)) });
/** A real run begins. */
export function noteRun() { write(RUNS, String(history().runs + 1)); }
/** A real run reached its end screen. */
export function noteFinished() { write(FINISHED, String(history().finished + 1)); }
export function noteSeen(id: string) { const h = history(); if (!h.seen.includes(id)) write(SEEN, [...h.seen, id].join(',')); }
/** Dev menu: the next run is a first playthrough again (or, `first` false, is not). */
export function setFirstRun(first: boolean) { write(RUNS, first ? null : String(Math.max(1, history().runs))); if (first) { write(SEEN, null); write(FINISHED, null); } }

/** "traps" or "bonus-traps" or "diehard": the names of ?specials=. */
export const specialById = (name: string): LevelDef | null => EXTRA.find((l) => l.id === name || l.id === `bonus-${name}` || l.id === `${name}-1`) ?? null;

export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const newSeed = () => Math.floor(Math.random() * 1e9);

export interface RunOptions { diehard?: boolean; history?: History; /** ?specials=: fixes the special at house 3, 6, 9, 15 ('' = as drawn). */ forced?: string[] | null }

/** The four special houses of a run, in order. The same seed and the same history give the same four. */
function drawSpecials(rnd: () => number, o: Required<RunOptions>): LevelDef[] {
  const h = o.history, out: LevelDef[] = [], film = [...BONUS_LEVELS] /* the new houses (NIGHTINGALE, CASTLE_LEVELS) stay in the dev menu until they have been played through */;
  /** Never twice in a run; the ones he has not met come first. */
  const pick = (from: LevelDef[]) => {
    const free = from.filter((l) => !out.includes(l)), fresh = free.filter((l) => !h.seen.includes(l.id)), list = fresh.length ? fresh : free;
    return list[Math.floor(rnd() * list.length)];
  };
  SPECIAL_SLOTS.forEach((_, i) => {
    const want = o.forced?.[i] ? specialById(o.forced[i]) : null, last = i === SPECIAL_SLOTS.length - 1;
    // The dice roll every time, so that forcing one house leaves the others as they were.
    const tower = rnd() < TOWER_CHANCE, any = pick(film);
    let L: LevelDef;
    if (want && !out.includes(want)) L = want;
    else if (last && (o.diehard || (tower && h.runs > 0)) && !out.includes(BONUS[0])) L = BONUS[0];
    // Every place is open to every special house, for a new player too.
    else L = any;
    out.push(L);
  });
  return out;
}

/** The houses of one run: 15, the special ones at 3, 6, 9 and 15. */
export function drawRun(seed: number, opts: RunOptions = {}): LevelDef[] {
  const rnd = random(seed), o = { diehard: opts.diehard ?? MODE.diehard, history: opts.history ?? history(), forced: opts.forced ?? null };
  const normal = COUNTRY_ORDER.map((c) => {
    const all = pool.filter((l) => l.country === c).sort((a, b) => a.house - b.house), picked: LevelDef[] = [];
    // The dice roll for a new player's first house too, so that the same seed gives him the same later houses.
    const first = Math.floor(rnd() * all.length), gentle = all.findIndex((l) => l.id === GENTLE);
    picked.push(all.splice(gentle >= 0 && isNew(o.history) ? gentle : first, 1)[0]);
    // Drawn one by one and kept in that order: which houses and in what order are both up to the seed.
    while (picked.length < HOUSES_PER_VISIT[c]) picked.push(all.splice(Math.floor(rnd() * all.length), 1)[0]);
    return picked;
  });
  const specials = drawSpecials(rnd, o);
  return drawMums(COUNTRY_ORDER.flatMap((c, i) => [...normal[i], ...(SPECIAL_AFTER.includes(c) ? [specials[SPECIAL_AFTER.indexOf(c)]] : [])]), seed);
}

/** How often a run has two mums and not one. */
const TWO_MUMS = 0.5;
/**
 * The mum (easter egg): `mom` in a level file is where she can stand, and a run keeps her in one or two of its houses
 * and takes her out of the others. Never in the first house, never in two houses next to each other, and a second mum
 * is from another country when one is free. A special house is never drawn; one that has her in its file keeps her and
 * counts. The same seed and the same houses give the same mums. A house opened alone (?level=, the dev menu) is not a
 * run and keeps what its file says.
 */
export function drawMums(run: LevelDef[], seed: number): LevelDef[] {
  const rnd = random((seed ^ 0x6d756d73) >>> 0), keep = run.map((l, i) => (l.bonus && l.mom ? i : -1)).filter((i) => i >= 0).slice(0, 2);
  const want = rnd() < TWO_MUMS ? 2 : 1;
  while (keep.length < want) {
    const free = run.map((_, i) => i).filter((i) => i > 0 && !!run[i].mom && !run[i].bonus && keep.every((k) => Math.abs(k - i) > 1));
    const abroad = free.filter((i) => keep.every((k) => run[k].country !== run[i].country)), from = abroad.length ? abroad : free;
    if (!from.length) break;
    // The country first: Japan's three houses do not make her Japanese more often.
    const lands = [...new Set(from.map((i) => run[i].country))], land = lands[Math.floor(rnd() * lands.length)], there = from.filter((i) => run[i].country === land);
    keep.push(there[Math.floor(rnd() * there.length)]);
  }
  return run.map((l, i) => (l.mom && !keep.includes(i) ? { ...l, mom: undefined } : l));
}
/** Which houses of a run have the mum (house numbers from 0). */
export const mumHouses = (run: LevelDef[]): number[] => run.map((l, i) => (l.mom ? i : -1)).filter((i) => i >= 0);

/** A run by its house ids (one kept over a reload): what was drawn then, whatever the history says now. With the run's seed, its mums too. */
export function runFromIds(ids: string[], seed?: number): LevelDef[] | null {
  const run = ids.map((id) => [...pool, ...EXTRA].find((l) => l.id === id));
  return run.every((l): l is LevelDef => !!l) ? (seed === undefined ? run : drawMums(run, seed)) : null;
}

/** In a run, a special house away from the country the run is in: flown to and back, outside that country's count. */
export function isDetour(run: LevelDef[], i: number): boolean {
  const L = run[i], before = run[i - 1];
  return !!L?.bonus && (!!L.detour?.spot || !before || before.bonus === true || before.country !== L.country);
}

/** Every house in order, for jumping straight into one of them (dev menu, ?level=). */
export function allHouses(id: string): LevelDef[] {
  if (id === DEMO.id) return [DEMO];
  return COUNTRY_ORDER.flatMap((c) => [...pool, ...EXTRA].filter((l) => l.country === c && (!l.bonus || l.id === id || (MODE.diehard && BONUS.includes(l)))).sort((a, b) => a.house - b.house));
}

type Wardrobe = Record<ClothingId, boolean>;
/** What he wears when this house starts: some houses take a piece away for a while. */
export function clothesFor(L: LevelDef, wearing: Wardrobe): Wardrobe {
  const out = { ...wearing }, gone = (L.start?.without ?? []).filter((c) => out[c]);
  for (const c of gone) out[c] = false;
  // Never into a house with nothing on.
  if (gone.length && !CLOTHING.some((c) => out[c])) out[gone[0]] = true;
  return out;
}
/** ...and gives it back at the end. */
export function clothesAfter(L: LevelDef, before: Wardrobe, now: Wardrobe): Wardrobe {
  const out = { ...now };
  for (const c of L.start?.without ?? []) if (before[c]) out[c] = true;
  return out;
}
