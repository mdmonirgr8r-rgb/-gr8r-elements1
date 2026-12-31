'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, CATEGORY_ICON, find, type Category, type LibraryItem } from '@/lib/content/agentic';
import { CollectMenu, FavoriteButton } from '../library/marks';
import { DEFAULT_THEME } from '@/components/graphite/tokens';
import { Icon, libraryTheme, Thumb } from './live';

const KEYS = Object.keys(CATEGORIES) as Category[];
const ABOUT: Record<Category, string> = {
  agents: 'Agents that talk, ask before they act and show their work.',
  workflow: 'Wire steps together and see how every run went.',
  settings: 'Limits, looks and shares that people set for themselves.',
  money: 'Values, ranges and flows, drawn in live sand.',
};
const pick = (v: string | null) => (KEYS.find((k) => k === v || CATEGORIES[k] === v) ?? '') as Category | '';

/** The library, one section for each group. Search and the group stand in the address, so a filtered view can be shared. */
export function Gallery() {
  const p = useSearchParams(), [q, setQ] = useState(p.get('q') ?? ''), [cat, setCat] = useState<Category | ''>(() => pick(p.get('group')));
  const asked = p.get('group'); useEffect(() => { setCat(pick(asked)); }, [asked]);
  useEffect(() => { const u = new URLSearchParams(Object.entries({ q, group: cat }).filter(([, v]) => v)); const next = `${location.pathname}${u.size ? `?${u}` : ''}`; if (next !== location.pathname + location.search) history.replaceState(null, '', next); }, [q, cat]);
  const theme = libraryTheme.use(), branded = theme.name !== DEFAULT_THEME.name || theme.accent || theme.font !== 'geist' || theme.round !== 1 || theme.scheme !== 'auto';
  const found = useMemo(() => find(q), [q]), list = cat ? found.filter((i) => i.category === cat) : found, groups = q || cat ? null : KEYS;
  return (
    <>
      <div className="sticky top-14 z-30 -mx-4 mb-8 border-b border-hairline bg-canvas/92 px-4 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <label className="relative min-w-0 flex-1 basis-60 sm:max-w-[320px]"><span className="sr-only">Search components</span><span className="pointer-events-none absolute top-2 left-2.5 text-muted"><Icon n="magnifier" /></span><input type="search" className="field !h-9 border-transparent !bg-subtle pl-9 max-sm:!text-base" placeholder="Search components" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <div role="group" aria-label="Group" className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] max-sm:w-[calc(100%+8px)]">
            {([['', 'All'], ...KEYS.map((k) => [k, CATEGORIES[k]])] as [Category | '', string][]).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={cat === k} onClick={() => setCat(k)} className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] transition-colors pointer-coarse:h-10 ${cat === k ? 'bg-ink font-medium text-canvas' : 'bg-subtle text-muted hover:text-ink'}`}>
                {k && <Icon n={CATEGORY_ICON[k]} size={15} />}{l}<span className="tabular-nums opacity-60">{k ? found.filter((i) => i.category === k).length : found.length}</span>
              </button>
            ))}
          </div>
          {branded && <p className="flex items-center gap-2 text-xs text-muted sm:ml-auto"><span className="size-3 rounded-full" style={{ background: theme.accent ?? '#4059f2' }} />Shown in your theme{theme.name !== DEFAULT_THEME.name ? `, ${theme.name}` : ''}<button type="button" className="font-medium text-ink underline-offset-2 hover:underline" onClick={() => libraryTheme.reset()}>Back to Graphite</button></p>}
        </div>
      </div>
      <p role="status" className="sr-only">{list.length} {list.length === 1 ? 'component' : 'components'}</p>
      {!list.length ? (
        <div className="grid place-items-center gap-3 rounded-2xl border border-dashed border-line py-20 text-center"><Icon n="magnifier" size={22} className="text-muted" /><p className="font-medium">Nothing matches “{q}”</p><p className="hint">Try a simpler word, for example “approval” or “chart”.</p><button className="btn btn-line btn-sm" onClick={() => { setQ(''); setCat(''); }}>Show all components</button></div>
      ) : groups ? (
        <div className="grid gap-14">{groups.map((k) => (
          <section key={k} aria-labelledby={`g-${k}`}>
            <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
              <div><h2 id={`g-${k}`} className="flex items-center gap-2 text-lg font-medium tracking-tight"><Icon n={CATEGORY_ICON[k]} size={18} />{CATEGORIES[k]}<span className="text-sm font-normal text-muted tabular-nums">{list.filter((i) => i.category === k).length}</span></h2><p className="hint mt-1">{ABOUT[k]}</p></div>
              <button type="button" className="text-sm font-medium text-muted hover:text-ink" onClick={() => { setCat(k); scrollTo({ top: 0 }); }}>Only {CATEGORIES[k].toLowerCase()}</button>
            </header>
            <Grid items={list.filter((i) => i.category === k)} />
          </section>
        ))}</div>
      ) : <Grid items={list} />}
    </>
  );
}

function Grid({ items }: { items: LibraryItem[] }) {
  return <ul className="grid gap-x-5 gap-y-8 md:grid-cols-2 xl:grid-cols-3">{items.map((c) => <li key={c.id} className={`min-w-0 ${c.wide ? 'xl:col-span-2' : ''}`}><Tile c={c} /></li>)}</ul>;
}

/** One target: the link covers the whole tile. Save and collect stand above it. */
function Tile({ c }: { c: LibraryItem }) {
  const scheme = libraryTheme.use().scheme, href = `/components/${c.slug}`;
  return (
    <article aria-label={c.name} className="group/card relative rounded-2xl">
      <div data-scheme={scheme === 'auto' ? undefined : scheme} className="relative h-[360px] overflow-clip rounded-2xl border border-hairline bg-subtle/60 [&[data-scheme=dark]]:bg-[#141415] [&[data-scheme=light]]:bg-[#ececef] transition-colors duration-200 group-hover/card:border-line-strong max-sm:h-[320px]">
        <Thumb slug={c.slug} />
      </div>
      <div className="flex items-start gap-3 px-1 pt-3.5">
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] leading-5 font-medium tracking-[-0.01em]"><Link href={href} className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent">{c.name}</Link></h3>
          <p className="hint mt-1 line-clamp-2">{c.note}</p>
          <p className="mt-2 flex items-center gap-3 text-xs text-muted"><span className="flex items-center gap-1"><Icon n={CATEGORY_ICON[c.category]} size={13} />{c.group}</span><span className="flex items-center gap-1"><Icon n="mountain" size={13} />{c.sand === 'Full' ? 'Drawn in sand' : 'Sand while it works'}</span></p>
        </div>
      </div>
      <div className="pointer-events-none absolute top-3 right-3 z-20 flex rounded-lg border border-line bg-canvas p-0.5 opacity-0 transition-opacity duration-150 group-focus-within/card:opacity-100 group-hover/card:opacity-100 pointer-coarse:opacity-100">
        <span className="pointer-events-auto"><FavoriteButton item={{ kind: 'component', id: c.id }} name={c.name} className="hover:!bg-subtle" /></span>
        <span className="pointer-events-auto"><CollectMenu items={[{ kind: 'component', id: c.id }]} triggerClass="grid h-7 w-7 place-items-center rounded-md text-muted hover:!bg-subtle hover:text-ink" trigger={<Icon n="plus" size={15} />} /></span>
      </div>
    </article>
  );
}
