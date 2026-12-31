'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { zipSync, strToU8 } from 'fflate';
import { CodeBlock } from '@/components/gr8r/code-block';
import { accentPair, contrast, DEFAULT_THEME, FONTS, parseTokens, RADIUS, SURFACE, themeStyle, TYPE_SCALE, type FontId, type Theme } from '@/components/graphite/tokens';
import { api, app, fail } from '@/lib/client/app';
import { copyText, save } from '@/lib/export';
import type { LibraryItem } from '@/lib/content/agentic';
import { I, Switch } from '../ui';
import { designWidth, libraryTheme, Live } from './live';
import { crumbs, describe, Inspector, nameOf, type Described } from './inspect';

export interface SourceFile { name: string; code: string }
type Saved = Theme & { id: string };
type Conn = { id: string; kind: string; name: string; status: string; config: { tools?: { name: string; description?: string }[] } };
const SPEEDS = [[0.25, '¼×'], [0.5, '½×'], [1, '1×']] as const;
const SWATCHES: [string, string | null][] = [['Graphite blue', null], ['Red', '#d3302b'], ['Green', '#5b780c'], ['Violet', '#7a56f5'], ['Amber', '#c26a00'], ['Teal', '#0d8a74'], ['Ink', '#26262b']];
const ZOOMS = [['fit', 'Fit'], ['1', '100%'], ['0.75', '75%'], ['0.5', '50%']] as const;

const Btn = ({ label, on, onClick, children, disabled }: { label: string; on?: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) => <button type="button" aria-label={label} title={label} aria-pressed={on} disabled={disabled} onClick={onClick} className="grid size-8 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-ink aria-pressed:bg-subtle aria-pressed:text-ink disabled:opacity-40 pointer-coarse:size-10">{children}</button>;
const Bar = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-line" />;
const Group = ({ title, children, end }: { title: string; children: ReactNode; end?: ReactNode }) => <div className="border-t border-hairline px-4 py-4 first:border-0"><div className="mb-2.5 flex items-center justify-between gap-2"><h3 className="text-[13px] font-medium">{title}</h3>{end}</div>{children}</div>;
function Seg<T extends string | number>({ label, value, options, onChange, className = '' }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void; className?: string }) {
  return <div role="radiogroup" aria-label={label} className={`flex rounded-lg bg-subtle p-0.5 ${className}`}>{options.map(([v, l]) => <button key={String(v)} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={`h-7 flex-1 rounded-md text-xs transition-colors pointer-coarse:h-9 ${value === v ? 'bg-canvas font-medium text-ink shadow-chip' : 'text-muted hover:text-ink'}`}>{l}</button>)}</div>;
}
function Slider({ label, value, min, max, step, onChange, show }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; show: string }) {
  return <label className="block"><span className="mb-1.5 flex justify-between text-[13px]"><span>{label}</span><span className="text-muted tabular-nums">{show}</span></span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-[var(--color-accent)] pointer-coarse:h-8" /></label>;
}

const PHONES = {
  iphone: { name: 'iPhone 16', w: 393, h: 852, r: 55, cut: 'island' },
  max: { name: 'iPhone 16 Pro Max', w: 440, h: 956, r: 62, cut: 'island' },
  se: { name: 'iPhone SE', w: 375, h: 667, r: 40, cut: 'none' },
  pixel: { name: 'Pixel 9', w: 412, h: 915, r: 48, cut: 'hole' },
} as const;
type Phone = keyof typeof PHONES;

