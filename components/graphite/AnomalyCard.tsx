"use client";

import { useState } from "react";
import { Act, Bars, Card, Glyph, Tag } from "./kit";
import type { Tone } from "./sand";

/** Checkout errors per hour over the last day; hour 17 is the spike. */
const HOURS = [3, 2, 2, 1, 1, 2, 3, 4, 5, 4, 6, 5, 4, 5, 6, 5, 7, 38, 31, 9, 6, 5, 4, 3];
const SPIKE = 17;

/** The agent spots something odd, says how odd and why it thinks it happened, and asks what to do. */
export function AnomalyCard({ hours = HOURS, accent }: { hours?: number[]; accent?: string }) {
  const [state, setState] = useState<"open" | "watch" | "fixed">("open");
  const usual = Math.round(hours.filter((_, i) => i < SPIKE).reduce((a, b) => a + b, 0) / SPIKE);
  const times = Math.round(hours[SPIKE] / Math.max(usual, 1));
  return (
    <Card title="Anomaly" subtitle="Checkout errors, last 24 hours" icon="alert-triangle" accent={accent}
      control={state === "open" ? <Tag tone={5}>{times}× the usual</Tag> : state === "watch" ? <Tag tone={2}>Watching</Tag> : <Tag tone={4} icon="check">Rolled back</Tag>}>
      <div className="gx-well gx-sec">
        <p className="gx-big"><span className="gx-num">{hours[SPIKE]}</span><span>errors at 17:00, usually {usual} an hour</span></p>
        <Bars values={hours} lit={[SPIKE, SPIKE + 1]} tone={(i): Tone => (i === SPIKE || i === SPIKE + 1 ? 5 : 0)} height={110} grains={4800} className="gx-gap" />
        <p className="gx-ends"><span>Yesterday 20:00</span><span>Now</span></p>
      </div>
      <div className="gx-plate gx-sec gx-cause">
        <h4 className="gx-label"><Glyph name="brain" size={14} />Likely cause</h4>
        <p>Release <b>2.41</b> went out at 16:52. Errors are all <code>card_declined</code> from one payment route, which that release changed.</p>
      </div>
      <div className="gx-acts">
        <span>{state === "fixed" ? "Errors are back to normal." : "Rolling back takes about a minute."}</span>
        {state === "open" && <><Act onClick={() => setState("watch")}>Watch it</Act><Act solid icon="undo" onClick={() => setState("fixed")}>Roll back 2.41</Act></>}
        {state !== "open" && <Act icon="refresh" onClick={() => setState("open")}>Show again</Act>}
      </div>
    </Card>
  );
}
