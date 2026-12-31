"use client";

import { useEffect, useState } from "react";
import { Act, Card, Glyph, Segmented, Tag } from "./kit";

const TONES = ["Warm", "Brief", "Formal"] as const;
type Voice = (typeof TONES)[number];
const DRAFTS: Record<Voice, string> = {
  Warm: "Hi Dana,\n\nGreat question. Yes, we can move Blue Harbor to a yearly plan. With 22 seats it comes to $5,610 a year, 15% less than monthly.\n\nHappy to walk you through it on today's call.\n\nBest,\nAlex",
  Brief: "Hi Dana,\n\nYes. Yearly for 22 seats is $5,610, 15% off monthly. Want me to send the contract?\n\nAlex",
  Formal: "Dear Dana,\n\nThank you for your note. We would be glad to move Blue Harbor to an annual plan. For 22 seats the annual price is $5,610, a 15% saving on monthly billing.\n\nKind regards,\nAlex",
};

/** A reply the agent wrote for you. Change its tone, edit it, and send when it reads right. Nothing goes out until you press send. */
export function DraftCard({ accent }: { accent?: string }) {
  const [voice, setVoice] = useState<Voice>("Warm");
  const [text, setText] = useState(DRAFTS.Warm);
  const [writing, setWriting] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => { if (!writing) return; const id = setTimeout(() => setWriting(false), 700); return () => clearTimeout(id); }, [writing]);
  const pick = (v: Voice) => { setVoice(v); setText(DRAFTS[v]); setWriting(true); };
  return (
    <Card title="Draft reply" subtitle="To Dana Reyes, re: Yearly plan" icon="pencil" busy={writing} accent={accent}
      control={sent ? <Tag tone={4} icon="check">Sent</Tag> : <Segmented label="Tone" options={TONES} value={voice} onChange={pick} />}>
      <div className="gx-well gx-draft">
        <p className="gx-quoted"><Glyph name="undo" size={13} /><span><b>Dana:</b> Could we move to a yearly plan, and what would it cost?</span></p>
        <textarea aria-label="Reply" value={text} onChange={(e) => setText(e.target.value)} readOnly={sent} data-writing={writing || undefined} rows={8} />
        <p className="gx-facts"><Glyph name="check" size={13} />Price checked against the plan table</p>
      </div>
      <div className="gx-acts">
        <span>{sent ? "You can undo for 10 seconds." : `${text.split(/\s+/).filter(Boolean).length} words`}</span>
        {sent ? <Act icon="undo" onClick={() => setSent(false)}>Undo send</Act> : <><Act icon="refresh" onClick={() => pick(voice)}>Rewrite</Act><Act solid icon="send" onClick={() => setSent(true)}>Send</Act></>}
      </div>
    </Card>
  );
}
