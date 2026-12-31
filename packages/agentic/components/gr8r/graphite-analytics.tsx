'use client';
import { useState } from 'react';
import { I } from '@/components/gr8r/graphite-ui';
import { Avatar } from '@/components/gr8r/graphite-avatar';
import { DotBar, Seg } from '@/components/gr8r/graphite-ui';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

/** 41. KPI card: one number with its trend. Switch the period and point at the line. */
export function Kpi() {
  const data = { d7: [42, 45, 44, 51, 49, 56, 61], d30: [30, 34, 33, 38, 36, 41, 40, 44, 47, 45, 50, 52, 55, 61], d90: [20, 24, 22, 28, 31, 30, 35, 38, 41, 44, 48, 52, 57, 61] };
  const [p, setP] = useState<keyof typeof data>('d7');
  const [hv, setHv] = useState<number | null>(null);
  const v = data[p];
  const max = Math.max(...v), min = Math.min(...v);
  const pts = v.map((y, i) => [(i / (v.length - 1)) * 300, 70 - ((y - min) / (max - min || 1)) * 60]);
  const cur = hv ?? v.length - 1;
  const delta = Math.round(((v[v.length - 1] - v[0]) / v[0]) * 100);
  return (
    <div className="gf gf-card gf-col" style={{ gap: 10 }}>
      <div className="gf-row"><span className="gf-s gf-sp">Tasks done by agents</span><Seg size="sm" label="Period" value={p} onChange={setP} options={[['d7', '7d'], ['d30', '30d'], ['d90', '90d']]} /></div>
      <div className="gf-row" style={{ alignItems: 'baseline', gap: 8 }}><span className="gf-big">{(v[cur] * 31).toLocaleString('en-US')}</span><span className="gf-tag ok">+{delta}%</span></div>
      <svg viewBox="0 0 300 76" width="100%" height="76" onMouseLeave={() => setHv(null)} role="img" aria-label={`Trend, up ${delta} percent`}>
        <defs><linearGradient id="gf-kpi" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1e6ef4" stopOpacity=".18" /><stop offset="1" stopColor="#1e6ef4" stopOpacity="0" /></linearGradient></defs>
        <path d={`M0 76 ${pts.map(([x, y]) => `L${x} ${y}`).join(' ')} L300 76Z`} fill="url(#gf-kpi)" />
        <path d={pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')} fill="none" stroke="#1e6ef4" strokeWidth="1.6" strokeLinejoin="round" />
        {pts.map(([x], i) => <rect key={i} x={x - 150 / v.length} y="0" width={300 / v.length} height="76" fill="transparent" onMouseEnter={() => setHv(i)} />)}
        <circle cx={pts[cur][0]} cy={pts[cur][1]} r="3.5" fill="var(--g-plate)" stroke="#1e6ef4" strokeWidth="1.6" />
      </svg>
      <span className="gf-xs">{hv !== null ? `${v.length - hv - 1} ${p === 'd7' ? 'days' : 'periods'} ago` : 'Point at the line for a day'}</span>
    </div>
  );
}

/** 42. Dotted bars: cash left each quarter. Pick a bar to compare it with the one before. */
export function DotBars() {
  const q = [['Q1 \u201925', 0.34], ['Q2 \u201925', 0.4], ['Q3 \u201925', 0.38], ['Q4 \u201925', 0.6], ['Q1 \u201926', 0.45], ['Q2 \u201926', 0.52], ['Q3 \u201926', 0.55], ['Q4 \u201926', 0.86]] as const;
  const [sel, setSel] = useState(7);
  const val = (h: number) => Math.round(h * 263);
  const diff = sel ? val(q[sel][1]) - val(q[sel - 1][1]) : 0;
  return (
    <div className="gf gf-card w gf-col" style={{ gap: 12 }}>
      <div className="gf-row"><div className="gf-col gf-sp" style={{ gap: 0 }}><span className="gf-s">Cash left, {q[sel][0]}</span><span className="gf-big">${val(q[sel][1])}M</span></div>
        {sel > 0 && <span className={`gf-tag ${diff >= 0 ? 'ok' : 'bad'}`}>{diff >= 0 ? '+' : ''}{diff}M vs {q[sel - 1][0]}</span>}</div>
      <div className="gf-row" style={{ alignItems: 'flex-end', gap: 6, height: 120 }} role="radiogroup" aria-label="Quarter">
        {q.map(([n, h], k) => (
          <button key={n} type="button" role="radio" aria-checked={sel === k} aria-label={`${n}, $${val(h)}M`} onClick={() => setSel(k)} className="gf-col gf-sp" style={{ height: '100%', gap: 6, justifyContent: 'flex-end' }}>
            <span style={{ height: `${h * 88}%`, display: 'block' }}><DotBar h={1} rows={Math.max(6, Math.round(h * 26))} color={sel === k ? 'var(--gr8r-brand)' : 'var(--g-sand)'} on={sel === k} /></span>
            <span className="gf-xs" style={{ color: sel === k ? 'var(--gr8r-ink)' : undefined, fontWeight: sel === k ? 560 : 400, whiteSpace: 'nowrap' }}>{n}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** 43. Token mix: what went in and what came out. Hide a kind from the legend to see the rest. */
export function TokenMix() {
  const kinds = [['Files', 88, '#1e6ef4'], ['From cache', 94, '#e5733a'], ['Messages', 31, '#1a9a52'], ['Thinking', 24, '#c47a0a'], ['Answers', 18, '#7b61ff'], ['Tool calls', 6, '#e5484d']] as const;
  const [off, setOff] = useState<number[]>([]);
  const on = kinds.map((k, i) => ({ k, i })).filter(({ i }) => !off.includes(i));
  const tot = on.reduce((a, { k }) => a + k[1], 0);
  return (
    <div className="gf gf-card gf-col" style={{ gap: 12 }}>
      <div><div className="gf-t gf-num">{tot}K tokens</div><div className="gf-s">your-model, today</div></div>
      <div className="gf-row" style={{ gap: 2, height: 28 }}>
        {on.map(({ k, i }) => <i key={i} className="gf-in" title={`${k[0]} ${k[1]}K`} style={{ flex: k[1], height: '100%', borderRadius: 5, background: k[2], transition: 'flex .5s var(--gr8r-ease)' }} />)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 16px' }}>
        {kinds.map(([n, v, c], i) => (
          <button key={n} type="button" aria-pressed={!off.includes(i)} className="gf-row" style={{ fontSize: 12, opacity: off.includes(i) ? 0.4 : 1, padding: '3px 0' }} onClick={() => setOff(off.includes(i) ? off.filter((x) => x !== i) : [...off, i])}>
            <i style={{ width: 8, height: 8, borderRadius: 2, background: c }} /><span className="gf-sp" style={{ textAlign: 'left' }}>{n}</span><span className="gf-num gf-s">{v}K</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** 44. Cost by model: spend per model as bars. Sort by spend or by calls. */
export function CostByModel() {
  const rows = [['Large model', 412, 1820], ['Fast model', 96, 9640], ['Embeddings', 38, 22100], ['Vision model', 151, 610], ['Speech', 22, 1400]] as const;
  const [by, setBy] = useState<'cost' | 'calls'>('cost');
  const [sel, setSel] = useState<string | null>(null);
  const sorted = [...rows].sort((a, b) => (by === 'cost' ? b[1] - a[1] : b[2] - a[2]));
  const max = Math.max(...rows.map((r) => (by === 'cost' ? r[1] : r[2])));
  return (
    <div className="gf gf-card gf-col" style={{ gap: 10 }}>
      <div className="gf-row"><span className="gf-t gf-sp">Spend this week</span><Seg size="sm" label="Sort by" value={by} onChange={setBy} options={[['cost', 'Cost'], ['calls', 'Calls']]} /></div>
      {sorted.map(([n, c, k]) => {
        const v = by === 'cost' ? c : k;
        return (
          <button key={n} type="button" className="gf-col" aria-pressed={sel === n} onClick={() => setSel(sel === n ? null : n)} style={{ gap: 4, textAlign: 'left' }}>
            <div className="gf-row" style={{ fontSize: 12.5 }}><span className="gf-sp">{n}</span><span className="gf-num gf-s">{by === 'cost' ? money(c) : k.toLocaleString('en-US')}</span></div>
            <div className="gf-bar" style={{ height: 8 }}><i style={{ width: `${(v / max) * 100}%`, background: sel && sel !== n ? 'var(--g-mute2)' : undefined }} /></div>
            {sel === n && <span className="gf-xs gf-in">{money(c)} over {k.toLocaleString('en-US')} calls, {(c / k * 100).toFixed(1)}¢ a call</span>}
          </button>
        );
      })}
    </div>
  );
}

/** 45. Latency histogram: how long answers took. Point at a bin, drag the target line. */
export function Latency() {
  const bins = [4, 12, 28, 41, 33, 22, 14, 9, 6, 4, 3, 2];
  const [hv, setHv] = useState<number | null>(null);
  const [target, setTarget] = useState(6);
  const max = Math.max(...bins);
  const tot = bins.reduce((a, b) => a + b, 0);
  const under = bins.slice(0, target).reduce((a, b) => a + b, 0);
  return (
    <div className="gf gf-card gf-col" style={{ gap: 10 }}>
      <div className="gf-row"><div className="gf-col gf-sp" style={{ gap: 0 }}><span className="gf-s">Answers under {(target * 0.25).toFixed(2)} s</span><span className="gf-big">{Math.round((under / tot) * 100)}%</span></div><span className="gf-s gf-num">{tot} answers</span></div>
      <div className="gf-row" style={{ alignItems: 'flex-end', gap: 3, height: 90, position: 'relative' }}>
        {bins.map((b, k) => (
          <button key={k} type="button" aria-label={`${(k * 0.25).toFixed(2)} to ${((k + 1) * 0.25).toFixed(2)} seconds: ${b}`} onMouseEnter={() => setHv(k)} onMouseLeave={() => setHv(null)} onFocus={() => setHv(k)} onBlur={() => setHv(null)}
            className="gf-sp" style={{ height: `${(b / max) * 100}%`, borderRadius: 4, background: k < target ? '#1e6ef4' : '#f3c28b', opacity: hv === null || hv === k ? 1 : 0.45, transition: 'opacity .2s' }} />
        ))}
      </div>
      <input type="range" className="gf-range" min={1} max={12} value={target} onChange={(e) => setTarget(+e.target.value)} aria-label="Target time" />
      <span className="gf-xs gf-num">{hv !== null ? `${bins[hv]} answers took ${(hv * 0.25).toFixed(2)} to ${((hv + 1) * 0.25).toFixed(2)} s` : 'Point at a bar, drag to move the target'}</span>
    </div>
  );
}

/** 46. Outcome ring: how runs ended. Pick a slice to see those runs. */
export function OutcomeRing() {
  const seg = [['Finished', 412, '#1a9a52'], ['Needed a person', 58, '#c47a0a'], ['Failed', 21, '#e5484d'], ['Stopped', 9, '#8e8e93']] as const;
  const tot = seg.reduce((a, s) => a + s[1], 0);
  const [sel, setSel] = useState(0);
  let acc = 0;
  const R = 52, C = 2 * Math.PI * R;
  return (
    <div className="gf gf-card gf-row" style={{ gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
      <div style={{ position: 'relative', width: 140, height: 140 }}>
        <svg viewBox="0 0 140 140" width="140" height="140">
          {seg.map(([n, v, c], k) => { const len = (v / tot) * C; const el = <circle key={n} cx="70" cy="70" r={R} fill="none" stroke={c} strokeWidth={sel === k ? 16 : 11} strokeDasharray={`${Math.max(0, len - 3)} ${C}`} strokeDashoffset={-acc} transform="rotate(-90 70 70)" style={{ cursor: 'pointer', transition: 'stroke-width .3s var(--gr8r-ease)' }} onClick={() => setSel(k)} />; acc += len; return el; })}
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}><div><div className="gf-big" style={{ fontSize: 24 }}>{Math.round((seg[sel][1] / tot) * 100)}%</div><div className="gf-xs">{seg[sel][0]}</div></div></div>
      </div>
      <div className="gf-col" style={{ gap: 2, minWidth: 160 }}>
        {seg.map(([n, v, c], k) => (
          <button key={n} type="button" className={`gf-item ${sel === k ? 'on' : ''}`} aria-pressed={sel === k} onClick={() => setSel(k)} style={{ padding: '6px 8px' }}>
            <i style={{ width: 8, height: 8, borderRadius: 4, background: c }} /><span className="gf-sp" style={{ fontSize: 12.5 }}>{n}</span><span className="gf-num gf-s">{v}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** 47. Activity heatmap: runs by day and hour. Point at a cell for its count. */
export function Heatmap() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const v = (d: number, h: number) => { const base = h >= 8 && h <= 18 && d < 5 ? 0.55 : 0.12; return Math.min(1, base + (((d * 7 + h * 13) % 10) / 22)); };
  const [hv, setHv] = useState<[number, number] | null>(null);
  return (
    <div className="gf gf-card w gf-col" style={{ gap: 10 }}>
      <div className="gf-row"><span className="gf-t gf-sp">When agents work</span><span className="gf-s gf-num">{hv ? `${days[hv[0]]} ${String(hv[1]).padStart(2, '0')}:00, ${Math.round(v(...hv) * 60)} runs` : 'Last 7 days'}</span></div>
      <div className="gf-row" style={{ alignItems: 'stretch', gap: 6 }}>
        <div className="gf-col gf-xs" style={{ gap: 3, justifyContent: 'space-around' }}>{days.map((d) => <span key={d} style={{ lineHeight: 1 }}>{d}</span>)}</div>
        <div className="gf-heat gf-sp" style={{ gridTemplateColumns: 'repeat(24,1fr)' }} onMouseLeave={() => setHv(null)}>
          {days.map((_, d) => Array.from({ length: 24 }, (_, h) => <i key={`${d}-${h}`} onMouseEnter={() => setHv([d, h])} style={{ opacity: 0.08 + v(d, h) * 0.92 }} />))}
        </div>
      </div>
      <div className="gf-row gf-xs" style={{ paddingLeft: 30 }}><span className="gf-sp">00:00</span><span className="gf-sp" style={{ textAlign: 'center' }}>12:00</span><span>23:00</span></div>
    </div>
  );
}

/** 48. Funnel: how many requests made it through each step. Pick a step to see where they dropped. */
export function Funnel() {
  const st = [['Asked', 10000], ['Understood', 9200], ['Tools ran', 7400], ['Answered', 6900], ['Marked helpful', 4100]] as const;
  const [sel, setSel] = useState(2);
  return (
    <div className="gf gf-card gf-col" style={{ gap: 8 }}>
      <div className="gf-t">From question to answer</div>
      {st.map(([n, v], k) => (
        <button key={n} type="button" className="gf-row" aria-pressed={sel === k} onClick={() => setSel(k)} style={{ gap: 10 }}>
          <span style={{ width: 96, textAlign: 'left', fontSize: 12.5, fontWeight: sel === k ? 560 : 400 }}>{n}</span>
          <span className="gf-sp" style={{ height: 22, display: 'flex' }}><i style={{ width: `${(v / 10000) * 100}%`, borderRadius: 6, background: sel === k ? '#1e6ef4' : '#c9d9fb', transition: 'background .25s' }} /></span>
          <span className="gf-num gf-s" style={{ width: 44, textAlign: 'right' }}>{(v / 1000).toFixed(1)}K</span>
        </button>
      ))}
      <div className="gf-box gf-s gf-in" key={sel}>{sel ? `${(st[sel - 1][1] - st[sel][1]).toLocaleString('en-US')} dropped before ${st[sel][0].toLowerCase()}, ${Math.round((1 - st[sel][1] / st[sel - 1][1]) * 100)}% of the step before` : 'Everything starts here'}</div>
    </div>
  );
}

/** 49. Agent leaderboard: agents ranked by a metric. Switch the metric and the order moves. */
export function Leaderboard() {
  const rows = [['Scout', 'Iris Lind', 412, 96, 0.52], ['Quill', 'Lena Ortiz', 288, 91, 1.21], ['Forge', 'Omar Haddad', 196, 84, 0.19], ['Verity', 'Owen Clarke', 341, 98, 0.71]] as const;
  const [m, setM] = useState<'done' | 'rate' | 'cost'>('done');
  const key = { done: 2, rate: 3, cost: 4 }[m] as 2 | 3 | 4;
  const sorted = [...rows].sort((a, b) => (m === 'cost' ? a[key] - b[key] : b[key] - a[key]));
  const fmt = (r: (typeof rows)[number]) => (m === 'done' ? r[2] : m === 'rate' ? `${r[3]}%` : `$${r[4].toFixed(2)}`);
  return (
    <div className="gf gf-card gf-col" style={{ gap: 8 }}>
      <div className="gf-row"><span className="gf-t gf-sp">This week</span><Seg size="sm" label="Rank by" value={m} onChange={setM} options={[['done', 'Done'], ['rate', 'Success'], ['cost', 'Cost']]} /></div>
      {sorted.map((r, k) => (
        <div key={r[0]} className="gf-row gf-item" style={{ cursor: 'default' }}>
          <span className="gf-m gf-xs" style={{ width: 14 }}>{k + 1}</span><Avatar name={r[1]} size={26} /><span className="gf-sp" style={{ fontWeight: 520 }}>{r[0]}</span>
          {k === 0 && <I n="star" size={13} style="fill" color="#c47a0a" />}<span className="gf-num" style={{ fontWeight: 560 }}>{fmt(r)}</span>
        </div>
      ))}
      <span className="gf-xs">{m === 'cost' ? 'Cost per task, lowest first' : m === 'rate' ? 'Runs that ended without help' : 'Tasks finished'}</span>
    </div>
  );
}

/** 50. Cache gauge: share of requests answered from the cache. Switch the range to compare. */
export function CacheGauge() {
  const d = { day: [61.9, 84], week: [54.2, 412], month: [47.8, 1630] } as const;
  const [r, setR] = useState<keyof typeof d>('day');
  const [pct, saved] = d[r];
  const C = Math.PI * 80;
  return (
    <div className="gf gf-card gf-col" style={{ alignItems: 'center', gap: 6 }}>
      <div className="gf-row" style={{ width: '100%' }}><span className="gf-s gf-sp">Answered from the cache</span><span className="gf-tag ok">${saved} saved</span></div>
      <div style={{ position: 'relative', width: 200, height: 112 }}>
        <svg viewBox="0 0 200 112" width="200" height="112" aria-hidden="true">
          <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="var(--g-rule)" strokeWidth="12" strokeLinecap="round" />
          <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#7b61ff" strokeWidth="12" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} style={{ transition: 'stroke-dashoffset .7s var(--gr8r-ease)' }} />
        </svg>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 6, textAlign: 'center' }}><span className="gf-big">{pct}</span><span className="gf-s">%</span></div>
      </div>
      <Seg size="sm" label="Range" value={r} onChange={setR} options={[['day', 'Today'], ['week', 'Week'], ['month', 'Month']]} />
      <div className="gf-row" style={{ width: '100%', gap: 6, marginTop: 8 }}>
        {[['Requests', { day: '10K', week: '68K', month: '290K' }[r]], ['To a model', { day: '3,810', week: '31K', month: '151K' }[r]], ['Usual wait', '1.4 s']].map(([a, b]) => <div key={a} className="gf-inset gf-sp" style={{ padding: 8 }}><div className="gf-xs">{a}</div><div className="gf-num" style={{ fontWeight: 560 }}>{b}</div></div>)}
      </div>
    </div>
  );
}
