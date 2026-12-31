"use client";

import { useMemo, useState, type PointerEvent } from "react";
import { Card, Plot, Reading, Ruler, Segmented, Trace, YAxis, usePour } from "./kit";
import { CASES, TODAY, gain, signed, usd, valueAt, type Case } from "./model";
import { clamp, heap, lerp, line, type Layout } from "./sand";

const LO = 7, HI = 11, TOP = 200;
const at = (which: Case) => (u: number) => valueAt(which, lerp(LO, HI, u)) / TOP;

/** Value per share against the discount rate, with the working shown beside it. */
export function ValuationCard({ accent }: { accent?: string }) {
  const [which, setWhich] = useState<Case>("Base");
  const [rate, setRate] = useState(9);
  const [pour, again] = usePour();
  const x = (rate - LO) / (HI - LO), value = valueAt(which, rate);
  // Lower rates push more of the value into the far future.
  const near = value * (0.2 + 0.03 * (rate - 5));
  const layout = useMemo<Layout>(() => {
    const fill = heap(at(which), 0.12, (u) => [true, 0.5 + 0.5 * Math.exp(-(((u - x) / 0.09) ** 2))]);
    return (w, h, put, count) => {
      fill(w, h, put, count);
      return [...CASES.map((c) => ({ points: line(at(c), w, h), alpha: 0.28, width: 1 })), { points: line(at(which), w, h), tone: 1 as const, width: 1.75 }];
    };
  }, [which, x]);
  const hover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    setRate(Math.round(lerp(LO, HI, clamp((e.clientX - b.left) / b.width)) * 10) / 10);
  };
  return (
    <Card title="Fair value" subtitle="Per share, by discount rate" icon="trending-up" accent={accent} onPour={again} className="gx-wide"
      control={<Segmented label="Case" options={CASES} value={which} onChange={setWhich} />}>
      <div className="gx-split">
        <div className="gx-well gx-chart">
          <Plot layout={layout} grains={12000} pour={pour} onPointerMove={hover}>
            <YAxis ticks={[200, 150, 100, 50, 0].map((v) => ({ at: 1 - v / TOP, label: usd(v) }))} />
            <Reading x={x} y={1 - value / TOP}>{usd(value)}</Reading>
          </Plot>
          <Ruler label="Discount rate" min={LO} max={HI} step={0.1} value={rate} onChange={setRate} format={(v) => `${v.toFixed(1)}%`} ticks={40} major={10} labels={[7, 8, 9, 10, 11].map((v) => ({ value: v, label: `${v}%` }))} />
        </div>
        <div className="gx-side">
          <Trace steps={[
            { title: "Assumptions", rows: [{ label: "Case", chips: [which] }, { label: "Discount rate", chips: [`${rate.toFixed(1)}%`] }, { label: "Growth", chips: ["3.0%"] }] },
            { title: "Cash flows", rows: [{ label: "Next five years", chips: [usd(near)] }, { label: "After that", chips: [usd(Math.round(value) - Math.round(near))] }] },
            { title: "Value per share", rows: [{ label: "Worth", chips: [usd(value)], lit: true }, { label: `Against ${usd(TODAY)} today`, chips: [signed(gain(value))] }] },
          ]} />
        </div>
      </div>
    </Card>
  );
}
