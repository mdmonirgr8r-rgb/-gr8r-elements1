"use client";

import { useCallback, useState, type CSSProperties } from "react";
import { Bubble, Card, Glyph, Plot, hue } from "./kit";
import type { IconName } from "./icons";
import { QUARTERS } from "./model";
import { clamp, dice, type Layout, type Tone } from "./sand";

const THEMES = ["Light", "Dark", "Auto"] as const;
type Theme = (typeof THEMES)[number];
/** Mix keeps violet for buttons and uses every colour in the sand. */
const COLORS: { name: string; tone: Tone }[] = [{ name: "Blue", tone: 6 }, { name: "Violet", tone: 3 }, { name: "Teal", tone: 4 }, { name: "Amber", tone: 2 }, { name: "Coral", tone: 5 }, { name: "Mix", tone: 3 }];
export interface Appearance { theme: Theme; color: string; text: number; corners: number; sand: number; still: boolean }
const DEFAULT: Appearance = { theme: "Auto", color: "Violet", text: 100, corners: 100, sand: 70, still: false };
const SLIDERS: { key: "text" | "corners" | "sand"; label: string; icon: IconName; min: number; max: number }[] = [
  { key: "text", label: "Text size", icon: "text-format", min: 80, max: 130 },
  { key: "corners", label: "Corners", icon: "crop", min: 0, max: 130 },
  { key: "sand", label: "Sand", icon: "mountain", min: 10, max: 100 },
];

/** Appearance settings that change the card itself as you go. Listen with `onChange` to apply them to your app. */
export function AppearanceCard({ onChange }: { onChange?: (next: Appearance) => void }) {
  const [now, setNow] = useState(DEFAULT);
  const save = (next: Appearance) => { setNow(next); onChange?.(next); };
  const set = (part: Partial<Appearance>) => save({ ...now, ...part });
  const { tone } = COLORS.find((c) => c.name === now.color) ?? COLORS[0];
  const mix = now.color === "Mix", { theme } = now;
  const changed = JSON.stringify(now) !== JSON.stringify(DEFAULT);
  const layout = useCallback<Layout>((w, h, put, count) => {
    const step = w / QUARTERS.length, each = Math.floor(count / QUARTERS.length), most = QUARTERS[QUARTERS.length - 1].revenue;
    QUARTERS.forEach((q, k) => {
      const part = q.revenue / most, last = k === QUARTERS.length - 1, n = Math.round((each * part * now.sand) / 100);
      for (let j = 0; j < n; j++) { const i = k * each + j, [a, b] = dice(i); put(i, k * step + 3 + a * (step - 8), h - b * part * h, mix ? ([2, 5, 3, 6, 4] as Tone[])[k % 5] : last ? tone : 0, mix || last ? 0.6 + 0.4 * b : 0.28 + 0.34 * b); }
    });
  }, [tone, mix, now.sand]);
  return (
    <div className="gx-scheme" data-scheme={theme === "Auto" ? undefined : theme.toLowerCase()} style={{ colorScheme: theme === "Auto" ? undefined : theme.toLowerCase(), "--gx-round": now.corners / 100, ...hue(tone) } as CSSProperties}>
      <Card title="Appearance" subtitle={changed ? "Your own look" : "Changes show right away"} icon="sliders" accent={`var(--gx-t${tone})`}
        control={changed && <button type="button" className="gx-textbtn" onClick={() => save(DEFAULT)}>Reset</button>}>
        <div className="gx-well gx-view" role="img" aria-label="A small chat in your colours" style={{ fontSize: `${(15 * now.text) / 100}px` }}>
          <p className="gx-ask">How did we do?</p>
          <p className="gx-heading"><Bubble size={26} tone={tone} />Your best quarter yet, up 24%.</p>
          <Plot key={String(now.still)} layout={layout} grains={9000} still={now.still} />
          <div>Ask anything<i><Glyph name="arrow-up" size={16} /></i></div>
        </div>
        <div className="gx-plate gx-prefs">
          <fieldset aria-label="Theme" className="gx-themes">{THEMES.map((t) => (
            <label key={t}><input type="radio" name="gx-theme" checked={t === theme} onChange={() => set({ theme: t })} /><i data-look={t} aria-hidden><u /><u /></i>{t}</label>
          ))}</fieldset>
          <div><Glyph name="palette" /><span>Accent</span><fieldset aria-label="Accent colour" className="gx-dots">{COLORS.map((c) => (
            <label key={c.name} data-mix={c.name === "Mix"} style={hue(c.tone)} title={c.name}><input type="radio" name="gx-accent" aria-label={c.name} checked={c.name === now.color} onChange={() => set({ color: c.name })} /><Bubble size={24} text="" /></label>
          ))}</fieldset></div>
          {SLIDERS.map(({ key, label, icon, min, max }) => (
            <label key={key}><Glyph name={icon} /><span>{label}</span>
              <input type="range" className="gx-slide" min={min} max={max} step={5} value={now[key]} aria-valuetext={`${now[key]}%`} onChange={(e) => set({ [key]: Number(e.target.value) })} style={{ "--at": `${clamp((now[key] - min) / (max - min)) * 100}%` } as CSSProperties} /><output>{now[key]}%</output></label>
          ))}
          <label><Glyph name="pause" /><span>Keep still</span><input type="checkbox" role="switch" className="gx-switch" checked={now.still} onChange={(e) => set({ still: e.target.checked })} /></label>
        </div>
      </Card>
    </div>
  );
}
