"use client";

import { useEffect, useState } from "react";
import { Act, Card, Tag, useSeen } from "./kit";

/** A command the agent runs, what it prints, and how it ended. */
interface Cmd { run: string; out: string[]; ok: boolean; ms: number }
const SCRIPT: Cmd[] = [
  { run: "git checkout -b fix/charge-cents", out: ["Switched to a new branch 'fix/charge-cents'"], ok: true, ms: 120 },
  { run: "npm test -- charge", out: ["PASS  charge.test.ts (6 tests)", "FAIL  refund.test.ts", "  expected 1250, got 12.5"], ok: false, ms: 3400 },
  { run: "npm test -- refund", out: ["PASS  refund.test.ts (4 tests)"], ok: true, ms: 1900 },
];

/** Commands the agent runs in a sandbox, one by one, with output and timing. It pauses before anything that changes files you did not ask it to touch. Simulated. */
export function TerminalCard({ accent }: { accent?: string }) {
  const [box, seen] = useSeen<HTMLDivElement>();
  const [n, setN] = useState(0);
  const [paused, setPaused] = useState(false);
  const done = n >= SCRIPT.length;
  useEffect(() => {
    if (!seen || done || paused) return;
    const id = setTimeout(() => setN((v) => v + 1), 1300);
    return () => clearTimeout(id);
  }, [seen, n, done, paused]);
  const failed = SCRIPT.slice(0, n).some((c) => !c.ok);
  return (
    <Card title="Terminal" subtitle="Sandbox, node 22, no network" icon="terminal" busy={!done && !paused} accent={accent}
      control={done ? <Tag tone={4} icon="check">Tests pass</Tag> : paused ? <Tag tone={2}>Paused</Tag> : <Tag tone={1}>Running</Tag>}>
      <div ref={box} className="gx-term" role="log" aria-label="Commands and output">
        {SCRIPT.slice(0, Math.min(n + 1, SCRIPT.length)).map((c, i) => (
          <div key={c.run} className="gx-cmd" data-state={i < n ? (c.ok ? "ok" : "bad") : "now"}>
            <p><span aria-hidden>$</span><code>{c.run}</code>{i < n && <time>{c.ms < 1000 ? `${c.ms}ms` : `${(c.ms / 1000).toFixed(1)}s`}</time>}</p>
            {i < n ? c.out.map((o) => <pre key={o} data-bad={/FAIL|expected/.test(o) || undefined}>{o}</pre>) : <pre className="gx-cursor" aria-label="Running" />}
          </div>
        ))}
        {failed && n === 2 && !done && <p className="gx-term-note">One test failed. Fixing refund.ts and running it again.</p>}
      </div>
      <div className="gx-acts">
        <span>{done ? "3 commands, 5.4s in all" : "Runs only in the sandbox."}</span>
        {done ? <Act icon="refresh" onClick={() => setN(0)}>Run again</Act> : <Act icon={paused ? "play" : "pause"} onClick={() => setPaused(!paused)}>{paused ? "Resume" : "Pause"}</Act>}
      </div>
    </Card>
  );
}
