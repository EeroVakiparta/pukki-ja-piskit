// The flow: title -> rooftop -> house -> rooftop ... -> end screen.
import { COUNTRY_ORDER, ENTRY, type BreedId, type ClothingId, type CountryId, type EntryStyle, type LevelDef, type MusicId } from '../types';
import { audio } from '../audio';
import { LEVELS } from '../levels';
import { DEMO } from '../levels/demo';
import { Bot } from './bot';
import { barkSfx, MODE, STEP } from './config';
import { drawDogIntro } from './dogintro';
import { drawHud, type Insets } from './hud';
import { Hints } from './hints';
import type { Controls, Input } from './input';
import { Renderer, type Screen } from './render';
import { fullWardrobe } from './santa';
import { drawCountryDone, drawEnd, drawMap, drawPause, drawRoof, drawTitle } from './screens';
import type { Ui } from './ui';
import { clamp, damp, smooth } from './util';
import { rideTo, liftStops } from './travel';
import { CLIMB_TIME, DROP_TIME, LOST_TIME, World } from './world';

type Mode = 'title' | 'dogs' | 'roof-out' | 'roof-in' | 'country' | 'map' | 'house' | 'gameover' | 'win';
export interface Flags { level: string | null; debug: boolean; god: boolean; bot: boolean; skill: number; speed: number; /** Leave out the pages about new breeds. */ skipIntros: boolean; /** With `level`: begin on its roof instead of inside. */ roof: boolean }
/** Seconds of Santa's hop into the chimney; new breeds shown before one house. */
const HOP_TIME = 1.2, MAX_INTROS = 2;

const LEVEL_LIST = [...LEVELS].sort((a, b) => COUNTRY_ORDER.indexOf(a.country) - COUNTRY_ORDER.indexOf(b.country) || a.house - b.house);

export class Game {
  mode: Mode = 'title';
  t = 0;
  time = 0;
  paused = false;
  total = 0;
  index = 0;
  wearing: Record<ClothingId, boolean> = fullWardrobe();
  world: World | null = null;
  private view: Renderer | null = null;
  private hints: Hints | null = null;
  private bot: Bot | null = null;
  private hint: string | null = null;
  private acc = 0;
  /** A tap that arrived in a frame without a simulation step must not get lost. */
  private jumpPending = false;
  private usePending = false;
  private roofP = 0;
  private leaving = false;
  private from: CountryId = 'usa';
  private whooshed = false;
  private seen = new Set<BreedId>();
  private intros: BreedId[] = []; private introAt = 0;
  private intensity = 0;
  private track: MusicId | null = null;
  private frames = 0; private slow = 0;

  constructor(private ctx: CanvasRenderingContext2D, private ui: Ui, private input: Input, private screen: Screen, private ins: Insets, private flags: Flags, private lowerDpr: () => void) {
    input.hitUi = (x, y) => ui.hit(x, y) !== null;
    input.onTap = (x, y) => this.tap(ui.hit(x, y));
    input.onPress = (x, y) => this.press(ui.hit(x, y));
    input.onKey = (k) => this.key(k);
    void audio.preload('core');
    const i = this.demo ? 0 : LEVEL_LIST.findIndex((l) => l.id === flags.level);
    if (i >= 0) { this.index = i; if (flags.roof) this.approach(); else { for (const b of this.breeds) this.seen.add(b); this.startHouse(); } } else this.go('title');
  }

  /** ?level=demo plays the feature test house, over and over. */
  private get demo() { return this.flags.level === DEMO.id; }
  get level(): LevelDef { return this.demo ? DEMO : LEVEL_LIST[this.index]; }
  private get entry(): EntryStyle {
    const v = this.level.storeys.flatMap((s) => s.furniture).find((f) => f.kind === 'fireplace')?.variant ?? 0;
    return (Object.keys(ENTRY) as EntryStyle[]).find((k) => ENTRY[k] === v) ?? 'fireplace';
  }

  private get breeds(): BreedId[] { return [...new Set(this.level.storeys.flatMap((s) => s.dogs).map((d) => d.breed))]; }

  // ------------------------------------------------------------- Flow ----

