"use client";

import { useState } from "react";
import { Card, Glyph, Segmented } from "./kit";

const LENGTH = ["Short", "Medium", "Full"] as const;
type Len = (typeof LENGTH)[number];
/** Each point, with the page it comes from and the shortest length that keeps it. */
const POINTS: [string, number, Len][] = [
  ["Revenue rose 24% to $48.2 million.", 3, "Short"],
  ["Most of the growth came from yearly plans in Europe.", 5, "Short"],
  ["Costs grew slower than revenue, so margin rose to 31%.", 7, "Medium"],
  ["Two new offices open in 2027, in Lisbon and Toronto.", 12, "Medium"],
  ["The board expects slower growth while prices are reviewed.", 14, "Full"],
  ["Cash on hand is $19 million, enough for three years.", 16, "Full"],
];
const RANK: Record<Len, number> = { Short: 0, Medium: 1, Full: 2 };

/** A long document in a few lines. Pick a length, and every line says which page it came from. */
export function SummaryCard({ accent }: { accent?: string }) {
  const [len, setLen] = useState<Len>("Short");
  const shown = POINTS.filter(([, , l]) => RANK[l] <= RANK[len]);
  return (
    <Card title="Summary" subtitle="Annual report 2026, 22 pages" icon="file-text" accent={accent}
      control={<Segmented label="Length" options={LENGTH} value={len} onChange={setLen} />}>
      <div className="gx-well gx-sec gx-summary">
        <p className="gx-lede">A strong year with higher margins, and a careful outlook for 2027.</p>
        <ul>{shown.map(([t, page]) => <li key={t}><span>{t}</span><a href={`#page-${page}`} onClick={(e) => e.preventDefault()} aria-label={`Page ${page}`}>p. {page}</a></li>)}</ul>
      </div>
      <div className="gx-acts"><span>{shown.length} points, about {Math.max(1, Math.round(shown.length * 0.2 * 10) / 10)} min to read instead of 18</span><Glyph name="book-open" size={16} /></div>
    </Card>
  );
}
