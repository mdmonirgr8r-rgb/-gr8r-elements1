'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties } from 'react';
import * as G from '@/components/graphite';
import { Glyph } from '@/components/graphite';
import type { IconName } from '@/components/graphite/icons';
import { bySlug } from '@/lib/content/agentic';

const CARDS = G as unknown as Record<string, ComponentType<{ accent?: string }>>;
export type Scheme = 'site' | 'light' | 'dark';
export type Color = 'Blue' | 'Red' | 'Green';

/** One card, as it is used in an app. The theme comes from data-scheme, the colour from data-color. */
export function Live({ slug, scheme = 'site', color = 'Blue' }: { slug: string; scheme?: Scheme; color?: Color }) {
  const item = bySlug.get(slug), Card = item && CARDS[item.component];
  if (!Card) return null;
  return <div className="g-lib" data-scheme={scheme === 'site' ? undefined : scheme} data-color={color === 'Blue' ? undefined : color}><Card /></div>;
}

/** Design width of a card in the gallery: wide cards get the room they are built for. */
export const designWidth = (slug: string) => (bySlug.get(slug)?.wide ? 1000 : 540);

/** A card laid out at its own width and shown smaller, so a tile keeps its real proportions. Made only when it comes near the screen. */
export function Thumb({ slug }: { slug: string }) {
  const box = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null), [near, setNear] = useState(false), [fit, setFit] = useState({ k: 0, over: false });
  useEffect(() => { const e = box.current; if (!e || near) return; const o = new IntersectionObserver(([x]) => x.isIntersecting && setNear(true), { rootMargin: '400px' }); o.observe(e); return () => o.disconnect(); }, [near]);
  useLayoutEffect(() => {
    const b = box.current, e = body.current; if (!b || !e || !near) return;
    const measure = () => { const W = b.clientWidth - 40, H = b.clientHeight - 40, w = designWidth(slug), k = Math.min(1, W / w, Math.max(0.5, H / e.offsetHeight)); setFit({ k, over: e.offsetHeight * k > H + 2 }); };
    measure(); const o = new ResizeObserver(measure); o.observe(b); o.observe(e); return () => o.disconnect();
  }, [near, slug]);
  return (
    <div ref={box} aria-hidden inert className="absolute inset-0 overflow-clip" style={fit.over ? { maskImage: 'linear-gradient(#000 calc(100% - 64px), transparent)' } : undefined}>
      {near && <div ref={body} className="absolute left-1/2 transition-opacity duration-300" style={{ width: designWidth(slug), opacity: fit.k ? 1 : 0, top: fit.over ? 20 : '50%', transformOrigin: fit.over ? '50% 0' : '50% 50%', transform: fit.over ? `translateX(-50%) scale(${fit.k})` : `translate(-50%, -50%) scale(${fit.k})` } as CSSProperties}><Live slug={slug} /></div>}
    </div>
  );
}

export function Icon({ n, size = 16, className }: { n: IconName; size?: number; className?: string }) { return <span className={`inline-flex shrink-0 ${className ?? ''}`}><Glyph name={n} size={size} /></span>; }
