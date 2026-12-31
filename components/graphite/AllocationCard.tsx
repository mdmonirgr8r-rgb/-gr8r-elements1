"use client";

import { useCallback, useState } from "react";
import { Card, Num, Plot, Segmented, hue, usePour } from "./kit";
import { signed } from "./model";
import { clamp, dice, type Layout, type Stroke, type Tone } from "./sand";

/** Name, weight in %, change this year in %. */
export type Slice = [name: string, weight: number, change: number];
const SAMPLE: Record<string, Slice[]> = {
  Sector: [["Software", 34, 18.2], ["Payments", 24, 11.6], ["Retail", 18, -3.4], ["Energy", 14, 6.1], ["Cash", 10, 2.1]],
  Region: [["Americas", 52, 14.3], ["Europe", 21, 7.9], ["Asia", 15, 9.4], ["Africa", 7, -5.2], ["Cash", 5, 2.1]],
  Size: [["Large cap", 31, 13.9], ["Mega cap", 29, 12.8], ["Mid cap", 19, 4.7], ["Small cap", 11, -1.8], ["Cash", 10, 2.1]],
};
const toneOf = (k: number) => (2 + (k % 5)) as Tone;
const whole = (v: number) => `${v.toFixed(0)}%`;
const money = (v: number) => `$${v.toFixed(1)}M`;

/** Portfolio weights as a ring. Every grain keeps its place on the circle, so only the borders move when the grouping changes. */
export function AllocationCard({ data = SAMPLE, total = 248.6, accent }: { data?: Record<string, Slice[]>; total?: number; accent?: string }) {
  const views = Object.keys(data);
  const [view, setView] = useState(views[0]);
  const [picked, setPicked] = useState(0);
  const [pour, again] = usePour();
  const slices = data[view], active = Math.min(picked, slices.length - 1);
  const layout = useCallback<Layout>((w, h, put, count) => {
    const outer = Math.min(w, h) / 2 - 8, inner = outer * 0.68;
    const angle = (u: number) => (u - 0.25) * Math.PI * 2;
    const strokes: Stroke[] = [];
    let start = 0, i = 0;
    slices.forEach(([, share], k) => {
      const end = start + share / 100, on = k === active, push = on ? 6 : 0;
      for (; i < count && (i + 0.5) / count < end; i++) {
        const b = dice(i)[1], u = clamp((i + 0.5) / count, start + 0.005, end - 0.005);
        const r = Math.sqrt(inner ** 2 + b * (outer ** 2 - inner ** 2)) + push;
        put(i, w / 2 + Math.cos(angle(u)) * r, h / 2 + Math.sin(angle(u)) * r, toneOf(k), on ? 0.7 + 0.3 * b : 0.24 + 0.24 * b);
      }
      const points: number[] = [];
      for (let s = 0; s <= 48; s++) { const t = angle(start + 0.005 + (s / 48) * (end - start - 0.01)); points.push(w / 2 + Math.cos(t) * (outer + push + 1), h / 2 + Math.sin(t) * (outer + push + 1)); }
      strokes.push({ points, tone: toneOf(k), width: on ? 2.5 : 1.5, alpha: on ? 1 : 0.55 });
      start = end;
    });
    return strokes;
  }, [slices, active]);
  const [name, weight] = slices[active];
  return (
    <Card title="Allocation" subtitle={`Portfolio of ${money(total)}`} icon="pie-chart" accent={accent} onPour={again}
      control={<Segmented label="Group by" options={views} value={view} onChange={setView} />}>
      <div className="gx-well gx-ring"><Plot layout={layout} grains={9000} pour={pour}><p><b><Num value={weight} format={whole} /></b>{name}</p></Plot></div>
      <ul className="gx-rows">
        {slices.map(([label, share, change], k) => (
          <li key={k} style={hue(toneOf(k))}><button type="button" aria-pressed={k === active} onClick={() => setPicked(k)} onFocus={() => setPicked(k)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setPicked(k); }}>
            <span><i />{label}</span><small data-up={change >= 0}>{signed(change, 1)}</small><b><Num value={(total * share) / 100} format={money} /></b><em><Num value={share} format={whole} /></em></button></li>
        ))}
      </ul>
    </Card>
  );
}
