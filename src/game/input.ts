// Touch, mouse and keyboard, turned into one Controls object plus UI taps.
import { audio } from '../audio';

export interface Controls { x: number; y: number; jumpPressed: boolean; usePressed: boolean }
export interface Tap { x: number; y: number }
export interface StickView { active: boolean; x0: number; y0: number; x: number; y: number }

export const STICK_R = 54;
const DEAD = 0.1;

export class Input {
  readonly controls: Controls = { x: 0, y: 0, jumpPressed: false, usePressed: false };
  readonly stick: StickView = { active: false, x0: 0, y0: 0, x: 0, y: 0 };
  /** Finger or mouse button resting on the jump button. */
  jumpHeld = false;
  useHeld = false;
  /** Where the HUD draws the USE button (its touch circle is a little larger). */
  readonly useAt = { x: -999, y: -999, r: 0 };
  /** Position under a pressed finger, so buttons can show a pressed look. */
  press: Tap | null = null;
  /** True while a house is being played; otherwise touches are only UI taps. */
  playing = false;
  touched = false;
  /** Returns true when a point belongs to a UI button. */
  hitUi: (x: number, y: number) => boolean = () => false;
  /** During play some buttons act on touch-down; true = handled. */
  onPress: (x: number, y: number) => boolean = () => false;
  onTap: (x: number, y: number) => void = () => {};
  onKey: (key: 'pause' | 'ok' | number) => void = () => {};

  private stickId = -1;
  private jumpId = -1;
  private useId = -1;
  private uiId = -1;
  private keys = new Set<string>();
  private jumpQueued = false;
  private useQueued = false;

  constructor(private canvas: HTMLCanvasElement) {
    const opts = { passive: false } as const;
    window.addEventListener('pointerdown', this.down, opts);
    window.addEventListener('pointermove', this.move, opts);
    window.addEventListener('pointerup', this.up, opts);
    window.addEventListener('pointercancel', this.cancel, opts);
    // iOS: stop scrolling, double-tap zoom, the magnifier and the callout menu.
    for (const e of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'contextmenu', 'selectstart', 'dblclick']) {
      document.addEventListener(e, (ev) => {
        // The dev menu and the name form are real HTML: let them scroll and take taps.
        if (ev.target instanceof Element && ev.target.closest('.dev-menu, .name-form')) return;
        if (ev.cancelable) ev.preventDefault();
      }, opts);
    }
    window.addEventListener('keydown', this.keydown);
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.release());
  }

  release() {
    this.keys.clear(); this.stickId = this.jumpId = this.useId = this.uiId = -1;
    this.stick.active = false; this.jumpHeld = this.useHeld = false; this.press = null; this.jumpQueued = this.useQueued = false;
  }

  /** Call once per rendered frame before the simulation steps. */
  poll() {
    const c = this.controls, k = this.keys;
    c.x = c.y = 0;
    if (this.stick.active) {
      const dx = this.stick.x - this.stick.x0, dy = this.stick.y - this.stick.y0, d = Math.hypot(dx, dy);
      const m = Math.min(1, d / STICK_R);
      if (m > DEAD) { c.x = (dx / d) * m; c.y = (dy / d) * m; }
    } else {
      const x = +(k.has('ArrowRight') || k.has('KeyD')) - +(k.has('ArrowLeft') || k.has('KeyA'));
      const y = +(k.has('ArrowDown') || k.has('KeyS')) - +(k.has('ArrowUp') || k.has('KeyW'));
      const d = Math.hypot(x, y), m = k.has('ShiftLeft') || k.has('ShiftRight') ? 0.45 : 1;
      if (d) { c.x = (x / d) * m; c.y = (y / d) * m; }
    }
    c.jumpPressed = this.jumpQueued;
    c.usePressed = this.useQueued;
    this.jumpQueued = this.useQueued = false;
  }

  private at(e: PointerEvent): Tap {
    const r = this.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  private down = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    this.touched = e.pointerType !== 'mouse' || this.touched;
    void audio.unlock();
    const p = this.at(e), w = this.canvas.clientWidth;
    if (!this.playing || this.hitUi(p.x, p.y)) {
      if (this.playing && this.onPress(p.x, p.y)) return;
      if (this.uiId < 0) { this.uiId = e.pointerId; this.press = p; }
    } else if (Math.hypot(p.x - this.useAt.x, p.y - this.useAt.y) < this.useAt.r + 9) {
      this.useId = e.pointerId; this.useHeld = true; this.useQueued = true;
    } else if (p.x > w * 0.65) {
      this.jumpId = e.pointerId; this.jumpHeld = true; this.jumpQueued = true;
    } else if (this.stickId < 0) {
      this.stickId = e.pointerId;
      Object.assign(this.stick, { active: true, x0: p.x, y0: p.y, x: p.x, y: p.y });
    }
  };
  private move = (e: PointerEvent) => {
    if (e.pointerId === this.uiId) { this.press = this.at(e); return; }
    if (e.pointerId !== this.stickId) return;
    const p = this.at(e), s = this.stick;
    s.x = p.x; s.y = p.y;
    // The base follows a thumb that drifts away, so turning back is instant.
    const dx = p.x - s.x0, dy = p.y - s.y0, d = Math.hypot(dx, dy), max = STICK_R * 1.15;
    if (d > max) { s.x0 += (dx / d) * (d - max); s.y0 += (dy / d) * (d - max); }
  };
  private up = (e: PointerEvent) => {
    void audio.unlock();
    if (e.pointerId === this.uiId) {
      const p = this.at(e);
      this.uiId = -1; this.press = null;
      this.onTap(p.x, p.y);
    }
    this.lift(e.pointerId);
  };
  private cancel = (e: PointerEvent) => {
    if (e.pointerId === this.uiId) { this.uiId = -1; this.press = null; }
    this.lift(e.pointerId);
  };
  private lift(id: number) {
    if (id === this.stickId) { this.stickId = -1; this.stick.active = false; }
    if (id === this.jumpId) { this.jumpId = -1; this.jumpHeld = false; }
    if (id === this.useId) { this.useId = -1; this.useHeld = false; }
  }
  private keydown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
    if (e.repeat) return;
    void audio.unlock();
    this.keys.add(e.code);
    if (e.code === 'Escape' || e.code === 'KeyP') this.onKey('pause');
    else if (this.playing) {
      if (e.code === 'Space') this.jumpQueued = true;
      else if (e.code === 'KeyE' || e.code === 'Enter') this.useQueued = true;
      else if (/^(Digit|Numpad)[1-9]$/.test(e.code)) this.onKey(Number(e.code.slice(-1)));
    }
    else if (e.code === 'Space' || e.code === 'Enter') this.onKey('ok');
  };
}
