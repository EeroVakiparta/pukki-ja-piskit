// Dogs on the storeys Santa is not on: asleep, on patrol, or barking at the foot of the stairs.
import { barkSfx, FAR, TILE_WAKE } from './config';
import { bodyR, foot, giveUp, idle, over, returnHome } from './dogs';
import type { Dog } from './dog';
import { farMom } from './mom';
import { shoo } from './hush';
import type { World } from './world';

export function updateFar(w: World, dt: number) {
  w.farT += dt;
  if (w.farT < FAR.step) return;
  const step = w.farT; w.farT = 0;
  for (let i = 0; i < w.floors.length; i++) if (i !== w.storey && w.floors[i].dogs.length) w.elsewhere(i, () => { for (const d of w.dogs) farDog(w, d, step); });
  if (w.mom && w.mom.storey !== w.storey) w.elsewhere(w.mom.storey, () => farMom(w, step));
}

function farDog(w: World, d: Dog, dt: number) {
  d.t += dt; d.animT += dt; d.barkT -= dt; d.calm -= dt; d.roused -= dt; d.hop -= dt;
  d.sees = d.hears = d.los = false; d.z = 0; d.up = false; d.moving = false; d.speed = 0;
  d.aware = Math.max(0, d.aware - 0.35 * dt);
  switch (d.state) {
    case 'sleep': return;
    case 'idle': idle(w, d, dt); break;
    case 'return': returnHome(w, d, dt); break;
    case 'foot': foot(w, d, dt); break;
    case 'shoo': shoo(w, d, dt); break;
    default: giveUp(d);
  }
  w.house.collide(d, bodyR(d), over(d));
}

/** Barking on a storey without Santa: sleepers there get up and stay up for a while. */
export function rouse(w: World, by: Dog) {
  for (const o of w.dogs) if (o !== by && o.state === 'sleep' && Math.hypot(o.x - by.x, o.y - by.y) < TILE_WAKE && w.house.connected(o.x, o.y, by.x, by.y)) {
    o.set('idle'); o.roused = FAR.roused; o.wait = 1; o.look = Math.atan2(by.y - o.y, by.x - o.x);
    w.sfx(barkSfx(o.def.breed), o.x, o.y, 0.8, 0.4);
  }
}
