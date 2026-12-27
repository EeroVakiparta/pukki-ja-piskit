// The language of the game: English or Finnish. The words themselves are in strings.ts.
// `?lang=fi|en` wins for one visit and is not saved; the flags on the title save the choice as `pukki.lang`; the first
// visit follows the browser. Ask for a text when it is drawn, never at module load: the language can change at any time.
import { DATA_FI, STRINGS } from './strings';

export type Lang = 'en' | 'fi';
export type Key = keyof typeof STRINGS;
const KEY = 'pukki.lang';
const isLang = (s: string | null | undefined): s is Lang => s === 'en' || s === 'fi';

function first(): Lang {
  if (typeof window === 'undefined') return 'en'; // the validator and other scripts
  const flag = new URLSearchParams(location.search).get('lang');
  if (isLang(flag)) return flag;
  try { const saved = localStorage.getItem(KEY); if (isLang(saved)) return saved; } catch { /* private mode */ }
  return (navigator.language || '').toLowerCase().startsWith('fi') ? 'fi' : 'en';
}
let now: Lang = first();

export const lang = (): Lang => now;
export function setLang(l: Lang) {
  now = l;
  try { localStorage.setItem(KEY, l); } catch { /* private mode: it lasts as long as the page */ }
  applyDom();
}
/** The text for `key`, with `{name}` filled in from `p`. */
export function tr(key: Key, p?: Record<string, string | number>): string {
  const s: string = STRINGS[key][now === 'fi' ? 1 : 0];
  return p ? s.replace(/\{(\w+)\}/g, (all, k: string) => (k in p ? String(p[k]) : all)) : s;
}
/** English words out of the level data; names in other languages come back as they are. */
export const trData = (s: string): string => (now === 'fi' ? DATA_FI[s] ?? s : s);
/** A number as it is written: 2.5 or 2,5. */
export const trNum = (v: number | string): string => (now === 'fi' ? String(v).replace('.', ',') : String(v));

/** The few texts that live in index.html. */
export function applyDom() {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = now;
  const turn = document.getElementById('turn'); if (turn) turn.textContent = tr('turn');
  document.getElementById('game')?.setAttribute('aria-label', tr('canvas'));
}
