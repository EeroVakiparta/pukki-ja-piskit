// Dev links, for looking at one spot of one house: ?level=<id>&at=<storey>,<tx>,<ty> puts Santa on that tile as soon as
// he is out of the fireplace; &pets=<n> or &biters=<n> fills the pet house. Only with ?level=: such a game is never
// sent to the high scores.
import { centre } from './house';
import type { World } from './world';

export function devJump(w: World) {
  if (typeof location === 'undefined') return;
  const q = new URLSearchParams(location.search);
  if (!q.get('level')) return;
  const at = q.get('at')?.split(',').map(Number);
  if (at && at.length === 3 && at.every(Number.isFinite) && w.floors[at[0]]?.house.isFree(at[1], at[2])) {
    const s = w.santa;
    w.fx.clear(); w.storey = at[0]; w.rules?.arrives({ storey: at[0], tx: at[1], ty: at[2] });
    s.x = centre(at[1]); s.y = centre(at[2]); s.target = null; s.targetOn = null; s.aimed = null;
    w.house.refresh();
  }
  const crowd = (w.rules as { crowd?: (n: number, wild: boolean) => void } | null)?.crowd, pets = Number(q.get('pets')), biters = Number(q.get('biters'));
  if (crowd && (pets > 0 || biters > 0)) crowd.call(w.rules, biters > 0 ? biters : pets, biters > 0);
}
