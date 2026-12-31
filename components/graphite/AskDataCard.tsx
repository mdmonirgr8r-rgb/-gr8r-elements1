"use client";

import { useEffect, useState } from "react";
import { Bars, Card, Glyph, Segmented } from "./kit";

/** A question, the query the agent wrote for it, and the answer. */
interface Ask { q: string; sql: string; labels: string[]; values: number[]; answer: string }
const ASKS: Ask[] = [
  { q: "Which plan brought in the most last quarter?", sql: "select plan, sum(amount) from payments\nwhere paid_at >= '2026-07-01'\ngroup by plan order by 2 desc", labels: ["Team", "Pro", "Starter", "Free trial"], values: [184, 121, 46, 4], answer: "Team brought in $184k, half of the quarter." },
  { q: "How many people signed up each month?", sql: "select date_trunc('month', created_at), count(*)\nfrom users group by 1 order by 1", labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], values: [820, 910, 1040, 990, 1210, 1380], answer: "Sign-ups grew every month but October, up 68% since July." },
];
const VIEW = ["Chart", "Query"] as const;

/** Ask a question about your data in plain words. The agent writes the query, runs it, and answers with a chart you can check. */
export function AskDataCard({ accent }: { accent?: string }) {
  const [i, setI] = useState(0);
  const [view, setView] = useState<(typeof VIEW)[number]>("Chart");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!busy) return; const id = setTimeout(() => setBusy(false), 900); return () => clearTimeout(id); }, [busy]);
  const a = ASKS[i];
  return (
    <Card title="Ask your data" subtitle="Connected to payments and users" icon="database" busy={busy} accent={accent}
      control={<Segmented label="Show" options={VIEW} value={view} onChange={setView} />}>
      <div className="gx-chips" role="group" aria-label="Questions">{ASKS.map((x, k) => (
        <button key={x.q} type="button" className="gx-pill" aria-pressed={k === i} onClick={() => { setI(k); setBusy(true); }}>{x.q}</button>
      ))}</div>
      <div className="gx-well gx-sec gx-askdata" data-busy={busy || undefined}>
        <p className="gx-answer-line"><Glyph name="ai-sparkle" size={16} />{busy ? "Running the query…" : a.answer}</p>
        {view === "Chart" ? (
          <>
            <Bars key={i} values={a.values} lit={[a.values.indexOf(Math.max(...a.values))]} height={130} grains={5200} />
            <p className="gx-months" style={{ gridTemplateColumns: `repeat(${a.labels.length}, 1fr)` }}>{a.labels.map((l) => <span key={l}>{l}</span>)}</p>
          </>
        ) : <pre className="gx-sql"><code>{a.sql}</code></pre>}
      </div>
    </Card>
  );
}
