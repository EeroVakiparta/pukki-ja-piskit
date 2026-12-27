// One house being played: everything that moves, and the rules that tie it together.
import { devJump } from './devjump';
import { PLATFORM_Z, TILE, type ClothingId, type LevelDef, type PickupKind, type SfxId } from '../types';
import { audio, type SfxVariant } from '../audio';
import { GRINCH, MODE, SANTA } from './config';
import { fallsLeft, layGifts } from './grinch';
import { Lights } from './lights';
import { QUOTES, type Moment } from './quotes';
import type { Rules } from './rules';
import { specialOf } from './special';
import { Dog } from './dog';
import { Mom, momGivesUp } from './mom';
import { clearRoom } from './hush';
import { updateDogs } from './dogs';
import { updateFar } from './far';
import { Router } from './route';
import { checkStairs, updateTrip, type Trip } from './travel';
import { findUsable, updateDoors, use, type Usable } from './doors';
import { ENTRY_INFO, type EntryInfo } from './entry';
import { Fx } from './fx';
import { House, centre, rectDist, type Pt, type Rect, type Door } from './house';
import type { Controls } from './input';
import { fullWardrobe, makeSanta, setAnim, shakeOff, updateGifts, updateSanta, wornList, type Santa } from './santa';
import { clamp, lerp, smooth } from './util';
import { CLOTHING } from '../types';
import { tr } from './i18n';

export type Phase = 'drop' | 'play' | 'climb' | 'lost' | 'done';
export const DROP_TIME = 0.95, CLIMB_TIME = 1.35, LOST_TIME = 2.3;

/** How long a speech bubble stays. */
export const SPEECH = 2.2;

export interface Pickup { kind: PickupKind; x: number; y: number; taken: boolean }
/** Everything that lives on one storey. */
export interface Floor { house: House; dogs: Dog[]; pickups: Pickup[] }
export interface PlacedGift { x: number; y: number; variant: number; t: number; x0: number; y0: number }
/** Things Santa says or does once per run, not once per house. */
export interface RunMemory { clever: boolean }
export interface WorldOpts { memory?: RunMemory; wearing?: Record<ClothingId, boolean>; god?: boolean; /** Take the gifts instead. */ grinch?: boolean; /** House 1 of a run: the renderer lays the glimmer road to the tree too (picture only, no rule reads it). */ guide?: boolean; onGift?: () => void }

const NOWHERE: Rect = { x0: 0, y0: 0, x1: 0, y1: 0 };
const FAR_VOLUME = 0.22;

export class World {
  readonly floors: Floor[];
  /** The storey Santa is on. */
  storey: number;
  readonly entryStorey: number;
  readonly treeStorey: number;
  readonly santa: Santa;
  /** The mum of the house, in a few houses. */
  readonly mom: Mom | null;
  /** Clothes picked up in this house. */
  private dressed = 0;
  /** Times she caught him. */
  grabs = 0;
  readonly router: Router;
  /** Under way on stairs, a ladder or in the lift. */
  trip: Trip | null = null;
  /** Stairs do not work until the stick lets go of the direction he took them in. */
  stairLock = false; stairDir: Pt = { x: 0, y: 0 };
  /** 0..1 fade to black while changing storeys. */
  dark = 0;
  usable: Usable | null = null;
  /** The lift's storey buttons are showing. */
  liftPanel = false;
  farT = 0;
  /** Set while a storey without Santa is being simulated. */
  away = false;
  private here = 0;
  /** The film houses' own rules, and lamps where there are switches. */
  readonly rules: Rules | null; readonly lights: Lights | null;
  readonly grinch: boolean;
  /** First house of a run: show the way to the tree as well as the way out. Only the picture reads this. */ readonly guide: boolean;
  /** Seconds since the tree started to fall (-1 = it stands), and to which side. */
  treeFall = -1; treeLeft = false;
  /** Why the game ended, when it was not his clothes. */
  lostWhy: string | null = null;
  readonly gifts: PlacedGift[] = [];
  readonly fx = new Fx();
  readonly god: boolean;
  readonly entry: EntryInfo;
  phase: Phase = 'drop';
  phaseT = 0;
  time = 0;
  noise = 0;
  placed = 0; placeP = 0; placing = false; atTree = false;
  attackers = 0;
  /** Seconds Santa has been standing on furniture (drains when he leaves). */
  perchT = 0; mounts = 0;
  bites = 0; latches = 0; shakes = 0;
  lastLost: { id: ClothingId; t: number } | null = null;
  message: { text: string; t: number } | null = null;
  /** What Santa says out loud, in a bubble over him. */
  speech: { text: string; t: number } | null = null;
  private said = new Set<Moment>();
  private memory: RunMemory;
  private timers: Array<{ t: number; fn: () => void }> = [];
  private gaps = new Map<SfxId, number>();
  private onGift: () => void;

