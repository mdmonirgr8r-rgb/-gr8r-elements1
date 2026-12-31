"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Bubble, Card, Chip, Glyph, IconButton, River, hue, useSeen, type Point, type Ribbon } from "./kit";
import { CASES, TODAY, gain, signed, usd, valueAt, type Case } from "./model";
import type { IconName } from "./icons";
import { clamp, lerp, tones, type Tone } from "./sand";

type Id = "filings" | "prices" | "model" | "report" | "alert";
type Box = { x: number; y: number; w: number; h: number };
type Source = "filings" | "prices";
type Cable = Source | Case;
type Socket = "in0" | "in1" | "report" | "alert";
type Plugs = Record<Cable, Socket | null>;

const IDS: Id[] = ["filings", "prices", "model", "report", "alert"];
const PATHS = [...CASES].reverse();
const CABLES: Cable[] = ["filings", "prices", ...PATHS];
const WIRED: Plugs = { filings: "in0", prices: "in1", High: "report", Base: "report", Low: "alert" };
const NAME: Record<Socket, string> = { in0: "the first input", in1: "the second input", report: "Report", alert: "Alert" };
const HEIGHT: Record<Id, number> = { filings: 158, prices: 158, model: 286, report: 216, alert: 158 };
const HOME = Object.fromEntries(IDS.map((id) => [id, [0, 0]])) as Record<Id, Point>;
const isSource = (c: Cable): c is Source => c === "filings" || c === "prices";
const fits = (c: Cable): Socket[] => (isSource(c) ? ["in0", "in1"] : ["report", "alert"]);
const owner = (s: Socket): Id => (s === "report" || s === "alert" ? s : "model");
const toneOf = (c: Cable): Tone => (c === "filings" ? 2 : c === "prices" ? 4 : 1);
const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const far = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Side by side when there is room, one below the other when there is not. */
function arrange(width: number): { down: boolean; height: number; at: Record<Id, Box> } {
  const put = (id: Id, x: number, y: number, w: number): Box => ({ x, y, w, h: HEIGHT[id] });
  if (width >= 880) {
    const end = width - 264;
    return { down: false, height: 440, at: { filings: put("filings", 28, 32, 210), prices: put("prices", 28, 250, 210), model: put("model", (width - 306) / 2, 77, 306), report: put("report", end, 20, 236), alert: put("alert", end, 262, 236) } };
  }
  const all = Math.min(width - 20, 560), left = (width - all) / 2, half = (all - 12) / 2, mid = Math.min(all, 340), right = left + half + 12;
  return { down: true, height: 848, at: { filings: put("filings", left, 14, half), prices: put("prices", right, 14, half), model: put("model", (width - mid) / 2, 252, mid), report: put("report", left, 618, half), alert: put("alert", right, 618, half) } };
}

/** Where a cable leaves its node. */
function exit(c: Cable, spots: Record<Id, Box>, down: boolean): Point {
  const b = spots[isSource(c) ? c : "model"], k = PATHS.indexOf(c as Case);
  return down ? [b.x + b.w * (k < 0 ? 0.5 : 0.2 + k * 0.3), b.y + b.h] : [b.x + b.w, b.y + (k < 0 ? 79 : 98 + k * 62)];
}
/** Where a socket sits. Outputs take several cables, side by side. */
function socketAt(s: Socket, spots: Record<Id, Box>, down: boolean, lane = 0): Point {
  const b = spots[owner(s)];
  if (s === "in0" || s === "in1") { const k = s === "in0" ? 0 : 1; return down ? [b.x + b.w * (0.3 + k * 0.4), b.y] : [b.x, b.y + 100 + k * 86]; }
  return down ? [b.x + b.w / 2 + lane, b.y] : [b.x, b.y + 90 + lane];
}
/** Where the plug of a cable belongs: in its socket, or hanging loose by its node. */
function rest(c: Cable, plugs: Plugs, spots: Record<Id, Box>, down: boolean): Point {
  const s = plugs[c];
  if (!s) { const [x, y] = exit(c, spots, down); return down ? [x + 10, y + 50] : [x + 74, y + 26]; }
  const all = PATHS.filter((p) => plugs[p] === s);
  return socketAt(s, spots, down, isSource(c) ? 0 : (all.indexOf(c) - (all.length - 1) / 2) * 28);
}
/** The curve of a cable, the same one its sand follows. */
function curve({ from: [x0, y0], to: [x1, y1], down }: Ribbon) {
  const d = Math.max(24, Math.abs(down ? y1 - y0 : x1 - x0) * 0.5);
  return down ? `M${x0} ${y0}C${x0} ${y0 + d} ${x1} ${y1 - d} ${x1} ${y1}` : `M${x0} ${y0}C${x0 + d} ${y0} ${x1 - d} ${y1} ${x1} ${y1}`;
}

