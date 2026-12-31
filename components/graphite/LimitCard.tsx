"use client";

import { useCallback, useState, type CSSProperties } from "react";
import { Card, IconButton, Num, Plot, Segmented, hue } from "./kit";
import { clamp, dice, type Layout } from "./sand";

const MAX = 600, STEP = 10, DAYS = 31;
const ACTIONS = ["Pause", "Ask me"] as const;
const money = (v: number) => `$${v.toFixed(0)}`;

/** A monthly spending limit for agents. Sand shows what is gone, what is safe and where the warning starts. */
export function LimitCard({ spent = 186, today = 14, month = "January", accent }: { spent?: number; today?: number; month?: string; accent?: string }) {
  const [limit, setLimit] = useState(400);
  const [warn, setWarn] = useState(80);
  const [action, setAction] = useState<(typeof ACTIONS)[number]>("Pause");
  const alarm = Math.round((limit * warn) / 100);
  const layout = useCallback<Layout>((w, h, put, count) => {
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count, v = u * MAX, [, b] = dice(i);
      if (v > Math.max(limit, spent)) continue;
      const top = (0.3 + 0.62 * u + 0.05 * Math.sin(u * 34)) * h;
      put(i, u * w, h - 1 - b * (top - 2), v <= spent ? (spent > limit && v > limit ? 5 : 6) : v < alarm ? 4 : 2, v <= spent ? 0.95 : 0.34 + 0.3 * b);
    }
  }, [limit, spent, alarm]);
  const change = (v: number) => setLimit(clamp(Math.round(v / STEP) * STEP, 50, MAX));
  const pace = spent / today, day = Math.ceil(alarm / pace), end = pace * DAYS;
  const forecast = spent >= limit ? <>The limit is already used, so agents {action === "Pause" ? "are paused" : "ask you first"}.</>
    : spent >= alarm ? <>You are past the warning. The limit comes on <b>{Math.ceil(limit / pace)} {month}</b> at this pace.</>
    : day <= DAYS ? <>At this pace the warning comes on <b>{day} {month}</b>.</>
    : <>At this pace {month} ends at <b>{money(end)}</b>, before any warning.</>;
  return (
    <Card title="Spending limit" subtitle={`What agents may use in ${month}`} icon="coins" accent={accent}
      control={<div className="gx-step"><IconButton label="Lower the limit" icon="minus" onClick={() => change(limit - STEP)} /><IconButton label="Raise the limit" icon="plus" onClick={() => change(limit + STEP)} /></div>}>
      <div className="gx-well gx-limit">
        <p><b><Num value={limit} format={money} /></b> a month</p>
        <Plot layout={layout} grains={7600}>
          <i aria-hidden style={{ left: `${(limit / MAX) * 100}%` }} />
          <input type="range" aria-label="Monthly limit" aria-valuetext={money(limit)} min={0} max={MAX} step={STEP} value={limit} onChange={(e) => change(Number(e.target.value))} />
        </Plot>
        <ul><li style={hue(6)}>Used<b>{money(spent)}</b></li><li style={hue(4)}>Safe until<b><Num value={alarm} format={money} /></b></li><li style={hue(2)}>Warning until<b><Num value={limit} format={money} /></b></li></ul>
      </div>
      <div className="gx-plate gx-set">
        <label><span>Warn me at</span><input type="range" className="gx-slide" min={50} max={95} step={5} value={warn} onChange={(e) => setWarn(Number(e.target.value))} aria-valuetext={`${warn}%`} style={{ "--at": `${((warn - 50) / 45) * 100}%` } as CSSProperties} /><output>{warn}%</output></label>
        <div><span>At the limit</span><Segmented label="At the limit" options={ACTIONS} value={action} onChange={setAction} /></div>
        <p>{forecast}</p>
      </div>
    </Card>
  );
}