  constructor(readonly level: LevelDef, o: WorldOpts = {}) {
    this.floors = level.storeys.map((st, i) => ({
      house: new House(level, i),
      dogs: st.dogs.map((d, k) => new Dog(d, i * 100 + k, i)),
      pickups: st.pickups.map((p) => ({ kind: p.kind, x: centre(p.tx), y: centre(p.ty), taken: false })),
    }));
    this.entryStorey = Math.max(0, this.floors.findIndex((f) => f.house.fireplace));
    this.treeStorey = Math.max(0, this.floors.findIndex((f) => f.house.tree));
    this.storey = this.entryStorey;
    this.mom = level.mom ? new Mom(level, this.floors[level.mom.storey].house) : null;
    if (this.mom) clearRoom(this.mom, this.floors[this.mom.storey]);
    this.god = !!o.god; this.memory = o.memory ?? { clever: false };
    this.entry = ENTRY_INFO[this.house.entry];
    this.onGift = o.onGift ?? (() => {});
    this.santa = makeSanta(this.spawn.x, this.spawn.y, o.wearing ?? fullWardrobe());
    this.router = new Router(this);
    const own = specialOf(level);
    this.lights = level.traps?.some((t) => t.kind === 'lightswitch') ? new Lights(this, own?.lights) : null;
    this.rules = own?.make(this) ?? null;
    this.grinch = !!o.grinch; this.guide = !!o.guide && !this.grinch && !this.rules;
    if (this.grinch) { layGifts(this); this.treeLeft = fallsLeft(this); }
    this.jingle(this.entry.inSfx);
  }

  // The current storey, under the names everything else uses.
  get house(): House { return this.floors[this.storey].house; }
  get dogs(): Dog[] { return this.floors[this.storey].dogs; }
  get pickups(): Pickup[] { return this.floors[this.storey].pickups; }
  get plan() { return this.level.storeys[this.storey]; }
  get spawn(): Pt { return this.floors[this.entryStorey].house.spawn ?? { x: TILE * 1.5, y: TILE * 1.5 }; }
  /** The entry piece and the tree, wherever they are. */
  get hearth(): Rect { return this.floors[this.entryStorey].house.fireplace ?? NOWHERE; }
  get tree(): Rect { return this.floors[this.treeStorey].house.tree ?? NOWHERE; }
  /** Where he should go next: the tree, then the way out. */
  get target() {
    const own = this.rules?.goal;
    if (own) return own;
    const r = this.exitOpen ? this.wayOut : this.tree, up = this.exitOpen && !this.rules?.exit;
    return { storey: this.exitOpen ? this.exitStorey : this.treeStorey, x: (r.x0 + r.x1) / 2, y: up ? r.y1 + 30 : (r.y0 + r.y1) / 2 };
  }
  /** The entry piece again, unless the house has another way out. */
  get wayOut(): Rect { return this.rules?.exit?.rect ?? this.hearth; }
  get exitStorey() { return this.rules?.exit?.storey ?? this.entryStorey; }
  /** "Back up the chimney!" */
  get back() { return this.rules?.back ?? tr(this.entry.back); }
  /** No dog can see or hear him: on the stairs or in the shut lift. */
  get hidden() { return !!this.trip && (this.trip.kind !== 'lift' || this.trip.phase === 'move'); }
  /** Runs something on another storey as if it were the current one. */
  elsewhere(storey: number, fn: () => void) {
    const here = this.storey, was = this.away;
    if (!was) this.here = here;
    this.storey = storey; this.away = storey !== this.here;
    fn();
    this.storey = here; this.away = was;
  }