/* ---------- electricity ---------- */

interface Bolt { path: Point[]; start: number; life: number; tones: Tone[]; closed: boolean }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; tone: Tone }

/** Lightning that runs round a node when a cable makes contact. Draws only while something is live. */
class Arcs {
  private ctx: CanvasRenderingContext2D | null;
  private bolts: Bolt[] = [];
  private sparks: Spark[] = [];
  private frame = 0;
  private still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  constructor(private el: HTMLCanvasElement) { this.ctx = el.getContext("2d"); }

  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.el.width = this.el.clientWidth * dpr; this.el.height = this.el.clientHeight * dpr;
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Contact at a point on the edge of a box: two bolts race round it and meet on the far side. */
  strike(at: Point, box: Box, colors: Tone[]) {
    const edge: Point[] = [], r = 17, step = 7;
    const side = (x0: number, y0: number, x1: number, y1: number) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let i = 0; i < n; i++) edge.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n)]); };
    const bend = (cx: number, cy: number, a: number) => { for (let i = 0; i < 4; i++) { const t = a + (i / 4) * (Math.PI / 2); edge.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    const { x, y, w, h } = box;
    side(x + r, y, x + w - r, y); bend(x + w - r, y + r, -Math.PI / 2);
    side(x + w, y + r, x + w, y + h - r); bend(x + w - r, y + h - r, 0);
    side(x + w - r, y + h, x + r, y + h); bend(x + r, y + h - r, Math.PI / 2);
    side(x, y + h - r, x, y + r); bend(x + r, y + r, Math.PI);
    let from = 0;
    edge.forEach((p, i) => { if (far(p, at) < far(edge[from], at)) from = i; });
    const n = edge.length, half = Math.ceil(n / 2);
    const start = performance.now();
    for (const way of [1, -1]) this.bolts.push({ path: Array.from({ length: half + 1 }, (_, i) => edge[(from + way * i + n * 2) % n]), start, life: 950, tones: colors, closed: true });
    this.spray(at, colors, 34, 5.5);
    this.wake();
  }

  /** A short arc through the air between a plug and a socket. */
  crackle(a: Point, b: Point, colors: Tone[]) {
    if (this.bolts.some((b) => !b.closed)) return;
    const n = Math.max(3, Math.round(far(a, b) / 8));
    this.bolts.push({ path: Array.from({ length: n + 1 }, (_, i): Point => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]), start: performance.now(), life: 110, tones: colors, closed: false });
    this.wake();
  }

  spray([x, y]: Point, colors: Tone[], count: number, power: number) {
    if (this.still) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, v = power * (0.25 + Math.random());
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, life: 0.6 + Math.random() * 0.6, tone: colors[i % colors.length] });
    }
    this.wake();
  }

  destroy() { cancelAnimationFrame(this.frame); }

  private wake() { if (!this.frame && !this.still) this.frame = requestAnimationFrame(this.tick); }

  private trace(points: Point[], width: number, alpha: number, color: string) {
    const { ctx } = this;
    if (!ctx || points.length < 2) return;
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineWidth = width; ctx.globalAlpha = alpha; ctx.strokeStyle = color;
    ctx.stroke();
  }

  private tick = (now: number) => {
    const { ctx, el } = this;
    if (!ctx) return;
    const colors = tones(el);
    ctx.clearRect(0, 0, el.clientWidth, el.clientHeight);
    ctx.lineJoin = ctx.lineCap = "round";
    this.bolts = this.bolts.filter((b) => now - b.start < b.life);
    for (const b of this.bolts) {
      const p = clamp((now - b.start) / b.life), last = b.path.length - 1;
      const head = b.closed ? Math.round(clamp(p * 1.7) ** 0.8 * last) : last, tail = b.closed ? Math.round(clamp((p - 0.42) / 0.58) ** 1.6 * last) : 0;
      if (b.closed && head === last && tail < last * 0.12) this.spray(b.path[last], b.tones, 1, 3.5);
      const fade = b.closed ? 1 - p ** 4 : 1 - p;
      const live = b.path.slice(tail, head + 1).map(([x, y], i, all): Point => {
        const end = i === 0 && tail === 0, reach = end ? 0 : i === all.length - 1 && !b.closed ? 0 : 4.5;
        return [x + (Math.random() - 0.5) * reach * 2, y + (Math.random() - 0.5) * reach * 2];
      });
      // Colour changes along the bolt, so it reads as one current made of all its sources.
      const run = 9;
      for (let i = 0; i < live.length - 1; i += run) {
        const part = live.slice(i, i + run + 1), color = colors[b.tones[Math.floor((tail + i) / run) % b.tones.length]];
        this.trace(part, 11, 0.14 * fade, color);
        this.trace(part, 4.5, 0.55 * fade, color);
        this.trace(part, 1.4, fade, "#fff");
        if (b.closed && Math.random() < 0.22) {
          let [x, y] = part[0];
          const a = Math.random() * Math.PI * 2, fork: Point[] = [[x, y]];
          for (let k = 0; k < 4; k++) { x += Math.cos(a + (Math.random() - 0.5) * 1.8) * 6; y += Math.sin(a + (Math.random() - 0.5) * 1.8) * 6; fork.push([x, y]); }
          this.trace(fork, 3, 0.4 * fade, color);
          this.trace(fork, 1, 0.9 * fade, "#fff");
        }
      }
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const s of this.sparks) {
      s.life -= 0.026; s.vy += 0.17; s.vx *= 0.975;
      this.trace([[s.x, s.y], [s.x - s.vx * 2.2, s.y - s.vy * 2.2]], 1.6, clamp(s.life * 1.6), colors[s.tone]);
      s.x += s.vx; s.y += s.vy;
    }
    ctx.globalAlpha = 1;
    this.frame = this.bolts.length || this.sparks.length ? requestAnimationFrame(this.tick) : 0;
    if (!this.frame) ctx.clearRect(0, 0, el.clientWidth, el.clientHeight);
  };
}

