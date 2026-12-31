"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Branch, Bubble, Card, Glyph, IconButton, Plot, Segmented, useSeen } from "./kit";
import type { IconName } from "./icons";
import { QUARTERS, signed, type Quarter } from "./model";
import { dice, type Layout } from "./sand";

type Money = "revenue" | "costs" | "cash";
/** `chart` names the figures behind the answer and the quarter to light up. */
interface Answer { text: string; figures: { label: string; value: string }[]; chart?: { of: Money; at: number } }
const YEAR = QUARTERS.slice(-8);
const amount = (q: Quarter, of: Money) => (of === "costs" ? q.revenue - q.gross : q[of]);
const share = (q: Quarter) => (q.cash / q.revenue) * 100;

/** Answers from the figures it is given. Swap this for a call to your own model. */
function reply(question: string): Answer {
  const q = question.toLowerCase(), now = QUARTERS[QUARTERS.length - 1], last = QUARTERS[QUARTERS.length - 5];
  const named = q.match(/q([1-4])\D*(?:20)?(2[4-6])/);
  const one = named && QUARTERS.find((x) => x.label === `Q${named[1]} ’${named[2]}`);
  if (one) return { text: `${one.label} brought in $${one.revenue}M. After $${one.revenue - one.gross}M of direct costs and $${one.gross - one.cash}M of running costs, $${one.cash}M was left in cash.`, figures: [{ label: "Revenue", value: `$${one.revenue}M` }, { label: "Cash left", value: `$${one.cash}M` }], chart: { of: "revenue", at: YEAR.indexOf(one) } };
  if (/cost|spend|expens/.test(q)) return { text: `Cost of sales is the largest one. It took $${now.revenue - now.gross}M in ${now.label}, or ${(((now.revenue - now.gross) / now.revenue) * 100).toFixed(0)}% of revenue. Running costs took another $${now.gross - now.cash}M.`, figures: [{ label: "Cost of sales", value: `$${now.revenue - now.gross}M` }, { label: "Running costs", value: `$${now.gross - now.cash}M` }], chart: { of: "costs", at: 7 } };
  if (/cash|margin|keep|kept|profit/.test(q)) return { text: `You kept $${now.cash}M in ${now.label}, which is ${share(now).toFixed(0)}% of revenue. A year earlier it was ${share(last).toFixed(0)}%, so more of each dollar now stays with you.`, figures: [{ label: "Cash left", value: `$${now.cash}M` }, { label: "Share of revenue", value: `${share(now).toFixed(0)}%` }], chart: { of: "cash", at: 7 } };
  if (/grow|best|highest|record|revenue|sales/.test(q)) return { text: `${now.label} was the strongest quarter so far, with $${now.revenue}M in revenue. That is ${signed((now.revenue / last.revenue - 1) * 100)} on ${last.label}.`, figures: [{ label: now.label, value: `$${now.revenue}M` }, { label: last.label, value: `$${last.revenue}M` }], chart: { of: "revenue", at: 7 } };
  return { text: "I can only read revenue, costs and cash here. Ask about one of those, or name a quarter such as Q3 ’25.", figures: [] };
}

const STEPS: { say: string; icon: IconName; chips: string[] }[] = [
  { say: "Finding the right accounts", icon: "magnifier", chips: [] },
  { say: "Reading twelve quarters", icon: "doc-text", chips: [] },
  { say: "Comparing them", icon: "scale", chips: ["Year on year"] },
];
/** What the assistant may read. Hovering a file shows what is inside. */
const SOURCES: { file: string; of: Money; icon: IconName; size: string; about: string }[] = [
  { file: "Revenue.csv", of: "revenue", icon: "chart-line", size: "18 KB", about: `Twelve quarters of sales. The year always peaks in Q4, and the last one reached $${QUARTERS[11].revenue}M.` },
  { file: "Costs.csv", of: "costs", icon: "coins", size: "24 KB", about: "Direct costs by quarter. They grow with sales, but a little slower each year." },
  { file: "Cash.csv", of: "cash", icon: "chart-bar", size: "11 KB", about: `What is left after every cost. It went from $${QUARTERS[7].cash}M to $${QUARTERS[11].cash}M in a year.` },
];
const MODES = ["Quick", "Deep"] as const;
const ASK = ["How much cash did we keep?", "What costs us the most?", "Which quarter was best?", "How did Q3 ’25 go?"];
interface Turn { id: number; ask: string; answer: Answer; steps: typeof STEPS; step: number; words: number; open: boolean }
function begin(id: number, ask: string, deep = true, files: Money[] = ["revenue", "costs", "cash"]): Turn {
  const answer = reply(ask), need = answer.chart?.of, lost = need && !files.includes(need) && SOURCES.find((s) => s.of === need);
  return { id, ask, answer: lost ? { text: `I need ${lost.file} for that. Add it back with the plus button and ask again.`, figures: [] } : answer, steps: deep ? STEPS : STEPS.slice(0, 1), step: 0, words: 0, open: false };
}

