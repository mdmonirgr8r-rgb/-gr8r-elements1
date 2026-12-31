"use client";

import { useEffect, useState } from "react";
import { Act, Card, Glyph, Row, Segmented } from "./kit";
import type { IconName } from "./icons";

/** One thing the agent keeps about a person, where it learned it, and when. */
export interface Memory { id: string; text: string; kind: "Work" | "Personal"; from: string; icon: IconName }
const SAMPLE: Memory[] = [
  { id: "m1", text: "Prefers short answers with the number first", kind: "Work", from: "From a chat, 3 December", icon: "message" },
  { id: "m2", text: "Reports go to the finance team on Mondays", kind: "Work", from: "From your calendar", icon: "calendar" },
  { id: "m3", text: "Works in euros, not dollars", kind: "Work", from: "From a chat, 28 November", icon: "coins" },
  { id: "m4", text: "Is learning Spanish", kind: "Personal", from: "From a chat, 19 November", icon: "translate" },
  { id: "m5", text: "Has a dog called Pixel", kind: "Personal", from: "From a chat, 2 November", icon: "star" },
];
const SHOW = ["All", "Work", "Personal"] as const;

/** What the agent remembers about you. Forget anything with one tap, take it back for a few seconds, or pause memory. */
export function MemoryCard({ memories = SAMPLE, onForget, accent }: { memories?: Memory[]; onForget?: (m: Memory) => void; accent?: string }) {
  const [list, setList] = useState(memories);
  const [show, setShow] = useState<(typeof SHOW)[number]>("All");
  const [gone, setGone] = useState<{ m: Memory; at: number } | null>(null);
  const [on, setOn] = useState(true);
  useEffect(() => {
    if (!gone) return;
    // The memory is only dropped for good once the chance to undo is over.
    const id = setTimeout(() => { onForget?.(gone.m); setGone(null); }, 5000);
    return () => clearTimeout(id);
  }, [gone, onForget]);
  const shown = list.filter((m) => show === "All" || m.kind === show);
  const forget = (m: Memory) => { setGone({ m, at: list.indexOf(m) }); setList((l) => l.filter((x) => x.id !== m.id)); };
  const undo = () => { if (!gone) return; setList((l) => [...l.slice(0, gone.at), gone.m, ...l.slice(gone.at)]); setGone(null); };
  return (
    <Card title="Memory" subtitle={on ? `${list.length} things the agent keeps about you` : "Paused, nothing new is kept"} icon="brain" accent={accent}
      control={<Segmented label="Show" options={SHOW} value={show} onChange={setShow} />}>
      <div className="gx-well gx-memory" data-off={!on}>
        <ul className="gx-list" aria-label="Memories">
          {shown.map((m) => <Row key={m.id} lead={<span className="gx-ico"><Glyph name={m.icon} size={16} /></span>} title={m.text} note={m.from}
            end={<button type="button" className="gx-iconbtn" aria-label={`Forget: ${m.text}`} title="Forget" onClick={() => forget(m)}><Glyph name="trash" size={15} /></button>} />)}
          {!shown.length && <li className="gx-empty">Nothing kept here yet.</li>}
        </ul>
        {gone && <div className="gx-toast" role="status"><span>Forgot “{gone.m.text}”</span><button type="button" className="gx-textbtn" onClick={undo}>Undo</button></div>}
      </div>
      <div className="gx-acts">
        <label className="gx-inline"><input type="checkbox" role="switch" className="gx-switch" checked={on} onChange={() => setOn(!on)} aria-label="Keep memories" /><span>{on ? "Memory is on" : "Memory is paused"}</span></label>
        <Act icon="trash" onClick={() => { setList([]); setGone(null); }} disabled={!list.length}>Forget all</Act>
      </div>
    </Card>
  );
}