  /** On to the next roof, past a page for every breed he has not met in this run. */
  private approach() {
    this.intros = this.flags.bot || this.flags.skipIntros ? [] : this.breeds.filter((b) => !this.seen.has(b)).slice(0, MAX_INTROS);
    this.introAt = 0;
    this.go(this.intros.length ? 'dogs' : 'roof-in');
  }
  private showDog() { const b = this.intros[this.introAt]; this.seen.add(b); this.t = 0; audio.play(b === 'lapphund' ? 'howl' : barkSfx(b), { volume: 0.8 }); }

  private go(m: Mode) {
    this.mode = m; this.t = 0; this.paused = false; this.leaving = false; this.acc = 0; this.jumpPending = this.usePending = false;
    this.input.playing = m === 'house';
    this.input.release();
    if (m !== 'house') audio.setIntensity(0);
    if (m === 'title' || m === 'gameover' || m === 'win') audio.setLanguage?.('usa');
    if (m === 'title') { this.world = null; this.play('menu'); }
    if (m === 'roof-out') { this.roofP = 1; this.play('rooftop'); audio.play('house_done'); }
    if (m === 'roof-in') {
      this.roofP = 0; this.world = null; this.play('rooftop');
      void audio.preload(this.level.country);
      audio.play('sleigh_bells', { volume: 0.7 });
    }
    if (m === 'dogs') { this.world = null; this.play('rooftop'); void audio.preload(this.level.country); this.showDog(); }
    if (m === 'map') { this.world = null; this.whooshed = false; this.play('rooftop'); audio.play('sleigh_bells'); void audio.preload(this.level.country); }
    if (m === 'country') audio.play('country_done');
    if (m === 'gameover') this.play('menu');
    if (m === 'win') { this.play('win'); audio.play('win_fanfare'); audio.play('santa_hoho'); }
  }

  private play(id: MusicId) { if (this.track !== id) { this.track = id; audio.music(id); } }

  private newRun() {
    this.total = 0; this.index = 0; this.wearing = fullWardrobe(); this.seen.clear();
    const i = LEVEL_LIST.findIndex((l) => l.id === this.flags.level);
    if (i > 0) this.index = i;
    if (this.demo) this.approach(); else this.fly(this.level.country);
  }

  /** World map on the way to the current level's country. */
  private fly(from: CountryId) { this.from = from; this.go('map'); }
  private get mapTime() { return this.from === this.level.country ? 2.4 : 4.2; }

  private startHouse() {
    const L = this.level;
    void audio.preload(L.country);
    audio.setLanguage?.(L.country);
    this.world = new World(L, { wearing: this.wearing, god: this.flags.god, onGift: () => { this.total++; } });
    this.view = new Renderer(this.world, this.ctx, this.screen);
    this.hints = new Hints(() => this.input.touched || matchMedia('(pointer: coarse)').matches, L.id === 'usa-1', L.country === 'usa' || this.demo);
    this.bot = this.flags.bot ? new Bot(this.flags.skill) : null;
    this.hint = null;
    this.go('house');
    this.play(L.country);
  }

  private afterRoofOut() {
    if (this.demo) { this.wearing = fullWardrobe(); this.approach(); return; }
    const next = LEVEL_LIST[this.index + 1];
    if (!next || next.country !== this.level.country) this.go('country');
    else { this.index++; this.approach(); }
  }

  private tap(id: string | null) {
    const m = this.mode;
    if (m === 'house' && !this.paused) { 
      if (id === 'pause') this.pause();
      return;
    }
    if (id) audio.play('ui_tap');
    if (id === 'mute') { audio.setMuted(!audio.isMuted()); return; }
    if (this.paused) {
      if (id === 'resume') this.resume();
      if (id === 'quit') this.go('title');
      return;
    }
    if (id === 'play' || id === 'again') this.newRun();
    else if (id === 'next') {
      if (this.index + 1 < LEVEL_LIST.length) { const from = this.level.country; this.index++; this.fly(from); } else this.go('win');
    } else if (m === 'map') { if (this.t > 0.35) this.approach(); }
    else if (m === 'dogs') { if (this.t > 0.5) { if (++this.introAt < this.intros.length) this.showDog(); else this.go('roof-in'); } }
    else if (m === 'roof-in' && this.t > 0.35) this.leaving = true;
    else if (m === 'roof-out' && this.t > 0.35) this.t = Math.max(this.t, 1.9);
  }