  /** Santa's own storey, also inside elsewhere(). */
  get realStorey() { return this.away ? this.here : this.storey; }

  get special() { return this.level.special ?? null; }
  get giftsLeft() { return this.level.gifts - this.placed; }
  get exitOpen() { return this.giftsLeft <= 0; }
  /** She is on this storey (null otherwise). */
  get momHere() { return this.mom?.storey === this.storey ? this.mom : null; }
  get hugged() { return this.mom?.state === 'hug'; }
  get hunters() { return this.dogs.filter((d) => d.hunting).length; }
  /** Everybody who is after him right now, for the music. */
  get threats() { return this.hunters + (this.momHere?.hunting ? 1 : 0) + (this.rules?.threats ?? 0); }
  /** In somebody's grip. */
  get held() { return !!this.rules?.held; }

  later(t: number, fn: () => void) { this.timers.push({ t, fn }); }
  private jingle(list: EntryInfo['inSfx']) {
    for (const [t, id, volume] of list) { if (t) this.later(t, () => audio.play(id, { volume })); else audio.play(id, { volume }); }
  }
  /** A dog is opening door `o`. The first time he sees that, he has to admit it. */
  cleverDog(o: Door) {
    const s = this.santa, x = centre(o.tx), y = centre(o.ty), k = TILE / 2 + 8;
    if (this.memory.clever || this.phase !== 'play' || this.away || this.hidden || Math.hypot(x - s.x, y - s.y) > 5.5 * TILE) return;
    if (!this.house.lineOfSight(s.x, s.y, o.axis === 'v' ? x + Math.sign(s.x - x) * k : x, o.axis === 'h' ? y + Math.sign(s.y - y) * k : y)) return;
    this.memory.clever = true;
    this.later(0.45, () => { if (this.phase !== 'play') return; this.speech = { text: tr('q.clever'), t: 0 }; audio.play('santa_clever'); });
  }
  /** A film-wink line, once per visit, after whatever he is saying now. False = none (left). */
  quote(m: Moment, delay = 0, tree = false): boolean {
    const id = this.grinch ? 'grinch' : this.level.id, text = QUOTES[id]?.[m];
    // The Grinch's middle line belongs to the falling tree (`tree`), not to what a house says at its own moments.
    if (!text || this.said.has(m) || (this.grinch && m === 'mid' && !tree)) return false;
    this.said.add(m);
    this.later(Math.max(delay, this.speech ? SPEECH - this.speech.t + 0.1 : 0), () => {
      if (this.phase === 'lost') return;
      this.speech = { text: tr(text), t: 0 }; audio.play('bonus_quote', { variant: `${id}:${m}` });
    });
    return true;
  }
  say(text: string) { this.message = { text, t: 0 }; }

  /** Sound with distance fade and stereo; `gap` = minimum seconds between plays. */
  sfx(id: SfxId, x: number, y: number, volume = 1, gap = 0, variant?: SfxVariant) {
    if (gap) {
      if ((this.gaps.get(id) ?? -99) > this.time - gap) return;
      this.gaps.set(id, this.time);
    }
    // From another storey: faint, from everywhere and nowhere.
    if (this.away) { audio.play(id, { volume: volume * FAR_VOLUME, variant }); return; }
    const dx = x - this.santa.x, d = Math.hypot(dx, y - this.santa.y);
    const v = volume * clamp(1.15 - d / (9 * TILE), 0, 1);
    if (v > 0.02) audio.play(id, { volume: v, pan: clamp(dx / 330, -0.8, 0.8), variant });
  }

