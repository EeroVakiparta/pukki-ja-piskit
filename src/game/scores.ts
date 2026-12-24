// High scores: talks to /api/scores (api/scores.ts). Every failure is quiet: the
// game never waits for this and works without a connection.
export type ScoreMode = 'normal' | 'diehard';
export interface Score { name: string; gifts: number; houses: number; clothes: number; /** Seconds inside houses. */ time: number; mode: ScoreMode }
export interface ScoreList { scores: Score[]; /** 1-based place of the score just sent. */ rank: number | null }

const URL_ = '/api/scores', VERSION = 1, TIMEOUT = 8000, NAME_KEY = 'pukki.name';
export const NAME_MAX = 12;

/** Letters, digits, spaces and the Finnish letters. */
export const cleanName = (s: string) => s.normalize('NFC').replace(/[^A-Za-z0-9ÄÖÅäöå ]/g, '').replace(/ +/g, ' ').replace(/^ /, '').slice(0, NAME_MAX);
export function savedName(): string { try { return cleanName(localStorage.getItem(NAME_KEY) ?? ''); } catch { return ''; } }
export function saveName(n: string) { try { localStorage.setItem(NAME_KEY, n); } catch { /* private mode */ } }

const isScore = (v: unknown): v is Score => {
  const s = v as Score;
  return !!s && typeof s.name === 'string' && [s.gifts, s.houses, s.clothes, s.time].every(Number.isFinite);
};

/** Null = no connection (or no server). */
async function ask(init?: RequestInit): Promise<ScoreList | null> {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), TIMEOUT);
  try {
    const r = await fetch(URL_, { ...init, cache: 'no-store', signal: stop.signal });
    if (!r.ok) return null;
    const j = await r.json() as { scores?: unknown; rank?: unknown };
    return Array.isArray(j.scores) ? { scores: j.scores.filter(isScore), rank: typeof j.rank === 'number' ? j.rank : null } : null;
  } catch { return null; } finally { clearTimeout(timer); }
}
export const loadScores = () => ask();
export const sendScore = (s: Score) => ask({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...s, v: VERSION }) });
