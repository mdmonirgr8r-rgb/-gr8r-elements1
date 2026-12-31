'use client';
import { useEffect, useRef, useState } from 'react';
import { I } from '../ui';

const MODELS = [['Gr8r Pro', 'Best for most work'], ['Gr8r Max', 'Slower, thinks longer'], ['Gr8r Swift', 'Quick edits and replies']] as const;
const SAID = 'Make the hero shorter and add the customer logos under it.';
type Chip = { id: number; icon: string; name: string };
const EXTRA: Omit<Chip, 'id'>[] = [{ icon: 'image', name: 'logos.png' }, { icon: 'file-text', name: 'Brand notes' }, { icon: 'globe', name: 'gr8rstudio.com' }];

/** One box for asking and for handing over work: context rides along as chips, the mode decides what happens on send. */
export function ComposerDemo() {
  const [text, setText] = useState(''), [mode, setMode] = useState<'ask' | 'build'>('build'), [model, setModel] = useState(0), [menu, setMenu] = useState(false), [rec, setRec] = useState(-1), [sent, setSent] = useState('');
  const [chips, setChips] = useState<Chip[]>([{ id: 1, icon: 'file-text', name: 'Q1 launch brief.pdf' }, { id: 2, icon: 'frame', name: 'Pricing page' }]), next = useRef(3), ta = useRef<HTMLTextAreaElement>(null), box = useRef<HTMLDivElement>(null);
  const [bars, setBars] = useState<number[]>(Array(28).fill(.15));
  useEffect(() => { if (rec < 0) return; const t = setInterval(() => { setRec((r) => r + 1); setBars((b) => [...b.slice(1), .15 + Math.random() * .85]); }, 90); return () => clearInterval(t); }, [rec >= 0]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!menu) return; const f = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setMenu(false); }; addEventListener('pointerdown', f); return () => removeEventListener('pointerdown', f); }, [menu]);
  useEffect(() => { if (!sent) return; const t = setTimeout(() => setSent(''), 2400); return () => clearTimeout(t); }, [sent]);
  useEffect(() => { const el = ta.current; if (el) { el.style.height = '0'; el.style.height = `${el.scrollHeight}px`; } }, [text]);
  const stopRec = () => { setRec(-1); setBars(Array(28).fill(.15)); setText((t) => (t ? `${t} ${SAID}` : SAID)); ta.current?.focus(); };
  const send = () => { if (!text.trim()) return; setSent(mode === 'build' ? `Scout is building it with ${chips.length} files` : 'Asked Gr8r Pro'); setText(''); };
  const secs = Math.floor(Math.max(0, rec) * .09);
  return <div className="k-comp-wrap">
    {sent && <p className="k-toast k-in" role="status"><I n="check" size={14} stroke={2.4} />{sent}</p>}
    <div className="k-comp" data-mode={mode}>
      {chips.length > 0 && <div className="k-ctx">{chips.map((c) => <span key={c.id} className="k-ctx-chip k-pop"><I n={c.icon} size={14} />{c.name}<button aria-label={`Remove ${c.name}`} onClick={() => setChips((x) => x.filter((y) => y.id !== c.id))}><I n="close" size={11} stroke={2.4} /></button></span>)}</div>}
      {rec >= 0 ? <div className="k-rec" aria-live="polite"><span className="k-rec-dot" /><span className="k-rec-t">0:{String(secs).padStart(2, '0')}</span><span className="k-wave" aria-hidden>{bars.map((h, i) => <i key={i} style={{ transform: `scaleY(${h})` }} />)}</span></div>
        : <textarea ref={ta} rows={1} className="k-ta" aria-label="Message" placeholder={mode === 'build' ? 'Describe what to build or change' : 'Ask anything about this project'} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />}
      <div className="k-comp-bar" ref={box}>
        <button className="k-ibtn k-press" aria-label="Add context" onClick={() => { const n = next.current++; setChips((x) => [...x, { id: n, ...EXTRA[n % EXTRA.length] }].slice(-4)); }}><I n="plus" size={18} stroke={2} /></button>
        <div className="k-seg k-seg-sm" role="radiogroup" aria-label="Mode"><span className="k-seg-thumb" style={{ transform: mode === 'build' ? 'translateX(100%)' : 'none' }} />{(['ask', 'build'] as const).map((m) => <button key={m} role="radio" aria-checked={mode === m} onClick={() => setMode(m)}>{m === 'ask' ? 'Ask' : 'Build'}</button>)}</div>
        <span style={{ flex: 1 }} />
        <div style={{ position: 'relative' }}><button className="k-model k-press" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{MODELS[model][0]}<span className="k-chev" data-open={menu}><I n="chevron-down" size={13} stroke={2} /></span></button>
          {menu && <div className="k-menu k-menu-up" role="menu">{MODELS.map(([n, d], i) => <button key={n} role="menuitemradio" aria-checked={i === model} onClick={() => { setModel(i); setMenu(false); }}><span><b>{n}</b><small>{d}</small></span>{i === model && <I n="check" size={14} stroke={2.2} />}</button>)}</div>}</div>
        <button className="k-ibtn k-press" data-on={rec >= 0} aria-label={rec >= 0 ? 'Stop and transcribe' : 'Dictate'} onClick={() => (rec >= 0 ? stopRec() : setRec(0))}><I n={rec >= 0 ? 'stop' : 'microphone'} size={rec >= 0 ? 14 : 18} style={rec >= 0 ? 'fill' : undefined} color={rec >= 0 ? 'currentColor' : undefined} /></button>
        <button className="k-sendr k-press" aria-label="Send" disabled={!text.trim()} onClick={send}><I n="arrow-up" size={18} stroke={2.2} /></button>
      </div>
    </div>
  </div>;
}
