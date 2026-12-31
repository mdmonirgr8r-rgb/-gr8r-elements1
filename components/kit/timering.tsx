'use client';
import { useRef, useState } from 'react';
import { I } from '../ui';
import { Avatar, toneOf } from './avatar';

const TEAM = [
  { name: 'Lena Ortiz', city: 'Lisbon', tz: 0 }, { name: 'Iris Lind', city: 'Stockholm', tz: 1 }, { name: 'Omar Haddad', city: 'Dubai', tz: 4 }, { name: 'Nadia Rahman', city: 'Dhaka', tz: 6 },
  { name: 'Kai Santos', city: 'São Paulo', tz: -3 }, { name: 'Daniel Weiss', city: 'New York', tz: -5 }, { name: 'Sofia Reyes', city: 'Mexico City', tz: -6 },
];
const C = 130, R0 = 112, GAP = 11.5, START = 9, END = 17;
const wrap = (h: number) => ((h % 24) + 24) % 24;
const ang = (h: number) => (h / 24) * 2 * Math.PI - Math.PI / 2;
const r2 = (v: number) => Math.round(v * 100) / 100;
const pt = (h: number, r: number) => [r2(C + r * Math.cos(ang(h))), r2(C + r * Math.sin(ang(h)))] as const;
const arc = (a: number, b: number, r: number) => { const [x1, y1] = pt(a, r), [x2, y2] = pt(b, r); return `M${x1} ${y1}A${r} ${r} 0 ${wrap(b - a) > 12 ? 1 : 0} 1 ${x2} ${y2}`; };
const local = (utc: number, tz: number) => wrap(utc + tz);
const working = (utc: number, tz: number) => { const l = local(utc, tz); return l >= START && l < END; };
const clock = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const count = (t: number) => TEAM.filter((p) => working(t, p.tz)).length;

/** Each ring is one person's working day on a 24 hour clock. Turn the hand to see who is around. */
export function TimeRingDemo() {
  const [t, setT] = useState(20), svg = useRef<SVGSVGElement>(null), drag = useRef(false), raf = useRef(0);
  const set = (cx: number, cy: number) => { const b = svg.current!.getBoundingClientRect(), x = cx - b.left - b.width / 2, y = cy - b.top - b.height / 2; cancelAnimationFrame(raf.current); setT(wrap(Math.round(((Math.atan2(y, x) + Math.PI / 2) / (2 * Math.PI)) * 24 * 4) / 4)); };
  const best = () => { let bt = t, bn = -1; for (let h = 0; h < 24; h += .5) { const n = count(h); if (n > bn) { bn = n; bt = h; } } const from = t, d = ((bt - from + 36) % 24) - 12, t0 = performance.now(); const f = (now: number) => { const p = Math.min(1, (now - t0) / 700), e = 1 - Math.pow(1 - p, 4); setT(wrap(from + d * e)); if (p < 1) raf.current = requestAnimationFrame(f); }; raf.current = requestAnimationFrame(f); };
  const n = count(t), [hx, hy] = pt(t, R0 + 16), [lx, ly] = pt(t, R0 - (TEAM.length - 1) * GAP + 7);
  return <div className="k-ring">
    <div className="k-ring-dial">
      <svg ref={svg} viewBox="-18 -18 296 296" role="slider" tabIndex={0} aria-label="Meeting time in UTC" aria-valuemin={0} aria-valuemax={24} aria-valuenow={t} aria-valuetext={`${clock(t)} UTC, ${n} of ${TEAM.length} working`}
        onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); set(e.clientX, e.clientY); }} onPointerMove={(e) => drag.current && set(e.clientX, e.clientY)} onPointerUp={() => { drag.current = false; }}
        onKeyDown={(e) => { if (/Right|Up/.test(e.key)) { e.preventDefault(); setT(wrap(t + (e.shiftKey ? 1 : .25))); } if (/Left|Down/.test(e.key)) { e.preventDefault(); setT(wrap(t - (e.shiftKey ? 1 : .25))); } }}>
        {Array.from({ length: 24 }, (_, h) => { const [a, b] = pt(h, R0 + 9), [c2, d] = pt(h, R0 + (h % 6 ? 12 : 15)); return <line key={h} x1={a} y1={b} x2={c2} y2={d} stroke={h % 6 ? '#d4d4d8' : '#a1a1a6'} strokeWidth={h % 6 ? 1 : 1.5} strokeLinecap="round" />; })}
        {[0, 6, 12, 18].map((h) => { const [x, y] = pt(h, R0 + 25); return <text key={h} x={x} y={y + 3.5} textAnchor="middle" className="k-ring-lbl">{String(h).padStart(2, '0')}</text>; })}
        {TEAM.map((p, i) => { const r = R0 - i * GAP, s = wrap(START - p.tz), on = working(t, p.tz), [ax, ay] = pt(s, r); return <g key={p.name} opacity={on ? 1 : .42} style={{ transition: 'opacity 240ms' }}>
          <circle cx={C} cy={C} r={r} fill="none" stroke="#f0f0f2" strokeWidth="6" />
          <path d={arc(s, s + (END - START), r)} fill="none" stroke={toneOf(p.name)[1]} strokeWidth="6" strokeLinecap="round" />
          <circle cx={ax} cy={ay} r="2" fill="#fff" /></g>; })}
        <line x1={lx} y1={ly} x2={hx} y2={hy} stroke="#000" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r="8" fill="#fff" stroke="#000" strokeWidth="1.5" className="k-ring-knob" />
      </svg>
      <div className="k-ring-mid" aria-hidden><b>{clock(t)}</b><small>UTC</small></div>
    </div>
    <div className="k-ring-side">
      <header><b>{n} of {TEAM.length} working</b><small>{n === TEAM.length ? 'Everyone is around' : n >= 4 ? 'A good time to meet' : 'Most people are away'}</small></header>
      <ul className="k-ring-list">{TEAM.map((p) => { const on = working(t, p.tz), l = local(t, p.tz), night = l < 7 || l >= 22; return <li key={p.name} data-on={on}>
        <i className="k-ring-key" style={{ background: toneOf(p.name)[1] }} /><Avatar name={p.name} size={26} /><span className="k-ring-who"><b>{p.name.split(' ')[0]}</b><small>{p.city}</small></span>
        <span className="k-ring-time"><I n={night ? 'moon' : 'sun'} size={12} />{clock(l)}</span></li>; })}</ul>
      <button className="k-btn k-btn-soft k-press" data-size="sm" onClick={best} disabled={n === Math.max(...Array.from({ length: 48 }, (_, h) => count(h / 2)))}><I n="ai-sparkle" size={13} style="fill" color="currentColor" />Find the best hour</button>
    </div>
  </div>;
}
