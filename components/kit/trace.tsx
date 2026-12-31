'use client';
import { useEffect, useRef, useState } from 'react';
import { I } from '../ui';
import { Chip, Seg, Status, ms, type Mark } from './console';

type Span = { id: string; name: string; icon: string; at: number; dur: number; warn?: boolean; attrs: [string, string, 'bad' | 'warn' | 'ok' | undefined][]; tries?: { ok: boolean; dur: number; note: string }[] };
const SPANS: Span[] = [
  { id: 'cls', name: 'Classify ticket', icon: 'list', at: 0, dur: 420, attrs: [['Model', 'swift-1', undefined], ['Label', 'billing', undefined], ['Confidence', '0.94', 'ok']] },
  { id: 'ret', name: 'Find similar', icon: 'search', at: 420, dur: 1380, attrs: [['Index', 'tickets-v3', undefined], ['Matches', '#7710 #8034 #8551', undefined]], tries: [{ ok: false, dur: 800, note: 'Timed out' }, { ok: true, dur: 580, note: '3 matches' }] },
  { id: 'drf', name: 'Draft reply', icon: 'edit', at: 1800, dur: 2100, attrs: [['Model', 'pro-2', undefined], ['Tokens in', '2,406', undefined], ['Tokens out', '318', undefined]] },
  { id: 'pol', name: 'Policy check', icon: 'shield-check', at: 3900, dur: 520, warn: true, attrs: [['Rule', 'no-refund-promises', 'warn'], ['Found', 'Offers a $40 refund', 'warn'], ['Action', 'hold for review', undefined]] },
  { id: 'out', name: 'Send to queue', icon: 'send', at: 4420, dur: 80, attrs: [['Queue', 'support-review', undefined]] },
];
const TOTAL = 4500;

/** Run inspector: every step of one agent run with its timing, inputs and outputs. Hold or approve the result from here. */
export function TraceDemo() {
  const [tab, setTab] = useState<'steps' | 'timing'>('steps'), [open, setOpen] = useState<string[]>(['pol']), [t, setT] = useState(TOTAL), [hover, setHover] = useState(''), [ok, setOk] = useState(false), raf = useRef(0);
  const rerun = () => { cancelAnimationFrame(raf.current); setOk(false); setOpen([]); const t0 = performance.now(); const f = (n: number) => { const v = Math.min(TOTAL, (n - t0) * 2); setT(v); if (v < TOTAL) raf.current = requestAnimationFrame(f); else setOpen(['pol']); }; raf.current = requestAnimationFrame(f); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const st = (s: Span): Mark => (t < s.at ? 'todo' : t < s.at + s.dur ? 'run' : s.warn && !ok ? 'fail' : 'done');
  const running = t < TOTAL, toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const bar = (s: Span) => { const w = Math.max(0, Math.min(s.dur, t - s.at)); return <span className="x-wf"><i data-s={st(s)} style={{ left: `${(s.at / TOTAL) * 100}%`, width: `${(w / TOTAL) * 100}%` }} /></span>; };
  return <div className="x-card x-trace">
    <header className="x-head">
      <span className="x-title"><b>Ticket reply</b><span className="x-pill" data-tone={running ? 'live' : ok ? 'ok' : 'warn'}>{running ? 'Running' : ok ? 'Approved' : 'Needs review'}</span></span>
      <Seg label="View" value={tab} onChange={setTab} options={[['steps', 'Steps'], ['timing', 'Timing']]} />
    </header>
    {tab === 'steps' ? <ol className="x-spans">{SPANS.map((s) => { const o = open.includes(s.id) && t >= s.at + s.dur; return <li key={s.id} data-open={o}>
      <button type="button" className="x-span" aria-expanded={o} disabled={t < s.at + s.dur} onClick={() => toggle(s.id)}>
        <Status s={st(s)} size={16} /><span className="x-span-n">{s.name}{s.tries && <small className="x-tag">Retried</small>}</span>{bar(s)}<span className="x-span-d">{t >= s.at ? ms(Math.min(s.dur, t - s.at)) : ''}</span>
        <span className="k-chev" style={{ transform: o ? 'rotate(90deg)' : 'none' }}><I n="chevron-right" size={13} /></span></button>
      {o && <div className="x-attrs k-in">
        {s.tries && <div className="x-tries">{s.tries.map((r, i) => <span key={i} data-ok={r.ok}><Status s={r.ok ? 'done' : 'fail'} size={13} />Attempt {i + 1}<small>{r.note}</small><em>{ms(r.dur)}</em></span>)}</div>}
        {s.attrs.map(([k, v, tone]) => <span key={k} className="x-kv"><small>{k}</small>{v.split(' ').length > 1 && v.startsWith('#') ? <span className="x-chips">{v.split(' ').map((x) => <Chip key={x}>{x}</Chip>)}</span> : tone === 'warn' && !ok ? <Chip tone="warn">{v}</Chip> : <Chip tone={tone === 'ok' ? 'ok' : undefined}>{v}</Chip>}</span>)}
      </div>}</li>; })}</ol>
      : <div className="x-timing">
        <div className="x-axis">{[0, 1, 2, 3, 4].map((s) => <span key={s} style={{ left: `${((s * 1000) / TOTAL) * 100}%` }}>{s}s</span>)}</div>
        {SPANS.map((s) => <button type="button" key={s.id} className="x-trow" data-hot={hover === s.id} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover('')} onClick={() => { setTab('steps'); setOpen([s.id]); }}>
          <span className="x-trow-n"><I n={s.icon} size={13} />{s.name}</span>
          <span className="x-trow-t">{[0, 1, 2, 3, 4].map((g) => <u key={g} style={{ left: `${((g * 1000) / TOTAL) * 100}%` }} />)}
            {s.tries ? s.tries.map((r, i) => { const at = s.at + (i ? s.tries![0].dur : 0); return <i key={i} data-s={r.ok ? 'done' : 'fail'} style={{ left: `${(at / TOTAL) * 100}%`, width: `${(r.dur / TOTAL) * 100}%` }} />; })
              : <i data-s={s.warn && !ok ? 'warn' : 'done'} style={{ left: `${(s.at / TOTAL) * 100}%`, width: `${Math.max(.6, (s.dur / TOTAL) * 100)}%` }} />}
            {(s.at + s.dur) / TOTAL > .8 ? <em style={{ right: `${100 - (s.at / TOTAL) * 100}%`, margin: '0 6px 0 0' }}>{ms(s.dur)}</em> : <em style={{ left: `${((s.at + s.dur) / TOTAL) * 100}%` }}>{ms(s.dur)}</em>}</span></button>)}
        <p className="x-hint">Click a bar to open that step</p>
      </div>}
    <footer className="x-foot">
      <span className="x-stat"><small>Run</small><Chip>run_8812</Chip></span><span className="x-stat"><small>Duration</small><b>{ms(Math.min(t, TOTAL))}</b></span><span className="x-stat"><small>Tokens</small><b>2,724</b></span><span className="x-stat"><small>Cost</small><b>$0.011</b></span>
      <span style={{ flex: 1 }} />
      <button type="button" className="x-btn" onClick={rerun} disabled={running}><I n="refresh" size={13} />Rerun</button>
      {!ok && <button type="button" className="x-btn x-btn-ink" disabled={running} onClick={() => setOk(true)}>Approve reply</button>}
    </footer>
  </div>;
}
