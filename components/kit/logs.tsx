'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { I } from '../ui';

type Lv = 'error' | 'warn' | 'info' | 'debug';
type Line = { id: number; t: string; lv: Lv; msg: string; f: Record<string, string> };
const POOL: [Lv, string, Record<string, string>][] = [
  ['info', 'POST /checkout 200 in 184 ms', { route: '/checkout', status: '200', user: 'u_4821' }],
  ['debug', 'cache hit cart:u_7710', { key: 'cart:u_7710', ttl: '300s' }],
  ['warn', 'slow query orders.by_user took 1,212 ms', { table: 'orders', rows: '48,210', index: 'none' }],
  ['info', 'payment authorised for order 91820', { order: '91820', amount: '€64.00', psp: 'stripe' }],
  ['error', 'timeout calling inventory after 2,000 ms', { upstream: 'inventory', attempt: '2 of 3', trace: 'tr_9f21' }],
  ['info', 'GET /cart 200 in 41 ms', { route: '/cart', status: '200' }],
  ['warn', 'retrying webhook delivery to partner', { partner: 'shipfast', attempt: '3' }],
  ['debug', 'feature flag new-tax-calc is off', { flag: 'new-tax-calc', rollout: '10%' }],
];
const LV: Record<Lv, string> = { error: 'Error', warn: 'Warn', info: 'Info', debug: 'Debug' };
const clock = (s: number) => { const h = 9 + Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };
const make = (i: number): Line => { const [lv, msg, f] = POOL[(i * 5 + (i >> 2)) % POOL.length]; return { id: i, t: clock(2460 + i * 3), lv, msg, f }; };
const mark = (s: string, q: string): ReactNode => { if (!q) return s; const i = s.toLowerCase().indexOf(q.toLowerCase()); return i < 0 ? s : <>{s.slice(0, i)}<mark>{s.slice(i, i + q.length)}</mark>{s.slice(i + q.length)}</>; };

/** Live log tail for one service: filter by level, search, pause, and open a line to see its fields. */
export function LogStreamDemo() {
  const [lines, setLines] = useState(() => Array.from({ length: 14 }, (_, i) => make(i))), [live, setLive] = useState(true), [q, setQ] = useState(''), [open, setOpen] = useState<number | null>(null);
  const [lv, setLv] = useState<Record<Lv, boolean>>({ error: true, warn: true, info: true, debug: false }), [unseen, setUnseen] = useState(0), box = useRef<HTMLDivElement>(null), stick = useRef(true), n = useRef(14);
  useEffect(() => { if (!live) return; const t = setInterval(() => { const l = make(n.current++); setLines((x) => [...x.slice(-80), l]); if (!stick.current) setUnseen((u) => u + 1); }, 1100); return () => clearInterval(t); }, [live]);
  useEffect(() => { const b = box.current; if (b && stick.current) b.scrollTop = b.scrollHeight; }, [lines, lv, q]);
  const shown = lines.filter((l) => lv[l.lv] && (!q || (l.msg + JSON.stringify(l.f)).toLowerCase().includes(q.toLowerCase())));
  const count = (k: Lv) => lines.filter((l) => l.lv === k).length;
  const jump = () => { const b = box.current; if (b) b.scrollTop = b.scrollHeight; stick.current = true; setUnseen(0); };
  return <div className="x-card x-logs">
    <header className="x-head">
      <span className="x-title"><I n="terminal" size={14} /><b>checkout-api</b><span className="x-pill" data-tone="mute">production</span></span>
      <button type="button" className="x-btn" data-live={live} onClick={() => { setLive(!live); }}>{live ? <><span className="x-livedot" />Live</> : <><I n="play" size={11} style="fill" color="currentColor" />Resume</>}</button>
    </header>
    <div className="x-levels" role="group" aria-label="Levels">{(Object.keys(LV) as Lv[]).map((k) => <button type="button" key={k} className="x-lv" data-lv={k} aria-pressed={lv[k]} onClick={() => setLv((s) => ({ ...s, [k]: !s[k] }))}><i />{LV[k]}<small>{count(k)}</small></button>)}<label className="x-search x-search-sm"><I n="search" size={13} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search logs" /></label></div>
    <div className="x-logbox" ref={box} onScroll={(e) => { const b = e.currentTarget; stick.current = b.scrollHeight - b.scrollTop - b.clientHeight < 24; if (stick.current) setUnseen(0); }}>
      {shown.map((l) => { const o = open === l.id; return <div key={l.id} className="x-log" data-lv={l.lv} data-open={o}>
        <button type="button" className="x-log-r" aria-expanded={o} onClick={() => setOpen(o ? null : l.id)}><time>{l.t}</time><span className="x-log-lv">{LV[l.lv]}</span><span className="x-log-m">{mark(l.msg, q)}</span></button>
        {o && <div className="x-log-f k-in">{Object.entries(l.f).map(([k, v]) => <span key={k}><small>{k}</small><code>{mark(v, q)}</code></span>)}
          <span className="x-log-a">{l.f.trace && <button type="button" className="x-link2">Open trace {l.f.trace}</button>}<button type="button" className="x-link2" onClick={() => navigator.clipboard?.writeText(JSON.stringify({ time: l.t, level: l.lv, msg: l.msg, ...l.f })).catch(() => {})}>Copy as JSON</button></span></div>}
      </div>; })}
      {!shown.length && <p className="x-empty">No lines match these filters.</p>}
    </div>
    {unseen > 0 && <button type="button" className="x-newpill k-pop" onClick={jump}><I n="arrow-down" size={12} />{unseen} new line{unseen > 1 ? 's' : ''}</button>}
    <footer className="x-foot x-foot-sm"><span>{shown.length} of {lines.length} lines</span><span>{live ? 'Streaming' : 'Paused'}</span></footer>
  </div>;
}
