'use client';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { zipSync, strToU8 } from 'fflate';
import { CodeBlock } from '@/components/gr8r/code-block';
import { local } from '@/lib/client/app';
import { copyText, save } from '@/lib/export';
import { bySlug, type LibraryItem } from '@/lib/content/agentic';
import { CollectMenu, FavoriteButton } from '../library/marks';
import { Segmented } from '../ui';
import { designWidth, Icon, Live, type Color, type Scheme } from './live';

export interface SourceFile { name: string; code: string }
type Size = 'desktop' | 'tablet' | 'phone';
const SIZES: Record<Size, number> = { desktop: 0, tablet: 600, phone: 360 };
const COLORS: [Color, string][] = [['Blue', '#4059f2'], ['Red', '#d3302b'], ['Green', '#5b780c']];

export function DetailHead({ item }: { item: LibraryItem }) {
  return (
    <header className="mb-6">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-sm text-muted"><Link href="/components" className="hover:text-ink">Components</Link><Icon n="chevron-down" size={12} className="-rotate-90" /><Link href={`/components?group=${item.category}`} className="hover:text-ink">{item.group}</Link></nav>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0"><h1 className="text-[30px] leading-9 font-medium tracking-[-0.03em]">{item.name}</h1><p className="mt-2 max-w-[62ch] text-[15px] leading-6 text-muted">{item.note}</p></div>
        <div className="flex items-center gap-1.5"><FavoriteButton item={{ kind: 'component', id: item.id }} name={item.name} className="!h-9 !w-9 border border-line" /><CollectMenu items={[{ kind: 'component', id: item.id }]} triggerClass="btn btn-line btn-sm !h-9" trigger={<><Icon n="plus" size={15} />Add to collection</>} /></div>
      </div>
    </header>
  );
}

