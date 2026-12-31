"use client";

import { useEffect, useState } from "react";
import { Act, Bars, Card, Tag, useSeen } from "./kit";
import { seeded } from "./sand";

const LINES = ["Sure, I can move the call with Dana.", "Thursday at three is free for both of you.", "Should I send her a new invite?", "Done. I also added the notes from last week."];
const BARS = 36;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** A live voice call with the agent: its voice as sand, the words as they are said, and controls a thumb can reach. The voice is simulated. */
export function VoiceCard({ accent }: { accent?: string }) {
  const [box, seen] = useSeen<HTMLDivElement>();
  const [live, setLive] = useState(true);
  const [muted, setMuted] = useState(false);
  const [t, setT] = useState(0);
  const [wave, setWave] = useState(() => Array.from({ length: BARS }, () => 2));
  const talking = live && Math.floor(t / 3) % 2 === 0, line = LINES[Math.floor(t / 6) % LINES.length];
  useEffect(() => {
    if (!seen || !live) return;
    const id = setInterval(() => setT((v) => v + 1), 1000);
    return () => clearInterval(id);
  }, [seen, live]);
  useEffect(() => {
    if (!seen || !live) { setWave((w) => w.map(() => 2)); return; }
    let k = 0;
    const id = setInterval(() => {
      const r = seeded(++k + t * 7);
      // A voice is louder in the middle of a word: shape the noise with a soft hump.
      setWave(Array.from({ length: BARS }, (_, i) => (talking ? 3 + r() * 26 * Math.sin((i / (BARS - 1)) * Math.PI) ** 0.6 : 2 + r() * 3)));
    }, 160);
    return () => clearInterval(id);
  }, [seen, live, talking, t]);
  return (
    <Card title="Voice" subtitle={live ? `With Ada, ${clock(t)}` : `Call ended after ${clock(t)}`} icon="voice-wave" busy={live && talking} accent={accent}
      control={live ? <Tag tone={talking ? 1 : 4}>{talking ? "Ada is speaking" : "Listening"}</Tag> : <Tag>Ended</Tag>}>
      <div ref={box} className="gx-well gx-voice">
        <Bars values={wave} mirror max={30} height={150} grains={5200} fill={0.5} lit={talking ? Array.from({ length: BARS }, (_, i) => i) : []} />
        <p className="gx-caption" aria-live="polite">{live ? (talking ? line : muted ? "You are muted" : "Go ahead, Ada is listening") : "Call ended. The notes are in your inbox."}</p>
      </div>
      <div className="gx-callbar">
        <Act icon={muted ? "microphone-off" : "microphone"} label={muted ? "Unmute" : "Mute"} onClick={() => setMuted(!muted)} disabled={!live} />
        <Act icon="volume" label="Speaker" disabled={!live} />
        {live ? <button type="button" className="gx-act gx-hangup" onClick={() => setLive(false)}><span>End call</span></button>
          : <Act solid icon="phone" onClick={() => { setT(0); setLive(true); }}>Call again</Act>}
      </div>
    </Card>
  );
}
