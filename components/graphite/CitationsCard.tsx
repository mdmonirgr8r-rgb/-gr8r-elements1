"use client";

import { useState } from "react";
import { Card, Glyph } from "./kit";

/** A cited source: where it is from and the exact words the claim rests on. */
export interface Cite { site: string; title: string; quote: string; date: string }
const CITES: Cite[] = [
  { site: "who.int", title: "Physical activity fact sheet", quote: "Adults should do at least 150 to 300 minutes of moderate aerobic activity a week.", date: "June 2026" },
  { site: "bmj.com", title: "Steps per day and mortality", quote: "Risk fell steadily up to about 8,000 steps a day, then levelled off.", date: "March 2025" },
  { site: "nih.gov", title: "Sitting time and health", quote: "Breaking up long sitting with short walks improved blood sugar after meals.", date: "January 2026" },
];
/** The answer, with the number of the source each part rests on. */
const ANSWER: [string, number | null][] = [
  ["Aim for about 150 minutes of brisk walking a week", 0], [", which is 20 to 30 minutes a day. ", null],
  ["Benefits grow up to roughly 8,000 steps a day", 1], [" and then flatten out. If you sit a lot, ", null],
  ["a short walk after meals helps too", 2], [".", null],
];

/** An answer with its sources inline. Point at a number to see the exact words it rests on. */
export function CitationsCard({ cites = CITES, accent }: { cites?: Cite[]; accent?: string }) {
  const [on, setOn] = useState<number>(0);
  const c = cites[on];
  return (
    <Card title="Citations" subtitle={`${cites.length} sources behind this answer`} icon="quote" accent={accent}>
      <div className="gx-well gx-cited">
        <p className="gx-prose">{ANSWER.map(([text, n], i) => n === null ? <span key={i}>{text}</span> : (
          <span key={i} className="gx-claim" data-on={n === on}>{text}<button type="button" className="gx-cite" aria-pressed={n === on} aria-label={`Source ${n + 1}: ${cites[n].title}`} onClick={() => setOn(n)} onPointerEnter={() => setOn(n)} onFocus={() => setOn(n)}>{n + 1}</button></span>
        ))}</p>
        <figure className="gx-source" key={on}>
          <header><span className="gx-fav">{c.site[0].toUpperCase()}</span><div><b>{c.title}</b><small>{c.site}, {c.date}</small></div><Glyph name="link" size={15} /></header>
          <blockquote>{c.quote}</blockquote>
        </figure>
      </div>
      <ol className="gx-cites">{cites.map((s, i) => (
        <li key={s.site}><button type="button" aria-pressed={i === on} onClick={() => setOn(i)}><i>{i + 1}</i><span>{s.title}</span><small>{s.site}</small></button></li>
      ))}</ol>
    </Card>
  );
}
