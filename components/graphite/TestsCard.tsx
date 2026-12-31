"use client";

import { useState } from "react";
import { Bars, Card, Row, Segmented, Stats, Tag } from "./kit";
import type { Tone } from "./sand";

/** One test file: how many pass, fail and are flaky, and its time in seconds. */
interface Suite { name: string; pass: number; fail: number; flaky: number; secs: number }
const SUITES: Suite[] = [
  { name: "checkout.test.ts", pass: 42, fail: 0, flaky: 0, secs: 6.1 },
  { name: "refund.test.ts", pass: 18, fail: 2, flaky: 0, secs: 3.4 },
  { name: "search.test.ts", pass: 31, fail: 0, flaky: 3, secs: 9.8 },
  { name: "auth.test.ts", pass: 27, fail: 0, flaky: 0, secs: 2.2 },
  { name: "billing.test.ts", pass: 36, fail: 1, flaky: 1, secs: 7.5 },
];
/** Pass rate of the last fourteen runs, in percent. */
const HISTORY = [96, 97, 97, 94, 98, 99, 97, 95, 92, 96, 97, 98, 95, 97];
const SHOW = ["Failing", "All"] as const;

/** Test results the agent watches: pass rate over recent runs in sand, then the files that fail or flake. */
export function TestsCard({ suites = SUITES, history = HISTORY, accent }: { suites?: Suite[]; history?: number[]; accent?: string }) {
  const [show, setShow] = useState<(typeof SHOW)[number]>("Failing");
  const pass = suites.reduce((s, x) => s + x.pass, 0), fail = suites.reduce((s, x) => s + x.fail, 0), flaky = suites.reduce((s, x) => s + x.flaky, 0);
  const list = suites.filter((s) => show === "All" || s.fail || s.flaky).sort((a, b) => b.fail - a.fail || b.flaky - a.flaky);
  return (
    <Card title="Tests" subtitle={`${pass + fail} tests in ${suites.length} files`} icon="checklist" accent={accent}
      control={<Segmented label="Show" options={SHOW} value={show} onChange={setShow} />}>
      <div className="gx-well">
        <Stats items={[{ label: "Passing", value: pass, tone: 4 }, { label: "Failing", value: fail, tone: fail ? 5 : 0 }, { label: "Flaky", value: flaky, tone: flaky ? 2 : 0 }]} />
        <Bars values={history.map((v) => v - 85)} max={15} lit={[history.length - 1]} tone={(i): Tone => (history[i] < 95 ? 2 : 4)} height={70} grains={3400} className="gx-pad" />
        <p className="gx-ends gx-pad"><span>14 runs ago</span><span>Last run, {history[history.length - 1]}%</span></p>
      </div>
      <ul className="gx-plate gx-list" aria-label="Test files">{list.map((s) => (
        <Row key={s.name} title={<code>{s.name}</code>} note={`${s.pass} pass, ${s.secs}s`}
          end={s.fail ? <Tag tone={5}>{s.fail} failing</Tag> : s.flaky ? <Tag tone={2}>{s.flaky} flaky</Tag> : <Tag tone={4} icon="check">Pass</Tag>} />
      ))}</ul>
    </Card>
  );
}
