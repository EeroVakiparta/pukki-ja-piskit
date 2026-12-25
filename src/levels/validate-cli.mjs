// node src/levels/validate-cli.mjs — checks all houses, exit code 1 on errors.
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { LEVELS } = await vite.ssrLoadModule('/src/levels/index.ts');
  const { DEMO } = await vite.ssrLoadModule('/src/levels/demo.ts');
  const { DIEHARD_LEVELS } = await vite.ssrLoadModule('/src/levels/diehard.ts');
  const { BONUS_LEVELS } = await vite.ssrLoadModule('/src/levels/bonus.ts');
  const { CASTLE_LEVELS } = await vite.ssrLoadModule('/src/levels/special-castle.ts');
  const { NIGHTINGALE } = await vite.ssrLoadModule('/src/levels/special-nightingale.ts');
  const { validateAll } = await vite.ssrLoadModule('/src/levels/validate.ts');
  const bad = validateAll([...LEVELS, ...DIEHARD_LEVELS, ...BONUS_LEVELS, ...CASTLE_LEVELS, NIGHTINGALE, DEMO]);
  for (const p of bad) console.log(`${p.severity.toUpperCase().padEnd(8)}${p.level.padEnd(15)}${p.text}`);
  const errors = bad.filter((p) => p.severity === 'error').length;
  console.log(`${LEVELS.length} houses + ${DIEHARD_LEVELS.length + BONUS_LEVELS.length + CASTLE_LEVELS.length} bonus + demo, ${errors} errors, ${bad.length - errors} warnings`);
  process.exitCode = errors ? 1 : 0;
} finally {
  await vite.close();
}