  update(c: Controls, dt: number) {
    this.fx.update(dt);
    if (this.fx.hitstop > 0) { this.fx.hitstop -= dt; if (c.jumpPressed) this.santa.jumpBuf = SANTA.jumpBuffer; return; }
    this.time += dt; this.phaseT += dt;
    for (const t of this.timers) t.t -= dt;
    const due = this.timers.filter((t) => t.t <= 0);
    if (due.length) { this.timers = this.timers.filter((t) => t.t > 0); for (const t of due) t.fn(); }
    for (const g of this.gifts) g.t += dt;
    if (this.treeFall >= 0) this.treeFall = Math.min(GRINCH.fall, this.treeFall + dt);
    if (this.speech && (this.speech.t += dt) > SPEECH) this.speech = null;
    if (this.message && (this.message.t += dt) > (this.message.text.includes('\n') ? 2.8 : 1.8)) this.message = null;

    const s = this.santa;
    switch (this.phase) {
      case 'drop': {
        s.animT += dt;
        const k = clamp(this.phaseT / DROP_TIME, 0, 1), f = this.hearth, sp = this.spawn;
        const cx = (f.x0 + f.x1) / 2;
        if (this.entry.move === 'walk') {
          setAnim(s, 'walk'); s.away = false; s.vy = 90;
          s.x = lerp(cx, sp.x, k); s.y = lerp(f.y1 - 6, sp.y, k);
          if (k >= 1) { s.vy = 0; this.enter('play'); setAnim(s, 'idle'); }
          break;
        }
        // Comes down the flue, rope or ladder, then hops out on to the floor.
        if (k < 0.45) { setAnim(s, 'climb'); s.x = cx; s.y = f.y1 + 1; s.z = 120 * (1 - (k / 0.45) ** (this.entry.move === 'climb' ? 1 : 2)); }
        else {
          if (s.anim === 'climb') { setAnim(s, 'jump'); if (this.entry.soot) { this.fx.soot(cx, f.y1 + 4); this.fx.shake = 0.35; } this.sfx('santa_land', cx, f.y1); }
          const q = (k - 0.45) / 0.55;
          s.x = lerp(cx, sp.x, q); s.y = lerp(f.y1 + 1, sp.y, q); s.z = 4 * 30 * q * (1 - q);
        }
        if (k >= 1) { s.z = 0; s.squash = 0.22; this.fx.dust(s.x, s.y, 8); this.enter('play'); setAnim(s, 'idle'); }
        break;
      }
      case 'play':
        updateFar(this, dt);
        updateDoors(this, dt);
        if (this.trip) { this.usable = null; updateTrip(this, c, dt); break; }
        updateSanta(this, c, dt);
        this.usable = findUsable(this);
        if (this.usable?.kind !== 'lift') this.liftPanel = false;
        if (c.usePressed) use(this);
        checkStairs(this, c);
        updateGifts(this, dt);
        this.updatePickups();
        updateDogs(this, dt);
        if (this.phase === 'play') this.checkExit();
        break;
      case 'climb': {
        s.animT += dt;
        if (this.rules?.exit) {
          // Into the sleigh, and off it goes.
          const r = this.wayOut, k = clamp(this.phaseT / CLIMB_TIME, 0, 1), q = 1 - Math.exp(-12 * dt);
          s.x = lerp(s.x, (r.x0 + r.x1) / 2, q); s.y = lerp(s.y, (r.y0 + r.y1) / 2, q); s.z = 26 + 260 * smooth((k - 0.35) / 0.65) ** 1.5;
          updateDogs(this, dt);
          if (k >= 1 && !(this.speech && this.said.has('win'))) this.enter('done');
          break;
        }
        const f = this.hearth, k = clamp(this.phaseT / CLIMB_TIME, 0, 1);
        s.x = lerp(s.x, (f.x0 + f.x1) / 2, 1 - Math.exp(-12 * dt));
        s.y = lerp(s.y, f.y1 + 1, 1 - Math.exp(-12 * dt));
        if (this.entry.move === 'walk') { setAnim(s, 'walk'); s.vy = -120; s.y = f.y1 + 1 - 40 * k; }
        else s.z = 190 * smooth((k - 0.2) / 0.8) ** 1.4;
        if (this.entry.soot && Math.random() < dt * 14) this.fx.soot(s.x, s.y, 1);
        updateDogs(this, dt);
        if (k >= 1 && !(this.speech && this.said.has('win'))) this.enter('done'); // he finishes his line first
        break;
      }
      case 'lost':
        s.animT += dt; s.vx = s.vy = 0; s.z = Math.max(s.on ? PLATFORM_Z : 0, s.z - 200 * dt);
        updateDogs(this, dt);
        break;
    }
  }

