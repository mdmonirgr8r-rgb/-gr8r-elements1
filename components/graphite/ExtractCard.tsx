"use client";

import { useState } from "react";
import { Act, Card, Glyph, Tag } from "./kit";

/** A field pulled from a document: its value, how sure the agent is, and where it found it. */
interface Field { key: string; value: string; sure: number; where: string }
const FIELDS: Field[] = [
  { key: "Supplier", value: "Kestrel Ltd", sure: 0.99, where: "Top left" },
  { key: "Invoice number", value: "INV-20931", sure: 0.98, where: "Top right" },
  { key: "Date", value: "12 December 2026", sure: 0.97, where: "Top right" },
  { key: "Total", value: "$9,800.00", sure: 0.96, where: "Bottom" },
  { key: "Tax ID", value: "GB 8274 1190", sure: 0.62, where: "Footer, hard to read" },
];

/** Fields read from an invoice, ready to save. The agent marks the one it is not sure of, so you check one line, not all of them. */
export function ExtractCard({ fields = FIELDS, accent }: { fields?: Field[]; accent?: string }) {
  const [list, setList] = useState(fields);
  const [saved, setSaved] = useState(false);
  const unsure = list.filter((f) => f.sure < 0.8).length;
  return (
    <Card title="Extract" subtitle="invoice-kestrel-dec.pdf" icon="scan" accent={accent} control={unsure ? <Tag tone={2}>{unsure} to check</Tag> : <Tag tone={4} icon="check">All checked</Tag>}>
      <div className="gx-well gx-extract">
        <div className="gx-page" aria-hidden><i /><i /><i data-hit /><i /><i /><i data-hit /><i /></div>
        <dl>{list.map((f) => (
          <div key={f.key} data-unsure={f.sure < 0.8}>
            <dt>{f.key}<small>{f.where}</small></dt>
            <dd><input aria-label={f.key} value={f.value} readOnly={saved} onChange={(e) => setList((l) => l.map((x) => (x.key === f.key ? { ...x, value: e.target.value, sure: 1 } : x)))} />
              {f.sure < 0.8 ? <button type="button" className="gx-textbtn" onClick={() => setList((l) => l.map((x) => (x.key === f.key ? { ...x, sure: 1 } : x)))}>Looks right</button> : <Glyph name="check" size={14} />}</dd>
          </div>
        ))}</dl>
      </div>
      <div className="gx-acts"><span>{saved ? "Saved to the bills sheet." : unsure ? "Check the marked field first." : "Ready to save."}</span>{saved ? <Act icon="undo" onClick={() => setSaved(false)}>Undo</Act> : <Act solid icon="check" disabled={unsure > 0} onClick={() => setSaved(true)}>Save to bills</Act>}</div>
    </Card>
  );
}