  /** The lift's buttons work on touch-down, whatever the other thumb is doing. */
  private press(id: string | null): boolean {
    if (!id?.startsWith('lift-')) return false;
    if (id === 'lift-close') this.world!.liftPanel = false;
    else if (id !== 'lift-bg') this.ride(Number(id.slice(5)));
    return true;
  }
  private ride(storey: number) { audio.play('ui_tap'); rideTo(this.world!, storey); }

  private key(k: 'pause' | 'ok' | number) {
    if (typeof k === 'number') {
      const w = this.world, stop = w?.liftPanel ? liftStops(w)[k - 1] : undefined;
      if (stop && !this.paused) this.ride(stop.storey);
      return;
    }
    if (k === 'pause') { if (this.mode === 'house') { if (this.paused) this.resume(); else this.pause(); } return; }
    if (this.paused) { this.tap('resume'); return; }
    if (this.mode === 'title') this.tap('play');
    else if (this.mode === 'country') this.tap('next');
    else if (this.mode === 'gameover' || this.mode === 'win') { if (this.t > 0.6) this.tap('again'); }
    else this.tap(null);
  }

  pause() {
    if (this.mode !== 'house' || this.paused || this.world?.phase === 'lost') return;
    this.paused = true; this.input.release(); this.input.playing = false; audio.setIntensity(0); audio.play('ui_tap');
  }
  private resume() { this.paused = false; this.input.release(); this.input.playing = true; }

  /** App went to the background or came back. */
  setHidden(hidden: boolean) {
    if (hidden) { this.pause(); this.input.release(); audio.music(null, { fadeMs: 100 }); }
    else if (this.track) audio.music(this.track);
  }

  // ------------------------------------------------------------ Frame ----

  frame(rawDt: number) {
    const dt = Math.min(rawDt, 0.1) * this.flags.speed;
    this.watchSpeed(rawDt);
    this.time += dt;
    if (!this.paused) this.t += dt;
    this.input.poll();
    if (this.mode === 'house') { if (!this.paused) this.simulate(dt); }
    else if (this.mode === 'roof-out') {
      this.roofP = 1 - smooth(this.t / 1.1);
      if (this.t > 2) this.afterRoofOut();
    } else if (this.mode === 'map') {
      if (!this.whooshed && this.t > 0.7) { this.whooshed = true; audio.play('whoosh', { volume: 0.7 }); }
      if (this.t > this.mapTime || this.flags.bot) this.approach();
    } else if (this.mode === 'roof-in') {
      if (this.flags.bot) this.leaving = true;
      if (this.leaving) this.roofP += dt / HOP_TIME;
      if (this.roofP >= 1) { this.startHouse(); }
    }
    this.draw(dt);
  }

  private simulate(dt: number) {
    const w = this.world!;
    this.acc += dt;
    let c: Controls = this.input.controls;
    if (this.bot) c = this.bot.think(w, dt);
    this.jumpPending ||= c.jumpPressed; this.usePending ||= c.usePressed;
    while (this.acc >= STEP) {
      this.acc -= STEP;
      c.jumpPressed = this.jumpPending;
      c.usePressed = this.usePending;
      this.jumpPending = this.usePending = false;
      w.update(c, STEP);
    }
    this.hint = this.hints?.update(w, dt) ?? null;
    const n = w.hunters + (w.momHere?.hunting ? 1 : 0);
    this.intensity += (clamp(n / 3 + (n ? 0.25 : 0), 0, 1) - this.intensity) * damp(2.5, dt);
    audio.setIntensity(this.intensity);
    if (w.phase === 'done') this.go('roof-out');
    else if (w.phase === 'lost' && w.phaseT > LOST_TIME) this.go('gameover');
  }