  private enter(p: Phase) { this.phase = p; this.phaseT = 0; if (p === 'play') { this.quote('enter', 0.4); devJump(this); } }

  private updatePickups() {
    const s = this.santa;
    for (const p of this.pickups) {
      if (p.taken || s.on || Math.hypot(p.x - s.x, p.y - s.y) > SANTA.r + 20) continue;
      if (p.kind === 'cookie') {
        if (this.rules?.cookie(p)) continue;
        p.taken = true; s.boost = SANTA.boostTime;
        this.fx.sparkle(p.x, p.y, 14); this.fx.word(tr('word.yum'), p.x, p.y - 70, '#ffe082', 26);
        this.sfx('cookie', p.x, p.y); this.sfx('santa_munch', p.x, p.y); this.later(0.25, () => this.sfx('boost_start', s.x, s.y));
        continue;
      }
      // Clothes he already wears turn into a piece he is missing.
      const id = !s.wearing[p.kind] ? p.kind : CLOTHING.find((c) => !s.wearing[c]);
      if (!id) { if (!this.message) this.say(tr('say.dressed')); continue; }
      p.taken = true; s.wearing[id] = true;
      if (++this.dressed >= MODE.clothesPerHouse) for (const f of this.floors) for (const o of f.pickups) if (o.kind !== 'cookie' && !o.taken) { o.taken = true; if (f === this.floors[this.storey]) this.fx.dust(o.x, o.y, 6); }
      this.fx.sparkle(p.x, p.y, 20, 18); this.fx.word(tr(`wear.${id}`), p.x, p.y - 80, '#ffd9d0', 28);
      this.sfx('clothes_pickup', p.x, p.y);
      if (id === 'boots' && this.level.id === 'diehard-1') this.quote('mid', 0.3);
    }
  }

  placeGift() {
    const t = this.tree, n = this.level.gifts, i = this.placed, s = this.santa;
    const spread = Math.min(34, (t.x1 - t.x0) / n);
    this.gifts.push({ x: (t.x0 + t.x1) / 2 + (i - (n - 1) / 2) * spread, y: t.y1 - 2 + (i % 2) * 7, variant: i, t: 0, x0: s.x, y0: s.y - 34 });
    this.placed++;
    this.onGift();
    const g = this.gifts[i];
    this.later(0.28, () => { this.fx.sparkle(g.x, g.y, 14); this.sfx('gift_place', g.x, g.y); });
    this.fx.word('+1', s.x, s.y - 96, '#fff3c4', 38);
    if (this.giftsLeft <= 0) {
      s.cheerT = 0.9; this.sfx('gifts_done', s.x, s.y);
      this.later(0.45, () => this.sfx(Math.random() < 0.5 ? 'santa_hoho' : 'santa_cheer', s.x, s.y));
      this.say(tr('say.allDone', { back: this.back }));
    }
  }

