/**
 * A small sand engine. Every grain has a home; a card only says where homes are.
 * Grains pour in when the card appears, fly off when the pointer sweeps through
 * them, then fall and slide back. The loop sleeps as soon as the sand is still.
 */

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Seeded random numbers, so every repaint and every visitor gets the same sand. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Plain sand, the accent, then five fixed hues: amber, violet, teal, coral, blue. */
export type Tone = 0 | 1 | 2 | 3 | 4 | 5 | 6;
/** Puts grain `i` at (x, y) in pixels. `true` is the accent, `false` plain sand. */
export type Put = (i: number, x: number, y: number, tone: boolean | Tone, alpha: number) => void;
/** A crisp line over the sand: x, y, x, y… Lines glide to their new shape when the layout changes. */
export interface Stroke { points: number[]; tone?: Tone; alpha?: number; width?: number; dash?: boolean }
/** Called on every change and resize. Grains that are not placed drop out of the bottom. */
export type Layout = (w: number, h: number, put: Put, count: number) => Stroke[] | void;

export interface SandOptions {
  /** Pour through a spout and pegs that end at this share of the height, instead of raining down. */
  spout?: number;
  /** Never moves, whatever the system setting says. */
  still?: boolean;
  /** Walls: left and right limit at a height. */
  walls?: (y: number, w: number, h: number) => [number, number];
  /** Grains that keep running between two heights while the card is in use. */
  stream?: { count: number; from: number; to: number };
}

/** Sand colours live in CSS, on properties the canvas does not otherwise use. */
export function tones(el: Element): string[] {
  const c = getComputedStyle(el);
  return [c.borderTopColor, c.color, c.borderRightColor, c.borderBottomColor, c.borderLeftColor, c.outlineColor, c.columnRuleColor];
}

const SHADES = 10;
const REACH = 54;
/** Room around the plot where grains may fly. The stylesheet pulls the canvas out by the same amount. */
const PAD = 24;

/** Motion the page around a card asks for: data-gx-still on any parent keeps it still, data-gx-speed="0.5" slows it. */
export function motionOf(el: Element) {
  const speed = Number(el.closest<HTMLElement>("[data-gx-speed]")?.dataset.gxSpeed);
  return { still: matchMedia("(prefers-reduced-motion: reduce)").matches || !!el.closest("[data-gx-still]"), speed: speed > 0 ? speed : 1 };
}

export class Sand {
  private x: Float32Array; private y: Float32Array;
  private vx: Float32Array; private vy: Float32Array;
  private hx: Float32Array; private hy: Float32Array;
  /** Steps a grain waits before it moves, and steps it still flies freely. */
  private wait: Float32Array; private air: Float32Array; private rnd: Float32Array;
  private falling: Uint8Array; private shade: Uint8Array;
  private order: Uint16Array;
  private w = 0; private h = 0; private frame = 0; private last = 0;
  private colors: string[] = [];
  /** Dark sand on a light card needs more of itself to look as rich as light sand on a dark one. */
  private deep = false;
  private strokes: Stroke[] = []; private shown: number[][] = []; private ink = 0;
  private wind = { x: 0, y: 0, dx: 0, dy: 0, power: 0 };
  private streamUntil = 0;
  private poured = false;
  private visible = false;
  private still: boolean;
  private due = 0;
  private ctx: CanvasRenderingContext2D | null;

  constructor(private el: HTMLCanvasElement, private count: number, private layout: Layout, private options: SandOptions = {}) {
    const f = () => new Float32Array(count);
    this.x = f(); this.y = f(); this.vx = f(); this.vy = f(); this.hx = f(); this.hy = f(); this.wait = f(); this.air = f();
    this.rnd = Float32Array.from({ length: count }, seeded(11));
    this.falling = new Uint8Array(count); this.shade = new Uint8Array(count);
    this.order = Uint16Array.from({ length: count }, (_, i) => i);
    this.ctx = el.getContext("2d");
    this.still = options.still || motionOf(el).still;
    this.readColors();
  }

  readColors() { this.colors = tones(this.el); this.deep = ((this.colors[0].match(/[\d.]+/g) ?? []).slice(0, 3).reduce((s, v) => s + Number(v), 0)) < 450; this.draw(); }

