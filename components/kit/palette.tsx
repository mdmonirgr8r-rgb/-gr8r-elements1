'use client';
import { useEffect, useState } from 'react';
import { I } from '../ui';

type Sw = { h: number; s: number; l: number };
const ROLES = ['Ink', 'Primary', 'Accent', 'Soft', 'Paper'] as const;
const MOODS = [{ name: 'Calm and warm', h: 24, seed: 3 }, { name: 'Night market', h: 268, seed: 11 }, { name: 'Fresh and clean', h: 162, seed: 7 }];
const DARK = ['Clay', 'Ember', 'Saffron', 'Olive', 'Moss', 'Pine', 'Lagoon', 'Harbor', 'Cobalt', 'Indigo', 'Plum', 'Berry'];
const LIGHT = ['Peach', 'Apricot', 'Butter', 'Lime', 'Mint', 'Seafoam', 'Ice', 'Mist', 'Sky', 'Lavender', 'Lilac', 'Blush'];
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const wrap = (h: number) => ((h % 360) + 360) % 360;
function make(role: number, base: number, r: () => number): Sw {
  const j = (a: number) => (r() - .5) * a;
  return [{ h: base + j(20), s: 22 + r() * 14, l: 13 + r() * 5 }, { h: base + j(16), s: 58 + r() * 18, l: 44 + r() * 8 }, { h: base + 150 + r() * 60, s: 55 + r() * 18, l: 56 + r() * 8 }, { h: base + 18 + j(20), s: 38 + r() * 16, l: 83 + r() * 5 }, { h: base + j(10), s: 28 + r() * 16, l: 95.5 + r() * 1.5 }][role];
}
const hex = ({ h, s, l }: Sw) => { s /= 100; l /= 100; const f = (n: number) => { const k = (n + wrap(h) / 30) % 12, c = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(c * 255).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`.toUpperCase(); };
const lum = (x: string) => { const c = [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255).map((v) => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const nameOf = (s: Sw, i: number) => { const list = s.l > 70 ? LIGHT : DARK, b = Math.floor(wrap(s.h + 15) / 30) % 12; return list[(b + (i === 4 ? 6 : 0)) % 12]; };

/** Describe a mood, get five colors that work together. Lock the ones you like and shuffle the rest. */
export function PaletteDemo() {
  const [mood, setMood] = useState(0), [n, setN] = useState(0), [lock, setLock] = useState<boolean[]>(Array(5).fill(false)), [copied, setCopied] = useState(-1);
  const [sw, setSw] = useState<Sw[]>(() => { const r = rng(MOODS[0].seed); return ROLES.map((_, i) => make(i, MOODS[0].h, r)); });
  const roll = (m = mood, keep = lock) => { const r = rng(MOODS[m].seed * 97 + n * 31 + 1); setSw((x) => x.map((s, i) => (keep[i] ? s : make(i, MOODS[m].h + (r() - .5) * 30, r)))); setN((v) => v + 1); };
  useEffect(() => { if (copied < 0) return; const t = setTimeout(() => setCopied(-1), 1200); return () => clearTimeout(t); }, [copied]);
  const hx = sw.map(hex), [ink, pri, acc, soft, paper] = hx, on = (c: string) => (ratio(c, '#FFFFFF') >= ratio(c, '#111111') ? '#FFFFFF' : '#111111');
  const copy = (i: number, text: string) => { navigator.clipboard?.writeText(text).catch(() => {}); setCopied(i); };
  return <div className="k-pal">
    <div className="k-pal-top">
      <div className="k-pal-moods" role="radiogroup" aria-label="Mood">{MOODS.map((m, i) => <button key={m.name} role="radio" aria-checked={mood === i} className="k-pchip k-press" onClick={() => { setMood(i); const fresh = Array(5).fill(false); setLock(fresh); roll(i, fresh); }}>{m.name}</button>)}</div>
      <button className="k-btn k-btn-ink k-press" data-size="sm" onClick={() => roll()} disabled={lock.every(Boolean)}><I n="shuffle" size={14} stroke={2} />Shuffle</button>
    </div>
    <div className="k-swatches">{sw.map((s, i) => { const c = hx[i], t = on(c), cr = ratio(c, t); return <div key={i} className="k-sw" style={{ background: c, color: t, transitionDelay: `${i * 45}ms` }}>
      <button className="k-sw-lock" aria-label={`${lock[i] ? 'Unlock' : 'Lock'} ${ROLES[i]}`} aria-pressed={lock[i]} onClick={() => setLock((x) => x.map((v, j) => (j === i ? !v : v)))}><I n={lock[i] ? 'lock' : 'unlock'} size={13} /></button>
      <span className="k-sw-meta"><small>{ROLES[i]}</small><b>{nameOf(s, i)}</b><button className="k-sw-hex" onClick={() => copy(i, c)} aria-label={`Copy ${c}`}>{copied === i ? 'Copied' : c}</button><span className="k-sw-ratio" title={`Contrast ${cr.toFixed(1)} to 1 with ${t === '#FFFFFF' ? 'white' : 'black'} text`}>{cr >= 7 ? 'AAA' : cr >= 4.5 ? 'AA' : 'Large only'} {cr.toFixed(1)}</span></span>
    </div>; })}</div>
    <div className="k-pal-prev" style={{ background: paper, color: ink }}>
      <div className="k-pp-head"><span className="k-pp-logo" style={{ background: pri, color: on(pri) }}><I n="wallet" size={14} /></span><b>Holiday fund</b><span className="k-pp-chip" style={{ background: soft, color: ink }}>On track</span></div>
      <p className="k-pp-num">€2,480 <span style={{ opacity: .55 }}>of €3,000</span></p>
      <span className="k-pp-bar" style={{ background: soft }}><i style={{ background: acc }} /></span>
      <div className="k-pp-foot"><span style={{ opacity: .6 }}>€120 a week until June</span><button className="k-pp-btn" style={{ background: pri, color: on(pri) }}>Add money</button></div>
    </div>
    <button className="k-pal-css k-press" onClick={() => copy(9, `:root {\n${ROLES.map((r, i) => `  --${r.toLowerCase()}: ${hx[i]};`).join('\n')}\n}`)}><I n={copied === 9 ? 'check' : 'copy'} size={13} />{copied === 9 ? 'Copied as CSS variables' : 'Copy as CSS variables'}</button>
  </div>;
}
