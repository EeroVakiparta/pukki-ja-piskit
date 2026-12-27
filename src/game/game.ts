// The flow: title -> rooftop -> house -> rooftop ... -> end screen.
import { COUNTRY_ORDER, ENTRY, type BreedId, type ClothingId, type CountryId, type CreaturePose, type EntryStyle, type LevelDef, type MusicId } from '../types';
import { audio, type BonusMusic } from '../audio';
import { DEMO } from '../levels/demo';
import { Bot } from './bot';
import { barkSfx, MODE, STEP } from './config';
import { drawDogIntro } from './dogintro';
import { drawHud, type Insets } from './hud';
import { Hints } from './hints';
import type { Controls, Input } from './input';
import { Renderer, type Screen } from './render';
import { allHouses, clothesAfter, clothesFor, drawRun, history, isDetour, newSeed, noteFinished, noteRun, noteSeen } from './run';
import { NameForm } from './nameform';
import { fullWardrobe } from './santa';
import { loadScores, sendScore, type Score } from './scores';
import { drawBoard, drawCountryDone, drawEnd, drawMap, drawPause, drawRoof, drawTitle, type Board, type Tally } from './screens';
import { tongueOf } from './quotes';
import { isGrinch, trackOf } from './special';
import type { Ui } from './ui';
import { clamp, damp, smooth } from './util';
import { rideTo, liftStops } from './travel';
import { CLIMB_TIME, DROP_TIME, LOST_TIME, World, type RunMemory } from './world';
import { setLang, tr } from './i18n';

type Mode = 'title' | 'dogs' | 'roof-out' | 'roof-in' | 'country' | 'map' | 'house' | 'gameover' | 'win';
export interface Flags { level: string | null; debug: boolean; god: boolean; bot: boolean; skill: number; speed: number; /** Leave out the pages about new breeds. */ skipIntros: boolean; /** With `level`: begin on its roof instead of inside. */ roof: boolean; /** Fixes the draw of houses, for tests. */ seed: number | null; /** ?specials=: fixes the special houses at 3, 6, 9, 15. Such a run is never on the high-score list. */ specials: string[] | null }
/** Seconds of Santa's hop into the chimney; new breeds shown before one house. */
const HOP_TIME = 1.2, MAX_INTROS = 2;

