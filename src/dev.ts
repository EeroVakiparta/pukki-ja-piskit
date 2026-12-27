// Development mode: a small DEV tab that opens a menu to pick any house and
// to switch god mode (no clothes lost) on or off.
// Turn on:  add ?dev=1 to the address once, or tap the top-left corner of the
//           screen five times quickly. Turn off: ?dev=0 or the menu's button.
// The choice is remembered on the device (localStorage).
import type { LevelDef } from './types';
import { history, setFirstRun, SPECIAL_SLOTS } from './game/run';
import { tr, trData } from './game/i18n';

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
  head.append(el('b', '', tr('dev.title')));
  const x = el('button', 'dev-x', '×');
  x.addEventListener('click', close);
  head.append(x);
  panel.append(head);

  const god = el('button', 'dev-toggle' + (get(GOD) ? ' on' : ''), tr('dev.god', { v: tr(get(GOD) ? 'dev.on' : 'dev.off') }));
  god.addEventListener('click', () => { set(GOD, !get(GOD)); go({ god: null }); });
  panel.append(god);
  panel.append(el('div', 'dev-note', tr('dev.godNote')));

  const hard = el('button', 'dev-toggle' + (get(HARD) ? ' on' : ''), tr('dev.hard', { v: tr(get(HARD) ? 'dev.on' : 'dev.off') }));
  hard.addEventListener('click', () => { set(HARD, !get(HARD)); go({}); });
  panel.append(hard);
  panel.append(el('div', 'dev-note', tr('dev.hardNote')));

  const grinch = el('button', 'dev-toggle' + (get(GRINCH) ? ' on' : ''), tr('dev.grinch', { v: tr(get(GRINCH) ? 'dev.on' : 'dev.off') }));
  grinch.addEventListener('click', () => { set(GRINCH, !get(GRINCH)); go({}); });
  panel.append(grinch);
  panel.append(el('div', 'dev-note', tr('dev.grinchNote')));

  const intros = el('button', 'dev-toggle' + (get(NO_INTROS) ? ' on' : ''), tr('dev.intros', { v: tr(get(NO_INTROS) ? 'dev.on' : 'dev.off') }));
  intros.addEventListener('click', () => { set(NO_INTROS, !get(NO_INTROS)); go({}); });
  panel.append(intros);

  // What the game remembers of this player (pukki.runs, pukki.seen) decides the special houses of a run.
  const h = history(), isFirst = h.runs === 0;
  const first = el('button', 'dev-toggle' + (isFirst ? ' on' : ''), tr('dev.first', { v: tr(isFirst ? 'dev.yes' : 'dev.no') }));
  first.addEventListener('click', () => { setFirstRun(!isFirst); go({}); });
  panel.append(first);
  panel.append(el('div', 'dev-note', tr('dev.firstNote', { n: h.runs, met: h.seen.length ? h.seen.map((id) => id.replace('bonus-', '')).join(', ') : tr('dev.none') })));

  // ?specials=: which special house is at 3, 6, 9 and 15. Such a run is not sent to the high scores.
  const forced = q.get('specials')?.split(',') ?? [];
  const pickRow = el('div', 'dev-row');
  const picks = SPECIAL_SLOTS.map((n, i) => {
    const sel = el('select', 'dev-pick');
    sel.append(new Option(tr('dev.drawn', { n }), ''));
    for (const l of bonus) { const id = l.id.replace('bonus-', '').replace(/-1$/, ''); sel.append(new Option(`${n}: ${trData(l.name)}`, id, false, forced[i] === id)); }
    pickRow.append(sel);
    return sel;
  });
  panel.append(el('div', 'dev-country', tr('dev.specials')));
  panel.append(pickRow);
  const force = el('button', 'dev-toggle' + (forced.some(Boolean) ? ' on' : ''), tr('dev.force'));
  force.addEventListener('click', () => { const v = picks.map((s) => s.value); go({ level: null, specials: v.some(Boolean) ? v.join(',') : null }); });
  panel.append(force);

  const full = el('button', 'dev-toggle', tr('dev.full'));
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
      b.append(el('b', '', list === extra ? l.id : l.bonus ? '★' : String(l.house)));
      b.append(el('span', '', trData(l.name)));
      b.append(el('i', '', `${tr(storeys === 1 ? 'floor.one' : 'floor.many', { n: storeys })}${l.elevators?.length ? tr('dev.lift') : ''}`));
      b.addEventListener('click', () => go({ level: l.id }));
      row.append(b);
    }
    panel.append(row);
  };
  for (const [c, list] of groups) section(tr(`country.${list[0].country}`), list);
  if (bonus.length) section(tr('hud.bonus'), bonus);
  if (extra.length) section(tr('hud.test'), extra);

  const off = el('button', 'dev-off', tr('dev.turnOff'));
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
  const tab = el('button', 'dev-tab', [tr('dev.tab'), get(GOD) ? tr('dev.tabGod') : '', get(HARD) ? tr('dev.tabHard') : '', get(GRINCH) ? tr('dev.tabGrinch') : ''].filter(Boolean).join(' · '));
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
