// Draws the house. World units, y-sorted, then the night with its light pools.
import { PLATFORM_Z, TILE, VIEW_W, type FurnitureDef, type SantaPose } from '../types';
import { art } from '../art';
import type { Dog } from './dog';
import { tileRect } from './doors';
import { liftLabel } from './travel';
import { centre, isDecor, isLow, isWallChar, toTile, type Lift, type Rect } from './house';
import { GIFT, GRINCH, LATCH, MOM, PERCH } from './config';
import type { Brush } from './rules';
import type { Mom } from './mom';
import { clamp, damp } from './util';
import { findPath } from './pathfinding';
import type { World } from './world';
import { trData } from './i18n';

export interface Screen { w: number; h: number; dpr: number }
interface Item { y: number; draw: () => void; /** Area where a character would be hidden behind this piece. */ hide?: Rect; on?: FurnitureDef; alpha?: number; x0: number; x1: number; y0: number; y1: number }
interface View { floor: HTMLCanvasElement | OffscreenCanvas; floorScale: number; statics: Item[]; decor: Array<() => void>; lights: Light[] }
interface Light { x: number; y: number; r: number; a: number; warm: number; flicker: number }

/** All storeys together. */
const MAX_FLOOR_PIXELS = 18e6;
const OUTDOOR: ReadonlySet<string> = new Set(['snow', 'terrace', 'garden']);

export class Renderer {
  cx = 0; cy = 0; scale = 1;
  /** One prepared picture per storey. */
  private views: View[];
  private shown = -1;
  private night: HTMLCanvasElement;
  private hole: HTMLCanvasElement;
  private warm: HTMLCanvasElement;
  private first = true;
  /** The glimmer road: where it runs, when its wisp set off, how many runs are left, and what it was laid for. */
  private road: Array<{ x: number; y: number }> = []; private roadT = 0; private roadLeft = 0; private roadKey = '';

  constructor(private w: World, private ctx: CanvasRenderingContext2D, s: Screen) {
    const px = (s.w / VIEW_W) * s.dpr;
    const area = w.floors.reduce((a, f) => a + f.house.w * f.house.h, 0) * TILE * TILE;
    const scale = Math.min(px, Math.sqrt(MAX_FLOOR_PIXELS / area));
    this.views = w.floors.map((_, i) => this.prepare(i, scale));
    const amb = art.ambience(w.level.country);
    this.hole = radial('#fff');
    this.warm = radial(amb.lightWarm);
    this.night = document.createElement('canvas');
  }
  private get v(): View { return this.views[this.w.storey]; }

  private prepare(storey: number, floorScale: number): View {
    const { w, ctx } = this, L = w.level, S = L.storeys[storey], H = w.floors[storey].house;
    const v: View = { floor: art.renderFloor(L, storey, floorScale), floorScale, statics: [], decor: [], lights: [] };
    for (const f of S.furniture) {
      if (f.kind === 'rug') continue; // part of the floor picture
      const x = f.tx * TILE, y = f.ty * TILE, fw = f.w * TILE, fh = f.h * TILE;
      const draw = () => {
        ctx.save(); ctx.translate(x, y);
        if (f.kind === 'tree' && w.treeFall >= 0) { if (w.treeLeft) { ctx.translate(fw, 0); ctx.scale(-1, 1); } art.drawTreeFall(ctx, L.country, w.treeFall / GRINCH.fall, w.time); }
        else art.drawFurniture(ctx, w.rules?.skins.get(f) ?? f, L.country, w.time);
        ctx.restore();
      };
      if (isDecor(f)) v.decor.push(draw);
      else v.statics.push({ y: y + fh - (isLow(f) ? 10 : 6), draw, x0: x - (f.kind === 'tree' ? 210 : 70), x1: x + fw + (f.kind === 'tree' ? 210 : 70), y0: y - 200, y1: y + fh + 40, on: f, hide: isLow(f) || f.kind === 'fireplace' ? undefined : { x0: x - 8, x1: x + fw + 8, y0: y - 60, y1: y + 4 } });
      const mx = x + fw / 2, my = y + fh / 2;
      if (f.kind === 'fireplace') v.lights.push({ x: mx, y: y + fh + 10, r: 270, a: 1, warm: 0.26, flicker: 1 });
      if (f.kind === 'tree') v.lights.push({ x: mx, y: my, r: 250, a: 0.95, warm: 0.2, flicker: 0.3 });
      if (f.kind === 'lamp') v.lights.push({ x: mx, y: my - 20, r: 210, a: 0.9, warm: 0.2, flicker: 0.05 });
    }
    const at = (x: number, y: number) => S.grid[y]?.[x] ?? ' ', wall = (x: number, y: number) => at(x, y) === '#' || at(x, y) === 'W';
    const outside = (x: number, y: number) => { const c = at(x, y); return c === ' ' || (isWallChar(c) ? false : OUTDOOR.has(S.floors[c as '.'] ?? '')); };
    for (let ty = 0; ty < H.h; ty++) for (let tx = 0; tx < H.w; tx++) {
      if (!wall(tx, ty)) continue;
      const n = { n: wall(tx, ty - 1), e: wall(tx + 1, ty), s: wall(tx, ty + 1), w: wall(tx - 1, ty), window: at(tx, ty) === 'W', exterior: outside(tx, ty + 1) };
      const x = tx * TILE, y = ty * TILE;
      v.statics.push({
        y: y + TILE - 1, hide: { x0: x - 14, x1: x + TILE + 14, y0: y - 46, y1: y + 2 }, x0: x - 10, x1: x + TILE + 10, y0: y - TILE * 1.5, y1: y + TILE + 10,
        draw: () => { ctx.save(); ctx.translate(x, y); art.drawWall(ctx, L.country, tx, ty, n); ctx.restore(); },
      });
    }
    return v;
  }

