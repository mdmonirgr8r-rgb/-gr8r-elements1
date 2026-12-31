'use client';
import { useEffect, useState } from 'react';
import { I } from '@/components/gr8r/graphite-ui';
import { Avatar } from '@/components/gr8r/graphite-avatar';
import { Pill, Seg, Spark, useFlash, useTick } from '@/components/gr8r/graphite-ui';

/** 21. Composer: ask with files attached. Remove a file, pick the mode, send. */
export function Composer() {
  const [files, setFiles] = useState(['Revenue.csv', 'Costs.csv', 'Cash.csv']);
  const [m, setM] = useState<'quick' | 'deep'>('deep');
  const [v, setV] = useState('');
  const [sent, setSent] = useState('');
  return (
    <div className="gf gf-card gf-col" style={{ gap: 10 }}>
      {sent && <div className="gf-box gf-in gf-s">Sent with {files.length} files, {m} mode: {sent}</div>}
      <div className="gf-row" style={{ flexWrap: 'wrap', gap: 6 }}>
        {files.map((f) => (
          <span key={f} className="gf-chip" style={{ paddingRight: 6 }}><I n="file-text" size={13} />{f}
            <button type="button" aria-label={`Remove ${f}`} onClick={() => setFiles(files.filter((x) => x !== f))}><I n="close" size={12} /></button></span>
        ))}
      </div>
      <textarea value={v} onChange={(e) => setV(e.target.value)} placeholder="Ask about your numbers" aria-label="Message" rows={2} style={{ border: 0, outline: 'none', resize: 'none', fontSize: 14, background: 'none' }} />
      <div className="gf-row">
        <Pill size="sm" tone="ghost" iconOnly icon="plus" aria-label="Add a file" onClick={() => setFiles([...files, `Notes ${files.length + 1}.md`])} />
        <Seg size="sm" label="Mode" value={m} onChange={setM} options={[['quick', 'Quick'], ['deep', 'Deep']]} />
        <span className="gf-sp" />
        <Pill size="sm" iconOnly icon="arrow-up-right" aria-label="Send" disabled={!v.trim()} onClick={() => { setSent(v); setV(''); }} />
      </div>
    </div>
  );
}

/** 22. Thinking state: what the agent does while you wait, with a live timer. Fold it when done. */
export function ThinkingState() {
  const steps = [['Plan the research', 'three questions to answer'], ['Search for sources', '14 pages found, 6 kept'], ['Read the sources', 'page 4 of 6'], ['Check the claims', 'two totals compared']];
  const [t, setT] = useState(0);
  const [open, setOpen] = useState(true);
  const at = Math.min(steps.length, Math.floor(t / 14));
  const done = at >= steps.length;
  useTick(() => setT((v) => v + 1), 100, !done);
  return (
    <div className="gf gf-card gf-col" style={{ gap: 10 }}>
      <button type="button" className="gf-row" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className={done ? '' : 'gf-spin'} style={{ display: 'inline-flex', color: 'var(--gr8r-ink-4)' }}>{done ? <I n="circle-check" size={16} /> : <I n="refresh" size={15} />}</span>
        <span style={{ fontWeight: 520 }}>{done ? 'Thought for' : 'Thinking'}</span><span className="gf-s gf-num">{(t / 10).toFixed(1)} s</span>
        <I n={open ? 'chevron-up' : 'chevron-down'} size={13} />
        <span className="gf-sp" />{done && <span role="button" tabIndex={0} className="gf-xs" onClick={(e) => { e.stopPropagation(); setT(0); }} onKeyDown={(e) => { if (e.key === 'Enter') setT(0); }}>Replay</span>}
      </button>
      {open && (
        <div className="gf-col gf-in" style={{ gap: 8 }}>
          {steps.map(([a, b], k) => k <= at && (
            <div key={a} className="gf-tline gf-in"><span className={`gf-dot ${k < at ? '' : 'live'}`} /><div style={{ fontWeight: k === at ? 560 : 450 }}>{a}</div><div className="gf-s">{b}</div></div>
          ))}
        </div>
      )}
    </div>
  );
}