/** The eight quarters behind an answer, so nobody has to take it on trust. */
function Proof({ of, at }: { of: Money; at: number }) {
  const layout = useCallback<Layout>((w, h, put, count) => {
    const most = Math.max(...YEAR.map((q) => amount(q, of))), each = Math.floor(count / YEAR.length), step = w / YEAR.length;
    YEAR.forEach((q, k) => {
      const part = amount(q, of) / most, n = Math.round(each * part);
      for (let j = 0; j < n; j++) { const [a, b] = dice(k * each + j); put(k * each + j, k * step + 3 + a * (step - 8), h - b * part * h, k === at ? 1 : 0, k === at ? 0.6 + 0.4 * b : 0.3 + 0.3 * b); }
    });
  }, [of, at]);
  return (
    <figure className="gx-proof"><Plot layout={layout} grains={4400} />
      <figcaption>{YEAR.map((q, k) => <span key={q.label} className={k === at ? "is-on" : undefined}>{q.label}</span>)}</figcaption></figure>
  );
}

function CopyAnswer({ text }: { text: string }) {
  const [note, setNote] = useState("Copy");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setNote("Copied"); } catch { setNote("Copy blocked"); }
    setTimeout(() => setNote("Copy"), 1600);
  };
  return <button type="button" className="gx-copy" aria-live="polite" onClick={copy}><Glyph name={note === "Copied" ? "checkmark" : "square-stack"} size={15} />{note}</button>;
}

/** The files the answers come from. Point at one to look inside, or take it away. */
function Sources({ files, onRemove }: { files: Money[]; onRemove: (of: Money) => void }) {
  const [open, setOpen] = useState<Money | null>(null);
  const shown = SOURCES.find((s) => s.of === open && files.includes(s.of));
  return (
    <div className="gx-sources" onPointerLeave={() => setOpen(null)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null); }} onKeyDown={(e) => { if (e.key === "Escape") setOpen(null); }}>
      {shown && (
        <div className="gx-peek" id="gx-peek" key={shown.of}><div>
          <h4>{shown.file}</h4><p>CSV<i />{shown.size}<i />12 quarters</p>
          <section><p className="gx-by"><Glyph name="sparkle" size={14} />In short</p><p>{shown.about}</p><Proof of={shown.of} at={7} /></section>
        </div></div>
      )}
      <ul className="gx-tabs" aria-label="Sources">{SOURCES.filter((s) => files.includes(s.of)).map((s) => (
        <li key={s.of} className="gx-tab" data-open={open === s.of} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(s.of); }}>
          <button type="button" aria-expanded={open === s.of} aria-controls="gx-peek" onClick={() => setOpen(s.of)} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setOpen(s.of); }}><Bubble icon={s.icon} size={22} />{s.file}</button>
          <button type="button" aria-label={`Remove ${s.file}`} onClick={() => { setOpen(null); onRemove(s.of); }}><Glyph name="xmark" size={12} /></button>
        </li>
      ))}</ul>
    </div>
  );
}

