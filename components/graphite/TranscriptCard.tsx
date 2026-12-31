"use client";

import { useState } from "react";
import { Bubble, Card, Glyph } from "./kit";
import type { Tone } from "./sand";

/** One stretch of speech: who, when (seconds from the start) and what. */
export interface Turn { who: string; at: number; text: string }
const SAMPLE: Turn[] = [
  { who: "Dana", at: 4, text: "Can we look at why the January invoices went out late?" },
  { who: "Agent", at: 11, text: "Three were held because the client changed their billing address. I flagged them on the 2nd." },
  { who: "Sam", at: 26, text: "So nobody approved the new address?" },
  { who: "Agent", at: 31, text: "Right. The approval sat with finance for four days. I can send a reminder when that happens again." },
  { who: "Dana", at: 47, text: "Yes, set that up, and send the invoices today." },
];
const TONE: Record<string, Tone> = { Dana: 2, Sam: 4, Agent: 1 };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** A call written out by speaker. Search it, and tap any line to jump the recording there. */
export function TranscriptCard({ turns = SAMPLE, length = 62, accent }: { turns?: Turn[]; length?: number; accent?: string }) {
  const [q, setQ] = useState("");
  const [at, setAt] = useState(turns[1]?.at ?? 0);
  const hit = (t: Turn) => !!q.trim() && t.text.toLowerCase().includes(q.trim().toLowerCase());
  const mark = (text: string) => {
    const w = q.trim(); if (!w) return text;
    const i = text.toLowerCase().indexOf(w.toLowerCase());
    return i < 0 ? text : <>{text.slice(0, i)}<mark>{text.slice(i, i + w.length)}</mark>{text.slice(i + w.length)}</>;
  };
  const hits = turns.filter(hit).length;
  return (
    <Card title="Transcript" subtitle={`Billing review, ${clock(length)}, 3 speakers`} icon="file-mic" accent={accent}>
      <label className="gx-search"><Glyph name="search" size={16} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the call" aria-label="Search the call" />{q && <small>{hits} found</small>}</label>
      <div className="gx-well gx-script">
        <div className="gx-scrub" role="slider" aria-label="Position in the call" aria-valuemin={0} aria-valuemax={length} aria-valuenow={at} aria-valuetext={clock(at)} tabIndex={0}
          onKeyDown={(e) => { if (e.key === "ArrowRight") setAt(Math.min(length, at + 5)); if (e.key === "ArrowLeft") setAt(Math.max(0, at - 5)); }}>
          {turns.map((t, i) => <i key={t.at} data-hit={hit(t)} style={{ left: `${(t.at / length) * 100}%`, width: `${(((turns[i + 1]?.at ?? length) - t.at) / length) * 100}%`, "--tone": `var(--gx-t${TONE[t.who] ?? 0})` } as React.CSSProperties} />)}
          <b style={{ left: `${(at / length) * 100}%` }} />
        </div>
        <ol>{turns.map((t) => (
          <li key={t.at} data-now={t.at === at} data-dim={!!q.trim() && !hit(t)}>
            <button type="button" onClick={() => setAt(t.at)} aria-label={`${t.who} at ${clock(t.at)}: play from here`}>
              {t.who === "Agent" ? <Bubble size={28} /> : <Bubble text={t.who[0]} tone={TONE[t.who]} size={28} />}
              <span><b>{t.who}<time>{clock(t.at)}</time></b>{mark(t.text)}</span>
            </button>
          </li>
        ))}</ol>
      </div>
    </Card>
  );
}