  updateCamera(s: Screen, dt: number) {
    const w = this.w, sa = w.santa, H = w.house;
    this.scale = s.w / VIEW_W;
    const vh = s.h / this.scale;
    const lead = w.phase === 'play' ? 0.34 : 0;
    const tx = sa.x + clamp(sa.vx, -240, 240) * lead - VIEW_W / 2;
    const ty = sa.y - 20 + clamp(sa.vy, -240, 240) * lead * 1.15 - vh * 0.48;
    const k = this.first || this.shown !== w.storey ? 1 : damp(4.5, dt);
    this.first = false; this.shown = w.storey;
    this.cx += (tx - this.cx) * k; this.cy += (ty - this.cy) * k;
    // Room for the HUD above the house and for the thumbs below it.
    const top = -130 / this.scale, bottom = 150 / this.scale;
    const W = H.w * TILE, HH = H.h * TILE;
    this.cx = W <= VIEW_W ? (W - VIEW_W) / 2 : clamp(this.cx, -24, W - VIEW_W + 24);
    const y1 = HH - vh + bottom;
    this.cy = y1 <= top ? (top + y1) / 2 : clamp(this.cy, top, y1);
  }

  toScreen(x: number, y: number) { return { x: (x - this.cx) * this.scale, y: (y - this.cy) * this.scale }; }