/** The card in a canvas, with the controls a designer expects: web or mobile, devices, zoom, replay, pause, full screen, inspect and settings. */
export function Studio({ item, files }: { item: LibraryItem; files: SourceFile[] }) {
  const theme = libraryTheme.use(), set = libraryTheme.set.bind(libraryTheme);
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), host = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<'preview' | 'code'>('preview'), [platform, setPlatform] = useState<'web' | 'mobile'>('web'), [phone, setPhone] = useState<Phone>('iphone');
  const [panel, setPanel] = useState(true), [pane, setPane] = useState<'configure' | 'measure'>('configure');
  const [width, setWidth] = useState(designWidth(item.slug)), [zoom, setZoom] = useState<(typeof ZOOMS)[number][0]>('fit'), [turn, setTurn] = useState(0);
  const [still, setStill] = useState(false), [speed, setSpeed] = useState(1), [measure, setMeasure] = useState(false), [full, setFull] = useState(false), [picked, setPicked] = useState<Element | null>(null), [ready, setReady] = useState(false);
  const defaults = Object.fromEntries((item.controls ?? []).map((c) => [c.name, c.value])), [values, setValues] = useState<Record<string, number>>(defaults);
  const [size, setSize] = useState({ w: 0, h: 0 }), [box, setBox] = useState({ w: 0, h: 0 }), [file, setFile] = useState('Usage');
  useEffect(() => { if (matchMedia('(max-width: 1023px)').matches) setPanel(false); if (matchMedia('(max-width: 640px)').matches) setPlatform('mobile'); }, []);
  useEffect(() => { const f = () => setFull(document.fullscreenElement === root.current); document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  useLayoutEffect(() => { const c = canvas.current, k = card.current; if (!c || !k) return; setReady(true); const o = new ResizeObserver(() => { setSize({ w: Math.round(c.clientWidth), h: Math.round(c.clientHeight) }); setBox({ w: Math.round(k.offsetWidth), h: Math.round(k.offsetHeight) }); }); o.observe(c); o.observe(k); return () => { o.disconnect(); setReady(false); }; }, [tab, platform]);
  useEffect(() => setPicked(null), [turn, platform, phone, theme.accent, theme.scheme]);
  const P = PHONES[phone], room = measure ? 72 : 48;
  const scale = platform === 'mobile' ? (zoom === 'fit' ? Math.min(1, (size.h - room) / (P.h + 24), (size.w - room) / (P.w + 24)) || 1 : +zoom) : zoom === 'fit' ? Math.min(1, (size.w - room) / width || 1) : +zoom;
  const devices = [['monitor', 'Desktop', designWidth(item.slug)], ['tablet', 'Tablet, 768 px', 768], ['smartphone', 'Narrow, 390 px', 390]] as const;
  const reset = () => { libraryTheme.reset(); setValues(defaults); setSpeed(1); setStill(false); setWidth(designWidth(item.slug)); setZoom('fit'); setPicked(null); setTurn((n) => n + 1); };
  const inspect = () => { const on = !measure; setMeasure(on); setPicked(null); if (on) { setPane('measure'); setPanel(true); } };
  const code: { name: string; path?: string; code: string }[] = platform === 'mobile' ? mobileOf(item, values, defaults, theme) : [{ name: 'Usage', code: usageOf(item, values, defaults, theme) }];
  const all: { name: string; path?: string; code: string }[] = [...code, ...files], shown = all.find((f) => f.name === file) ?? all[0];
  const download = () => { const z: Record<string, Uint8Array> = {}; for (const f of files) z[`graphite/${f.name}`] = strToU8(f.code); for (const f of code) z[f.path ?? f.name] = strToU8(f.code); save(new Blob([zipSync(z) as BlobPart], { type: 'application/zip' }), `${item.slug}-${platform}.zip`); };
  const live = <div ref={card} className={platform === 'web' ? 'relative origin-top-left transition-[width] duration-300 ease-out' : 'relative'} style={platform === 'web' ? { width, transform: `scale(${scale})` } : undefined}><Live key={`${turn}-${still}`} slug={item.slug} theme={theme} values={values} /></div>;
  return (
    <section ref={root} aria-label="Live preview" className={`overflow-clip border border-line bg-canvas ${full ? 'flex h-screen flex-col' : 'rounded-2xl'}`}>
      <div className="flex flex-wrap items-center gap-1.5 border-b border-hairline px-2.5 py-2">
        <Seg label="View" value={tab} options={[['preview', 'Preview'], ['code', 'Code']]} onChange={setTab} className="w-[148px] shrink-0" />
        <div role="radiogroup" aria-label="Platform" className="flex shrink-0 rounded-lg bg-subtle p-0.5">{([['web', 'Web', 'monitor'], ['mobile', 'Mobile', 'smartphone']] as const).map(([v, l, n]) => <button key={v} type="button" role="radio" aria-checked={platform === v} onClick={() => { setPlatform(v); setFile(v === 'mobile' ? 'Expo screen' : 'Usage'); }} className={`flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs transition-colors pointer-coarse:h-9 ${platform === v ? 'bg-canvas font-medium text-ink shadow-chip' : 'text-muted hover:text-ink'}`}><I n={n} size={14} />{l}</button>)}</div>
        {tab === 'preview' ? (
          <div className="ml-auto flex items-center gap-0.5 max-sm:-mx-2.5 max-sm:w-[calc(100%+20px)] max-sm:overflow-x-auto max-sm:px-2.5 max-sm:[scrollbar-width:none]">
            {platform === 'web'
              ? <div className="flex items-center">{devices.map(([n, l, w]) => <Btn key={n} label={l} on={width === w} onClick={() => setWidth(w)}><I n={n} size={16} /></Btn>)}</div>
              : <Pick label="Phone" value={phone} onChange={(v) => setPhone(v as Phone)} options={(Object.keys(PHONES) as Phone[]).map((k) => [k, PHONES[k].name])} />}
            <Pick label="Zoom" value={zoom} onChange={(v) => setZoom(v as typeof zoom)} options={ZOOMS} />
            <Bar />
            <Btn label="Reset every setting" onClick={reset}><I n="undo" size={16} /></Btn>
            <Btn label="Play again" onClick={() => setTurn((n) => n + 1)}><I n="refresh" size={16} /></Btn>
            <Btn label={still ? 'Play motion' : 'Pause motion'} on={still} onClick={() => setStill(!still)}><I n={still ? 'play' : 'pause'} size={16} /></Btn>
            <Btn label={full ? 'Leave full screen' : 'Full screen'} on={full} onClick={() => (full ? document.exitFullscreen() : root.current?.requestFullscreen())}><I n="expand" size={16} /></Btn>
            <Bar />
            <Btn label="Inspect: pick any part to measure it" on={measure} onClick={inspect}><I n="ruler" size={16} /></Btn>
            <Btn label="Settings" on={panel} onClick={() => setPanel(!panel)}><I n="sliders" size={16} /></Btn>
            <Btn label="Copy code" onClick={() => copyText(code[0].code, `${code[0].name} copied`)}><I n="copy" size={16} /></Btn>
          </div>
        ) : <div className="ml-auto flex items-center gap-2"><button type="button" className="btn btn-line btn-sm" onClick={() => copyText(shown.code, `${shown.name} copied`)}><I n="copy" size={15} />Copy file</button><button type="button" className="btn btn-dark btn-sm" onClick={download}><I n="download" size={15} />Download</button></div>}
      </div>
      {tab === 'preview' ? (
        <div className={`flex min-h-0 max-lg:flex-col ${full ? 'flex-1' : ''}`}>
          <div ref={canvas} data-scheme={theme.scheme === 'auto' ? undefined : theme.scheme} data-gx-still={still || undefined} data-gx-speed={speed} className={`relative min-w-0 flex-1 overflow-auto bg-subtle/70 [&[data-scheme=dark]]:bg-[#141415] [&[data-scheme=light]]:bg-[#ececef] ${full ? '' : platform === 'mobile' ? 'min-h-[900px] max-sm:min-h-[700px]' : 'min-h-[560px] max-sm:min-h-[480px]'}`}>
            <div className={`grid min-h-full place-items-center ${measure ? 'p-12 pt-14' : 'p-6 max-sm:px-3'}`} style={platform === 'web' ? { minWidth: width * scale + room } : undefined}>
              {platform === 'web'
                ? <div ref={host} className="relative" style={{ width: width * scale, height: box.h * scale || undefined }}>{live}{measure && ready && host.current && card.current && <Inspector host={host.current} area={card.current} picked={picked} setPicked={setPicked} />}</div>
                : <div ref={host} className="relative" style={{ width: (P.w + 24) * scale, height: (P.h + 24) * scale }}><div className="origin-top-left" style={{ transform: `scale(${scale})` }}><Device p={P} scheme={theme.scheme}>{live}</Device></div>{measure && ready && host.current && card.current && <Inspector host={host.current} area={card.current} picked={picked} setPicked={setPicked} />}</div>}
            </div>
            {measure && !picked && <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-ink px-3 py-1.5 text-xs whitespace-nowrap text-canvas shadow-pop">Click any part to measure it. Arrow up picks the parent, Esc lets go.</p>}
          </div>
          {panel && (
            <aside aria-label="Settings" className="flex w-[320px] shrink-0 flex-col border-l border-hairline bg-canvas max-lg:w-full max-lg:border-t max-lg:border-l-0">
              <header className="flex items-start justify-between px-4 pt-3.5 pb-3"><div><h2 className="text-sm font-medium">Settings</h2><p className="text-xs text-muted tabular-nums">{size.w} × {size.h}</p></div><Btn label="Close settings" onClick={() => setPanel(false)}><I n="close" size={14} /></Btn></header>
              <div className="px-4 pb-3"><Seg label="Panel" value={pane} options={[['configure', 'Configure'], ['measure', 'Measure']]} onChange={(v) => { setPane(v); if (v === 'measure' && !measure) setMeasure(true); }} /></div>
              <div className={`overflow-y-auto border-t border-hairline ${full ? 'flex-1' : platform === 'mobile' ? 'lg:max-h-[900px]' : 'lg:max-h-[620px]'}`}>
                {pane === 'configure' ? <Configure item={item} values={values} setValues={setValues} width={width} setWidth={setWidth} web={platform === 'web'} theme={theme} set={set} speed={speed} setSpeed={setSpeed} still={still} setStill={setStill} /> : <Measure card={card} box={box} theme={theme} width={platform === 'web' ? width : P.w - 24} turn={turn} picked={picked} setPicked={setPicked} />}
              </div>
            </aside>
          )}
        </div>
      ) : (
        <div className="grid min-w-0 md:grid-cols-[210px_minmax(0,1fr)]">
          <div className="border-hairline p-3 max-md:border-b md:border-r"><div role="group" aria-label="Files" className="flex gap-1 max-md:overflow-x-auto md:grid">
            {all.map((f) => <button key={f.name} type="button" aria-pressed={file === f.name} onClick={() => setFile(f.name)} className={`flex h-8 shrink-0 items-center gap-2 rounded-md px-2.5 text-left font-mono text-xs whitespace-nowrap ${file === f.name ? 'bg-subtle text-ink' : 'text-muted hover:bg-subtle hover:text-ink'}`}><I n={code.includes(f) ? (platform === 'mobile' ? 'smartphone' : 'file-code') : f.name.endsWith('.css') ? 'palette' : 'file-text'} size={13} />{f.name}</button>)}
          </div>{platform === 'mobile' && <p className="mt-3 px-1 text-xs text-muted">The cards run in an Expo app as DOM components, the same code as on the web. Needs Expo SDK 52 or newer.</p>}</div>
          <div className="min-w-0 p-3"><CodeBlock lang={shown.name.endsWith('.css') ? 'text' : 'tsx'} title={shown.path ?? (code.includes(shown) ? 'Usage, with your settings' : `components/graphite/${shown.name}`)} code={shown.code} numbers maxHeight={640} /></div>
        </div>
      )}
    </section>
  );
}

function Pick({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: readonly (readonly [string, string])[] }) {
  return <label className="relative ml-1 shrink-0"><span className="sr-only">{label}</span><select value={value} onChange={(e) => onChange(e.target.value)} className="h-8 appearance-none rounded-md bg-subtle py-0 pr-7 pl-2.5 text-xs pointer-coarse:h-10">{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-muted"><I n="chevron-down" size={12} /></span></label>;
}

/** A phone around the card: status bar, camera cut out and home bar, so it reads like the real app. */
function Device({ p, scheme, children }: { p: (typeof PHONES)[Phone]; scheme: Theme['scheme']; children: ReactNode }) {
  const top = p.cut === 'none' ? 24 : 54;
  return (
    <div className="relative rounded-[var(--r)] bg-[#0b0b0c] p-3 shadow-[0_0_0_1px_#2a2a2d,inset_0_0_0_1px_#3a3a3e,0_40px_80px_-30px_rgb(0_0_0/.6)]" style={{ width: p.w + 24, height: p.h + 24, ['--r' as string]: `${p.r + 12}px` }}>
      <div data-scheme={scheme === 'auto' ? undefined : scheme} className="relative h-full w-full overflow-hidden bg-[light-dark(#f2f2f4,#111112)] text-[light-dark(#111,#fff)]" style={{ borderRadius: p.r, colorScheme: scheme === 'auto' ? undefined : scheme }}>
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-8 font-semibold" style={{ height: top, fontSize: 15 }}><span>9:41</span><span className="flex items-center gap-1.5"><I n="signal-bars" size={16} /><I n="wifi" size={16} /><I n="battery" size={20} /></span></div>
        {p.cut === 'island' && <span className="absolute top-[11px] left-1/2 z-20 h-[37px] w-[124px] -translate-x-1/2 rounded-full bg-black" />}
        {p.cut === 'hole' && <span className="absolute top-[14px] left-1/2 z-20 size-[22px] -translate-x-1/2 rounded-full bg-black" />}
        <div className="absolute inset-x-0 overflow-y-auto px-3 [scrollbar-width:none]" style={{ top: top + 8, bottom: 30 }}>{children}<div className="h-4" /></div>
        <span className="absolute bottom-2 left-1/2 z-10 h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-current opacity-90" />
      </div>
    </div>
  );
}

const CALLBACKS: Record<string, string> = { ApprovalCard: 'onApprove', AppearanceCard: 'onChange' };
/** The same card in a native app: an Expo screen and the DOM component it renders, with the settings from the panel. */
export function mobileOf(item: LibraryItem, values: Record<string, number>, defaults: Record<string, number>, t: Theme): { name: string; path: string; code: string }[] {
  const C = item.component, N = C.replace(/Card$/, ''), cb = CALLBACKS[C];
  const props = Object.entries(values).filter(([k, v]) => v !== defaults[k]).map(([k, v]) => ` ${k}={${v}}`).join('') + (cb ? ` ${cb}={${cb}}` : '');
  const css = Object.entries(themeStyle({ ...t, scheme: 'auto' })).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(', ');
  const fixed = t.scheme === 'auto' ? '' : t.scheme;
  return [
    { name: 'Expo screen', path: `app/${item.slug}.tsx`, code: `// npx expo install react-native-webview @expo/dom-webview react-native-safe-area-context
import { ScrollView, useColorScheme${cb ? ', Alert' : ''} } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ${N} from "@/components/graphite-dom/${N}";

export default function ${N}Screen() {
  const scheme = ${fixed ? `"${fixed}"` : 'useColorScheme() === "dark" ? "dark" : "light"'};
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: scheme === "dark" ? "#111112" : "#f2f2f4" }}>
      <ScrollView contentContainerStyle={{ padding: 12 }}>
        <${N}
          scheme={scheme}${cb ? `\n          ${cb}={async () => Alert.alert(${JSON.stringify(cb === 'onApprove' ? 'Paid' : 'Saved')})}` : ''}
          dom={{ matchContents: true, scrollEnabled: false }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
` },
    { name: 'DOM component', path: `components/graphite-dom/${N}.tsx`, code: `"use dom";
// Expo renders this file in a native web view, so the card runs with the same code as on the web.
import type { DOMProps } from "expo/dom";
import { ${C} } from "../graphite";

export default function ${N}({ scheme, ${cb ? `${cb}, ` : ''}dom }: { scheme: "light" | "dark"; ${cb ? `${cb}?: (value: unknown) => Promise<void>; ` : ''}dom?: DOMProps }) {
  return (
    <div style={{ colorScheme: scheme, ${css} }}>
      <${C}${props} />
    </div>
  );
}
` },
  ];
}

/** The usage code, with exactly the values and theme set in the panel. */
export function usageOf(item: LibraryItem, values: Record<string, number>, defaults: Record<string, number>, t: Theme) {
  const props = Object.entries(values).filter(([k, v]) => v !== defaults[k]).map(([k, v]) => ` ${k}={${v}}`).join('');
  const css = Object.entries(themeStyle(t)).filter(([k]) => k.startsWith('--') || k === 'colorScheme').map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(', ');
  return `import { ${item.component} } from "@/components/graphite";\n\nexport default function Page() {\n  return (\n    <div style={{ ${css}, maxWidth: ${designWidth(item.slug)} }}>\n      <${item.component}${props} />\n    </div>\n  );\n}`;
}

function Configure(p: { item: LibraryItem; values: Record<string, number>; setValues: (v: Record<string, number>) => void; width: number; setWidth: (n: number) => void; web: boolean; theme: Theme; set: (t: Partial<Theme>) => void; speed: number; setSpeed: (n: number) => void; still: boolean; setStill: (b: boolean) => void }) {
  const { theme: t, set } = p;
  return <>
    {(p.item.controls ?? []).length > 0 && <Group title="Values"><div className="grid gap-4">{p.item.controls!.map((c) => <Slider key={c.name} label={c.label} min={c.min} max={c.max} step={c.step} value={p.values[c.name]} onChange={(v) => p.setValues({ ...p.values, [c.name]: v })} show={`${c.unit ?? ''}${p.values[c.name].toLocaleString('en-US')}`} />)}</div></Group>}
    {p.web && <Group title="Width"><Slider label="Space the card gets" min={320} max={1200} step={10} value={p.width} onChange={p.setWidth} show={`${p.width} px`} /><p className="mt-2 text-xs text-muted">The card changes its layout below 600 px and again at 430 px.</p></Group>}
    <Group title="Theme"><Seg label="Theme" value={t.scheme} options={[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]} onChange={(scheme) => set({ scheme })} /></Group>
    <Group title="Accent" end={<span className="font-mono text-xs text-muted">{t.accent ?? 'Default'}</span>}>
      <div role="radiogroup" aria-label="Accent" className="flex flex-wrap items-center gap-1.5">
        {SWATCHES.map(([n, hex]) => <button key={n} type="button" role="radio" aria-checked={t.accent === hex} aria-label={n} title={n} onClick={() => set({ accent: hex })} className={`grid size-7 place-items-center rounded-full ${t.accent === hex ? 'ring-2 ring-ink ring-offset-2 ring-offset-canvas' : ''}`}><span className="size-5 rounded-full" style={{ background: hex ?? '#4059f2' }} /></button>)}
        <label title="Your own colour" className="relative grid size-7 place-items-center rounded-full border border-dashed border-line-strong text-muted hover:text-ink"><span className="sr-only">Your own colour</span><I n="plus" size={14} /><input type="color" value={t.accent ?? '#4059f2'} onChange={(e) => set({ accent: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" /></label>
      </div>
    </Group>
    <Group title="Font"><label className="relative block"><span className="sr-only">Font</span><select value={t.font} onChange={(e) => set({ font: e.target.value as FontId })} className="field h-9 appearance-none pr-8">{(Object.keys(FONTS) as FontId[]).map((f) => <option key={f} value={f}>{FONTS[f].name}</option>)}</select><span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"><I n="chevron-down" size={12} /></span></label></Group>
    <Group title="Corners"><Slider label="Roundness" min={0} max={1.6} step={0.05} value={t.round} onChange={(round) => set({ round })} show={`${Math.round(RADIUS * t.round)} px`} /></Group>
    <Group title="Speed of the motion"><Seg label="Speed of the motion" value={p.speed} options={SPEEDS} onChange={p.setSpeed} /><div className="mt-3.5 flex items-center justify-between text-[13px]"><span>Reduced motion</span><Switch label="Reduced motion" checked={p.still} onChange={p.setStill} /></div></Group>
    <Brand theme={t} set={set} />
  </>;
}

/** The person's own brand: from a website, a tokens file or a tool on one of their MCP servers. Saved themes live in their account. */
function Brand({ theme, set }: { theme: Theme; set: (t: Partial<Theme>) => void }) {
  const user = app.use((s) => s.user), [from, setFrom] = useState<'url' | 'file' | 'mcp'>('url'), [url, setUrl] = useState(''), [busy, setBusy] = useState(false), [note, setNote] = useState('');
  const [conns, setConns] = useState<Conn[] | null>(null), [conn, setConn] = useState(''), [tool, setTool] = useState(''), [args, setArgs] = useState('{}'), [saved, setSaved] = useState<Saved[]>([]), [name, setName] = useState('');
  useEffect(() => { if (!user) return; api<{ themes: Saved[] }>('graphite/themes').then((r) => setSaved(r.themes)).catch(() => {}); }, [user]);
  useEffect(() => { if (!user || from !== 'mcp' || conns) return; api<{ connections: Conn[] }>('email/connections').then((r) => { const l = r.connections.filter((c) => c.kind === 'mcp'); setConns(l); if (l[0]) setConn(l[0].id); }).catch(fail); }, [user, from, conns]);
  const apply = (r: { theme: Partial<Theme>; found: string[] }) => { set({ ...r.theme, name: r.theme.name || 'Your brand' }); setNote(r.found.length ? `Applied: ${r.found.join(', ').toLowerCase()}.` : 'Nothing this library can use was found.'); };
  const run = async (body: Record<string, unknown>) => { setBusy(true); setNote(''); try { apply(await api('graphite/theme', 'POST', body)); } catch (e) { setNote(e instanceof Error ? e.message : 'That did not work. Try again.'); } finally { setBusy(false); } };
  const tools = conns?.find((c) => c.id === conn)?.config.tools ?? [];
  const pair = theme.accent ? accentPair(theme.accent) : null;
  return (
    <Group title="Your brand" end={theme.name !== DEFAULT_THEME.name ? <span className="max-w-32 truncate text-xs text-muted">{theme.name}</span> : undefined}>
      <Seg label="Bring your brand from" value={from} options={[['url', 'Website'], ['file', 'Tokens file'], ['mcp', 'MCP server']]} onChange={(v) => { setFrom(v); setNote(''); }} />
      <div className="mt-3">
        {from === 'file' ? (
          <label className="flex h-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line-strong text-center text-xs text-muted hover:bg-subtle"><I n="upload" size={16} /><span>Design tokens as JSON or CSS</span><span className="opacity-70">Figma, Tokens Studio, Style Dictionary</span><input type="file" accept=".json,.css,.txt,.tokens" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) apply(parseTokens(await f.text())); e.target.value = ''; }} /></label>
        ) : !user ? (
          <p className="text-xs text-muted"><a href="/signin" className="font-medium text-ink underline">Sign in</a> to read a brand from {from === 'url' ? 'a website' : 'your MCP servers'}.</p>
        ) : from === 'url' ? (
          <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); if (url.trim()) run({ from: 'url', url }); }}><input className="field h-9" placeholder="yourbrand.com" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Website" /><button className="btn btn-dark btn-sm !h-9" disabled={busy}>{busy ? 'Reading' : 'Read'}</button></form>
        ) : conns && !conns.length ? (
          <p className="text-xs text-muted">No MCP server is connected yet. <a href="/marketing/connections" className="font-medium text-ink underline">Connect one</a>, for example Figma, then read its variables here.</p>
        ) : (
          <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); let a: unknown; try { a = JSON.parse(args || '{}'); } catch { setNote('Arguments must be JSON, for example {"fileKey": "abc"}.'); return; } run({ from: 'mcp', id: conn, tool, args: a }); }}>
            <select aria-label="Server" className="field h-9" value={conn} onChange={(e) => { setConn(e.target.value); setTool(''); }}>{(conns ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            <select aria-label="Tool" className="field h-9" value={tool} onChange={(e) => setTool(e.target.value)} required><option value="">Pick the tool that returns your tokens</option>{tools.map((x) => <option key={x.name} value={x.name}>{x.name}</option>)}</select>
            <input aria-label="Arguments, as JSON" className="field h-9 font-mono text-xs" value={args} onChange={(e) => setArgs(e.target.value)} />
            <button className="btn btn-dark btn-sm !h-9" disabled={busy || !tool}>{busy ? 'Reading' : 'Read tokens'}</button>
          </form>
        )}
      </div>
      {note && <p role="status" className="mt-2 text-xs text-muted">{note}</p>}
      {pair && <p className="mt-3 text-xs text-muted">Your accent is tuned for each theme so it stays readable: <span className="font-mono" style={{ color: pair.light }}>{pair.light}</span> on light, <span className="font-mono">{pair.dark}</span> on dark.</p>}
      {user && <div className="mt-4 border-t border-hairline pt-3.5">
        <form className="flex gap-1.5" onSubmit={async (e) => { e.preventDefault(); try { const r = await api<{ theme: Saved }>('graphite/themes', 'POST', { ...theme, name: name.trim() || theme.name }); setSaved([...saved, r.theme]); setName(''); } catch (x) { fail(x); } }}><input className="field h-9" placeholder="Name this theme" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} aria-label="Theme name" /><button className="btn btn-line btn-sm !h-9">Save</button></form>
        {saved.length > 0 && <ul className="mt-2 grid gap-0.5">{saved.map((s) => <li key={s.id} className="group flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-subtle"><span className="size-3.5 rounded-full" style={{ background: s.accent ?? '#4059f2' }} /><button type="button" className="min-w-0 flex-1 truncate text-left text-[13px]" onClick={() => set(s)}>{s.name}</button><button type="button" aria-label={`Delete ${s.name}`} className="text-muted opacity-0 group-hover:opacity-100 hover:text-ink focus:opacity-100" onClick={async () => { try { await api('graphite/themes', 'DELETE', { id: s.id }); setSaved(saved.filter((x) => x.id !== s.id)); } catch (x) { fail(x); } }}><I n="trash" size={13} /></button></li>)}</ul>}
      </div>}
    </Group>
  );
}

