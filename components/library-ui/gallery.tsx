'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { AGENTIC, CATEGORIES, CATEGORY_ABOUT, CATEGORY_ICON, find, type Category, type LibraryItem } from '@/lib/content/agentic';
import { ACCENT, DEFAULT_THEME } from '@/components/graphite/tokens';
import { MenuButton, useSlash } from '../layout/shell';
import { CollectMenu, FavoriteButton } from '../library/marks';
import { SoundControl } from '../sound/sound-control';
import { I, Popover, Segmented } from '../ui';
import { libraryTheme, Thumb } from './live';

const KEYS = Object.keys(CATEGORIES) as Category[];
const pick = (v: string | null) => (KEYS.find((k) => k === v) ?? '') as Category | '';
const SWATCHES: [string | null, string][] = [[null, 'Graphite blue'], ['#7a56f5', 'Violet'], ['#0d8a74', 'Teal'], ['#c26a00', 'Amber'], ['#d3302b', 'Red'], ['#d6409f', 'Pink'], ['#26262b', 'Ink']];
type View = 'web' | 'mobile';
type Cols = 2 | 3 | 4;

/** The library page, laid out like the icon library: a toolbar for search and look, the groups in the sidebar, the cards below. */
export function Gallery() {
  const p = useSearchParams(), router = useRouter(), ref = useRef<HTMLInputElement>(null); useSlash(ref);
  const [q, setQ] = useState(p.get('q') ?? ''), cat = pick(p.get('group')), [view, setView] = useState<View>('web'), [cols, setCols] = useState<Cols>(3), [still, setStill] = useState(false);
  const dq = useDeferredValue(q), theme = libraryTheme.use();
  useEffect(() => { if (matchMedia('(max-width: 640px)').matches) setView('mobile'); }, []);
  useEffect(() => { const t = setTimeout(() => { const u = new URLSearchParams(); if (q) u.set('q', q); if (cat) u.set('group', cat); history.replaceState(history.state, '', `/components${u.size ? `?${u}` : ''}`); }, 250); return () => clearTimeout(t); }, [q, cat]);
  const setCat = (k: Category | '') => router.replace(`/components${k ? `?group=${k}` : ''}`, { scroll: false });
  const found = useMemo(() => find(dq), [dq]), list = cat ? found.filter((i) => i.category === cat) : found, groups = (cat ? [cat] : KEYS).filter((k) => list.some((i) => i.category === k));
  const branded = theme.accent || theme.font !== DEFAULT_THEME.font || theme.round !== 1 || theme.scheme !== 'auto';
  return (
    <div className="flex h-dvh min-h-0 flex-col">
      <div className="shrink-0 border-b border-line">
        <div className="flex h-14 items-center gap-2 px-3">
          <MenuButton />
          <div className="relative min-w-0 flex-1 sm:max-w-[380px]">
            <span className="pointer-events-none absolute top-2 left-2.5 text-muted"><I n="search" /></span>
            <input ref={ref} type="search" aria-label="Search components by name or job" placeholder="Search by name or what it does" className="field h-8 pr-9 pl-8 [&::-webkit-search-cancel-button]:hidden" value={q} onChange={(e) => setQ(e.target.value)} />
            <kbd aria-hidden className="pointer-events-none absolute top-1.5 right-2 hidden rounded border border-line px-1.5 text-2xs text-muted sm:block">/</kbd>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <div role="radiogroup" aria-label="Accent" className="hidden items-center xl:flex">
              {SWATCHES.map(([c, name]) => <button key={name} type="button" role="radio" aria-checked={theme.accent === c} aria-label={name} title={name} onClick={() => libraryTheme.set({ accent: c })} className="grid size-6 place-items-center rounded-full"><span className={`size-4 rounded-full transition-transform ${theme.accent === c ? 'ring-2 ring-accent ring-offset-2 ring-offset-canvas' : 'hover:scale-115'}`} style={{ background: c ?? ACCENT.light }} /></button>)}
            </div>
            <Popover label="Look of the cards" title="Look" width={260} triggerClass="btn btn-line btn-icon xl:hidden" trigger={<span className="size-4 rounded-full" style={{ background: theme.accent ?? ACCENT.light }} />}>
              <p className="label">Accent</p>
              <div className="flex flex-wrap gap-1">{SWATCHES.map(([c, name]) => <button key={name} type="button" aria-pressed={theme.accent === c} aria-label={name} onClick={() => libraryTheme.set({ accent: c })} className="grid size-8 place-items-center rounded-full"><span className={`size-5 rounded-full ${theme.accent === c ? 'ring-2 ring-accent ring-offset-2 ring-offset-canvas' : ''}`} style={{ background: c ?? ACCENT.light }} /></button>)}</div>
            </Popover>
            <Segmented label="Colour scheme" value={theme.scheme} options={[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]} onChange={(scheme) => libraryTheme.set({ scheme })} className="max-md:hidden" />
            <SoundControl />
          </div>
        </div>
        <div className="flex h-11 items-center gap-3 border-t border-line px-3">
          <div role="radiogroup" aria-label="Platform" className="flex shrink-0 rounded-lg bg-subtle p-0.5">
            {([['web', 'Web', 'monitor'], ['mobile', 'Mobile app', 'smartphone']] as const).map(([v, l, n]) => <button key={v} type="button" role="radio" aria-label={l} aria-checked={view === v} onClick={() => setView(v)} className={`flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs transition-colors ${view === v ? 'bg-canvas font-medium text-ink shadow-chip' : 'text-muted hover:text-ink'}`}><I n={n} size={14} /><span className="max-sm:hidden">{l}</span><span className="sm:hidden">{v === 'web' ? 'Web' : 'App'}</span></button>)}
          </div>
          <button type="button" aria-pressed={!still} onClick={() => setStill(!still)} className={`btn h-7 shrink-0 px-2 text-xs ${!still ? '!bg-accent-soft text-ink' : 'btn-ghost'}`} title="Let the sand move in every card"><I n={still ? 'play' : 'pause'} size={14} /><span className="max-sm:sr-only">{still ? 'Motion off' : 'Motion on'}</span></button>
          {branded && <button type="button" className="hidden shrink-0 items-center gap-1.5 text-xs text-muted hover:text-ink sm:flex" onClick={() => libraryTheme.reset()}><I n="undo" size={13} />Back to the Graphite look</button>}
          <label className="ml-auto md:hidden"><span className="sr-only">Group</span><select className="field !h-7 !w-auto text-xs" value={cat} onChange={(e) => setCat(e.target.value as Category | '')}><option value="">All groups</option>{KEYS.map((k) => <option key={k} value={k}>{CATEGORIES[k]}</option>)}</select></label>
          <div className="ml-auto hidden shrink-0 md:block">
            <Popover label={`${cols} columns`} title="Grid" width={240} trigger={<><I n="grid" />{cols} columns</>}>
              <Segmented label="Columns" value={cols} options={[[2, '2'], [3, '3'], [4, '4']]} onChange={setCols} />
            </Popover>
          </div>
        </div>
      </div>
      <div data-gx-still={still || undefined} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[1720px] px-4 pt-8 pb-20 sm:px-8">
          <header className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div>
              {cat && <button type="button" onClick={() => setCat('')} className="mb-2 flex items-center gap-1 text-sm text-muted hover:text-ink"><span className="inline-flex rotate-90"><I n="chevron-down" size={14} /></span>All groups</button>}
              <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] text-balance sm:text-[32px]">{cat ? CATEGORIES[cat] : 'AI Agentic UI Components'}</h1>
              <p className="hint mt-2 max-w-[62ch] text-[15px]">{cat ? CATEGORY_ABOUT[cat] : `${AGENTIC.length} live cards in ${KEYS.length} groups for products where an AI agent does the work. Each one runs on the web and in a mobile app.`}</p>
            </div>
            <p role="status" className="text-sm text-muted tabular-nums">{list.length} {list.length === 1 ? 'component' : 'components'}{dq && ` for “${dq}”`}</p>
          </header>
          {!list.length ? (
            <div className="grid place-items-center gap-3 rounded-2xl border border-dashed border-line py-20 text-center"><span className="text-muted"><I n="search" size={22} /></span><p className="font-medium">Nothing matches “{dq}”</p><p className="hint">Try a simpler word, such as “approval”, “voice” or “cost”.</p><button className="btn btn-line btn-sm" onClick={() => { setQ(''); setCat(''); }}>Show every component</button></div>
          ) : (
            <div className="grid gap-16">{groups.map((k) => {
              const items = list.filter((i) => i.category === k);
              return (
                <section key={k} aria-labelledby={`g-${k}`}>
                  {!cat && (
                    <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b border-hairline pb-3">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-subtle text-ink"><I n={CATEGORY_ICON[k]} size={16} /></span>
                        <div><h2 id={`g-${k}`} className="text-[17px] font-medium tracking-tight">{CATEGORIES[k]} <span className="text-sm font-normal text-muted tabular-nums">{items.length}</span></h2><p className="hint mt-0.5">{CATEGORY_ABOUT[k]}</p></div>
                      </div>
                      <button type="button" className="flex items-center gap-1 text-sm text-muted hover:text-ink" onClick={() => setCat(k)}>Open group<I n="chevron-right" size={14} /></button>
                    </header>
                  )}
                  {cat && <h2 id={`g-${k}`} className="sr-only">{CATEGORIES[k]}</h2>}
                  <ul className={`grid gap-x-5 gap-y-9 sm:grid-cols-2 ${cols === 2 ? '' : cols === 3 ? 'xl:grid-cols-3' : 'lg:grid-cols-3 2xl:grid-cols-4'}`}>
                    {items.map((c) => <li key={c.id} className={`min-w-0 ${c.wide && view === 'web' && cols > 2 ? 'xl:col-span-2' : ''}`}><Tile c={c} view={view} /></li>)}
                  </ul>
                </section>
              );
            })}</div>
          )}
        </div>
      </div>
    </div>
  );
}

