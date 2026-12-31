import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Detail, DetailHead, type SourceFile } from '@/components/library-ui/detail';
import { AGENTIC, bySlug } from '@/lib/content/agentic';

type P = { params: Promise<{ id: string }> };
const DIR = path.join(process.cwd(), 'components/graphite');
export const dynamicParams = false;
export const generateStaticParams = () => AGENTIC.map((i) => ({ id: i.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const i = bySlug.get((await params).id); return i ? { title: i.name, description: i.note } : {}; }

/** The card's own file, then every file it imports, as they are copied. */
function filesOf(component: string): SourceFile[] {
  const out: SourceFile[] = [], seen = new Set<string>(), queue = [`${component}.tsx`];
  while (queue.length) {
    const name = queue.shift()!; if (seen.has(name)) continue; seen.add(name);
    const code = readFileSync(path.join(DIR, name), 'utf8'); out.push({ name, code });
    for (const m of code.matchAll(/(?:from|import)\s+"\.\/([^"]+)"/g)) { const n = m[1]; queue.push(n.endsWith('.css') ? n : ['kit'].includes(n) ? `${n}.tsx` : `${n}.ts`); }
  }
  return out;
}

/** The React Native version, when one exists: the card, then the kit and theme it uses. */
function nativeOf(component: string): SourceFile[] {
  const dir = path.join(process.cwd(), 'native/graphite');
  if (!existsSync(path.join(dir, `${component}.tsx`))) return [];
  return [`${component}.tsx`, 'kit.tsx', 'theme.ts'].map((name) => ({ name, code: readFileSync(path.join(dir, name), 'utf8') }));
}

export default async function Page({ params }: P) {
  const item = bySlug.get((await params).id); if (!item) notFound();
  return <><DetailHead item={item} /><Detail key={item.id} item={item} files={filesOf(item.component)} native={nativeOf(item.component)} /></>;
}
