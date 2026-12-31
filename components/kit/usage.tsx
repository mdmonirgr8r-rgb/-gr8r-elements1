'use client';
import { useMemo, useState } from 'react';
import { I } from '../ui';

const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const series = (n: number, seed: number) => Array.from({ length: n }, (_, i) => { const d = (i + seed) % 7, wk = d > 4 ? .35 : 1; return Math.round((180 + 140 * Math.sin(i * 1.3 + seed) ** 2 + 90 * ((i * 37 + seed * 11) % 7) / 7) * wk * (1 + i / n * .5)); });
const PRICE = 3 / 1000; // dollars per thousand tokens
const CTX = [['System', 4, '#0d0d0f'], ['Files', 38, '#fe370b'], ['Chat', 61, '#ff9a73'], ['Free', 97, '#ececee']] as const;

/** Spend you can read at a glance and scrub by hand, with the context window it came out of. */
export function UsageDemo() {
  const [range, setRange] = useState<7 | 14>(14), [hover, setHover] = useState(-1);
  const data = useMemo(() => series(range, 3), [range]), max = Math.max(...data), total = data.reduce((a, b) => a + b, 0), last = hover >= 0 ? hover : data.length - 1;
  const date = (i: number) => { const d = new Date(2026, 11, 31 - (data.length - 1 - i)); return `${DAY[(d.getDay() + 6) % 7]} ${d.getDate()} Dec`; };
  const used = CTX.slice(0, 3).reduce((a, c) => a + c[1], 0);
  return <div className="k-usage">
    <header className="k-u-head"><div><small>Tokens this {range === 7 ? 'week' : 'fortnight'}</small><b>{(total / 1000).toFixed(1)}M</b><span className="k-u-delta"><I n="trending-up" size={13} stroke={2} />12% on last {range === 7 ? 'week' : 'fortnight'}</span></div>
      <div className="k-seg k-seg-sm" role="radiogroup" aria-label="Range"><span className="k-seg-thumb" style={{ transform: range === 14 ? 'translateX(100%)' : 'none' }} />{([7, 14] as const).map((r) => <button key={r} role="radio" aria-checked={range === r} onClick={() => { setRange(r); setHover(-1); }}>{r} days</button>)}</div></header>
    <div className="k-bars" role="img" aria-label={`Daily tokens over ${range} days, peak ${max}k`} onPointerLeave={() => setHover(-1)}>
      {data.map((v, i) => <div key={`${range}-${i}`} className="k-bar-col" data-on={i === last} data-dim={hover >= 0 && i !== hover} onPointerEnter={() => setHover(i)}>
        <i style={{ height: `${(v / max) * 100}%`, animationDelay: `${i * 22}ms` }} />
        {i === last && <span className="k-bar-tip" data-edge={i < 2 ? 'l' : i > data.length - 3 ? 'r' : undefined}><b>{v}k tokens</b><small>{date(i)}, ${(v * PRICE).toFixed(2)}</small></span>}
      </div>)}
    </div>
    <div className="k-u-axis"><span>{date(0)}</span><span>Today</span></div>
    <section className="k-ctxw"><div className="k-ctxw-top"><b>Context window</b><span>{used}k of 200k used</span></div>
      <div className="k-ctxw-bar">{CTX.map(([n, v, c]) => <i key={n} title={`${n}: ${v}k`} style={{ flexGrow: v, background: c }} />)}</div>
      <ul className="k-legend">{CTX.map(([n, v, c]) => <li key={n}><i style={{ background: c }} />{n}<span>{v}k</span></li>)}</ul></section>
  </div>;
}
