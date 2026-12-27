// Small immediate-mode UI kit on the canvas, in CSS pixels.
import type { Tap } from './input';

export const INK = '#3d2417', CREAM = '#fff6e3', RED = '#c9352f', GREEN = '#3f7d46', GOLD = '#ffcf6b';
export const FONT = '"Baloo 2","Chalkboard SE","Comic Sans MS","Trebuchet MS",system-ui,sans-serif';

interface Hit { id: string; x: number; y: number; w: number; h: number }

export class Ui {
  hits: Hit[] = [];
  press: Tap | null = null;
  constructor(readonly ctx: CanvasRenderingContext2D) {}

  begin(press: Tap | null) { this.hits = []; this.press = press; }
  hit(x: number, y: number): string | null {
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const b = this.hits[i];
      if (x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h) return b.id;
    }
    return null;
  }
  area(id: string, x: number, y: number, w: number, h: number): boolean {
    this.hits.push({ id, x, y, w, h });
    const p = this.press;
    return !!p && p.x >= x && p.y >= y && p.x <= x + w && p.y <= y + h;
  }

  text(s: string, x: number, y: number, size: number, o: { color?: string; stroke?: string | null; align?: CanvasTextAlign; weight?: number; max?: number } = {}) {
    const c = this.ctx;
    c.font = `${o.weight ?? 800} ${size}px ${FONT}`;
    c.textAlign = o.align ?? 'center'; c.textBaseline = 'middle';
    if (o.stroke !== null) {
      c.lineJoin = 'round'; c.lineWidth = Math.max(3, size * 0.2); c.strokeStyle = o.stroke ?? INK;
      c.strokeText(s, x, y, o.max);
    }
    c.fillStyle = o.color ?? CREAM;
    c.fillText(s, x, y, o.max);
  }

  round(x: number, y: number, w: number, h: number, r: number, fill: string, stroke: string | null = INK, lw = 3) {
    const c = this.ctx;
    c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
    c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  }

  button(id: string, label: string, cx: number, cy: number, w: number, h: number, color = RED, size = 24) {
    const down = this.area(id, cx - w / 2 - 6, cy - h / 2 - 6, w + 12, h + 16);
    const x = cx - w / 2, y = cy - h / 2 + (down ? 4 : 0);
    this.round(cx - w / 2, cy - h / 2 + 6, w, h, h / 2, INK, null);
    this.round(x, y, w, h, h / 2, color);
    this.round(x + 8, y + 5, w - 16, h * 0.32, h / 4, 'rgba(255,255,255,0.22)', null);
    this.text(label, cx, y + h / 2 + 1, size, { max: w - 14 });
  }

  /** Paper card with a soft shadow. */
  card(x: number, y: number, w: number, h: number) {
    this.round(x + 3, y + 6, w, h, 20, 'rgba(20,10,20,0.35)', null);
    this.round(x, y, w, h, 20, CREAM);
  }
  dim(w: number, h: number, a: number) { this.ctx.fillStyle = `rgba(10,12,30,${a})`; this.ctx.fillRect(0, 0, w, h); }

  /** Black everywhere except a circle of radius r. */
  iris(w: number, h: number, cx: number, cy: number, r: number) {
    const c = this.ctx;
    c.fillStyle = '#0b0a14';
    c.beginPath(); c.rect(0, 0, w, h);
    if (r > 0) c.arc(cx, cy, r, 0, Math.PI * 2, true);
    c.fill('evenodd');
  }
}
