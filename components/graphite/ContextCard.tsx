"use client";

import { useState } from "react";
import { Act, Bars, Card, Meter, Num, Tag } from "./kit";

const LIMIT = 200;
/** Thousands of tokens each turn added, oldest first. */
const TURNS = [9, 6, 14, 11, 8, 18, 12, 7, 16, 9, 13, 10];

/** How full the agent's working memory is: what fills it, how fast it grows, and a button that folds old turns into a summary. */
export function ContextCard({ system = 12, files = 38, accent }: { system?: number; files?: number; accent?: string }) {
  const [turns, setTurns] = useState(TURNS);
  const [saved, setSaved] = useState(0);
  const chat = turns.reduce((a, b) => a + b, 0), used = system + files + chat, free = Math.max(0, LIMIT - used), share = used / LIMIT;
  const compact = () => {
    // Older turns become one short summary; the last four stay word for word.
    const keep = turns.slice(-4), summary = Math.round(turns.slice(0, -4).reduce((a, b) => a + b, 0) * 0.12);
    setSaved(chat - summary - keep.reduce((a, b) => a + b, 0));
    setTurns([summary, ...keep]);
  };
  const k = (v: number) => `${Math.round(v)}k`;
  return (
    <Card title="Context window" subtitle={saved ? `Folded old turns into a summary, ${k(saved)} freed` : `${turns.length} turns, ${files} k of files`} icon="layers" accent={accent}
      control={share > 0.8 ? <Tag tone={2}>Nearly full</Tag> : <Tag tone={4}>Room to spare</Tag>}>
      <div className="gx-well gx-sec gx-context">
        <p className="gx-big"><Num value={used} format={k} /><span>of {LIMIT}k tokens</span></p>
        <Meter label="What fills the context" total={LIMIT} parts={[{ label: "Instructions", value: system, tone: 3 }, { label: "Files", value: files, tone: 6 }, { label: "Chat", value: chat, tone: 1 }, { label: `Free ${k(free)}`, value: free, tone: 0 }]} />
        <p className="gx-label gx-gap">Tokens added each turn</p>
        <Bars values={turns} lit={[turns.length - 1]} height={92} grains={4200} />
      </div>
      <div className="gx-acts">
        <span>Keeps the last four turns word for word.</span>
        <Act solid icon="layers" onClick={compact} disabled={turns.length <= 5}>Compact chat</Act>
      </div>
    </Card>
  );
}
