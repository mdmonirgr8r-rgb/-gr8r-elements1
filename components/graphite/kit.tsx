"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Sand, dice, motionOf, clamp, lerp, seeded, tones, type Layout, type SandOptions, type Tone } from "./sand";
import { ICONS, type IconName } from "./icons";
import "./graphite.css";

/* ---------- sand ---------- */

interface PlotProps extends SandOptions {
  layout: Layout;
  /** How many grains exist. A layout may use fewer. */
  grains: number;
  className?: string;
  /** Change it to pour the sand again. */
  pour?: number;
  onPointerMove?: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerDown?: (e: PointerEvent<HTMLDivElement>) => void;
  /** Height in pixels, when no class sets it. */
  height?: number;
  children?: ReactNode;
}

/** A patch of live sand with anything you like on top. `spout`, `walls` and `stream` are read once, on mount. */
export function Plot({ layout, grains, className = "", pour = 0, spout, still, walls, stream, onPointerMove, onPointerDown, height, children }: PlotProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sand = useRef<Sand | null>(null);
  const first = useRef({ layout, options: { spout, still, walls, stream } });

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const s = new Sand(el, grains, first.current.layout, first.current.options);
    sand.current = s;
    const size = new ResizeObserver(() => s.resize());
    const view = new IntersectionObserver(([e]) => s.setVisible(e.isIntersecting), { threshold: 0.2 });
    // Colours carry a tiny transition, so a theme change announces itself.
    const recolor = () => s.readColors();
    size.observe(el);
    view.observe(el);
    el.addEventListener("transitionend", recolor);
    return () => { size.disconnect(); view.disconnect(); el.removeEventListener("transitionend", recolor); s.destroy(); sand.current = null; };
  }, [grains]);
  useEffect(() => { sand.current?.setLayout(layout); }, [layout]);
  useEffect(() => { if (pour) sand.current?.pour(); }, [pour]);

  const at = (e: PointerEvent<HTMLDivElement>) => { const b = e.currentTarget.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] as const; };
  const seen = useRef<readonly [number, number] | null>(null);
  return (
    <div className={`gx-plot ${className}`} style={height ? { height } : undefined}
      onPointerMove={(e) => { const p = at(e), q = seen.current ?? p; sand.current?.sweep(p[0], p[1], p[0] - q[0], p[1] - q[1]); seen.current = p; onPointerMove?.(e); }}
      onPointerLeave={() => { seen.current = null; }}
      onPointerDown={(e) => { const p = at(e); seen.current = p; sand.current?.burst(...p); onPointerDown?.(e); }}>
      <canvas ref={canvas} aria-hidden />
      {children}
    </div>
  );
}

export type Point = [x: number, y: number];
export interface Ribbon {
  from: Point; to: Point;
  /** Thickness in pixels. */
  width: number;
  /** Colours of the grains, mixed evenly. */
  tones: Tone[];
  on?: boolean;
  /** Leaves and arrives vertically. */
  down?: boolean;
}
interface RiverProps {
  ribbons: (w: number, h: number) => Ribbon[];
  /** Grains per ribbon at full width. */
  grains: number;
  /** The thickness that uses all of them. */
  full: number;
  /** Paints a faint bed under the grains and glides to new shapes. */
  bed?: boolean;
  /** Runs for a moment after a change or a touch, then comes to rest. */
  rest?: boolean;
  paused?: boolean;
}

