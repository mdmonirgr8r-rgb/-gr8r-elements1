"use client";

import { useState } from "react";
import { Act, Card, Glyph, Tag } from "./kit";

/** What raises or lowers the risk of an action, in points out of 100. */
const FACTORS: [string, number][] = [["New payee, never paid before", 28], ["Amount is 6× the usual", 22], ["Requested outside work hours", 9], ["Same country as your account", -6], ["Sent from a known device", -8]];
const SCORE = FACTORS.reduce((s, [, v]) => s + v, 20);
const BAND = (s: number) => (s >= 60 ? { label: "High risk", tone: 5 as const } : s >= 35 ? { label: "Some risk", tone: 2 as const } : { label: "Low risk", tone: 4 as const });

/** Before the agent acts, a risk score you can read: what pushed it up, what brought it down, and the safer path it suggests. */
export function RiskCard({ accent }: { accent?: string }) {
  const [state, setState] = useState<"ask" | "held" | "sent">("ask");
  const b = BAND(SCORE), max = Math.max(...FACTORS.map(([, v]) => Math.abs(v)));
  return (
    <Card title="Risk check" subtitle="Pay $9,800 to Kestrel Ltd" icon="shield-alert" accent={accent} control={<Tag tone={b.tone}>{b.label}</Tag>}>
      <div className="gx-well gx-sec gx-risk">
        <div className="gx-score" style={{ "--at": SCORE / 100 } as React.CSSProperties} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={SCORE} aria-label="Risk score">
          <b>{SCORE}</b><small>of 100</small>
        </div>
        <ul className="gx-factors">{FACTORS.map(([t, v]) => (
          <li key={t} data-up={v > 0}><span>{t}</span><i style={{ width: `${(Math.abs(v) / max) * 100}%` }} /><em>{v > 0 ? `+${v}` : v}</em></li>
        ))}</ul>
      </div>
      <div className="gx-plate gx-sec gx-cause"><h4 className="gx-label"><Glyph name="ai-sparkle" size={14} />Suggested</h4><p>Call Kestrel on the number you already have to confirm the bank details, then send.</p></div>
      <div className="gx-acts">
        <span>{state === "held" ? "Held. Nothing was sent." : state === "sent" ? "Sent after your check." : "You decide. The agent will not send on its own."}</span>
        {state === "ask" ? <><Act onClick={() => setState("sent")}>Send anyway</Act><Act solid icon="pause" onClick={() => setState("held")}>Hold payment</Act></> : <Act icon="undo" onClick={() => setState("ask")}>Back</Act>}
      </div>
    </Card>
  );
}
