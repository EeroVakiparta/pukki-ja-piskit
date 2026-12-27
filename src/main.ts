import './style.css';
import { audio } from './audio';
import { Game } from './game/game';
import type { Insets } from './game/hud';
import { Input } from './game/input';
import type { Screen } from './game/render';
import { Ui } from './game/ui';
import { LEVELS } from './levels';
import { DEMO } from './levels/demo';
import { validateAll } from './levels/validate';
import { devGod, devDieHard, devGrinch, devSkipIntros, initDev } from './dev';
import { EXTRA, drawRun } from './game/run';
import { applyDieHard, MODE } from './game/config';
import { applyDom } from './game/i18n';

const q = new URLSearchParams(location.search);
const seed = /^[0-9]+$/.test(q.get('seed') ?? '') ? Number(q.get('seed')) : null;
/** ?specials=traps,puppies,outpost,hotel fixes the special houses at 3, 6, 9 and 15 (an empty place = as drawn). */
const specials = q.get('specials')?.split(',').map((s) => s.trim()) ?? null;
applyDom();
const canvas = document.getElementById('game') as HTMLCanvasElement;
const probe = document.getElementById('insets')!;
const ctx = canvas.getContext('2d', { alpha: false })!;

if (q.has('validate') || import.meta.env.DEV) {
  const bad = validateAll([...LEVELS, ...EXTRA, DEMO]);
  for (const p of bad) console.warn(`[levels] ${p.level}: ${p.severity}: ${p.text}`);
  if (q.has('validate')) report(`${LEVELS.length + EXTRA.length} houses and the demo checked, ${bad.length} problems\n\n` + bad.map((p) => `${p.severity.toUpperCase()}  ${p.level}  ${p.text}`).join('\n'));
}
if (q.has('sim')) void import('./game/sim').then((m) => {
  const only = q.get('level');
  report(m.simReport((seed === null || only ? [...LEVELS, ...EXTRA, DEMO] : drawRun(seed, { forced: specials })).filter((l) => !only || l.id === only), Number(q.get('sim')) || 20, Number(q.get('skill') ?? 0.4)));
});

function report(text: string) {
  const pre = document.createElement('pre');
  pre.id = 'report';
  pre.textContent = text;
  document.body.append(pre);
}

if (devDieHard()) applyDieHard();
MODE.grinch = devGrinch() || q.get('grinch') === '1';

const screen: Screen = { w: 0, h: 0, dpr: 1 };
const ins: Insets = { top: 0, bottom: 0 };
let maxDpr = 2.5;

/** Fills a portrait phone; anything wider gets a centred portrait stage. */
function layout() {
  // The phone's keyboard is up for the name field: the page behind it stays as it is.
  if (document.body.classList.contains('typing')) return;
  const vw = window.innerWidth, vh = window.innerHeight;
  const w = Math.round(vw / vh > 0.64 ? vh * 0.5625 : vw);
  screen.w = w; screen.h = vh; screen.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  canvas.style.width = `${w}px`; canvas.style.height = `${vh}px`;
  const pw = Math.round(w * screen.dpr), ph = Math.round(vh * screen.dpr);
  if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
  const cs = getComputedStyle(probe);
  ins.top = parseFloat(cs.paddingTop) || 0; ins.bottom = parseFloat(cs.paddingBottom) || 0;
}
layout();

const game = new Game(ctx, new Ui(ctx), new Input(canvas), screen, ins, {
  level: q.get('level'), debug: q.get('debug') === '1', god: q.get('god') === '1' || devGod(), bot: q.get('bot') === '1', skill: Math.min(1, Math.max(0, Number(q.get('skill') ?? 1))),
  skipIntros: devSkipIntros(), roof: q.get('roof') === '1', seed, specials,
  speed: Math.min(8, Math.max(0.1, Number(q.get('speed')) || 1)),
}, () => { if (screen.dpr > 1.25) { maxDpr = Math.max(1.25, screen.dpr * 0.75); layout(); game.resized(); } });

/** Phone held sideways: the page asks to turn it, the game waits. */
const sideways = matchMedia('(orientation: landscape) and (pointer: coarse) and (max-height: 520px)');
sideways.addEventListener('change', () => { if (sideways.matches) game.pause(); });

let resizeT = 0;
window.addEventListener('resize', () => { layout(); clearTimeout(resizeT); resizeT = window.setTimeout(() => { layout(); game.resized(); }, 150); });
document.addEventListener('visibilitychange', () => game.setHidden(document.hidden));

Object.defineProperty(window, '__game', { get: () => game.snapshot(), configurable: true });
if (q.get('debug') === '1') Object.assign(window, { __engine: game, __audio: audio });

initDev(LEVELS, EXTRA, [DEMO]);

let last = performance.now();
function tick(now: number) {
  const dt = Math.max(0, (now - last) / 1000);
  last = now;
  game.frame(dt);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