  draw(s: Screen, debug: boolean) {
    const { ctx, w } = this, sa = w.santa, z = this.scale * s.dpr;
    const sh = w.fx.shake ** 2 * 9;
    const ox = Math.round((-this.cx + Math.sin(w.time * 97 + w.fx.shake * 40) * sh) * z);
    const oy = Math.round((-this.cy + Math.cos(w.time * 83 + w.fx.shake * 50) * sh) * z);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0d1022';
    ctx.fillRect(0, 0, s.w * s.dpr, s.h * s.dpr);
    ctx.setTransform(z, 0, 0, z, ox, oy);
    const vx0 = this.cx - 20, vx1 = this.cx + VIEW_W + 20, vy0 = this.cy - 20, vy1 = this.cy + s.h / this.scale + 20;

    const V = this.v, fs = V.floorScale;
    ctx.drawImage(V.floor as CanvasImageSource, 0, 0, V.floor.width / fs, V.floor.height / fs);
    this.drawLabels();
    for (const d of V.decor) d();
    this.drawRoomLight();
    const items: Item[] = [];
    const add = (y: number, draw: () => void) => { items.push({ y, draw, x0: 0, x1: 0, y0: 0, y1: 0 }); };
    const seen = (o: { x: number; y: number }) => o.x > vx0 - 70 && o.x < vx1 + 70 && o.y > vy0 - 30 && o.y < vy1 + 110;
    const brush: Brush = { ctx, w, seen, add, shadow: (x, y, r, h) => this.shadow(x, y, r, h, false), cone: (d, fov, see, tint) => this.drawCone(d, fov, see, tint, 0.2) };
    for (const d of w.dogs) if (d.state === 'idle' || d.state === 'return') this.drawCone(d, d.b.fov, d.b.see);
    const mom = w.momHere;
    if (mom && mom.calm <= 0 && (mom.state === 'idle' || mom.state === 'return')) this.drawCone(mom, MOM.fov, MOM.see, '255,150,200', 0.2);
    w.rules?.drawFloor(brush);
    if (w.exitOpen && w.storey === w.exitStorey) this.drawExitGlow();
    this.drawRoad();
    if (w.usable && w.phase === 'play') this.drawUsable();
    w.fx.drawGround(ctx);
    for (const d of w.dogs) if (d.state === 'windup') this.drawAim(d);

    for (const i of V.statics) if (i.x1 > vx0 && i.x0 < vx1 && i.y1 > vy0 && i.y0 < vy1) items.push(i);
    for (const p of w.pickups) if (!p.taken && seen(p)) add(p.y, () => { ctx.save(); ctx.translate(p.x, p.y); art.drawPickup(ctx, p.kind, w.time); ctx.restore(); });
    for (const o of w.house.doors) {
      const r = tileRect(o);
      if (r.x1 < vx0 - 70 || r.x0 > vx1 + 70 || r.y1 < vy0 || r.y0 > vy1 + 60) continue;
      // An open leaf stands along the far edge of a 'v' doorway, so people pass in front of it.
      add(o.axis === 'v' && o.open > 0.5 ? r.y0 + 10 : r.y1 - 1, () => { ctx.save(); ctx.translate(r.x0, r.y0); art.drawDoor(ctx, w.level.country, o.axis, o.open, o.shake); ctx.restore(); });
    }
    for (const l of w.house.lifts) {
      const r = tileRect(l);
      add(r.y0 + 1, () => this.drawLift(l, r, false));
      if (l.open < 0.98) add(r.y1 - 1, () => this.drawLift(l, r, true));
    }
    if (w.storey === w.treeStorey) for (const g of w.gifts) {
      const k = Math.min(1, g.t / 0.28);
      add(g.y + 4, () => {
        ctx.save();
        ctx.translate(g.x0 + (g.x - g.x0) * k, g.y0 + (g.y - g.y0) * k - Math.sin(k * Math.PI) * 50);
        if (g.t > 0.28 && g.t < 0.5) { const q = Math.sin(((g.t - 0.28) / 0.22) * Math.PI) * 0.25; ctx.scale(1 + q, 1 - q); }
        art.drawGift(ctx, g.variant); ctx.restore();
      });
    }
    for (const z of w.lights?.here ?? []) { const x = centre(z.at.tx), y = centre(z.at.ty); add(y - TILE / 2 + 2, () => { ctx.save(); ctx.translate(x, y); art.drawTrap(ctx, 'lightswitch', z.lit ? 1 : 0, w.time); ctx.restore(); }); }
    w.rules?.drawSprites(brush);
    for (const d of w.dogs) if (d.state !== 'latched' && seen(d)) {
      const over = d.up ? w.house.platAt(d.x, d.y) : d.z > 6 && d.def.breed === 'ridgeback' ? w.house.lowAt(d.x, d.y, 20) : null;
      add(over ? Math.max(d.y, over.full.y1 + 1 + d.y / 1e4) : d.y, () => this.drawDog(d));
    }
    if (mom && mom.state !== 'hug' && seen(mom)) add(mom.y, () => this.drawMom(mom));
    const heavy = sa.latched.filter((d) => d.b.size !== 'small'), small = sa.latched.filter((d) => d.b.size === 'small');
    const table = sa.on ?? (sa.z > 0 ? w.house.platAt(sa.x, sa.y, sa.z > 14 ? 10 : 0) ?? w.house.lowAt(sa.x, sa.y, 24) : null);
    if (w.phase !== 'done') add(table ? Math.max(sa.y, table.full.y1 + 1 + sa.y / 1e4) : sa.y, () => {
      const l = w.trip?.kind === 'lift' ? w.house.lifts.find((q) => q.tx === toTile(sa.x) && q.ty === toTile(sa.y)) : null;
      ctx.save();
      // Behind the sliding doors nothing of him sticks out over the cabin.
      if (l) { ctx.beginPath(); ctx.rect(l.tx * TILE + 4, l.ty * TILE - 50, TILE - 8, TILE + 60); ctx.clip(); }
      for (const d of heavy) this.drawDog(d);
      this.drawSanta();
      for (const d of small) this.drawDog(d);
      if (mom?.state === 'hug') this.drawMom(mom);
      w.rules?.drawOnSanta(brush);
      ctx.restore();
    });
    // Whatever hides Santa or an awake dog turns see-through.
    const bodies: Array<{ x: number; y: number }> = [...(sa.on ? [] : [sa]), ...w.dogs.filter((d) => d.state !== 'latched' && !d.up), ...(mom && mom.state !== 'hug' ? [mom] : []), ...(w.rules?.bodies ?? [])];
    if (sa.aimed && w.phase === 'play') add(sa.aimed.full.y1 + 0.9, () => this.drawAimed());
    items.sort((a, b) => a.y - b.y);
    for (const i of items) {
      if (i.hide) {
        const h = i.hide, hit = i.on !== sa.on?.f && bodies.some((b) => b.x > h.x0 && b.x < h.x1 && b.y > h.y0 && b.y < h.y1);
        i.alpha = (i.alpha ?? 1) + ((hit ? 0.42 : 1) - (i.alpha ?? 1)) * 0.2;
        ctx.globalAlpha = i.alpha > 0.98 ? 1 : i.alpha;
      }
      i.draw();
      ctx.globalAlpha = 1;
    }

    this.drawNight(s, z, ox, oy);
    w.fx.draw(ctx);
    this.drawMeters();
    if (debug) this.drawDebug();
  }

