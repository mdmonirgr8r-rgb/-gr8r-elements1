"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Branch, Bubble, Card, Glyph, Num, Plot } from "./kit";
import { dice, type Layout } from "./sand";

/** `past` holds the last five payments to the same place. `flag` says why a person should look first: flagged payments start unticked. */
export interface Payment { to: string; due: string; amount: number; past: number[]; checks: string[]; flag?: string }
const SAMPLE: Payment[] = [
  { to: "Harbor Print", due: "Due Friday", amount: 1850, past: [1380, 1420, 1410, 1450, 1420], checks: ["Matches order 2044"], flag: "$430 more than last time" },
  { to: "Northwind Studio", due: "Due tomorrow", amount: 4200, past: [3800, 4200, 3950, 4200, 4100], checks: ["Matches order 2041", "Same bank account as before"] },
  { to: "Lumen Hosting", due: "Due Friday", amount: 960, past: [960, 960, 960, 960, 960], checks: ["Same amount every month", "Contract runs until June"] },
];
const MONTHS = ["Aug", "Sep", "Oct", "Nov", "Dec", "Now"];
const initials = (name: string) => name.split(" ").slice(0, 2).map((w) => w[0]).join("");
const HOLD = 1100, UNDO = 8;
const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;

/** An agent asks before it spends. Tick what to pay, open a payment to see what the agent checked and what you paid before, then hold to approve. */
export function ApprovalCard({ payments = SAMPLE, balance = 18600, onApprove, onDecline, accent }: { payments?: Payment[]; balance?: number; onApprove?: (chosen: Payment[]) => void; onDecline?: () => void; accent?: string }) {
  const [off, setOff] = useState(() => payments.flatMap((p, i) => (p.flag ? [i] : [])));
  const [share, setShare] = useState(0);
  const [state, setState] = useState<"ask" | "paid" | "sent" | "declined">("ask");
  const [at, setAt] = useState(() => Math.max(0, payments.findIndex((p) => p.flag)));
  const [left, setLeft] = useState(UNDO);
  const frame = useRef(0);
  const chosen = payments.filter((_, i) => !off.includes(i)), total = chosen.reduce((s, p) => s + p.amount, 0);
  const held = payments.filter((p, i) => p.flag && off.includes(i)).length;
  const paid = state === "paid" || state === "sent", locked = state !== "ask";
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const settle = useRef(() => {});
  useEffect(() => { settle.current = () => onApprove?.(chosen); });
  useEffect(() => {
    if (state !== "paid") return;
    // The money only leaves once the time to undo is over.
    const id = setTimeout(() => { if (left > 1) setLeft(left - 1); else { setState("sent"); settle.current(); } }, 1000);
    return () => clearTimeout(id);
  }, [state, left]);

  const now = payments[at], on = !off.includes(at);
  const history = useCallback<Layout>((w, h, put, count) => {
    const bars = [...now.past, now.amount], most = Math.max(...bars) * 1.08, step = w / bars.length, each = Math.floor(count / bars.length);
    return bars.map((v, k) => {
      const last = k === bars.length - 1, tall = (v / most) * h, n = Math.round((each * v) / most), wide = Math.min(54, step * 0.62), x = k * step + (step - wide) / 2;
      const tone = !last ? 0 : now.flag ? 5 : paid && on ? 4 : 1;
      for (let j = 0; j < n; j++) { const i = k * each + j, [p, q] = dice(i); put(i, x + p * (wide - 1.5), h - q * tall, tone, last ? 0.55 + 0.45 * q : 0.24 + 0.32 * q); }
      return { points: [x + 1, h - tall, x + wide - 1, h - tall], tone, width: 2, alpha: last ? 1 : 0.5 };
    });
  }, [now, paid, on]);
  const press = () => {
    if (locked || !chosen.length || frame.current) return;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / HOLD);
      setShare(Math.round(p * 50) / 50);
      if (p < 1) { frame.current = requestAnimationFrame(tick); return; }
      frame.current = 0;
      setLeft(UNDO); setState("paid");
    };
    frame.current = requestAnimationFrame(tick);
  };
  const release = () => { cancelAnimationFrame(frame.current); frame.current = 0; if (state === "ask") setShare(0); };
  const again = () => { setState("ask"); setShare(0); };
  const toggle = (i: number) => setOff((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));
  const subtitle = state === "paid" ? `Leaves in ${left} ${left === 1 ? "second" : "seconds"}, you can still undo` : state === "sent" ? `Sent ${money(total)} just now` : state === "declined" ? "Nothing was paid" : held ? `The agent held back ${held} for you to check` : "The agent needs your go-ahead";
  const was = now.past[now.past.length - 1], change = now.amount - was;
  return (
    <Card title="Approval" subtitle={subtitle} icon="shield-check" busy={state === "paid"} accent={accent}
      control={(state === "sent" || state === "declined") && <button type="button" className="gx-textbtn" onClick={again}>Start over</button>}>
      <div className="gx-well gx-approve">
        <ul className="gx-pays" aria-label="Payments">{payments.map((p, i) => {
          const pay = !off.includes(i), open = i === at;
          return (
            <li key={p.to} data-open={open} data-pay={pay} data-flag={!!p.flag}>
              <label className="gx-tick" title={pay ? `Leave out ${p.to}` : `Pay ${p.to}`}>
                <input type="checkbox" checked={pay} disabled={locked} onChange={() => toggle(i)} aria-label={`Pay ${p.to}, ${money(p.amount)}`} />
                <Glyph name="check" size={12} />
              </label>
              <button type="button" aria-expanded={open} onClick={() => setAt(i)}>
                <Bubble text={initials(p.to)} size={30} off={!pay} />
                <span className="gx-who"><b>{p.to}</b><small>{p.flag ? <><Glyph name="flag" size={12} />Check first</> : p.due}</small></span>
                <span className="gx-sum">{money(p.amount)}</span>
                <Glyph name="chevron-right" size={14} />
              </button>
            </li>
          );
        })}</ul>
        <section className="gx-paydetail" aria-label={`${now.to} in detail`} key={at}>
          <header>
            <p>Last six payments to {now.to}</p>
            <span data-up={change > 0} data-same={change === 0}>{change === 0 ? "Same as last time" : `${change > 0 ? "+" : "-"}${money(Math.abs(change))} on last time`}</span>
          </header>
          <Plot layout={history} grains={7200} />
          <p className="gx-months" style={{ gridTemplateColumns: `repeat(${now.past.length + 1}, 1fr)` }}>{MONTHS.slice(-now.past.length - 1).map((m) => <span key={m}>{m}</span>)}</p>
          <Branch key={at} items={[...now.checks.map((text) => ({ icon: "check" as const, text })), ...(now.flag ? [{ icon: "flag" as const, text: now.flag, bad: true }] : [])]} />
        </section>
      </div>
      <div className="gx-settle">
        <dl>
          <div><dt>{paid ? "Paid" : `Paying ${chosen.length} of ${payments.length}`}</dt><dd><Num value={state === "declined" ? 0 : total} format={money} /></dd></div>
          <div><dt>Left after</dt><dd><Num value={state === "declined" ? balance : balance - total} format={money} /></dd></div>
        </dl>
        <div className="gx-settle-acts">
          {state === "paid" ? <button type="button" className="gx-pill gx-undo" onClick={again}><i style={{ "--at": `${(left / UNDO) * 100}%` } as CSSProperties}>{left}</i>Undo</button>
            : state === "ask" && <button type="button" className="gx-pill" onClick={() => { setState("declined"); setShare(0); onDecline?.(); }}>Decline</button>}
          <button type="button" className="gx-hold" data-state={state} data-holding={share > 0 || undefined} disabled={locked || !chosen.length} aria-label={state === "ask" ? `Hold to approve ${money(total)}` : undefined} style={{ "--at": paid ? 1 : share } as CSSProperties}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); press(); }} onPointerUp={release} onPointerCancel={release}
            onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); press(); } }} onKeyUp={release} onBlur={release} onContextMenu={(e) => e.preventDefault()}>
            <span aria-live="polite">{paid ? <><Glyph name="check" size={16} />{state === "sent" ? "Sent" : "Approved"}</> : state === "declined" ? "Declined" : !chosen.length ? "Tick a payment" : share > 0 ? "Keep holding" : "Hold to approve"}</span>
          </button>
        </div>
      </div>
    </Card>
  );
}
