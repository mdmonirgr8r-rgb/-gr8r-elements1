/**
 * Memory, native. Swipe a memory left to forget it, the gesture people already use in Mail and Messages,
 * with an undo bar for five seconds. Screen readers get a Forget action on each row instead of the swipe.
 */
import { Feather } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { Button, Card, Divider, Row, Segmented, Toggle, Well, tap } from "./kit";
import { SPACE, TYPE, useGraphite } from "./theme";

export interface Memory { id: string; text: string; kind: "Work" | "Personal"; from: string; icon: keyof typeof Feather.glyphMap }
const SAMPLE: Memory[] = [
  { id: "m1", text: "Prefers short answers with the number first", kind: "Work", from: "From a chat, 3 December", icon: "message-circle" },
  { id: "m2", text: "Reports go to the finance team on Mondays", kind: "Work", from: "From your calendar", icon: "calendar" },
  { id: "m3", text: "Works in euros, not dollars", kind: "Work", from: "From a chat, 28 November", icon: "dollar-sign" },
  { id: "m4", text: "Is learning Spanish", kind: "Personal", from: "From a chat, 19 November", icon: "globe" },
];

export function MemoryCard({ memories = SAMPLE, onForget }: { memories?: Memory[]; onForget?: (m: Memory) => void }) {
  const g = useGraphite();
  const [list, setList] = useState(memories);
  const [show, setShow] = useState<"All" | "Work" | "Personal">("All");
  const [gone, setGone] = useState<{ m: Memory; at: number } | null>(null);
  const [on, setOn] = useState(true);
  useEffect(() => { if (!gone) return; const id = setTimeout(() => { onForget?.(gone.m); setGone(null); }, 5000); return () => clearTimeout(id); }, [gone, onForget]);
  const forget = (m: Memory) => { tap(); setGone({ m, at: list.indexOf(m) }); setList((l) => l.filter((x) => x.id !== m.id)); };
  const shown = list.filter((m) => show === "All" || m.kind === show);
  return (
    <Card title="Memory" icon="cpu" subtitle={on ? `${list.length} things the agent keeps about you` : "Paused, nothing new is kept"} control={<Segmented label="Show" options={["All", "Work", "Personal"] as const} value={show} onChange={setShow} />}>
      <Well style={{ opacity: on ? 1 : 0.55 }}>
        {shown.map((m, i) => (
          <View key={m.id}>
            {i > 0 && <Divider />}
            <Swipeable overshootRight={false} onSwipeableOpen={() => forget(m)}
              renderRightActions={() => <View style={{ width: 96, alignItems: "center", justifyContent: "center", backgroundColor: g.tone("coral") }}><Feather name="trash-2" size={20} color="#fff" /></View>}>
              <View accessible accessibilityLabel={`${m.text}. ${m.from}`} accessibilityActions={[{ name: "forget", label: "Forget" }]} onAccessibilityAction={() => forget(m)} style={{ backgroundColor: g.well }}>
                <Row title={m.text} note={m.from} lead={<View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: g.field, alignItems: "center", justifyContent: "center" }}><Feather name={m.icon} size={16} color={g.ink} /></View>} />
              </View>
            </Swipeable>
          </View>
        ))}
        {!shown.length && <Text style={{ color: g.mute, textAlign: "center", padding: SPACE(8), fontSize: TYPE.body }}>Nothing kept here yet.</Text>}
      </Well>
      {gone && (
        <View accessibilityLiveRegion="polite" style={{ flexDirection: "row", alignItems: "center", gap: SPACE(3), padding: SPACE(3), paddingLeft: SPACE(4), borderRadius: 14, backgroundColor: g.ink }}>
          <Text numberOfLines={1} style={{ flex: 1, color: g.onInk, fontSize: TYPE.footnote }}>Forgot “{gone.m.text}”</Text>
          <Pressable accessibilityRole="button" hitSlop={10} onPress={() => { tap(); setList((l) => [...l.slice(0, gone.at), gone.m, ...l.slice(gone.at)]); setGone(null); }}>
            <Text style={{ color: g.onInk, fontSize: TYPE.footnote, fontWeight: "600" }}>Undo</Text>
          </Pressable>
        </View>
      )}
      <View style={{ flexDirection: "row", alignItems: "center", gap: SPACE(3), paddingHorizontal: SPACE(2) }}>
        <Toggle value={on} onChange={setOn} label="Keep memories" />
        <Text style={{ flex: 1, color: g.mute, fontSize: TYPE.footnote }}>{on ? "Memory is on" : "Memory is paused"}</Text>
        <Button icon="trash-2" disabled={!list.length} onPress={() => setList([])}>Forget all</Button>
      </View>
    </Card>
  );
}
