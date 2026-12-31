'use client';
import { useEffect, useRef, useState } from 'react';
import { I } from '../ui';
import { AgentOrb } from './avatar';

const HOLD_MS = 900, UNDO_S = 5;
const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Spending money is a hold, not a click: the fill shows how close you are, letting go early cancels. */
export function ApprovalDemo() {
  const [s, setS] = useState<'ask' | 'edit' | 'paid' | 'denied'>('ask'), [amt, setAmt] = useState(2400), [draft, setDraft] = useState('2400'), [hold, setHold] = useState(0), [left, setLeft] = useState(UNDO_S);
  const raf = useRef(0), t0 = useRef(0);
  const start = () => { if (s !== 'ask') return; t0.current = performance.now(); const f = (t: number) => { const p = Math.min(1, (t - t0.current) / HOLD_MS); setHold(p); if (p < 1) raf.current = requestAnimationFrame(f); else { setS('paid'); setLeft(UNDO_S); setHold(0); } }; raf.current = requestAnimationFrame(f); };
  const stop = () => { cancelAnimationFrame(raf.current); setHold((h) => (h < 1 ? 0 : h)); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useEffect(() => { if (s !== 'paid' || left <= 0) return; const t = setTimeout(() => setLeft((x) => x - 1), 1000); return () => clearTimeout(t); }, [s, left]);
  const over = amt > 5000;

  if (s === 'paid' || s === 'denied') return <div className="k-approve k-approve-done k-in" aria-live="polite">
    <span className="k-done-ico" data-s={s}><I n={s === 'paid' ? 'check' : 'close'} size={18} stroke={2.4} /></span>
    <div style={{ flex: 1, minWidth: 0 }}><b>{s === 'paid' ? `Paid ${money(amt)} to Nordpak` : 'Payment denied'}</b><small>{s === 'paid' ? (left > 0 ? 'Leaves Operations at 17:00 today' : 'Sent. Reference NP-4471-0112') : 'Scout will ask Lena Ortiz to review it instead'}</small></div>
    {s === 'paid' && left > 0 ? <button className="k-btn k-btn-soft k-press k-undo" onClick={() => setS('ask')}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="k-undo-ring"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeOpacity=".18" strokeWidth="2" /><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="37.7" strokeDashoffset={37.7 * (1 - left / UNDO_S)} style={{ transition: 'stroke-dashoffset 1s linear' }} /></svg>Undo</button>
      : <button className="k-btn k-btn-soft k-press" onClick={() => { setS('ask'); setAmt(2400); setDraft('2400'); }}>Start over</button>}
  </div>;

  return <div className="k-approve">
    <header className="k-ap-head"><AgentOrb state="waiting" size={30} /><div style={{ flex: 1 }}><b>Scout needs your approval</b><small>Accounts payable agent, 2 min ago</small></div></header>
    <div className="k-ap-body">
      <h4>Pay the Nordpak invoice</h4>
      <dl className="k-ap-facts">
        <div><dt>Amount</dt><dd>{s === 'edit' ? <form className="k-ap-edit" onSubmit={(e) => { e.preventDefault(); const v = Math.max(1, Math.round(+draft || 0)); setAmt(v); setS('ask'); }}><span>$</span><input autoFocus inputMode="decimal" aria-label="Amount in dollars" value={draft} onChange={(e) => setDraft(e.target.value.replace(/[^\d.]/g, ''))} /><button className="k-btn k-btn-ink k-press" data-size="sm">Done</button></form>
          : <><span className="k-ap-amt">{money(amt)}</span><button className="k-link" onClick={() => setS('edit')}>Edit</button></>}</dd></div>
        <div><dt>From</dt><dd><span className="k-acct"><I n="wallet" size={15} />Operations ··4410</span></dd></div>
        <div><dt>Invoice</dt><dd><span className="k-acct"><I n="receipt" size={15} />#4471, due Jan 12</span></dd></div>
      </dl>
      <p className="k-ap-why" data-warn={over}><I n={over ? 'shield-alert' : 'shield-check'} size={16} />{over ? 'Above your $5,000 limit. Lena will be asked too.' : 'Under your $5,000 limit and matches purchase order PO-219.'}</p>
    </div>
    <footer className="k-ap-foot"><button className="k-btn k-btn-ghost k-press" onClick={() => setS('denied')}>Deny</button>
      <button className="k-hold" style={{ ['--p' as string]: hold }} disabled={s === 'edit'} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
        onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } }} onKeyUp={stop} aria-label={`Hold to approve ${money(amt)}`}>
        <span className="k-hold-fill" /><span className="k-hold-label">{hold > 0 ? 'Keep holding' : `Hold to pay ${money(amt)}`}</span></button></footer>
  </div>;
}
