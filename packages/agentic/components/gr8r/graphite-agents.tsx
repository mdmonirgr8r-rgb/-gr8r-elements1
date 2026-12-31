'use client';
import { useState } from 'react';
import { I } from '@/components/gr8r/graphite-ui';
import { Avatar } from '@/components/gr8r/graphite-avatar';
import { Pill, Seg, Spark, useDismiss, useTick } from '@/components/gr8r/graphite-ui';

const AGENTS = [
  { n: 'Scout', job: 'Finds and reads sources', who: 'Iris Lind', tone: '#1e6ef4' },
  { n: 'Quill', job: 'Writes the report', who: 'Lena Ortiz', tone: '#7b61ff' },
  { n: 'Forge', job: 'Builds the price table', who: 'Omar Haddad', tone: '#e5484d' },
  { n: 'Verity', job: 'Checks every claim', who: 'Owen Clarke', tone: '#c47a0a' },
];

/** 11. Agent status capsule: what one agent is doing now. Pause it or open its step. */
export function StatusCapsule() {
  const steps = ['Reading page 4 of 6', 'Comparing two totals', 'Writing the summary', 'Done, 6 sources used'];
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const done = i === steps.length - 1;
  useTick(() => setI((v) => Math.min(v + 1, steps.length - 1)), 2200, !paused && !done);
  return (
    <div className="gf gf-row" style={{ gap: 10, padding: '6px 6px 6px 8px', borderRadius: 999, background: 'var(--g-plate)', boxShadow: 'var(--gr8r-rest)', width: 'min(360px,100%)' }}>
      <Avatar name="Iris Lind" size={28} />
      <div className="gf-col gf-sp" style={{ gap: 0 }}>
        <span className="gf-row" style={{ gap: 6, fontSize: 12.5, fontWeight: 560 }}>Scout <span className={`gf-dot ${done ? 'ok' : paused ? 'warn' : 'live'}`} /></span>
        <span key={i} className="gf-s gf-ellip gf-in" aria-live="polite">{paused ? 'Paused' : steps[i]}</span>
      </div>
      {done ? <Pill size="xs" tone="soft" icon="refresh" onClick={() => setI(0)}>Again</Pill>
        : <Pill size="sm" tone="soft" iconOnly icon={paused ? 'play' : 'pause'} aria-label={paused ? 'Resume' : 'Pause'} onClick={() => setPaused(!paused)} />}
    </div>
  );
}

/** 12. Agent roster: the team and their state. Pick one to see what it is working on. */
export function Roster() {
  const st = ['Working', 'Waiting for you', 'Needs a retry', 'Idle'];
  const [sel, setSel] = useState(0);
  const a = AGENTS[sel];
  return (
    <div className="gf gf-card gf-col" style={{ gap: 4 }}>
      <div className="gf-row"><span className="gf-t">Team</span><span className="gf-s gf-sp">4 agents</span><Pill size="xs" tone="soft" icon="plus">Add</Pill></div>
      <div className="gf-list" role="listbox" aria-label="Agents" style={{ marginTop: 6 }}>
        {AGENTS.map((x, k) => (
          <button key={x.n} type="button" role="option" aria-selected={sel === k} className={`gf-item ${sel === k ? 'on' : ''}`} onClick={() => setSel(k)}>
            <Avatar name={x.who} size={30} />
            <span className="gf-col gf-sp" style={{ gap: 0 }}><span style={{ fontWeight: 540 }}>{x.n}</span><span className="gf-s gf-ellip">{x.job}</span></span>
            <span className={`gf-tag ${k === 0 ? 'brand' : k === 1 ? 'warn' : k === 2 ? 'bad' : ''}`}>{st[k]}</span>
          </button>
        ))}
      </div>
      <div key={sel} className="gf-box gf-in gf-col" style={{ gap: 6, marginTop: 6 }}>
        <span className="gf-xs">{a.n} is on</span>
        <span style={{ fontWeight: 520 }}>{['Grid storage report, page 4 of 6', 'Approve sending to 14 people', 'Price table, step 3 failed', 'Nothing right now'][sel]}</span>
        <div className="gf-bar"><i style={{ width: `${[66, 90, 40, 0][sel]}%`, background: a.tone }} /></div>
      </div>
    </div>
  );
}