/** 23. AI answer: citations sit in the text. Point at one to read its source. */
export function Answer() {
  const src = [['Annual storage outlook', 'example.com', 'Storage grew by 9.2 GW in 2025.'], ['Grid batteries in practice', 'example.org', 'Prices fell for the third year in a row.'], ['Permits report', 'example.net', 'Permits take 14 months on average.']];
  const [c, setC] = useState<number | null>(null);
  const [ok, flash] = useFlash();
  const [vote, setVote] = useState<0 | 1 | -1>(0);
  const Cite = ({ n }: { n: number }) => (
    <span className="gf-cite" tabIndex={0} role="button" aria-label={`Source ${n + 1}: ${src[n][0]}`} onMouseEnter={() => setC(n)} onMouseLeave={() => setC(null)} onFocus={() => setC(n)} onBlur={() => setC(null)}>
      {n + 1}{c === n && <span className="gf-tip" style={{ whiteSpace: 'normal', width: 200, textAlign: 'left', fontWeight: 400, lineHeight: 1.4, padding: 8 }}><b style={{ fontWeight: 560 }}>{src[n][0]}</b><br />{src[n][2]}</span>}
    </span>
  );
  return (
    <div className="gf gf-card gf-col" style={{ gap: 12 }}>
      <div className="gf-t">What changed in grid storage last year?</div>
      <div className="gf-row" style={{ gap: 6, overflow: 'hidden' }}>{src.slice(0, 2).map(([t, d], k) => <div key={t} className="gf-inset gf-sp" style={{ padding: 8 }}><div className="gf-ellip" style={{ fontSize: 12, fontWeight: 520 }}>{t}</div><div className="gf-xs">{k + 1} {d}</div></div>)}</div>
      <p style={{ margin: 0, lineHeight: 1.6 }}>Storage grew faster than any other source <Cite n={0} />, while battery prices kept falling <Cite n={1} />. Projects still wait on permits, about 14 months on average <Cite n={2} />.</p>
      <div className="gf-row" style={{ color: 'var(--gr8r-ink-3)' }}>
        <button type="button" aria-label="Copy answer" onClick={flash}><I n={ok ? 'check' : 'copy'} size={14} /></button>
        <button type="button" aria-label="Good answer" aria-pressed={vote === 1} onClick={() => setVote(vote === 1 ? 0 : 1)} style={{ color: vote === 1 ? 'var(--gr8r-brand)' : undefined }}><I n="thumbs-up" size={14} /></button>
        <button type="button" aria-label="Bad answer" aria-pressed={vote === -1} onClick={() => setVote(vote === -1 ? 0 : -1)} style={{ color: vote === -1 ? 'var(--gr8r-bad)' : undefined }}><I n="thumbs-down" size={14} /></button>
        <span className="gf-sp" /><span className="gf-xs">{ok ? 'Copied' : 'Answered in 3.4 s'}</span>
      </div>
    </div>
  );
}

/** 24. Follow-up questions: pick one and it is asked, the list makes room for new ones. */
export function FollowUps() {
  const all = ['How long do new projects take?', 'Why do the totals differ?', 'Which region grew most?', 'What happens to prices next year?', 'Who builds the most storage?'];
  const [asked, setAsked] = useState<string[]>([]);
  const left = all.filter((q) => !asked.includes(q)).slice(0, 3);
  return (
    <div className="gf gf-card gf-col" style={{ gap: 4 }}>
      {asked.map((q) => <div key={q} className="gf-row gf-in" style={{ justifyContent: 'flex-end' }}><span style={{ padding: '7px 12px', borderRadius: 14, background: 'var(--gr8r-brand)', color: '#fff', fontSize: 12.5 }}>{q}</span></div>)}
      <div className="gf-xs" style={{ marginTop: asked.length ? 8 : 0 }}>Ask next</div>
      {left.map((q) => (
        <button key={q} type="button" className="gf-item gf-in" onClick={() => setAsked([...asked, q])}><span className="gf-sp">{q}</span><I n="arrow-right" size={14} /></button>
      ))}
      {!left.length && <button type="button" className="gf-s" onClick={() => setAsked([])}>Start over</button>}
    </div>
  );
}

