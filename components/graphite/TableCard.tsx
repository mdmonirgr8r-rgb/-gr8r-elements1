"use client";

import { useState } from "react";
import { Card, Glyph, Tag } from "./kit";

/** A customer row; `risk` is how likely they are to leave, 0 to 1. */
interface Account { name: string; plan: string; seats: number; change: number; risk: number; why: string }
const ROWS: Account[] = [
  { name: "Northwind", plan: "Team", seats: 48, change: 12, risk: 0.08, why: "Added 12 seats this month." },
  { name: "Blue Harbor", plan: "Pro", seats: 22, change: -9, risk: 0.71, why: "Lost 9 seats and stopped using reports." },
  { name: "Fernwood", plan: "Team", seats: 35, change: 0, risk: 0.22, why: "Steady use, contract ends in May." },
  { name: "Orbit Labs", plan: "Starter", seats: 6, change: -2, risk: 0.54, why: "Logins fell by half in four weeks." },
  { name: "Kestrel", plan: "Pro", seats: 19, change: 4, risk: 0.11, why: "Two new teams joined." },
];
type Key = "name" | "seats" | "change" | "risk";
const COLS: [Key, string][] = [["name", "Account"], ["seats", "Seats"], ["change", "This month"], ["risk", "Risk"]];

/** A table with the agent's reading on top: sort any column, and open a row to see why the agent marked it. */
export function TableCard({ rows = ROWS, accent }: { rows?: Account[]; accent?: string }) {
  const [sort, setSort] = useState<{ k: Key; up: boolean }>({ k: "risk", up: false });
  const [open, setOpen] = useState<string | null>("Blue Harbor");
  const list = [...rows].sort((a, b) => (sort.k === "name" ? a.name.localeCompare(b.name) : a[sort.k] - b[sort.k]) * (sort.up ? 1 : -1));
  const high = rows.filter((r) => r.risk > 0.5);
  return (
    <Card title="Table insight" subtitle={`${rows.length} accounts`} icon="grid" accent={accent}>
      <p className="gx-insight"><Glyph name="ai-sparkle" size={16} /><span><b>{high.length} accounts may leave this quarter.</b> Both lost seats in the last month. Together they pay for {high.reduce((s, r) => s + r.seats, 0)} seats.</span></p>
      <div className="gx-well gx-table" role="table" aria-label="Accounts">
        <div role="row" className="gx-thead">{COLS.map(([k, l]) => (
          <span role="columnheader" key={k} aria-sort={sort.k === k ? (sort.up ? "ascending" : "descending") : "none"}>
            <button type="button" onClick={() => setSort({ k, up: sort.k === k ? !sort.up : k === "name" })}>{l}{sort.k === k && <Glyph name={sort.up ? "arrow-up" : "arrow-down"} size={12} />}</button>
          </span>
        ))}</div>
        {list.map((r) => (
          <div role="row" key={r.name} data-open={open === r.name} data-risk={r.risk > 0.5}>
            <button type="button" className="gx-trow" aria-expanded={open === r.name} onClick={() => setOpen(open === r.name ? null : r.name)}>
              <span role="rowheader"><b>{r.name}</b><small>{r.plan}</small></span>
              <span role="cell">{r.seats}</span>
              <span role="cell" data-sign={Math.sign(r.change)}>{r.change > 0 ? `+${r.change}` : r.change || "No change"}</span>
              <span role="cell">{r.risk > 0.5 ? <Tag tone={5}>{Math.round(r.risk * 100)}%</Tag> : <span className="gx-dim">{Math.round(r.risk * 100)}%</span>}</span>
            </button>
            {open === r.name && <p className="gx-why-row">{r.why}</p>}
          </div>
        ))}
      </div>
    </Card>
  );
}
