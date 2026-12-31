'use client';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

/** The inspector: hover to see a part, click to pick it, then hover others to see the distance. Esc lets go; arrow up picks the parent. */
type R = { x: number; y: number; w: number; h: number };
type Kind = 'icon' | 'icons' | 'row' | 'column' | 'grid' | 'text' | 'button' | 'slider' | 'field' | 'canvas' | 'box';
const BLUE = '#0d99ff', RED = '#f24822', PAD = 'rgb(52 199 89 / .22)', GAP = 'rgb(255 55 160 / .2)';
const rel = (el: Element, host: Element): R => { const a = el.getBoundingClientRect(), b = host.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };
const kOf = (origin: HTMLElement) => origin.getBoundingClientRect().width / (origin.offsetWidth || 1) || 1;
const px = (v: number) => { const r = Math.round(v * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1); };
const num = (s: string) => parseFloat(s) || 0;

/** The part a pointer is on. A path inside an icon picks the whole icon. */
export function pickable(t: EventTarget | null, root: Element): Element | null {
  let el = t instanceof Element ? t : null; if (!el || !root.contains(el)) return null;
  if (el === root || el.classList.contains('g-lib')) return root.querySelector('.gx') ?? el;
  const svg = el.closest('svg'); if (svg && root.contains(svg)) el = svg;
  return el;
}

export function kindOf(el: Element): Kind {
  const tag = el.tagName.toLowerCase(), s = getComputedStyle(el);
  if (tag === 'svg') return 'icon';
  if (tag === 'canvas') return 'canvas';
  if (tag === 'input' && (el as HTMLInputElement).type === 'range') return 'slider';
  if (['input', 'select', 'textarea'].includes(tag)) return 'field';
  if (tag === 'button' || el.getAttribute('role') === 'button' || (tag === 'label' && el.querySelector('input'))) return 'button';
  const kids = [...el.children];
  if (kids.length > 1 && kids.every((k) => k.tagName.toLowerCase() === 'svg' || (k.children.length === 1 && k.firstElementChild?.tagName.toLowerCase() === 'svg'))) return 'icons';
  if (s.display.includes('flex')) return s.flexDirection.startsWith('column') ? 'column' : 'row';
  if (s.display.includes('grid')) return 'grid';
  if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())) return 'text';
  return 'box';
}
const LABEL: Record<Kind, string> = { icon: 'Icon', icons: 'Icon group', row: 'Auto layout, row', column: 'Auto layout, column', grid: 'Grid', text: 'Text', button: 'Button', slider: 'Slider', field: 'Field', canvas: 'Sand canvas', box: 'Frame' };
export const nameOf = (el: Element) => LABEL[kindOf(el)];
const classOf = (el: Element) => [...el.classList].find((c) => c.startsWith('gx-'))?.slice(3) ?? '';

/** Lines from an inner box to the edges of the box around it. */
function inside(i: R, o: R) {
  const cx = i.x + i.w / 2, cy = i.y + i.h / 2;
  return [{ x: cx, y: o.y, w: 0, h: i.y - o.y }, { x: cx, y: i.y + i.h, w: 0, h: o.y + o.h - i.y - i.h }, { x: o.x, y: cy, w: i.x - o.x, h: 0 }, { x: i.x + i.w, y: cy, w: o.x + o.w - i.x - i.w, h: 0 }];
}
/** Lines across the gap between two boxes that do not hold each other. */
function apart(a: R, b: R) {
  const out: R[] = [], ys = [Math.max(a.y, b.y), Math.min(a.y + a.h, b.y + b.h)], xs = [Math.max(a.x, b.x), Math.min(a.x + a.w, b.x + b.w)];
  const my = ys[1] > ys[0] ? (ys[0] + ys[1]) / 2 : a.y + a.h / 2, mx = xs[1] > xs[0] ? (xs[0] + xs[1]) / 2 : a.x + a.w / 2;
  if (b.x >= a.x + a.w) out.push({ x: a.x + a.w, y: my, w: b.x - a.x - a.w, h: 0 }); else if (b.x + b.w <= a.x) out.push({ x: b.x + b.w, y: my, w: a.x - b.x - b.w, h: 0 });
  if (b.y >= a.y + a.h) out.push({ x: mx, y: a.y + a.h, w: 0, h: b.y - a.y - a.h }); else if (b.y + b.h <= a.y) out.push({ x: mx, y: b.y + b.h, w: 0, h: a.y - b.y - b.h });
  return out;
}
const holds = (o: R, i: R) => i.x >= o.x - 0.5 && i.y >= o.y - 0.5 && i.x + i.w <= o.x + o.w + 0.5 && i.y + i.h <= o.y + o.h + 0.5;