/** 25. Message actions: copy, retry, rate. A bad rating asks what went wrong. */
export function MessageActions() {
  const [ok, flash] = useFlash();
  const [v, setV] = useState(0);
  const [why, setWhy] = useState('');
  const [ver, setVer] = useState(1);
  const answers = ['Your best month was March, with $1.2M in sales.', 'March was best: $1.2M, up 18% on February.'];
  return (
    <div className="gf gf-card gf-col" style={{ gap: 10 }}>
      <div className="gf-row" style={{ alignItems: 'flex-start' }}><span style={{ color: 'var(--gr8r-brand)', marginTop: 2 }}><Spark size={16} /></span><p key={ver} className="gf-in" style={{ margin: 0 }}>{answers[(ver - 1) % 2]}</p></div>
      <div className="gf-row" style={{ gap: 4 }}>
        <Pill size="xs" tone="ghost" icon={ok ? 'check' : 'copy'} onClick={flash}>{ok ? 'Copied' : 'Copy'}</Pill>
        <Pill size="xs" tone="ghost" icon="refresh" onClick={() => setVer(ver + 1)}>Retry</Pill>
        <span className="gf-xs gf-num">{ver > 1 ? `${ver} of ${ver}` : ''}</span>
        <span className="gf-sp" />
        <Pill size="xs" tone={v === 1 ? 'on' : 'ghost'} iconOnly icon="thumbs-up" aria-label="Good" onClick={() => { setV(v === 1 ? 0 : 1); setWhy(''); }} />
        <Pill size="xs" tone={v === -1 ? 'on' : 'ghost'} iconOnly icon="thumbs-down" aria-label="Bad" onClick={() => setV(v === -1 ? 0 : -1)} />
      </div>
      {v === -1 && !why && (
        <div className="gf-row gf-in" style={{ flexWrap: 'wrap', gap: 6 }}>
          <span className="gf-s" style={{ width: '100%' }}>What went wrong?</span>
          {['Wrong number', 'Too short', 'Missed the question'].map((r) => <button key={r} type="button" className="gf-chip" onClick={() => setWhy(r)}>{r}</button>)}
        </div>
      )}
      {why && <span className="gf-s gf-in">Thanks, noted: {why.toLowerCase()}</span>}
    </div>
  );
}

/** 26. Context meter: how much the model can still read. Add or remove files and watch the room change. */
export function ContextMeter() {
  const pool = [['Report.pdf', 42, '#1e6ef4'], ['Notes.md', 18, '#e5733a'], ['Data.csv', 9, '#1a9a52'], ['Thread.txt', 14, '#7b61ff'], ['Slides.key', 22, '#c47a0a']] as const;
  const [on, setOn] = useState([0, 1, 2, 3]);
  const used = on.reduce((a, k) => a + pool[k][1], 0);
  const cap = 128;
  return (
    <div className="gf gf-card gf-col" style={{ gap: 12 }}>
      <div className="gf-row"><span className="gf-t gf-sp">Ask something about these files</span><span className={`gf-s gf-num ${used > cap * 0.8 ? 'gf-warn' : ''}`}>{used}K of {cap}K</span></div>
      <div className="gf-row" style={{ gap: 3, height: 8 }}>
        {on.map((k) => <i key={k} className="gf-in" style={{ flex: pool[k][1], height: '100%', borderRadius: 4, background: pool[k][2] }} />)}
        <i style={{ flex: cap - used, height: '100%', borderRadius: 4, background: 'repeating-linear-gradient(-45deg,var(--g-rule) 0 2px,transparent 2px 5px)' }} />
      </div>
      <div className="gf-row" style={{ flexWrap: 'wrap', gap: 6 }}>
        {pool.map(([n, t, c], k) => (
          <button key={n} type="button" aria-pressed={on.includes(k)} className={`gf-chip ${on.includes(k) ? '' : 'off'}`} style={{ opacity: on.includes(k) ? 1 : 0.55 }} onClick={() => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k])}>
            <i style={{ width: 8, height: 8, borderRadius: 2, background: c }} />{n}<span className="gf-xs gf-num">{t}K</span>
          </button>
        ))}
      </div>
      <span className="gf-xs">{on.length} files, room for {cap - used}K more tokens</span>
    </div>
  );
}

