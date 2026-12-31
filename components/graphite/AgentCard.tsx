"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Card, IconButton, Plot, Trace, hue, useSeen, type Step } from "./kit";
import { dice, type Layout, type Tone } from "./sand";

const TASKS: { title: string; time: number; rows: Step["rows"] }[] = [
  { title: "Read filings", time: 2.4, rows: [{ label: "Opened", chips: ["10-K", "10-Q"] }, { label: "Took 12 quarters of revenue" }] },
  { title: "Pull prices", time: 1.6, rows: [{ label: "Last close", chips: ["$100.00"] }] },
  { title: "Build cases", time: 3.2, rows: [{ label: "Wrote", chips: ["Low", "Base", "High"] }, { label: "Checked growth", chips: ["3.0%"] }] },
  { title: "Run the draws", time: 3.6, rows: [{ label: "Drew", chips: ["6,000 runs"] }, { label: "Kept the seed", chips: ["21"] }] },
  { title: "Write the note", time: 2.2, rows: [{ label: "Fair value", chips: ["$109"], lit: true }] },
];
const ENDS = TASKS.map((_, i) => TASKS.slice(0, i + 1).reduce((s, t) => s + t.time, 0));
const TOTAL = ENDS[ENDS.length - 1];
/** Each step pours its own colour. */
const toneOf = (k: number) => (k + 2) as Tone;
/** The ring takes the colours of the steps in the order they ran. */
const RING = TASKS.map((_, k) => `var(--gx-t${toneOf(k)}) ${((ENDS[k - 1] ?? 0) / TOTAL) * 100}% ${(ENDS[k] / TOTAL) * 100}%`).join(", ");

/** An agent at work: every step adds a dune in its own colour. Pick a dune to open its step. The run is simulated. */
export function AgentCard({ accent }: { accent?: string }) {
  const [box, seen] = useSeen<HTMLDivElement>();
  const [clock, setClock] = useState(0);
  const [paused, setPaused] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const done = clock >= TOTAL;
  const running = seen && !paused && !done;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setClock((t) => Math.min(TOTAL, t + 0.1)), 100);
    return () => clearInterval(id);
  }, [running]);
  const share = Math.round((clock / TOTAL) * 100) / 100;
  const layout = useCallback<Layout>((w, h, put, count) => {
    for (let i = 0; i < count; i++) {
      const [, b] = dice(i), u = (i + 0.5) / count, on = u <= share;
      // One dune per step, as wide as the step is long.
      const k = Math.min(TASKS.length - 1, ENDS.findIndex((e) => u * TOTAL < e)), from = ENDS[k - 1] ?? 0;
      const top = (0.3 + 0.58 * Math.sin(Math.PI * ((u * TOTAL - from) / TASKS[k].time)) ** 0.8) * (picked === k ? 1.12 : 1);
      put(i, u * w, h * (1 - b * top), on && toneOf(k), (on ? 0.5 + 0.5 * b : 0.2) * (picked === null || picked === k ? 1 : 0.42));
    }
  }, [share, picked]);
  const now = ENDS.findIndex((e) => clock < e), wait = Math.ceil(TOTAL - clock);
  const steps = TASKS.map((t, i): Step => {
    const state = done || i < now ? "done" : i === now ? "now" : "next";
    return { title: t.title, rows: t.rows, state, tone: toneOf(i), note: state === "next" ? undefined : `${(state === "done" ? t.time : clock - (ENDS[i - 1] ?? 0)).toFixed(1)}s` };
  });
  return (
    <Card title="Agent run" subtitle={done ? `Finished in ${TOTAL.toFixed(1)} seconds` : `${TASKS[now].title}, ${wait} ${wait === 1 ? "second" : "seconds"} left`} icon="robot" accent={accent}
      control={<><span className="gx-status" data-on={!done && !paused}>{done ? "Done" : paused ? "Paused" : "Running"}</span>
        <IconButton label={done ? "Run again" : paused ? "Resume" : "Pause"} icon={done ? "arrow-counterclockwise" : paused ? "play" : "pause"} onClick={() => { if (done) { setClock(0); setPicked(null); } else setPaused((p) => !p); }} /></>}>
      <div ref={box} className="gx-well gx-meter">
        <Plot layout={layout} grains={7800}>
          {!done && <span className="gx-front" style={{ ...hue(toneOf(now)), left: `${(clock / TOTAL) * 100}%` }} />}
          <div className="gx-dunes" style={{ gridTemplateColumns: TASKS.map((t) => `${t.time}fr`).join(" ") }}>
            {TASKS.map((t, i) => <button key={t.title} type="button" aria-pressed={picked === i} aria-label={`Open ${t.title}`} disabled={!done && i > now} onClick={() => setPicked(picked === i ? null : i)}><span>{t.time.toFixed(1)}s</span></button>)}
          </div>
        </Plot>
        <p className="gx-dial" style={{ "--ring": RING, "--at": `${(clock / TOTAL) * 100}%` } as CSSProperties}><b>{Math.round(share * 100)}%</b></p>
      </div>
      <div className="gx-steps"><Trace steps={steps} follow open={picked} /></div>
    </Card>
  );
}
