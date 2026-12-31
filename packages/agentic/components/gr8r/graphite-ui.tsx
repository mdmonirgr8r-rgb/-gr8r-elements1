'use client';
import { useEffect, useRef, useState, type ReactNode, type ButtonHTMLAttributes } from 'react';
import { large, small, SVG_OPEN } from '@/lib/gr8r/graphite-icons';

/** An icon from the Gr8r icon engine, sized in pixels. */
export function I({ n, size = 16 }: { n: string; size?: number; style?: string; color?: string; stroke?: number }) {
  const body = (size < 18 ? small : large)[n] ?? '';
  return <span aria-hidden="true" style={{ display: 'inline-block', flex: 'none', width: size, height: size, lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: SVG_OPEN.replace('width="24" height="24"', `width="${size}" height="${size}"`) + body + '</svg>' }} />;
}

/** The four-point mark from the pill button reference, used as the AI glyph. */
export function Spark({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.8C13.32 8.69 15.31 10.68 21.2 12C15.31 13.32 13.32 15.31 12 21.2C10.68 15.31 8.69 13.32 2.8 12C8.69 10.68 10.68 8.69 12 2.8Z" />
    </svg>
  );
}

type Tone = 'brand' | 'soft' | 'ink' | 'ghost' | 'bad' | 'on';
/** Pill button. Fully round ends, layered soft shadow, inner highlight. */
export function Pill({ tone = 'brand', size, icon, iconOnly, children, className = '', ...rest }: { tone?: Tone; size?: 'sm' | 'xs'; icon?: ReactNode; iconOnly?: boolean; children?: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = ['gf-pill', tone !== 'brand' && tone, size, iconOnly && 'ic', className].filter(Boolean).join(' ');
  return (
    <button type="button" className={cls} {...rest}>
      {typeof icon === 'string' ? <I n={icon} size={size ? 15 : 17} /> : icon}
      {children}
    </button>
  );
}

export function Seg<T extends string>({ value, options, onChange, label, size }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string; size?: 'sm' }) {
  return (
    <div className={`gf-seg ${size ?? ''}`} role="group" aria-label={label}>
      {options.map(([v, t]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{t}</button>)}
    </div>
  );
}

export function Check({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return <button type="button" role="checkbox" aria-checked={on} aria-label={label} className={`gf-check ${on ? 'on' : ''}`} onClick={onClick}>{on && <I n="check" size={12} />}</button>;
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className="gf-switch" onClick={() => onChange(!on)} />;
}

/** Runs a callback on an interval while `on` is true. */
export function useTick(fn: () => void, ms: number, on = true) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => ref.current(), ms);
    return () => clearInterval(id);
  }, [ms, on]);
}

/** Closes a popover on outside pointerdown and Escape. */
export function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const d = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('pointerdown', d);
    document.addEventListener('keydown', k);
    return () => { document.removeEventListener('pointerdown', d); document.removeEventListener('keydown', k); };
  }, [open, close]);
  return ref;
}

/** A short-lived flag, for "Copied" and similar confirmations. */
export function useFlash(ms = 1400): [boolean, () => void] {
  const [on, set] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  return [on, () => { set(true); clearTimeout(t.current); t.current = setTimeout(() => set(false), ms); }];
}

/** Dotted column, the texture used for bars across the set. Deterministic so server and client match. */
export function DotBar({ h, color, cols = 8, rows = 24, on = true }: { h: number; color: string; cols?: number; rows?: number; on?: boolean }) {
  const filled = Math.round(rows * h);
  const dots: ReactNode[] = [];
  for (let r = 0; r < filled; r++) for (let c = 0; c < cols; c++) {
    const n = (r * 31 + c * 17) % 11;
    if (n < 3 && r > filled - 4) continue;
    dots.push(<circle key={`${r}-${c}`} cx={c * 4 + 2 + (n % 2)} cy={rows * 4 - r * 4 - 2} r={n < 5 ? 1.1 : 0.8} fill={color} opacity={on ? 0.6 + (n % 4) * 0.12 : 0.42} />);
  }
  return <svg viewBox={`0 0 ${cols * 4 + 1} ${rows * 4}`} width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">{dots}</svg>;
}