/** 27. Voice session: the real level of your voice while the agent listens. Mute, type, or stop. */
export function Voice() {
  const [mute, setMute] = useState(false);
  const [on, setOn] = useState(true);
  const [lv, setLv] = useState(() => Array.from({ length: 36 }, (_, i) => 0.3 + ((i * 7) % 10) / 14));
  useTick(() => setLv((l) => l.map((_, i) => (mute ? 0.08 : 0.15 + Math.abs(Math.sin(Date.now() / 300 + i / 2)) * 0.8 * (0.5 + ((i * 13) % 7) / 12)))), 120, on);
  return (
    <div className="gf gf-card gf-col" style={{ alignItems: 'center', gap: 14, paddingTop: 22 }}>
      <div className="gf-row" style={{ gap: 2.5, height: 44 }} aria-hidden="true">{lv.map((v, i) => <i key={i} style={{ width: 3, height: `${Math.max(8, v * 100)}%`, borderRadius: 2, background: on ? '#1d1d1f' : 'var(--g-mute2)', transition: 'height .12s' }} />)}</div>
      <div className="gf-col" style={{ alignItems: 'center', gap: 2 }}><span style={{ fontWeight: 560 }}>{!on ? 'Ended, 0:42' : mute ? 'Muted' : 'Listening'}</span><span className="gf-s">Compare the prices of the last three years</span></div>
      <div className="gf-row" style={{ gap: 12 }}>
        <Pill tone={mute ? 'on' : 'soft'} iconOnly icon="microphone" aria-label={mute ? 'Unmute' : 'Mute'} aria-pressed={mute} disabled={!on} onClick={() => setMute(!mute)} />
        <Pill tone={on ? 'ink' : 'brand'} iconOnly icon={on ? 'close' : 'microphone'} aria-label={on ? 'End' : 'Start again'} onClick={() => { setOn(!on); setMute(false); }} />
        <Pill tone="soft" iconOnly icon="keyboard" aria-label="Type instead" disabled={!on} />
      </div>
    </div>
  );
}

/** 28. Chat thread: a short thread with a typing state. Reply and the agent answers. */
export function Thread() {
  const [msgs, setMsgs] = useState<{ me: boolean; t: string }[]>([{ me: true, t: 'Can you check the March invoice?' }, { me: false, t: 'It matches order 2044. One line is $430 higher than last time.' }]);
  const [v, setV] = useState('');
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    if (!typing) return;
    const id = setTimeout(() => { setMsgs((m) => [...m, { me: false, t: 'Done. I flagged the line for Peter to review.' }]); setTyping(false); }, 1300);
    return () => clearTimeout(id);
  }, [typing]);
  const send = () => { if (!v.trim()) return; setMsgs([...msgs, { me: true, t: v }]); setV(''); setTyping(true); };
  return (
    <div className="gf gf-card gf-col" style={{ gap: 8 }}>
      {msgs.map((m, k) => (
        <div key={k} className="gf-row gf-in" style={{ justifyContent: m.me ? 'flex-end' : 'flex-start', alignItems: 'flex-end' }}>
          {!m.me && <Avatar name="Sofia Reyes" size={22} />}
          <span style={{ maxWidth: '78%', padding: '8px 12px', borderRadius: 16, background: m.me ? 'var(--gr8r-brand)' : 'var(--gr8r-soft)', color: m.me ? '#fff' : undefined, fontSize: 12.5 }}>{m.t}</span>
        </div>
      ))}
      {typing && <div className="gf-row"><Avatar name="Sofia Reyes" size={22} /><span className="gf-typing" style={{ padding: '10px 12px', borderRadius: 16, background: 'var(--gr8r-soft)' }}><i /><i /><i /></span></div>}
      <div className="gf-input" style={{ borderRadius: 999, paddingRight: 4, marginTop: 4 }}>
        <input value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Reply" aria-label="Reply" />
        <Pill size="xs" iconOnly icon="arrow-up-right" aria-label="Send" disabled={!v.trim()} onClick={send} style={{ width: 28, minHeight: 28 }} />
      </div>
    </div>
  );
}

