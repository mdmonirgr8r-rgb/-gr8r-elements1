'use client';
import { useEffect, useRef, useState } from 'react';
import { I } from '../ui';

/** A button that becomes the work it starts: progress fills it, the label counts, and it lands on the result. */
function RunButton() {
  const [p, setP] = useState(-1), done = p >= 1, busy = p >= 0 && !done;
  useEffect(() => { if (!busy) return; const t = setInterval(() => setP((x) => Math.min(1, x + .012 + Math.random() * .018)), 60); return () => clearInterval(t); }, [busy]);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setP(-1), 2600); return () => clearTimeout(t); }, [done]);
  const n = Math.min(4, Math.floor(Math.max(0, p) * 4) + 1);
  return <button className="k-run k-press" data-s={done ? 'done' : busy ? 'busy' : 'idle'} aria-live="polite" onClick={() => p < 0 && setP(0)}>
    <span className="k-run-fill" style={{ transform: `scaleX(${busy ? p : done ? 1 : 0})` }} />
    <span className="k-run-label" key={done ? 'd' : busy ? 'b' : 'i'}>
      {done ? <><I n="check" size={16} stroke={2.4} />4 variants ready</> : busy ? <><span className="k-spinner" />Generating {n} of 4</> : <><I n="ai-sparkle" size={16} style="fill" color="currentColor" />Generate variants</>}
    </span>
  </button>;
}

/** Destructive actions ask twice, in place, and give up after a moment. */
function DeleteButton() {
  const [arm, setArm] = useState(false), [gone, setGone] = useState(false);
  useEffect(() => { if (!arm) return; const t = setTimeout(() => setArm(false), 3000); return () => clearTimeout(t); }, [arm]);
  useEffect(() => { if (!gone) return; const t = setTimeout(() => setGone(false), 1800); return () => clearTimeout(t); }, [gone]);
  return <button className="k-btn k-btn-danger k-press" data-arm={arm} onClick={() => (arm ? (setArm(false), setGone(true)) : setArm(true))}>
    <I n={gone ? 'check' : 'trash'} size={15} stroke={2} />{gone ? 'Deleted' : arm ? 'Click again to delete' : 'Delete'}</button>;
}

function SplitButton() {
  const [open, setOpen] = useState(false), [when, setWhen] = useState('Send now'), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const f = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; addEventListener('pointerdown', f); return () => removeEventListener('pointerdown', f); }, [open]);
  return <div className="k-split" ref={box}><button className="k-press"><I n="send" size={15} style="fill" color="currentColor" />{when}</button><button className="k-press" aria-label="Send options" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}><span className="k-chev" data-open={open}><I n="chevron-down" size={15} stroke={2} /></span></button>
    {open && <div className="k-menu" role="menu">{['Send now', 'Send at 9:00', 'Send Monday'].map((w) => <button key={w} role="menuitemradio" aria-checked={w === when} onClick={() => { setWhen(w); setOpen(false); }}>{w}{w === when && <I n="check" size={14} stroke={2.2} />}</button>)}</div>}</div>;
}

const ACTS = [['copy', 'Copy', 'Copied'], ['thumbs-up', 'Good answer', 'Thanks'], ['refresh', 'Try again', 'Retrying'], ['share', 'Share', 'Link copied']] as const;
function IconRow() {
  const [hit, setHit] = useState(-1);
  useEffect(() => { if (hit < 0) return; const t = setTimeout(() => setHit(-1), 1400); return () => clearTimeout(t); }, [hit]);
  return <div className="k-icons" role="toolbar" aria-label="Answer actions">{ACTS.map(([n, l, ok], i) => <button key={n} className="k-ibtn k-press" aria-label={l} data-tip={hit === i ? ok : l} data-hit={hit === i} onClick={() => setHit(i)}><I n={hit === i ? 'check' : n} size={17} stroke={hit === i ? 2.2 : undefined} /></button>)}</div>;
}

function Follow() {
  const [on, setOn] = useState(false);
  return <button className="k-btn k-btn-follow k-press" aria-pressed={on} onClick={() => setOn(!on)}><I n={on ? 'check' : 'plus'} size={15} stroke={2.2} />{on ? 'Following' : 'Follow'}</button>;
}

export function ButtonsDemo() {
  return <div className="k-buttons">
    <RunButton />
    <div className="k-btn-row"><button className="k-btn k-btn-ink k-press">Save changes</button><button className="k-btn k-btn-soft k-press">Cancel</button><DeleteButton /></div>
    <div className="k-btn-row"><SplitButton /><IconRow /></div>
    <div className="k-btn-row"><Follow /><button className="k-btn k-btn-ghost k-press"><I n="edit" size={15} />Rename</button></div>
    <div className="k-btn-row">{(['sm', 'md', 'lg'] as const).map((s) => <button key={s} className="k-btn k-btn-ink k-press" data-size={s}>{s === 'sm' ? 'Small' : s === 'md' ? 'Medium' : 'Large'}</button>)}<button className="k-btn k-btn-ink k-press" disabled>Disabled</button></div>
  </div>;
}
