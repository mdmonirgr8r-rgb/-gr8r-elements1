'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { I } from '../ui';

/** Shared parts for the console set: value chips, step markers, segmented tabs. */

export type Detail = { title: string; rows: [string, ReactNode][]; action?: string };

/** A monospace value. With `detail` it opens a small inspector, otherwise a click copies it. */
export function Chip({ children, detail, tone, onAction }: { children: string; detail?: Detail; tone?: 'warn' | 'bad' | 'ok'; onAction?: () => void }) {
  const [open, setOpen] = useState(false), [copied, setCopied] = useState(false), ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); };
  }, [open]);
  useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(false), 1100); return () => clearTimeout(t); }, [copied]);
  const click = () => { if (detail) setOpen((o) => !o); else { navigator.clipboard?.writeText(children).catch(() => {}); setCopied(true); } };
  return <span className="x-chip-wrap" ref={ref}>
    <button type="button" className="x-chip" data-tone={tone} aria-expanded={detail ? open : undefined} title={detail ? 'Inspect' : 'Copy'} onClick={click}>{copied ? 'Copied' : children}</button>
    {open && detail && <span className="x-pop k-pop" role="dialog" aria-label={detail.title}>
      <b className="x-pop-t">{detail.title}</b>
      <span className="x-pop-rows">{detail.rows.map(([k, v]) => <span key={k}><small>{k}</small><span>{v}</span></span>)}</span>
      {detail.action && <button type="button" className="x-pop-a" onClick={() => { setOpen(false); onAction?.(); }}>{detail.action}<I n="arrow-up-right" size={12} /></button>}
    </span>}
  </span>;
}

export type Mark = 'todo' | 'run' | 'done' | 'fail' | 'skip';
/** Small status glyph used on rails and in step lists. */
export function Status({ s, size = 16 }: { s: Mark; size?: number }) {
  if (s === 'run') return <span className="x-st x-st-run" style={{ width: size, height: size }} aria-label="Running" />;
  if (s === 'done') return <span className="x-st x-st-done" style={{ width: size, height: size }} aria-label="Done"><svg viewBox="0 0 16 16"><path d="m5 8.2 2 2 4-4.4" /></svg></span>;
  if (s === 'fail') return <span className="x-st x-st-fail" style={{ width: size, height: size }} aria-label="Failed"><svg viewBox="0 0 16 16"><path d="M8 4.8v3.6M8 10.9v.1" /></svg></span>;
  return <span className="x-st" data-s={s} style={{ width: size, height: size }} aria-label={s === 'skip' ? 'Skipped' : 'Waiting'} />;
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return <span className="x-seg" role="tablist" aria-label={label}>{options.map(([v, t]) => <button key={v} type="button" role="tab" aria-selected={v === value} onClick={() => onChange(v)}>{t}</button>)}</span>;
}

export const ms = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}s` : `${Math.round(n)}ms`);
