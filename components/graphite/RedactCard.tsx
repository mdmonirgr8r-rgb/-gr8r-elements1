"use client";

import { useState } from "react";
import { Card, Glyph, Segmented, Tag } from "./kit";

type Kind = "Name" | "Email" | "Card" | "Phone";
/** A message split into plain text and the private parts the agent found. */
const PARTS: (string | [Kind, string])[] = [
  "Hi, this is ", ["Name", "Maria Lopez"], ". I was charged twice on my card ", ["Card", "4242 8811 0937 5512"],
  ". You can reach me at ", ["Email", "maria.lopez@mail.com"], " or ", ["Phone", "+1 415 555 0142"], ". Please refund the second charge.",
];
const VIEW = ["Agent sees", "Original"] as const;
const mask = (k: Kind, v: string) => (k === "Card" ? `•••• ${v.slice(-4)}` : k === "Email" ? `${v[0]}•••@${v.split("@")[1]}` : k === "Phone" ? `•••• ${v.slice(-4)}` : `[${k.toLowerCase()}]`);

/** What leaves your system: private details are masked before the agent reads a message. Flip to see the original, and choose what to mask. */
export function RedactCard({ accent }: { accent?: string }) {
  const [view, setView] = useState<(typeof VIEW)[number]>("Agent sees");
  const [hide, setHide] = useState<Kind[]>(["Name", "Email", "Card", "Phone"]);
  const found = PARTS.filter((p): p is [Kind, string] => typeof p !== "string");
  const toggle = (k: Kind) => setHide((h) => (h.includes(k) ? h.filter((x) => x !== k) : [...h, k]));
  return (
    <Card title="Redaction" subtitle="Support message from today, 10:42" icon="eye-off" accent={accent}
      control={<Segmented label="View" options={VIEW} value={view} onChange={setView} />}>
      <div className="gx-well gx-sec gx-redact">
        <p className="gx-prose">{PARTS.map((p, i) => {
          if (typeof p === "string") return <span key={i}>{p}</span>;
          const [k, v] = p, masked = view === "Agent sees" && hide.includes(k);
          return <mark key={i} data-masked={masked} title={k}>{masked ? mask(k, v) : v}</mark>;
        })}</p>
      </div>
      <div className="gx-plate gx-sec">
        <p className="gx-label">Mask these before the agent reads them</p>
        <div className="gx-chips" role="group" aria-label="What to mask">{found.map(([k]) => (
          <button key={k} type="button" className="gx-pill" aria-pressed={hide.includes(k)} onClick={() => toggle(k)}><Glyph name={hide.includes(k) ? "eye-off" : "eye"} size={14} />{k}</button>
        ))}</div>
      </div>
      <div className="gx-acts"><span>Masked on your server. The originals are never sent.</span><Tag tone={hide.length === found.length ? 4 : 2}>{hide.length} of {found.length} masked</Tag></div>
    </Card>
  );
}
