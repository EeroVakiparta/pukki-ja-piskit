import { type Ctx, fs, rr, wob } from './helpers';

/** 3/4 box: footprint (x, y, w, d) on the floor, raised by H. */
export function box(g: Ctx, x: number, y: number, w: number, d: number, H: number, top: string, front: string, r = 4, seed = 1) {
  wob(g, x, y + d - H, w, H, Math.min(r, 3), seed + 3, 0.7); fs(g, front);
  wob(g, x, y - H, w, d, r, seed, 0.8); fs(g, top);
}
export function floorShadow(g: Ctx, x: number, y: number, w: number, h: number) {
  g.save(); g.globalAlpha = 0.22; rr(g, x, y, w, h, Math.min(10, h / 2)); g.fillStyle = '#150a1e'; g.fill(); g.restore();
}