const Tag = ({ x, y, color, children, style }: { x: number; y: number; color: string; children: ReactNode; style?: CSSProperties }) => <span className="absolute z-10 rounded-[3px] px-1 py-px font-mono text-[10px] leading-[14px] whitespace-nowrap text-white tabular-nums" style={{ left: x, top: y, background: color, transform: 'translate(-50%, -50%)', ...style }}>{children}</span>;
function Line({ l, k }: { l: R; k: number }) {
  const len = l.w || l.h; if (len < 1) return null;
  const v = !l.w;
  return <><span className="absolute" style={{ left: l.x, top: l.y, width: l.w || 1, height: l.h || 1, background: RED }}><span className="absolute" style={v ? { left: -3, top: 0, width: 7, height: 1, background: RED } : { top: -3, left: 0, height: 7, width: 1, background: RED }} /><span className="absolute" style={v ? { left: -3, bottom: 0, width: 7, height: 1, background: RED } : { top: -3, right: 0, height: 7, width: 1, background: RED }} /></span><Tag x={l.x + l.w / 2 + (v ? 14 : 0)} y={l.y + l.h / 2 + (v ? 0 : -10)} color={RED} style={v ? { transform: 'translate(0, -50%)' } : undefined}>{px(len / k)}</Tag></>;
}

/** Ruler along one side of the card. Ticks every 10 px, numbers every 50, and the picked part's start and end in blue. */
function Ruler({ side, len, k, band, hover }: { side: 'top' | 'left'; len: number; k: number; band?: [number, number]; hover?: [number, number] }) {
  const top = side === 'top', step = 10 * k, marks: number[] = []; for (let v = 0; v * k <= len + 0.5; v += 50) marks.push(v);
  const box: CSSProperties = top ? { left: 0, top: -26, width: len, height: 18 } : { top: 0, left: -26, height: len, width: 18 };
  const ticks = `repeating-linear-gradient(${top ? '90deg' : '180deg'}, currentColor 0 1px, transparent 1px ${step}px)`;
  const at = (a: number, b: number, c: string, o: number) => <span className="absolute" style={top ? { left: a, width: b - a, top: 0, bottom: 0, background: c, opacity: o } : { top: a, height: b - a, left: 0, right: 0, background: c, opacity: o }} />;
  return (
    <div aria-hidden className="absolute overflow-visible rounded-[3px] bg-[#1e1e1e] text-white/35 select-none" style={box}>
      <span className="absolute" style={top ? { left: 0, right: 0, bottom: 0, height: 5, backgroundImage: ticks } : { top: 0, bottom: 0, right: 0, width: 5, backgroundImage: ticks }} />
      {hover && at(hover[0], hover[1], BLUE, 0.18)}{band && at(band[0], band[1], BLUE, 0.35)}
      {marks.map((v) => <span key={v} className="absolute font-mono text-[9px] leading-none text-white/55" style={top ? { left: v * k + 2, top: 2 } : { top: v * k + 2, left: 2, writingMode: 'vertical-rl' }}>{v}</span>)}
      {band && [band[0], band[1]].map((p, i) => <span key={i} className="absolute rounded-[2px] px-0.5 font-mono text-[9px] leading-[12px] text-white" style={{ background: BLUE, ...(top ? { left: p, top: 3, transform: `translateX(${i ? '0' : '-100%'})` } : { top: p, left: 2, writingMode: 'vertical-rl', transform: `translateY(${i ? '0' : '-100%'})` }) }}>{px(p / k)}</span>)}
    </div>
  );
}

