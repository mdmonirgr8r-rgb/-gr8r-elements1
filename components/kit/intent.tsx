'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { I } from '../ui';
import { AgentOrb } from './avatar';

type Key = 'place' | 'people' | 'dates' | 'budget' | 'near' | 'rooms';
const TONE: Record<Key, string> = { place: '#2f7bff', people: '#7357f6', dates: '#12a06a', budget: '#fe370b', near: '#e5489b', rooms: '#d98a00' };
const BUDGETS = [8000, 9500, 12000], AREAS = ['Alfama', 'Baixa', 'Príncipe Real'], ROOMS = ['6 shared rooms', '12 single rooms'];
const eur = (n: number) => `€${n.toLocaleString('en-US')}`;

/** Before an agent starts, it reads your request back as facts you can fix. Words and facts light up together. */
export function IntentDemo() {
  const [people, setPeople] = useState(12), [budget, setBudget] = useState(9500), [near, setNear] = useState(0), [rooms, setRooms] = useState(-1);
  const [hot, setHot] = useState<Key | null>(null), [flash, setFlash] = useState<Key | null>(null), [run, setRun] = useState<'idle' | 'busy' | 'done'>('idle');
  useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(null), 700); return () => clearTimeout(t); }, [flash]);
  useEffect(() => { if (run !== 'busy') return; const t = setTimeout(() => setRun('done'), 1800); return () => clearTimeout(t); }, [run]);
  const change = (k: Key, f: () => void) => { f(); setFlash(k); setRun('idle'); };
  const w = (k: Key, children: ReactNode) => <mark className="k-hl" data-hot={hot === k} data-flash={flash === k} style={{ ['--c' as string]: TONE[k] }} onMouseEnter={() => setHot(k)} onMouseLeave={() => setHot(null)}>{children}</mark>;
  const row = (k: Key, icon: string, label: string, children: ReactNode, note?: string) => <li key={k} className="k-fact" data-hot={hot === k} style={{ ['--c' as string]: TONE[k] }} onMouseEnter={() => setHot(k)} onMouseLeave={() => setHot(null)}>
    <span className="k-fact-ico"><I n={icon} size={14} /></span><span className="k-fact-l">{label}</span><span className="k-fact-v">{children}</span>{note && <span className="k-fact-n">{note}</span>}</li>;
  return <div className="k-intent">
    <div className="k-intent-ask"><p>Book a quiet hotel in {w('place', 'Lisbon')} for {w('people', `${people} of us`)}, {w('dates', 'May 14 to 16')}, under {w('budget', eur(budget))}, close to {w('near', AREAS[near])}{rooms >= 0 && <>, with {w('rooms', ROOMS[rooms])}</>}.</p></div>
    <div className="k-intent-card">
      <header className="k-intent-head"><AgentOrb size={20} state={run === 'busy' ? 'working' : rooms < 0 ? 'waiting' : 'idle'} /><b>Here is what I understood</b><span>{rooms < 0 ? '1 question' : 'Ready'}</span></header>
      <ul className="k-facts">
        {row('place', 'map-pin', 'City', <><span>Lisbon, Portugal</span></>)}
        {row('people', 'users', 'Guests', <><span className="k-step"><button aria-label="One fewer guest" disabled={people <= 2} onClick={() => change('people', () => setPeople(people - 1))}><I n="minus" size={12} stroke={2.2} /></button><span>{people}</span><button aria-label="One more guest" disabled={people >= 30} onClick={() => change('people', () => setPeople(people + 1))}><I n="plus" size={12} stroke={2.2} /></button></span></>)}
        {row('dates', 'calendar', 'Dates', <><span>Thu 14 to Sat 16 May</span></>, "2 nights")}
        {row('budget', 'wallet', 'Budget', <><span className="k-opts">{BUDGETS.map((b) => <button key={b} aria-pressed={b === budget} onClick={() => change('budget', () => setBudget(b))}>{eur(b)}</button>)}</span></>, `${eur(Math.round(budget / people))} each`)}
        {row('near', 'navigation', 'Near', <><select className="k-sel" aria-label="Neighbourhood" value={near} onChange={(e) => change('near', () => setNear(+e.target.value))}>{AREAS.map((a, i) => <option key={a} value={i}>{a}</option>)}</select></>)}
        <li className="k-fact k-fact-q" data-done={rooms >= 0} style={{ ['--c' as string]: TONE.rooms }} onMouseEnter={() => setHot('rooms')} onMouseLeave={() => setHot(null)}>
          <span className="k-fact-ico"><I n={rooms >= 0 ? 'check' : 'help'} size={14} stroke={rooms >= 0 ? 2.4 : undefined} /></span><span className="k-fact-l">Rooms</span>
          <span className="k-fact-v">{rooms < 0 ? <span className="k-q">You did not say. Shared or single?</span> : null}<span className="k-opts">{ROOMS.map((r, i) => <button key={r} aria-pressed={rooms === i} onClick={() => change('rooms', () => setRooms(i))}>{r.split(' ').slice(0, 2).join(' ')}</button>)}</span></span></li>
      </ul>
      <footer className="k-intent-foot">
        <span className="k-intent-status" aria-live="polite">{run === 'done' ? <><I n="circle-check" size={15} style="fill" color="#12a06a" />4 hotels fit. 2 are in {AREAS[near]}.</> : run === 'busy' ? <><span className="k-spinner" />Checking 38 hotels</> : rooms < 0 ? 'Answer one question to start' : 'Nothing booked until you choose'}</span>
        <button className="k-btn k-btn-ink k-press" disabled={rooms < 0 || run === 'busy'} onClick={() => setRun('busy')}>{run === 'done' ? 'Search again' : 'Start search'}</button>
      </footer>
    </div>
  </div>;
}
