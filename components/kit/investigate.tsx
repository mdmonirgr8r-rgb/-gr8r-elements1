'use client';
import { useEffect, useRef, useState } from 'react';
import { I } from '../ui';
import { Avatar } from './avatar';
import { Chip, Seg, Status, type Detail, type Mark } from './console';

const SVC: Record<string, Detail> = {
  'api-gateway': { title: 'api-gateway', rows: [['p95', '310 ms'], ['Errors', '0.2%'], ['Owner', 'Platform']], action: 'Open service' },
  billing: { title: 'billing', rows: [['p95', <span key="b" className="x-bad">1,240 ms</span>], ['Errors', '0.4%'], ['Owner', 'Payments']], action: 'Open service' },
  auth: { title: 'auth', rows: [['p95', '95 ms'], ['Errors', '0.1%'], ['Owner', 'Identity']], action: 'Open service' },
  'p95 > 800 ms': { title: 'Alert rule', rows: [['Metric', 'checkout.latency'], ['Fired', '09:14 UTC'], ['Severity', 'High']], action: 'Open alert' },
  '#4821': { title: 'Deploy #4821', rows: [['Service', 'billing'], ['Author', 'Daniel Weiss'], ['Shipped', '09:12 UTC']], action: 'Open diff' },
};
type Item = { t: string; c?: string[]; after?: string; find?: boolean };
const SETUP: Item[] = [
  { t: 'Set the window', c: ['09:10 to 09:40 UTC'] },
  { t: 'Matched the alert', c: ['p95 > 800 ms'] },
  { t: 'Picked services', c: ['api-gateway', 'billing', 'auth'] },
];
const GROUPS: { title: string; icon: string; items: Item[] }[] = [
  { title: 'Read metrics', icon: 'activity', items: [{ t: 'Found 3 dashboards for checkout' }, { t: 'Latency rose at 09:13 in', c: ['billing'], after: 'only', find: true }] },
  { title: 'Searched logs', icon: 'terminal', items: [{ t: 'Queried 1.2M lines across', c: ['billing', 'auth'] }, { t: '214 slow query warnings in', c: ['billing'], find: true }, { t: 'No new errors in auth' }] },
  { title: 'Checked deploys', icon: 'rocket', items: [{ t: 'One deploy in the window:', c: ['#4821'] }, { t: 'It adds a query with no index on', c: ['orders.user_id'], find: true }] },
];
const STEPS = SETUP.length + GROUPS.reduce((n, g) => n + g.items.length, 0);
const TICK = 750;

