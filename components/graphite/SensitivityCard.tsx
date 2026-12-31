"use client";

import { useCallback, useState, type KeyboardEvent } from "react";
import { Card, Chip, Plot, Segmented, usePour } from "./kit";
import { CASES, gain, signed, usd, valueAt, type Case } from "./model";
import { clamp, dice, type Layout } from "./sand";

const RATES = [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11];
const GROWTH = [4, 3.5, 3, 2.5, 2];
const C = RATES.length, R = GROWTH.length;

/** Two assumptions in one table. More sand in a cell means a share is worth more. */
export function SensitivityCard({ accent }: { accent?: string }) {
  const [which, setWhich] = useState<Case>("Base");
  const [[r, c], setCell] = useState([2, 4]);
  const [pour, again] = usePour();
  const value = valueAt(which, RATES[c], GROWTH[r]);
  const layout = useCallback<Layout>((w, h, put, count) => {
    const cw = w / C, ch = h / R;
    let i = 0;
    GROWTH.forEach((g, y) => RATES.forEach((rate, x) => {
      const heat = clamp((valueAt(which, rate, g) - 50) / 170);
      const n = Math.round((cw - 6) * (ch - 6) * (0.025 + 0.3 * heat));
      const on = y === r && x === c, near = y === r || x === c;
      for (let k = 0; k < n && i < count; k++, i++) {
        const [a, b] = dice(i);
        put(i, x * cw + 3 + a * (cw - 7), y * ch + 3 + b * (ch - 7), true, on ? 1 : near ? 0.62 : 0.34);
      }
    }));
  }, [which, r, c]);
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const to = { ArrowLeft: [r, c - 1], ArrowRight: [r, c + 1], ArrowUp: [r - 1, c], ArrowDown: [r + 1, c] }[e.key];
    if (!to) return;
    e.preventDefault();
    const next: [number, number] = [clamp(to[0], 0, R - 1), clamp(to[1], 0, C - 1)];
    setCell(next);
    e.currentTarget.querySelectorAll("button")[next[0] * C + next[1]]?.focus();
  };
  return (
    <Card title="Sensitivity" subtitle="Growth down, discount rate across" icon="square-grid" accent={accent} onPour={again}
      control={<Segmented label="Case" options={CASES} value={which} onChange={setWhich} />}>
      <div className="gx-well gx-chart gx-heat">
        <Plot layout={layout} grains={11000} pour={pour}>
          {GROWTH.map((g, y) => <div key={g} className={y === r ? "gx-y is-on" : "gx-y"} aria-hidden style={{ top: `${((y + 0.5) / R) * 100}%` }}><span>{g.toFixed(1)}%</span></div>)}
          <div className="gx-cells" role="group" aria-label="Value per share. Use the arrow keys to move." onKeyDown={key} style={{ gridTemplateColumns: `repeat(${C}, minmax(0, 1fr))` }}>
            {GROWTH.map((g, y) => RATES.map((rate, x) => (
              <button key={`${g}-${rate}`} type="button" tabIndex={y === r && x === c ? 0 : -1} aria-pressed={y === r && x === c} aria-label={`${rate}% rate, ${g}% growth: ${usd(valueAt(which, rate, g))}`}
                onClick={() => setCell([y, x])} onPointerEnter={(e) => { if (e.pointerType === "mouse") setCell([y, x]); }}>{valueAt(which, rate, g).toFixed(0)}</button>
            )))}
          </div>
        </Plot>
        <div className="gx-xlabels" aria-hidden style={{ gridTemplateColumns: `repeat(${C}, minmax(0, 1fr))` }}>{RATES.map((v, x) => <span key={v} className={x === c ? "is-on" : undefined}>{v}%</span>)}</div>
      </div>
      <p className="gx-say">At <Chip>{RATES[c].toFixed(1)}%</Chip> with <Chip>{GROWTH[r].toFixed(1)}%</Chip> growth, a share is worth <Chip lit>{usd(value)}</Chip>, <Chip>{signed(gain(value))}</Chip> against today.</p>
    </Card>
  );
}