  /** The cabin stands behind Santa, its sliding doors in front of him. */
  private drawLift(l: Lift, r: Rect, doors: boolean) {
    const { ctx, w } = this;
    ctx.save(); ctx.translate(r.x0, r.y0);
    if (doors) {
      const half = (TILE - 12) / 2, slide = l.open * (half - 5);
      ctx.beginPath(); ctx.rect(4, -50, 2 + half - slide, TILE + 50); ctx.rect(TILE / 2 + slide, -50, TILE / 2 - slide - 4, TILE + 50); ctx.clip();
    }
    art.drawElevator(ctx, w.level.country, l.open, liftLabel(w));
    ctx.restore();
  }

  /** Quiet glow on the floor under whatever USE would act on. */
  private drawUsable() {
    const { ctx, w } = this, u = w.usable!, r = tileRect(u.kind === 'door' ? u.door : u.kind === 'lift' ? u.lift : u.at), k = 0.5 + 0.5 * Math.sin(w.time * 6);
    ctx.save(); ctx.strokeStyle = `rgba(255,236,150,${0.4 + 0.3 * k})`; ctx.fillStyle = `rgba(255,236,150,${0.1 + 0.08 * k})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(r.x0 + 3, r.y0 + 3, TILE - 6, TILE - 6, 10); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  /** Room names, painted faintly on the floor. */
  private drawLabels() {
    const { ctx } = this;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 25px "Baloo 2","Chalkboard SE","Comic Sans MS",system-ui,sans-serif';
    for (const l of this.w.plan.labels ?? []) {
      ctx.fillStyle = 'rgba(45,25,20,0.28)'; ctx.fillText(trData(l.text), centre(l.tx) + 1, centre(l.ty) + 2);
      ctx.fillStyle = 'rgba(255,246,227,0.42)'; ctx.fillText(trData(l.text), centre(l.tx), centre(l.ty));
    }
    ctx.restore();
  }

  /** Where the shadow falls: the seat or the floor. */
  private shadow(x: number, y: number, r: number, z: number, up: boolean) {
    const { ctx, w } = this, g = up || (z >= PLATFORM_Z - 1 && w.house.platAt(x, y)) ? PLATFORM_Z : 0;
    ctx.save(); ctx.translate(0, -Math.min(g, z)); art.drawShadow(ctx, r, Math.max(0, z - g)); ctx.restore();
  }

  /** Glow on the seat a jump would reach. */
  private drawAimed() {
    const { ctx, w } = this, f = w.santa.aimed!.full, k = 0.5 + 0.5 * Math.sin(w.time * 7);
    ctx.save(); ctx.strokeStyle = `rgba(255,236,150,${0.4 + 0.35 * k})`; ctx.lineWidth = 4; ctx.setLineDash([12, 9]); ctx.lineDashOffset = -w.time * 26;
    ctx.beginPath(); ctx.roundRect(f.x0 + 5, f.y0 + 5 - PLATFORM_Z, f.x1 - f.x0 - 10, f.y1 - f.y0 - 10, 12); ctx.stroke(); ctx.restore();
  }

  private drawSanta() {
    const { ctx, w } = this, s = w.santa;
    const pose: SantaPose = {
      anim: s.anim, animT: s.animT, facing: s.facing, away: s.away, speed: clamp(Math.hypot(s.vx, s.vy) / 218, 0, 1),
      z: s.z, wearing: s.wearing, sack: w.grinch ? w.placed > 0 : w.giftsLeft > 0, grinch: w.grinch, slipping: !!s.push?.slide, boosted: s.boost > 0, invulnerable: s.inv > 0 && w.phase === 'play',
    };
    ctx.save(); ctx.translate(s.x, s.y);
    ctx.beginPath();
    if (w.phase === 'climb' || w.phase === 'drop') {
      // Inside the flue only the part below the mantelpiece is visible.
      const f = w.hearth;
      const mv = w.entry.move, top = mv === 'flue' ? 4 : 74;
      if (mv === 'walk') ctx.globalAlpha = w.phase === 'drop' ? clamp(w.phaseT * 5, 0, 1) : clamp(1.6 - w.phaseT * 1.5, 0, 1);
      if (s.anim === 'climb' && mv !== 'rope') { ctx.rect(-90, f.y0 - top - s.y, 180, f.y1 - f.y0 + top + 20); ctx.clip(); }
    }
    this.shadow(s.x, s.y, 21, s.z, !!s.on);
    if (Math.abs(s.squash) > 0.01) { ctx.translate(0, -s.z); ctx.scale(1 + s.squash * 0.7, 1 - s.squash); ctx.translate(0, s.z); }
    art.drawSanta(ctx, pose);
    ctx.restore();
  }

  private drawDog(d: Dog) {
    const { ctx, w } = this;
    ctx.save(); ctx.translate(d.x, d.y);
    if (d.state === 'door' && d.def.breed !== 'labrador') ctx.translate(Math.cos(d.dir) * 5 * Math.abs(Math.sin(w.time * 14)), Math.sin(d.dir) * 4 * Math.abs(Math.sin(w.time * 14)));
    if (d.state !== 'latched') this.shadow(d.x, d.y, d.b.r * 1.15, d.z, d.up && d.state !== 'lunge' && d.state !== 'mount');
    if (d.state === 'windup') {
      // Crouch and tremble: the tell before the leap.
      const k = clamp(d.t / 0.14, 0, 1);
      ctx.translate(Math.sin(w.time * 85) * 1.6 * k - Math.cos(d.aim) * 7 * k, 0);
      ctx.scale(1 + 0.13 * k, 1 - 0.2 * k);
    } else if (d.state === 'lunge' || d.state === 'mount') { ctx.scale(1.1, 0.94); }
    else if (d.state === 'scramble' || d.state === 'paws') {
      // Front paws on the edge, hind legs kicking.
      const k = clamp(d.t / 0.2, 0, 1);
      ctx.translate(Math.sin(w.time * 60) * 1.5, -7 * k - Math.abs(Math.sin(w.time * 16)) * (d.state === 'scramble' ? 6 : 1));
      ctx.rotate(-0.5 * k * d.facing);
    } else if (d.hop > 0) ctx.rotate(-0.34 * Math.sin(clamp(d.hop / 0.42, 0, 1) * Math.PI) * d.facing);
    art.drawDog(ctx, d.pose());
    ctx.restore();
  }

  /** Lamp light on the floor of the lit rooms. */
  private drawRoomLight() {
    const { ctx, w } = this;
    for (const z of w.lights?.here ?? []) if (z.glow > 0) {
      ctx.fillStyle = `rgba(255,226,150,${0.2 * w.lights!.shine(z)})`;
      ctx.beginPath(); for (const [x, y] of z.tiles) ctx.rect(x * TILE, y * TILE, TILE, TILE);
      ctx.fill();
    }
  }

  private drawMom(m: Mom) {
    const { ctx, w } = this, hug = m.state === 'hug', p = m.pose(w);
    ctx.save(); ctx.translate(m.x, m.y);
    if (hug) ctx.translate(0, -w.santa.z); else this.shadow(m.x, m.y, 20, 0, false);
    if (m.loose > 0) ctx.translate(Math.sin(w.time * 50) * 2, 3); // slipping
    art.drawMom(ctx, p);
    // Her keepsake, held up in front of her.
    if (m.keepsake && !hug && m.state !== 'dizzy') { ctx.translate(p.facing * 17, m.state === 'happy' ? -52 - Math.abs(Math.sin(m.t * 6)) * 6 : -38); ctx.scale(0.8, 0.8); art.drawClothing(ctx, m.keepsake, Math.sin(w.time * 3) * 0.12); }
    ctx.restore();
  }

  /** Faint fan on the floor: what a calm dog can see. */
  private drawCone(d: { x: number; y: number; dir: number; aware: number }, fov: number, see: number, tint?: string, base = 0.1) {
    const { ctx, w } = this;
    if (Math.hypot(d.x - w.santa.x, d.y - w.santa.y) > 9 * TILE) return;
    const half = (fov * Math.PI) / 360, R = see * TILE, n = 16;
    ctx.beginPath(); ctx.moveTo(d.x, d.y);
    for (let i = 0; i <= n; i++) {
      const a = d.dir - half + (2 * half * i) / n, r = w.house.raycast(d.x, d.y, a, R);
      ctx.lineTo(d.x + Math.cos(a) * r, d.y + Math.sin(a) * r);
    }
    ctx.closePath();
    const g = Math.round(225 - 130 * d.aware);
    ctx.fillStyle = `rgba(${tint ?? `255,${g},110`},${base + d.aware * 0.16})`;
    ctx.fill();
  }

  private drawAim(d: Dog) {
    const { ctx } = this, k = clamp(d.t / d.b.windup, 0, 1), len = d.b.lungeV * d.b.lungeT, wd = d.b.r + d.b.pad;
    ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.aim);
    ctx.fillStyle = `rgba(255,90,60,${0.14 + 0.24 * k})`;
    ctx.beginPath(); ctx.moveTo(0, -wd * 0.4); ctx.lineTo(len * k, -wd * 0.8); ctx.lineTo(len * k + 16, 0); ctx.lineTo(len * k, wd * 0.8); ctx.lineTo(0, wd * 0.4);
    ctx.fill(); ctx.restore();
  }

  /** The glimmer road: a wisp of light runs from Santa to the way out once the gifts are down (five times), and in house 1
   *  of a run to the tree before that, again and again until they are. Across storeys it leads to the right stairs. */
  private drawRoad() {
    const { ctx, w } = this, s = w.santa;
    if (w.grinch || w.phase !== 'play' || !(w.exitOpen || w.guide)) { this.road.length = 0; this.roadKey = ''; return; }
    const key = `${w.storey}:${w.exitOpen}`, fresh = key !== this.roadKey;
    let k = (w.time - this.roadT) * 4.2;
    if (fresh || (k > this.road.length + 8 && (w.exitOpen ? this.roadLeft > 0 : !w.atTree && !w.trip))) {
      this.roadKey = key; if (fresh) this.roadLeft = 5; this.roadLeft--;
      const g = w.target, hop = w.router.next(g), p = findPath(w.house, s.x, s.y, hop ? hop.x : g.x, hop ? hop.y : g.y, { door: 1, low: true });
      this.road = p && p.length >= 2 ? p : []; this.roadT = w.time + 0.3; k = -1.2;
    }
    const m = this.road.length; if (m < 2 || k < 0) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 14; j++) {
      const q = k - j * 0.45; if (q < 0 || q > m - 1) continue;
      const i = Math.min(m - 2, Math.floor(q)), f = q - i, a = this.road[i], b = this.road[i + 1], x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, fade = 1 - j / 14;
      ctx.globalAlpha = 0.8 * fade; ctx.fillStyle = '#ffc23d'; ctx.beginPath(); ctx.ellipse(x, y, 10 + 6 * fade, 6 + 4 * fade, 0, 0, Math.PI * 2); ctx.fill();
      { ctx.globalAlpha = Math.min(1, 1.3 * fade); ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(x + Math.sin(j * 7.3 + w.time * 6) * 7, y - 6 - (j % 4) * 5, 2 + 3 * fade, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }

  private drawExitGlow() {
    const { ctx, w } = this, f = w.wayOut, k = 0.5 + 0.5 * Math.sin(w.time * 5);
    const x = (f.x0 + f.x1) / 2;
    ctx.save(); ctx.globalAlpha = 0.35 + 0.35 * k; ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(x, w.rules?.exit ? (f.y0 + f.y1) / 2 : f.y1 + 26, 50 + 8 * k, 22 + 4 * k, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  private drawNight(s: Screen, z: number, ox: number, oy: number) {
    const { ctx, w } = this, q = 0.25 / s.dpr;
    const nw = Math.ceil(s.w * s.dpr * q), nh = Math.ceil(s.h * s.dpr * q);
    if (this.night.width !== nw || this.night.height !== nh) { this.night.width = nw; this.night.height = nh; }
    const n = this.night.getContext('2d')!, amb = art.ambience(w.level.country);
    n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, nw, nh);
    n.fillStyle = amb.darkness; n.fillRect(0, 0, nw, nh);
    n.globalCompositeOperation = 'destination-out';
    const spot = (c: CanvasRenderingContext2D, img: HTMLCanvasElement, x: number, y: number, r: number, a: number, k: number) => {
      const px = (x * z + ox) * k, py = (y * z + oy) * k, pr = r * z * k;
      if (px + pr < 0 || py + pr < 0 || px - pr > s.w * s.dpr * k || py - pr > s.h * s.dpr * k) return;
      c.globalAlpha = a; c.drawImage(img, px - pr, py - pr, pr * 2, pr * 2);
    };
    const fl = (l: Light) => 1 + (Math.sin(w.time * 9.3) * 0.04 + Math.sin(w.time * 23) * 0.025) * l.flicker;
    for (const l of this.v.lights) spot(n, this.hole, l.x, l.y, l.r * fl(l), l.a, q);
    // Rooms with the lamp on, a little over their walls; at this resolution the edge is soft.
    n.fillStyle = '#000';
    for (const o of w.lights?.here ?? []) if (o.glow > 0) {
      n.globalAlpha = 0.92 * w.lights!.shine(o); n.beginPath();
      for (const [x, y] of o.tiles) n.rect(((x * TILE - 14) * z + ox) * q, ((y * TILE - 46) * z + oy) * q, (TILE + 28) * z * q, (TILE + 60) * z * q);
      n.fill();
    }
    for (const o of w.lights?.here ?? []) if (!o.lit) spot(n, this.hole, centre(o.at.tx), centre(o.at.ty) - 46, 46, 0.7, q);
    w.rules?.drawNight({
      spot: (x, y, r, a) => spot(n, this.hole, x, y, r, a, q),
      beam: (d, fov, see) => {
        const half = (fov * Math.PI) / 360, R = see * TILE, P = (x: number, y: number): [number, number] => [(x * z + ox) * q, (y * z + oy) * q];
        const [hx, hy] = P(d.x, d.y - 20), g = n.createRadialGradient(hx, hy, 0, hx, hy, R * z * q);
        g.addColorStop(0, 'rgba(0,0,0,0.95)'); g.addColorStop(0.6, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0.1)');
        n.globalAlpha = 1; n.fillStyle = g; n.beginPath(); n.moveTo(hx, hy);
        for (let i = 0; i <= 14; i++) { const a = d.dir - half + (2 * half * i) / 14, r = w.house.raycast(d.x, d.y, a, R) + 20; n.lineTo(...P(d.x + Math.cos(a) * r, d.y - 20 + Math.sin(a) * r)); }
        n.fill();
      },
    });
    // Santa and hunting dogs always stay readable.
    spot(n, this.hole, w.santa.x, w.santa.y - 30, 185, 0.75, q);
    for (const d of w.dogs) spot(n, this.hole, d.x, d.y - 10, d.hunting ? 95 : 70, d.hunting ? 0.6 : 0.35, q);
    if (w.momHere) spot(n, this.hole, w.momHere.x, w.momHere.y - 35, 110, 0.6, q);
    for (const p of w.pickups) if (!p.taken) spot(n, this.hole, p.x, p.y, 70, 0.55, q);
    n.globalAlpha = 1;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.night, 0, 0, s.w * s.dpr, s.h * s.dpr);
    ctx.globalCompositeOperation = 'lighter';
    for (const l of this.v.lights) spot(ctx, this.warm, l.x, l.y, l.r * 0.85 * fl(l), l.warm * (l.flicker === 1 && w.exitOpen ? 1.5 : 1), 1);
    ctx.restore();
  }

  /** Gift ring over Santa, tug timer, awareness arcs, floating words. */
  private drawMeters() {
    const { ctx, w } = this, s = w.santa;
    const arc = (x: number, y: number, r: number, k: number, col: string, lw = 7) => {
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(40,24,20,0.65)'; ctx.lineWidth = lw + 4; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
    };
    if (w.phase === 'play') {
      const grip = w.rules?.grip;
      if (grip) arc(s.x, s.y - grip.y, 15, clamp(grip.left, 0, 1), '#ff7a5c');
      else if (w.placeP > 0 && w.giftsLeft > 0) arc(s.x, s.y - 122, 15, w.placeP, '#9be38a');
      else if (w.hugged) arc(s.x, s.y - 134, 15, clamp(1 - w.mom!.t / MOM.hug, 0, 1), w.mom!.loose > 0 ? '#9be38a' : '#ff8fc0');
      else if (s.latched.length) {
        const m = Math.max(...s.latched.map((d) => d.hang));
        arc(s.x, s.y - 122, 15, clamp(1 - m / LATCH.tug, 0, 1), '#ff7a5c');
      }
      if (s.on && !s.latched.length && w.hunters) {
        // How long the perch stays safe.
        const k = clamp(1 - w.perchT / PERCH.safe, 0, 1);
        arc(s.x, s.y - 122 - PLATFORM_Z, 13, k || 1, k > 0.5 ? '#9be38a' : k > 0 ? '#ffca5f' : '#ff5a45');
      }
      w.rules?.drawMeters(ctx, arc);
      const m = w.momHere;
      if (m && (m.state === 'idle' || m.state === 'return') && m.aware > 0.08) arc(m.x + 26, m.y - 96, 8, m.aware, '#ff8fc0', 4);
      for (const d of w.dogs) if ((d.state === 'idle' || d.state === 'sleep' || d.state === 'return') && d.aware > 0.08) {
        arc(d.x + d.b.r + 8, d.y - d.b.r * 2 - 6, 8, d.aware, '#ffb347', 4);
      }
    }
    for (const t of w.fx.words) {
      const k = t.t / t.life;
      ctx.globalAlpha = 1 - k ** 3;
      ctx.font = `800 ${t.size * (0.7 + 0.3 * Math.min(1, k * 8))}px "Baloo 2","Chalkboard SE","Comic Sans MS",system-ui,sans-serif`;
      ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = '#3d2417';
      ctx.strokeText(t.text, t.x, t.y - k * 46); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y - k * 46);
    }
    ctx.globalAlpha = 1;
  }

  private drawDebug() {
    const { ctx, w } = this, H = w.house, s = w.santa;
    ctx.save(); ctx.lineWidth = 2; ctx.font = '14px monospace'; ctx.textAlign = 'center';
    for (const c of H.colliders) { ctx.strokeStyle = c.height === 'low' ? '#4fc3f7' : c.height === 'platform' ? '#69f0ae' : '#ff5252'; ctx.strokeRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0); }
    ctx.strokeStyle = '#69f0ae'; ctx.beginPath(); ctx.arc(s.x, s.y, 17, 0, 7); ctx.stroke();
    const T = H.tree;
    if (T) { ctx.beginPath(); ctx.roundRect(T.x0 - GIFT.reach, T.y0 - GIFT.reach, T.x1 - T.x0 + GIFT.reach * 2, T.y1 - T.y0 + GIFT.reach * 2, GIFT.reach); ctx.stroke(); }
    for (const d of w.dogs) {
      ctx.strokeStyle = '#ffeb3b'; ctx.beginPath(); ctx.arc(d.x, d.y, d.b.r, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(d.x, d.y); for (const p of d.path) ctx.lineTo(p.x, p.y); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillText(`${d.def.breed} ${d.state} ${d.aware.toFixed(1)}`, d.x, d.y + 24);
      ctx.setLineDash([4, 6]); ctx.strokeStyle = '#ffffff66'; ctx.beginPath(); ctx.arc(d.x, d.y, d.b.hear * TILE * w.noise, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = '#ffffff77'; ctx.font = '10px monospace';
    for (const [x, y] of H.reachable) ctx.fillText(`${x},${y}`, centre(x), centre(y));
    ctx.restore();
  }
}

function radial(color: string): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.35, 'rgba(0,0,0,0.75)'); g.addColorStop(0.7, 'rgba(0,0,0,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, 256, 256);
  return c;
}
