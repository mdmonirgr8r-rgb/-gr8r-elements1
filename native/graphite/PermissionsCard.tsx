/**
 * Permissions, native. Each app opens an action sheet with three choices, which fits a narrow screen
 * better than three small buttons per row and gives each choice a full-width target.
 */
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { ActionSheetIOS, Alert, Platform, Text, View } from "react-native";
import { Avatar, Card, Divider, Row, Tag, Well } from "./kit";
import { SPACE, TYPE, useGraphite, type Tone } from "./theme";

type Rule = "Allow" | "Ask" | "Off";
export interface Connector { id: string; name: string; does: string; tone: Tone; rule: Rule }
const SAMPLE: Connector[] = [
  { id: "mail", name: "Mail", does: "Read and draft emails", tone: "blue", rule: "Ask" },
  { id: "cal", name: "Calendar", does: "See and book meetings", tone: "teal", rule: "Allow" },
  { id: "drive", name: "Drive", does: "Read shared files", tone: "amber", rule: "Allow" },
  { id: "pay", name: "Payments", does: "Send invoices and refunds", tone: "violet", rule: "Ask" },
  { id: "crm", name: "CRM", does: "Update deals and contacts", tone: "coral", rule: "Off" },
];
const RULES: Rule[] = ["Allow", "Ask", "Off"];
const ABOUT: Record<Rule, string> = { Allow: "Acts on its own", Ask: "Asks you each time", Off: "Cannot use it" };

/** Opens the platform's own picker: an action sheet on iOS, a dialog on Android. */
function choose(title: string, onPick: (r: Rule) => void) {
  const labels = RULES.map((r) => `${r}: ${ABOUT[r].toLowerCase()}`);
  if (Platform.OS === "ios") ActionSheetIOS.showActionSheetWithOptions({ title, options: [...labels, "Cancel"], cancelButtonIndex: 3 }, (i) => i < 3 && onPick(RULES[i]));
  else Alert.alert(title, undefined, [...RULES.map((r, i) => ({ text: labels[i], onPress: () => onPick(r) })), { text: "Cancel", style: "cancel" as const }]);
}

export function PermissionsCard({ connectors = SAMPLE, onChange }: { connectors?: Connector[]; onChange?: (id: string, rule: Rule) => void }) {
  const g = useGraphite();
  const [list, setList] = useState(connectors);
  const set = (id: string, rule: Rule) => { setList((l) => l.map((c) => (c.id === id ? { ...c, rule } : c))); onChange?.(id, rule); };
  const asks = list.filter((c) => c.rule === "Ask").length, off = list.filter((c) => c.rule === "Off").length;
  return (
    <Card title="Permissions" icon="key" subtitle={`${list.length - off} apps on, ${asks} ask before acting`}>
      <Well>
        {list.map((c, i) => (
          <View key={c.id}>
            {i > 0 && <Divider />}
            <Row label={`${c.name}: ${ABOUT[c.rule]}. Change`} title={c.name} note={c.does} onPress={() => choose(`What may the agent do in ${c.name}?`, (r) => set(c.id, r))}
              lead={<Avatar text={c.name[0]} tone={c.rule === "Off" ? "sand" : c.tone} />}
              end={<View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}><Text style={{ color: c.rule === "Off" ? g.mute : g.ink, fontSize: TYPE.footnote }}>{c.rule}</Text><Feather name="chevron-right" size={16} color={g.mute} /></View>} />
          </View>
        ))}
      </Well>
      <View style={{ flexDirection: "row", alignItems: "center", gap: SPACE(2), paddingHorizontal: SPACE(2) }}>
        <Text style={{ flex: 1, color: g.mute, fontSize: TYPE.footnote }}>Ask means the agent shows you each action first.</Text>
        {asks > 0 && <Tag tone="amber">{`${asks} ask first`}</Tag>}
      </View>
    </Card>
  );
}