/** 13. Agent plan: the steps it will take. Open a step for detail, skip the ones you do not need. */
export function Plan() {
  const [steps, setSteps] = useState([
    { t: 'Plan the research', d: 'Three questions to answer', s: 'done' },
    { t: 'Search for sources', d: '14 pages found, 6 kept', s: 'done' },
    { t: 'Read the sources', d: 'Page 4 of 6', s: 'run' },
    { t: 'Check the claims', d: 'Two totals do not match yet', s: 'todo' },
    { t: 'Write the report', d: 'About 900 words', s: 'todo' },
  ]);
  const [open, setOpen] = useState(2);
  const done = steps.filter((s) => s.s === 'done').length;
  return (
    <div className="gf gf-card gf-col">
      <div className="gf-row"><Spark size={15} /><span className="gf-t gf-sp">Grid storage report</span><span className="gf-s gf-num">{done} of {steps.filter((s) => s.s !== 'skip').length}</span></div>
      <div className="gf-col" style={{ gap: 2, marginTop: 4 }}>
        {steps.map((s, k) => (
          <div key={s.t} className="gf-tline" style={{ paddingBottom: 4 }}>
            <span className={`gf-dot ${s.s === 'done' ? 'ok' : s.s === 'run' ? 'live' : ''}`} />
            <button type="button" className="gf-row" style={{ width: '100%', textAlign: 'left' }} aria-expanded={open === k} onClick={() => setOpen(open === k ? -1 : k)}>
              <span className="gf-sp" style={{ fontWeight: s.s === 'run' ? 560 : 450, color: s.s === 'skip' ? 'var(--gr8r-ink-4)' : undefined, textDecoration: s.s === 'skip' ? 'line-through' : undefined }}>{s.t}</span>
              <I n={open === k ? 'chevron-up' : 'chevron-down'} size={13} />
            </button>
            {open === k && (
              <div className="gf-row gf-in" style={{ marginTop: 4 }}>
                <span className="gf-s gf-sp">{s.d}</span>
                {s.s === 'todo' && <Pill size="xs" tone="soft" onClick={() => setSteps(steps.map((x, j) => (j === k ? { ...x, s: 'skip' } : x)))}>Skip</Pill>}
                {s.s === 'skip' && <Pill size="xs" tone="soft" onClick={() => setSteps(steps.map((x, j) => (j === k ? { ...x, s: 'todo' } : x)))}>Keep</Pill>}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** 14. Agent board: work in three columns. Move a card from its menu. */
export function Board() {
  const cols = ['To do', 'Working', 'Done'];
  const [cards, setCards] = useState([
    { t: 'Compare battery prices by region', c: 0, who: 'Iris Lind' },
    { t: 'Read six sources on storage', c: 1, who: 'Lena Ortiz' },
    { t: 'Write the test for the import', c: 1, who: 'Omar Haddad' },
    { t: 'Clean the March export', c: 2, who: 'Anna Kowal' },
  ]);
  const [menu, setMenu] = useState(-1);
  const ref = useDismiss(menu > -1, () => setMenu(-1));
  return (
    <div ref={ref} className="gf gf-card w" style={{ background: 'var(--gr8r-soft)' }}>
      <div className="gf-kan">
        {cols.map((c, ci) => (
          <div key={c} className="gf-col" style={{ gap: 6 }}>
            <div className="gf-row gf-s" style={{ fontWeight: 520 }}><span className="gf-sp">{c}</span><span className="gf-num">{cards.filter((x) => x.c === ci).length}</span></div>
            {cards.map((x, k) => x.c === ci && (
              <div key={x.t} className="gf-kcard gf-in" style={{ position: 'relative' }}>
                <div className="gf-row" style={{ alignItems: 'flex-start' }}>
                  <span className="gf-sp" style={{ lineHeight: 1.35 }}>{x.t}</span>
                  <button type="button" aria-label={`Move ${x.t}`} aria-expanded={menu === k} onClick={() => setMenu(menu === k ? -1 : k)}><I n="more" size={14} /></button>
                </div>
                <div className="gf-row" style={{ marginTop: 8 }}><Avatar name={x.who} size={18} /></div>
                {menu === k && (
                  <div className="gf-menu" style={{ top: 26, right: 4, minWidth: 140 }} role="menu">
                    {cols.map((to, ti) => ti !== ci && <button key={to} type="button" role="menuitem" onClick={() => { setCards(cards.map((y, j) => (j === k ? { ...y, c: ti } : y))); setMenu(-1); }}><I n="arrow-right" size={13} />Move to {to}</button>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** 15. Handoff: one agent passes work to another with a note. Accept it or send it back. */
export function Handoff() {
  const [s, setS] = useState<'wait' | 'ok' | 'back'>('wait');
  return (
    <div className="gf gf-card gf-col" style={{ gap: 12 }}>
      <div className="gf-row" style={{ justifyContent: 'center', gap: 14 }}>
        <div className="gf-col" style={{ alignItems: 'center', gap: 4 }}><Avatar name="Iris Lind" size={40} /><span className="gf-s">Scout</span></div>
        <div className="gf-col gf-sp" style={{ alignItems: 'center', gap: 2, maxWidth: 120 }}>
          <span className="gf-xs">{s === 'back' ? 'Sent back' : 'Hands over'}</span>
          <svg width="100%" height="10" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="5" x2="100" y2="5" stroke={s === 'back' ? 'var(--gr8r-warn)' : 'var(--gr8r-brand)'} strokeDasharray="3 3" strokeWidth="1.4" /></svg>
          <span className="gf-m gf-xs">6 sources</span>
        </div>
        <div className="gf-col" style={{ alignItems: 'center', gap: 4 }}><Avatar name="Lena Ortiz" size={40} /><span className="gf-s">Quill</span></div>
      </div>
      <div className="gf-box" style={{ fontSize: 12.5 }}>Six sources are read. Two totals differ by 4%, I marked them. Start with section 2.</div>
      {s === 'wait' ? (
        <div className="gf-row" style={{ justifyContent: 'flex-end' }}><Pill size="sm" tone="soft" onClick={() => setS('back')}>Send back</Pill><Pill size="sm" icon="check" onClick={() => setS('ok')}>Accept</Pill></div>
      ) : (
        <div className="gf-row gf-in"><I n={s === 'ok' ? 'circle-check' : 'corner-down-right'} size={15} /><span className="gf-s gf-sp">{s === 'ok' ? 'Quill started writing' : 'Scout will check the totals again'}</span><button type="button" className="gf-xs" onClick={() => setS('wait')}>Undo</button></div>
      )}
    </div>
  );
}

/** 16. Agent queue: jobs in the order they will run. Move them up or down, or remove one. */
export function Queue() {
  const [q, setQ] = useState(['Weekly sales summary', 'Reply to 12 tickets', 'Update the price list', 'Translate the FAQ']);
  const mv = (k: number, d: number) => { const n = [...q]; [n[k], n[k + d]] = [n[k + d], n[k]]; setQ(n); };
  return (
    <div className="gf gf-card gf-col" style={{ gap: 6 }}>
      <div className="gf-row"><span className="gf-t gf-sp">Next up</span><span className="gf-s">Runs one at a time</span></div>
      {q.map((t, k) => (
        <div key={t} className="gf-row gf-inset" style={{ padding: '8px 10px' }}>
          <span className="gf-m gf-xs" style={{ width: 14 }}>{k + 1}</span>
          <span className="gf-sp gf-ellip">{t}</span>
          {k === 0 && <span className="gf-tag brand">Next</span>}
          <button type="button" aria-label={`Move ${t} up`} disabled={!k} onClick={() => mv(k, -1)} style={{ opacity: k ? 1 : 0.3 }}><I n="chevron-up" size={14} /></button>
          <button type="button" aria-label={`Move ${t} down`} disabled={k === q.length - 1} onClick={() => mv(k, 1)} style={{ opacity: k < q.length - 1 ? 1 : 0.3 }}><I n="chevron-down" size={14} /></button>
          <button type="button" aria-label={`Remove ${t}`} onClick={() => setQ(q.filter((_, j) => j !== k))}><I n="close" size={13} /></button>
        </div>
      ))}
      {!q.length && <span className="gf-s" style={{ textAlign: 'center', padding: 12 }}>The queue is empty</span>}
    </div>
  );
}

/** 17. Agent switcher: choose who answers, with what each one is good at. */
export function Switcher() {
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  const ref = useDismiss(open, () => setOpen(false));
  const a = AGENTS[sel];
  return (
    <div ref={ref} className="gf" style={{ position: 'relative', width: 'min(280px,100%)' }}>
      <button type="button" className="gf-row" aria-expanded={open} onClick={() => setOpen(!open)} style={{ width: '100%', padding: '8px 12px 8px 8px', borderRadius: 14, background: 'var(--g-plate)', boxShadow: open ? 'var(--gr8r-lift)' : 'var(--gr8r-rest)', transition: 'box-shadow .42s var(--gr8r-ease)' }}>
        <Avatar name={a.who} size={30} />
        <span className="gf-col gf-sp" style={{ gap: 0, textAlign: 'left' }}><span style={{ fontWeight: 560 }}>{a.n}</span><span className="gf-s gf-ellip">{a.job}</span></span>
        <I n="chevron-down" size={14} />
      </button>
      {open && (
        <div className="gf-menu" style={{ top: 54, left: 0, right: 0 }} role="listbox">
          {AGENTS.map((x, k) => (
            <button key={x.n} type="button" role="option" aria-selected={sel === k} style={{ height: 46 }} onClick={() => { setSel(k); setOpen(false); }}>
              <Avatar name={x.who} size={24} /><span className="gf-col gf-sp" style={{ gap: 0 }}><span>{x.n}</span><span className="gf-xs">{x.job}</span></span>
              {sel === k && <I n="check" size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** 18. Run timeline: the last four runs as bars. Hover a part to see how long it took. */
export function RunTimeline() {
  const runs = [
    { r: 48, p: [3, 14, 10] }, { r: 47, p: [3, 26, 13] }, { r: 46, p: [3, 13, 12] }, { r: 45, p: [4, 14, 11] },
  ];
  const names = ['Plan', 'Read', 'Write'];
  const col = ['#c9d9fb', '#b9e3c9', '#cfc6ff'];
  const [hv, setHv] = useState<string | null>(null);
  return (
    <div className="gf gf-card gf-col" style={{ gap: 10 }}>
      <div><div className="gf-t">Last 4 runs</div><div className="gf-s">Usually 29 s</div></div>
      <div className="gf-row gf-xs gf-m"><span className="gf-sp">0 s</span><span className="gf-sp" style={{ textAlign: 'center' }}>20 s</span><span>45 s</span></div>
      {runs.map((x) => {
        const tot = x.p.reduce((a, b) => a + b, 0);
        const slow = tot > 35;
        return (
          <div key={x.r} className="gf-col" style={{ gap: 4 }}>
            <div className="gf-row gf-s"><span className={`gf-sp ${slow ? 'gf-warn' : ''}`}>Run {x.r}</span><span className="gf-num">{hv?.startsWith(`${x.r}:`) ? hv.split(':')[1] : `${tot} s`}</span></div>
            <div className="gf-row" style={{ gap: 2, width: `${(tot / 45) * 100}%` }}>
              {x.p.map((d, k) => (
                <button key={k} type="button" onMouseEnter={() => setHv(`${x.r}:${names[k]} ${d} s`)} onMouseLeave={() => setHv(null)} onFocus={() => setHv(`${x.r}:${names[k]} ${d} s`)} onBlur={() => setHv(null)}
                  aria-label={`Run ${x.r}, ${names[k]}, ${d} seconds`} style={{ flex: d, height: 22, borderRadius: 6, background: slow && k === 1 ? '#fbe3bf' : col[k], fontSize: 11, textAlign: 'left', paddingLeft: 6, overflow: 'hidden', whiteSpace: 'nowrap', color: 'var(--gr8r-ink-2)' }}>{d > 5 ? names[k] : ''}</button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** 19. Agent org chart: a lead with its team. Fold a team, open an agent. */
export function OrgChart() {
  const [open, setOpen] = useState(true);
  const [sel, setSel] = useState<string | null>(null);
  const Node = ({ n, who, sub }: { n: string; who: string; sub: string }) => (
    <button type="button" onClick={() => setSel(sel === n ? null : n)} aria-pressed={sel === n} className="gf-row gf-kcard" style={{ gap: 8, padding: '7px 10px', boxShadow: sel === n ? '0 0 0 1.5px var(--gr8r-brand)' : undefined, textAlign: 'left' }}>
      <Avatar name={who} size={22} /><span className="gf-col" style={{ gap: 0 }}><span style={{ fontWeight: 540, fontSize: 12 }}>{n}</span><span className="gf-xs">{sub}</span></span>
    </button>
  );
  return (
    <div className="gf gf-card w gf-col" style={{ alignItems: 'center', gap: 0 }}>
      <Node n="Atlas" who="Daniel Weiss" sub="Leads the report" />
      <button type="button" className="gf-xs gf-row" style={{ gap: 3, margin: '6px 0' }} aria-expanded={open} onClick={() => setOpen(!open)}><I n={open ? 'chevron-up' : 'chevron-down'} size={12} />{open ? 'Fold team' : 'Show 4 agents'}</button>
      {open && (
        <div className="gf-in" style={{ width: '100%', borderTop: '1px solid var(--gr8r-line)', paddingTop: 12, display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>
          {AGENTS.map((a) => <Node key={a.n} n={a.n} who={a.who} sub={a.job} />)}
        </div>
      )}
      <div className="gf-s" style={{ marginTop: 12, minHeight: 18 }} aria-live="polite">{sel ? `${sel}: ${sel === 'Atlas' ? '4 agents report here' : 'spent $0.52 today, 2 runs'}` : 'Pick an agent to see its day'}</div>
    </div>
  );
}

/** 20. Agent heartbeat: live activity per minute. Pause the feed or switch the agent. */
export function Heartbeat() {
  const [who, setWho] = useState<'scout' | 'quill'>('scout');
  const [live, setLive] = useState(true);
  const [pts, setPts] = useState(() => Array.from({ length: 28 }, (_, i) => 40 + Math.round(Math.sin(i / 2) * 18 + ((i * 7) % 9))));
  useTick(() => setPts((p) => [...p.slice(1), 30 + Math.round(Math.random() * 45)]), 900, live);
  const scale = who === 'scout' ? 1 : 0.6;
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${i * (300 / 27)} ${90 - v * scale}`).join(' ');
  return (
    <div className="gf gf-card gf-col" style={{ gap: 10 }}>
      <div className="gf-row"><Seg size="sm" label="Agent" value={who} onChange={setWho} options={[['scout', 'Scout'], ['quill', 'Quill']]} /><span className="gf-sp" /><Pill size="xs" tone="soft" icon={live ? 'pause' : 'play'} onClick={() => setLive(!live)}>{live ? 'Live' : 'Paused'}</Pill></div>
      <div className="gf-row" style={{ alignItems: 'baseline', gap: 6 }}><span className="gf-big">{Math.round(pts[27] * scale)}</span><span className="gf-s">actions a minute</span></div>
      <svg viewBox="0 0 300 90" width="100%" height="90" aria-hidden="true"><path d={d} fill="none" stroke="var(--gr8r-brand)" strokeWidth="1.6" strokeLinejoin="round" /><circle cx="300" cy={90 - pts[27] * scale} r="3" fill="var(--gr8r-brand)" /></svg>
    </div>
  );
}
