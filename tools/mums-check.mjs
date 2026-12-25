// node tools/mums-check.mjs [runs] — draws seeded runs and checks the mum rule (src/game/run.ts drawMums): one or two
// mums a run, never in house 1, never in neighbouring houses, never in a special house. Exit code 1 if a run breaks it.
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { drawRun, mumHouses, runFromIds } = await vite.ssrLoadModule('/src/game/run.ts');
  const runs = Number(process.argv[2]) || 200, count = { 1: 0, 2: 0 }, land = {}, slot = Array(15).fill(0), bad = [];
  for (let seed = 1; seed <= runs; seed++) for (const history of [{ runs: 0, seen: [] }, { runs: 3, seen: ['bonus-traps', 'bonus-puppies'] }]) {
    const run = drawRun(seed, { history, diehard: false }), at = mumHouses(run), why = [];
    if (run.length !== 15) why.push(`${run.length} houses`);
    if (at.length < 1 || at.length > 2) why.push(`${at.length} mums`);
    if (at.includes(0)) why.push('house 1');
    if (at.some((i) => run[i].bonus)) why.push('special house');
    if (at.length === 2 && at[1] - at[0] < 2) why.push('neighbours');
    const again = mumHouses(runFromIds(run.map((l) => l.id), seed));
    if (again.join() !== at.join()) why.push('differs after a reload');
    if (why.length) bad.push(`seed ${seed}: ${why.join(', ')} (${at.map((i) => `${i + 1} ${run[i].id}`).join(', ')})`);
    if (history.runs) continue;
    count[at.length] = (count[at.length] ?? 0) + 1;
    for (const i of at) { land[run[i].country] = (land[run[i].country] ?? 0) + 1; slot[i]++; }
  }
  console.log(`${runs} runs (seeds 1-${runs}, each with a new and an old player): one mum ${count[1]}, two mums ${count[2]}, other ${runs - count[1] - count[2]}`);
  console.log(`by country: ${Object.entries(land).map(([c, n]) => `${c} ${n}`).join(', ')}`);
  console.log(`by house of the run: ${slot.map((n, i) => `${i + 1}:${n}`).join(' ')}`);
  for (const b of bad) console.log(`BROKEN  ${b}`);
  console.log(bad.length ? `${bad.length} runs break the rule` : 'every run has one or two mums, none in house 1, none in a special house, none next to each other');
  process.exitCode = bad.length ? 1 : 0;
} finally {
  await vite.close();
}
