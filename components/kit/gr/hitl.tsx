'use client';
import { useEffect, useRef, useState } from 'react';
import { I } from '../../ui';
import { Avatar } from '../avatar';
import { Check, DotBar, Pill, Switch, useTick } from './ui';

/** 31. Approval card: the agent asks before it acts, with the facts it will act on. */
export function ApprovalCardDemo() {
  const [s, setS] = useState<'ask' | 'sent' | 'no'>('ask');
  const [edit, setEdit] = useState(false);
  const [subj, setSubj] = useState('Your March report is ready');
  return (
    <div className="g g-card g-col" style={{ gap: 12 }}>
      <div className="g-row"><Avatar name="Owen Clarke" size={30} /><div className="g-col g-sp" style={{ gap: 0 }}><span className="g-s">Verity asks</span><span className="g-t">Send the report to 14 people</span></div></div>
      <div className="g-inset g-col" style={{ gap: 7, fontSize: 12.5 }}>
        <div className="g-row"><span className="g-s" style={{ width: 64 }}>To</span><span className="g-sp">Finance team, 14 people</span></div>
        <div className="g-row"><span className="g-s" style={{ width: 64 }}>Subject</span>{edit ? <input autoFocus value={subj} onChange={(e) => setSubj(e.target.value)} onBlur={() => setEdit(false)} aria-label="Subject" className="g-sp" style={{ border: 0, outline: 'none', background: 'var(--gr8r-soft)', borderRadius: 6, padding: '2px 6px' }} /> : <button type="button" className="g-sp g-ellip" style={{ textAlign: 'left' }} onClick={() => setEdit(true)}>{subj} <I n="edit" size={11} /></button>}</div>
        <div className="g-row"><span className="g-s" style={{ width: 64 }}>Risk</span><span className="g-tag warn">Medium</span><span className="g-s">Mail cannot be called back</span></div>
      </div>
      {s === 'ask' ? (
        <div className="g-row"><Pill size="sm" tone="dark" icon="check" onClick={() => setS('sent')}>Send it</Pill><Pill size="sm" tone="soft" icon="close" onClick={() => setS('no')}>Reject</Pill></div>
      ) : (
        <div className="g-row g-in"><span className={`g-dot ${s === 'sent' ? 'ok' : 'bad'}`} /><span className="g-s g-sp">{s === 'sent' ? 'Sent to 14 people at 09:42' : 'Rejected. Verity will not send it.'}</span><button type="button" className="g-xs" onClick={() => setS('ask')}>Undo</button></div>
      )}
    </div>
  );
}

