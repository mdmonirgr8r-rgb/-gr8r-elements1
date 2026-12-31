'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { I } from '../ui';
import { AgentOrb, Avatar } from './avatar';
import { PEOPLE } from './people';

/* ---------- Spending limit ---------- */
const MAX = 1000, STEP = 10;
/** 73 bills from the last quarter, as amounts in dollars. Most are small, a few are large. */
const BILLS = Array.from({ length: 73 }, (_, i) => { const u = ((i * 47) % 73 + .5) / 73, w = ((i * 29) % 73 + .5) / 73; return Math.min(990, Math.round(Math.exp(5.1 + .75 * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w)) / 5) * 5); });
const BINS = 40, bins = Array.from({ length: BINS }, (_, b) => BILLS.filter((v) => Math.min(BINS - 1, Math.floor((v / MAX) * BINS)) === b).length);
const PEAK = Math.max(...bins);
const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

export function SpendLimitDemo() {
  const [v, setV] = useState(240), track = useRef<HTMLDivElement>(null), raf = useRef(0), drag = useRef(false);
  const alone = BILLS.filter((b) => b <= v).length;
  const set = (x: number) => setV(Math.min(MAX, Math.max(0, Math.round(x / STEP) * STEP)));
  const fromPointer = (cx: number) => { const r = track.current!.getBoundingClientRect(); set(((cx - r.left) / r.width) * MAX); };
  const tween = (to: number) => { cancelAnimationFrame(raf.current); const from = v, t0 = performance.now(); const f = (t: number) => { const p = Math.min(1, (t - t0) / 480), e = 1 - Math.pow(1 - p, 4); setV(Math.round(from + (to - from) * e)); if (p < 1) raf.current = requestAnimationFrame(f); }; raf.current = requestAnimationFrame(f); };
  const pct = (v / MAX) * 100;
  return <div className="k-pol">
    <div className="k-pol-card">
      <header className="k-pol-head"><h4>How much can Scout spend without asking?</h4><b className="k-pol-val">{usd(v)}</b></header>
      <div ref={track} className="k-hist" role="slider" tabIndex={0} aria-label="Spending limit" aria-valuemin={0} aria-valuemax={MAX} aria-valuenow={v} aria-valuetext={`${usd(v)}, ${alone} of ${BILLS.length} bills`}
        onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); cancelAnimationFrame(raf.current); fromPointer(e.clientX); }} onPointerMove={(e) => drag.current && fromPointer(e.clientX)} onPointerUp={() => { drag.current = false; }}
        onKeyDown={(e) => { const s = e.shiftKey ? 100 : STEP; if (/Right|Up/.test(e.key)) { e.preventDefault(); set(v + s); } if (/Left|Down/.test(e.key)) { e.preventDefault(); set(v - s); } }}>
        <div className="k-hist-bars" aria-hidden>{bins.map((n, i) => <i key={i} data-in={(i + .5) / BINS * MAX <= v} style={{ height: n ? `${18 + (n / PEAK) * 82}%` : 3 }} />)}</div>
        <span className="k-hist-handle" style={{ left: `${pct}%` }} aria-hidden><span /></span>
      </div>
      <div className="k-hist-axis" aria-hidden><span>$0</span><span>$500</span><span>$1,000</span></div>
      <p className="k-pol-note"><b>{alone}</b> of {BILLS.length} bills from last quarter would be paid on their own. The other {BILLS.length - alone} come to you first.</p>
    </div>
    <footer className="k-pol-foot"><AgentOrb size={18} state="idle" /><span className="k-ft">Most of your bills are under $400</span><button className="k-btn k-btn-soft k-press" data-size="sm" disabled={v === 400} onClick={() => tween(400)}>Use $400</button></footer>
  </div>;
}

/* ---------- Sending hours ---------- */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const grid = (f: (d: number, h: number) => boolean) => DAYS.map((_, d) => Array.from({ length: 24 }, (_, h) => f(d, h)));
const PRESETS: [string, (d: number, h: number) => boolean][] = [['Office hours', (d, h) => d < 5 && h >= 9 && h < 17], ['Every day', (_, h) => h >= 8 && h < 20], ['Mornings', (d, h) => d < 6 && h >= 7 && h < 12]];
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