/** What the card is made of right now, read from the page: size, layout, type, colour contrast and touch targets. */
function Measure({ card, box, theme, width, turn, picked, setPicked }: { card: React.RefObject<HTMLDivElement | null>; box: { w: number; h: number }; theme: Theme; width: number; turn: number; picked: Element | null; setPicked: (e: Element | null) => void }) {
  const [m, setM] = useState<{ font: string; sizes: number[]; off: number[]; targets: number; small: number; smallest: number } | null>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      const el = card.current?.querySelector<HTMLElement>('.gx'); if (!el) return;
      const sizes = new Set<number>(); el.querySelectorAll<HTMLElement>('*').forEach((x) => { if ([...x.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())) sizes.add(Math.round(parseFloat(getComputedStyle(x).fontSize))); });
      const hit = [...el.querySelectorAll<HTMLElement>('button, input, select, [role=button], label:has(input)')].filter((x) => x.offsetParent).map((x) => { const r = x.getBoundingClientRect(), k = card.current!.getBoundingClientRect().width / card.current!.offsetWidth || 1; return Math.min(r.width, r.height) / k; });
      const list = [...sizes].sort((a, b) => a - b), scale = new Set<number>(TYPE_SCALE);
      setM({ font: getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, ''), sizes: list, off: list.filter((s) => !scale.has(s)), targets: hit.length, small: hit.filter((s) => s < 24).length, smallest: Math.round(Math.min(...hit)) });
    }, 400);
    return () => clearTimeout(t);
  }, [card, theme, width, turn, box.w]);
  const accent = theme.accent ? accentPair(theme.accent) : { light: '#4059f2', dark: '#5c95ff' }, cl = contrast(accent.light, SURFACE.light), cd = contrast(accent.dark, SURFACE.dark);
  const layout = box.w > 600 ? 'Wide, over 600 px' : box.w > 430 ? 'Medium, 431 to 600 px' : 'Narrow, 430 px or less';
  const Row = ({ k, v, ok }: { k: string; v: ReactNode; ok?: boolean }) => <div className="flex items-baseline justify-between gap-4 py-2 text-[13px]"><dt className="text-muted">{k}</dt><dd className="flex items-center gap-1.5 text-right tabular-nums">{v}{ok !== undefined && <span className={`size-1.5 rounded-full ${ok ? 'bg-[#10a187]' : 'bg-[#ee5240]'}`} aria-label={ok ? 'Passes' : 'Check this'} />}</dd></div>;
  return <>
    {picked && card.current ? <Element el={picked} area={card.current} setPicked={setPicked} /> : <p className="px-4 pt-4 text-xs text-muted">Click any part of the card to measure it: an icon, an icon group, an auto layout row, a button or text. Below is the whole card.</p>}
    <Group title="Whole card"><dl className="divide-y divide-hairline"><Row k="Card" v={`${box.w} × ${box.h}`} /><Row k="Layout" v={layout} /><Row k="Corner radius" v={`${Math.round(RADIUS * theme.round)} px`} /></dl></Group>
    <Group title="Type"><dl className="divide-y divide-hairline"><Row k="Font" v={m?.font ?? '…'} /><Row k="Sizes in use" v={m ? m.sizes.join(', ') : '…'} /><Row k="On the type scale" v={m ? (m.off.length ? `${m.off.join(', ')} off the scale` : 'All of them') : '…'} ok={m ? !m.off.length : undefined} /></dl></Group>
    <Group title="Colour"><dl className="divide-y divide-hairline"><Row k="Accent on light" v={<><span className="size-3 rounded-full" style={{ background: accent.light }} />{cl.toFixed(1)} to 1</>} ok={cl >= 3} /><Row k="Accent on dark" v={<><span className="size-3 rounded-full" style={{ background: accent.dark }} />{cd.toFixed(1)} to 1</>} ok={cd >= 3} /></dl><p className="mt-2 text-xs text-muted">Controls need 3 to 1 against the card.</p></Group>
    <Group title="Touch"><dl className="divide-y divide-hairline"><Row k="Controls" v={m?.targets ?? '…'} /><Row k="Smallest" v={m ? `${m.smallest} px` : '…'} ok={m ? m.small === 0 : undefined} /></dl><p className="mt-2 text-xs text-muted">WCAG asks for 24 px at least. Most controls here reach 44 px with their padding.</p></Group>
    <p className="px-4 pb-4 text-xs text-muted">Read from the card as it is drawn now, at {width} px.</p>
  </>;
}

