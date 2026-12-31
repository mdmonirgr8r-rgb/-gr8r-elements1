/**
 * Reminders, native. Tap the circle to finish one; long-press a row for "Remind me later",
 * the context-menu pattern phones use for secondary actions.
 */
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { ActionSheetIOS, Alert, Platform, Pressable, Text, View } from "react-native";
import { Card, Divider, Tag, Well, tap } from "./kit";
import { SPACE, TYPE, useGraphite } from "./theme";

export interface Reminder { id: string; text: string; when: number; why: string }
const SAMPLE: Reminder[] = [
  { id: "a", text: "Send the January invoices", when: 25, why: "You said today in a chat" },
  { id: "b", text: "Reply to Dana about the yearly plan", when: 180, why: "She is waiting since Monday" },
  { id: "c", text: "Renew the domain", when: 4320, why: "Expires on 4 January" },
];
const LATER: [string, number][] = [["In 1 hour", 60], ["Tomorrow", 1440], ["Next week", 10080]];
const later = (m: number) => (m < 60 ? `In ${m} min` : m < 1440 ? `In ${Math.round(m / 60)} hours` : `In ${Math.round(m / 1440)} days`);

function pickLater(onPick: (m: number) => void) {
  if (Platform.OS === "ios") ActionSheetIOS.showActionSheetWithOptions({ title: "Remind me", options: [...LATER.map(([l]) => l), "Cancel"], cancelButtonIndex: LATER.length }, (i) => i < LATER.length && onPick(LATER[i][1]));
  else Alert.alert("Remind me", undefined, [...LATER.map(([l, m]) => ({ text: l, onPress: () => onPick(m) })), { text: "Cancel", style: "cancel" as const }]);
}

export function RemindersCard({ items = SAMPLE, onDone }: { items?: Reminder[]; onDone?: (r: Reminder) => void }) {
  const g = useGraphite();
  const [list, setList] = useState(items);
  const done = (r: Reminder) => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); setList((l) => l.filter((x) => x.id !== r.id)); onDone?.(r); };
  const snooze = (r: Reminder) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); pickLater((m) => setList((l) => l.map((x) => (x.id === r.id ? { ...x, when: x.when + m } : x)).sort((a, b) => a.when - b.when))); };
  return (
    <Card title="Reminders" icon="bell" subtitle={`${list.length} coming up`} control={list[0] && list[0].when < 60 ? <Tag tone="amber">{later(list[0].when)}</Tag> : undefined}>
      <Well>
        {list.map((r, i) => (
          <View key={r.id}>
            {i > 0 && <Divider />}
            <Pressable onLongPress={() => snooze(r)} delayLongPress={350} accessibilityActions={[{ name: "magicTap", label: "Done" }, { name: "later", label: "Remind me later" }]}
              onAccessibilityAction={(e) => (e.nativeEvent.actionName === "later" ? snooze(r) : done(r))}
              style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: SPACE(3), minHeight: 60, paddingHorizontal: SPACE(4), backgroundColor: pressed ? g.field : "transparent" })}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Mark done: ${r.text}`} hitSlop={12} onPress={() => { tap(); done(r); }}
                style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: g.rule, alignItems: "center", justifyContent: "center" }} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: g.ink, fontSize: TYPE.body, fontWeight: "500" }}>{r.text}</Text>
                <Text style={{ color: g.mute, fontSize: TYPE.footnote }}>{later(r.when)}, {r.why.toLowerCase()}</Text>
              </View>
            </Pressable>
          </View>
        ))}
        {!list.length && <View style={{ alignItems: "center", gap: SPACE(2), padding: SPACE(8) }}><Feather name="check-circle" size={22} color={g.tone("teal")} /><Text style={{ color: g.mute, fontSize: TYPE.body }}>All done</Text></View>}
      </Well>
      <Text style={{ color: g.mute, fontSize: TYPE.footnote, paddingHorizontal: SPACE(2) }}>Press and hold a reminder to move it later.</Text>
    </Card>
  );
}
