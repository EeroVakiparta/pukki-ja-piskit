// Which houses one playthrough visits. Three per country, drawn from a pool of five:
// the first is always one of the two short ones, and the order is easy to hard.
import { CLOTHING, COUNTRY_ORDER, type ClothingId, type LevelDef } from '../types';
import { LEVELS } from '../levels';
import { DEMO } from '../levels/demo';
import { DIEHARD_LEVELS } from '../levels/diehard';
import { BONUS_LEVELS } from '../levels/bonus';
import { MODE } from './config';

export const HOUSES_PER_VISIT = 3;
const pool = LEVELS.filter((l) => !l.bonus);
/** Closes its country in Die Hard mode. */
const BONUS: LevelDef[] = DIEHARD_LEVELS;
/** Everything outside the normal draw; the film houses are only in the dev menu for now. */
export const EXTRA: LevelDef[] = [...DIEHARD_LEVELS, ...BONUS_LEVELS];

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

/** The houses of one run. In Die Hard mode the bonus house closes its country. */
export function drawRun(seed: number, diehard = MODE.diehard): LevelDef[] {
  const rnd = random(seed);
  return COUNTRY_ORDER.flatMap((c) => {
    const all = pool.filter((l) => l.country === c).sort((a, b) => a.house - b.house);
    const picked = [all.splice(Math.floor(rnd() * 2), 1)[0]];
    while (picked.length < HOUSES_PER_VISIT) picked.push(all.splice(Math.floor(rnd() * all.length), 1)[0]);
    picked.sort((a, b) => a.house - b.house);
    return [...picked, ...(diehard ? BONUS.filter((l) => l.country === c) : [])];
  });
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