/** 32. Pay approval: the agent held back one invoice. See why, then hold to pay the rest. */
export function PayApprovalDemo() {
  const inv = [
    { n: 'Harbor Print', a: 1850, flag: true, hist: [0.62, 0.64, 0.63, 0.66, 0.63, 1] },
    { n: 'Northwind Studio', a: 2240, flag: false, hist: [0.7, 0.72, 0.71, 0.7, 0.72, 0.73] },
    { n: 'Lumen Hosting', a: 1070, flag: false, hist: [0.5, 0.5, 0.52, 0.5, 0.51, 0.5] },
  ];
  const [sel, setSel] = useState(0);
  const [inc, setInc] = useState([false, true, true]);
  const [p, setP] = useState(0);
  const [paid, setPaid] = useState(false);
  const raf = useRef(0);
  const total = inv.reduce((a, x, k) => a + (inc[k] ? x.a : 0), 0);
  const n = inc.filter(Boolean).length;
  const x = inv[sel];
  const hold = () => { if (paid || !n) return; const t0 = performance.now(); const f = (t: number) => { const v = Math.min(1, (t - t0) / 900); setP(v); if (v < 1) raf.current = requestAnimationFrame(f); else setPaid(true); }; raf.current = requestAnimationFrame(f); };
  const stop = () => { cancelAnimationFrame(raf.current); if (!paid) setP(0); };
  return (
    <div className="g g-card g-col" style={{ gap: 12, width: 'min(420px,100%)' }}>
      <div className="g-row" style={{ gap: 6, flexWrap: 'wrap' }}>
        {inv.map((v, k) => (
          <button key={v.n} type="button" className={`g-chip ${sel === k ? 'on' : ''}`} onClick={() => setSel(k)}>{v.n}{v.flag ? <I n="flag" size={12} /> : inc[k] ? <I n="check" size={12} /> : null}</button>
        ))}
      </div>
      <div className="g-box g-col" style={{ gap: 10 }}>
        <div className="g-row" style={{ alignItems: 'flex-start' }}>
          <div className="g-col g-sp" style={{ gap: 0 }}><span className="g-s">{x.n}</span><span className="g-big">${x.a.toLocaleString('en-US')}</span><span className="g-s">Due Friday</span></div>
          <Switch on={inc[sel]} label={`Include ${x.n}`} onChange={(v) => setInc(inc.map((o, k) => (k === sel ? v : o)))} />
        </div>
        <div className="g-row" style={{ alignItems: 'flex-end', gap: 6, height: 70 }}>
          {x.hist.map((h, k) => <div key={k} className="g-col g-sp" style={{ alignItems: 'center', gap: 4 }}><span style={{ width: '100%', height: h * 52, display: 'block' }}><DotBar h={1} rows={Math.max(4, Math.round(h * 13))} color={k === 5 ? (x.flag ? 'var(--gr8r-bad)' : 'var(--gr8r-brand)') : 'var(--g-sand)'} on={k === 5} /></span><span className="g-xs">{['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Now'][k]}</span></div>)}
        </div>
        {x.flag && <div className="g-col" style={{ gap: 4, fontSize: 12.5 }}><span className="g-row" style={{ gap: 6 }}><I n="check" size={13} />Matches order 2044</span><span className="g-row g-bad" style={{ gap: 6 }}><I n="flag" size={13} />$430 more than last time</span></div>}
      </div>
      <div className="g-row">
        <div className="g-col" style={{ gap: 0 }}><span className="g-xs">To pay</span><span className="g-num" style={{ fontWeight: 600 }}>${total.toLocaleString('en-US')}</span></div>
        <span className="g-sp" />
        <Pill size="sm" tone="soft" onClick={() => setInc([false, false, false])}>Decline</Pill>
        <Pill size="sm" tone={paid ? 'soft' : 'dark'} disabled={!n && !paid} onPointerDown={hold} onPointerUp={stop} onPointerLeave={stop} onKeyDown={(e) => { if (e.key === 'Enter' && !e.repeat) hold(); }} onKeyUp={stop} style={{ minWidth: 112 }}>
          <span className="g-fill" style={{ transform: `scaleX(${p})` }} />{paid ? `Paid ${n}` : `Hold to pay ${n}`}
        </Pill>
      </div>
    </div>
  );
}

/** 33. Change review: accept or undo each edit the agent made to your text. */
export function ChangeReviewDemo() {
  const ch = [['We will ship on Friday', 'We plan to ship on Friday'], ['refunds are always given', 'refunds follow our policy'], ['call us any time', 'call us 9:00 to 17:00']];
  const [st, setSt] = useState<(boolean | null)[]>([null, null, null]);
  const left = st.filter((v) => v === null).length;
  return (
    <div className="g g-card g-col" style={{ gap: 10 }}>
      <div className="g-row"><span className="g-t g-sp">3 edits to your reply</span><span className="g-s g-num">{left} left</span></div>
      {ch.map(([a, b], k) => (
        <div key={a} className="g-inset g-col" style={{ gap: 6, opacity: st[k] === null ? 1 : 0.65 }}>
          <span style={{ fontSize: 12.5 }}><del className="g-bad" style={{ textDecorationThickness: 1 }}>{a}</del><br /><ins className="g-ok" style={{ textDecoration: 'none' }}>{b}</ins></span>
          <div className="g-row" style={{ gap: 6 }}>
            {st[k] === null ? <><Pill size="xs" icon="check" onClick={() => setSt(st.map((v, j) => (j === k ? true : v)))}>Accept</Pill><Pill size="xs" tone="soft" onClick={() => setSt(st.map((v, j) => (j === k ? false : v)))}>Keep mine</Pill></>
              : <><span className="g-s g-sp">{st[k] ? 'Accepted' : 'Kept yours'}</span><button type="button" className="g-xs" onClick={() => setSt(st.map((v, j) => (j === k ? null : v)))}>Undo</button></>}
          </div>
        </div>
      ))}
      <Pill size="sm" disabled={left > 0} style={{ alignSelf: 'flex-end' }}>Send reply</Pill>
    </div>
  );
}

