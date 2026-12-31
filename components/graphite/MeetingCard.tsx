"use client";

import { useState } from "react";
import { Act, Bubble, Card, Glyph, Tag } from "./kit";
import type { Tone } from "./sand";

const PEOPLE: [string, string, Tone][] = [["Dana Reyes", "Head of finance", 2], ["Sam Okafor", "Account lead", 4], ["You", "", 1]];
const POINTS = [
  { text: "Blue Harbor lost 9 seats this month", from: "From the account table" },
  { text: "Two invoices from November are still open, $8,400", from: "From payments" },
  { text: "Dana asked about a yearly plan on 4 December", from: "From email" },
];
const ASK = ["Offer the yearly plan at 15% off", "Agree a date for the open invoices"];

/** Ready for the next meeting: who is coming, what changed since last time and what to ask for, gathered by the agent. */
export function MeetingCard({ accent }: { accent?: string }) {
  const [done, setDone] = useState<string[]>([]);
  const toggle = (a: string) => setDone((d) => (d.includes(a) ? d.filter((x) => x !== a) : [...d, a]));
  return (
    <Card title="Meeting prep" subtitle="Blue Harbor renewal, today 15:00" icon="calendar-check" accent={accent} control={<Tag tone={1}>In 40 min</Tag>}>
      <div className="gx-well gx-meet">
        <ul className="gx-people-row" aria-label="Who is coming">{PEOPLE.map(([n, r, t]) => <li key={n}><Bubble text={n[0]} tone={t} size={28} /><span><b>{n}</b>{r && <small>{r}</small>}</span></li>)}</ul>
        <section className="gx-sec"><h4>What changed</h4><ul className="gx-points">{POINTS.map((p) => <li key={p.text}><b>{p.text}</b><small>{p.from}</small></li>)}</ul></section>
        <section className="gx-sec"><h4>What to ask for</h4><ul className="gx-todo">{ASK.map((a) => (
          <li key={a}><label><input type="checkbox" checked={done.includes(a)} onChange={() => toggle(a)} /><span className="gx-box-tick"><Glyph name="check" size={12} /></span>{a}</label></li>
        ))}</ul></section>
      </div>
      <div className="gx-acts"><span>Made from 3 sources, 2 minutes ago.</span><Act icon="file-text">Open notes</Act><Act solid icon="phone">Join</Act></div>
    </Card>
  );
}
