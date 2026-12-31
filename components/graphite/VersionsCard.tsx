"use client";

import { useState } from "react";
import { Card, Glyph, Segmented, Tag } from "./kit";

type Change = { kind: "same" | "add" | "del" | "edit"; was?: string; now?: string; note?: string };
/** Clauses of a contract between two versions. */
const CHANGES: Change[] = [
  { kind: "same", now: "1. The service starts on 1 January 2027." },
  { kind: "edit", was: "2. Fees are paid monthly, within 30 days.", now: "2. Fees are paid yearly, within 45 days.", note: "Pay terms are longer" },
  { kind: "same", now: "3. Either side may end the contract with 60 days notice." },
  { kind: "del", was: "4. Prices are fixed for the first 24 months.", note: "Price lock removed" },
  { kind: "add", now: "4. Prices may rise by up to 5% each year.", note: "New price rise clause" },
  { kind: "same", now: "5. This contract follows the law of England." },
];
const SHOW = ["Changes", "Whole text"] as const;

/** Two versions of a contract side by side in one column: what was added, cut or changed, with a plain note on why each one matters. */
export function VersionsCard({ changes = CHANGES, accent }: { changes?: Change[]; accent?: string }) {
  const [show, setShow] = useState<(typeof SHOW)[number]>("Changes");
  const list = changes.filter((c) => show === "Whole text" || c.kind !== "same");
  const n = changes.filter((c) => c.kind !== "same").length;
  return (
    <Card title="Compare versions" subtitle="Service contract, version 3 against 4" icon="files" accent={accent}
      control={<Segmented label="Show" options={SHOW} value={show} onChange={setShow} />}>
      <ol className="gx-well gx-redline">{list.map((c, i) => (
        <li key={i} data-kind={c.kind}>
          {c.was && <del>{c.was}</del>}
          {c.now && (c.kind === "add" || c.kind === "edit" ? <ins>{c.now}</ins> : <p>{c.now}</p>)}
          {c.note && <small><Glyph name={c.kind === "del" ? "minus" : c.kind === "add" ? "plus" : "pencil"} size={12} />{c.note}</small>}
        </li>
      ))}</ol>
      <div className="gx-acts"><span>Two of these changes cost you more.</span><Tag tone={2}>{n} changes</Tag></div>
    </Card>
  );
}