export function Inspector({ host, area, picked, setPicked }: { host: HTMLElement; area: HTMLElement; picked: Element | null; setPicked: (e: Element | null) => void }) {
  const root = area, origin = area;
  const [hover, setHover] = useState<Element | null>(null), [, tick] = useState(0);
  useEffect(() => {
    const move = (e: PointerEvent) => setHover(pickable(e.target, root)), out = () => setHover(null);
    const stop = (e: Event) => { if (root.contains(e.target as Node)) { e.preventDefault(); e.stopPropagation(); } };
    const click = (e: MouseEvent) => { stop(e); setPicked(pickable(e.target, root)); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setPicked(null); if (e.key === 'ArrowUp' && picked && picked.parentElement && root.contains(picked.parentElement)) { e.preventDefault(); setPicked(picked.parentElement); } if (e.key === 'ArrowDown' && picked?.firstElementChild) { e.preventDefault(); setPicked(picked.firstElementChild); } };
    root.addEventListener('pointermove', move); root.addEventListener('pointerleave', out);
    for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup'] as const) root.addEventListener(t, stop, true);
    root.addEventListener('click', click, true); addEventListener('keydown', key);
    const t = setInterval(() => tick((n) => n + 1), 120);
    return () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', out); for (const t2 of ['pointerdown', 'pointerup', 'mousedown', 'mouseup'] as const) root.removeEventListener(t2, stop, true); root.removeEventListener('click', click, true); removeEventListener('keydown', key); clearInterval(t); };
  }, [root, picked, setPicked]);
  if (!root.isConnected) return null;
  const k = kOf(origin), o = rel(origin, host), p = picked?.isConnected ? rel(picked, host) : null, h = hover && hover !== picked ? rel(hover, host) : null;
  let lines: R[] = [];
  if (p) {
    const parent = picked!.parentElement && root.contains(picked!.parentElement) && picked !== root ? rel(picked!.parentElement, host) : o;
    lines = !h ? inside(p, parent) : holds(h, p) ? inside(p, h) : holds(p, h) ? inside(h, p) : apart(p, h);
  }
  const pad = p && picked instanceof HTMLElement ? getComputedStyle(picked) : null, gaps: R[] = [];
  if (pad && /flex|grid/.test(pad.display)) { const kids = [...picked!.children].filter((c) => (c as HTMLElement).offsetParent !== null).map((c) => rel(c, host)); const col = pad.flexDirection.startsWith('column'); for (let i = 1; i < kids.length; i++) { const a = kids[i - 1], b = kids[i]; if (col || (pad.display.includes('grid') && b.y >= a.y + a.h)) { if (b.y > a.y + a.h) gaps.push({ x: Math.min(a.x, b.x), y: a.y + a.h, w: Math.max(a.w, b.w), h: b.y - a.y - a.h }); } else if (b.x > a.x + a.w) gaps.push({ x: a.x + a.w, y: Math.min(a.y, b.y), w: b.x - a.x - a.w, h: Math.max(a.h, b.h) }); } }
  const pads = pad ? [num(pad.paddingTop), num(pad.paddingRight), num(pad.paddingBottom), num(pad.paddingLeft)].map((v) => v * k) : [0, 0, 0, 0];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-visible">
      <div className="absolute" style={{ left: o.x, top: Math.min(0, o.y) }}><Ruler side="top" len={o.w} k={k} band={p ? [p.x - o.x, p.x - o.x + p.w] : undefined} hover={h ? [h.x - o.x, h.x - o.x + h.w] : undefined} /></div>
      <div className="absolute" style={{ left: Math.min(0, o.x), top: o.y }}><Ruler side="left" len={o.h} k={k} band={p ? [p.y - o.y, p.y - o.y + p.h] : undefined} hover={h ? [h.y - o.y, h.y - o.y + h.h] : undefined} /></div>
      {h && <div className="absolute" style={{ left: h.x, top: h.y, width: h.w, height: h.h, outline: `1px dashed ${BLUE}` }}><span className="absolute -top-[18px] left-0 rounded-[3px] px-1 font-mono text-[10px] leading-[14px] whitespace-nowrap text-white" style={{ background: BLUE }}>{nameOf(hover!)}</span></div>}
      {p && <>
        {pads[0] > 0 && <span className="absolute" style={{ left: p.x, top: p.y, width: p.w, height: pads[0], background: PAD }} />}
        {pads[2] > 0 && <span className="absolute" style={{ left: p.x, top: p.y + p.h - pads[2], width: p.w, height: pads[2], background: PAD }} />}
        {pads[3] > 0 && <span className="absolute" style={{ left: p.x, top: p.y + pads[0], width: pads[3], height: p.h - pads[0] - pads[2], background: PAD }} />}
        {pads[1] > 0 && <span className="absolute" style={{ left: p.x + p.w - pads[1], top: p.y + pads[0], width: pads[1], height: p.h - pads[0] - pads[2], background: PAD }} />}
        {!h && pads.map((v, i) => v >= 8 && <Tag key={i} color="#248a3d" x={[p.x + p.w / 2, p.x + p.w - v / 2, p.x + p.w / 2, p.x + v / 2][i]} y={[p.y + v / 2, p.y + p.h / 2, p.y + p.h - v / 2, p.y + p.h / 2][i]}>{px(v / k)}</Tag>)}
        {gaps.map((g, i) => <span key={i} className="absolute" style={{ left: g.x, top: g.y, width: g.w, height: g.h, background: GAP }}>{!h && Math.max(g.w, g.h) >= 6 && <Tag x={g.w / 2} y={g.h / 2} color="#c8177c">{px(Math.min(g.w, g.h) / k)}</Tag>}</span>)}
        <div className="absolute" style={{ left: p.x, top: p.y, width: p.w, height: p.h, outline: `1px solid ${BLUE}` }}>
          {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => <span key={i} className="absolute size-[7px] border bg-white" style={{ borderColor: BLUE, left: `calc(${a * 100}% - 3.5px)`, top: `calc(${b * 100}% - 3.5px)` }} />)}
          <span className="absolute -top-[18px] left-0 rounded-[3px] px-1 font-mono text-[10px] leading-[14px] whitespace-nowrap text-white" style={{ background: BLUE }}>{nameOf(picked!)}{classOf(picked!) && ` .${classOf(picked!)}`}</span>
        </div>
        <Tag x={p.x + p.w / 2} y={p.y + p.h + 13} color={BLUE}>{px(p.w / k)} × {px(p.h / k)}</Tag>
        {lines.map((l, i) => <Line key={i} l={l} k={k} />)}
      </>}
    </div>
  );
}