  private checkExit() {
    const s = this.santa, out = this.rules?.exit, f = out ? (out.storey === this.storey ? out.rect : null) : this.house.fireplace;
    if (!f || this.trip || s.airT >= 0 || s.on || rectDist(f, s.x, s.y) > SANTA.r + 7) return;
    // Only from the front, the side the fire is on.
    if (!out && s.y < f.y1) return;
    if (!this.exitOpen) { if (this.time > 5 && !this.message) this.say(tr('say.giftsFirst')); return; }
    const no = this.rules?.blockExit();
    if (no) { this.say(no); return; }
    if (s.latched.length) shakeOff(this);
    momGivesUp(this);
    s.vx = s.vy = 0; s.facing = 1; s.away = !out;
    setAnim(s, out ? 'cheer' : 'climb');
    this.enter('climb');
    if (this.special || this.grinch || this.level.bonus) this.speech = null;
    this.quote('win', 0.15);
    this.jingle(out ? [[0, 'sleigh_bells', 1], [0.5, 'whoosh', 0.8]] : this.entry.outSfx);
  }

  lose(why: string | null = null) {
    const s = this.santa;
    this.lostWhy = why; s.push = null; this.rules?.lost();
    if (s.latched.length) shakeOff(this);
    momGivesUp(this);
    s.airT = -1; s.away = false; this.trip = null; this.dark = 0; this.liftPanel = false; this.usable = null;
    setAnim(s, 'shame');
    this.enter('lost');
    audio.play('santa_gameover'); audio.play('lose_jingle', { volume: 0.8 });
  }

  snapshot() {
    const s = this.santa;
    return {
      level: this.level.id, storey: this.storey, storeyName: this.plan.name, trip: this.trip ? this.trip.kind + ':' + this.trip.phase : null, liftPanel: this.liftPanel,
      usable: this.usable?.kind === 'door' ? `door ${this.usable.door.tx},${this.usable.door.ty}` : this.usable?.kind === 'light' ? `light ${this.usable.at.tx},${this.usable.at.ty}` : this.usable?.kind ?? null, phase: this.phase, time: +this.time.toFixed(2),
      x: Math.round(s.x), y: Math.round(s.y), tx: Math.floor(s.x / TILE), ty: Math.floor(s.y / TILE), z: Math.round(s.z),
      wearing: wornList(s.wearing), latched: s.latched.length, on: s.on ? s.on.f.kind : null, perchT: +this.perchT.toFixed(2), mounts: this.mounts, boost: +s.boost.toFixed(1), inv: +s.inv.toFixed(2),
      giftsPlaced: this.placed, giftsLeft: this.giftsLeft, exitOpen: this.exitOpen,
      speech: this.speech?.text ?? null, message: this.message?.text ?? null, grinch: this.grinch, treeFall: +this.treeFall.toFixed(2), giftsShown: this.gifts.length,
      ...this.rules?.snapshot(), push: s.push && (s.push.slide ? 'slide' : 'knock'), lit: this.lights?.zones.filter((z) => z.lit).map((z) => `${z.storey}:${z.at.tx},${z.at.ty}`) ?? null,
      bites: this.bites, latches: this.latches, shakes: this.shakes,
      mom: this.mom && { state: this.mom.state, storey: this.mom.storey, x: Math.round(this.mom.x), y: Math.round(this.mom.y), t: +this.mom.t.toFixed(2), aware: +this.mom.aware.toFixed(2), sees: this.mom.sees, hears: this.mom.hears, loose: +this.mom.loose.toFixed(2), keepsake: this.mom.keepsake, grabs: this.grabs },
      doors: this.house.doors.map((d) => ({ tx: d.tx, ty: d.ty, open: +d.open.toFixed(2), locked: d.locked, shake: +d.shake.toFixed(2) })),
      otherDogs: this.floors.flatMap((f, i) => (i === this.storey ? [] : f.dogs.map((d) => ({ storey: i, breed: d.def.breed, state: d.state, x: Math.round(d.x), y: Math.round(d.y) })))),
      dogs: this.dogs.map((d) => ({ breed: d.def.breed, state: d.state, up: d.up, x: Math.round(d.x), y: Math.round(d.y), aware: +d.aware.toFixed(2) })),
    };
  }
}
