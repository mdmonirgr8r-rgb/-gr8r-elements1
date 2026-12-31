"use client";

import { useEffect, useState } from "react";
import { Act, Bars, Bubble, Card, Glyph, Segmented } from "./kit";
import type { Tone } from "./sand";

/** A voice the agent can speak in. `shape` draws its sample as sand. */
export interface Voice { id: string; name: string; about: string; tone: Tone; shape: number[] }
const SAMPLE: Voice[] = [
  { id: "ada", name: "Ada", about: "Warm and steady", tone: 1, shape: [4, 9, 14, 11, 7, 12, 16, 10, 6, 9, 13, 8] },
  { id: "kai", name: "Kai", about: "Calm, low and slow", tone: 4, shape: [6, 8, 9, 10, 9, 8, 9, 11, 10, 8, 7, 6] },
  { id: "noor", name: "Noor", about: "Bright and quick", tone: 2, shape: [3, 12, 6, 15, 5, 13, 7, 16, 4, 11, 6, 9] },
  { id: "theo", name: "Theo", about: "Clear, like the news", tone: 3, shape: [8, 11, 9, 12, 10, 11, 9, 12, 10, 11, 9, 8] },
];
const SPEEDS = ["0.8×", "1×", "1.2×"] as const;

/** Pick the agent's voice. Play a sample, see its rhythm in sand, and set how fast it talks. Samples are simulated. */
export function VoicesCard({ voices = SAMPLE, onPick, accent }: { voices?: Voice[]; onPick?: (v: Voice) => void; accent?: string }) {
  const [pick, setPick] = useState(voices[0].id);
  const [playing, setPlaying] = useState<string | null>(null);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>("1×");
  useEffect(() => { if (!playing) return; const id = setTimeout(() => setPlaying(null), 2600); return () => clearTimeout(id); }, [playing]);
  const now = voices.find((v) => v.id === pick) ?? voices[0];
  return (
    <Card title="Voices" subtitle={`${now.name} at ${speed} speed`} icon="voice-wave" accent={accent}>
      <div className="gx-well gx-voices">
        <ul className="gx-list" role="radiogroup" aria-label="Voice">{voices.map((v) => (
          <li key={v.id} className="gx-row" data-on={v.id === pick}>
            <div>
              <button type="button" role="radio" aria-checked={v.id === pick} className="gx-pickrow" onClick={() => { setPick(v.id); onPick?.(v); }}>
                <Bubble text={v.name[0]} tone={v.tone} size={32} />
                <span className="gx-row-text"><b>{v.name}</b><small>{v.about}</small></span>
                {v.id === pick && <Glyph name="check" size={16} />}
              </button>
              <Act icon={playing === v.id ? "pause" : "play"} label={`${playing === v.id ? "Stop" : "Play"} ${v.name}`} onClick={() => setPlaying(playing === v.id ? null : v.id)} />
            </div>
          </li>
        ))}</ul>
        <div className="gx-sample" data-playing={playing === now.id || undefined}>
          <Bars values={playing === now.id ? now.shape : now.shape.map((v) => v * 0.45)} mirror max={18} height={64} grains={2600} fill={0.45} tone={() => now.tone} />
        </div>
      </div>
      <div className="gx-acts"><span>Speed</span><Segmented label="Speed" options={SPEEDS} value={speed} onChange={setSpeed} /></div>
    </Card>
  );
}
