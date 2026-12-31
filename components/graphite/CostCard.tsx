"use client";

import { useState } from "react";
import { Bars, Card, Meter, Segmented, Stats } from "./kit";

/** Spend per day in dollars for the last two weeks, oldest first. */
const DAYS = [38, 41, 36, 44, 52, 21, 18, 47, 55, 61, 58, 24, 20, 66];
const SPLIT: Record<string, number> = { "Model calls": 0.64, Search: 0.18, "Voice minutes": 0.12, Storage: 0.06 };
const RANGE = ["14 days", "7 days"] as const;

/** What the agent costs to run: spend per day in sand, the split by what it paid for, and the cost of one finished task. */
export function CostCard({ days = DAYS, accent }: { days?: number[]; accent?: string }) {
  const [range, setRange] = useState<(typeof RANGE)[number]>("14 days");
  const shown = range === "7 days" ? days.slice(-7) : days, total = shown.reduce((a, b) => a + b, 0);
  return (
    <Card title="Cost" subtitle={`$${total.toLocaleString("en-US")} in the last ${range}`} icon="coins" accent={accent}
      control={<Segmented label="Range" options={RANGE} value={range} onChange={setRange} />}>
      <div className="gx-well">
        <Stats items={[{ label: "Per day", value: `$${Math.round(total / shown.length)}` }, { label: "Per task", value: "$0.042" }, { label: "Month so far", value: "$1,210", tone: 2 }]} />
        <Bars key={range} values={shown} lit={[shown.length - 1]} height={110} grains={5000} className="gx-pad" />
        <p className="gx-ends gx-pad"><span>{range} ago</span><span>Today, ${shown[shown.length - 1]}</span></p>
      </div>
      <div className="gx-plate gx-sec">
        <Meter label="What the money went on" total={1} parts={Object.entries(SPLIT).map(([label, v], i) => ({ label: `${label} ${Math.round(v * 100)}%`, value: v, tone: ([1, 6, 3, 0] as const)[i] }))} />
      </div>
    </Card>
  );
}
