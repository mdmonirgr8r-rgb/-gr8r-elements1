'use client';
import { useRef, useState } from 'react';
import { I } from '@/components/gr8r/graphite-ui';
import { Pill, Seg, Spark, useDismiss, useFlash } from '@/components/gr8r/graphite-ui';

/** 1. Pill button: the reference button. Click to run, it shows progress, then the result. */
export function PillButton() {
  const [s, set] = useState<'idle' | 'run' | 'done'>('idle');
  const go = () => { if (s !== 'idle') return set('idle'); set('run'); setTimeout(() => set('done'), 1400); };
  return (
    <div className="gf gf-row" style={{ gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
      <Pill icon={s === 'run' ? <span className="gf-spin" style={{ display: 'inline-flex' }}><I n="refresh" size={17} /></span> : s === 'done' ? <I n="check" size={17} /> : <Spark />} onClick={go} aria-live="polite">
        {s === 'idle' ? 'Ask Gr8r' : s === 'run' ? 'Thinking' : 'Answer ready'}
      </Pill>
      <Pill tone="soft" icon={<Spark />}>Summarize</Pill>
      <Pill tone="ink" icon={<Spark />}>Draft reply</Pill>
    </div>
  );
}

/** 2. Soft pill: white surface with layered shadow and inner highlight, in three sizes. */
export function SoftPill() {
  const [n, setN] = useState(0);
  return (
    <div className="gf gf-col" style={{ alignItems: 'center', gap: 14 }}>
      <div className="gf-row" style={{ gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Pill tone="soft" icon="share" onClick={() => setN(n + 1)}>Share</Pill>
        <Pill tone="soft" size="sm" icon="copy" onClick={() => setN(n + 1)}>Duplicate</Pill>
        <Pill tone="soft" size="xs" icon="edit" onClick={() => setN(n + 1)}>Rename</Pill>
      </div>
      <span className="gf-xs gf-num">{n ? `${n} ${n === 1 ? 'click' : 'clicks'}` : 'Point at a button to see the lift'}</span>
    </div>
  );
}

/** 3. Icon pills: round buttons for a composer, each with a label on hover and focus. */
export function IconPills() {
  const [tip, setTip] = useState<string | null>(null);
  const [mic, setMic] = useState(false);
  const items: [string, string, () => void][] = [['paperclip', 'Attach a file', () => {}], ['microphone', mic ? 'Stop listening' : 'Talk', () => setMic(!mic)], ['image', 'Add an image', () => {}], ['keyboard', 'Shortcuts', () => {}]];
  return (
    <div className="gf gf-row" style={{ gap: 10 }}>
      {items.map(([ic, label, fn]) => (
        <span key={ic} style={{ position: 'relative' }} onMouseEnter={() => setTip(label)} onMouseLeave={() => setTip(null)} onFocus={() => setTip(label)} onBlur={() => setTip(null)}>
          {tip === label && <span className="gf-tip">{label}</span>}
          <Pill tone={ic === 'microphone' && mic ? 'brand' : 'soft'} iconOnly icon={ic} aria-label={label} aria-pressed={ic === 'microphone' ? mic : undefined} onClick={fn} />
        </span>
      ))}
      <Pill iconOnly icon="arrow-up-right" aria-label="Send" />
    </div>
  );
}

/** 4. Split pill: the main action plus a menu of other ways to run it. */
export function SplitPill() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('Run now');
  const [last, setLast] = useState('');
  const ref = useDismiss(open, () => setOpen(false));
  const modes: [string, string, string][] = [['Run now', 'play', 'Starts right away'], ['Run tonight', 'moon', 'Starts at 22:00'], ['Test run', 'flask', 'Nothing is sent']];
  return (
    <div className="gf gf-col" style={{ alignItems: 'center', gap: 12 }}>
      <div ref={ref} className="gf-row" style={{ gap: 2, position: 'relative' }}>
        <Pill icon={modes.find((m) => m[0] === mode)![1]} style={{ borderRadius: '999px 6px 6px 999px' }} onClick={() => setLast(`${mode}: started`)}>{mode}</Pill>
        <Pill iconOnly icon="chevron-down" aria-label="More ways to run" aria-expanded={open} style={{ borderRadius: '6px 999px 999px 6px', width: 36 }} onClick={() => setOpen(!open)} />
        {open && (
          <div className="gf-menu" style={{ top: 46, right: 0 }} role="menu">
            {modes.map(([m, ic, d]) => (
              <button key={m} role="menuitem" type="button" style={{ height: 44 }} onClick={() => { setMode(m); setOpen(false); }}>
                <I n={ic} size={15} /><span className="gf-col" style={{ gap: 0 }}><span>{m}</span><span className="gf-xs">{d}</span></span>
                {m === mode && <span style={{ marginLeft: 'auto', display: 'inline-flex' }}><I n="check" size={14} /></span>}
              </button>
            ))}
          </div>
        )}
      </div>
      <span className="gf-xs" aria-live="polite">{last || 'Pick another way to run from the arrow'}</span>
    </div>
  );
}

/** 5. Toggle pill: follow an agent's work, with the label swapping in place. */
export function TogglePill() {
  const [on, set] = useState(false);
  const [bell, setBell] = useState(true);
  return (
    <div className="gf gf-row" style={{ gap: 10 }}>
      <Pill tone={on ? 'soft' : 'brand'} aria-pressed={on} onClick={() => set(!on)} icon={on ? 'check' : 'plus'} style={{ minWidth: 124 }}>
        <span className="gf-swap"><span className={on ? 'out' : ''}>Follow</span><span className={on ? '' : 'out'}>Following</span></span>
      </Pill>
      <Pill tone={bell ? 'on' : 'soft'} iconOnly icon="bell" aria-pressed={bell} aria-label={bell ? 'Mute updates' : 'Get updates'} onClick={() => setBell(!bell)} />
    </div>
  );
}

/** 6. Count pill: approve items one by one, the count shows what is left. */
export function CountPill() {
  const [left, setLeft] = useState(3);
  return (
    <div className="gf gf-col" style={{ alignItems: 'center', gap: 12 }}>
      <div className="gf-row" style={{ gap: 8 }}>
        <Pill disabled={!left} icon="check" onClick={() => setLeft(left - 1)}>{left ? 'Approve' : 'All approved'}{left > 0 && <span className="gf-badge">{left}</span>}</Pill>
        <Pill tone="soft" onClick={() => setLeft(3)}>Reset</Pill>
      </div>
      <span className="gf-xs gf-num">{left ? `${left} drafts wait for you` : 'Nothing waits for you'}</span>
    </div>
  );
}

/** 7. Hold pill: for an action that cannot be undone. Hold for one second to confirm. */
export function HoldPill() {
  const [p, setP] = useState(0);
  const [done, setDone] = useState(false);
  const raf = useRef(0);
  const start = () => {
    if (done) return;
    const t0 = performance.now();
    const step = (t: number) => { const v = Math.min(1, (t - t0) / 1000); setP(v); if (v < 1) raf.current = requestAnimationFrame(step); else setDone(true); };
    raf.current = requestAnimationFrame(step);
  };
  const stop = () => { cancelAnimationFrame(raf.current); if (!done) setP(0); };
  return (
    <div className="gf gf-col" style={{ alignItems: 'center', gap: 12 }}>
      <Pill tone={done ? 'soft' : 'ink'} icon={done ? 'check' : 'send'} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop}
        onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) start(); }} onKeyUp={stop} style={{ minWidth: 168 }}>
        <span className="gf-fill" style={{ transform: `scaleX(${p})` }} />
        {done ? 'Sent to 214 people' : 'Hold to send'}
      </Pill>
      <button type="button" className="gf-xs" onClick={() => { setDone(false); setP(0); }}>{done ? 'Undo' : 'Hold for one second'}</button>
    </div>
  );
}

