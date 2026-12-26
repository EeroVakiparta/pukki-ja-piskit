// Development mode: a small DEV tab that opens a menu to pick any house and
// to switch god mode (no clothes lost) on or off.
// Turn on:  add ?dev=1 to the address once, or tap the top-left corner of the
//           screen five times quickly. Turn off: ?dev=0 or the menu's button.
// The choice is remembered on the device (localStorage).
import type { LevelDef } from './types';
import { history, setFirstRun, SPECIAL_SLOTS } from './game/run';

const ON = 'pukki.dev';
const GOD = 'pukki.dev.god';
const HARD = 'pukki.dev.diehard';
const GRINCH = 'pukki.dev.grinch';
const NO_INTROS = 'pukki.dev.nointros';

function get(key: string): boolean {
  try { return localStorage.getItem(key) === '1'; } catch { return false; }
}
function set(key: string, v: boolean): void {
  try { if (v) localStorage.setItem(key, '1'); else localStorage.removeItem(key); } catch { /* private mode */ }
}

function allOff(): void { for (const k of [ON, GOD, HARD, GRINCH, NO_INTROS]) set(k, false); }

const q = new URLSearchParams(location.search);
if (q.get('dev') === '1') set(ON, true);
if (q.get('dev') === '0') { allOff(); }

export const devOn = (): boolean => get(ON);
/** God mode from the dev menu (the ?god=1 flag still works on its own). */
export const devGod = (): boolean => devOn() && get(GOD);

/** Die Hard mode: harder dogs and mum, one more house (DIEHARD in game/config.ts). Dev menu only for now. */
export const devDieHard = (): boolean => devOn() && get(HARD);
/** Grinch night in every normal house: Santa takes the gifts. */
export const devGrinch = (): boolean => devOn() && get(GRINCH);
/** Leaves out the pages that introduce new breeds. */
export const devSkipIntros = (): boolean => devOn() && get(NO_INTROS);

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

