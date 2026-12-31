'use client';
import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, ENTRIES, PLANNED, SECTIONS, designedIn, type Entry } from '@/lib/content/library';
import { copyText } from '@/lib/export';
import { DEMOS } from '../kit';
import { FavoriteButton } from '../library/marks';
import { I } from '../ui';

const catOf = (id: string) => CATEGORIES.find((c) => c.id === id)!;

/** Progress ring: how much of a category is designed. */
function Ring({ done, of }: { done: number; of: number }) {
  const r = 6.5, c = 2 * Math.PI * r, p = done / of;
  if (done >= of) return <span className="grid h-4 w-4 place-items-center rounded-full bg-accent text-white"><I n="check" size={10} stroke={3} /></span>;
  return <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="-rotate-90"><circle cx="8" cy="8" r={r} fill="none" stroke={done ? '#ffd9cf' : '#e4e4e7'} strokeWidth="1.6" />{done > 0 && <circle cx="8" cy="8" r={r} fill="none" stroke="#fe370b" strokeWidth="1.6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(p, .08))} />}</svg>;
}

function Menu({ cat, setCat, q, setQ }: { cat: string; setCat: (c: string) => void; q: string; setQ: (q: string) => void }) {
  const [shut, setShut] = useState<Record<string, boolean>>({});
  const row = (on: boolean) => `flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] transition-colors ${on ? 'bg-[#f1f1f2] font-medium text-ink' : 'text-[#3f3f46] hover:bg-[#f6f6f7]'}`;
  return <nav aria-label="Component categories" className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] self-start overflow-y-auto pr-1 pb-8 lg:block">
    <label className="relative mb-3 block"><span className="sr-only">Find a component</span><span className="pointer-events-none absolute top-2.5 left-3 text-muted"><I n="search" size={15} /></span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Find in ${PLANNED} components`} className="h-9 w-full rounded-xl border-0 bg-[#f4f4f5] pr-3 pl-9 text-[13px] outline-none placeholder:text-[#8e8e93] focus:bg-white focus:shadow-[0_0_0_1px_#e4e4e7,0_0_0_4px_rgb(254_55_11/.12)]" /></label>
    <button className={row(!cat && !q)} aria-current={!cat && !q ? 'page' : undefined} onClick={() => { setCat(''); setQ(''); }}><I n="grid" size={16} /><span className="flex-1">All components</span><span className="text-xs text-muted tabular-nums">{ENTRIES.length}</span></button>
    {SECTIONS.map((s) => { const open = !shut[s.id]; return <div key={s.id} className="mt-5">
      <button className="flex h-7 w-full items-center gap-1 px-2.5 text-[12.5px] font-medium text-[#8e8e93] hover:text-ink" aria-expanded={open} onClick={() => setShut((x) => ({ ...x, [s.id]: open }))}><span className="flex-1 text-left">{s.name}</span><span className={`transition-transform duration-300 ${open ? '' : '-rotate-90'}`}><I n="chevron-down" size={13} /></span></button>
      {open && <div className="mt-0.5 grid gap-px">{s.categories.map((c) => { const d = designedIn(c.id).length; return <button key={c.id} className={row(cat === c.id)} aria-current={cat === c.id ? 'page' : undefined} onClick={() => { setCat(c.id); setQ(''); scrollTo({ top: 0, behavior: 'smooth' }); }}><Ring done={d} of={c.planned} /><span className={`flex-1 truncate ${d ? '' : 'text-[#8e8e93]'}`}>{c.name}</span><span className="text-xs text-[#a1a1aa] tabular-nums">{d ? <><b className="font-medium text-ink">{d}</b>/{c.planned}</> : c.planned}</span></button>; })}</div>}
    </div>; })}
  </nav>;
}

function Card({ e }: { e: Entry }) {
  const Demo = DEMOS[e.id], cat = catOf(e.category);
  return <article id={e.id} className={`group scroll-mt-24 ${e.wide ? 'xl:col-span-2' : ''}`}>
    <div className="relative grid place-items-center overflow-hidden rounded-[24px] px-5 py-10 shadow-[inset_0_0_0_1px_rgb(0_0_0/.04)] sm:px-8" style={{ minHeight: e.height, background: e.stage ?? 'radial-gradient(120% 90% at 50% 0%, #fbfbfb, #f1f1f2)' }}>
      {!e.stage && <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(#e2e2e5_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(70%_60%_at_50%_50%,#000,transparent)]" />}
      <div className="absolute top-3 right-3 z-10 flex gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"><FavoriteButton item={{ kind: 'component', id: e.id }} name={e.name} className="!h-8 !w-8 rounded-full bg-white/90 shadow-chip backdrop-blur" /><button className="grid h-8 w-8 place-items-center rounded-full bg-white/90 shadow-chip backdrop-blur" aria-label={`Copy link to ${e.name}`} onClick={() => copyText(`${location.origin}/components?c=${e.category}#${e.id}`, 'Link copied')}><I n="link" size={15} /></button></div>
      <div className="k relative w-full" style={{ display: 'grid', placeItems: 'center' }}><Demo /></div>
    </div>
    <div className="flex items-start gap-3 px-1.5 pt-3.5"><div className="min-w-0 flex-1"><h3 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">{e.name}{e.isNew && <span className="rounded-full bg-accent-soft px-2 py-px text-[11px] font-medium text-accent">New</span>}</h3><p className="mt-0.5 text-[13.5px] leading-5 text-[#6e6e73]">{e.note}</p>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8e8e93]"><span>{cat.name}</span>{e.tags.map((t) => <span key={t} className="inline-flex items-center gap-1">{t === 'Interactive' && <I n="cursor" size={12} />}{t}</span>)}</p></div></div>
  </article>;
}

const Grid = ({ items }: { items: Entry[] }) => <div className="grid gap-x-7 gap-y-12 xl:grid-cols-2">{items.map((e) => <Card key={e.id} e={e} />)}</div>;

function Roadmap({ onPick }: { onPick: (c: string) => void }) {
  return <section aria-labelledby="roadmap" className="mt-24"><div className="mb-6 flex items-baseline gap-3"><h2 id="roadmap" className="text-xl font-semibold tracking-[-0.02em]">The full library</h2><p className="text-sm text-muted">{CATEGORIES.length} categories, {PLANNED} components planned.</p></div>
    <div className="grid gap-8">{SECTIONS.map((s) => <div key={s.id}><p className="mb-2.5 text-[12.5px] font-medium text-[#8e8e93]">{s.name}</p><div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 2xl:grid-cols-4">{s.categories.map((c) => { const d = designedIn(c.id).length; return <button key={c.id} onClick={() => onPick(c.id)} className="flex flex-col gap-3 rounded-2xl bg-[#f6f6f7] p-4 text-left transition-[background-color,transform] duration-200 hover:bg-[#f0f0f1] active:scale-[.98]"><span className="flex items-center justify-between"><Ring done={d} of={c.planned} /><span className="text-xs text-[#8e8e93] tabular-nums">{d}/{c.planned}</span></span><span><b className="block text-[13.5px] font-medium">{c.name}</b><span className="text-xs leading-4 text-[#8e8e93]">{c.note}</span></span></button>; })}</div></div>)}</div></section>;
}

export function Components() {
  const [cat, setCatRaw] = useState(''), [q, setQ] = useState('');
  useEffect(() => { const c = new URLSearchParams(location.search).get('c'); if (c && CATEGORIES.some((x) => x.id === c)) setCatRaw(c); }, []);
  const setCat = (c: string) => { setCatRaw(c); history.replaceState(null, '', c ? `/components?c=${c}` : '/components'); };
  const hits = useMemo(() => { const t = q.trim().toLowerCase(); return t ? ENTRIES.filter((e) => [e.name, e.note, catOf(e.category).name, ...e.tags].join(' ').toLowerCase().includes(t)) : []; }, [q]);
  const c = cat ? catOf(cat) : null, list = c ? designedIn(c.id) : [];
  return <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] xl:gap-14">
    <Menu cat={cat} setCat={setCat} q={q} setQ={setQ} />
    <div className="min-w-0">
      <select aria-label="Category" className="field mb-6 lg:hidden" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All components</option>{SECTIONS.map((s) => <optgroup key={s.id} label={s.name}>{s.categories.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}</select>
      {q ? <><Head title={`Results for “${q}”`} note={`${hits.length} designed component${hits.length === 1 ? '' : 's'} match.`} />{hits.length ? <Grid items={hits} /> : <Empty />}</>
        : c ? <><Head eyebrow={SECTIONS.find((s) => s.categories.some((x) => x.id === c.id))!.name} title={c.name} note={`${c.note} ${list.length} of ${c.planned} designed.`} />{list.length ? <Grid items={list} /> : <Empty planned={c.planned} />}</>
        : <><header className="pt-6 pb-14"><p className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#f4f4f5] py-1 pr-3 pl-1.5 text-xs font-medium text-[#3f3f46]"><span className="rounded-full bg-accent px-2 py-0.5 text-[11px] text-white">Preview</span>First {ENTRIES.length} components, ready for review</p>
            <h1 className="max-w-[16ch] text-[44px] leading-[1.04] font-semibold tracking-[-0.035em] sm:text-[56px]">Interface parts for products that think.</h1>
            <p className="mt-4 max-w-[52ch] text-[17px] leading-7 text-[#6e6e73]">Agents, creative tools and everyday apps, built on the Gr8r icon set. {ENTRIES.length} of {PLANNED} designed so far, and every one of them is live, so try it.</p></header>
          {SECTIONS.map((s) => { const cats = s.categories.filter((x) => designedIn(x.id).length); return cats.length ? <section key={s.id} className="mb-20" aria-labelledby={`s-${s.id}`}><h2 id={`s-${s.id}`} className="mb-1 text-[12.5px] font-medium text-[#8e8e93]">{s.name}</h2>
            {cats.map((x) => <div key={x.id} className="mt-5 mb-12"><div className="mb-5 flex flex-wrap items-baseline gap-x-3"><h3 className="text-xl font-semibold tracking-[-0.02em]">{x.name}</h3><p className="text-sm text-muted">{x.note}</p><button className="ml-auto text-[13px] font-medium text-accent hover:underline" onClick={() => setCat(x.id)}>View all {x.planned}</button></div><Grid items={designedIn(x.id)} /></div>)}</section> : null; })}
          <Roadmap onPick={(x) => { setCat(x); scrollTo({ top: 0, behavior: 'smooth' }); }} /></>}
    </div>
  </div>;
}

const Head = ({ eyebrow, title, note }: { eyebrow?: string; title: string; note: string }) => <header className="pt-6 pb-10">{eyebrow && <p className="mb-2 text-[12.5px] font-medium text-[#8e8e93]">{eyebrow}</p>}<h1 className="text-[34px] leading-tight font-semibold tracking-[-0.03em]">{title}</h1><p className="mt-2 max-w-[60ch] text-[15px] text-[#6e6e73]">{note}</p></header>;
const Empty = ({ planned }: { planned?: number }) => <div className="grid place-items-center rounded-[24px] bg-[#f6f6f7] px-6 py-24 text-center"><span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-white text-muted shadow-chip"><I n="component" size={22} style="duotone" color="#a1a1aa" /></span><p className="text-[15px] font-medium">{planned ? 'Not designed yet' : 'Nothing matches yet'}</p><p className="mt-1 max-w-[40ch] text-sm text-muted">{planned ? `${planned} components are planned here. They follow once the first set is approved.` : 'Try another word, or pick a category from the menu.'}</p></div>;
