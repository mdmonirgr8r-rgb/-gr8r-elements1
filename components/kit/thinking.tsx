'use client';
import { useEffect, useRef, useState } from 'react';
import { I } from '../ui';

const SOURCES = [
  { site: 'visitlisboa.com', title: 'Meeting venues in Alfama and Baixa', tone: '#2f7bff' },
  { site: 'budget.xlsx', title: 'Offsite budget, row 12: €9,500 cap', tone: '#19a974' },
  { site: 'casadoalfama.pt', title: 'Casa do Alfama, group rates for May', tone: '#e5489b' },
];
const STEPS = [
  { at: 300, icon: 'search', text: 'Searched for offsite venues in Lisbon', src: [0, 2] },
  { at: 1700, icon: 'file-chart', text: 'Read budget.xlsx', src: [1] },
  { at: 3000, icon: 'scale', text: 'Compared 6 venues on price and walking distance', src: [] },
  { at: 4300, icon: 'calendar-check', text: 'Checked dates for May 14 to 16', src: [] },
];
const ANSWER: (string | number)[] = ['Casa do Alfama fits best.', ' It holds all 12 of you, costs €8,700 for three nights', 2, ' and is a short walk from two of the venues on the list.', 0, ' That leaves €800 of the budget for dinners.', 1];
const END = 5600, WORDS: (string | number)[] = ANSWER.flatMap((p): (string | number)[] => (typeof p === "number" ? [p] : p.split(/(?= )/)));

/** Reasoning that shows its work while it happens, then folds itself away behind the answer. */
export function ThinkingDemo() {
  const [ms, setMs] = useState(0), [run, setRun] = useState(false), root = useRef<HTMLDivElement>(null), [open, setOpen] = useState(true), [tip, setTip] = useState(-1);
  const thinking = ms < END, typed = thinking ? 0 : Math.min(WORDS.length, Math.floor((ms - END) / 55));
  useEffect(() => { if (!run) return; let last = performance.now(), raf = 0; const f = (t: number) => { setMs((m) => m + t - last); last = t; raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [run]);
  useEffect(() => { const el = root.current; if (!el) return; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setRun(true); o.disconnect(); } }, { threshold: .5 }); o.observe(el); return () => o.disconnect(); }, []);
  useEffect(() => { if (typed >= WORDS.length) setRun(false); }, [typed]);
  useEffect(() => { if (!thinking) setOpen(false); }, [thinking]);
  const shown = STEPS.filter((s) => s.at <= ms), secs = Math.max(1, Math.round(Math.min(ms, END) / 1000));
  const replay = () => { setMs(0); setOpen(true); setTip(-1); setRun(true); };
  return <div className="k-think" ref={root}>
    <p className="k-think-q">Where should the team stay for the Lisbon offsite?</p>
    <button className="k-think-pill k-press" data-live={thinking} aria-expanded={open} onClick={() => setOpen(!open)}>
      {thinking ? <span className="k-think-spark"><I n="ai-sparkle" size={15} style="fill" color="currentColor" /></span> : <I n="check" size={14} stroke={2.4} />}
      <span className={thinking ? 'k-shimmer' : ''}>{thinking ? (shown.at(-1)?.text ?? 'Thinking') : `Thought for ${secs}s`}</span>
      <span className="k-think-time">{thinking ? `${secs}s` : `${STEPS.length} steps`}</span><span className="k-chev" data-open={open}><I n="chevron-down" size={14} stroke={2} /></span>
    </button>
    <div className="k-fold" data-open={open}><div><ol className="k-trail">{shown.map((s, i) => <li key={s.text} className="k-in" data-last={thinking && i === shown.length - 1}>
      <span className="k-trail-ico"><I n={s.icon} size={14} /></span><div><p>{s.text}</p>{s.src.length > 0 && <div className="k-srcs">{s.src.map((j) => <span key={j} className="k-src"><i style={{ background: SOURCES[j].tone }} />{SOURCES[j].site}</span>)}</div>}</div></li>)}</ol></div></div>
    {!thinking && <p className="k-answer" aria-live="polite">{WORDS.slice(0, typed).map((w, i) => typeof w === 'number'
      ? <span key={i} className="k-cite-wrap"><button className="k-cite" aria-label={`Source: ${SOURCES[w].title}`} onMouseEnter={() => setTip(i)} onMouseLeave={() => setTip(-1)} onFocus={() => setTip(i)} onBlur={() => setTip(-1)}>{w + 1}</button>
        {tip === i && <span className="k-cite-card" role="tooltip"><small><i style={{ background: SOURCES[w].tone }} />{SOURCES[w].site}</small>{SOURCES[w].title}</span>}</span>
      : <span key={i} className="k-word-in">{w}</span>)}{typed < WORDS.length && <span className="k-caret" />}</p>}
    {!run && typed >= WORDS.length && <button className="k-btn k-btn-soft k-press k-in" data-size="sm" onClick={replay}><I n="refresh" size={14} />Replay</button>}
  </div>;
}
