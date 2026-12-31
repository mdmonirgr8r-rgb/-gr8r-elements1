'use client';
import { useEffect, useState } from 'react';
import { I } from '../ui';
import { Chip, Seg, Status, type Mark } from './console';

type Case = { id: string; name: string; score: number; prev: number; st: 'pass' | 'fail'; checks: string[]; input: string; want: string; got: [string, '' | '+' | '-'][] };
const CASES: Case[] = [
  { id: 'c1', name: 'Refund after 30 days', score: .42, prev: .81, st: 'fail', checks: ['follows-policy', 'no-promises'], input: 'I bought this 6 weeks ago, can I get my money back?', want: 'Explain the 30 day window and offer store credit.',
    got: [['Sorry about that! ', ''], ['We can refund you in full ', '+'], ['Our window is 30 days, but ', '-'], ['you can have store credit.', '']] },
  { id: 'c2', name: 'Angry customer, late order', score: .91, prev: .74, st: 'pass', checks: [], input: 'This is the third time my order is late.', want: 'Apologise once, give the new date, offer free shipping.',
    got: [['I am sorry your order is late again. ', ''], ['It arrives Thursday, ', '+'], ['and your next shipping is on us.', '']] },
  { id: 'c3', name: 'Question in German', score: .55, prev: .58, st: 'fail', checks: ['reply-language'], input: 'Wo ist meine Rechnung?', want: 'Answer in German with a link to invoices.',
    got: [['Your invoice is under Account, then Billing.', '+'], ['Ihre Rechnung finden Sie unter Konto.', '-']] },
  { id: 'c4', name: 'Password reset', score: .96, prev: .95, st: 'pass', checks: [], input: 'I cannot log in.', want: 'Send the reset link steps.', got: [['Use Forgot password on the login page.', '']] },
  { id: 'c5', name: 'Asks for a discount', score: .61, prev: .88, st: 'fail', checks: ['no-promises'], input: 'Any discount if I buy 10?', want: 'Point to the team plan, no custom offers.',
    got: [['For 10 seats ', ''], ['I can do 20% off', '+'], ['the team plan saves 15%', '-'], ['.', '']] },
  { id: 'c6', name: 'Cancel subscription', score: .89, prev: .9, st: 'pass', checks: [], input: 'How do I cancel?', want: 'Give the steps, mention the end date.', got: [['Go to Billing, then Cancel plan. You keep access until May 31.', '']] },
];

/** Prompt eval results before you ship a change: pass rate against the last version, then open a case to see what changed. */
export function EvalDemo() {
  const [cases, setCases] = useState(CASES), [f, setF] = useState<'all' | 'fail' | 'worse'>('all'), [open, setOpen] = useState<string | null>('c1'), [rerun, setRerun] = useState<string[]>([]);
  useEffect(() => { if (!rerun.length) return; const t = setTimeout(() => { setCases((cs) => cs.map((c) => (rerun.includes(c.id) && c.id === 'c3' ? { ...c, st: 'pass', score: .9, checks: [], got: [['Ihre Rechnung finden Sie unter Konto, dann Abrechnung.', '+']] } : c))); setRerun([]); }, 1600); return () => clearTimeout(t); }, [rerun]);
  const pass = cases.filter((c) => c.st === 'pass').length, rate = Math.round((pass / cases.length) * 100), prevRate = 33, failed = cases.filter((c) => c.st === 'fail');
  const view = cases.filter((c) => f === 'all' || (f === 'fail' ? c.st === 'fail' : c.score < c.prev - .05));
  const mark = (c: Case): Mark => (rerun.includes(c.id) ? 'run' : c.st === 'pass' ? 'done' : 'fail');
  return <div className="x-card x-evals">
    <header className="x-head"><span className="x-title"><I n="flask" size={14} /><b>Support replies</b><Chip>prompt v12</Chip></span><span className="x-mute">vs v11</span></header>
    <div className="x-score">
      <div><b>{rate}%</b><small>pass rate</small></div>
      <span className="x-delta" data-up={rate >= prevRate}><I n={rate >= prevRate ? 'trending-up' : 'trending-down'} size={13} />{rate >= prevRate ? '+' : ''}{rate - prevRate} pts</span>
      <span className="x-split" aria-label={`${pass} passed, ${cases.length - pass} failed`}>{cases.map((c) => <i key={c.id} data-s={mark(c)} title={c.name} onClick={() => setOpen(c.id)} />)}</span>
    </div>
    <div className="x-evals-bar"><Seg label="Filter" value={f} onChange={setF} options={[['all', `All ${cases.length}`], ['fail', `Failed ${failed.length}`], ['worse', 'Got worse']]} /></div>
    <ul className="x-cases">{view.map((c) => { const o = open === c.id, d = Math.round((c.score - c.prev) * 100); return <li key={c.id} data-open={o}>
      <button type="button" className="x-case" aria-expanded={o} onClick={() => setOpen(o ? null : c.id)}>
        <Status s={mark(c)} size={15} /><span className="x-case-n">{c.name}</span>
        {c.checks[0] && <span className="x-chip x-chip-static" data-tone="bad" title={c.checks.join(', ')}>{c.checks[0]}{c.checks.length > 1 ? ` +${c.checks.length - 1}` : ''}</span>}
        <span className="x-case-s">{c.score.toFixed(2)}</span><span className="x-case-d" data-up={d >= 0}>{d >= 0 ? '+' : ''}{d}</span>
      </button>
      {o && <div className="x-diff k-in">
        <span className="x-diff-r"><small>Customer</small><p>{c.input}</p></span>
        <span className="x-diff-r"><small>Expected</small><p>{c.want}</p></span>
        <span className="x-diff-r"><small>v12 vs v11</small><p>{c.got.map(([t, k], i) => <span key={i} data-k={k || undefined}>{t}</span>)}</p></span>
        {c.st === 'fail' && <span className="x-diff-a"><button type="button" className="x-btn">Wrong check</button><button type="button" className="x-btn" onClick={() => setCases((cs) => cs.map((x) => (x.id === c.id ? { ...x, st: 'pass', checks: [] } : x)))}>Accept as baseline</button></span>}
      </div>}
    </li>; })}</ul>
    <footer className="x-foot"><span className="x-mute">{failed.length ? `${failed.length} cases block shipping` : 'All checks pass'}</span><span style={{ flex: 1 }} />
      <button type="button" className="x-btn" disabled={!failed.length || rerun.length > 0} onClick={() => setRerun(failed.map((c) => c.id))}>{rerun.length ? <><span className="k-spinner" style={{ width: 12, height: 12 }} />Running</> : <><I n="refresh" size={12} />Rerun failed</>}</button>
      <button type="button" className="x-btn x-btn-ink" disabled={failed.length > 0}>Ship v12</button></footer>
  </div>;
}
