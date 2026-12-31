"use client";

import { useState } from "react";
import { Bubble, Card, Tag } from "./kit";
import type { IconName } from "./icons";
import type { Tone } from "./sand";

type Rule = "Allow" | "Ask" | "Off";
/** An app the agent can reach, and what it does there. */
export interface Connector { id: string; name: string; does: string; icon: IconName; tone: Tone; rule: Rule }
const SAMPLE: Connector[] = [
  { id: "mail", name: "Mail", does: "Read and draft emails", icon: "mail", tone: 6, rule: "Ask" },
  { id: "cal", name: "Calendar", does: "See and book meetings", icon: "calendar", tone: 4, rule: "Allow" },
  { id: "drive", name: "Drive", does: "Read shared files", icon: "folder-open", tone: 2, rule: "Allow" },
  { id: "pay", name: "Payments", does: "Send invoices and refunds", icon: "credit-card", tone: 3, rule: "Ask" },
  { id: "crm", name: "CRM", does: "Update deals and contacts", icon: "users", tone: 5, rule: "Off" },
];
const RULES: Rule[] = ["Allow", "Ask", "Off"];

/** Which apps the agent may use, and whether it asks first. One control per app, three clear choices. */
export function PermissionsCard({ connectors = SAMPLE, onChange, accent }: { connectors?: Connector[]; onChange?: (id: string, rule: Rule) => void; accent?: string }) {
  const [list, setList] = useState(connectors);
  const set = (id: string, rule: Rule) => { setList((l) => l.map((c) => (c.id === id ? { ...c, rule } : c))); onChange?.(id, rule); };
  const asks = list.filter((c) => c.rule === "Ask").length, off = list.filter((c) => c.rule === "Off").length;
  return (
    <Card title="Permissions" subtitle={`${list.length - off} apps on, ${asks} ask before acting`} icon="key" accent={accent}>
      <ul className="gx-well gx-list gx-perms" aria-label="Apps">{list.map((c) => (
        <li key={c.id} className="gx-row" data-off={c.rule === "Off"}>
          <div>
            <Bubble icon={c.icon} tone={c.tone} size={32} off={c.rule === "Off"} />
            <span className="gx-row-text"><b>{c.name}</b><small>{c.does}</small></span>
            <span className="gx-rule" role="radiogroup" aria-label={`${c.name}: what the agent may do`}>{RULES.map((r) => (
              <button key={r} type="button" role="radio" aria-checked={c.rule === r} onClick={() => set(c.id, r)}>{r}</button>
            ))}</span>
          </div>
        </li>
      ))}</ul>
      <div className="gx-acts"><span>Ask means the agent shows you each action first.</span>{asks > 0 && <Tag tone={2}>{asks} ask first</Tag>}</div>
    </Card>
  );
}
