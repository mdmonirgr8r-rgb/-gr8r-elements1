'use client';
import Link from 'next/link';
import { GLYPH_MAP, MOTION_MAP, renderIcon, type RenderOptions } from '@gr8rstudio/core';
import { ILLUSTRATION_MAP, illustrationSvg } from '@/lib/content/illustrations';
import { MODEL_MAP } from '@/lib/content/models';
import { PALETTES } from '@/lib/content/palettes';
import { SNIPPETS } from '@/lib/content/components';
import { ENTRIES } from '@/lib/content/library';
import { TEMPLATES } from '@/lib/content/templates';
import type { Ref } from '@/lib/client/app';
import { I, Svg } from '../ui';
export const svgUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
export interface Resolved { name: string; type: string; href: string; art: React.ReactNode }
/** One place that knows how every kind of saved item looks and where it lives. */
export function resolve({ kind, id }: Ref, o: RenderOptions = {}): Resolved | null {
  const img = (src: string, cover = false) => <img src={src} alt="" loading="lazy" className={cover ? 'h-full w-full object-cover' : 'max-h-[84%] max-w-[84%]'} />; // eslint-disable-line
  switch (kind) {
    case 'icon': { const g = GLYPH_MAP.get(id); return g ? { name: g.name, type: 'Icon', href: `/icons?icon=${id}`, art: <Svg aria-hidden html={renderIcon(g, { ...o, size: 40, uid: `t-${id}`, xmlns: false })} /> } : null; }
    case 'illustration': { const i = ILLUSTRATION_MAP.get(id); return i ? { name: i.name, type: 'Illustration', href: `/illustrations?open=${id}`, art: img(svgUri(illustrationSvg(i, i.tones, 't-', 480)), true) } : null; }
    case 'avatar': return null;
    case '3d': { const m = MODEL_MAP.get(id); return m ? { name: m.name, type: '3D asset', href: `/3d?open=${id}`, art: img(`/3d/${id}.webp`) } : null; }
    case 'motion': { const m = MOTION_MAP.get(id as never); return m ? { name: m.name, type: 'Motion', href: `/motion?preset=${id}`, art: <I n="planet" size={36} style="duotone" color="#F2553D" /> } : null; }
    case 'palette': { const p = PALETTES.find((x) => x.id === id); return p ? { name: p.name, type: 'Palette', href: `/design#${id}`, art: <span className="flex h-full w-full">{p.colors.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</span> } : null; }
    case 'component': { const e = ENTRIES.find((x) => x.id === id); if (e) return { name: e.name, type: 'Component', href: `/components?c=${e.category}#${id}`, art: <I n="component" size={36} style="duotone" color="#FE370B" /> }; const c = SNIPPETS.find((x) => x.id === id); return c ? { name: c.name, type: 'Component', href: `/components#${id}`, art: <I n="component" size={36} style="duotone" color="#8C5BEE" /> } : null; }
    case 'template': { const t = TEMPLATES.find((x) => x.id === id); return t ? { name: t.name, type: 'Template', href: `/marketing?open=${id}`, art: <I n="template" size={36} style="duotone" color="#F2553D" /> } : null; }
  }
}
export function ItemCard({ item, actions, o }: { item: Ref; actions?: React.ReactNode; o?: RenderOptions }) { const r = resolve(item, o); if (!r) return null; return <div className="group relative min-w-0"><Link href={r.href} className="block rounded-lg"><span className="grid aspect-[4/3] place-items-center overflow-hidden rounded-lg border border-line bg-raised transition-colors group-hover:border-line-strong">{r.art}</span><span className="mt-2 flex items-baseline justify-between gap-2"><span className="truncate text-sm font-medium">{r.name}</span><span className="shrink-0 text-xs text-muted">{r.type}</span></span></Link>{actions && <div className="absolute top-2 right-2 flex gap-0.5">{actions}</div>}</div>; }
