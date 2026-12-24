// Development mode: a small DEV tab that opens a menu to pick any house and
// to switch god mode (no clothes lost) on or off.
// Turn on:  add ?dev=1 to the address once, or tap the top-left corner of the
//           screen five times quickly. Turn off: ?dev=0 or the menu's button.
// The choice is remembered on the device (localStorage).
import type { LevelDef } from './types';

const ON = 'pukki.dev';
const GOD = 'pukki.dev.god';
const ADULT = 'pukki.dev.adult';

function get(key: string): boolean {
  try { return localStorage.getItem(key) === '1'; } catch { return false; }
}
function set(key: string, v: boolean): void {
  try { if (v) localStorage.setItem(key, '1'); else localStorage.removeItem(key); } catch { /* private mode */ }
}

const q = new URLSearchParams(location.search);
if (q.get('dev') === '1') set(ON, true);
if (q.get('dev') === '0') { set(ON, false); set(GOD, false); set(ADULT, false); }

export const devOn = (): boolean => get(ON);
/** God mode from the dev menu (the ?god=1 flag still works on its own). */
export const devGod = (): boolean => devOn() && get(GOD);

/** Adult mode: the mum is far more aggressive. Dev menu only for now. */
export const devAdult = (): boolean => devOn() && get(ADULT);

function go(params: Record<string, string | null>): void {
  const u = new URL(location.href);
  u.searchParams.delete('dev');
  for (const [k, v] of Object.entries(params)) {
    if (v === null) u.searchParams.delete(k); else u.searchParams.set(k, v);
  }
  location.href = u.toString();
}

const COUNTRY_NAMES: Record<string, string> = {
  usa: 'USA', finland: 'Finland', switzerland: 'Switzerland', japan: 'Japan', vietnam: 'Vietnam',
};

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function buildMenu(levels: LevelDef[], extra: LevelDef[]): HTMLElement {
  const current = q.get('level');
  const wrap = el('div', 'dev-menu');
  const panel = el('div', 'dev-panel');
  wrap.append(panel);
  const close = () => wrap.remove();
  wrap.addEventListener('pointerdown', (e) => { if (e.target === wrap) close(); });

  const head = el('div', 'dev-head');
  head.append(el('b', '', 'Development mode'));
  const x = el('button', 'dev-x', '×');
  x.addEventListener('click', close);
  head.append(x);
  panel.append(head);

  const god = el('button', 'dev-toggle' + (get(GOD) ? ' on' : ''), `God mode: ${get(GOD) ? 'ON' : 'off'}`);
  god.addEventListener('click', () => { set(GOD, !get(GOD)); go({ god: null }); });
  panel.append(god);
  panel.append(el('div', 'dev-note', 'God mode: dogs still bite, but no clothes are lost. Changing it reloads the page.'));

  const adult = el('button', 'dev-toggle' + (get(ADULT) ? ' on' : ''), `Adult mode: ${get(ADULT) ? 'ON' : 'off'}`);
  adult.addEventListener('click', () => { set(ADULT, !get(ADULT)); go({}); });
  panel.append(adult);
  panel.append(el('div', 'dev-note', 'Adult mode: the mum runs faster than Santa, sees and hears much further, grabs sooner and is harder to shake off. She is in the Test house, Finland 4 and Japan 3.'));

  const full = el('button', 'dev-toggle', 'Play the whole game from the title');
  full.addEventListener('click', () => go({ level: null }));
  panel.append(full);

  const groups = new Map<string, LevelDef[]>();
  for (const l of levels) groups.set(l.country, [...(groups.get(l.country) ?? []), l]);
  const section = (title: string, list: LevelDef[]) => {
    panel.append(el('div', 'dev-country', title));
    const row = el('div', 'dev-row');
    for (const l of list) {
      const storeys = l.storeys.length;
      const b = el('button', 'dev-house' + (l.id === current ? ' on' : ''));
      b.append(el('b', '', title === 'Test' ? l.id : String(l.house)));
      b.append(el('span', '', l.name));
      b.append(el('i', '', `${storeys} ${storeys === 1 ? 'floor' : 'floors'}${l.elevators?.length ? ' · lift' : ''}`));
      b.addEventListener('click', () => go({ level: l.id }));
      row.append(b);
    }
    panel.append(row);
  };
  for (const [c, list] of groups) section(COUNTRY_NAMES[c] ?? c, list);
  if (extra.length) section('Test', extra);

  const off = el('button', 'dev-off', 'Turn development mode off');
  off.addEventListener('click', () => { set(ON, false); set(GOD, false); set(ADULT, false); go({ level: null, god: null }); });
  panel.append(off);
  return wrap;
}

export function initDev(levels: LevelDef[], extra: LevelDef[]): void {
  // Hidden switch: five quick taps in the top-left corner.
  let taps: number[] = [];
  window.addEventListener('pointerdown', (e) => {
    if (e.clientX > 56 || e.clientY > 56) { taps = []; return; }
    const now = performance.now();
    taps = [...taps.filter((t) => now - t < 2000), now];
    if (taps.length >= 5) { set(ON, !get(ON)); go({}); }
  }, { capture: true });

  if (!devOn()) return;
  const tab = el('button', 'dev-tab', ['DEV', get(GOD) ? 'GOD' : '', get(ADULT) ? '18+' : ''].filter(Boolean).join(' · '));
  const stop = (e: Event) => e.stopPropagation();
  for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend']) tab.addEventListener(ev, stop);
  tab.addEventListener('click', () => {
    if (document.querySelector('.dev-menu')) return;
    const menu = buildMenu(levels, extra);
    for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'keydown']) menu.addEventListener(ev, stop);
    document.body.append(menu);
  });
  document.body.append(tab);
}
