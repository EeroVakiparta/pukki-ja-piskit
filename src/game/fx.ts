// Particles, flying clothes, floating words, screen shake and hit-stop.
import type { ClothingId } from '../types';
import { art } from '../art';
import { rand } from './util';

type Kind = 'dust' | 'spark' | 'scrap' | 'soot' | 'star' | 'ring';
interface Part { kind: Kind; x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; life: number; size: number; color: string; rot: number }
interface Flying { id: ClothingId; x: number; y: number; z: number; vx: number; vy: number; vz: number; rot: number; vr: number; t: number; life: number; to: { x: number; y: number } | null; done?: () => void; x0: number; y0: number }
interface Word { text: string; x: number; y: number; t: number; life: number; color: string; size: number }

const SCRAPS = ['#d32f2f', '#b71c1c', '#fff8ec', '#ef5350'];
const SPARKS = ['#ffe082', '#fff3c4', '#ffca5f', '#ffffff'];

export class Fx {
  parts: Part[] = [];
  flying: Flying[] = [];
  words: Word[] = [];
  shake = 0;
  hitstop = 0;

  private add(kind: Kind, x: number, y: number, z: number, v: number, vz: number, life: number, size: number, color: string) {
    if (this.parts.length > 220) this.parts.shift();
    const a = Math.random() * Math.PI * 2, s = rand(0.3, 1) * v;
    this.parts.push({ kind, x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, vz: rand(0.5, 1) * vz, t: 0, life: life * rand(0.7, 1.2), size: size * rand(0.7, 1.3), color, rot: rand(0, 6) });
  }
  dust(x: number, y: number, n = 5, v = 60) { for (let i = 0; i < n; i++) this.add('dust', x, y, 3, v, 25, 0.45, 8, '#e8d9c0'); }
  soot(x: number, y: number, n = 14) { for (let i = 0; i < n; i++) this.add('soot', x, y, 10, 110, 60, 0.8, 11, '#3a2f2c'); }
  sparkle(x: number, y: number, z: number, n = 14) { for (let i = 0; i < n; i++) this.add('spark', x, y, z, 120, 130, 0.75, 6, SPARKS[i % 4]); }
  scraps(x: number, y: number, z: number, n = 10) { for (let i = 0; i < n; i++) this.add('scrap', x, y, z, 150, 170, 0.8, 6, SCRAPS[i % 4]); }
  paint(x: number, y: number, z: number, n = 18) { for (let i = 0; i < n; i++) this.add('scrap', x, y, z, 170, 150, 0.8, 9, ['#3f8fe0', '#6fb2f0', '#2f6fbe'][i % 3]); }
  stars(x: number, y: number, z: number, n = 5) { for (let i = 0; i < n; i++) this.add('star', x, y, z, 110, 90, 0.6, 8, '#ffe082'); }
  ring(x: number, y: number, size: number, color: string) {
    this.parts.push({ kind: 'ring', x, y, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: 0.5, size, color, rot: 0 });
  }
  word(text: string, x: number, y: number, color = '#fff6dd', size = 30) { this.words.push({ text, x, y, t: 0, life: 1.1, color, size }); }

  /** Santa went to another storey: finish what flies to a dog, drop the rest. */
  clear() {
    for (const c of this.flying) if (c.to) c.done?.();
    this.parts = []; this.flying = []; this.words = [];
  }

  /** A ripped piece flies in an arc; with `to` it homes in on the dog's mouth. */
  cloth(id: ClothingId, x: number, y: number, z: number, to: Flying['to'], done?: () => void) {
    const a = rand(0, Math.PI * 2);
    this.flying.push({ id, x, y, x0: x, y0: y, z, vx: Math.cos(a) * 90, vy: Math.sin(a) * 60, vz: 260, rot: 0, vr: rand(-9, 9), t: 0, life: to ? 0.42 : 6, to, done });
  }

  update(dt: number) {
    this.shake = Math.max(0, this.shake - dt * 2.6);
    for (const p of this.parts) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const drag = Math.exp(-3 * dt);
      p.vx *= drag; p.vy *= drag;
      if (p.kind === 'spark' || p.kind === 'scrap' || p.kind === 'star') { p.vz -= 420 * dt; if (p.z < 0) { p.z = 0; p.vz *= -0.3; } p.rot += dt * 7; }
    }
    this.parts = this.parts.filter((p) => p.t < p.life);
    for (const c of this.flying) {
      c.t += dt;
      if (c.to) {
        const k = Math.min(1, c.t / c.life);
        c.x = c.x0 + (c.to.x - c.x0) * k; c.y = c.y0 + (c.to.y - c.y0) * k;
        c.z = 60 * (1 - k) + 12 + Math.sin(k * Math.PI) * 60;
        c.rot += c.vr * dt;
        if (k >= 1) c.done?.();
      } else if (c.z > 0 || c.vz > 0) {
        c.x += c.vx * dt; c.y += c.vy * dt; c.vz -= 700 * dt; c.z += c.vz * dt; c.rot += c.vr * dt;
        if (c.z <= 0) { c.z = 0; c.vz = 0; }
      }
    }
    this.flying = this.flying.filter((c) => c.t < c.life);
    for (const w of this.words) w.t += dt;
    this.words = this.words.filter((w) => w.t < w.life);
  }

  drawGround(ctx: CanvasRenderingContext2D) {
    for (const p of this.parts) if (p.kind === 'ring') {
      const k = p.t / p.life;
      ctx.globalAlpha = (1 - k) * 0.6; ctx.strokeStyle = p.color; ctx.lineWidth = 5 * (1 - k) + 1;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * k, p.size * k * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  draw(ctx: CanvasRenderingContext2D) {
    for (const p of this.parts) {
      if (p.kind === 'ring') continue;
      const k = p.t / p.life;
      ctx.globalAlpha = p.kind === 'dust' || p.kind === 'soot' ? (1 - k) * 0.55 : 1 - k * k;
      ctx.fillStyle = p.color;
      const y = p.y - p.z;
      if (p.kind === 'dust' || p.kind === 'soot') { ctx.beginPath(); ctx.arc(p.x, y, p.size * (0.5 + k), 0, Math.PI * 2); ctx.fill(); continue; }
      ctx.save(); ctx.translate(p.x, y); ctx.rotate(p.rot);
      if (p.kind === 'scrap') ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      else star(ctx, p.size * (1 - k * 0.5), p.kind === 'star' ? 5 : 4);
      ctx.restore();
    }
    for (const c of this.flying) {
      ctx.globalAlpha = c.to ? 1 : Math.min(1, (c.life - c.t) * 1.5);
      ctx.save(); ctx.translate(c.x, c.y - c.z); art.drawClothing(ctx, c.id, c.rot); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

function star(ctx: CanvasRenderingContext2D, r: number, n: number) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2, q = i % 2 ? r * 0.4 : r;
    ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q);
  }
  ctx.fill();
}
