// GET /api/scores -> { scores: top 50 }. POST a score -> { scores, rank }.
// One small JSON file in Vercel Blob. Stores the name and the result, nothing else.
// One list for both games: the 3D game's pages call this function on the 2D site (FRIENDS below).
import { BlobNotFoundError, BlobPreconditionFailedError, head, put } from '@vercel/blob';

declare const process: { env: Record<string, string | undefined> };

const FILE = 'scores.json', KEEP = 200, SHOW = 50, MAX_BODY = 1024, TRIES = 4;
/** What a perfect run can reach (drawRun in src/game/run.ts). Update with the houses.
 *  15 houses: 11 normal ones (USA 2, Finland 2, Switzerland 2, Japan 3, Vietnam 2: any of a country's five in any order: at most 5 + 6 + 6 + 10 + 8 = 35 gifts)
 *  and 4 special ones (at most 4 + 4 + 4 + 3 = 15: only three of them have four gifts). Die Hard mode has the same 15. */
const LIMITS = { normal: { houses: 15, gifts: 50 }, diehard: { houses: 15, gifts: 50 } } as const;
const GIFTS_PER_HOUSE = 4, CLOTHES = 6, MAX_TIME = 6 * 3600, SECONDS_PER_HOUSE = 4;
const NAME = /^[A-Za-z0-9ÄÖÅäöå](?:[A-Za-z0-9ÄÖÅäöå ]{0,10}[A-Za-z0-9ÄÖÅäöå])?$/;

type Mode = keyof typeof LIMITS;
type GameId = '2d' | '3d';
/** `game`: which of the two games (entries from before the shared list have none: they are 2D). `continued`: a run picked up again after a reload. */
interface Score { name: string; gifts: number; houses: number; clothes: number; time: number; mode: Mode; game?: GameId; continued?: true }

/** Other sites whose pages may read and send: the 3D game, and a game run on a developer's own machine. Nobody else, no wildcard. */
const FRIENDS = ['https://pukki-ja-piskit-3d.vercel.app'], LOCAL = /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d{1,5})?$/;
const friend = (req: Request): string | null => { const o = req.headers.get('origin'); return o && (FRIENDS.includes(o) || LOCAL.test(o)) ? o : null; };
/** The headers that let a friend's page read the answer. */
const cors = (req: Request): Record<string, string> => { const o = friend(req); return { Vary: 'Origin', ...(o ? { 'Access-Control-Allow-Origin': o } : {}) }; };

const reply = (status: number, body: unknown, more: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...more } });

const better = (a: Score, b: Score) => b.gifts - a.gifts || b.houses - a.houses || b.clothes - a.clothes || a.time - b.time;
const ready = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

/** Only pages of this very site and of the friends above. Browsers always send Origin with a POST. */
function sameOrigin(req: Request, write: boolean): boolean {
  if (friend(req)) return true;
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin' && !(site === 'none' && !write)) return false;
  const origin = req.headers.get('origin');
  if (!origin) return !write;
  try { return new URL(origin).host === (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? new URL(req.url).host); } catch { return false; }
}

// Per address, in this instance's memory only: never written anywhere.
const WINDOW = 60_000, PER_WINDOW = 6;
const recent = new Map<string, number[]>();
function tooMany(req: Request): boolean {
  const ip = req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? '?', now = Date.now();
  if (recent.size > 2000) for (const [k, v] of recent) if (now - v[v.length - 1] > WINDOW) recent.delete(k);
  const list = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (list.length >= PER_WINDOW) return true;
  list.push(now); recent.set(ip, list);
  return false;
}

/** Reads at most MAX_BODY bytes; null = too long. */
async function readBody(req: Request): Promise<string | null> {
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY) return null;
  if (!req.body) return '';
  const reader = req.body.getReader(), text = new TextDecoder();
  let size = 0, out = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return out + text.decode();
    if ((size += value.byteLength) > MAX_BODY) { void reader.cancel(); return null; }
    out += text.decode(value, { stream: true });
  }
}

