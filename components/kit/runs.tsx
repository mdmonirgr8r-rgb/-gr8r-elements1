'use client';
import { useEffect, useMemo, useState } from 'react';
import { I } from '../ui';
import { Avatar } from './avatar';
import { Chip, Seg, Status, type Mark } from './console';

type St = 'run' | 'done' | 'fail' | 'review';
type Row = { id: number; task: string; agent: string; trig: string; by?: string; secs: number; cost: number; ago: number; st: St; err?: string; steps: [string, Mark][] };
const AGENTS: Record<string, string> = { Scout: '#2f6bff', Ledger: '#0f9d6b', Relay: '#c2410c' };
const ROWS: Row[] = [
  { id: 1, task: 'Reconcile Stripe payouts', agent: 'Ledger', trig: 'schedule', secs: 42, cost: .03, ago: 1, st: 'run', steps: [['Fetch payouts', 'done'], ['Match invoices', 'run'], ['Post to ledger', 'todo']] },
  { id: 2, task: 'Sync HubSpot contacts', agent: 'Relay', trig: 'webhook', secs: 12.4, cost: .01, ago: 4, st: 'fail', err: 'HubSpot rate limit hit (429) on page 3 of 8', steps: [['Read changes', 'done'], ['Write contacts', 'fail'], ['Notify owner', 'skip']] },
  { id: 3, task: 'Draft reply to ticket #8812', agent: 'Scout', trig: 'webhook', secs: 4.5, cost: .011, ago: 6, st: 'review', steps: [['Classify', 'done'], ['Draft', 'done'], ['Policy check', 'fail']] },
  { id: 4, task: 'Summarise sales call', agent: 'Scout', trig: 'manual', by: 'Iris Lind', secs: 18.2, cost: .06, ago: 12, st: 'done', steps: [['Transcribe', 'done'], ['Summarise', 'done'], ['Save to CRM', 'done']] },
  { id: 5, task: 'Enrich 240 new leads', agent: 'Relay', trig: 'manual', by: 'Omar Haddad', secs: 72, cost: .18, ago: 2, st: 'run', steps: [['Load list', 'done'], ['Look up companies', 'run'], ['Score', 'todo']] },
  { id: 6, task: 'Export monthly report', agent: 'Ledger', trig: 'schedule', secs: 31, cost: .04, ago: 58, st: 'fail', err: 'The sheet is not shared with the agent', steps: [['Query data', 'done'], ['Build sheet', 'done'], ['Share', 'fail']] },
  { id: 7, task: 'Tag new tickets', agent: 'Scout', trig: 'schedule', secs: 2.1, cost: .002, ago: 15, st: 'done', steps: [['Read inbox', 'done'], ['Tag', 'done']] },
  { id: 8, task: 'Translate help article', agent: 'Scout', trig: 'manual', by: 'Sofia Reyes', secs: 9.8, cost: .02, ago: 121, st: 'done', steps: [['Translate', 'done'], ['Review terms', 'done'], ['Publish', 'done']] },
];
const LABEL: Record<St, string> = { run: 'Running', done: 'Done', fail: 'Failed', review: 'Needs review' };
const dur = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${String(Math.floor(s % 60)).padStart(2, '0')}s` : `${s.toFixed(1)}s`);
const ago = (m: number) => (m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ago`);
type Key = 'secs' | 'cost' | 'ago';