export class Game {
  mode: Mode = 'title';
  t = 0;
  time = 0;
  paused = false;
  total = 0;
  index = 0;
  /** The houses of this run, in order. */
  run: LevelDef[] = [];
  /** Jumped straight into a house: every house in a row, never on the high-score list. */
  private practice = false;
  private seed = 0;
  /** Houses finished: the normal ones by country, the special ones of a run together. */
  private done = new Map<Tally, number>();
  /** Seconds spent inside houses. */
  private played = 0;
  private keepsake: ClothingId | null = null;
  /** Extra line on the rooftop afterwards; why the run ended, when it was not the clothes. */
  private note: string | null = null; private guest: CreaturePose | null = null; private why: string | null = null;
  private memory: RunMemory = { clever: false };
  private form = new NameForm();
  private board: Board | null = null;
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
  /** The house the sleigh leaves from on the map; null = the first stop of the night. */
  private from: LevelDef | null = null;
  private whooshed = false;
  /** Grinch night by the dev menu or ?grinch=1: every run. Otherwise the title's own button makes one run a Grinch run. */
  private grinchBase = MODE.grinch;
  /** A run has been played to its end on this device: the title offers the Grinch run. */
  private grinchOpen = false;
  /** The last flight of the night: from the last house home to Finland, then the end screen. */
  private home = false;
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
    this.reset();
    if (this.practice) { if (flags.roof) this.approach(); else { for (const b of this.breeds) this.seen.add(b); this.startHouse(); } } else this.go('title');
  }

  /** ?level=demo plays the feature test house, over and over. */
  private get demo() { return this.flags.level === DEMO.id; }
  get level(): LevelDef { return this.run[this.index]; }
  private get entry(): EntryStyle {
    const v = this.level.storeys.flatMap((s) => s.furniture).find((f) => f.kind === 'fireplace')?.variant ?? 0;
    return (Object.keys(ENTRY) as EntryStyle[]).find((k) => ENTRY[k] === v) ?? 'fireplace';
  }

  private get breeds(): BreedId[] { return [...new Set(this.level.storeys.flatMap((s) => s.dogs).map((d) => d.breed))]; }

  private get place() { return this.demo ? tr('hud.test') : this.practice && this.level.bonus ? tr('hud.bonus') : `${this.index + 1}/${this.run.length}`; }
  /** A special house away from the country the run is in (never when jumping straight into houses). */
  private detour(i = this.index) { return !this.practice && isDetour(this.run, i); }
  private tally(L: LevelDef): Tally { return L.bonus && !this.practice ? 'special' : L.country; }

  // ------------------------------------------------------------- Flow ----

  /** A fresh run: 15 houses, or all of them from ?level= on. */
  private reset() {
    this.total = 0; this.wearing = fullWardrobe(); this.seen.clear(); this.done.clear(); this.played = 0; this.keepsake = null; this.memory = { clever: false }; this.board = null;
    const id = this.flags.level, all = id ? allHouses(id) : [], i = all.findIndex((l) => l.id === id);
    this.practice = i >= 0;
    this.seed = this.flags.seed ?? newSeed();
    this.run = this.practice ? all : drawRun(this.seed, { forced: this.flags.specials });
    this.index = Math.max(0, i);
  }

  /** Only a whole, honest run goes on the list. */
  private get counts() { const f = this.flags; return !this.practice && !MODE.grinch && !f.bot && !f.god && !f.specials && f.speed === 1 && this.total > 0; }
  private get result(): Omit<Score, 'name'> {
    return { gifts: this.total, houses: [...this.done.values()].reduce((a, b) => a + b, 0), clothes: Object.values(this.wearing).filter(Boolean).length, time: Math.max(1, Math.round(this.played)), mode: MODE.diehard ? 'diehard' : 'normal' };
  }
  private openBoard(from: Board['from'], mine: Score | null = null) {
    const b: Board = this.board = { list: null, offline: false, mine, from };
    void (mine ? sendScore(mine) : loadScores()).then((r) => { if (r) b.list = r; else b.offline = true; });
  }
  private askName() {
    this.form.show((name) => { audio.play('ui_tap'); this.openBoard('end', { name, ...this.result }); }, () => { audio.play('ui_tap'); this.openBoard('end'); });
  }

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
    this.form.hide(); this.board = null;
    this.input.release();
    if (m !== 'house') audio.setIntensity(0);
    if (m === 'title' || m === 'gameover' || m === 'win') audio.setLanguage?.('usa');
    if (m === 'title') { MODE.grinch = this.grinchBase; this.grinchOpen = history().finished > 0; this.world = null; this.play('menu'); }
    if ((m === 'gameover' || m === 'win') && !this.practice && !this.flags.bot) noteFinished();
    if (m === 'roof-out') { this.roofP = 1; this.play('rooftop'); audio.play('house_done'); audio.play('roof_wind'); }
    if (m === 'roof-in') {
      this.roofP = 0; this.world = null; this.play('rooftop');
      void audio.preload(this.level.country); this.loadBonus();
      audio.play('sleigh_bells', { volume: 0.7 }); audio.play('roof_wind');
    }
    if (m === 'dogs') { this.world = null; this.play('rooftop'); void audio.preload(this.level.country); this.showDog(); }
    if (m === 'map') { this.world = null; this.whooshed = false; this.play('rooftop'); audio.play('sleigh_bells'); void audio.preload(this.level.country); }
    if (m === 'country') audio.play('country_done');
    if ((m === 'gameover' || m === 'win') && this.counts) this.askName();
    if (m === 'gameover') this.play('menu');
    if (m === 'win') { this.play('win'); audio.play('win_fanfare'); audio.play('santa_hoho'); }
  }

  /** Sounds of the film houses and Grinch night come in their own package. */
  private loadBonus() { if (this.level.bonus || isGrinch(this.level)) { const id = trackOf(this.level); void audio.preload(id.startsWith('bonus_') ? id as BonusMusic : 'bonus'); } }

  private play(id: MusicId) { if (this.track !== id) { this.track = id; audio.music(id); } }

  private newRun() {
    this.reset();
    // From here on this device has begun a run: the next draw is no first playthrough.
    if (!this.practice) noteRun();
    if (this.demo) this.approach(); else this.fly(null);
  }

  /** World map on the way to the current level's place. Detours are short hops. */
  private fly(from: LevelDef | null, home = false) { this.from = from; this.home = home; this.go('map'); }
  /** The flight is over (or was skipped). */
  private landed() { if (this.home) { this.home = false; this.go('win'); } else this.approach(); }
  private get mapTime() { return this.home || !this.from ? 3.2 : this.detour() || this.detour(this.index - 1) ? 3.2 : 4.2; }
  /** Countries whose houses are behind him, for the ticks on the map. */
  private get visited(): CountryId[] { return COUNTRY_ORDER.filter((c) => { const at = this.run.map((l, i) => (l.country === c && !this.detour(i) ? i : -1)).filter((i) => i >= 0); return at.length > 0 && at[at.length - 1] < this.index; }); }

  private startHouse() {
    const L = this.level;
    void audio.preload(L.country); this.loadBonus();
    if (L.bonus && !this.practice) noteSeen(L.id);
    audio.setLanguage?.(tongueOf(L));
    this.world = new World(L, { wearing: clothesFor(L, this.wearing), god: this.flags.god, memory: this.memory, grinch: isGrinch(L), guide: this.index === 0 && !this.practice && !L.special && !L.bonus, onGift: () => { this.total++; } });
    this.view = new Renderer(this.world, this.ctx, this.screen);
    this.hints = new Hints(() => this.input.touched || matchMedia('(pointer: coarse)').matches, this.index === 0 && !this.demo, L.country === 'usa' || this.demo);
    this.bot = this.flags.bot ? new Bot(this.flags.skill) : null;
    this.hint = null;
    this.go('house');
    this.play(trackOf(L));
  }

  private afterRoofOut() {
    if (this.demo) { this.wearing = fullWardrobe(); this.approach(); return; }
    const next = this.run[this.index + 1];
    // Back from a detour: straight on, with no "country done" card (the country was done before it).
    if (this.detour()) { if (next) { const from = this.level; this.index++; this.fly(from); } else this.fly(this.level, true); return; }
    if (!next || next.country !== this.level.country || this.detour(this.index + 1)) this.go('country');
    else { this.index++; this.approach(); }
  }

  private tap(id: string | null) {
    const m = this.mode;
    if (m === 'house' && !this.paused) { 
      if (id === 'pause') this.pause();
      return;
    }
    if (id) audio.play('ui_tap');
    if (id === 'scores') { this.openBoard(m === 'title' ? 'title' : 'end'); return; }
    if (id === 'close') { this.board = null; return; }
    if (id === 'lang-fi' || id === 'lang-en') { setLang(id === 'lang-fi' ? 'fi' : 'en'); return; }
    if (id === 'mute') { audio.setMuted(!audio.isMuted()); return; }
    if (this.paused) {
      if (id === 'resume') this.resume();
      if (id === 'quit') this.go('title');
      return;
    }
    // The title's two ways in: as Santa, or (once a run has been played to its end) as the Grinch. "Play again" repeats what was played.
    if (id === 'play' || id === 'grinch') { audio.play(id === 'grinch' ? 'grinch_start' : 'santa_hoho', { volume: 0.8 }); MODE.grinch = this.grinchBase || id === 'grinch'; this.newRun(); }
    else if (id === 'again') this.newRun();
    else if (id === 'next') {
      if (this.index + 1 < this.run.length) { const from = this.level; this.index++; this.fly(from); } else this.fly(this.level, true);
    } else if (m === 'map') { if (this.t > 0.35) this.landed(); }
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
    if (this.form.open) return;
    if (this.board?.from === 'title') { this.tap('close'); return; }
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
      // The bot skips the flights, but not the one home: that is the end of the night.
      if (this.t > this.mapTime || (this.flags.bot && !this.home)) this.landed();
    } else if (this.mode === 'roof-in') {
      if (this.flags.bot) this.leaving = true;
      if (this.leaving) this.roofP += dt / HOP_TIME;
      if (this.roofP >= 1) { this.startHouse(); }
    }
    this.draw(dt);
  }

  private simulate(dt: number) {
    const w = this.world!;
    this.acc += dt; this.played += dt;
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
    const n = w.threats;
    this.intensity += (clamp(n / 3 + (n ? 0.25 : 0), 0, 1) - this.intensity) * damp(2.5, dt);
    audio.setIntensity(this.intensity);
    const over = w.phase === 'done' ? 'roof-out' : w.phase === 'lost' && w.phaseT > LOST_TIME ? 'gameover' : null;
    if (!over) return;
    this.keepsake = w.mom?.keepsake ?? this.keepsake;
    const L = this.level, now = w.santa.wearing;
    if (w.grinch && over === 'roof-out') this.total += w.placed; // only what he got out with
    this.why = w.lostWhy; this.note = w.rules?.note() ?? null; this.guest = w.rules?.guest() ?? null;
    if (over === 'roof-out') { this.wearing = clothesAfter(L, this.wearing, now); const k = this.tally(L); this.done.set(k, (this.done.get(k) ?? 0) + 1); } else this.wearing = now;
    this.go(over);
  }

  private draw(dt: number) {
    const { ctx, ui, screen: s, ins } = this;
    const css = () => ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    ui.begin(this.input.press);
    css();
    ctx.globalAlpha = 1;
    switch (this.mode) {
      case 'title': drawTitle(ui, s, this.time, ins, audio.isMuted(), this.grinchOpen && !this.grinchBase); if (this.board) drawBoard(ui, s, this.board, this.time, ins); break;
      case 'roof-out': case 'roof-in':
        drawRoof(ui, s, { level: this.level, stage: this.mode === 'roof-in' ? 'in' : 'out', p: clamp(this.roofP, 0, 1), t: this.t, wearing: this.wearing, placed: this.level.gifts, entry: this.entry, grinch: isGrinch(this.level), note: this.note, guest: this.guest, place: this.demo ? tr('roof.test') : this.practice && this.level.bonus ? tr('roof.bonus') : tr('roof.house', { n: this.index + 1, of: this.run.length }) + (this.level.bonus ? tr('roof.special') : '') }, this.time, ins);
        if (this.roofP > 0.8 && this.mode === 'roof-in') ui.dim(s.w, s.h, (this.roofP - 0.8) * 5);
        break;
      case 'dogs': drawDogIntro(ui, s, this.intros[Math.min(this.introAt, this.intros.length - 1)], this.level.country, this.introAt, this.intros.length, this.t, ins); break;
      case 'country': {
        // The button names the next country of the run; a detour on the way there is a surprise.
        const next = this.run.find((_, i) => i > this.index && !this.detour(i));
        drawCountryDone(ui, s, this.level.country, this.total, next ? next.country : null, this.time, this.wearing, this.entry, isGrinch(this.level));
        break;
      }
      case 'map': {
        drawMap(ui, s, this.from, this.level, this.detour(), smooth((this.t - 0.5) / (this.mapTime - 1.1)), this.visited, this.time, ins, this.home ? 'to' : this.from ? null : 'from');
        break;
      }
      case 'gameover': case 'win': this.drawEnd(); break;
      case 'house': this.drawHouse(dt, css); break;
    }
    if (this.mode !== 'house' && this.t < 0.25) { css(); ui.dim(s.w, s.h, 1 - this.t / 0.25); }
  }

  private drawEnd() {
    const { ui, screen: s, ins } = this;
    const row = (country: Tally) => { const done = this.done.get(country) ?? 0; return { country, done, of: this.practice ? done : this.run.filter((l) => this.tally(l) === country).length }; };
    const countries = [...COUNTRY_ORDER.map(row), ...(this.practice ? [] : [row('special')])];
    const at = drawEnd(ui, s, { won: this.mode === 'win', why: this.why, total: this.total, of: this.run.reduce((n, l) => n + l.gifts, 0), countries, wearing: this.wearing, seconds: this.played, grinch: MODE.grinch, diehard: MODE.diehard, keepsake: this.keepsake, form: this.form.open || !!this.board }, this.t, ins);
    if (this.form.open) { const r = this.ctx.canvas.getBoundingClientRect(); this.form.place(r.left + at.x, r.top + at.y, at.w); }
    if (this.board) drawBoard(ui, s, this.board, this.time, ins);
  }

  private drawHouse(dt: number, css: () => void) {
    const { ui, screen: s } = this, w = this.world!, v = this.view!;
    if (!this.paused) v.updateCamera(s, dt);
    v.draw(s, this.flags.debug);
    css();
    if (w.dark > 0) ui.dim(s.w, s.h, w.dark);
    drawHud(ui, s, w, v, this.input, this.total, this.ins, this.hint, this.time, this.place);
    // Iris in from the chimney, iris out when climbing or caught.
    const f = w.phase === 'climb' || w.phase === 'done' ? w.wayOut : w.hearth, full = Math.hypot(s.w, s.h);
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
    return { screen: this.mode, music: this.track, paused: this.paused, total: this.total, houseIndex: this.index, diehard: MODE.diehard, grinch: MODE.grinch, home: this.mode === 'map' && this.home, seed: this.seed, run: this.run.map((l) => l.id), practice: this.practice, detour: this.mode !== 'title' && this.detour(), firstRun: history().runs === 0, seen: history().seen, played: +this.played.toFixed(1), clothes: Object.values(this.wearing).filter(Boolean).length, clever: this.memory.clever, board: this.board && { from: this.board.from, offline: this.board.offline, rank: this.board.list?.rank ?? null, rows: this.board.list?.scores.length ?? null }, nameForm: this.form.open, intro: this.mode === 'dogs' ? this.intros[this.introAt] : null, levelId: this.mode === 'title' ? null : this.level.id, ...(this.world?.snapshot() ?? {}) };
  }
}