  private draw(dt: number) {
    const { ctx, ui, screen: s, ins } = this;
    const css = () => ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    ui.begin(this.input.press);
    css();
    ctx.globalAlpha = 1;
    switch (this.mode) {
      case 'title': drawTitle(ui, s, this.time, ins, audio.isMuted()); break;
      case 'roof-out': case 'roof-in':
        drawRoof(ui, s, { level: this.level, stage: this.mode === 'roof-in' ? 'in' : 'out', p: clamp(this.roofP, 0, 1), t: this.t, wearing: this.wearing, placed: this.level.gifts, entry: this.entry }, this.time, ins);
        if (this.roofP > 0.8 && this.mode === 'roof-in') ui.dim(s.w, s.h, (this.roofP - 0.8) * 5);
        break;
      case 'dogs': drawDogIntro(ui, s, this.intros[Math.min(this.introAt, this.intros.length - 1)], this.level.country, this.introAt, this.intros.length, this.t, ins); break;
      case 'country': {
        const next = LEVEL_LIST[this.index + 1];
        drawCountryDone(ui, s, this.level.country, this.total, next ? next.country : null, this.time, this.wearing, this.entry);
        break;
      }
      case 'map': {
        const to = this.level.country;
        drawMap(ui, s, this.from, to, smooth((this.t - 0.5) / (this.mapTime - 1.1)), COUNTRY_ORDER.slice(0, COUNTRY_ORDER.indexOf(to)), this.time, ins);
        break;
      }
      case 'gameover': case 'win': drawEnd(ui, s, this.mode === 'win', this.total, this.t, this.wearing, ins); break;
      case 'house': this.drawHouse(dt, css); break;
    }
    if (this.mode !== 'house' && this.t < 0.25) { css(); ui.dim(s.w, s.h, 1 - this.t / 0.25); }
  }

  private drawHouse(dt: number, css: () => void) {
    const { ui, screen: s } = this, w = this.world!, v = this.view!;
    if (!this.paused) v.updateCamera(s, dt);
    v.draw(s, this.flags.debug);
    css();
    if (w.dark > 0) ui.dim(s.w, s.h, w.dark);
    drawHud(ui, s, w, v, this.input, this.total, this.ins, this.hint, this.time);
    // Iris in from the chimney, iris out when climbing or caught.
    const f = w.hearth, full = Math.hypot(s.w, s.h);
    let k = 1, p = v.toScreen((f.x0 + f.x1) / 2, f.y1 - 30);
    if (w.phase === 'drop') k = smooth(w.phaseT / DROP_TIME);
    else if (w.phase === 'climb') k = 1 - smooth((w.phaseT - CLIMB_TIME * 0.45) / (CLIMB_TIME * 0.55));
    else if (w.phase === 'done') k = 0;
    else if (w.phase === 'lost') {
      p = v.toScreen(w.santa.x, w.santa.y - 45);
      k = Math.max(0.12, 1 - smooth((w.phaseT - 0.8) / 0.7) * 0.88) * (1 - smooth((w.phaseT - LOST_TIME + 0.25) / 0.25));
    }
    if (k < 1) ui.iris(s.w, s.h, p.x, p.y, full * k);
    if (this.paused) { ui.hits = []; drawPause(ui, s, audio.isMuted()); }
  }

  /** Phones that cannot keep up get fewer pixels, not fewer frames. */
  private watchSpeed(dt: number) {
    if (this.mode !== 'house' || this.paused || this.t < 1.5 || dt > 0.25) return;
    this.frames++; if (dt > 1 / 45) this.slow++;
    if (this.frames >= 120) { if (this.slow > 60) this.lowerDpr(); this.frames = this.slow = 0; }
  }

  resized() { if (this.world && this.mode === 'house') this.view = new Renderer(this.world, this.ctx, this.screen); }

  snapshot() {
    return { screen: this.mode, paused: this.paused, total: this.total, houseIndex: this.index, hardcore: MODE.hardcore, intro: this.mode === 'dogs' ? this.intros[this.introAt] : null, levelId: this.mode === 'title' ? null : this.level.id, ...(this.world?.snapshot() ?? {}) };
  }
}