const hex = (c: string) => { const m = c.match(/[\d.]+/g); if (!m || c === 'rgba(0, 0, 0, 0)' || c === 'transparent') return ''; const [r, g, b, a = '1'] = m; const h = '#' + [r, g, b].map((v) => Math.round(+v).toString(16).padStart(2, '0')).join(''); return +a < 1 ? `${h} ${Math.round(+a * 100)}%` : h; };
/** What the panel shows about the picked part, read from the browser as drawn. */
export function describe(el: Element, origin: HTMLElement) {
  const s = getComputedStyle(el), k = kOf(origin), r = rel(el, origin), kind = kindOf(el), sides = (p: string) => ['Top', 'Right', 'Bottom', 'Left'].map((d) => px(num(s.getPropertyValue(`${p}-${d.toLowerCase()}${p === 'border' ? '-width' : ''}`)))), radius = ['top-left', 'top-right', 'bottom-right', 'bottom-left'].map((c) => px(num(s.getPropertyValue(`border-${c}-radius`))));
  const text = kind === 'text' || kind === 'button' || [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim());
  return {
    kind, name: LABEL[kind], cls: classOf(el), tag: el.tagName.toLowerCase(),
    w: px(r.w / k), h: px(r.h / k), x: px(r.x / k), y: px(r.y / k),
    padding: sides('padding'), margin: sides('margin'), border: sides('border'), radius,
    layout: /flex|grid/.test(s.display) ? { mode: s.display.includes('grid') ? 'Grid' : s.flexDirection.startsWith('column') ? 'Vertical' : 'Horizontal', gap: s.rowGap === s.columnGap ? px(num(s.columnGap) || 0) : `${px(num(s.rowGap))} / ${px(num(s.columnGap))}`, align: s.alignItems, justify: s.justifyContent, children: el.children.length } : null,
    type: text ? { font: s.fontFamily.split(',')[0].replace(/["']/g, ''), size: px(num(s.fontSize)), weight: s.fontWeight, line: s.lineHeight === 'normal' ? 'Auto' : px(num(s.lineHeight)), color: hex(s.color) } : null,
    icon: kind === 'icon' ? { stroke: el.querySelector('[stroke-width]')?.getAttribute('stroke-width') ?? s.strokeWidth } : null,
    fill: hex(s.backgroundColor), stroke: num(s.borderTopWidth) ? hex(s.borderTopColor) : '', opacity: s.opacity === '1' ? '' : `${Math.round(+s.opacity * 100)}%`,
    css: [`width: ${px(r.w / k)}px;`, `height: ${px(r.h / k)}px;`, ...(s.padding !== '0px' ? [`padding: ${s.padding};`] : []), ...(radius.some((v) => v !== '0') ? [`border-radius: ${s.borderRadius};`] : []), ...(/flex|grid/.test(s.display) ? [`display: ${s.display};`, ...(s.display.includes('flex') ? [`flex-direction: ${s.flexDirection};`] : []), `gap: ${s.gap};`, `align-items: ${s.alignItems};`] : []), ...(text ? [`font-size: ${s.fontSize};`, `font-weight: ${s.fontWeight};`, `line-height: ${s.lineHeight};`] : [])].join('\n'),
  };
}
export type Described = ReturnType<typeof describe>;
export const crumbs = (el: Element, root: Element) => { const l: Element[] = []; for (let e: Element | null = el; e && root.contains(e); e = e.parentElement) { l.unshift(e); if (e === root) break; } return l; };