export function SendHoursDemo() {
  const [g, setG] = useState(() => grid(PRESETS[0][1])), paint = useRef<boolean | null>(null);
  useEffect(() => { const up = () => { paint.current = null; }; addEventListener('pointerup', up); return () => removeEventListener('pointerup', up); }, []);
  const hours = g.flat().filter(Boolean).length, preset = PRESETS.findIndex(([, f]) => g.every((r, d) => r.every((c, h) => c === f(d, h))));
  const hit = (d: number, h: number, on: boolean) => setG((x) => x.map((r, i) => (i === d ? r.map((c, j) => (j === h ? on : c)) : r)));
  const summary = useMemo(() => { if (!hours) return 'Never'; const days = g.map((r) => r.findIndex(Boolean)).filter((x) => x >= 0).length; return `${hours} hours across ${days} day${days === 1 ? '' : 's'}`; }, [g, hours]);
  return <div className="k-pol">
    <div className="k-pol-card">
      <header className="k-pol-head"><h4>When can Scout email customers?</h4><span className="k-pol-sub">{summary}</span></header>
      <div className="k-week" role="grid" aria-label="Sending hours, drag to paint" onPointerLeave={() => { paint.current = null; }}>
        {DAYS.map((day, d) => <div key={day} role="row" className="k-week-row"><span role="rowheader">{day}</span>
          {g[d].map((on, h) => <button key={h} role="gridcell" aria-label={`${day} ${hh(h)}`} aria-pressed={on} data-on={on}
            onPointerDown={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); paint.current = !on; hit(d, h, !on); }}
            onPointerEnter={() => paint.current !== null && hit(d, h, paint.current)} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hit(d, h, !on); } }} />)}</div>)}
        <div className="k-week-axis" aria-hidden><span />{[0, 6, 12, 18].map((h) => <span key={h}>{hh(h)}</span>)}</div>
      </div>
      <div className="k-pol-chips">{PRESETS.map(([n, f], i) => <button key={n} className="k-pchip k-press" aria-pressed={preset === i} onClick={() => setG(grid(f))}>{n}</button>)}<button className="k-pchip k-press" onClick={() => setG(grid(() => false))} disabled={!hours}>Clear</button></div>
    </div>
    <footer className="k-pol-foot"><I n="clock" size={15} /><span className="k-ft">Emails written outside these hours wait in Drafts, in each customer's time zone</span></footer>
  </div>;
}

/* ---------- Review chain ---------- */
type Tier = { id: number; when: string; people: string[]; all: boolean };
const START: Tier[] = [{ id: 1, when: 'Under $500', people: [], all: false }, { id: 2, when: '$500 to $5,000', people: ['Lena Ortiz'], all: false }, { id: 3, when: 'Over $5,000', people: ['Lena Ortiz', 'Peter Hale'], all: true }];

function Picker({ taken, onPick, onClose }: { taken: string[]; onPick: (n: string) => void; onClose: () => void }) {
  const [q, setQ] = useState(''), box = useRef<HTMLDivElement>(null);
  useEffect(() => { const f = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) onClose(); }; addEventListener('pointerdown', f); return () => removeEventListener('pointerdown', f); }, [onClose]);
  const list = PEOPLE.filter((p) => !taken.includes(p.name) && `${p.name} ${p.role}`.toLowerCase().includes(q.toLowerCase())).slice(0, 4);
  return <div className="k-picker" ref={box} role="dialog" aria-label="Add a reviewer" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
    <label className="k-picker-q"><I n="search" size={14} /><input autoFocus placeholder="Find a person" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Find a person" /></label>
    {list.length ? list.map((p) => <button key={p.name} className="k-picker-row" onClick={() => onPick(p.name)}><Avatar name={p.name} size={26} /><span><b>{p.name}</b><small>{p.role}</small></span></button>) : <p className="k-picker-none">No one by that name</p>}
  </div>;
}

export function ReviewChainDemo() {
  const [tiers, setTiers] = useState(START), [open, setOpen] = useState(-1);
  const edit = (id: number, f: (t: Tier) => Tier) => setTiers((x) => x.map((t) => (t.id === id ? f(t) : t)));
  const reviewers = new Set(tiers.flatMap((t) => t.people)).size;
  return <div className="k-pol">
    <div className="k-pol-card">
      <header className="k-pol-head"><h4>Who checks Scout's payments?</h4><span className="k-pol-sub">{reviewers} reviewer{reviewers === 1 ? '' : 's'}</span></header>
      <ol className="k-chain">{tiers.map((t) => <li key={t.id} className="k-tier">
        <span className="k-tier-when">{t.when}</span>
        <div className="k-tier-who">
          {t.people.length === 0 ? <span className="k-tier-alone"><AgentOrb size={22} state="working" />Scout pays alone</span>
            : t.people.map((n) => <span key={n} className="k-rev k-pop"><Avatar name={n} size={24} /><span>{n.split(' ')[0]}</span><button aria-label={`Remove ${n}`} onClick={() => edit(t.id, (x) => ({ ...x, people: x.people.filter((p) => p !== n) }))}><I n="close" size={10} stroke={2.6} /></button></span>)}
          <span style={{ position: 'relative' }}><button className="k-rev-add k-press" aria-label={`Add a reviewer for ${t.when}`} aria-expanded={open === t.id} onClick={() => setOpen(open === t.id ? -1 : t.id)}><I n="plus" size={13} stroke={2.2} /></button>
            {open === t.id && <Picker taken={t.people} onClose={() => setOpen(-1)} onPick={(n) => { edit(t.id, (x) => ({ ...x, people: [...x.people, n] })); setOpen(-1); }} />}</span>
        </div>
        {t.people.length > 1 && <button className="k-tier-rule k-press" onClick={() => edit(t.id, (x) => ({ ...x, all: !x.all }))} aria-label={`Change rule, now ${t.all ? 'everyone approves' : 'any one approves'}`}>{t.all ? 'Everyone' : 'Any one'}<I n="chevron-down" size={12} stroke={2} /></button>}
      </li>)}</ol>
    </div>
    <footer className="k-pol-foot"><I n="bell" size={15} /><span className="k-ft">Reviewers get a note in Slack and have 24 hours before Scout asks again</span></footer>
  </div>;
}