/** On-call feed: an agent works an alert step by step. Values open inspectors, groups fold, and it ends with a cause you can act on. */
export function InvestigationDemo() {
  const [p, setP] = useState(0), [paused, setPaused] = useState(false), [view, setView] = useState<'all' | 'find'>('all'), [shut, setShut] = useState<Record<number, boolean>>({});
  const [fix, setFix] = useState<'' | 'busy' | 'done'>(''), [seen, setSeen] = useState(false), root = useRef<HTMLDivElement>(null), done = p >= STEPS;
  useEffect(() => { const el = root.current; if (!el) return; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); o.disconnect(); } }, { threshold: .4 }); o.observe(el); return () => o.disconnect(); }, []);
  useEffect(() => { if (!seen || paused || done) return; const t = setTimeout(() => setP((v) => v + 1), TICK); return () => clearTimeout(t); }, [seen, paused, done, p]);
  useEffect(() => { if (fix !== 'busy') return; const t = setTimeout(() => setFix('done'), 1600); return () => clearTimeout(t); }, [fix]);
  const mark = (i: number): Mark => (i < p ? 'done' : i === p && !paused ? 'run' : 'todo');
  const line = (it: Item, i: number) => <li key={i} className="x-li" data-s={mark(i)}><Status s={mark(i)} size={15} /><span className="x-li-t">{it.t}{it.c?.map((c) => <Chip key={c} detail={SVC[c]}>{c}</Chip>)}{it.after && <span>{it.after}</span>}</span></li>;
  const left = Math.max(0, Math.round(((STEPS - p) * TICK) / 1000));
  let k = SETUP.length;
  return <div className="x-card x-inv" ref={root}>
    <header className="x-head">
      <span className="x-ask"><Avatar name="Lena Ortiz" size={22} /><b>Lena</b><span>asked</span><q>Why is checkout slow?</q></span><time className="x-mute">09:41</time>
    </header>
    <div className="x-bar" data-state={done ? 'done' : paused ? 'paused' : 'run'}>
      {done ? <I n="circle-check" size={16} style="fill" color="#16a34a" /> : paused ? <I n="pause" size={14} /> : <span className="x-ring" />}
      <b>{done ? 'Found a likely cause' : paused ? 'Paused' : 'Investigating'}</b>
      <span className="x-bar-meta">{done ? `${STEPS} steps in ${Math.round((STEPS * TICK) / 1000)}s` : `${p} of ${STEPS} steps${paused ? '' : `, about ${left}s left`}`}</span>
      {!done && <button type="button" className="x-btn" onClick={() => setPaused(!paused)}>{paused ? 'Resume' : 'Pause'}</button>}
      {done && <button type="button" className="x-btn" onClick={() => { setP(0); setFix(''); setShut({}); }}><I n="refresh" size={13} />Run again</button>}
    </div>
    <div className="x-railbar"><small>{view === 'all' ? 'Steps' : 'Only what it found'}</small><Seg label="Show" value={view} onChange={setView} options={[['all', 'All steps'], ['find', 'Findings']]} /></div>
    <ol className="x-rail">
      {view === 'all' && <li className="x-node x-node-setup"><span className="x-dot" data-s={p >= SETUP.length ? 'done' : 'run'} /><ul className="x-plain">{SETUP.map(line)}</ul></li>}
      {GROUPS.map((g, gi) => { const start = k; k += g.items.length; if (p < start) return null; const end = k, items = g.items.map((it, j) => ({ it, i: start + j })).filter(({ it }) => view === 'all' || it.find); if (!items.length) return null;
        const st: Mark = p >= end ? 'done' : 'run', open = shut[gi] === undefined ? p < end : !shut[gi];
        return <li key={g.title} className="x-node k-in"><span className="x-dot" data-s={st} />
          <button type="button" className="x-node-h" aria-expanded={open} onClick={() => setShut((s) => ({ ...s, [gi]: !open }))}><I n={g.icon} size={14} /><span>{g.title}</span><small>{Math.min(p, end) - start} of {g.items.length}</small><span className="k-chev" style={{ transform: open ? 'rotate(90deg)' : 'none' }}><I n="chevron-right" size={13} /></span></button>
          {open && <ul className="x-panel">{items.map(({ it, i }) => line(it, i))}</ul>}</li>; })}
      {done && <li className="x-node k-in"><span className="x-dot" data-s="find" />
        <div className="x-cause">
          <small>Likely cause</small>
          <p>Deploy <Chip detail={SVC['#4821']}>#4821</Chip> to billing at 09:12 added a query with no index. Checkout waits on it, so p95 went from 310 ms to 1,240 ms.</p>
          <div className="x-cause-a">
            {fix === 'done' ? <span className="x-ok"><I n="circle-check" size={15} style="fill" color="#16a34a" />Rolled back to #4820. Latency is recovering.</span>
              : <><button type="button" className="x-btn x-btn-ink" disabled={fix === 'busy'} onClick={() => setFix('busy')}>{fix === 'busy' ? <><span className="k-spinner" style={{ width: 12, height: 12 }} />Rolling back</> : 'Roll back #4821'}</button><button type="button" className="x-btn">Add index instead</button></>}
          </div>
        </div></li>}
    </ol>
  </div>;
}