/** Sand that keeps running along ribbons and parts around the pointer. Fills its parent. */
export function River({ ribbons, grains, full, bed, rest, paused }: RiverProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const next = useRef(ribbons);
  const redraw = useRef(() => {});
  useEffect(() => { next.current = ribbons; redraw.current(); }, [ribbons]);
  useEffect(() => {
    const el = ref.current, ctx = el?.getContext("2d"), box = el?.parentElement;
    if (!el || !ctx || !box) return;
    const still = motionOf(el).still;
    const r = seeded(9), sand = Array.from({ length: grains }, () => [r(), r(), r(), r()]);
    let colors = tones(el), mouse: Point | null = null, raf = 0, last = 0, clock = 3, w = 0, h = 0, seen = false, drive = 1, until = 0;
    let now: number[][] = [];

    const draw = (glide: number) => {
      const list = next.current(w, h);
      now = list.map((b, k) => {
        const goal = [...b.from, ...b.to, b.width, b.on === false ? 0 : 1], old = now[k];
        return goal.map((v, i) => (old && (bed || i === 5) ? lerp(old[i], v, glide) : v));
      });
      ctx.clearRect(0, 0, w, h);
      list.forEach((b, k) => {
        const [x0, y0, x1, y1, width, on] = now[k];
        if (on < 0.02) return;
        const bend = Math.max(24, Math.abs(b.down ? y1 - y0 : x1 - x0) * 0.5);
        const [ax, ay, bx, by] = b.down ? [x0, y0 + bend, x1, y1 - bend] : [x0 + bend, y0, x1 - bend, y1];
        if (bed) {
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(ax, ay, bx, by, x1, y1);
          ctx.strokeStyle = colors[b.tones[0]]; ctx.globalAlpha = 0.13; ctx.lineWidth = width; ctx.stroke();
        }
        const n = Math.min(grains, Math.round((grains * width) / full)), pace = 90 / (Math.hypot(x1 - x0, y1 - y0) || 1);
        for (let i = 0; i < n; i++) {
          const [p, q, lane, light] = sand[i];
          const t = (p + clock * pace * (0.6 + q * 0.5)) % 1, s = 1 - t;
          const c0 = s * s * s, c1 = 3 * s * s * t, c2 = 3 * s * t * t, c3 = t * t * t;
          const off = (lane - 0.5) * (width - 2) + Math.sin(t * 9 + i) * 0.8;
          let x = c0 * x0 + c1 * ax + c2 * bx + c3 * x1 + (b.down ? off : 0), y = c0 * y0 + c1 * ay + c2 * by + c3 * y1 + (b.down ? 0 : off);
          if (mouse) {
            const dx = x - mouse[0], dy = y - mouse[1], d = Math.hypot(dx, dy) || 1;
            if (d < 44) { const f = (1 - d / 44) ** 1.4 * 30 * (0.4 + q); x += (dx / d) * f; y += (dy / d) * f; }
          }
          ctx.globalAlpha = on * (0.4 + 0.6 * light) * clamp(Math.min(t, s) * 14);
          ctx.fillStyle = colors[b.tones[i % b.tones.length]];
          const size = 1 + light * 0.9;
          ctx.fillRect(x, y, size, size);
        }
      });
      ctx.globalAlpha = 1;
    };
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      drive = lerp(drive, rest && t > until ? 0 : 1, 1 - Math.exp(-dt * 2.6));
      clock += dt * drive;
      draw(1 - Math.exp(-dt * 7));
      raf = rest && t > until && drive < 0.01 ? 0 : requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(raf); raf = 0; until = performance.now() + 1600;
      if (seen && !paused && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } else draw(1);
    };
    const size = new ResizeObserver(() => {
      w = el.clientWidth; h = el.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      el.width = w * dpr; el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      now = []; draw(1);
    });
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); });
    const recolor = () => { colors = tones(el); if (!raf) draw(1); };
    const move = (e: globalThis.PointerEvent) => { const b = el.getBoundingClientRect(); mouse = [e.clientX - b.left, e.clientY - b.top]; if (rest && seen) { until = performance.now() + 500; if (!raf) run(); } };
    const leave = () => { mouse = null; };
    redraw.current = () => { until = performance.now() + 1600; if (!raf) run(); };
    size.observe(el); view.observe(el);
    el.addEventListener("transitionend", recolor);
    box.addEventListener("pointermove", move); box.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf); size.disconnect(); view.disconnect(); redraw.current = () => {};
      el.removeEventListener("transitionend", recolor); box.removeEventListener("pointermove", move); box.removeEventListener("pointerleave", leave);
    };
  }, [grains, full, bed, rest, paused]);
  return <canvas ref={ref} className="gx-river" aria-hidden />;
}