function parse(text: string): Score | null {
  let j: Record<string, unknown>;
  try { j = JSON.parse(text) as Record<string, unknown>; } catch { return null; }
  if (!j || typeof j !== 'object' || j.v !== 1 || typeof j.name !== 'string') return null;
  const mode = j.mode === 'normal' || j.mode === 'diehard' ? j.mode : null, name = j.name.normalize('NFC').trim();
  if (!mode || !NAME.test(name)) return null;
  const int = (v: unknown, lo: number, hi: number): v is number => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi;
  const { gifts, houses, clothes, time } = j, max = LIMITS[mode];
  if (!int(houses, 0, max.houses) || !int(gifts, 0, max.gifts) || !int(clothes, 0, CLOTHES) || !int(time, 1, MAX_TIME)) return null;
  // No more gifts than those houses and the one he was caught in can take, and nobody is that quick.
  if (gifts < houses || gifts > (houses + 1) * GIFTS_PER_HOUSE || time < houses * SECONDS_PER_HOUSE) return null;
  if (j.game !== undefined && j.game !== '2d' && j.game !== '3d') return null;
  if (j.continued !== undefined && typeof j.continued !== 'boolean') return null;
  return { name, gifts, houses, clothes, time, mode, game: j.game === '3d' ? '3d' : '2d', ...(j.continued ? { continued: true as const } : {}) };
}
/** As the pages get them: every entry says which game. */
const shown = (list: Score[]) => list.slice(0, SHOW).map((s) => ({ ...s, game: s.game === '3d' ? '3d' : '2d' }));

/** Straight from storage, past every cache. Throws when it cannot be read, so a hiccup never wipes the list. */
async function load(): Promise<{ scores: Score[]; etag: string | null }> {
  for (let i = 0; i < 3; i++) {
    let info;
    try { info = await head(FILE); } catch (e) { if (e instanceof BlobNotFoundError) return { scores: [], etag: null }; throw e; }
    const r = await fetch(`${info.url}?fresh=${Date.now()}-${Math.random().toString(36).slice(2)}`, { cache: 'no-store' });
    if (!r.ok) throw new Error('unreadable');
    const bytes = await r.arrayBuffer();
    if (bytes.byteLength !== info.size) continue; // an older copy, or saved over in this very moment
    const j = JSON.parse(new TextDecoder().decode(bytes)) as { scores: Score[] };
    if (!Array.isArray(j.scores)) throw new Error('unreadable');
    return { scores: j.scores, etag: info.etag };
  }
  throw new Error('stale');
}

/** The question a browser asks before a friend's page may POST. */
export async function OPTIONS(req: Request): Promise<Response> {
  const h = { 'Cache-Control': 'no-store', ...cors(req) };
  if (!friend(req)) return new Response(null, { status: 403, headers: h });
  return new Response(null, { status: 204, headers: { ...h, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
}

export async function GET(req: Request): Promise<Response> {
  const say = (status: number, body: unknown) => reply(status, body, cors(req));
  if (!sameOrigin(req, false)) return say(403, { error: 'forbidden' });
  if (!ready()) return say(503, { error: 'no storage' });
  try { return say(200, { scores: shown((await load()).scores) }); } catch { return say(503, { error: 'storage' }); }
}

export async function POST(req: Request): Promise<Response> {
  const say = (status: number, body: unknown, more: Record<string, string> = {}) => reply(status, body, { ...cors(req), ...more });
  if (!sameOrigin(req, true)) return say(403, { error: 'forbidden' });
  if (!ready()) return say(503, { error: 'no storage' });
  if (tooMany(req)) return say(429, { error: 'slow down' }, { 'Retry-After': '60' });
  if (!/^application\/json\b/i.test(req.headers.get('content-type') ?? '')) return say(415, { error: 'json only' });
  let text: string | null;
  try { text = await readBody(req); } catch { return say(400, { error: 'bad request' }); }
  if (text === null) return say(413, { error: 'too long' });
  const mine = parse(text);
  if (!mine) return say(400, { error: 'bad score' });
  try {
    for (let i = 0; i < TRIES; i++) {
      const { scores, etag } = await load();
      const all = [...scores, mine].sort(better).slice(0, KEEP), at = all.indexOf(mine);
      if (at < 0) return say(200, { scores: shown(all), rank: null });
      try {
        await put(FILE, JSON.stringify({ scores: all }), {
          access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json',
          cacheControlMaxAge: 60, // the shortest Blob allows; load() skips the cache anyway
          ...(etag ? { ifMatch: etag } : {}),
        });
        return say(200, { scores: shown(all), rank: at + 1 });
      } catch (e) {
        // Somebody else saved in between: read again and retry.
        if (!(e instanceof BlobPreconditionFailedError)) throw e;
        await new Promise((r) => setTimeout(r, 40 + Math.random() * 120));
      }
    }
  } catch { /* below */ }
  return say(503, { error: 'storage' });
}
