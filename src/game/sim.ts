// ?sim=20 — plays every house (or just ?level=...) N times with the bot, as fast
// as the machine can, and reports how hard it is. For tuning houses.
import type { LevelDef } from '../types';
import { Bot } from './bot';
import { clothesFor, random } from './run';
import { fullWardrobe } from './santa';
import { isGrinch } from './special';
import { World } from './world';

export interface SimRow { level: string; won: number; lost: number; stuck: number; seconds: number; piecesLost: number; latches: number; mounts: number; shakes: number; dogStuck: number }

export function simulate(L: LevelDef, runs: number, skill: number): SimRow {
  const row: SimRow = { level: L.id, won: 0, lost: 0, stuck: 0, seconds: 0, piecesLost: 0, latches: 0, mounts: 0, shakes: 0, dogStuck: 0 };
  for (let i = 0; i < runs; i++) {
    const w = new World(L, { wearing: clothesFor(L, fullWardrobe()), grinch: isGrinch(L) }), bot = new Bot(skill);
    const still = new Map<object, { x: number; y: number; t: number }>();
    while (w.phase !== 'done' && w.phase !== 'lost' && w.time < 240) {
      const c = bot.think(w, 1 / 60);
      w.update(c, 1 / 120); c.jumpPressed = c.usePressed = false; w.update(c, 1 / 120);
      for (const d of w.dogs) {
        const p = still.get(d) ?? { x: d.x, y: d.y, t: 0 };
        // A dog that wants to run but has not moved for 1.5 s.
        const wants = d.state === 'trophy' || d.state === 'return' || d.state === 'fetch' || (d.state === 'shoo' && !!d.goal) || (d.state === 'chase' && Math.hypot(d.x - w.santa.x, d.y - w.santa.y) > 130 && d.rest <= 0 && !w.santa.on);
        if (!wants || !d.goal && d.state === 'trophy' || Math.hypot(d.x - p.x, d.y - p.y) > 14) { p.x = d.x; p.y = d.y; p.t = 0; } else if ((p.t += 1 / 60) > 1.5) { row.dogStuck++; p.t = 0; }
        still.set(d, p);
      }
    }
    if (w.phase === 'done') row.won++; else if (w.phase === 'lost') row.lost++; else row.stuck++;
    row.seconds += w.time / runs; row.piecesLost += w.bites / runs; row.latches += w.latches / runs; row.mounts += w.mounts / runs; row.shakes += w.shakes / runs;
  }
  return row;
}

export function simReport(levels: LevelDef[], runs: number, skill: number): string {
  const n = (v: number) => v.toFixed(1).padStart(8), real = Math.random;
  // The same dice every time, so that two reports can be compared.
  Math.random = random(1);
  try { return `Bot with skill ${skill}, ${runs} runs per house, full clothes at the start\n\nhouse              won    lost   stuck    time  pieces latches  mounts  shakes dogstuck\n` +
    levels.map((l) => { const r = simulate(l, runs, skill); return l.id.padEnd(14) + [r.won, r.lost, r.stuck].map((v) => String(v).padStart(8)).join('') + n(r.seconds) + n(r.piecesLost) + n(r.latches) + n(r.mounts) + n(r.shakes) + String(r.dogStuck).padStart(8); }).join('\n'); } finally { Math.random = real; }
}
