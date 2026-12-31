"use client";

import { useState } from "react";
import { Bars, Card, Segmented, Tag } from "./kit";
import type { Tone } from "./sand";

/** How many replies took each length of time, in half-second buckets from 0 to 6 seconds. */
const BUCKETS = [12, 88, 214, 301, 262, 190, 126, 84, 51, 33, 22, 14];
const STAGES: [string, number, Tone][] = [["Read the question", 0.2, 6], ["Search", 0.9, 3], ["Think", 1.1, 1], ["Write", 0.6, 4]];
const VIEW = ["Spread", "Stages"] as const;

/** How long replies take: the spread of every reply in sand with the slow tail marked, or one reply split into its stages. */
export function LatencyCard({ buckets = BUCKETS, accent }: { buckets?: number[]; accent?: string }) {
  const [view, setView] = useState<(typeof VIEW)[number]>("Spread");
  const all = buckets.reduce((a, b) => a + b, 0);
  let run = 0; const p95 = buckets.findIndex((b) => (run += b) >= all * 0.95);
  const total = STAGES.reduce((s, [, v]) => s + v, 0);
  return (
    <Card title="Latency" subtitle={`${all.toLocaleString("en-US")} replies today`} icon="clock" accent={accent}
      control={<Segmented label="Show" options={VIEW} value={view} onChange={setView} />}>
      <div className="gx-well gx-sec">
        <p className="gx-big"><span className="gx-num">{view === "Spread" ? "1.6s" : `${total.toFixed(1)}s`}</span><span>{view === "Spread" ? `typical, 95% under ${((p95 + 1) / 2).toFixed(1)}s` : "for one typical reply"}</span></p>
        {view === "Spread" ? (
          <>
            <Bars values={buckets} tone={(i): Tone => (i > p95 ? 2 : 0)} lit={[buckets.indexOf(Math.max(...buckets))]} height={120} grains={5200} className="gx-gap" />
            <p className="gx-ends"><span>0s</span><span>Slow tail</span><span>6s</span></p>
          </>
        ) : (
          <div className="gx-stages">
            <p aria-hidden>{STAGES.map(([n, v, t]) => <i key={n} style={{ flex: v, "--tone": `var(--gx-t${t})` } as React.CSSProperties} />)}</p>
            <ul>{STAGES.map(([n, v, t]) => <li key={n} style={{ "--tone": `var(--gx-t${t})` } as React.CSSProperties}><i />{n}<em>{v.toFixed(1)}s</em></li>)}</ul>
          </div>
        )}
      </div>
      <div className="gx-acts"><span>Thinking is the slowest stage. A smaller model there would save about 0.5s.</span><Tag tone={4}>Under target</Tag></div>
    </Card>
  );
}
