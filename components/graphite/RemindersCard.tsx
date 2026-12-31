"use client";

import { useState } from "react";
import { Card, Glyph, Row, Tag } from "./kit";

/** Something the agent will bring up, and when. `when` is minutes from now. */
interface Reminder { id: string; text: string; when: number; why: string }
const LIST: Reminder[] = [
  { id: "a", text: "Send the January invoices", when: 25, why: "You said “today” in a chat" },
  { id: "b", text: "Reply to Dana about the yearly plan", when: 180, why: "She is waiting since Monday" },
  { id: "c", text: "Renew the domain", when: 60 * 24 * 3, why: "Expires on 4 January" },
  { id: "d", text: "Book the team dinner", when: 60 * 24 * 6, why: "From your notes" },
];
const later = (m: number) => (m < 60 ? `In ${m} min` : m < 60 * 24 ? `In ${Math.round(m / 60)} hours` : `In ${Math.round(m / 60 / 24)} days`);

/** Reminders the agent made from what you said. Mark one done, or push it back an hour, a day or a week. */
export function RemindersCard({ items = LIST, accent }: { items?: Reminder[]; accent?: string }) {
  const [list, setList] = useState(items);
  const [done, setDone] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const snooze = (id: string, m: number) => { setList((l) => l.map((r) => (r.id === id ? { ...r, when: r.when + m } : r)).sort((a, b) => a.when - b.when)); setOpen(null); };
  return (
    <Card title="Reminders" subtitle={done ? `${list.length} left, ${done} done today` : `${list.length} coming up`} icon="alarm" accent={accent}
      control={list[0] && list[0].when < 60 ? <Tag tone={2}>{later(list[0].when)}</Tag> : undefined}>
      <ul className="gx-well gx-list gx-remind" aria-label="Reminders">{list.map((r) => (
        <li key={r.id} className="gx-row" data-on={open === r.id}>
          <div>
            <button type="button" className="gx-check" aria-label={`Mark done: ${r.text}`} onClick={() => { setList((l) => l.filter((x) => x.id !== r.id)); setDone(done + 1); }}><Glyph name="check" size={12} /></button>
            <span className="gx-row-text"><b>{r.text}</b><small>{later(r.when)}, {r.why.toLowerCase()}</small></span>
            <button type="button" className="gx-iconbtn" aria-label={`Later: ${r.text}`} aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)}><Glyph name="clock" size={15} /></button>
          </div>
          {open === r.id && <p className="gx-snooze" role="group" aria-label="Remind me">{([["1 hour", 60], ["Tomorrow", 60 * 24], ["Next week", 60 * 24 * 7]] as const).map(([l, m]) => <button key={l} type="button" className="gx-pill" onClick={() => snooze(r.id, m)}>{l}</button>)}</p>}
        </li>
      ))}{!list.length && <Row title="All done" note="New reminders show up here." lead={<span className="gx-ico"><Glyph name="check" size={15} /></span>} />}</ul>
    </Card>
  );
}