function buildMenu(levels: LevelDef[], bonus: LevelDef[], extra: LevelDef[]): HTMLElement {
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

  const hard = el('button', 'dev-toggle' + (get(HARD) ? ' on' : ''), `Die Hard mode: ${get(HARD) ? 'ON' : 'off'}`);
  hard.addEventListener('click', () => { set(HARD, !get(HARD)); go({}); });
  panel.append(hard);
  panel.append(el('div', 'dev-note', 'Die Hard mode: dogs run faster, see and hear further, wake easily, rip sooner and open doors faster. Cookies last shorter and only one piece of clothing can be found per house. The mum outruns Santa (she is in the Test house, Finland 4 and Japan 3). The tower is always the last house.'));

  const grinch = el('button', 'dev-toggle' + (get(GRINCH) ? ' on' : ''), `Grinch night: ${get(GRINCH) ? 'ON' : 'off'}`);
  grinch.addEventListener('click', () => { set(GRINCH, !get(GRINCH)); go({}); });
  panel.append(grinch);
  panel.append(el('div', 'dev-note', 'Grinch night: in every normal house a green Santa takes the gifts. After the last one the tree falls and all the dogs wake up. No high scores. The three houses with rules of their own (traps, pet, herders) stay as they are.'));

  const intros = el('button', 'dev-toggle' + (get(NO_INTROS) ? ' on' : ''), `Skip dog intros: ${get(NO_INTROS) ? 'ON' : 'off'}`);
  intros.addEventListener('click', () => { set(NO_INTROS, !get(NO_INTROS)); go({}); });
  panel.append(intros);

  // What the game remembers of this player (pukki.runs, pukki.seen) decides the special houses of a run.
  const h = history(), isFirst = h.runs === 0;
  const first = el('button', 'dev-toggle' + (isFirst ? ' on' : ''), `Next run is a first playthrough: ${isFirst ? 'YES' : 'no'}`);
  first.addEventListener('click', () => { setFirstRun(!isFirst); go({}); });
  panel.append(first);
  panel.append(el('div', 'dev-note', `Runs begun on this device: ${h.runs}. Special houses met: ${h.seen.length ? h.seen.map((id) => id.replace('bonus-', '')).join(', ') : 'none'}. YES forgets both: house 1 is the small brick ranch again and no special house counts as met.`));

  // ?specials=: which special house is at 3, 6, 9 and 15. Such a run is not sent to the high scores.
  const forced = q.get('specials')?.split(',') ?? [];
  const pickRow = el('div', 'dev-row');
  const picks = SPECIAL_SLOTS.map((n, i) => {
    const sel = el('select', 'dev-pick');
    sel.append(new Option(`${n}: as drawn`, ''));
    for (const l of bonus) { const id = l.id.replace('bonus-', '').replace(/-1$/, ''); sel.append(new Option(`${n}: ${l.name}`, id, false, forced[i] === id)); }
    pickRow.append(sel);
    return sel;
  });
  panel.append(el('div', 'dev-country', 'Special houses of the run'));
  panel.append(pickRow);
  const force = el('button', 'dev-toggle' + (forced.some(Boolean) ? ' on' : ''), 'Play a run with these special houses');
  force.addEventListener('click', () => { const v = picks.map((s) => s.value); go({ level: null, specials: v.some(Boolean) ? v.join(',') : null }); });
  panel.append(force);

  const full = el('button', 'dev-toggle', 'Play the whole game from the title');
  full.addEventListener('click', () => go({ level: null, specials: null }));
  panel.append(full);

  const groups = new Map<string, LevelDef[]>();
  for (const l of levels) groups.set(l.country, [...(groups.get(l.country) ?? []), l]);
  const section = (title: string, list: LevelDef[]) => {
    panel.append(el('div', 'dev-country', title));
    const row = el('div', 'dev-row');
    for (const l of list) {
      const storeys = l.storeys.length;
      const b = el('button', 'dev-house' + (l.id === current ? ' on' : ''));
      b.append(el('b', '', title === 'Test' ? l.id : l.bonus ? '★' : String(l.house)));
      b.append(el('span', '', l.name));
      b.append(el('i', '', `${storeys} ${storeys === 1 ? 'floor' : 'floors'}${l.elevators?.length ? ' · lift' : ''}`));
      b.addEventListener('click', () => go({ level: l.id }));
      row.append(b);
    }
    panel.append(row);
  };
  for (const [c, list] of groups) section(COUNTRY_NAMES[c] ?? c, list);
  if (bonus.length) section('Bonus', bonus);
  if (extra.length) section('Test', extra);

  const off = el('button', 'dev-off', 'Turn development mode off');
  off.addEventListener('click', () => { allOff(); go({ level: null, god: null, specials: null }); });
  panel.append(off);
  return wrap;
}

export function initDev(levels: LevelDef[], bonus: LevelDef[], extra: LevelDef[]): void {
  // Hidden switch: five quick taps in the top-left corner.
  let taps: number[] = [];
  window.addEventListener('pointerdown', (e) => {
    if (e.clientX > 56 || e.clientY > 56) { taps = []; return; }
    const now = performance.now();
    taps = [...taps.filter((t) => now - t < 2000), now];
    if (taps.length >= 5) { set(ON, !get(ON)); go({}); }
  }, { capture: true });

  if (!devOn()) return;
  const tab = el('button', 'dev-tab', ['DEV', get(GOD) ? 'GOD' : '', get(HARD) ? 'DIE HARD' : '', get(GRINCH) ? 'GRINCH' : ''].filter(Boolean).join(' · '));
  const stop = (e: Event) => e.stopPropagation();
  for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend']) tab.addEventListener(ev, stop);
  tab.addEventListener('click', () => {
    if (document.querySelector('.dev-menu')) return;
    const menu = buildMenu(levels, bonus, extra);
    for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'wheel', 'keydown']) menu.addEventListener(ev, stop);
    document.body.append(menu);
  });
  document.body.append(tab);
}