/** One target: the link covers the whole tile. Save and collect stand above it. */
function Tile({ c, view }: { c: LibraryItem; view: View }) {
  const scheme = libraryTheme.use().scheme, href = `/components/${c.slug}${view === 'mobile' ? '?view=mobile' : ''}`;
  return (
    <article aria-label={c.name} className="group/card relative">
      <div data-scheme={scheme === 'auto' ? undefined : scheme} className={`relative overflow-clip rounded-2xl border border-hairline bg-subtle/60 transition-colors duration-200 group-hover/card:border-line-strong [&[data-scheme=dark]]:bg-[#141415] [&[data-scheme=light]]:bg-[#ececef] ${view === 'mobile' ? 'h-[440px]' : 'h-[360px] max-sm:h-[320px]'}`}>
        <Thumb slug={c.slug} phone={view === 'mobile'} />
      </div>
      <div className="px-1 pt-3.5">
        <h3 className="text-[15px] leading-5 font-medium tracking-[-0.01em]"><Link href={href} className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent">{c.name}</Link></h3>
        <p className="hint mt-1 line-clamp-2">{c.note}</p>
      </div>
      <div className="pointer-events-none absolute top-3 right-3 z-20 flex rounded-lg border border-line bg-canvas p-0.5 opacity-0 transition-opacity duration-150 group-focus-within/card:opacity-100 group-hover/card:opacity-100 pointer-coarse:opacity-100">
        <span className="pointer-events-auto"><FavoriteButton item={{ kind: 'component', id: c.id }} name={c.name} className="hover:!bg-subtle" /></span>
        <span className="pointer-events-auto"><CollectMenu items={[{ kind: 'component', id: c.id }]} triggerClass="grid h-7 w-7 place-items-center rounded-md text-muted hover:!bg-subtle hover:text-ink" trigger={<I n="plus" size={15} />} /></span>
      </div>
    </article>
  );
}
