"use client";

import { useState } from "react";
import { Card, Glyph, Ruler, Tag } from "./kit";
import type { IconName } from "./icons";

/** A rule the agent follows, and how often it stepped in this week. */
interface Guard { id: string; name: string; does: string; icon: IconName; hits: number; on: boolean }
const GUARDS: Guard[] = [
  { id: "pii", name: "Hide personal data", does: "Masks card numbers, emails and phone numbers in replies", icon: "eye-off", hits: 41, on: true },
  { id: "money", name: "Ask before paying", does: "Any payment needs a person to approve it", icon: "credit-card", hits: 7, on: true },
  { id: "off", name: "Stay on topic", does: "Declines questions outside billing and accounts", icon: "target", hits: 19, on: true },
  { id: "links", name: "Block unknown links", does: "Only opens sites on your allow list", icon: "link", hits: 3, on: false },
];

/** The rules your agent works within. Turn each on or off, see how often it stepped in, and set how much it may spend alone. */
export function GuardrailsCard({ guards = GUARDS, accent }: { guards?: Guard[]; accent?: string }) {
  const [list, setList] = useState(guards);
  const [limit, setLimit] = useState(200);
  const on = list.filter((g) => g.on);
  return (
    <Card title="Guardrails" subtitle={`Stepped in ${on.reduce((s, g) => s + g.hits, 0)} times this week`} icon="shield" accent={accent} control={<Tag tone={on.length === list.length ? 4 : 2}>{on.length} of {list.length} on</Tag>}>
      <ul className="gx-well gx-list" aria-label="Rules">{list.map((g) => (
        <li key={g.id} className="gx-row" data-off={!g.on}><div>
          <span className="gx-ico"><Glyph name={g.icon} size={16} /></span>
          <span className="gx-row-text"><b>{g.name}</b><small>{g.does}</small></span>
          <span className="gx-end" aria-label={`${g.hits} times this week`}>{g.on ? g.hits : ""}</span>
          <input type="checkbox" role="switch" className="gx-switch" checked={g.on} aria-label={g.name} onChange={() => setList((l) => l.map((x) => (x.id === g.id ? { ...x, on: !x.on } : x)))} />
        </div></li>
      ))}</ul>
      <div className="gx-plate gx-sec gx-limit">
        <Ruler label="Spend without asking, per day" min={0} max={1000} step={50} value={limit} onChange={setLimit} format={(v) => (v ? `$${v}` : "Always ask")} ticks={20} major={10} labels={[0, 500, 1000].map((v) => ({ value: v, label: `$${v}` }))} />
      </div>
    </Card>
  );
}