  resize() {
    const w = this.el.clientWidth - PAD * 2, h = this.el.clientHeight - PAD * 2;
    if (w <= 0 || h <= 0 || (w === this.w && h === this.h)) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = w; this.h = h;
    this.el.width = Math.round((w + PAD * 2) * dpr); this.el.height = Math.round((h + PAD * 2) * dpr);
    this.ctx?.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr);
    this.arrange();
    if (this.poured) { this.x.set(this.hx); this.y.set(this.hy); this.vx.fill(0); this.vy.fill(0); this.falling.fill(0); this.wait.fill(0); this.air.fill(0); this.shown = []; this.draw(); }
    else if (this.visible) this.pour();
  }

  setLayout(layout: Layout) {
    this.layout = layout;
    if (!this.w) return;
    this.arrange();
    if (!this.poured) return;
    if (this.still) { this.x.set(this.hx); this.y.set(this.hy); this.shown = []; this.draw(); return; }
    this.flow();
    this.wake();
  }

  setVisible(on: boolean) {
    this.visible = on;
    if (!on) { cancelAnimationFrame(this.frame); this.frame = 0; return; }
    if (!this.poured && this.w) this.pour();
    else this.wake();
  }

  private arrange() {
    const { w, h, count, rnd } = this;
    const live = this.poured && !this.still, was = live ? this.shade.slice() : null, px = this.hx.slice(), py = this.hy.slice();
    this.shade.fill(0);
    for (let i = 0; i < count; i++) this.hy[i] = h + PAD + 6;
    this.strokes = this.layout(w, h, (i, x, y, tone, alpha) => {
      if (i >= count) return;
      this.hx[i] = x; this.hy[i] = y;
      this.shade[i] = Number(tone) * (SHADES + 1) + Math.round(clamp(alpha) * SHADES);
    }, count) ?? [];
    this.order.sort((a, b) => this.shade[a] - this.shade[b]);
    if (!was) return;
    for (let i = 0; i < count; i++) {
      if (this.falling[i]) continue;
      const dx = this.hx[i] - this.x[i], dy = this.hy[i] - this.y[i], r = rnd[i];
      // Sand that is taken away drops out, new sand is poured in from above.
      if (!this.shade[i]) { if (was[i]) { this.air[i] = 90; this.vy[i] = -r * 2; } continue; }
      if (!was[i]) { this.falling[i] = 1; this.x[i] = this.hx[i] + (r - 0.5) * 8; this.y[i] = -8 - r * 14; this.vx[i] = this.vy[i] = 0; this.wait[i] = r * 14; continue; }
      // Sand that travels leaves in waves and curls on its way.
      if (Math.abs(this.hx[i] - px[i]) + Math.abs(this.hy[i] - py[i]) > 24) { this.wait[i] = r * 16; this.vx[i] -= clamp(dy * 0.035, -5, 5); this.vy[i] += clamp(dx * 0.035, -5, 5); }
      // Sand that lights up hops.
      else if (was[i] <= SHADES && this.shade[i] > SHADES) { this.air[i] = 40; this.vy[i] = -(0.8 + r * r * 3.4); this.vx[i] += (r - 0.5) * 1.6; }
    }
  }

  /** Empties the card and fills it again: a hand moves from left to right and lets the sand run. */
  pour() {
    this.poured = true;
    this.ink = this.still ? 1 : -0.5;
    if (this.still) { this.x.set(this.hx); this.y.set(this.hy); this.draw(); return; }
    const { h, options: { spout } } = this;
    for (let i = 0; i < this.count; i++) {
      const r = this.rnd[i];
      this.falling[i] = 1;
      this.vx[i] = 0; this.vy[i] = dice(i + 77)[0] * 3;
      this.x[i] = spout ? this.w / 2 + (r - 0.5) * 8 : this.hx[i] - 20 - r * 34;
      this.y[i] = -4 - dice(i + 77)[1] * 60;
      this.air[i] = 0;
      this.wait[i] = Math.max(0, (1 - this.hy[i] / h) * (spout ? 210 : 40)) + (spout ? 0 : (this.hx[i] / this.w) * 58) + r * (spout ? 46 : 20);
    }
    this.flow();
    this.wake();
  }

  /** Lets the stream run for a while. */
  flow() { if (this.options.stream && !this.still) this.streamUntil = performance.now() + 4500; }

  /** The pointer sweeps through at (x, y), having moved by (dx, dy). */
  sweep(x: number, y: number, dx: number, dy: number) {
    if (this.still || !this.poured) return;
    const g = this.wind;
    g.x = x; g.y = y; g.dx = clamp(dx, -22, 22); g.dy = clamp(dy, -22, 22);
    g.power = clamp(g.power * 0.5 + Math.hypot(dx, dy) / 12, 0, 1);
    this.flow();
    this.wake();
  }

  /** A tap: grains jump away from one point. */
  burst(x: number, y: number) {
    if (this.still || !this.poured) return;
    for (let i = 0; i < this.count; i++) {
      const dx = this.x[i] - x, dy = this.y[i] - y, d = Math.hypot(dx, dy) || 1;
      if (d > REACH * 1.25) continue;
      const f = (1 - d / (REACH * 1.25)) * (5 + this.rnd[i] * 7);
      this.air[i] = 14 + this.rnd[i] * 22;
      this.vx[i] += (dx / d) * f; this.vy[i] += (dy / d) * f - f * 0.7;
    }
    this.wake();
  }

  destroy() { cancelAnimationFrame(this.frame); this.frame = 0; }

  private wake() {
    if (this.frame || !this.visible || this.still) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    // Fixed steps, so a 120 Hz screen and a slow phone pour at the same speed.
    // A page around the card can slow it down with data-gx-speed.
    this.due = Math.min(3, this.due + ((now - this.last) / 16.67) * motionOf(this.el).speed);
    this.last = now;
    let steps = Math.min(3, Math.floor(this.due));
    this.due -= steps;
    let moving = true;
    if (steps > 0) { while (steps--) moving = this.step(); this.draw(); }
    this.frame = moving || now < this.streamUntil ? requestAnimationFrame(this.tick) : 0;
  };

  private step(): boolean {
    const { x, y, vx, vy, hx, hy, rnd, wait, air, falling, wind, w, h, count } = this;
    const { spout, walls } = this.options;
    let moving = wind.power > 0.02;
    if (this.ink < 1) { this.ink = Math.min(1, this.ink + 0.025); moving = true; }
    this.strokes.forEach(({ points }, k) => {
      const now = this.shown[k];
      if (!now || now.length !== points.length) { this.shown[k] = [...points]; return; }
      for (let i = 0; i < points.length; i++) {
        const d = points[i] - now[i];
        if (Math.abs(d) < 0.1) now[i] = points[i];
        else { now[i] += d * 0.14; moving = true; }
      }
    });
    for (let i = 0; i < count; i++) {
      const r = rnd[i];
      if (falling[i]) {
        moving = true;
        if (wait[i] > 0) { wait[i]--; continue; }
        vy[i] = Math.min(vy[i] + 0.45, spout ? 7 : 15);
        y[i] += vy[i];
        if (spout) {
          const p = clamp(y[i] / (h * spout));
          const row = Math.floor(p * 7);
          const side = ((Math.imul(i + 1, 2654435761) >>> (row + 3)) & 1) * 2 - 1;
          const to = lerp(w / 2, hx[i], p) + side * 9 * Math.sin(p * 7 * Math.PI) ** 2 * (1 - p);
          x[i] += (to - x[i]) * 0.5;
        } else x[i] += (hx[i] - x[i]) * 0.055;
        if (y[i] >= hy[i]) { y[i] = hy[i]; falling[i] = 0; vy[i] *= -(0.06 + 0.26 * r * r); vx[i] = (r - 0.4) * 1.8; air[i] = r > 0.6 ? 30 : 0; }
      } else {
        const dx = hx[i] - x[i], dy = hy[i] - y[i];
        const away = Math.abs(dx) + Math.abs(dy);
        if (away < 0.3 && Math.abs(vx[i]) + Math.abs(vy[i]) < 0.12 && wind.power < 0.02) { x[i] = hx[i]; y[i] = hy[i]; vx[i] = vy[i] = 0; continue; }
        moving = true;
        if (wait[i] > 0) { wait[i]--; continue; }
        if (air[i] > 0) {
          // Thrown sand flies in an arc until it comes down to where it lives.
          air[i]--;
          vx[i] *= 0.975; vy[i] = vy[i] * 0.985 + 0.24;
          if (vy[i] > 0 && dy <= 0) air[i] = 0;
        } else {
          const k = 0.008 + r * 0.018;
          vx[i] = (vx[i] + dx * k) * 0.88;
          vy[i] = (vy[i] + dy * k + (away > 8 ? 0.16 : 0)) * 0.88;
        }
        if (wind.power > 0.02) {
          const ox = x[i] - wind.x, oy = y[i] - wind.y, d2 = ox * ox + oy * oy;
          if (d2 < REACH * REACH) {
            const d = Math.sqrt(d2) || 1, f = (1 - d / REACH) ** 2 * wind.power * (r > 0.82 ? 2.6 : 0.4 + r);
            const spin = (wind.dx < 0 ? -1.3 : 1.3) * f;
            vx[i] += (ox / d) * f * 3 - (oy / d) * spin + wind.dx * f * 0.3;
            vy[i] += (oy / d) * f * 2 + (ox / d) * spin + wind.dy * f * 0.25 - f * 1.6;
            if (f > 0.16 && r > 0.35 && !air[i]) air[i] = 8 + r * 26;
          }
        }
        x[i] += vx[i]; y[i] += vy[i];
        if (y[i] > h - 1 && hy[i] < h) { y[i] = h - 1; vy[i] *= -0.3; }
      }
      if (walls) { const [a, b] = walls(y[i], w, h); x[i] = clamp(x[i], a, b); }
    }
    wind.power *= 0.84;
    return moving;
  }

  private draw() {
    const { ctx, x, y, vx, vy, rnd, shade, order, wait, falling, w, h } = this;
    if (!ctx || !w || !this.poured) return;
    ctx.clearRect(-PAD, -PAD, w + PAD * 2, h + PAD * 2);
    let now = -1;
    for (let k = 0; k < order.length; k++) {
      const i = order[k], s = shade[i];
      if (s % (SHADES + 1) === 0 || (falling[i] && wait[i] > 0)) continue;
      if (s !== now) { now = s; ctx.fillStyle = this.colors[Math.floor(s / (SHADES + 1))]; ctx.globalAlpha = ((s % (SHADES + 1)) / SHADES) ** (this.deep ? 0.6 : 1); }
      const size = (this.deep ? 1.1 : 0.9) + rnd[i] * 0.8;
      // Fast grains smear, like sand in a photograph.
      const go = wait[i] > 0 ? 0 : 1, sx = go * Math.min(4, Math.abs(vx[i]) * 0.5), sy = go * Math.min(7, Math.abs(vy[i]) * 0.6);
      ctx.fillRect(x[i], y[i], size + (sx > sy ? sx : 0), size + (sx > sy ? 0 : sy));
    }
    const st = this.options.stream, t = performance.now();
    if (st && t < this.streamUntil) {
      ctx.fillStyle = this.colors[1];
      ctx.globalAlpha = Math.min(1, (this.streamUntil - t) / 500);
      for (let i = 0; i < st.count; i++) {
        const p = (t / 620 + rnd[i]) % 1;
        ctx.fillRect(w / 2 + (rnd[i + st.count] - 0.5) * (2 + p * 5), lerp(st.from, st.to, p * p) * h, 1.4, 1.4);
      }
    }
    ctx.lineJoin = ctx.lineCap = "round";
    this.strokes.forEach((s, k) => {
      const pts = this.shown[k]?.length === s.points.length ? this.shown[k] : s.points;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.strokeStyle = this.colors[s.tone ?? 0];
      ctx.globalAlpha = clamp(this.ink) * (s.alpha ?? 1);
      ctx.lineWidth = s.width ?? 1.5;
      ctx.setLineDash(s.dash ? [5, 5] : []);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }
}

const POINTS = (() => { const r = seeded(5); return Float32Array.from({ length: 32000 }, r); })();
/** Two fixed random numbers per grain. */
export const dice = (i: number): [number, number] => [POINTS[(i * 2) % 32000], POINTS[(i * 2 + 1) % 32000]];

/** Fills the ground under a skyline evenly, with a brighter crust along the top. `look` gets the place and the height, both from 0 to 1. */
export function heap(skyline: (u: number) => number, density: number, look: (u: number, y: number) => [tone: boolean | Tone, alpha: number], x0 = 0, x1 = 1): (...at: Parameters<Layout>) => void {
  return (w, h, put, count) => {
    const cols = 160, left = x0 * w, span = (x1 - x0) * w;
    const sum = new Float32Array(cols + 1);
    for (let c = 0; c < cols; c++) sum[c + 1] = sum[c] + skyline((c + 0.5) / cols) * h;
    const n = Math.min(count, Math.round((sum[cols] / cols) * span * density));
    let c = 0;
    for (let i = 0; i < n; i++) {
      const at = ((i + 0.5) / n) * sum[cols];
      while (sum[c + 1] < at && c < cols - 1) c++;
      const u = (c + (at - sum[c]) / (sum[c + 1] - sum[c] || 1)) / cols;
      const [a, b] = dice(i);
      const top = skyline(u) * h;
      const depth = a < 0.16 ? b * 5 : b * top;
      const y = Math.max(0, top - depth);
      const [tone, alpha] = look(u, y / h);
      put(i, left + u * span, h - y, tone, alpha * (0.3 + 0.7 * Math.exp(-depth / 46)));
    }
  };
}

/** Samples y = f(u) into a stroke; u and f run from 0 to 1, f measured from the floor. */
export function line(f: (u: number) => number, w: number, h: number, from = 0, to = 1, steps = 120): number[] {
  const out: number[] = [];
  for (let i = 0; i <= steps; i++) { const u = lerp(from, to, i / steps); out.push(u * w, h - f(u) * h); }
  return out;
}
