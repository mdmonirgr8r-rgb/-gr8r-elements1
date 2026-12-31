"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { Card, Plot, Reading, Ruler, Segmented, YAxis, usePour } from "./kit";
import { clamp, heap, lerp, line, type Layout } from "./sand";

const RANGES = ["1%", "2%", "5%"] as const;
const MID = 81.92, TOP = 40;

/** Thousands of shares resting up to `d` percent from the mid. Sample book. */
function resting(d: number, side: "bid" | "ask") {
  if (d < 0.02) return 0;
  const step = Math.floor(d * 14) / 14;
  return (side === "bid" ? 15.5 : 12.5) * (step + 0.03) ** 0.55 * (1 + 0.04 * Math.sin(step * 7 + (side === "bid" ? 1.7 : 4.2)));
}

/** Cumulative order book around the mid, with the nearest prices listed below. */
export function DepthCard({ accent }: { accent?: string }) {
  const [range, setRange] = useState<(typeof RANGES)[number]>("2%");
  const [pos, setPos] = useState(-0.4);
  const [pour, again] = usePour();
  const pct = parseFloat(range);
  const size = resting(Math.abs(pos) * pct, pos < 0 ? "bid" : "ask");
  const layout = useMemo<Layout>(() => {
    const f = (u: number) => resting(Math.abs(u * 2 - 1) * pct, u < 0.5 ? "bid" : "ask") / TOP;
    const fill = heap(f, 0.17, (u) => [u < 0.5 ? 4 : 5, 0.9]);
    return (w, h, put, count) => {
      fill(w, h, put, count);
      return [{ points: line(f, w, h, 0, 0.498, 160), tone: 4, width: 1.75 }, { points: line(f, w, h, 0.502, 1, 160), tone: 5, width: 1.75 }];
    };
  }, [pct]);
  const level = (k: number, side: "bid" | "ask") => { const d = [0.05, 0.15, 0.3][k] * pct; return { price: (MID * (1 + ((side === "bid" ? -1 : 1) * d) / 100)).toFixed(2), size: resting(d, side) }; };
  const most = Math.max(level(2, "bid").size, level(2, "ask").size);
  return (
    <Card title="Order book" subtitle={`Resting shares around $${MID}`} icon="scale" accent={accent} onPour={again}
      control={<Segmented label="Distance from mid" options={RANGES} value={range} onChange={setRange} />}>
      <div className="gx-well gx-chart">
        <Plot layout={layout} grains={9000} pour={pour} onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const b = e.currentTarget.getBoundingClientRect(); setPos(lerp(-1, 1, clamp((e.clientX - b.left) / b.width))); }}>
          <YAxis ticks={[40, 30, 20, 10, 0].map((v) => ({ at: 1 - v / TOP, label: `${v}k` }))} />
          <Reading x={(pos + 1) / 2} y={1 - size / TOP}>{size.toFixed(1)}k at ${(MID * (1 + (pos * pct) / 100)).toFixed(2)}</Reading>
        </Plot>
        <Ruler label="Distance from mid price" min={-1} max={1} step={0.01} value={pos} onChange={setPos} format={(v) => `${v < 0 ? "−" : "+"}${Math.abs(v * pct).toFixed(2)}%`} ticks={40} major={10}
          labels={[-1, -0.5, 0, 0.5, 1].map((v) => ({ value: v, label: v ? `${v < 0 ? "−" : "+"}${Math.abs(v * pct)}%` : "Mid" }))} />
      </div>
      <div className="gx-ladder">
        {(["bid", "ask"] as const).map((side) => (
          <table key={side} data-side={side}><thead><tr><th>{side === "bid" ? "Buyers" : "Sellers"}</th><th>Size</th></tr></thead>
            <tbody>{[0, 1, 2].map((k) => { const l = level(k, side); return <tr key={k} style={{ "--fill": `${(l.size / most) * 100}%` } as CSSProperties}><td>${l.price}</td><td>{l.size.toFixed(1)}k</td></tr>; })}</tbody></table>
        ))}
      </div>
    </Card>
  );
}
