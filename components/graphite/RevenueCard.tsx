"use client";

import { useCallback, useState } from "react";
import { Card, Num, Plot, River, YAxis, hue, usePour, type Ribbon } from "./kit";
import { QUARTERS, signed, type Quarter } from "./model";
import { dice, type Layout, type Tone } from "./sand";

const N = 8, TOP = 1000;
const money = (v: number) => `$${v.toFixed(0)}M`;
/** Where a quarter's revenue goes, from the top of the bar down. */
const split = (q: Quarter): { label: string; amount: number; tone: Tone }[] => [
  { label: "Cost of sales", amount: q.revenue - q.gross, tone: 0 },
  { label: "Running costs", amount: q.gross - q.cash, tone: 2 },
  { label: "Cash left", amount: q.cash, tone: 1 },
];

/** Quarterly revenue in $M. Pass twelve quarters: the last eight are shown, the rest give the change on the year. The chosen bar runs out below into what it was spent on. */
export function RevenueCard({ quarters = QUARTERS, accent }: { quarters?: Quarter[]; accent?: string }) {
  const [active, setActive] = useState(7);
  const [pour, again] = usePour();
  const q = quarters[active + 4], before = quarters[active], most = Math.max(...quarters.map((x) => x.revenue));
  const layout = useCallback<Layout>((w, h, put, count) => {
    const band = w / N, bw = band * 0.62;
    let i = 0;
    return Array.from({ length: N }, (_, k) => {
      const tall = (quarters[k + 4].revenue / TOP) * h, left = k * band + (band - bw) / 2, on = k === active;
      const cash = (quarters[k + 4].cash / TOP) * h, gross = (quarters[k + 4].gross / TOP) * h;
      const n = bw * tall * 0.22;
      for (let j = 0; j < n && i < count; j++, i++) {
        const [a, b] = dice(i), y = b * tall;
        put(i, left + a * (bw - 1.5), h - y - 1, on && (y < cash ? 1 : y < gross ? 2 : 0), on ? 0.95 : 0.24 + 0.36 * b);
      }
      return { points: [left + 1, h - tall, left + bw - 1, h - tall], width: 2, alpha: on ? 1 : 0.55 };
    });
  }, [active, quarters]);
  const ribbons = useCallback((w: number, h: number): Ribbon[] => {
    const px = (h * 0.62) / most, parts = split(q);
    let y = h / 2 - (q.revenue * px) / 2;
    return parts.map(({ amount, tone }, k) => {
      const width = amount * px, from = y + width / 2;
      y += width;
      return { from: [0, from], to: [w, (h * (k + 0.5)) / 3], width, tones: [tone] };
    });
  }, [q, most]);
  return (
    <Card title="Revenue" subtitle="And where each quarter went" icon="chart-bar" accent={accent} onPour={again}>
      <div className="gx-well gx-chart gx-bars">
        <Plot layout={layout} grains={8600} pour={pour}>
          <YAxis ticks={[1000, 750, 500, 250, 0].map((v) => ({ at: 1 - v / TOP, label: v === 1000 ? "$1B" : v ? `$${v}M` : "0" }))} />
          {quarters.slice(4).map(({ label, revenue: v }, k) => (
            <button key={k} type="button" aria-pressed={k === active} aria-label={`${label}: $${v}M`} onClick={() => setActive(k)} onFocus={() => setActive(k)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(k); }}
              style={{ left: `${(k / N) * 100}%`, width: `${100 / N}%` }}><b style={{ bottom: `calc(${(v / TOP) * 100}% + 6px)` }}>{v}</b></button>
          ))}
        </Plot>
        <div className="gx-xlabels" aria-hidden style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>{quarters.slice(4).map(({ label }, k) => <span key={label} className={k === active ? "is-on" : undefined}>{label}</span>)}</div>
      </div>
      <div className="gx-plate gx-spent">
        <p><span>{q.label}</span><b><Num value={q.revenue} format={money} /></b><span>{signed((q.revenue / before.revenue - 1) * 100)} a year</span></p>
        <div><River ribbons={ribbons} grains={1500} full={44} bed rest /></div>
        <ul>{split(q).map((s) => <li key={s.label} style={hue(s.tone)}><span>{s.label}</span><b><Num value={s.amount} format={money} /></b></li>)}</ul>
      </div>
    </Card>
  );
}
