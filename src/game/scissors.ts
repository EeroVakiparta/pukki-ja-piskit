// The scissors house: a shy man with blades for hands who only wants to help. What he
// touches gets cut. Give him a hedge or the ice block to sculpt and he is happy.
import { TILE, type FurnitureDef } from '../types';
import { SANTA } from './config';
import { Beast, creaturesOf, drawBeast, nearby } from './beasts';
import { centre, type Pt } from './house';
import { Rules, type Arc, type Brush, type NightBrush, type Pill, type Thing } from './rules';
import { biteSanta } from './santa';
import { clamp, rand } from './util';
import type { World } from './world';

type S = 'stroll' | 'curious' | 'snip' | 'sorry' | 'called' | 'sculpt';
const C = { run: SANTA.run * 0.6, stroll: SANTA.run * 0.5, see: 5.5, reach: 48, snip: 0.32, sorry: 6, sculpt: 12, door: 2, gift: 1.5, /** He looks in on the tree this often. */ tree: 20, lose: 3 };

class Man extends Beast<S> { snipped = false }

export class Scissors extends Rules {
  readonly man: Man;
  snips = 0; sculpted = 0;
  private route: Pt[]; private at = 3; private treeT = 11; private treeAt = 0;
  private job: { f: FurnitureDef; to: Pt } | null = null;
  private green: FurnitureDef[];

  constructor(w: World) {
    super(w);
    const c = creaturesOf(w)[0], H = w.house, tree = H.tree!;
    this.route = (c.route ?? []).map((p) => ({ x: centre(p.tx), y: centre(p.ty) }));
    // He starts in the room next to the tree, not out in the garden.
    const room = H.roomAt(tree.x0 + 10, tree.y0 + 10), next = Math.max(0, this.route.findIndex((p) => Math.abs(p.x - centre(11)) < 5 && Math.abs(p.y - centre(8)) < 5));
    this.man = new Man('scissorman', c.storey, this.route[next] ?? c.spot, 'stroll', 16);
    this.man.fumble = C.door; this.at = next + 1;
    this.treeAt = Math.max(0, this.route.findIndex((p) => H.roomAt(p.x, p.y) === room && p.y > tree.y1));
    this.green = w.plan.furniture.filter((f) => (f.kind === 'plant' && f.variant === 1) || (f.kind === 'watertank'));
  }
  get bodies() { const m = this.man; return [{ x: m.x, y: m.y, hunting: m.state === 'curious' || m.state === 'snip' }]; }
  get giftTime() { return C.gift; }
  get danger() { return this.man.state === 'snip' && !this.man.snipped; }
  cost(tx: number, ty: number) { const m = this.man, d = Math.hypot(m.x - centre(tx), m.y - centre(ty)); return m.state === 'sorry' || m.state === 'sculpt' ? 0 : d < 1.3 * TILE ? 14 : d < 2.5 * TILE ? 5 : 0; }
  get things(): Thing[] {
    const s = this.w.santa;
    return this.green.filter((f) => !this.w.rules!.skins.has(f) && this.job?.f !== f).map((f) => ({
      kind: 'thing', id: 'scissors', icon: blades,
      at: { tx: clamp(Math.floor(s.x / TILE), f.tx, f.tx + f.w - 1), ty: clamp(Math.floor(s.y / TILE), f.ty, f.ty + f.h - 1) }, use: () => this.call(f),
    }));
  }

  private call(f: FurnitureDef) {
    const w = this.w, m = this.man;
    if (m.state === 'called' || m.state === 'sculpt') { w.say('He is busy already!'); return; }
    // Next to it, on the side that is open.
    const H = w.house;
    let to: Pt | null = null, bd = 1e9;
    for (let y = f.ty - 1; y <= f.ty + f.h; y++) for (let x = f.tx - 1; x <= f.tx + f.w; x++) if (H.isFree(x, y)) { const d = Math.hypot(centre(x) - centre(f.tx), centre(y) - centre(f.ty) - 30) + Math.random(); if (d < bd) { bd = d; to = { x: centre(x), y: centre(y) }; } }
    if (!to) return;
    this.job = { f, to }; m.set('called');
    w.sfx('santa_hoho', w.santa.x, w.santa.y, 0.7); w.fx.word('Over here!', w.santa.x, w.santa.y - 110, '#fff3c4', 26);
  }

