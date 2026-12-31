"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Act, Card, Glyph, Plot, Segmented, Tag, YAxis, hue } from "./kit";
import { dice, seeded, type Layout, type Tone } from "./sand";

const STEPS: { name: string; tone: Tone }[] = [{ name: "Filings", tone: 2 }, { name: "Prices", tone: 4 }, { name: "Value", tone: 1 }, { name: "Report", tone: 3 }];
export interface Run { day: string; times: number[]; /** The step that failed, and why. */ failed?: { step: number; why: string } }
/** Twenty weekday runs in December. */
const SAMPLE: Run[] = (() => {
  const r = seeded(17), days = [3, 4, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 21, 22, 23, 24, 25, 28, 29, 30];
  return days.map((d) => {
    const times = [2.2 + r() * 1.6, 1.2 + r() * 1.1, 2.6 + r() * 1.8, 1.8 + r() * 1.4], day = `${d} December`;
    if (d === 10) return { day, times: [times[0], 6], failed: { step: 1, why: "The price feed did not answer in six seconds." } };
    if (d === 28) return { day, times: [1.4], failed: { step: 0, why: "The filing was locked by its owner." } };
    return { day, times };
  });
})();
const TOP = 12, FILTERS = ["All", "Failed"] as const;
/** Sources run side by side, everything after them in turn. */
function spans({ times }: Run) {
  const ready = Math.max(times[0], times[1] ?? 0);
  return times.map((t, i) => { const from = i < 2 ? 0 : i === 2 ? ready : ready + times[2]; return { from, to: from + t }; });
}
const length = (r: Run) => Math.max(...spans(r).map((s) => s.to));

/** Every past run as a column of sand. Pick one to see where the time went, and run a failed one again. The new run is simulated. */
export function RunsCard({ runs: given = SAMPLE, accent }: { runs?: Run[]; accent?: string }) {
  const [runs, setRuns] = useState(given);
  const [at, setAt] = useState(() => Math.max(0, given.findLastIndex((r) => r.failed)));
  const [show, setShow] = useState<(typeof FILTERS)[number]>("All");
  const [clock, setClock] = useState<number | null>(null);
  const run = runs[at], took = length(run), live = clock !== null, ok = runs.filter((r) => !r.failed).length;
  useEffect(() => {
    if (clock === null) return;
    const id = setTimeout(() => setClock(clock >= took ? null : clock + 0.15), 50);
    return () => clearTimeout(id);
  }, [clock, took]);
  const retry = () => {
    const sound = given.find((r) => !r.failed)?.times ?? [2, 2, 3, 2];
    setRuns((all) => all.map((r, i) => (i === at ? { day: r.day, times: sound } : r)));
    setClock(0);
  };
  const layout = useCallback<Layout>((w, h, put, count) => {
    const step = w / runs.length, each = Math.floor(count / runs.length), wide = Math.min(16, step * 0.72);
    return runs.map((r, k) => {
      const tall = (Math.min(TOP, length(r)) / TOP) * h, x = k * step + (step - wide) / 2, on = k === at, dim = show === "Failed" && !r.failed;
      const tone: Tone = r.failed ? 5 : on ? 1 : 0, n = Math.round((each * tall) / h);
      for (let j = 0; j < n; j++) { const i = k * each + j, [a, b] = dice(i); put(i, x + a * (wide - 1.5), h - 1 - b * tall, tone, (on || r.failed ? 0.6 + 0.4 * b : 0.3 + 0.35 * b) * (dim ? 0.3 : 1)); }
      return { points: [x + 1, h - tall, x + wide - 1, h - tall], tone, width: 2, alpha: dim ? 0.12 : on ? 1 : 0.5 };
    });
  }, [runs, at, show]);
  const usual = given.filter((r) => !r.failed).reduce((t, r, _, all) => t + length(r) / all.length, 0);
  const scale = Math.ceil(Math.max(took, usual, 8) / 2) * 2, ticks = Array.from({ length: scale / 2 + 1 }, (_, i) => i * 2);
  return (
    <Card title="Runs" subtitle={`${ok} of ${runs.length} went through`} icon="list" busy={live} accent={accent}
      control={<Segmented label="Show" options={FILTERS} value={show} onChange={(v) => { setShow(v); const last = runs.findLastIndex((r) => r.failed); if (v === "Failed" && !run.failed && last >= 0 && !live) setAt(last); }} />}>
      <div className="gx-well gx-chart gx-bars gx-runs">
        <Plot layout={layout} grains={7200}>
          <YAxis ticks={[12, 8, 4, 0].map((v) => ({ at: 1 - v / TOP, label: `${v}s` }))} />
          {runs.map((r, k) => <button key={r.day} type="button" title={r.day} aria-pressed={k === at} disabled={live || (show === "Failed" && !r.failed)} aria-label={`${r.day}, ${r.failed ? "failed" : `${length(r).toFixed(1)} seconds`}`} onClick={() => setAt(k)} style={{ left: `${(k / runs.length) * 100}%`, width: `${100 / runs.length}%` }} />)}
        </Plot>
        <p className="gx-ends"><span>{runs[0].day}</span><span>{runs[runs.length - 1].day}</span></p>
      </div>
      <div className="gx-plate gx-timing">
        <header>
          <div><h4>{run.day}</h4><p aria-live="polite">{live ? "Running again" : run.failed ? `Stopped at ${STEPS[run.failed.step].name} after ${took.toFixed(1)}s` : `Took ${took.toFixed(1)}s, usual is ${usual.toFixed(1)}s`}</p></div>
          {live ? <Tag tone={1}>Running</Tag> : run.failed ? <Tag tone={5} icon="close">Failed</Tag> : <Tag tone={4} icon="check">Passed</Tag>}
        </header>
        <div className="gx-gantt" style={{ "--ticks": ticks.length - 1 } as CSSProperties}>
          <p aria-hidden><span />{/* Ticks sit in the same middle column as the bars, so each label stands on its line. */}<span>{ticks.map((t, i) => <span key={t} style={{ left: `${(i / (ticks.length - 1)) * 100}%` }}>{t}s</span>)}</span><span /></p>
          <ol>{STEPS.map((s, i) => {
            const span = spans(run)[i], bad = run.failed?.step === i, now = clock ?? Infinity, started = !!span && now >= span.from, end = span ? Math.min(span.to, now) : 0, going = live && started && now < span.to;
            const state = bad && !live ? "bad" : going ? "now" : started ? "done" : live ? "wait" : "skip";
            return (
              <li key={s.name} style={hue(bad ? 5 : s.tone)} data-state={state}>
                <span className="gx-step-name"><i aria-hidden>{state === "done" ? <Glyph name="check" size={11} /> : state === "bad" ? <Glyph name="close" size={11} /> : null}</i>{s.name}</span>
                <div>{started && <b style={{ left: `${(span.from / scale) * 100}%`, width: `${((end - span.from) / scale) * 100}%` }} />}</div>
                <em>{started ? `${(end - span.from).toFixed(1)}s` : live ? "Waiting" : "Skipped"}</em>
              </li>
            );
          })}</ol>
        </div>
        {run.failed && !live && (
          <div className="gx-why" role="note">
            <Glyph name="alert-triangle" size={16} />
            <p><b>{STEPS[run.failed.step].name} did not finish</b>{run.failed.why} The steps after it were skipped.</p>
            <Act solid icon="refresh" onClick={retry}>Run again</Act>
          </div>
        )}
      </div>
    </Card>
  );
}
