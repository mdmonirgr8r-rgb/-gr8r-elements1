'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { app } from '@/lib/client/app';
import { AGENTIC, CATEGORIES, CATEGORY_ICON, type Category } from '@/lib/content/agentic';
import { I } from '../ui';

const link = 'block truncate rounded-md py-1 pr-2 text-[13px] text-muted hover:bg-subtle hover:text-ink aria-[current]:font-medium aria-[current]:text-ink pointer-coarse:py-2.5';
/** The library as a tree. A group's name opens that group on the library page; the arrow shows its components here. */
export function ComponentNav() {
  const path = usePathname(), group = useSearchParams().get('group'), here = AGENTIC.find((c) => path === `/components/${c.slug}`);
  const [open, setOpen] = useState<Category | ''>(here?.category ?? ''), box = useRef<HTMLDivElement>(null), close = () => app.set({ drawer: false });
  useEffect(() => { if (here) setOpen(here.category); }, [here]);
  useEffect(() => { const a = box.current?.querySelector<HTMLElement>('[aria-current="page"]'), n = a?.closest('nav'); if (a && n && (a.offsetTop < n.scrollTop || a.offsetTop > n.scrollTop + n.clientHeight - 60)) n.scrollTop = a.offsetTop - 160; }, [path, open]);
  return (
    <div ref={box} className="group/tree mt-0.5 mb-2 ml-[17px] border-l border-hairline pl-2.5">
      {(Object.entries(CATEGORIES) as [Category, string][]).map(([k, l]) => {
        const items = AGENTIC.filter((c) => c.category === k), on = path === '/components' && group === k;
        return items.length > 0 && (
          <div key={k}>
            <div className="flex items-center">
              <Link href={`/components?group=${k}`} prefetch={false} onClick={close} aria-current={on ? 'page' : undefined} className={`${link} flex min-w-0 flex-1 items-center pl-2`}>
                <span className="mr-2 inline-flex shrink-0 opacity-70"><I n={CATEGORY_ICON[k]} size={14} /></span><span className="truncate">{l}</span>
                <span className="ml-auto pl-2 text-2xs tabular-nums opacity-0 transition-opacity group-hover/tree:opacity-100 group-focus-within/tree:opacity-100">{items.length}</span>
              </Link>
              <button type="button" aria-expanded={open === k} aria-label={`${open === k ? 'Hide' : 'Show'} ${l} components`} onClick={() => setOpen(open === k ? '' : k)} className="grid size-6 shrink-0 place-items-center rounded-md text-muted hover:bg-subtle hover:text-ink pointer-coarse:size-9">
                <span className={`inline-flex transition-transform ${open === k ? '' : '-rotate-90'}`}><I n="chevron-down" size={12} /></span>
              </button>
            </div>
            {open === k && <ul className="mb-1.5 ml-2 border-l border-hairline">{items.map((c) => <li key={c.id}><Link href={`/components/${c.slug}`} prefetch={false} onClick={close} aria-current={here?.id === c.id ? 'page' : undefined} className={`${link} rounded-l-none pl-3 aria-[current]:shadow-[inset_2px_0_0_var(--color-accent)]`}>{c.name}</Link></li>)}</ul>}
          </div>
        );
      })}
    </div>
  );
}
