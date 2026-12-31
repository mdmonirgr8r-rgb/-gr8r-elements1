"use client";

import { useEffect, useState } from "react";
import { Act, Card, Glyph, Tag, useSeen } from "./kit";

/** A source the agent reads on its way to an answer. */
export interface Source { site: string; title: string; kept: boolean; note: string }
const SAMPLE: Source[] = [
  { site: "ecb.europa.eu", title: "Monetary policy statement, December", kept: true, note: "Rates held at 2.0%" },
  { site: "reuters.com", title: "Euro zone inflation eases to 2.1%", kept: true, note: "November figure" },
  { site: "ft.com", title: "Markets price two cuts in 2027", kept: true, note: "Futures data" },
  { site: "blog.example.com", title: "Why rates will crash next week", kept: false, note: "No sources, skipped" },
  { site: "imf.org", title: "World economic outlook, October", kept: true, note: "Growth at 1.2%" },
];
const QUESTION = "Will the ECB cut rates in the first half of 2027?";

/** Deep research as it happens: each source the agent opens, what it kept, what it threw away and why, then the short answer. Simulated. */
export function ResearchCard({ question = QUESTION, sources = SAMPLE, accent }: { question?: string; sources?: Source[]; accent?: string }) {
  const [box, seen] = useSeen<HTMLDivElement>();
  const [read, setRead] = useState(0);
  const done = read >= sources.length;
  useEffect(() => {
    if (!seen || done) return;
    const id = setTimeout(() => setRead((r) => r + 1), 1100);
    return () => clearTimeout(id);
  }, [seen, read, done]);
  const kept = sources.slice(0, read).filter((s) => s.kept).length;
  return (
    <Card title="Research" subtitle={done ? `Read ${sources.length} sources, kept ${kept}` : `Reading source ${read + 1} of ${sources.length}`} icon="globe" busy={!done} accent={accent}
      control={done ? <Tag tone={4} icon="check">Answer ready</Tag> : <Tag tone={1}>Researching</Tag>}>
      <div ref={box} className="gx-well gx-research">
        <p className="gx-topic"><Glyph name="search" size={15} />{question}</p>
        <ol className="gx-feed" aria-live="polite">{sources.map((s, i) => {
          const state = i < read ? (s.kept ? "kept" : "skip") : i === read ? "now" : "next";
          return (
            <li key={s.site} data-state={state}>
              <i aria-hidden>{state === "kept" ? <Glyph name="check" size={12} /> : state === "skip" ? <Glyph name="minus" size={12} /> : null}</i>
              <span><b>{s.title}</b><small>{s.site}{state === "kept" || state === "skip" ? `, ${s.note}` : state === "now" ? ", reading" : ""}</small></span>
            </li>
          );
        })}</ol>
        {done && <p className="gx-answer-box"><b>Likely yes, by June.</b> Inflation is near the 2% target and markets expect two cuts. The ECB has not promised one. Based on {kept} sources.</p>}
      </div>
      <div className="gx-acts"><span>{done ? "Every claim links to where it came from." : "You can stop at any time and keep what it found."}</span><Act icon="refresh" onClick={() => setRead(0)} disabled={!done}>Research again</Act></div>
    </Card>
  );
}
