"use client";

import { useCallback, useState } from "react";
import { Card, Num, Plot, Ruler, Segmented, YAxis, usePour } from "./kit";
import { usd } from "./model";
import { dice, seeded, type Layout } from "./sand";

const RUNS = ["1k", "3k", "6k"] as const;
const pct = (v: number) => `${v.toFixed(1)}%`;
const LO = 40, HI = 200, BINS = 40, TOP = 0.08;

/** Log-normal draws around $104, made once from a fixed seed. */
const SAMPLES = (() => {
  const r = seeded(21);
  return Array.from({ length: 6000 }, () => 104 * Math.exp(0.24 * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())));
})();
const binOf = (v: number) => Math.floor(((v - LO) / (HI - LO)) * BINS);

/** Spread of simulated values. Every grain is one run, dropped onto its result. */
export function MonteCarloCard({ accent }: { accent?: string }) {
  const [runs, setRuns] = useState<(typeof RUNS)[number]>("6k");
  const [target, setTarget] = useState(100);
  const [pour, again] = usePour();
  const n = parseInt(runs) * 1000;
  const above = (SAMPLES.slice(0, n).filter((v) => v >= target).length / n) * 100;
  const layout = useCallback<Layout>((w, h, put) => {
    const total = new Uint16Array(BINS), seen = new Uint16Array(BINS), bw = w / BINS;
    for (let i = 0; i < n; i++) total[binOf(SAMPLES[i])]++;
    const tall = (b: number) => (total[b] / n / TOP) * h;
    for (let i = 0; i < n; i++) {
      const b = binOf(SAMPLES[i]);
      if (b < 0 || b >= BINS) continue;
      const k = seen[b]++;
      put(i, b * bw + 1 + dice(i)[0] * (bw - 3), h - ((k + 0.5) / total[b]) * tall(b), LO + ((b + 0.5) / BINS) * (HI - LO) >= target && 4, 0.45 + 0.5 * (k / total[b]));
    }
    return Array.from({ length: BINS }, (_, b) => ({ points: [b * bw + 1.5, h - tall(b), (b + 1) * bw - 1.5, h - tall(b)], tone: LO + ((b + 0.5) / BINS) * (HI - LO) >= target ? 4 : 0, width: 1.5, alpha: total[b] ? 0.9 : 0 }));
  }, [n, target]);
  return (
    <Card title="Monte Carlo" subtitle={`${n.toLocaleString("en-US")} runs, one grain each`} icon="area-chart" accent={accent} onPour={again}
      control={<Segmented label="Number of runs" options={RUNS} value={runs} onChange={(v) => { setRuns(v); again(); }} />}>
      <div className="gx-well gx-chart">
        <Plot layout={layout} grains={6000} pour={pour} spout={0.4}>
          <YAxis ticks={[8, 6, 4, 2, 0].map((v) => ({ at: 1 - v / 8, label: `${v}%` }))} />
          <span className="gx-goal" style={{ left: `${((target - LO) / (HI - LO)) * 100}%` }} />
        </Plot>
        <Ruler label="Target value" min={LO} max={HI} step={1} value={target} onChange={setTarget} format={usd} ticks={32} major={8} labels={[40, 80, 120, 160, 200].map((v) => ({ value: v, label: usd(v) }))} />
      </div>
      <div className="gx-odds">
        <div><span>Below {usd(target)}</span><b><Num value={100 - above} format={pct} /></b></div>
        <div><span>Above {usd(target)}</span><b><Num value={above} format={pct} /></b></div>
        <i aria-hidden><u style={{ width: `${100 - above}%` }} /></i>
      </div>
    </Card>
  );
}
