"use client";

import { useState } from "react";
import { Bubble, Card, Segmented, Tag } from "./kit";
import type { Tone } from "./sand";

type Pile = "Reply" | "Read" | "Done";
/** An email and the pile the agent put it in, with its reason. */
interface Mail { id: string; from: string; subject: string; why: string; pile: Pile; tone: Tone }
const MAIL: Mail[] = [
  { id: "1", from: "Dana Reyes", subject: "Yearly plan for Blue Harbor?", why: "Asks you a direct question", pile: "Reply", tone: 2 },
  { id: "2", from: "Stripe", subject: "Payout of $12,480 is on its way", why: "Receipt, nothing to do", pile: "Done", tone: 3 },
  { id: "3", from: "Sam Okafor", subject: "Notes from Thursday", why: "Long update you asked for", pile: "Read", tone: 4 },
  { id: "4", from: "Legal", subject: "Please sign the new terms by Friday", why: "Has a deadline", pile: "Reply", tone: 5 },
  { id: "5", from: "Product news", subject: "What shipped in December", why: "Newsletter", pile: "Read", tone: 6 },
  { id: "6", from: "Calendar", subject: "Accepted: Renewal call", why: "Notice, nothing to do", pile: "Done", tone: 0 },
];
const PILES: Pile[] = ["Reply", "Read", "Done"];
const TONE: Record<Pile, Tone> = { Reply: 1, Read: 0, Done: 4 };

/** The agent sorts new mail into three piles. Move anything it got wrong with one tap, and it learns from that. */
export function TriageCard({ mail = MAIL, accent }: { mail?: Mail[]; accent?: string }) {
  const [list, setList] = useState(mail);
  const [pile, setPile] = useState<Pile>("Reply");
  const [moved, setMoved] = useState(0);
  const shown = list.filter((m) => m.pile === pile);
  const move = (id: string, to: Pile) => { setList((l) => l.map((m) => (m.id === id ? { ...m, pile: to } : m))); setMoved(moved + 1); };
  return (
    <Card title="Triage" subtitle={moved ? `Sorted ${list.length} emails, you moved ${moved}` : `Sorted ${list.length} new emails`} icon="inbox" accent={accent}
      control={<Segmented label="Pile" options={PILES.map((p) => `${p} ${list.filter((m) => m.pile === p).length}`)} value={`${pile} ${shown.length}`} onChange={(v) => setPile(v.split(" ")[0] as Pile)} />}>
      <ul className="gx-well gx-list gx-mail" aria-label={`${pile} pile`}>{shown.map((m) => (
        <li key={m.id} className="gx-row"><div>
          <Bubble text={m.from[0]} tone={m.tone} size={32} />
          <span className="gx-row-text"><b>{m.subject}</b><small>{m.from}, {m.why.toLowerCase()}</small></span>
          <span className="gx-move" role="group" aria-label={`Move “${m.subject}”`}>{PILES.filter((p) => p !== pile).map((p) => <button key={p} type="button" className="gx-pill" onClick={() => move(m.id, p)}>{p}</button>)}</span>
        </div></li>
      ))}{!shown.length && <li className="gx-empty">Nothing in this pile.</li>}</ul>
      <div className="gx-acts"><span>The agent never sends or deletes on its own.</span><Tag tone={TONE[pile]}>{shown.length} in {pile.toLowerCase()}</Tag></div>
    </Card>
  );
}
