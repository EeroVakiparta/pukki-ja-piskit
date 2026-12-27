// Grinch night: the gifts are already there, and Santa takes them. The last one
// brings the tree down and the whole house to its feet.
import { TILE } from '../types';
import { GRINCH } from './config';
import { comeRunning, toFoot } from './dogs';
import { centre } from './house';
import type { World } from './world';
import { tr } from './i18n';

/** The gifts lie under the tree when he arrives. */
export function layGifts(w: World) {
  const t = w.tree, n = w.level.gifts, spread = Math.min(34, (t.x1 - t.x0) / n);
  for (let i = 0; i < n; i++) { const x = (t.x0 + t.x1) / 2 + (i - (n - 1) / 2) * spread, y = t.y1 - 2 + (i % 2) * 7; w.gifts.push({ x, y, x0: x, y0: y, variant: i, t: 9 }); }
}

export function takeGift(w: World) {
  const s = w.santa, g = w.gifts.pop();
  w.placed++;
  w.sfx('whoosh', s.x, s.y, 0.6); w.sfx('gift_place', s.x, s.y, 0.7);
  if (g) w.fx.sparkle(g.x, g.y, 14);
  w.fx.word(tr('word.mine'), s.x, s.y - 96, '#c9f29b', 32);
  if (w.giftsLeft > 0) return;
  s.cheerT = 0.7;
  w.sfx('grinch_laugh', s.x, s.y);
  w.say(tr('say.sackFull'));
  w.later(GRINCH.fallAfter, () => fall(w));
}

function fall(w: World) {
  const t = w.tree;
  w.treeFall = 0; w.quote('mid', 0.7, true);
  w.sfx('tree_fall', (t.x0 + t.x1) / 2, t.y1);
  w.later(GRINCH.fall * 0.8, () => {
    w.fx.shake = 1; w.noise = 1.6;
    if (w.storey === w.treeStorey) { w.fx.dust(t.x1 + (w.treeLeft ? -3 : 1) * TILE, t.y1, 16, 150); w.fx.sparkle(t.x1, t.y1, 10, 20); }
    const own = wakeAll(w);
    if (w.phase === 'play') w.say(own ?? tr('say.awake', { back: tr(w.entry.back) }));
  });
}

/** The line the house has for it, if it has one of its own. */
function wakeAll(w: World): string | null {
  const t = w.tree, at = { x: (t.x0 + t.x1) / 2, y: t.y1 + 20 };
  w.floors.forEach((f, i) => {
    if (i === w.treeStorey && i === w.storey) { for (const d of f.dogs) comeRunning(w, d, at); return; }
    // On the other storeys they gather at the stairs that lead to the noise.
    w.elsewhere(i, () => {
      const l = w.level.links.find((k) => (k.a.storey === i) !== (k.b.storey === i) && [k.a.storey, k.b.storey].some((q) => Math.abs(q - w.treeStorey) < Math.abs(i - w.treeStorey)));
      for (const d of f.dogs) if (l) toFoot(w, d, l.a.storey === i ? l.a : l.b); else comeRunning(w, d, { x: d.x, y: d.y });
    });
  });
  const m = w.mom;
  if (m && m.storey === w.storey) { m.aware = 1; m.lastSeen.x = at.x; m.lastSeen.y = at.y; }
  // The houses with rules of their own: whoever lives there instead of dogs (or as well).
  return w.rules?.treeFell(at, w.treeStorey) ?? null;
}

/** The side with more open floor is where the tree goes down. */
export function fallsLeft(w: World): boolean {
  const H = w.floors[w.treeStorey].house, t = w.tree, y = t.y1 - TILE / 2;
  let l = 0, r = 0;
  for (let i = 0; i < 3; i++) { if (H.isFree(Math.floor((t.x0 - centre(i)) / TILE), Math.floor(y / TILE))) l++; if (H.isFree(Math.floor((t.x1 + centre(i)) / TILE), Math.floor(y / TILE))) r++; }
  return l > r;
}
