"use client";

import { useState } from "react";
import { Card, Glyph, Segmented, Tag } from "./kit";

type Says = "yes" | "no" | "unclear";
/** A claim, and what each source says about it. */
export interface Claim { text: string; says: Says[] }
const SOURCES = ["Reuters", "Bloomberg", "Company report", "Analyst note"];
const CLAIMS: Claim[] = [
  { text: "Revenue grew more than 20% this year", says: ["yes", "yes", "yes", "yes"] },
  { text: "The growth came mostly from Europe", says: ["yes", "unclear", "yes", "no"] },
  { text: "Margins will fall next year", says: ["unclear", "no", "unclear", "yes"] },
  { text: "A new chief executive starts in March", says: ["yes", "yes", "unclear", "unclear"] },
];
const MARK: Record<Says, { icon: "check" | "close" | "minus"; label: string }> = { yes: { icon: "check", label: "Agrees" }, no: { icon: "close", label: "Disagrees" }, unclear: { icon: "minus", label: "Does not say" } };
const SHOW = ["All", "Disputed"] as const;

/** Where sources agree and where they do not. Each claim gets a row, each source a column, so a disputed point is plain at a glance. */
export function SourcesCard({ sources = SOURCES, claims = CLAIMS, accent }: { sources?: string[]; claims?: Claim[]; accent?: string }) {
  const [show, setShow] = useState<(typeof SHOW)[number]>("All");
  const disputed = (c: Claim) => c.says.includes("yes") && c.says.includes("no");
  const rows = claims.filter((c) => show === "All" || disputed(c));
  return (
    <Card title="Compare sources" subtitle={`${claims.filter(disputed).length} of ${claims.length} claims are disputed`} icon="scale" accent={accent}
      control={<Segmented label="Show" options={SHOW} value={show} onChange={setShow} />}>
      <div className="gx-well gx-matrix" role="table" aria-label="What each source says" style={{ "--cols": sources.length } as React.CSSProperties}>
        <div role="row" className="gx-mhead"><span role="columnheader">Claim</span>{sources.map((s) => <span key={s} role="columnheader">{s}</span>)}</div>
        {rows.map((c) => {
          const yes = c.says.filter((s) => s === "yes").length;
          return (
            <div role="row" key={c.text} data-disputed={disputed(c)}>
              <span role="rowheader"><b>{c.text}</b><small>{disputed(c) ? <Tag tone={2}>Disputed</Tag> : `${yes} of ${c.says.length} agree`}</small></span>
              {c.says.map((s, i) => <span role="cell" key={i} data-says={s} aria-label={`${sources[i]}: ${MARK[s].label}`} title={`${sources[i]}: ${MARK[s].label}`}><i><Glyph name={MARK[s].icon} size={13} /></i></span>)}
            </div>
          );
        })}
      </div>
      <ul className="gx-legend">{(Object.keys(MARK) as Says[]).map((k) => <li key={k} data-says={k}><i><Glyph name={MARK[k].icon} size={11} /></i>{MARK[k].label}</li>)}</ul>
    </Card>
  );
}
