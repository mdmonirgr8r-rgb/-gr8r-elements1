'use client';
import { useEffect, useRef, useState } from 'react';
import { I } from '../ui';
import { AgentOrb } from './avatar';

type Move = { who: 'them' | 'us'; amt: number; text: string };
const ROUNDS: Move[] = [
  { who: 'them', amt: 2600, text: 'Quoted for 2,000 boxes, delivery extra' },
  { who: 'us', amt: 2150, text: 'Offered less, citing three years of orders' },
  { who: 'them', amt: 2480, text: 'Came down, still without delivery' },
  { who: 'us', amt: 2250, text: 'Offered more if paid within 10 days' },
  { who: 'them', amt: 2340, text: 'Met in the middle with free delivery' },
];
const LO = 2050, HI = 2700, LIMIT = 2400, FIRST = 2600;
const pos = (v: number) => `${((v - LO) / (HI - LO)) * 100}%`;
const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

/** An agent haggles in rounds you can follow on one line, then stops at your limit and hands you the call. */
export function DealDemo() {
  const [step, setStep] = useState(0), [end, setEnd] = useState<'' | 'counter' | 'signed' | 'walked'>(''), root = useRef<HTMLDivElement>(null), [seen, setSeen] = useState(false), [ctr, setCtr] = useState(false);
  useEffect(() => { const el = root.current; if (!el) return; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); o.disconnect(); } }, { threshold: .5 }); o.observe(el); return () => o.disconnect(); }, []);
  useEffect(() => { if (!seen || step >= ROUNDS.length) return; const t = setTimeout(() => setStep((s) => s + 1), step ? 1100 : 400); return () => clearTimeout(t); }, [seen, step]);
  useEffect(() => { if (end !== 'counter') return; const t = setTimeout(() => setEnd('signed'), 1400); return () => clearTimeout(t); }, [end]);
  const shown = ROUNDS.slice(0, step), them = [...shown].reverse().find((m) => m.who === 'them')?.amt ?? FIRST, us = [...shown].reverse().find((m) => m.who === 'us')?.amt;
  const final = end === 'signed' && ctr ? 2300 : them, waiting = step >= ROUNDS.length && !end;
  const replay = () => { setEnd(''); setCtr(false); setStep(0); };
  return <div className="k-deal" ref={root}>
    <header className="k-deal-head"><span className="k-vendor" aria-hidden>N</span><div style={{ flex: 1, minWidth: 0 }}><b>Nordpak</b><small>2,000 shipping boxes</small></div>
      <span className="k-pill" data-tone={end === 'signed' ? 'ok' : end === 'walked' ? 'mute' : waiting ? 'warn' : 'live'}>{end === 'signed' ? 'Signed' : end === 'walked' ? 'Ended' : end === 'counter' ? 'Sending' : waiting ? 'Needs you' : `Round ${Math.max(1, step)}`}</span></header>
    <div className="k-track2" aria-label={`Their price ${usd(them)}${us ? `, our offer ${usd(us)}` : ''}, your limit ${usd(LIMIT)}`} role="img">
      <span className="k-track2-limit" style={{ left: pos(LIMIT) }}><small>Your limit {usd(LIMIT)}</small></span>
      {us && <span className="k-track2-gap" style={{ left: pos(end === 'signed' ? final : us), right: `calc(100% - ${pos(end === 'signed' ? final : them)})` }} />}
      {us && end !== 'signed' && <span className="k-tick2" data-who="us" style={{ left: pos(us) }}><b>{usd(us)}</b></span>}
      <span className="k-tick2" data-who={end === 'signed' ? 'deal' : 'them'} style={{ left: pos(final) }}><b>{usd(final)}</b></span>
      <span className="k-track2-first" style={{ left: pos(FIRST) }} />
    </div>
    <div className="k-track2-axis" aria-hidden><span>{usd(LO)}</span><span>First quote {usd(FIRST)}</span></div>
    <ol className="k-rounds">{shown.map((m, i) => <li key={i} className="k-in" data-who={m.who}>{m.who === 'us' ? <AgentOrb size={18} state="working" /> : <span className="k-vendor k-vendor-sm" aria-hidden>N</span>}<span>{m.text}</span><b>{usd(m.amt)}</b></li>)}
      {step < ROUNDS.length && <li className="k-rounds-wait"><span className="k-typing"><i /><i /><i /></span><span>{step % 2 ? 'Scout is writing back' : 'Waiting for Nordpak'}</span></li>}</ol>
    {waiting && <div className="k-deal-ask k-in"><p><b>{usd(them)} is under your limit.</b> Scout thinks $2,300 would still land.</p><div className="k-deal-btns"><button className="k-btn k-btn-ghost k-press" data-size="sm" onClick={() => setEnd('walked')}>Walk away</button><button className="k-btn k-btn-soft k-press" data-size="sm" onClick={() => { setCtr(true); setEnd('counter'); }}>Try $2,300</button><button className="k-btn k-btn-ink k-press" data-size="sm" onClick={() => setEnd('signed')}>Accept {usd(them)}</button></div></div>}
    {end === 'counter' && <p className="k-deal-done"><span className="k-spinner" />Scout is offering $2,300</p>}
    {(end === 'signed' || end === 'walked') && <p className="k-deal-done k-in">{end === 'signed' ? <><I n="circle-check" size={15} style="fill" color="#12a06a" />Signed at {usd(final)}, {usd(FIRST - final)} under the first quote</> : <><I n="close" size={14} stroke={2.2} />No deal. Scout told Nordpak politely.</>}<button className="k-link" onClick={replay}>Replay</button></p>}
  </div>;
}