  update(dt: number) {
    const w = this.w, m = this.man, s = w.santa, H = w.house, here = w.phase === 'play', dist = here ? Math.hypot(s.x - m.x, s.y - m.y) : 1e9;
    m.tick(dt); this.treeT += dt;
    const sees = dist < C.see * TILE && H.lineOfSight(m.x, m.y, s.x, s.y);
    // Once he knows about Santa he also follows the footsteps.
    const hears = m.state === 'curious' && dist < 7 * TILE && w.noise > 0.5 && H.connected(m.x, m.y, s.x, s.y);
    if (sees || hears) { m.lostT = 0; m.last = { x: s.x, y: s.y }; }
    if (m.voice <= 0) { m.voice = m.state === 'sculpt' ? 0.55 : rand(1.6, 4); if (m.state !== 'sorry') w.sfx('scissors_snip', m.x, m.y, m.state === 'sculpt' ? 0.5 : 0.35); }
    switch (m.state) {
      case 'stroll': {
        if (sees && m.t > 0.4) { m.set('curious'); break; }
        if (m.wait > 0) { m.brake(dt); break; }
        const tree = this.treeT > C.tree, p = tree ? this.route[this.treeAt] : this.route[this.at % this.route.length];
        if (p && !m.walk(w, p, C.stroll, dt)) break;
        if (tree || this.at % this.route.length === this.treeAt) this.treeT = 0;
        if (!tree) this.at++; else this.at = this.treeAt + 1;
        m.wait = rand(0.3, 0.9);
        break;
      }
      case 'curious':
        if (m.lostT > C.lose) { m.set('stroll'); break; }
        if (m.t < 0.6) { m.brake(dt); m.towards(s); break; } // delighted
        if (dist < C.reach && !s.on && s.inv <= 0 && sees) { m.set('snip'); m.snipped = false; m.towards(s); break; }
        if (dist < C.reach || (s.on && dist < 80)) { m.brake(dt); m.towards(s); } else m.walk(w, m.last, C.run, dt);
        break;
      case 'snip':
        m.brake(dt);
        if (!m.snipped && m.t > C.snip) {
          m.snipped = true; w.sfx('scissors_snip', m.x, m.y);
          if (dist < C.reach + 12 && s.z < SANTA.dodgeZ && !s.on && s.inv <= 0) {
            this.snips++; biteSanta(w, null);
            w.sfx('scissorman_sorry', m.x, m.y, 1); m.wait = 0.4;
          }
        }
        if (m.t > 0.75) m.set(m.wait > -0.6 && s.inv > 0 ? 'sorry' : 'curious');
        break;
      case 'sorry':
        // Backs off, looking at his feet.
        if (m.t > C.sorry) { m.set('stroll'); break; }
        if (!m.goal && m.t < 0.1) {
          let best: Pt | null = null, bd = 0;
          for (let i = 0; i < 14; i++) { const p = nearby(w, m, 3.5); if (p) { const d = Math.hypot(p.x - s.x, p.y - s.y); if (d > bd && H.lineOfSight(m.x, m.y, p.x, p.y)) { bd = d; best = p; } } }
          m.goal = best;
        }
        if (m.goal && m.walk(w, m.goal, 90, dt)) m.goal = null; else if (!m.goal) m.brake(dt);
        break;
      case 'called': {
        const j = this.job!;
        if (m.t < 0.8) { m.brake(dt); break; }
        if (!m.walk(w, j.to, C.run, dt) && m.t < 40) break;
        m.set('sculpt'); m.towards({ x: centre(j.f.tx) + (j.f.w - 1) * 32, y: centre(j.f.ty) }); w.quote('mid', 0.6);
        break;
      }
      case 'sculpt':
        m.brake(dt);
        if (m.t < C.sculpt) break;
        this.skins.set(this.job!.f, { ...this.job!.f, variant: 2 }); this.sculpted++;
        w.fx.sparkle(centre(this.job!.f.tx), centre(this.job!.f.ty), 40, 20); w.sfx('clothes_pickup', m.x, m.y, 0.6);
        this.job = null; m.set('stroll'); m.wait = 1;
        break;
    }
    H.collide(m, m.r);
    if (m.state !== 'sculpt' && m.state !== 'snip') m.turn();
  }

  /** Grinch night: he comes to help with the tree, unless a hedge has him busy. */
  treeFell(at: Pt, storey: number) {
    const m = this.man;
    if (m.state === 'sculpt' || m.storey !== storey) return null;
    this.job = null; this.treeT = C.tree + 1;
    m.set('curious'); m.t = 0.6; m.lostT = 0; m.last = { x: at.x, y: at.y };
    return 'He heard that, and\nhe wants to help!';
  }
  hint(key: string) {
    const w = this.w, m = this.man;
    if (w.usable?.kind === 'thing') return `${key}: call him to sculpt it`;
    if (m.state === 'curious' && this.near(m.x, m.y, 3)) return 'He only wants to help...\nKeep out of reach!';
    if (w.time > 1 && w.time < 7) return 'The hedges in the garden keep\nhim busy: go there and USE one';
    return null;
  }
  pill(): Pill | null {
    const m = this.man;
    if (m.state === 'sculpt') return { big: `${Math.ceil(C.sculpt - m.t)} s`, small: 'Sculpting', hot: false, clock: null };
    return m.state === 'called' ? { big: 'Coming!', small: 'To the hedge', hot: false, clock: null } : null;
  }
  snapshot() { const m = this.man; return { scissors: { state: m.state, x: Math.round(m.x), y: Math.round(m.y), snips: this.snips, sculpted: this.sculpted, treeT: +this.treeT.toFixed(1) } }; }

  drawSprites(b: Brush) {
    const m = this.man, s = m.state;
    drawBeast(b, m, m.pose(s === 'curious' && m.t < 0.6 || s === 'called' && m.t < 0.8 ? 'alert' : s === 'snip' ? 'attack' : s === 'sorry' ? 'stunned' : s === 'sculpt' ? 'special' : m.gait(400)), 21);
  }
  drawNight({ spot }: NightBrush) { spot(this.man.x, this.man.y - 35, 125, 0.65); }
  drawMeters(_c: CanvasRenderingContext2D, arc: Arc) { const m = this.man; if (m.state === 'sculpt') arc(m.x + 30, m.y - 100, 9, 1 - m.t / C.sculpt, '#9be38a', 5); }
}

function blades(g: CanvasRenderingContext2D) {
  g.lineCap = 'round'; g.strokeStyle = '#2b1d2e'; g.fillStyle = '#e8eef4';
  for (const m of [1, -1]) {
    g.save(); g.translate(18, 19); g.scale(m, 1); g.rotate(0.42);
    g.lineWidth = 6; g.beginPath(); g.moveTo(0, 4); g.lineTo(0, -15); g.stroke(); g.strokeStyle = '#e8eef4'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = '#2b1d2e'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, 10, 4.5, 5.5, 0, 0, 7); g.stroke(); g.restore();
  }
}
