"use client";

import { useState } from "react";
import { Card, Glyph, Tag, hue } from "./kit";
import type { IconName } from "./icons";
import type { Tone } from "./sand";

/** A job the agent runs on a schedule: which days, at what hour, for how long. */
interface Job { id: string; name: string; icon: IconName; tone: Tone; days: number[]; at: number; hours: number; on: boolean }
const JOBS: Job[] = [
  { id: "inbox", name: "Sort the inbox", icon: "inbox", tone: 6, days: [0, 1, 2, 3, 4], at: 7, hours: 1, on: true },
  { id: "report", name: "Weekly report", icon: "file-text", tone: 3, days: [0], at: 9, hours: 2, on: true },
  { id: "invoices", name: "Chase invoices", icon: "receipt", tone: 2, days: [1, 3], at: 14, hours: 1, on: true },
  { id: "backup", name: "Check backups", icon: "server", tone: 4, days: [5], at: 22, hours: 2, on: false },
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const H0 = 6, H1 = 24;

/** When the agent works: every job on one week, and a switch per job. */
export function ScheduleCard({ jobs = JOBS, accent }: { jobs?: Job[]; accent?: string }) {
  const [list, setList] = useState(jobs);
  const on = list.filter((j) => j.on), runs = on.reduce((s, j) => s + j.days.length, 0);
  return (
    <Card title="Agent schedule" subtitle={`${runs} runs a week, next today at 07:00`} icon="calendar" accent={accent} control={<Tag tone={4}>{on.length} of {list.length} on</Tag>}>
      <div className="gx-well gx-week" style={{ "--h": H1 - H0 } as React.CSSProperties}>
        <div className="gx-hours" aria-hidden>{[6, 12, 18].map((h) => <span key={h} style={{ top: `${((h - H0) / (H1 - H0)) * 100}%` }}>{String(h).padStart(2, "0")}</span>)}</div>
        {DAYS.map((d, di) => (
          <div key={d} className="gx-day" aria-label={d}>
            <b>{d}</b>
            <div>{list.filter((j) => j.days.includes(di)).map((j) => (
              <i key={j.id} data-off={!j.on} title={`${j.name}, ${String(j.at).padStart(2, "0")}:00`} style={{ ...hue(j.tone), top: `${((j.at - H0) / (H1 - H0)) * 100}%`, height: `${(j.hours / (H1 - H0)) * 100}%` }} />
            ))}</div>
          </div>
        ))}
      </div>
      <ul className="gx-plate gx-list">{list.map((j) => (
        <li key={j.id} className="gx-row" data-off={!j.on}><div>
          <span className="gx-ico" style={hue(j.tone)}><Glyph name={j.icon} size={15} /></span>
          <span className="gx-row-text"><b>{j.name}</b><small>{j.days.length === 5 ? "Weekdays" : j.days.map((d) => DAYS[d]).join(" and ")} at {String(j.at).padStart(2, "0")}:00</small></span>
          <input type="checkbox" role="switch" className="gx-switch" checked={j.on} aria-label={j.name} onChange={() => setList((l) => l.map((x) => (x.id === j.id ? { ...x, on: !x.on } : x)))} />
        </div></li>
      ))}</ul>
    </Card>
  );
}
