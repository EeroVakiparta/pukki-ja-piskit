// Short tutorial lines for the first house. One at a time, most urgent first.
import { TILE } from '../types';
import type { World } from './world';

export class Hints {
  private moved = 0;
  private lx = 0; private ly = 0;
  private quiet = 0;
  constructor(private touch: () => boolean) {}

  update(w: World, dt: number): string | null {
    if (w.phase !== 'play') return null;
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
    if (w.exitOpen) return 'Back up the chimney!';
    if (w.atTree) return w.placing ? 'Hold still...' : 'Stop by the tree to leave the gift';
    if (this.moved < 700) return 'Take the gift to the tree';
    return null;
  }
}