/** 34. Clarify: the agent is unsure and offers its readings. Pick one, or write your own. */
export function ClarifyDemo() {
  const opts = [['Last calendar month', 'March 1 to 31'], ['Last 30 days', 'March 12 to April 10'], ['This quarter so far', 'Since April 1']];
  const [pick, setPick] = useState<number | null>(null);
  const [own, setOwn] = useState('');
  return (
    <div className="g g-card g-col" style={{ gap: 10 }}>
      <div className="g-row" style={{ alignItems: 'flex-start' }}><span className="g-tag warn">Not sure</span><span className="g-sp" style={{ fontWeight: 520 }}>&ldquo;Last month&rdquo; could mean three things. Which one?</span></div>
      <div className="g-col" role="radiogroup" aria-label="Meaning" style={{ gap: 6 }}>
        {opts.map(([a, b], k) => (
          <button key={a} type="button" role="radio" aria-checked={pick === k} className="g-row g-inset" onClick={() => { setPick(k); setOwn(''); }} style={{ textAlign: 'left', padding: '9px 12px', boxShadow: pick === k ? 'inset 0 0 0 1.5px var(--gr8r-brand)' : undefined }}>
            <span className="g-col g-sp" style={{ gap: 0 }}><span>{a}</span><span className="g-xs">{b}</span></span>{pick === k && <I n="circle-check" size={16} />}
          </button>
        ))}
      </div>
      <div className="g-input"><input value={own} onChange={(e) => { setOwn(e.target.value); setPick(null); }} placeholder="Or say it another way" aria-label="Your own meaning" /></div>
      <div className="g-row"><span className="g-xs g-sp">{pick !== null ? `Using ${opts[pick][0].toLowerCase()}` : own ? 'Using your words' : 'Nothing runs until you pick'}</span><Pill size="sm" disabled={pick === null && !own}>Continue</Pill></div>
    </div>
  );
}

/** 35. Permission request: a tool wants access. Allow once, always, or deny. */
export function PermissionDemo() {
  const [r, setR] = useState<string | null>(null);
  const [scopes, setScopes] = useState([true, true, false]);
  const sc = ['See your events', 'Create events', 'Delete events'];
  return (
    <div className="g g-card g-col" style={{ gap: 12 }}>
      <div className="g-row"><span style={{ width: 34, height: 34, borderRadius: 10, display: 'grid', placeItems: 'center', background: 'var(--g-lit)', color: 'var(--gr8r-brand)' }}><I n="calendar" size={17} /></span>
        <div className="g-col g-sp" style={{ gap: 0 }}><span className="g-t">Scout wants your calendar</span><span className="g-s">To book the review with Peter</span></div></div>
      <div className="g-col" style={{ gap: 8 }}>
        {sc.map((s, k) => <label key={s} className="g-row" style={{ cursor: 'pointer' }}><Check on={scopes[k]} label={s} onClick={() => setScopes(scopes.map((v, j) => (j === k ? !v : v)))} /><span className="g-sp">{s}</span>{k === 2 && <span className="g-tag bad">Risky</span>}</label>)}
      </div>
      {r ? <div className="g-row g-in"><I n={r === 'Denied' ? 'lock' : 'shield-check'} size={15} /><span className="g-s g-sp">{r}{r !== 'Denied' ? `: ${scopes.filter(Boolean).length} of 3 scopes` : ''}</span><button type="button" className="g-xs" onClick={() => setR(null)}>Change</button></div>
        : <div className="g-row" style={{ gap: 6, flexWrap: 'wrap' }}><Pill size="sm" onClick={() => setR('Allowed once')}>Allow once</Pill><Pill size="sm" tone="soft" onClick={() => setR('Always allowed')}>Always</Pill><span className="g-sp" /><Pill size="sm" tone="ghost" onClick={() => setR('Denied')}>Deny</Pill></div>}
    </div>
  );
}