const n0 = (v: string) => (v === '0' ? <span className="text-muted/60">0</span> : v);
/** Everything about the picked part, as a designer reads it: size, box model, layout, corners, type and fill. */
function Element({ el, area, setPicked }: { el: Element; area: HTMLElement; setPicked: (e: Element | null) => void }) {
  const [d, setD] = useState<Described | null>(null);
  useEffect(() => { const f = () => el.isConnected && setD(describe(el, area)); f(); const t = setInterval(f, 300); return () => clearInterval(t); }, [el, area]);
  if (!d) return null;
  const path = crumbs(el, area.querySelector('.gx') ?? area).slice(-4), Cell = ({ k, v }: { k: string; v: ReactNode }) => <div className="rounded-md bg-subtle px-2 py-1.5"><div className="text-[10px] text-muted">{k}</div><div className="font-mono text-xs tabular-nums">{v}</div></div>;
  const Sw = ({ c }: { c: string }) => <span className="flex items-center gap-1.5 font-mono text-xs"><span className="size-3 rounded-[3px] ring-1 ring-line" style={{ background: c.split(' ')[0] }} />{c}</span>;
  const [pt, pr, pb, pl] = d.padding, [mt, mr, mb, ml] = d.margin;
  return (
    <div className="border-b border-hairline">
      <div className="px-4 pt-4">
        <div className="flex items-center justify-between gap-2"><h3 className="text-[13px] font-medium">{d.name}</h3>{d.cls && <code className="truncate font-mono text-[11px] text-muted">.{d.cls}</code>}</div>
        <nav aria-label="Parents" className="mt-1.5 flex flex-wrap items-center gap-1 text-[11px] text-muted">{path.map((c, i) => <span key={i} className="flex items-center gap-1">{i > 0 && <I n="chevron-right" size={10} />}<button type="button" onClick={() => setPicked(c)} className={`rounded px-1 py-0.5 hover:bg-subtle hover:text-ink ${c === el ? 'bg-subtle text-ink' : ''}`}>{nameOf(c)}</button></span>)}</nav>
      </div>
      <div className="grid grid-cols-4 gap-1.5 px-4 pt-3"><Cell k="W" v={d.w} /><Cell k="H" v={d.h} /><Cell k="X" v={d.x} /><Cell k="Y" v={d.y} /></div>
      <div className="px-4 pt-3">
        <div className="relative rounded-md border border-dashed border-[#f5a623]/60 bg-[#f5a623]/8 p-5 text-center font-mono text-[10px] tabular-nums">
          <span className="absolute top-1 left-1.5 text-[9px] text-muted">margin</span><span className="absolute top-1 left-1/2 -translate-x-1/2">{n0(mt)}</span><span className="absolute bottom-1 left-1/2 -translate-x-1/2">{n0(mb)}</span><span className="absolute top-1/2 left-1.5 -translate-y-1/2">{n0(ml)}</span><span className="absolute top-1/2 right-1.5 -translate-y-1/2">{n0(mr)}</span>
          <div className="relative rounded border border-[#34c759]/60 bg-[#34c759]/12 p-5">
            <span className="absolute top-1 left-1.5 text-[9px] text-muted">padding</span><span className="absolute top-1 left-1/2 -translate-x-1/2">{n0(pt)}</span><span className="absolute bottom-1 left-1/2 -translate-x-1/2">{n0(pb)}</span><span className="absolute top-1/2 left-1.5 -translate-y-1/2">{n0(pl)}</span><span className="absolute top-1/2 right-1.5 -translate-y-1/2">{n0(pr)}</span>
            <div className="rounded-sm border border-[#0d99ff]/60 bg-[#0d99ff]/12 py-1.5 text-xs">{d.w} × {d.h}</div>
          </div>
        </div>
      </div>
      <dl className="grid gap-y-0 px-4 py-2 text-[13px]">
        <Pair k="Corner radius" v={new Set(d.radius).size === 1 ? `${d.radius[0]} px` : d.radius.join(', ')} />
        {d.border.some((v) => v !== '0') && <Pair k="Border" v={<span className="flex items-center gap-2">{new Set(d.border).size === 1 ? `${d.border[0]} px` : d.border.join(', ')}{d.stroke && <Sw c={d.stroke} />}</span>} />}
        {d.layout && <><Pair k="Auto layout" v={`${d.layout.mode}, ${d.layout.children} items`} /><Pair k="Gap" v={`${d.layout.gap} px`} /><Pair k="Align" v={`${d.layout.align}, ${d.layout.justify}`} /></>}
        {d.icon && <Pair k="Icon" v={`${d.w} × ${d.h}, stroke ${d.icon.stroke}`} />}
        {d.type && <><Pair k="Font" v={`${d.type.font} ${d.type.weight}`} /><Pair k="Size and line" v={`${d.type.size} / ${d.type.line}`} />{d.type.color && <Pair k="Text colour" v={<Sw c={d.type.color} />} />}</>}
        {d.fill && <Pair k="Fill" v={<Sw c={d.fill} />} />}
        {d.opacity && <Pair k="Opacity" v={d.opacity} />}
      </dl>
      <div className="px-4 pb-4"><button type="button" className="btn btn-line btn-sm w-full" onClick={() => copyText(d.css, 'CSS copied')}><I n="copy" size={14} />Copy CSS</button></div>
    </div>
  );
}
const Pair = ({ k, v }: { k: string; v: ReactNode }) => <div className="flex items-baseline justify-between gap-4 border-b border-hairline py-2 last:border-0"><dt className="text-muted">{k}</dt><dd className="text-right font-mono text-xs tabular-nums">{v}</dd></div>;