/** Runs table for an agent dashboard: filter, search, sort, open a row to see its steps, and retry failures in bulk. */
export function RunsTableDemo() {
  const [rows, setRows] = useState(ROWS), [f, setF] = useState<'all' | St>('all'), [q, setQ] = useState(''), [sort, setSort] = useState<{ k: Key; d: 1 | -1 }>({ k: 'ago', d: 1 });
  const [open, setOpen] = useState<number | null>(2), [picked, setPicked] = useState<number[]>([]);
  useEffect(() => { const t = setInterval(() => setRows((rs) => rs.map((r) => {
    if (r.st !== 'run') return r; const secs = r.secs + 1, finish = (r.id === 1 && secs >= 48) || (r.id > 8 && secs >= 5);
    return finish ? { ...r, secs, st: 'done', steps: r.steps.map(([n]) => [n, 'done'] as [string, Mark]) } : { ...r, secs };
  })), 1000); return () => clearInterval(t); }, []);
  const view = useMemo(() => rows.filter((r) => (f === 'all' || r.st === f) && (r.task + r.agent + r.trig).toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => (a[sort.k] - b[sort.k]) * sort.d), [rows, f, q, sort]);
  const count = (s: St) => rows.filter((r) => r.st === s).length;
  const retry = (ids: number[]) => { setRows((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, id: r.id + 100, st: 'run', secs: 0, ago: 0, err: undefined, steps: r.steps.map(([n], i) => [n, i ? 'todo' : 'run'] as [string, Mark]) } : r))); setPicked([]); setOpen(null); };
  const head = (k: Key, t: string) => <button type="button" className="x-th" data-on={sort.k === k} onClick={() => setSort((s) => ({ k, d: s.k === k ? (-s.d as 1 | -1) : 1 }))}>{t}{sort.k === k && <span className="k-chev" style={{ transform: sort.d === 1 ? 'none' : 'rotate(180deg)' }}><I n="chevron-down" size={11} /></span>}</button>;
  const failedPicked = picked.filter((id) => rows.find((r) => r.id === id)?.st === 'fail');
  return <div className="x-card x-runs">
    <header className="x-head">
      <span className="x-title"><b>Runs</b><small>{rows.length} today</small></span>
      <label className="x-search"><I n="search" size={13} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search runs" aria-label="Search runs" /></label>
      <Seg label="Filter" value={f} onChange={setF} options={[['all', 'All'], ['run', `Running ${count('run')}`], ['fail', `Failed ${count('fail')}`], ['review', `Review ${count('review')}`]]} />
    </header>
    <div className="x-table" role="table">
      <div className="x-tr x-thead" role="row">
        <span><input type="checkbox" aria-label="Select all" checked={view.length > 0 && view.every((r) => picked.includes(r.id))} onChange={(e) => setPicked(e.target.checked ? view.map((r) => r.id) : [])} /></span>
        <span>Task</span><span>Trigger</span><span>Status</span>{head('secs', 'Duration')}{head('cost', 'Cost')}{head('ago', 'Started')}<span />
      </div>
      {view.map((r) => { const o = open === r.id; return <div key={r.id} className="x-tgroup" data-open={o}>
        <div className="x-tr" role="row" data-sel={picked.includes(r.id)} onClick={() => setOpen(o ? null : r.id)}>
          <span onClick={(e) => e.stopPropagation()}><input type="checkbox" aria-label={`Select ${r.task}`} checked={picked.includes(r.id)} onChange={() => setPicked((p) => (p.includes(r.id) ? p.filter((x) => x !== r.id) : [...p, r.id]))} /></span>
          <span className="x-task"><b>{r.task}</b><small><i style={{ background: AGENTS[r.agent] }} />{r.agent}{r.by && <> for <Avatar name={r.by} size={14} />{r.by.split(' ')[0]}</>}</small></span>
          <span onClick={(e) => e.stopPropagation()}><Chip>{r.trig}</Chip></span>
          <span className="x-pill" data-tone={r.st === 'run' ? 'live' : r.st === 'done' ? 'ok' : r.st === 'fail' ? 'bad' : 'warn'}>{LABEL[r.st]}</span>
          <span className="x-num">{dur(r.secs)}</span><span className="x-num">${r.cost.toFixed(r.cost < .01 ? 3 : 2)}</span><span className="x-mute">{r.ago ? ago(r.ago) : 'Just now'}</span>
          <span className="k-chev" style={{ transform: o ? 'rotate(90deg)' : 'none' }}><I n="chevron-right" size={13} /></span>
        </div>
        {o && <div className="x-tdetail k-in">
          <ol className="x-steps">{r.steps.map(([n, s], i) => <li key={n} data-s={s}><Status s={s} size={14} />{n}{i < r.steps.length - 1 && <I n="chevron-right" size={11} />}</li>)}</ol>
          {r.err && <p className="x-err"><I n="alert-triangle" size={13} />{r.err}</p>}
          <span className="x-tdetail-a">{r.st === 'fail' && <button type="button" className="x-btn x-btn-ink" onClick={() => retry([r.id])}><I n="refresh" size={12} />Retry</button>}<button type="button" className="x-btn">Open run</button></span>
        </div>}
      </div>; })}
      {!view.length && <p className="x-empty">No runs match. <button type="button" className="x-link2" onClick={() => { setQ(''); setF('all'); }}>Clear filters</button></p>}
    </div>
    {picked.length > 0 && <div className="x-bulk k-pop"><b>{picked.length} selected</b><button type="button" className="x-btn" onClick={() => setPicked([])}>Clear</button><button type="button" className="x-btn x-btn-ink" disabled={!failedPicked.length} onClick={() => retry(failedPicked)}><I n="refresh" size={12} />Retry {failedPicked.length || ''} failed</button></div>}
  </div>;
}
