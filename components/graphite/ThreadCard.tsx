"use client";

import { useState } from "react";
import { Bubble, Card, Glyph, Tag } from "./kit";
import type { Tone } from "./sand";

const MESSAGES: [string, Tone, string, string][] = [
  ["Sam", 4, "Mon 09:12", "Blue Harbor wants to cut seats from 31 to 22. They say the reports are too slow."],
  ["Priya", 3, "Mon 11:40", "Reports got faster in 2.40. Have they tried since?"],
  ["Sam", 4, "Tue 08:05", "Not yet. I sent them the notes. Dana also asked about a yearly plan."],
  ["Lee", 6, "Tue 16:22", "Finance is fine with 15% off for yearly if they keep 22 seats or more."],
  ["Sam", 4, "Wed 10:01", "Call with Dana is today at 15:00. I will offer the yearly plan."],
];

/** A long thread, read by the agent: what was decided, what is still open, and who owes what. The whole thread is one tap away. */
export function ThreadCard({ accent }: { accent?: string }) {
  const [all, setAll] = useState(false);
  return (
    <Card title="Thread summary" subtitle={`${MESSAGES.length} messages from 3 people over 3 days`} icon="message" accent={accent} control={<Tag tone={2}>1 open question</Tag>}>
      <div className="gx-well gx-sec gx-tldr">
        <p className="gx-lede">Blue Harbor may drop to 22 seats. The team will offer a yearly plan at 15% off on today's call.</p>
        <dl className="gx-split">
          <div><dt><Glyph name="check" size={14} />Decided</dt><dd>15% off for yearly, if they keep 22 seats or more</dd></div>
          <div data-open><dt><Glyph name="alert-triangle" size={14} />Open</dt><dd>Have they tried the faster reports in 2.40?</dd></div>
          <div><dt><Glyph name="user" size={14} />Sam owes</dt><dd>The offer to Dana, today at 15:00</dd></div>
        </dl>
      </div>
      <button type="button" className="gx-expand" aria-expanded={all} onClick={() => setAll(!all)}><Glyph name="chevron-down" size={14} />{all ? "Hide the thread" : `Read all ${MESSAGES.length} messages`}</button>
      {all && <ol className="gx-plate gx-thread">{MESSAGES.map(([who, t, when, text]) => (
        <li key={when}><Bubble text={who[0]} tone={t} size={26} /><p><b>{who}<time>{when}</time></b>{text}</p></li>
      ))}</ol>}
    </Card>
  );
}
