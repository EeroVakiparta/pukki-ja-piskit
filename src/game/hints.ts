// Short tutorial lines for the first house. One at a time, most urgent first.
import { TILE, type FurnitureKind } from '../types';
import { ENTRY_INFO } from './entry';
import { PERCH } from './config';
import { rectDist } from './house';
import { specialHint } from './special';
import type { World } from './world';

const SEAT: Partial<Record<FurnitureKind, string>> = { sofa: 'sofa', armchair: 'armchair', table: 'table', bed: 'bed', bench: 'bench' };
/** Learned once per visit to the page. */
let climbed = false, warned = 0, used = false, rode = false, hopped = false, wriggled = false;

export class Hints {
  private moved = 0;
  private lx = 0; private ly = 0;
  private quiet = 0;
  /** `basics` = walking, sneaking and gifts too (first house); otherwise only the furniture trick. */
  constructor(private touch: () => boolean, private basics: boolean, private seats: boolean) {}

  /** "Jump on to the sofa!", when a dog is after him and one is close. */
  private seat(w: World, dt: number): string | null {
    const s = w.santa;
    if (s.on) { climbed = true; if (warned < 4 && w.hunters) { warned += dt; return w.perchT < PERCH.safe ? 'They can\'t reach you here...\nbut not for long!' : 'Hop off, they are climbing up!'; } return null; }
    if (climbed || !w.dogs.some((d) => d.state === 'chase' || d.state === 'windup')) return null;
    let best: string | null = null, bd = 2.6 * TILE;
    for (const c of w.house.colliders) if (c.height === 'platform') {
      const d = rectDist(c.full, s.x, s.y);
      if (d < bd && w.house.lineOfSight(s.x, s.y, (c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2)) { bd = d; best = SEAT[c.f.kind] ?? null; }
    }
    return best && `Jump onto the ${best}!`;
  }

  /** Doors, lift and stairs: each explained until it has been used once. */
  private house(w: World): string | null {
    const s = w.santa, u = w.usable, key = this.touch() ? 'Tap USE' : 'Press E';
    if (w.trip) { if (w.trip.kind === 'lift') rode = true; else hopped = true; return null; }
    if (w.liftPanel) return 'Pick a floor';
    if (w.house.doors.some((d) => d.queue > 0 || (d.open > 0 && d.open < 1 && u?.kind === 'door' && u.door === d))) used = true;
    if (!rode && u?.kind === 'lift') return `${key} to ride the lift`;
    if (!used && u?.kind === 'door' && !u.door.want) return `${key} to open the door`;
    const hop = !hopped && !w.hunters ? w.router.next(w.target) : null;
    if (hop && Math.hypot(hop.x - s.x, hop.y - s.y) > 60) return w.exitOpen ? 'The way out is on another floor' : 'The tree is on another floor';
    return null;
  }

  update(w: World, dt: number): string | null {
    if (w.phase !== 'play') return null;
    if (w.hugged) return wriggled ? null : 'Jump twice!';
    if (w.mom?.state === 'dizzy') wriggled = true;
    const own = specialHint(w, this.touch());
    if (own) return own;
    const seat = (this.seats ? this.seat(w, dt) : null) ?? this.house(w);
    if (seat) return seat;
    if (!this.basics || w.grinch) return null;
    const s = w.santa;
    if (this.lx) this.moved += Math.hypot(s.x - this.lx, s.y - this.ly);
    this.lx = s.x; this.ly = s.y;
    if (this.moved < 110) return this.touch() ? 'Drag your left thumb to walk' : 'Walk with WASD or the arrow keys';
    if (w.dogs.some((d) => d.state === 'windup')) return 'It is about to leap: JUMP!';
    const near = (x: number, y: number, t: number) => Math.hypot(x - s.x, y - s.y) < t * TILE && w.house.lineOfSight(s.x, s.y, x, y);
    const sleeper = w.dogs.some((d) => d.state === 'sleep' && near(d.x, d.y, 5));
    if (sleeper && this.quiet < 7) {
      this.quiet += dt;
      return this.touch() ? 'Shhh... push the stick gently\nto tiptoe past sleeping dogs' : 'Shhh... hold Shift\nto tiptoe past sleeping dogs';
    }
    if (w.pickups.some((p) => !p.taken && p.kind === 'cookie' && near(p.x, p.y, 3))) return 'Cookies make you fast!';
    if (w.exitOpen) return ENTRY_INFO[w.house.entry].back;
    if (w.atTree) return w.placing ? 'Hold still...' : 'Stop by the tree to leave the gift';
    if (this.moved < 700) return 'Take the gift to the tree';
    return null;
  }
}