/** 8. Copy pill: copies a value and confirms in place. */
export function CopyPill() {
  const [ok, flash] = useFlash();
  const key = 'gr8r_live_7Hq2…f91c';
  return (
    <div className="gf gf-row" style={{ gap: 8, padding: '6px 6px 6px 14px', borderRadius: 999, background: 'var(--g-plate)', boxShadow: 'var(--gr8r-rest)' }}>
      <span className="gf-m" style={{ color: 'var(--gr8r-ink-2)' }}>{key}</span>
      <Pill size="sm" tone={ok ? 'on' : 'brand'} icon={ok ? 'check' : 'copy'} onClick={() => { navigator.clipboard?.writeText(key).catch(() => {}); flash(); }} aria-live="polite" style={{ minWidth: 86 }}>{ok ? 'Copied' : 'Copy'}</Pill>
    </div>
  );
}

/** 9. Mode pill: a segmented choice that changes what the main button does. */
export function ModePill() {
  const [m, setM] = useState<'quick' | 'deep'>('quick');
  return (
    <div className="gf gf-col" style={{ alignItems: 'center', gap: 12 }}>
      <div className="gf-row" style={{ gap: 10 }}>
        <Seg label="Answer mode" value={m} onChange={setM} options={[['quick', 'Quick'], ['deep', 'Deep']]} />
        <Pill size="sm" icon={<Spark size={15} />}>{m === 'quick' ? 'Answer' : 'Research'}</Pill>
      </div>
      <span className="gf-xs">{m === 'quick' ? 'About 3 seconds, reads the open file' : 'About 2 minutes, reads every source'}</span>
    </div>
  );
}

/** 10. Suggestion pills: follow-up questions that fill the box when picked. */
export function SuggestionPills() {
  const qs = ['What costs us the most?', 'Which month was best?', 'Compare with last year'];
  const [v, setV] = useState('');
  return (
    <div className="gf gf-card gf-col" style={{ gap: 12 }}>
      <div className="gf-row" style={{ flexWrap: 'wrap', gap: 6 }}>
        {qs.map((q) => <button key={q} type="button" className={`gf-chip ${v === q ? 'on' : ''}`} onClick={() => setV(q)}>{q}</button>)}
      </div>
      <div className="gf-input" style={{ paddingRight: 4, borderRadius: 999 }}>
        <input value={v} onChange={(e) => setV(e.target.value)} placeholder="Ask about your numbers" aria-label="Question" />
        <Pill size="sm" iconOnly icon="arrow-up-right" aria-label="Send" disabled={!v} style={{ minHeight: 28, width: 28 }} onClick={() => setV('')} />
      </div>
    </div>
  );
}
