"use client";

import { useState } from "react";
import { Act, Card, Glyph, Tag } from "./kit";

type Line = [kind: " " | "+" | "-", n: number, code: string];
const DIFF: Line[] = [
  [" ", 41, "export async function charge(order: Order) {"],
  ["-", 42, "  const total = order.items.reduce((s, i) => s + i.price, 0);"],
  ["+", 42, "  const total = order.items.reduce((s, i) => s + i.price * i.qty, 0);"],
  [" ", 43, "  if (total <= 0) return null;"],
  ["+", 44, "  const key = `${order.id}-${order.version}`;"],
  ["-", 44, "  return stripe.charges.create({ amount: total });"],
  ["+", 45, "  return stripe.charges.create({ amount: total }, { idempotencyKey: key });"],
  [" ", 46, "}"],
];
/** A comment the agent leaves on one line, with a fix it can apply. */
interface Note { line: number; level: "Bug" | "Suggestion"; text: string; fix: string }
const NOTES: Note[] = [
  { line: 42, level: "Bug", text: "Prices are in dollars but Stripe wants cents. A $12.50 order would charge $0.13.", fix: "Multiply by 100 and round." },
  { line: 45, level: "Suggestion", text: "Good call on the key. Retries after a timeout will not charge twice now.", fix: "" },
];

/** An agent's code review: the change, a note on the lines that matter, and a fix you can apply with one press. */
export function ReviewCard({ accent }: { accent?: string }) {
  const [open, setOpen] = useState<number | null>(42);
  const [fixed, setFixed] = useState(false);
  const left = NOTES.filter((n) => n.level === "Bug" && !(fixed && n.line === 42)).length;
  return (
    <Card title="Code review" subtitle="payments/charge.ts, 3 lines changed" icon="code" accent={accent}
      control={left ? <Tag tone={5}>{left} bug to fix</Tag> : <Tag tone={4} icon="check">Ready to merge</Tag>}>
      <div className="gx-well gx-diff" role="table" aria-label="Changed lines">
        {DIFF.map(([k, n, code], i) => {
          const note = k !== "-" ? NOTES.find((x) => x.line === n) : undefined;
          const text = fixed && k === "+" && n === 42 ? "  const total = Math.round(order.items.reduce((s, i) => s + i.price * i.qty, 0) * 100);" : code;
          return (
            <div key={i} role="row" className="gx-line" data-kind={k === "+" ? "add" : k === "-" ? "del" : "same"}>
              <span role="cell" className="gx-ln">{k === "-" ? "" : n}</span>
              <code role="cell">{text}</code>
              {note && <button type="button" className="gx-flag" data-level={note.level} aria-expanded={open === n} aria-label={`${note.level} on line ${n}`} onClick={() => setOpen(open === n ? null : n)}><Glyph name={note.level === "Bug" ? "bug" : "message"} size={13} /></button>}
              {note && open === n && (
                <div className="gx-comment" role="note">
                  <p><b>{note.level === "Bug" && fixed ? "Fixed" : note.level}</b>{note.level === "Bug" && fixed ? "Now charges in cents." : note.text}</p>
                  {note.fix && !fixed && <Act solid icon="check" onClick={() => setFixed(true)}>Apply fix</Act>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