const FACE: Record<Id, IconName> = { filings: "doc-text", prices: "chart-line", model: "scale", report: "book-open", alert: "bell" };

/* ---------- card ---------- */

/** A workflow you can rewire. Pull a cable out and the power goes; plug it in and the node lights up. */
export function FlowCard({ accent }: { accent?: string }) {
  const [box, seen] = useSeen<HTMLDivElement>();
  const sky = useRef<HTMLCanvasElement>(null);
  const arcs = useRef<Arcs | null>(null);
  const nodes = useRef<Partial<Record<Id, HTMLElement | null>>>({});
  const [width, setWidth] = useState(1060);
  const [moved, setMoved] = useState(HOME);
  const [which, setWhich] = useState<Case>("Base");
  const [paused, setPaused] = useState(false);
  const [plugs, setPlugs] = useState<Plugs>({ ...WIRED, prices: null });
  const [held, setHeld] = useState<{ id: Cable; at: Point; near: Socket | null } | null>(null);
  const [slack, setSlack] = useState<Partial<Record<Cable, Point>>>({});
  const grab = useRef<{ id: Id; dx: number; dy: number } | null>(null);
  const touched = useRef(false);
  const swing = useRef<{ frame: number; all: Partial<Record<Cable, { p: Point; v: Point }>> }>({ frame: 0, all: {} });

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => { setWidth(Math.round(e.contentRect.width)); setMoved(HOME); });
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [box]);
  useEffect(() => {
    const el = sky.current, motion = swing.current;
    if (!el) return;
    const a = new Arcs(el), ro = new ResizeObserver(() => a.resize());
    arcs.current = a;
    ro.observe(el);
    return () => { ro.disconnect(); a.destroy(); cancelAnimationFrame(motion.frame); motion.frame = 0; };
  }, []);

  const plan = useMemo(() => arrange(width), [width]);
  const { down } = plan;
  const spots = useMemo(() => Object.fromEntries(IDS.map((id) => {
    const b = plan.at[id];
    return [id, { ...b, x: b.x + moved[id][0], y: b.y + moved[id][1] }];
  })) as Record<Id, Box>, [plan, moved]);
  const powered = CABLES.filter(isSource).every((c) => plugs[c]);
  const live = powered ? plugs[which] : null;

  /** Lets a plug swing from where it is to where it belongs. */
  const settle = useCallback((id: Cable, from: Point) => {
    const s = swing.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    s.all[id] = { p: from, v: [0, 0] };
    setSlack((o) => ({ ...o, [id]: from }));
    if (s.frame) return;
    const tick = () => {
      const next: Partial<Record<Cable, Point>> = {};
      for (const [key, m] of Object.entries(s.all) as [Cable, { p: Point; v: Point }][]) {
        m.v = [(m.v[0] - m.p[0] * 0.09) * 0.74, (m.v[1] - m.p[1] * 0.09) * 0.74];
        m.p = [m.p[0] + m.v[0], m.p[1] + m.v[1]];
        if (Math.hypot(...m.p) + Math.hypot(...m.v) < 0.4) delete s.all[key]; else next[key] = m.p;
      }
      setSlack(next);
      s.frame = Object.keys(s.all).length ? requestAnimationFrame(tick) : 0;
    };
    s.frame = requestAnimationFrame(tick);
  }, []);
  const jolt = useCallback((id: Id, at: Point, colors: Tone[]) => {
    const el = nodes.current[id], b = spots[id];
    arcs.current?.strike(at, b, colors);
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{ translate: "0 0" }, { translate: "3px -2px" }, { translate: "-3px 1px" }, { translate: "2px 2px" }, { translate: "-1px 0" }, { translate: "0 0" }], { duration: 300 });
  }, [spots]);

  const connect = useCallback((id: Cable, to: Socket, from: Point, wait = 60) => {
    const next = { ...plugs, [id]: to };
    // An input takes one cable, so the one that was there jumps out.
    const other = isSource(id) ? CABLES.find((c) => c !== id && plugs[c] === to) : undefined;
    if (other) { next[other] = null; settle(other, minus(rest(other, plugs, spots, down), rest(other, next, spots, down))); }
    const end = rest(id, next, spots, down);
    setPlugs(next);
    settle(id, minus(from, end));
    setTimeout(() => jolt(owner(to), end, isSource(id) ? [toneOf(id), 6, toneOf(id), 3] : [2, 4, 1]), wait);
  }, [plugs, spots, down, settle, jolt]);
  const pull = (id: Cable, at: Point) => {
    const end = rest(id, plugs, spots, down);
    setPlugs((p) => ({ ...p, [id]: null }));
    arcs.current?.spray(end, [toneOf(id), 2, 5], 22, 4);
    arcs.current?.crackle(end, at, [toneOf(id)]);
  };

  // The first time the card is seen, the loose cable plugs itself in to show what it does.
  const demo = useRef(() => {});
  useEffect(() => { demo.current = () => connect("prices", "in1", rest("prices", plugs, spots, down), 330); }, [connect, plugs, spots, down]);
  useEffect(() => {
    if (!seen || touched.current) return;
    const id = setTimeout(() => { if (!touched.current) { touched.current = true; demo.current(); } }, 1500);
    return () => clearTimeout(id);
  }, [seen]);

  // Power reaching an output sets it off too.
  const strike = useRef(jolt);
  const reach = useRef({ jolt: () => {}, was: live });
  useEffect(() => { strike.current = jolt; }, [jolt]);
  useEffect(() => { reach.current.jolt = () => { if (live) strike.current(owner(live), rest(which, plugs, spots, down), [2, 4, live === "report" ? 3 : 5]); }; });
  useEffect(() => {
    const r = reach.current, was = r.was;
    r.was = live;
    if (!live || live === was) return;
    const id = setTimeout(() => r.jolt(), 640);
    return () => clearTimeout(id);
  }, [live]);

  const move = (id: Id, x: number, y: number) => {
    const b = plan.at[id];
    setMoved((m) => ({ ...m, [id]: [clamp(x, 6, width - b.w - 6) - b.x, clamp(y, 6, plan.height - b.h - 6) - b.y] }));
  };
  const point = (e: PointerEvent): Point => { const b = box.current!.getBoundingClientRect(); return [e.clientX - b.left + (down ? 0 : 11), e.clientY - b.top + (down ? 11 : 0)]; };
  const drag = (id: Cable, e: PointerEvent) => {
    const at = point(e), mine = plugs[id];
    if (mine && far(at, rest(id, plugs, spots, down)) < 30) { setHeld({ id, at: rest(id, plugs, spots, down), near: mine }); return; }
    if (mine) pull(id, at);
    const near = fits(id).map((s) => ({ s, p: socketAt(s, spots, down) })).sort((a, b) => far(a.p, at) - far(b.p, at))[0], gap = far(near.p, at);
    if (gap > 38 && gap < 100) arcs.current?.crackle(at, near.p, [toneOf(id), 6]);
    setHeld({ id, at: gap <= 38 ? near.p : at, near: gap <= 38 ? near.s : null });
  };
  const drop = () => {
    if (!held) return;
    if (held.near && held.near !== plugs[held.id]) connect(held.id, held.near, held.at);
    else if (!held.near) settle(held.id, minus(held.at, rest(held.id, plugs, spots, down)));
    setHeld(null);
  };
  const switchPlug = (id: Cable) => {
    touched.current = true;
    const options = fits(id), at = rest(id, plugs, spots, down), mine = plugs[id];
    const to = isSource(id) ? (mine ? null : options.find((s) => !CABLES.some((c) => plugs[c] === s)) ?? options[0]) : mine === "report" ? "alert" : mine === "alert" ? null : "report";
    if (to) { connect(id, to, at, 300); return; }
    pull(id, at);
    settle(id, minus(at, rest(id, { ...plugs, [id]: null }, spots, down)));
  };

  const ends = Object.fromEntries(CABLES.map((c) => {
    const [x, y] = rest(c, plugs, spots, down), s = slack[c] ?? [0, 0];
    return [c, held?.id === c ? held.at : [x + s[0], y + s[1]]];
  })) as Record<Cable, Point>;
  const wires = CABLES.map((c): Ribbon => ({
    from: exit(c, spots, down), to: down ? [ends[c][0], ends[c][1] - 21] : [ends[c][0] - 21, ends[c][1]], width: 9, down,
    tones: isSource(c) ? [toneOf(c)] : [2, 4], on: held?.id !== c && (isSource(c) ? !!plugs[c] : c === which && !!live),
  }));

  const node = (id: Id, kind: string, title: string, tone: Tone, on: boolean, foot: string, body: ReactNode) => {
    const b = spots[id];
    return (
      <article key={id} ref={(el) => { nodes.current[id] = el; }} className="gx-node" data-on={on} style={{ ...hue(tone), width: b.w, height: b.h, transform: `translate(${b.x}px, ${b.y}px)` }}>
        <p className="gx-node-top"><Bubble icon={FACE[id]} size={20} off={!on} />{kind}<Glyph name="ellipsis-vertical" size={15} /></p>
        <div className="gx-node-plate"><h4>{title}</h4>{body}</div>
        <p className="gx-node-foot">{foot}</p>
        <button type="button" className="gx-grip" aria-label={`Move ${title}. Use the arrow keys.`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); touched.current = true; grab.current = { id, dx: e.clientX - b.x, dy: e.clientY - b.y }; }}
          onPointerMove={(e) => { const g = grab.current; if (g?.id === id) move(id, e.clientX - g.dx, e.clientY - g.dy); }}
          onPointerUp={() => { grab.current = null; }} onPointerCancel={() => { grab.current = null; }}
          onKeyDown={(e: KeyboardEvent) => {
            const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
            if (d) { e.preventDefault(); move(id, b.x + d[0], b.y + d[1]); }
          }} />
      </article>
    );
  };
  const field = (label: string, content: string, lit = false) => <dl className="gx-field" data-lit={lit}><dt>{label}</dt><dd>{content}</dd></dl>;
  const value = valueAt(which, 9);
  const missing = CABLES.filter((c) => isSource(c) && !plugs[c]);
  const tidy = Object.values(moved).every(([x, y]) => !x && !y) && CABLES.every((c) => plugs[c] === WIRED[c]);
  const ports = (["in0", "in1", "report", "alert"] as Socket[]).flatMap((s) => {
    const all = CABLES.filter((c) => plugs[c] === s);
    return all.length ? all.map((c) => ({ key: s + c, p: rest(c, plugs, spots, down), on: true, want: false })) : [{ key: s, p: socketAt(s, spots, down), on: false, want: !!held && fits(held.id).includes(s) }];
  });
  return (
    <Card title="Workflow" subtitle="Pull a cable out, or plug it in somewhere else" icon="flow-chart" accent={accent} className="gx-wide"
      control={<>
        {!tidy && <button type="button" className="gx-textbtn" onClick={() => { touched.current = true; setMoved(HOME); setPlugs(WIRED); }}>Tidy up</button>}
        <span className="gx-motion"><IconButton label={paused ? "Run the flow" : "Pause the flow"} icon={paused ? "play" : "pause"} onClick={() => setPaused((p) => !p)} /></span>
      </>}>
      <div ref={box} className="gx-well gx-flow" style={{ height: plan.height }}>
        <svg aria-hidden>{wires.map((w, i) => <g key={i}><path d={curve(w)} /><path d={curve(w)} /></g>)}</svg>
        <River ribbons={() => wires} grains={210} full={9} paused={paused} />
        {node("filings", "Source", "Filings", 2, true, "12 quarters", field("Reports", "10-K, 10-Q"))}
        {node("prices", "Source", "Prices", 4, true, "Last close", field("Per share", usd(TODAY, 2)))}
        {node("model", "Decision", "Value the company", 1, powered, powered ? "Discount rate 9.0%" : `Needs ${missing.join(" and ")}`, (
          <fieldset aria-label="Case">{PATHS.map((c) => (
            <label key={c} className="gx-field"><input type="radio" name="gx-flow-case" checked={c === which} onChange={() => { touched.current = true; setWhich(c); }} />
              <span><small>{c} case</small>{plugs[c] === "report" ? "Write a report" : plugs[c] === "alert" ? "Send an alert" : "Not connected"}</span><Chip lit={powered && c === which}>{powered ? usd(valueAt(c, 9)) : "No data"}</Chip></label>
          ))}</fieldset>
        ))}
        {node("report", "Output", "Report", 3, live === "report", live === "report" ? "Ready" : "Waiting", <>{field("Fair value", live === "report" ? usd(value) : "Not run", live === "report")}{field("Against today", live === "report" ? signed(gain(value)) : "Not run")}</>)}
        {node("alert", "Output", "Alert", 5, live === "alert", live === "alert" ? "Sent" : "Waiting", field("Against today", live === "alert" ? signed(gain(value)) : "Not run", live === "alert"))}
        <svg className="gx-ports" aria-hidden>
          {CABLES.map((c) => { const [x, y] = exit(c, spots, down); return <rect key={c} x={x - (down ? 9 : 3.5)} y={y - (down ? 3.5 : 9)} width={down ? 18 : 7} height={down ? 7 : 18} rx="3.5" />; })}
          {ports.map(({ key, p: [x, y], on, want }) => <rect key={key} data-on={on} data-want={want} x={x - (down ? 11 : 3)} y={y - (down ? 3 : 11)} width={down ? 22 : 9} height={down ? 9 : 22} rx="4" />)}
        </svg>
        {CABLES.map((c) => (
          <button key={c} type="button" className="gx-plug" data-in={!!plugs[c] && held?.id !== c} data-held={held?.id === c} data-down={down} style={{ ...hue(toneOf(c)), transform: `translate(${ends[c][0]}px, ${ends[c][1]}px)${down ? " rotate(90deg)" : ""}` }}
            aria-label={`${isSource(c) ? c[0].toUpperCase() + c.slice(1) : `${c} case`} cable, ${plugs[c] ? `in ${NAME[plugs[c]]}` : "not connected"}. Press Enter to change.`}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); touched.current = true; setHeld({ id: c, at: ends[c], near: plugs[c] }); }}
            onPointerMove={(e) => { if (held?.id === c) drag(c, e); }} onPointerUp={drop} onPointerCancel={drop}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); switchPlug(c); } }} />
        ))}
        <canvas ref={sky} className="gx-river" aria-hidden />
      </div>
    </Card>
  );
}
