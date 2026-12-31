'use client';
import type { ReactNode } from 'react';
import type { Theme } from '@/components/graphite/tokens';
import { I } from '../ui';

/** Phones the mobile preview can show, at their real screen size in points. */
export const PHONES = {
  iphone: { name: 'iPhone 16', w: 393, h: 852, r: 55, cut: 'island' },
  max: { name: 'iPhone 16 Pro Max', w: 440, h: 956, r: 62, cut: 'island' },
  se: { name: 'iPhone SE', w: 375, h: 667, r: 40, cut: 'none' },
  pixel: { name: 'Pixel 9', w: 412, h: 915, r: 48, cut: 'hole' },
} as const;
export type Phone = keyof typeof PHONES;

/** A phone around the card: status bar, camera cut out and home bar, so it reads like the real app. */
export function Device({ p, scheme, children }: { p: (typeof PHONES)[Phone]; scheme: Theme['scheme']; children: ReactNode }) {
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

