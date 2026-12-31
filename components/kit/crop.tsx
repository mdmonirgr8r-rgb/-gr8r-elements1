'use client';
import { useEffect, useRef, useState } from 'react';
import { I } from '../ui';

const SRC = '/media/crop.webp', R = 1.5; // the photo is 3:2
const FACE = { x: .475, y: .2 }, BOX = { x: .38, y: .01, w: .27, h: .98 };
const SIZES = [{ id: 'sq', name: 'Post', r: 1, px: '1080 × 1080' }, { id: 'pt', name: 'Portrait', r: 4 / 5, px: '1080 × 1350' }, { id: 'st', name: 'Story', r: 9 / 16, px: '1080 × 1920' }, { id: 'wd', name: 'Banner', r: 16 / 9, px: '1920 × 1080' }];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Crop box for a ratio around a focal point, in fractions of the photo. */
function frame(r: number, f: { x: number; y: number }) {
  const w = r < R ? r / R : 1, h = r < R ? 1 : R / r;
  return { w, h, x: clamp(f.x - w / 2, 0, 1 - w), y: clamp(f.y - h * .38, 0, 1 - h) };
}

/** Finds the subject once, then every size crops around it. Drag the point to change what matters. */
export function CropDemo() {
  const [f, setF] = useState(FACE), [at, setAt] = useState(2), [exp, setExp] = useState<'idle' | 'busy' | 'done'>('idle'), stage = useRef<HTMLDivElement>(null), drag = useRef(false);
  useEffect(() => { if (exp !== 'busy') return; const t = setTimeout(() => setExp('done'), 1500); return () => clearTimeout(t); }, [exp]);
  const move = (cx: number, cy: number) => { const b = stage.current!.getBoundingClientRect(); setF({ x: clamp((cx - b.left) / b.width, 0, 1), y: clamp((cy - b.top) / b.height, 0, 1) }); setExp('idle'); };
  const cur = frame(SIZES[at].r, f), moved = Math.hypot(f.x - FACE.x, f.y - FACE.y) > .02;
  return <div className="k-crop">
    <div ref={stage} className="k-crop-stage" style={{ backgroundImage: `url(${SRC})` }} onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX, e.clientY); }} onPointerMove={(e) => drag.current && move(e.clientX, e.clientY)} onPointerUp={() => { drag.current = false; }}>
      <span className="k-crop-box" style={{ left: `${BOX.x * 100}%`, top: `${BOX.y * 100}%`, width: `${BOX.w * 100}%`, height: `${BOX.h * 100}%` }}><small>Person, 96%</small></span>
      <span className="k-crop-frame" style={{ left: `${cur.x * 100}%`, top: `${cur.y * 100}%`, width: `${cur.w * 100}%`, height: `${cur.h * 100}%` }}><i /><i /><i /><i /></span>
      <span className="k-crop-dot" role="slider" tabIndex={0} aria-label="Focus point" aria-valuetext={`${Math.round(f.x * 100)}% across, ${Math.round(f.y * 100)}% down`} style={{ left: `${f.x * 100}%`, top: `${f.y * 100}%` }}
        onKeyDown={(e) => { const d = e.shiftKey ? .05 : .01, k = e.key; if (/Arrow/.test(k)) { e.preventDefault(); setF((p) => ({ x: clamp(p.x + (k === 'ArrowRight' ? d : k === 'ArrowLeft' ? -d : 0), 0, 1), y: clamp(p.y + (k === 'ArrowDown' ? d : k === 'ArrowUp' ? -d : 0), 0, 1) })); } }} />
    </div>
    <div className="k-crop-bar"><span className="k-crop-hint"><I n="focus" size={14} />{moved ? 'Your focus point' : 'Focused on the face'}</span>{moved && <button className="k-link" onClick={() => setF(FACE)}>Back to face</button>}</div>
    <div className="k-crop-sizes" role="radiogroup" aria-label="Size">{SIZES.map((s, i) => { const c = frame(s.r, f); return <button key={s.id} role="radio" aria-checked={i === at} className="k-crop-size k-press" data-wide={s.r > 1 || undefined} onClick={() => setAt(i)}>
      <span className="k-crop-thumb"><span style={{ aspectRatio: String(s.r), backgroundImage: `url(${SRC})`, backgroundSize: `${100 / c.w}% ${100 / c.h}%`, backgroundPosition: `${c.w < 1 ? (c.x / (1 - c.w)) * 100 : 50}% ${c.h < 1 ? (c.y / (1 - c.h)) * 100 : 50}%` }} /></span>
      <b>{s.name}</b><small>{s.px}</small></button>; })}</div>
    <footer className="k-crop-foot"><span aria-live="polite">{exp === 'done' ? <><I n="circle-check" size={15} style="fill" color="#12a06a" />4 files saved to Assets</> : '4 sizes, one focus point'}</span><button className="k-btn k-btn-ink k-press" data-size="sm" disabled={exp === 'busy'} onClick={() => setExp('busy')}>{exp === 'busy' ? <><span className="k-spinner" />Exporting</> : 'Export all'}</button></footer>
  </div>;
}
