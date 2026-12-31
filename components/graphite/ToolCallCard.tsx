"use client";

import { useEffect, useState } from "react";
import { Act, Bubble, Card, Glyph, Tag } from "./kit";

/** A call the agent wants to make: the tool, what it will send and what came back. */
export interface Call { tool: string; app: string; args: [string, string][]; result: [string, string][] }
const SAMPLE: Call = {
  tool: "create_invoice", app: "Stripe",
  args: [["customer", "Northwind Studio"], ["amount", "$4,200.00"], ["due", "30 January"], ["memo", "January retainer"]],
  result: [["invoice", "in_1Qx82L"], ["status", "Sent"], ["link", "pay.stripe.com/i/…82L"]],
};
type State = "ask" | "run" | "done" | "denied";
const STEPS = ["Sending", "Waiting for Stripe", "Reading the answer"];

/** An agent asks to call a tool. See exactly what it will send, allow it once, and watch the call go through. The call is simulated. */
export function ToolCallCard({ call = SAMPLE, onAllow, accent }: { call?: Call; onAllow?: (c: Call) => void; accent?: string }) {
  const [state, setState] = useState<State>("ask");
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (state !== "run") return;
    const id = setTimeout(() => (step < STEPS.length - 1 ? setStep(step + 1) : setState("done")), 900);
    return () => clearTimeout(id);
  }, [state, step]);
  const allow = () => { setStep(0); setState("run"); onAllow?.(call); };
  const tag = state === "ask" ? <Tag tone={2}>Needs you</Tag> : state === "run" ? <Tag tone={1}>Running</Tag> : state === "done" ? <Tag tone={4} icon="check">Done in 2.7s</Tag> : <Tag tone={5}>Not allowed</Tag>;
  return (
    <Card title="Tool call" subtitle={state === "ask" ? `The agent wants to use ${call.app}` : state === "denied" ? "Nothing was sent" : `${call.app}, ${call.tool}`} icon="plug" busy={state === "run"} accent={accent} control={tag}>
      <div className="gx-well gx-call">
        <header><Bubble icon="api" size={30} tone={3} /><div><code>{call.tool}</code><small>{call.app} API</small></div></header>
        <section><h4 className="gx-label">It will send</h4><dl className="gx-kv">{call.args.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
        {state === "run" && <ol className="gx-progress" aria-live="polite">{STEPS.map((s, i) => <li key={s} data-state={i < step ? "done" : i === step ? "now" : "next"}><i />{s}</li>)}</ol>}
        {state === "done" && <section className="gx-result"><h4 className="gx-label"><Glyph name="check" size={14} />It got back</h4><dl className="gx-kv">{call.result.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>}
      </div>
      <div className="gx-acts">
        <span>{state === "ask" ? "Allowed once. You will be asked again next time." : state === "done" ? "Saved to the run history." : ""}</span>
        {state === "ask" ? <><Act onClick={() => setState("denied")}>Deny</Act><Act solid icon="check" onClick={allow}>Allow once</Act></>
          : <Act icon="refresh" onClick={() => setState("ask")} disabled={state === "run"}>Start over</Act>}
      </div>
    </Card>
  );
}