/** A chat over your own files. It shows each step while it thinks, then folds them away behind the answer. */
export function AssistantCard({ accent }: { accent?: string }) {
  const [box, seen] = useSeen<HTMLDivElement>();
  const [turns, setTurns] = useState<Turn[]>(() => [begin(0, ASK[0])]);
  const [draft, setDraft] = useState("");
  const [mode, setMode] = useState<(typeof MODES)[number]>("Deep");
  const [files, setFiles] = useState<Money[]>(SOURCES.map((s) => s.of));
  const log = useRef<HTMLDivElement>(null);
  const last = turns[turns.length - 1];
  const length = last ? last.answer.text.split(" ").length : 0;
  const busy = !!last && last.words < length;
  const patch = (id: number, change: Partial<Turn>) => setTurns((all) => all.map((t) => (t.id === id ? { ...t, ...change } : t)));

  useEffect(() => {
    if (!seen || !last || !busy) return;
    const think = last.step < last.steps.length, next = think ? { step: last.step + 1 } : { words: last.words + 1 };
    const id = setTimeout(() => setTurns((all) => all.map((t) => (t.id === last.id ? { ...t, ...next } : t))), think ? 1250 : 46);
    return () => clearTimeout(id);
  }, [seen, last, busy]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" }); }, [turns.length, last?.step, busy]);

  const ask = (text: string) => { if (text.trim() && !busy) { setTurns((all) => [...all, begin((last?.id ?? 0) + 1, text.trim(), mode === "Deep", files)]); setDraft(""); } };
  const stop = () => { if (last) setTurns((all) => all.map((t) => (t.id === last.id ? { ...t, step: t.steps.length, answer: { text: t.answer.text.split(" ").slice(0, t.words).join(" ") || "Stopped.", figures: [] }, words: Math.max(1, t.words) } : t))); };
  const missing = SOURCES.find((s) => !files.includes(s.of));
  const left = ASK.filter((q) => !turns.some((t) => t.ask === q));
  const hints = left.length > 0 && <div className="gx-hints">{left.map((q) => <button key={q} type="button" onClick={() => ask(q)}>{q}</button>)}</div>;
  return (
    <Card title="Assistant" subtitle={files.length ? `Reads ${files.length} ${files.length === 1 ? "file" : "files"}` : "Has nothing to read"} icon="dune" busy={busy} accent={accent}
      control={turns.length > 0 && <IconButton label="Clear the chat" icon="arrow-counterclockwise" onClick={() => setTurns([])} />}>
      <div ref={box} className="gx-well gx-chat">
        <div ref={log} role="log" aria-label="Conversation" tabIndex={0}>
          {!last && <div className="gx-blank"><Bubble size={44} /><p>What would you like to know?</p>{hints}</div>}
          {turns.map((t) => {
            const thinking = t.step < t.steps.length, words = t.answer.text.split(" "), done = t.words >= words.length;
            return (
              <div key={t.id} className="gx-turn">
                <p className="gx-ask">{t.ask}</p>
                {thinking ? (
                  <><p className="gx-heading"><Bubble size={26} busy />Thinking</p>
                    <Branch items={t.steps.slice(0, t.step + 1).map((s, i) => ({ icon: s.icon, text: s.say, chips: s.chips, now: i === t.step }))} /></>
                ) : (
                  <>
                    <button type="button" className="gx-thought" aria-expanded={t.open} onClick={() => patch(t.id, { open: !t.open })}><Bubble size={26} />{t.steps.length > 1 ? "Thought for 4 seconds" : "Thought for a second"}<Glyph name="chevron-down" size={14} /></button>
                    {t.open && <Branch items={t.steps.map((s) => ({ icon: s.icon, text: s.say, chips: s.chips }))} />}
                    <p className="gx-answer">{words.slice(0, t.words).map((w, i) => <span key={i}>{w} </span>)}</p>
                    {done && t.answer.figures.length > 0 && <dl className="gx-figures">{t.answer.figures.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>}
                    {done && t.answer.chart && t.answer.chart.at >= 0 && <Proof {...t.answer.chart} />}
                    {done && <CopyAnswer text={t.answer.text} />}
                    {done && t === last && hints}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <form className="gx-compose" onSubmit={(e: FormEvent) => { e.preventDefault(); ask(draft); }}>
        <Sources files={files} onRemove={(of) => setFiles((all) => all.filter((x) => x !== of))} />
        <div className="gx-halo gx-box" data-spin={busy ? "fast" : undefined}>
          <input type="text" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask about your numbers" aria-label="Your question" autoComplete="off" />
          <div className="gx-tools">
            <button type="button" className="gx-add" disabled={!missing} aria-label={missing ? `Add ${missing.file}` : "Every file is added"} title={missing ? `Add ${missing.file}` : "Every file is added"} onClick={() => { if (missing) setFiles((all) => [...all, missing.of]); }}><Glyph name="plus" size={17} /></button>
            <Segmented label="Thinking" options={MODES} value={mode} onChange={setMode} />
            {busy ? <button type="button" className="gx-round" aria-label="Stop" onClick={stop}><Glyph name="stop" size={17} /></button> : <button type="submit" className="gx-round" data-on={!!draft.trim()} aria-label="Send"><Glyph name="arrow-up" size={18} /></button>}
          </div>
        </div>
      </form>
    </Card>
  );
}