/** 36. Claim check: tick the claims you have verified before the report goes out. */
export function ClaimCheckDemo() {
  const cl = [['Storage grew by 9.2 GW in 2025', 'example.com, page 4'], ['Prices fell for the third year', 'example.org, table 2'], ['Permits take 14 months', 'No source found']];
  const [ok, setOk] = useState([true, false, false]);
  const n = ok.filter(Boolean).length;
  return (
    <div className="g g-card g-col" style={{ gap: 10 }}>
      <div className="g-row"><span className="g-t g-sp">Check before sending</span><span className="g-s g-num">{n} of 3</span></div>
      <div className="g-bar"><i style={{ width: `${(n / 3) * 100}%`, background: n === 3 ? 'var(--gr8r-ok)' : undefined }} /></div>
      {cl.map(([c, s], k) => (
        <div key={c} className="g-row" style={{ alignItems: 'flex-start' }}>
          <Check on={ok[k]} label={c} onClick={() => setOk(ok.map((v, j) => (j === k ? !v : v)))} />
          <div className="g-col g-sp" style={{ gap: 0 }}><span style={{ textDecoration: ok[k] ? 'line-through' : undefined, color: ok[k] ? 'var(--gr8r-ink-3)' : undefined }}>{c}</span><span className={`g-xs ${k === 2 ? 'g-bad' : ''}`}>{s}</span></div>
        </div>
      ))}
      <Pill size="sm" tone={n === 3 ? 'brand' : 'soft'} disabled={n < 3} style={{ alignSelf: 'flex-end' }}>Send the report</Pill>
    </div>
  );
}

/** 37. Undo bar: the agent acted, you have ten seconds to take it back. */
export function UndoBarDemo() {
  const [t, setT] = useState(10);
  const [state, setState] = useState<'live' | 'undone' | 'done'>('live');
  useTick(() => setT((v) => v - 1), 1000, state === 'live' && t > 0);
  useEffect(() => { if (t === 0 && state === 'live') setState('done'); }, [t, state]);
  return (
    <div className="g g-col" style={{ alignItems: 'center', gap: 12, width: 'min(380px,100%)' }}>
      <div className="g-row" style={{ width: '100%', padding: '8px 8px 8px 14px', borderRadius: 999, background: '#1d1d1f', color: '#fff', boxShadow: '0 8px 24px -8px rgba(0,0,0,.4)' }}>
        <span className="g-sp g-ellip" aria-live="polite" style={{ fontSize: 12.5 }}>{state === 'undone' ? 'Undone. The 32 emails are back.' : state === 'done' ? 'Archived 32 emails' : 'Archived 32 newsletters'}</span>
        {state === 'live' && <>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="2" /><circle cx="10" cy="10" r="8" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray={50.3} strokeDashoffset={50.3 * (1 - t / 10)} transform="rotate(-90 10 10)" style={{ transition: 'stroke-dashoffset 1s linear' }} /></svg>
          <Pill size="xs" tone="soft" onClick={() => setState('undone')}>Undo</Pill>
        </>}
      </div>
      <button type="button" className="g-xs" onClick={() => { setT(10); setState('live'); }}>Run it again</button>
    </div>
  );
}