interface BubbleProps { icon?: IconName; /** Initials, in place of an icon. */ text?: string; tone?: Tone; size?: number; busy?: boolean; off?: boolean }
/** A glossy ball for a person, a card or the assistant. With neither icon nor text it wears the dune mark. */
export function Bubble({ icon, text, tone, size = 36, busy, off }: BubbleProps) {
  return (
    <span className="gx-bubble" data-busy={busy} data-off={off} aria-hidden style={{ ...(tone === undefined ? {} : hue(tone)), "--size": `${size}px` } as CSSProperties}>
      {text ?? (icon ? <Glyph name={icon} size={Math.round(size * 0.5)} /> : <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round"><path d="M3 16.5c3.2 0 4-8.5 7.2-8.5s2.9 6.5 5.4 6.5c2 0 2.4-3 5.4-3" /></svg>)}
    </span>
  );
}

export interface Twig { icon: IconName; text: string; chips?: string[]; now?: boolean; bad?: boolean }
/** What happened under a heading, joined to it by lines. `now` marks the one still running. */
export function Branch({ items }: { items: Twig[] }) {
  return (
    <ul className="gx-branch">{items.map((t) => (
      <li key={t.text} data-now={t.now} data-bad={t.bad}><Glyph name={t.icon} size={16} /><span className={t.now ? "gx-shimmer" : undefined}>{t.text}</span>{t.chips?.map((c) => <Chip key={c}>{c}</Chip>)}</li>
    ))}</ul>
  );
}

/** A number that runs to its new value. */
export function Num({ value, format }: { value: number; format: (v: number) => string }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const write = useRef(format);
  const [first] = useState(() => format(value));
  useLayoutEffect(() => {
    write.current = format;
    if (el.current) el.current.textContent = format(shown.current);
  }, [format]);
  useLayoutEffect(() => {
    const from = shown.current, start = performance.now();
    if (from === value) return;
    let raf = 0;
    const tick = (t: number) => {
      const p = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : clamp((t - start) / 480);
      shown.current = lerp(from, value, 1 - (1 - p) ** 4);
      if (el.current) el.current.textContent = write.current(shown.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span ref={el}>{first}</span>;
}

/** Counts pours, for the button in the header. */
export function usePour() {
  const [n, set] = useState(0);
  return [n, () => set((v) => v + 1)] as const;
}

/** True while at least a third of the element is on screen. */
export function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.33 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

/* ---------- card ---------- */

interface CardProps {
  title: string;
  subtitle: ReactNode;
  /** An icon from the library, or the dune mark for the assistant itself. */
  icon: IconName | "dune";
  /** Runs light through the bubble while the card is working. */
  busy?: boolean;
  control?: ReactNode;
  /** Shows a button that pours the sand again. */
  onPour?: () => void;
  accent?: string;
  className?: string;
  children: ReactNode;
}

/** Moves the soft light inside the button under the pointer. One listener serves every button in the card. */
function light(e: PointerEvent<HTMLElement>) {
  const b = (e.target as Element).closest?.("button");
  if (!b || !e.currentTarget.contains(b)) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty("--mx", `${e.clientX - r.left}px`);
  b.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export function Card({ title, subtitle, icon, busy, control, onPour, accent, className = "", children }: CardProps) {
  return (
    <section className={`gx ${className}`} aria-label={title} style={accent ? ({ "--gx-accent": accent } as CSSProperties) : undefined} onPointerMove={light} onPointerDown={light}>
      <header className="gx-head">
        {icon === "dune" ? <Bubble busy={busy} /> : <Bubble icon={icon} busy={busy} />}
        <div className="gx-title"><h3>{title}</h3><p>{subtitle}</p></div>
        {control}
        {onPour && <IconButton label={`Pour ${title} again`} icon="undo" onClick={onPour} />}
      </header>
      {children}
    </section>
  );
}

/** An icon from the library. Its weight stays even at small sizes. */
export function Glyph({ name, size = 17 }: { name: IconName; size?: number }) {
  const [line, solid] = ICONS[name] as readonly [string, string?];
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={size < 13 ? 2.4 : 1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={line} />{solid && <path d={solid} fill="currentColor" stroke="none" />}</svg>;
}

export function IconButton({ label, icon, onClick }: { label: string; icon: IconName; onClick: () => void }) {
  return <button type="button" className="gx-iconbtn" aria-label={label} title={label} onClick={onClick}><Glyph name={icon} size={16} /></button>;
}

export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  const name = useId();
  const box = useRef<HTMLFieldSetElement>(null);
  const thumb = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const place = () => {
      const on = el.querySelector<HTMLElement>("label:has(:checked)");
      if (!on || !thumb.current) return;
      thumb.current.style.width = `${on.offsetWidth}px`;
      thumb.current.style.transform = `translateX(${on.offsetLeft}px)`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [value]);
  return (
    <fieldset ref={box} className="gx-seg" aria-label={label}>
      <i ref={thumb} aria-hidden />
      {options.map((o) => <label key={o}><input type="radio" name={name} checked={o === value} onChange={() => onChange(o)} />{o}</label>)}
    </fieldset>
  );
}

/** A small value in a box. `lit` marks the one that matters. */
export function Chip({ lit, children }: { lit?: boolean; children: ReactNode }) {
  return <span className={lit ? "gx-chip is-lit" : "gx-chip"}>{children}</span>;
}

/** Sets --tone on an element, for anything that should match a colour of sand. */
export const hue = (tone: Tone) => ({ "--tone": `var(--gx-t${tone})` }) as CSSProperties;

export interface Step { title: string; note?: string; state?: "done" | "now" | "next"; tone?: Tone; rows: { label: string; chips?: string[]; lit?: boolean }[] }

/** Steps on a line. Each opens to show what went into it. */
export function Trace({ steps, follow, open: shown }: { steps: Step[]; follow?: boolean; open?: number | null }) {
  const [picked, setPicked] = useState<Record<number, boolean>>({});
  const id = useId();
  return (
    <ol className="gx-trace">
      {steps.map((s, i) => {
        const state = s.state ?? "done";
        const open = shown === i || (picked[i] ?? (follow ? state === "now" || (i >= steps.length - 2 && state === "done") : true));
        return (
          <li key={s.title} data-state={state} style={s.tone ? hue(s.tone) : undefined}>
            <button type="button" aria-expanded={open} aria-controls={`${id}-${i}`} onClick={() => setPicked((p) => ({ ...p, [i]: !open }))}>
              <span className="gx-dot" aria-hidden>{state === "done" && <Glyph name="check" size={11} />}</span>
              <span>{s.title}</span>{s.note && <em>{s.note}</em>}<Glyph name="chevron-down" size={14} />
            </button>
            <div id={`${id}-${i}`} className="gx-fold" data-open={open} inert={!open}><ul>
              {s.rows.map((r) => <li key={r.label}><span>{r.label}</span>{r.chips?.map((c) => <Chip key={c} lit={r.lit}>{c}</Chip>)}</li>)}
            </ul></div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- axes ---------- */

/** Labels and hairlines for the vertical axis; `at` runs from 0 (top) to 1. */
export function YAxis({ ticks }: { ticks: { at: number; label: string; on?: boolean }[] }) {
  return <>{ticks.map((t) => <div key={t.label} className={t.on ? "gx-y is-on" : "gx-y"} aria-hidden style={{ top: `${t.at * 100}%` }}><span>{t.label}</span></div>)}</>;
}

interface RulerProps {
  label: string; min: number; max: number; step: number; value: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
  /** Number of tick gaps, and how often a tick is tall. */
  ticks: number; major: number;
  labels: { value: number; label: string }[];
}

/** Tick ruler with a value chip. A native range input does the work, so touch and arrow keys just work. */
export function Ruler({ label, min, max, step, value, onChange, format, ticks, major, labels }: RulerProps) {
  const at = (v: number) => ((v - min) / (max - min)) * 100;
  return (
    <div className="gx-ruler">
      <svg aria-hidden>{Array.from({ length: ticks + 1 }, (_, i) => {
        const x = `${(i / ticks) * 100}%`, tall = i % major === 0;
        return <line key={i} x1={x} x2={x} y1={0} y2={tall ? 12 : i % (major / 2) === 0 ? 9 : 5} className={tall ? "is-major" : undefined} />;
      })}</svg>
      {labels.map((l) => <span key={l.value} aria-hidden style={{ left: `${at(l.value)}%`, opacity: Math.abs(at(l.value) - at(value)) < 13 ? 0 : 1 }}>{l.label}</span>)}
      <input type="range" aria-label={label} aria-valuetext={format(value)} min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <b aria-hidden style={{ left: `${at(value)}%` }}>{format(value)}</b>
    </div>
  );
}

/** A reading on the plot: a hairline, a dot on the mark and a label that stays inside. */
export function Reading({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <div className="gx-reading" aria-hidden style={{ left: `${x * 100}%` }}>
      <i style={{ top: `${y * 100}%` }} />
      <b style={{ top: `calc(${y * 100}% - 42px)`, transform: `translateX(${x < 0.2 ? "-14px" : x > 0.8 ? "calc(-100% + 14px)" : "-50%"})` }}>{children}</b>
    </div>
  );
}

/* ---------- parts shared by the newer cards ---------- */

interface BarsProps {
  values: number[];
  /** The bars that matter, drawn solid. */
  lit?: number[];
  /** A colour of sand for each bar. Defaults to plain, with lit bars in the accent. */
  tone?: (i: number) => Tone;
  /** Bars grow both ways from the middle, like a voice. */
  mirror?: boolean;
  /** Top of the scale. Defaults to the largest value. */
  max?: number;
  grains?: number;
  /** Width of a bar as a share of its slot. */
  fill?: number;
  className?: string;
  height?: number;
  children?: ReactNode;
}
/** A row of bars poured in sand. Changing `values` slides the grains to their new places. */
export function Bars({ values, lit = [], tone, mirror, max, grains = 6000, fill = 0.62, className, height, children }: BarsProps) {
  // Rebuilt only when what it draws changes, so a new array with the same numbers leaves the sand alone.
  const key = JSON.stringify([values, lit, values.map((_, i) => tone?.(i) ?? -1), mirror, max, fill]);
  const layout = useMemo<Layout>(() => (w, h, put, count) => {
    const top = (max ?? Math.max(...values, 1)) * 1.04, step = w / values.length, each = Math.floor(count / values.length), wide = Math.max(2, Math.min(40, step * fill));
    return values.map((v, k) => {
      const on = lit.includes(k), t: Tone = tone ? tone(k) : on ? 1 : 0, tall = Math.max(2, (Math.min(v, top) / top) * (mirror ? h / 2 : h)), x = k * step + (step - wide) / 2, n = Math.round((each * tall) / (mirror ? h / 2 : h));
      for (let j = 0; j < n; j++) {
        const i = k * each + j, [a, b] = dice(i), y = mirror ? h / 2 + (b - 0.5) * 2 * tall : h - b * tall;
        put(i, x + a * (wide - 1.2), y, t, on || tone ? 0.55 + 0.45 * b : 0.28 + 0.34 * b);
      }
      return mirror ? undefined : { points: [x + 1, h - tall, x + wide - 1, h - tall], tone: t, width: 2, alpha: on ? 1 : 0.45 };
    }).filter((s): s is NonNullable<typeof s> => !!s);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Plot layout={layout} grains={grains} className={className} height={height}>{children}</Plot>;
}

/** One line in a list: something to lead with, a title and a note, and something at the end. Give it `onClick` to make it a button. */
export function Row({ lead, title, note, end, on, tone, onClick, label }: { lead?: ReactNode; title: ReactNode; note?: ReactNode; end?: ReactNode; on?: boolean; tone?: Tone; onClick?: () => void; label?: string }) {
  const body = <>{lead}<span className="gx-row-text"><b>{title}</b>{note && <small>{note}</small>}</span>{end}</>;
  return (
    <li className="gx-row" data-on={on} style={tone === undefined ? undefined : hue(tone)}>
      {onClick ? <button type="button" aria-pressed={on} aria-label={label} onClick={onClick}>{body}</button> : <div>{body}</div>}
    </li>
  );
}

/** A small status word in colour: 4 is fine, 2 needs a look, 5 went wrong, 1 is the accent. */
export function Tag({ tone = 0, icon, children }: { tone?: Tone; icon?: IconName; children: ReactNode }) {
  return <span className="gx-tag" style={hue(tone)}>{icon && <Glyph name={icon} size={12} />}{children}</span>;
}

/** Figures side by side, each with its label above. */
export function Stats({ items }: { items: { label: string; value: ReactNode; tone?: Tone }[] }) {
  return <dl className="gx-stats">{items.map((s) => <div key={s.label} style={s.tone === undefined ? undefined : hue(s.tone)}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>;
}

/** Parts of one whole on a bar, with a key under it. */
export function Meter({ parts, total, label }: { parts: { label: string; value: number; tone: Tone }[]; total: number; label: string }) {
  return (
    <div className="gx-meter2">
      <div role="img" aria-label={`${label}: ${parts.map((p) => `${p.label} ${Math.round((p.value / total) * 100)}%`).join(", ")}`}>
        {parts.map((p) => <i key={p.label} style={{ ...hue(p.tone), width: `${(p.value / total) * 100}%` }} />)}
      </div>
      <ul>{parts.map((p) => <li key={p.label} style={hue(p.tone)}><i />{p.label}</li>)}</ul>
    </div>
  );
}

/** A button that does the card's main job. `solid` is the one to press. */
export function Act({ children, onClick, solid, icon, disabled, label }: { children?: ReactNode; onClick?: () => void; solid?: boolean; icon?: IconName; disabled?: boolean; label?: string }) {
  return <button type="button" className="gx-act" data-tone={solid ? "solid" : undefined} disabled={disabled} aria-label={label} onClick={onClick}>{icon && <Glyph name={icon} size={15} />}{children && <span>{children}</span>}</button>;
}
