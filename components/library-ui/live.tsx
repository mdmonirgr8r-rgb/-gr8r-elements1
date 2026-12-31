'use client';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type CSSProperties } from 'react';
import * as G from '@/components/graphite';
import { DEFAULT_THEME, fontHref, themeStyle, type Theme } from '@/components/graphite/tokens';
import { bySlug } from '@/lib/content/agentic';
import { Device, PHONES } from './device';

const CARDS = G as unknown as Record<string, ComponentType<Record<string, unknown>>>;

/** The theme every card on the site uses, kept in this browser, so the gallery and each detail page show the same brand. */
const KEY = 'gr8r.graphite-theme', subs = new Set<() => void>();
let current: Theme = DEFAULT_THEME, loaded = false;
const read = () => { if (!loaded && typeof window !== 'undefined') { loaded = true; try { current = { ...DEFAULT_THEME, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { /* Keep the default. */ } } return current; };
export const libraryTheme = {
  get: read,
  set(next: Partial<Theme>) { current = { ...read(), ...next }; try { localStorage.setItem(KEY, JSON.stringify(current)); } catch { /* Private mode: the theme lasts for this page. */ } subs.forEach((f) => f()); },
  reset() { this.set(DEFAULT_THEME); },
  use: () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, read, () => DEFAULT_THEME),
};

/** Loads a theme's web font once. */
export function useFont(t: Theme) { useEffect(() => { const href = fontHref(t.font); if (!href || document.querySelector(`link[href="${href}"]`)) return; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.append(l); }, [t.font]); }

/** One card, as it is used in an app: the theme as CSS variables on a parent, the values as properties. */
export function Live({ slug, theme, values }: { slug: string; theme?: Theme; values?: Record<string, unknown> }) {
  const site = libraryTheme.use(), t = theme ?? site, item = bySlug.get(slug), Card = item && CARDS[item.component];
  useFont(t);
  if (!Card) return null;
  return <div className="g-lib" data-scheme={t.scheme === 'auto' ? undefined : t.scheme} style={themeStyle(t)}><Card key={`${t.accent}-${t.scheme}`} {...values} /></div>;
}

/** Design width of a card: wide cards get the room they are built for. */
export const designWidth = (slug: string) => (bySlug.get(slug)?.wide ? 1000 : 540);

/** A card laid out at its own width and shown smaller, so a tile keeps its real proportions. With `phone` it sits in a phone, as it looks in the app. Made only when it comes near the screen. */
export function Thumb({ slug, phone }: { slug: string; phone?: boolean }) {
  const box = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null), [near, setNear] = useState(false), [fit, setFit] = useState({ k: 0, over: false });
  const P = PHONES.iphone, scheme = libraryTheme.use().scheme, width = phone ? P.w + 24 : designWidth(slug);
  useEffect(() => { const e = box.current; if (!e || near) return; const o = new IntersectionObserver(([x]) => x.isIntersecting && setNear(true), { rootMargin: '400px' }); o.observe(e); return () => o.disconnect(); }, [near]);
  useLayoutEffect(() => {
    const b = box.current, e = body.current; if (!b || !e || !near) return;
    const measure = () => {
      const W = b.clientWidth - 40, H = b.clientHeight - (phone ? 28 : 40);
      if (phone) { setFit({ k: Math.min(W / width, H / (P.h + 24)), over: false }); return; }
      const k = Math.min(1, W / width, Math.max(0.5, H / e.offsetHeight)); setFit({ k, over: e.offsetHeight * k > H + 2 });
    };
    measure(); const o = new ResizeObserver(measure); o.observe(b); o.observe(e); return () => o.disconnect();
  }, [near, slug, phone, width, P.h]);
  return (
    <div ref={box} aria-hidden inert className="absolute inset-0 overflow-clip" style={fit.over ? { maskImage: 'linear-gradient(#000 calc(100% - 64px), transparent)' } : undefined}>
      {near && <div ref={body} className="absolute left-1/2 transition-opacity duration-300" style={{ width, opacity: fit.k ? 1 : 0, top: fit.over ? 20 : '50%', transformOrigin: fit.over ? '50% 0' : '50% 50%', transform: fit.over ? `translateX(-50%) scale(${fit.k})` : `translate(-50%, -50%) scale(${fit.k})` } as CSSProperties}>{phone ? <Device p={P} scheme={scheme}><Live slug={slug} /></Device> : <Live slug={slug} />}</div>}
    </div>
  );
}