/** 38. Spend cap: how much the agent may spend alone. Above the line it asks you. */
export function SpendCapDemo() {
  const [cap, setCap] = useState(200);
  const reqs = [['Domain renewal', 18], ['Ad credits', 150], ['New laptop', 1240], ['Stock photos', 64]] as const;
  return (
    <div className="g g-card g-col" style={{ gap: 12 }}>
      <div className="g-row"><span className="g-t g-sp">Spend without asking</span><span className="g-big" style={{ fontSize: 22 }}>${cap}</span></div>
      <input type="range" className="g-range" min={0} max={1500} step={10} value={cap} onChange={(e) => setCap(+e.target.value)} aria-label="Limit in dollars" />
      <div className="g-col" style={{ gap: 6 }}>
        {reqs.map(([n, a]) => (
          <div key={n} className="g-row" style={{ fontSize: 12.5 }}><span className={`g-dot ${a <= cap ? 'ok' : 'warn'}`} /><span className="g-sp">{n}</span><span className="g-num">${a}</span><span className={`g-tag ${a <= cap ? 'ok' : 'warn'}`} style={{ width: 64, justifyContent: 'center' }}>{a <= cap ? 'Pays' : 'Asks you'}</span></div>
        ))}
      </div>
    </div>
  );
}

/** 39. Escalation: the agent hands a case to a person. Pick who takes it. */
export function EscalationDemo() {
  const ppl = ['Sofia Reyes', 'Nadia Rahman', 'Kai Santos'];
  const [who, setWho] = useState<string | null>(null);
  return (
    <div className="g g-card g-col" style={{ gap: 12 }}>
      <div className="g-row"><span className="g-tag bad">Needs a person</span><span className="g-xs g-sp">Ticket 8812</span><span className="g-xs">2 min ago</span></div>
      <div><div className="g-t">Customer asks for a refund over $500</div><div className="g-s">Above what the agent may approve. It wrote a draft and stopped.</div></div>
      <div className="g-col" style={{ gap: 2 }}>
        {ppl.map((p, k) => (
          <button key={p} type="button" className={`g-item ${who === p ? 'on' : ''}`} aria-pressed={who === p} onClick={() => setWho(p)}>
            <Avatar name={p} size={26} presence={k === 2 ? 'away' : 'online'} /><span className="g-sp">{p}</span><span className="g-xs">{['3 open', '1 open', 'Away'][k]}</span>{who === p && <I n="check" size={14} />}
          </button>
        ))}
      </div>
      <div className="g-row"><span className="g-s g-sp" aria-live="polite">{who ? `${who.split(' ')[0]} gets the case and the draft` : 'Nobody has it yet'}</span><Pill size="sm" disabled={!who}>Assign</Pill></div>
    </div>
  );
}

/** 40. Sign-off chain: each person signs in turn. Sign your step and the next one is asked. */
export function SignoffDemo() {
  const ppl = [['Lena Ortiz', 'Design'], ['Owen Clarke', 'Legal'], ['Peter Hale', 'Finance']];
  const [at, setAt] = useState(1);
  return (
    <div className="g g-card g-col" style={{ gap: 10 }}>
      <div className="g-row"><span className="g-t g-sp">Spring campaign</span><span className="g-s g-num">{Math.min(at, 3)} of 3 signed</span></div>
      {ppl.map(([n, r], k) => (
        <div key={n} className="g-row g-inset" style={{ padding: '8px 10px', boxShadow: k === at ? 'inset 0 0 0 1.5px var(--gr8r-brand)' : undefined }}>
          <Avatar name={n} size={26} />
          <div className="g-col g-sp" style={{ gap: 0 }}><span style={{ fontWeight: 520 }}>{n}{k === 1 ? ' (you)' : ''}</span><span className="g-xs">{r}</span></div>
          {k < at ? <span className="g-tag ok"><I n="check" size={11} />Signed</span> : k === at ? (k === 1 ? <Pill size="xs" onClick={() => setAt(2)}>Sign</Pill> : <span className="g-tag brand">Asked</span>) : <span className="g-tag">Waiting</span>}
        </div>
      ))}
      <button type="button" className="g-xs" style={{ alignSelf: 'flex-end' }} onClick={() => setAt(at >= 3 ? 1 : at === 2 ? 3 : 1)}>{at === 2 ? 'Peter signs' : 'Reset'}</button>
    </div>
  );
}
