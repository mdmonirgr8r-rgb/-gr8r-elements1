'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import { I } from '../ui';

type Rule = { id: number; label: string; cond: string; to: string | null };
const STEPS: Record<string, { icon: string; kind: string; note: string }> = {
  'Enterprise team': { icon: 'users', kind: 'Assign', note: 'Round robin, 4 people' },
  'EU sales queue': { icon: 'list', kind: 'Queue', note: 'Replies within 2 hours' },
  'Welcome email': { icon: 'mail', kind: 'Email', note: 'Sequence of 3 emails' },
  'Slack alert': { icon: 'bell', kind: 'Notify', note: 'Posts to the sales channel' },
};
const START: Rule[] = [
  { id: 1, label: 'Large company', cond: 'employees >= 500', to: 'Enterprise team' },
  { id: 2, label: 'Based in the EU', cond: 'country in EU', to: 'EU sales queue' },
  { id: 3, label: 'On a trial', cond: 'plan == "trial"', to: null },
  { id: 0, label: 'Everyone else', cond: 'otherwise', to: 'Welcome email' },
];
const SAMPLES = [
  { name: 'Northwind', meta: '1,200 people, US', hit: 1 },
  { name: 'Acme GmbH', meta: '40 people, DE', hit: 2 },
  { name: 'Mo Patel', meta: 'Trial, 1 person, UK', hit: 3 },
];
const BX = 262, BW = 312, TX = 640, TW = 204;
const curve = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1}C${x1 + 44} ${y1} ${x2 - 44} ${y2} ${x2} ${y2}`;

/** Automation builder node: a branch that sends each item down the first rule it matches. Pick steps, add rules, and test with a sample. */
export function BranchNodeDemo() {
  const [rules, setRules] = useState(START), [sel, setSel] = useState(2), [menu, setMenu] = useState<number | null>(null), [sample, setSample] = useState(1);
  const [run, setRun] = useState<{ phase: 0 | 1 | 2 | 3; hit: number }>({ phase: 0, hit: 0 }), [ys, setYs] = useState<Record<number, number>>({}), [inY, setInY] = useState(130);
  const refs = useRef<Record<number, HTMLLIElement | null>>({}), node = useRef<HTMLDivElement>(null), timers = useRef<number[]>([]);
  useLayoutEffect(() => {
    const n = node.current; if (!n) return; const y: Record<number, number> = {};
    for (const r of rules) { const el = refs.current[r.id]; if (el) y[r.id] = n.offsetTop + el.offsetTop + el.offsetHeight / 2; }
    setYs(y); setInY(n.offsetTop + 60);
  }, [rules]);
  const targets = [...new Set(rules.map((r) => r.to).filter(Boolean) as string[])], ty = (t: string) => 36 + targets.indexOf(t) * 104 + 30;
  const H = Math.max(Object.values(ys).reduce((a, b) => Math.max(a, b), 0) + 120, 36 + targets.length * 104 + 20);
  const bad = rules.filter((r) => !r.to).length;
  const test = () => {
    timers.current.forEach(clearTimeout); const hit = SAMPLES[sample].hit, r = rules.find((x) => x.id === hit) ?? rules[rules.length - 1];
    setMenu(null); setSel(r.id); setRun({ phase: 1, hit: r.id });
    timers.current = [window.setTimeout(() => setRun({ phase: 2, hit: r.id }), 520), window.setTimeout(() => setRun({ phase: 3, hit: r.id }), 1100)];
  };
  const pick = (id: number, to: string) => { setRules((rs) => rs.map((r) => (r.id === id ? { ...r, to } : r))); setMenu(null); setRun({ phase: 0, hit: 0 }); };
  const add = () => { const id = Math.max(...rules.map((r) => r.id)) + 1; setRules((rs) => [...rs.slice(0, -1), { id, label: 'New rule', cond: 'source == "ads"', to: null }, rs[rs.length - 1]]); setSel(id); setRun({ phase: 0, hit: 0 }); };
  const del = (id: number) => { setRules((rs) => rs.filter((r) => r.id !== id)); setRun({ phase: 0, hit: 0 }); };
  const hitRule = rules.find((r) => r.id === run.hit), stopped = run.phase === 3 && hitRule && !hitRule.to;
  const live = (r: Rule) => (run.phase >= 2 && run.hit === r.id) || (run.phase === 0 && sel === r.id);
  return <div className="x-canvas-wrap">
    <div className="x-canvas" style={{ height: H }}>
      <svg className="x-wires" width="860" height={H} aria-hidden>
        <path d={curve(16 + 196, 150, BX, inY)} data-live={run.phase >= 1} />
        {rules.filter((r) => r.to && ys[r.id]).map((r) => <path key={r.id} d={curve(BX + BW, ys[r.id], TX, ty(r.to!))} data-live={live(r)} />)}
      </svg>
      {run.phase === 1 && <span className="x-pulse" style={{ offsetPath: `path('${curve(212, 150, BX, inY)}')` }} />}
      {run.phase === 2 && hitRule?.to && <span className="x-pulse" style={{ offsetPath: `path('${curve(BX + BW, ys[hitRule.id], TX, ty(hitRule.to))}')` }} />}
      <div className="x-node2" style={{ left: 16, top: 104, width: 196 }} data-live={run.phase >= 1}>
        <span className="x-kind"><I n="bolt" size={11} />Trigger</span><b className="x-n-t">New signup</b><p className="x-n-p">Website form, any plan</p>
        <label className="x-sample"><small>Test with</small><select value={sample} onChange={(e) => { setSample(+e.target.value); setRun({ phase: 0, hit: 0 }); }}>{SAMPLES.map((s, i) => <option key={s.name} value={i}>{s.name}, {s.meta}</option>)}</select></label>
        <span className="x-port x-port-r" style={{ top: 46 }} />
      </div>
      <div className="x-node2 x-branch" ref={node} style={{ left: BX, top: 20, width: BW }} data-live={run.phase >= 1}>
        <span className="x-port x-port-l" style={{ top: inY - 20 }} />
        <div className="x-n-head"><span className="x-kind" data-k="branch"><I n="git-branch" size={11} />Branch</span><button type="button" className="x-icon" aria-label="Node options"><I n="more" size={14} /></button></div>
        <b className="x-n-t">Route by company</b><p className="x-n-p">Each signup takes the first rule it matches.</p>
        <div className="x-rules-h"><span>Rules</span><button type="button" className="x-link2" onClick={add}><I n="plus" size={12} />Add rule</button></div>
        <ol className="x-rules">{rules.map((r, i) => { const last = r.id === 0; return <li key={r.id} ref={(el) => { refs.current[r.id] = el; }} className="x-rule" data-sel={sel === r.id} data-hit={run.phase >= 2 && run.hit === r.id} onClick={() => setSel(r.id)}>
          <span className="x-rule-n">{last ? '' : i + 1}</span>
          <span className="x-rule-b"><small>{r.label}</small><code>{r.cond}</code></span>
          {r.to ? <span className="x-rule-to"><I n="corner-down-right" size={12} />{r.to}</span>
            : <span className="x-rule-to"><button type="button" className="x-pickbtn" aria-expanded={menu === r.id} onClick={(e) => { e.stopPropagation(); setMenu(menu === r.id ? null : r.id); }}><I n="alert-triangle" size={12} />Pick a step</button>
              {menu === r.id && <span className="x-menu k-pop" role="menu">{Object.keys(STEPS).map((s) => <button type="button" role="menuitem" key={s} onClick={(e) => { e.stopPropagation(); pick(r.id, s); }}><I n={STEPS[s].icon} size={13} />{s}</button>)}</span>}</span>}
          {!last && <button type="button" className="x-rule-x" aria-label={`Remove ${r.label}`} onClick={(e) => { e.stopPropagation(); del(r.id); }}><I n="close" size={11} /></button>}
          {r.to && <span className="x-port x-port-r" />}
        </li>; })}</ol>
        <div className="x-n-foot">
          <span className={stopped ? 'x-bad' : undefined}>{run.phase === 3 ? (stopped ? `Stopped at rule ${rules.indexOf(hitRule!) + 1}, it has no step` : `Matched "${hitRule?.label}" in 9 ms`) : bad ? `${bad} rule${bad > 1 ? 's need' : ' needs'} a step` : 'Ready to run'}</span>
          <button type="button" className="x-btn x-btn-ink" onClick={test}><I n="play" size={11} style="fill" color="currentColor" />Test</button>
        </div>
      </div>
      {targets.map((t) => { const s = STEPS[t], on = run.phase === 3 && hitRule?.to === t; return <div key={t} className="x-node2 x-target k-in" style={{ left: TX, top: ty(t) - 30, width: TW }} data-live={rules.some((r) => r.to === t && live(r))} data-ran={on}>
        <span className="x-port x-port-l" style={{ top: 30 }} />
        <span className="x-kind" data-k="act"><I n={s.icon} size={11} />{s.kind}</span><b className="x-n-t">{t}</b>
        <p className="x-n-p">{on ? <span className="x-ok"><I n="circle-check" size={13} style="fill" color="#16a34a" />Ran just now</span> : s.note}</p>
      </div>; })}
    </div>
  </div>;
}