/** The card working, with the theme, colour and width an app would give it, and the files it is made of. */
export function Detail({ item, files }: { item: LibraryItem; files: SourceFile[] }) {
  const [tab, setTab] = useState<'preview' | 'code'>('preview'), [scheme, setScheme] = useState<Scheme>('site'), [color, setColor] = useState<Color>('Blue'), [size, setSize] = useState<Size>('desktop'), [turn, setTurn] = useState(0), [file, setFile] = useState(files[0].name);
  useEffect(() => { local.set((x) => ({ recentComponents: [item.id, ...x.recentComponents.filter((i) => i !== item.id)].slice(0, 24) })); }, [item.id]);
  useEffect(() => { if (matchMedia('(max-width: 640px)').matches) setSize('phone'); }, []);
  const width = SIZES[size] || designWidth(item.slug), shown = files.find((f) => f.name === file) ?? files[0];
  const download = () => { const z: Record<string, Uint8Array> = {}; for (const f of files) z[`graphite/${f.name}`] = strToU8(f.code); save(new Blob([zipSync(z) as BlobPart], { type: 'application/zip' }), `${item.slug}.zip`); };
  return (
    <>
      <section aria-label="Live preview" className="overflow-clip rounded-2xl border border-line bg-canvas">
        <div className="flex flex-wrap items-center gap-2 border-b border-hairline p-2.5">
          <Segmented label="View" value={tab} options={[['preview', 'Preview'], ['code', 'Code']]} onChange={setTab} />
          {tab === 'preview' && <>
            <Segmented label="Theme" value={scheme} options={[['site', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]} onChange={setScheme} />
            <div role="radiogroup" aria-label="Accent colour" className="flex h-8 items-center gap-1 rounded-md bg-subtle px-1.5">{COLORS.map(([c, hex]) => <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={c} title={c} onClick={() => setColor(c)} className={`grid size-6 place-items-center rounded-full ${color === c ? 'ring-2 ring-ink ring-offset-2 ring-offset-subtle' : ''}`}><span className="size-4 rounded-full" style={{ background: hex }} /></button>)}</div>
            <div className="ml-auto flex items-center gap-2">
              <Segmented label="Width" value={size} options={[['desktop', 'Desktop', 'Desktop, as wide as the card is made'], ['tablet', 'Tablet', 'Tablet, 600 px'], ['phone', 'Phone', 'Phone, 360 px']]} onChange={setSize} />
              <button type="button" className="btn btn-ghost btn-icon" aria-label="Play again" title="Play again" onClick={() => setTurn((n) => n + 1)}><Icon n="arrow-counterclockwise" /></button>
            </div>
          </>}
          {tab === 'code' && <div className="ml-auto flex items-center gap-2"><button type="button" className="btn btn-line btn-sm" onClick={() => copyText(shown.code, `${shown.name} copied`)}><Icon n="doc-on-doc" size={15} />Copy {shown.name}</button><button type="button" className="btn btn-dark btn-sm" onClick={download}><Icon n="tray-arrow-up" size={15} className="rotate-180" />Download {files.length} files</button></div>}
        </div>
        {tab === 'preview' ? (
          <div data-scheme={scheme === 'site' ? undefined : scheme} className="grid min-h-[480px] place-items-center overflow-x-auto bg-subtle/60 px-3 py-8 sm:px-8 sm:py-12 [&[data-scheme=dark]]:bg-[#141415] [&[data-scheme=light]]:bg-[#ececef]">
            <div className="w-full transition-[max-width] duration-300 ease-out" style={{ maxWidth: width }}><Live key={turn} slug={item.slug} scheme={scheme} color={color} /></div>
            <p className="hint mt-4 text-center">{size === 'desktop' ? `As wide as it is made, ${width} px, or the room there is` : `${width} px wide, as on a ${size}`}</p>
          </div>
        ) : (
          <div className="grid min-w-0 md:grid-cols-[200px_minmax(0,1fr)]">
            <div className="border-hairline p-3 max-md:border-b md:border-r"><div role="group" aria-label="Files" className="flex gap-1 max-md:overflow-x-auto md:grid">{files.map((f) => <button key={f.name} type="button" aria-pressed={file === f.name} onClick={() => setFile(f.name)} className={`flex h-8 shrink-0 items-center gap-2 rounded-md px-2.5 text-left font-mono text-xs whitespace-nowrap ${file === f.name ? 'bg-subtle text-ink' : 'text-muted hover:bg-subtle hover:text-ink'}`}><Icon n={f.name.endsWith('.css') ? 'palette' : 'doc-text'} size={13} />{f.name}</button>)}</div></div>
            <div className="min-w-0 p-3"><CodeBlock lang={shown.name.endsWith('.css') ? 'text' : 'tsx'} title={`components/graphite/${shown.name}`} code={shown.code} numbers maxHeight={640} /></div>
          </div>
        )}
      </section>
      <Sections item={item} files={files} />
    </>
  );
}

const S = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-32 border-t border-hairline py-9 first:border-0"><h2 id={`${id}-h`} className="mb-3 text-lg font-medium tracking-tight">{title}</h2>{children}</section>;
const P = ({ children }: { children: ReactNode }) => <p className="max-w-[68ch] text-[14px] leading-6 text-muted">{children}</p>;
const RULES = ['Works from 340 px up, on a phone, a tablet and a desktop.', 'Measures the box it stands in with container queries, so it adapts inside a sidebar or a sheet too.', 'At least 44 px under a finger for every control.'];
const LIST = [['overview', 'Overview'], ['code', 'Code'], ['properties', 'Properties'], ['responsive', 'Responsive'], ['motion', 'Motion'], ['accessibility', 'Accessibility'], ['usage', 'Usage'], ['related', 'Related']];

function Sections({ item, files }: { item: LibraryItem; files: SourceFile[] }) {
  const [at, setAt] = useState('overview'), all = [...bySlug.values()], i = all.indexOf(item), prev = all[i - 1], next = all[i + 1], related = all.filter((x) => x.category === item.category && x !== item);
  useEffect(() => { const o = new IntersectionObserver((es) => { const e = es.filter((x) => x.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (e) setAt(e.target.id); }, { rootMargin: '-15% 0px -70% 0px' }); for (const [id] of LIST) { const e = document.getElementById(id); if (e) o.observe(e); } return () => o.disconnect(); }, []);
  const usage = `import { ${item.component} } from "@/components/graphite";\n\nexport default function Page() {\n  return (\n    <div style={{ colorScheme: "dark", maxWidth: ${item.wide ? 1000 : 560} }}>\n      <${item.component} />\n    </div>\n  );\n}`;
  return (
    <div className="mt-6 grid gap-x-10 xl:grid-cols-[minmax(0,1fr)_180px]">
      <nav aria-label="On this page" className="order-last max-xl:hidden"><ul className="sticky top-20 grid gap-0.5 border-l border-line">{LIST.map(([id, l]) => <li key={id}><a href={`#${id}`} aria-current={at === id ? 'true' : undefined} className="-ml-px block border-l border-transparent py-1 pl-3 text-sm text-muted hover:text-ink aria-[current]:border-accent aria-[current]:text-ink">{l}</a></li>)}</ul></nav>
      <div className="min-w-0">
        <S id="overview" title="Overview"><P>{item.note}</P><dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">{[['Group', item.group], ['Sand', item.sand === 'Full' ? 'The picture is made of sand' : 'Only while something happens'], ['Component', item.component], ['Files', String(files.length)]].map(([k, v]) => <div key={k}><dt className="hint">{k}</dt><dd>{v}</dd></div>)}</dl></S>
        <S id="code" title="Code"><P>Copy the graphite folder into your project, for example to src/components/graphite, or download the {files.length} files this card needs from the Code tab above. It needs React 19 and TypeScript, and nothing else: no Tailwind and no other packages.</P><div className="mt-4 grid gap-3"><CodeBlock lang="tsx" title="Usage" code={usage} /></div><ul className="mt-4 grid list-disc gap-1 pl-5 text-sm text-muted"><li>Theme: color-scheme dark or light on any parent.</li><li>Colour: the accent property on one card, or --gx-brand on a parent for every card.</li><li>Font: Geist. Without it the system font is used.</li></ul></S>
        <S id="properties" title="Properties"><section aria-label={`Properties of ${item.component}`}><h3 className="font-mono text-sm font-medium">{item.component}</h3><dl className="mt-2 divide-y divide-line border-y border-line">{item.props.map((x) => <div key={x.name} className="grid gap-x-6 gap-y-0.5 py-2.5 md:grid-cols-[170px_1fr]"><dt className="flex flex-wrap items-baseline gap-x-2"><code className="font-mono text-xs font-medium break-all">{x.name}</code><span className="text-2xs text-muted">optional</span></dt><dd className="text-sm text-muted"><code className="font-mono text-xs text-ink">{x.type}</code>{x.value && <span>, sample: {x.value}</span>}<span className="block">{x.about}</span></dd></div>)}</dl></section></S>
        <S id="responsive" title="Responsive behavior"><P>{item.notes.responsive}</P><ul className="mt-3 grid list-disc gap-1 pl-5 text-sm text-muted">{RULES.map((r) => <li key={r}>{r}</li>)}</ul></S>
        <S id="motion" title="Motion"><P>{item.notes.motion}</P><p className="hint mt-3">The sand sleeps as soon as it is still, and stops while the card is off screen.</p></S>
        <S id="accessibility" title="Accessibility"><P>{item.notes.a11y}</P>{item.notes.keys && <dl className="mt-4 max-w-2xl divide-y divide-line border-y border-line text-sm">{Object.entries(item.notes.keys).map(([k, v]) => <div key={k} className="grid gap-1 py-2 sm:grid-cols-[180px_1fr]"><dt className="font-mono text-xs leading-5">{k}</dt><dd className="text-muted">{v}</dd></div>)}</dl>}</S>
        <S id="usage" title="Usage guidelines"><P>{item.notes.use}</P>{item.simulated && <p className="mt-3 flex max-w-[68ch] gap-2 rounded-lg bg-subtle px-3 py-2.5 text-sm text-muted"><Icon n="exclamationmark" size={15} className="mt-0.5" />{item.simulated}</p>}<p className="hint mt-3">All numbers in the preview are samples.</p></S>
        <S id="related" title="Related components"><ul className="grid gap-x-6 sm:grid-cols-2">{related.map((r) => <li key={r.id} className="border-b border-line"><Link href={`/components/${r.slug}`} className="flex items-center gap-3 py-2.5 hover:text-accent-deep"><Icon n={r.icon} size={16} className="text-muted" /><span className="min-w-0"><span className="text-sm font-medium">{r.name}</span><span className="hint block truncate">{r.note}</span></span></Link></li>)}</ul></S>
        <nav aria-label="Next components" className="flex justify-between gap-4 border-t border-line pt-5 text-sm font-medium">{prev ? <Link href={`/components/${prev.slug}`} className="hover:text-accent-deep"><span className="hint block font-normal">Previous</span>{prev.name}</Link> : <span />}{next && <Link href={`/components/${next.slug}`} className="text-right hover:text-accent-deep"><span className="hint block font-normal">Next</span>{next.name}</Link>}</nav>
      </div>
    </div>
  );
}

