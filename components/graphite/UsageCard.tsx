"use client";

import { useState } from "react";
import { Bars, Card, Meter, Segmented, Stats } from "./kit";

/** Calls to each tool over the last fourteen days, oldest first. */
const SAMPLE = {
  Search: [310, 280, 420, 390, 450, 210, 180, 460, 520, 480, 510, 230, 190, 560],
  Mail: [120, 140, 160, 130, 170, 60, 40, 150, 190, 210, 180, 70, 50, 240],
  Payments: [12, 18, 9, 22, 30, 4, 2, 25, 28, 19, 33, 6, 3, 41],
};
type Tool = keyof typeof SAMPLE;
const LIMIT = 5000;

/** How much the agent leans on each tool: calls per day in sand, errors and time, and how close today is to the daily limit. */
export function UsageCard({ usage = SAMPLE, accent }: { usage?: Record<Tool, number[]>; accent?: string }) {
  const tools = Object.keys(usage) as Tool[];
  const [tool, setTool] = useState<Tool>(tools[0]);
  const days = usage[tool], today = days[days.length - 1], week = days.slice(-7).reduce((a, b) => a + b, 0);
  const all = tools.reduce((s, t) => s + usage[t][usage[t].length - 1], 0);
  return (
    <Card title="Tool usage" subtitle={`${all.toLocaleString("en-US")} calls today across ${tools.length} tools`} icon="activity" accent={accent}
      control={<Segmented label="Tool" options={tools} value={tool} onChange={setTool} />}>
      <div className="gx-well gx-usage">
        <Stats items={[{ label: "Today", value: today.toLocaleString("en-US") }, { label: "Last 7 days", value: week.toLocaleString("en-US") }, { label: "Failed", value: tool === "Payments" ? "0.4%" : "1.2%", tone: tool === "Payments" ? 4 : 2 }]} />
        <Bars values={days} lit={[days.length - 1]} tone={(i) => (i === days.length - 1 ? 1 : i % 7 === 5 || i % 7 === 6 ? 0 : 0)} height={118} grains={5600} className="gx-pad" />
        <p className="gx-ends gx-pad"><span>14 days ago</span><span>Today</span></p>
      </div>
      <div className="gx-plate gx-sec">
        <p className="gx-label">Daily limit, {all.toLocaleString("en-US")} of {LIMIT.toLocaleString("en-US")}</p>
        <Meter label="Calls today" total={LIMIT} parts={[...tools.map((t, i) => ({ label: t, value: usage[t][usage[t].length - 1], tone: ([1, 6, 3] as const)[i % 3] })), { label: "Left", value: LIMIT - all, tone: 0 }]} />
      </div>
    </Card>
  );
}
