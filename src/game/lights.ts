// Room lights, for every house with light switches. A room with several switches is split between them:
// each one lights the part that is closest to it, so open-plan storeys work too.
import type { StoreyPos } from '../types';
import { PET } from './config';
import { DIRS4, centre, toTile } from './house';
import type { World } from './world';
import { tr } from './i18n';

export interface Zone { storey: number; tiles: Array<[number, number]>; at: StoreyPos; lit: boolean; /** 0..1, follows `lit`. */ glow: number; doors: number; /** Seconds until it goes out by itself. */ left: number }

/** `last`: seconds until a lamp goes out by itself. `hall`: the hall starts lit. */
export interface LightPlan { last: number; hall: boolean }

export class Lights {
  readonly zones: Zone[] = [];
  private map: Array<Int16Array>;
  private told = false;

  constructor(private w: World, private plan: LightPlan = { last: Infinity, hall: false }) {
    this.map = w.floors.map((f) => new Int16Array(f.house.w * f.house.h).fill(-1));
    const q: Array<[number, number, number]> = [];
    for (const t of w.level.traps ?? []) if (t.kind === 'lightswitch') {
      const { storey, tx, ty } = t.at, H = w.floors[storey].house, i = ty * H.w + tx;
      if (H.room[i] < 0 || this.map[storey][i] >= 0) continue;
      const id = this.zones.length;
      this.zones.push({ storey, tiles: [], at: t.at, lit: false, glow: 0, doors: 0, left: Infinity });
      this.map[storey][i] = id; q.push([id, tx, ty]);
    }
    for (let k = 0; k < q.length; k++) {
      const [id, x, y] = q[k], z = this.zones[id], H = w.floors[z.storey].house, m = this.map[z.storey];
      z.tiles.push([x, y]);
      for (const [dx, dy] of DIRS4) {
        const nx = x + dx, ny = y + dy, i = ny * H.w + nx;
        if (H.doorAt(nx, ny)) z.doors++;
        if (nx < 0 || ny < 0 || nx >= H.w || ny >= H.h || H.room[i] < 0 || m[i] >= 0) continue;
        m[i] = id; q.push([id, nx, ny]);
      }
    }
    // Dark everywhere but the hall: the part with the most doors where he comes in.
    const hall = this.zones.filter((z) => z.storey === w.entryStorey).sort((a, b) => b.doors - a.doors)[0];
    if (hall && plan.hall) { hall.lit = true; hall.glow = 1; }
  }
  at(storey: number, x: number, y: number): Zone | null {
    const H = this.w.floors[storey].house, tx = toTile(x), ty = toTile(y);
    return tx < 0 || ty < 0 || tx >= H.w || ty >= H.h ? null : this.zones[this.map[storey][ty * H.w + tx]] ?? null;
  }
  lit(storey: number, x: number, y: number) { return !!this.at(storey, x, y)?.lit; }
  toggle(z: Zone) {
    z.lit = !z.lit; z.left = this.plan.last;
    if (z.lit && !this.told && z.left < 99) { this.told = true; this.w.say(tr('say.fuse')); }
    this.w.sfx('light_switch', centre(z.at.tx), centre(z.at.ty));
    if (z.lit) this.w.rules?.lampOn(z);
  }
  /** The fuse blows: every lamp is out at once (each can be switched on again). */
  blow() {
    const s = this.w.santa;
    if (this.zones.some((z) => z.lit)) this.w.sfx('light_switch', s.x, s.y, 0.9);
    for (const z of this.zones) z.lit = false;
  }
  update(dt: number) {
    for (const z of this.zones) {
      if (z.lit && (z.left -= dt) <= 0) { z.lit = false; if (z.storey === this.w.storey) this.w.sfx('light_switch', centre(z.at.tx), centre(z.at.ty), 0.7); }
      z.glow += Math.sign((z.lit ? 1 : 0) - z.glow) * Math.min(Math.abs((z.lit ? 1 : 0) - z.glow), dt * 7);
    }
  }
  /** Those of Santa's storey. */
  get here() { return this.zones.filter((z) => z.storey === this.w.storey); }
  /** How bright it looks: old lamps blink before they go. */
  shine(z: Zone) { return z.lit && z.left < PET.blink && Math.sin(this.w.time * 26) * Math.sin(this.w.time * 9) > 0.15 ? z.glow * 0.3 : z.glow; }
}