/** 29. Code answer: code in three languages. Switch tabs and copy the one you need. */
export function CodeAnswer() {
  const code = {
    ts: <><span className="k">const</span> res = <span className="k">await</span> gr8r.ask({'{'}{'\n'}  prompt: <span className="s">'Sum March sales'</span>,{'\n'}  files: [<span className="s">'Revenue.csv'</span>],{'\n'}{'}'});</>,
    py: <><span className="c"># one call, one answer</span>{'\n'}res = gr8r.ask({'\n'}  prompt=<span className="s">&quot;Sum March sales&quot;</span>,{'\n'}  files=[<span className="s">&quot;Revenue.csv&quot;</span>],{'\n'})</>,
    sh: <>curl api.example.com/ask \{'\n'}  -d prompt=<span className="s">&quot;Sum March sales&quot;</span> \{'\n'}  -F file=@Revenue.csv</>,
  };
  const [l, setL] = useState<keyof typeof code>('ts');
  const [ok, flash] = useFlash();
  return (
    <div className="gf gf-card gf-col" style={{ gap: 10 }}>
      <span>Call it from your app like this:</span>
      <div style={{ position: 'relative' }}>
        <div className="gf-row" style={{ position: 'absolute', top: 8, right: 8, gap: 6 }}>
          <Seg size="sm" label="Language" value={l} onChange={setL} options={[['ts', 'TS'], ['py', 'Python'], ['sh', 'cURL']]} />
          <button type="button" aria-label="Copy code" onClick={flash} style={{ color: 'var(--g-mute2)' }}><I n={ok ? 'check' : 'copy'} size={14} /></button>
        </div>
        <pre className="gf-code" style={{ margin: 0, paddingTop: 44 }}>{code[l]}</pre>
      </div>
    </div>
  );
}

/** 30. Reasoning: a folded line that says how long the agent thought. Open it to read the reasoning. */
export function Reasoning() {
  const [open, setOpen] = useState(false);
  return (
    <div className="gf gf-card gf-col" style={{ gap: 10 }}>
      <button type="button" className="gf-row" aria-expanded={open} onClick={() => setOpen(!open)} style={{ color: 'var(--gr8r-ink-3)' }}>
        <span style={{ color: 'var(--gr8r-brand)', display: 'inline-flex' }}><Spark size={16} /></span>Thought for 4 seconds<I n={open ? 'chevron-up' : 'chevron-down'} size={13} />
      </button>
      {open && <div className="gf-in gf-s" style={{ paddingLeft: 12, borderLeft: '2px solid var(--gr8r-line)', lineHeight: 1.55 }}>Cash left is revenue minus costs. Q4 revenue was $869M and costs $643M, so $226M stayed. A year earlier the share was 24%.</div>}
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>You kept $226M in Q4, which is 26% of revenue. A year earlier it was 24%, so more of each dollar now stays with you.</p>
      <div className="gf-row" style={{ gap: 8 }}>
        <div className="gf-inset gf-sp"><div className="gf-xs">Cash left</div><div style={{ fontSize: 18, fontWeight: 600 }}>$226M</div></div>
        <div className="gf-inset gf-sp"><div className="gf-xs">Share of revenue</div><div style={{ fontSize: 18, fontWeight: 600 }}>26%</div></div>
      </div>
    </div>
  );
}
