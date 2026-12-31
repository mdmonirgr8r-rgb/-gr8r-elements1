"use client";

import { useState } from "react";
import { Card, Segmented, Tag } from "./kit";

/** Scores out of 100 for each skill, for the live version and the one being tested. */
const SKILLS: [string, number, number][] = [["Answers correctly", 86, 91], ["Uses the right tool", 78, 84], ["Follows the rules", 95, 93], ["Stays on topic", 90, 92], ["Cites sources", 71, 83]];
const VS = ["Compare", "New only"] as const;

/** How a new version of the agent scores against the live one, skill by skill, on the same 400 test chats. A drop is called out before you ship. */
export function EvalsCard({ skills = SKILLS, accent }: { skills?: [string, number, number][]; accent?: string }) {
  const [vs, setVs] = useState<(typeof VS)[number]>("Compare");
  const drops = skills.filter(([, a, b]) => b < a);
  const avg = (k: 1 | 2) => Math.round(skills.reduce((s, x) => s + x[k], 0) / skills.length);
  return (
    <Card title="Eval scores" subtitle={`Version 14 against live version 13, 400 test chats`} icon="gauge" accent={accent}
      control={<Segmented label="Show" options={VS} value={vs} onChange={setVs} />}>
      <div className="gx-well gx-sec gx-evals">
        <p className="gx-big"><span className="gx-num">{avg(2)}</span><span>average, up {avg(2) - avg(1)} points</span></p>
        <ul>{skills.map(([name, a, b]) => (
          <li key={name} data-drop={b < a}>
            <span>{name}</span>
            <div className="gx-track" aria-hidden>{vs === "Compare" && <i className="gx-was" style={{ left: `${a}%` }} />}<b style={{ width: `${b}%` }} /></div>
            <em>{b}<small data-up={b >= a}>{b >= a ? `+${b - a}` : b - a}</small></em>
          </li>
        ))}</ul>
        {vs === "Compare" && <p className="gx-key"><span><i className="gx-was" />Version 13</span><span><i />Version 14</span></p>}
      </div>
      <div className="gx-acts"><span>{drops.length ? `${drops[0][0]} fell by ${drops[0][1] - drops[0][2]}. Check before you ship.` : "No skill got worse."}</span>{drops.length ? <Tag tone={2}>{drops.length} drop</Tag> : <Tag tone={4} icon="check">Safe to ship</Tag>}</div>
    </Card>
  );
}
