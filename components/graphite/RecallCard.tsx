"use client";

import { useState } from "react";
import { Card, Glyph, Row } from "./kit";

/** Something the agent can bring back: what was said, where and when. */
export interface Recollection { id: string; title: string; quote: string; where: string; when: string; words: string }
const SAMPLE: Recollection[] = [
  { id: "r1", title: "Pricing call with Northwind", quote: "We agreed to keep the starter plan at $29 until March, then review it with the new usage numbers.", where: "Meeting notes", when: "12 Nov", words: "pricing plan starter price northwind march" },
  { id: "r2", title: "Plan for the price change", quote: "Move annual plans first. Monthly customers get two months of notice before anything changes.", where: "Doc, Pricing 2027", when: "20 Nov", words: "pricing plan annual monthly notice change price" },
  { id: "r3", title: "Chat about discounts", quote: "No discounts above 20 percent without a word from finance.", where: "Chat", when: "2 Dec", words: "discount finance pricing price" },
  { id: "r4", title: "Hiring for the data team", quote: "Two analysts in January, one engineer in March.", where: "Chat", when: "4 Dec", words: "hiring data team analysts engineer" },
];

const score = (r: Recollection, q: string) => {
  const w = q.toLowerCase().split(/\s+/).filter(Boolean);
  return w.length ? w.filter((x) => r.words.includes(x) || r.title.toLowerCase().includes(x)).length / w.length : 0;
};

/** Search what the agent remembers. Results show how close they are, and the open one shows the words it would use. */
export function RecallCard({ items = SAMPLE, accent }: { items?: Recollection[]; accent?: string }) {
  const [q, setQ] = useState("pricing plan");
  const found = items.map((r) => ({ r, s: score(r, q) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
  const [open, setOpen] = useState<string | null>(found[0]?.r.id ?? null);
  const shown = found.find((x) => x.r.id === open) ?? found[0];
  return (
    <Card title="Recall" subtitle={q.trim() ? `${found.length} ${found.length === 1 ? "memory matches" : "memories match"}` : "Type to search what the agent knows"} icon="search" accent={accent}>
      <label className="gx-search"><Glyph name="search" size={16} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search memories" aria-label="Search memories" /></label>
      <div className="gx-well gx-recall">
        <ul className="gx-list" aria-label="Results">{found.map(({ r, s }) => (
          <Row key={r.id} on={shown?.r.id === r.id} onClick={() => setOpen(r.id)} title={r.title} note={`${r.where}, ${r.when}`}
            end={<span className="gx-fit" aria-label={`${Math.round(s * 100)}% match`}><i style={{ width: `${s * 100}%` }} /></span>} />
        ))}{!found.length && <li className="gx-empty">Nothing matches. Try fewer words.</li>}</ul>
        {shown && <blockquote className="gx-quote" key={shown.r.id}><Glyph name="quote" size={16} /><p>{shown.r.quote}</p></blockquote>}
      </div>
    </Card>
  );
}
