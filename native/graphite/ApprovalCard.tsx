/**
 * Approval, native. The agent lines up payments; you untick any you do not want and press and hold to pay.
 * Hold-to-confirm is the phone pattern for money: it cannot be set off by a stray tap, and haptics mark each stage.
 */
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { Avatar, Bars, Button, Card, Divider, Tag, Well, tap } from "./kit";
import { HIT, SPACE, TYPE, useGraphite, type Tone } from "./theme";

export interface Payment { id: string; to: string; amount: number; due: string; tone: Tone; history: number[]; flag?: string }
const SAMPLE: Payment[] = [
  { id: "hp", to: "Harbor Print", amount: 1850, due: "Due today", tone: "sand", history: [1380, 1420, 1400, 1450, 1420, 1850], flag: "$430 more than last time" },
  { id: "ns", to: "Northwind Studio", amount: 4200, due: "Due tomorrow", tone: "blue", history: [4200, 4200, 4200, 4200, 4200, 4200] },
  { id: "lh", to: "Lumen Hosting", amount: 960, due: "Due Friday", tone: "teal", history: [910, 930, 940, 950, 955, 960] },
];
const HOLD = 1200;
const money = (n: number) => `$${n.toLocaleString("en-US")}`;

export function ApprovalCard({ payments = SAMPLE, balance = 18600, onApprove }: { payments?: Payment[]; balance?: number; onApprove?: (ids: string[]) => Promise<void> }) {
  const g = useGraphite();
  const [paying, setPaying] = useState(() => payments.filter((p) => !p.flag).map((p) => p.id));
  const [open, setOpen] = useState(payments.find((p) => p.flag)?.id ?? payments[0].id);
  const [state, setState] = useState<"ready" | "holding" | "sent">("ready");
  const fill = useRef(new Animated.Value(0)).current;
  const total = payments.filter((p) => paying.includes(p.id)).reduce((s, p) => s + p.amount, 0), shown = payments.find((p) => p.id === open)!;

  const start = () => {
    if (!paying.length || state === "sent") return;
    setState("holding"); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.timing(fill, { toValue: 1, duration: HOLD, useNativeDriver: false }).start(({ finished }) => {
      if (!finished) return;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setState("sent"); AccessibilityInfo.announceForAccessibility(`Sent ${money(total)}`); onApprove?.(paying);
    });
  };
  const stop = () => { if (state !== "holding") return; fill.stopAnimation(); Animated.timing(fill, { toValue: 0, duration: 200, useNativeDriver: false }).start(); setState("ready"); };
  useEffect(() => () => fill.stopAnimation(), [fill]);

  return (
    <Card title="Approval" icon="shield" subtitle={state === "sent" ? `Sent ${money(total)}, undo for 30 seconds` : `${payments.filter((p) => p.flag).length} held back for you to check`}>
      <Well>
        {payments.map((p, i) => {
          const on = paying.includes(p.id);
          return (
            <View key={p.id}>
              {i > 0 && <Divider />}
              <View style={[st.pay, open === p.id && { backgroundColor: g.field }]}>
                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on, disabled: state === "sent" }} accessibilityLabel={`Pay ${p.to}`} hitSlop={10} disabled={state === "sent"}
                  onPress={() => { tap(); setPaying((x) => (on ? x.filter((y) => y !== p.id) : [...x, p.id])); }}
                  style={[st.tick, { borderColor: on ? g.accent : g.rule, backgroundColor: on ? g.accent : "transparent" }]}>
                  {on && <Feather name="check" size={14} color="#fff" />}
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={`${p.to}, ${money(p.amount)}, show details`} onPress={() => { tap(); setOpen(p.id); }} style={st.payBody}>
                  <Avatar text={p.to.split(" ").map((w) => w[0]).join("")} tone={p.tone} />
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={{ color: g.ink, fontSize: TYPE.body, fontWeight: "500" }}>{p.to}</Text>
                    <Text style={{ color: p.flag ? g.tone("coral") : g.mute, fontSize: TYPE.footnote }}>{p.flag ? "Check first" : p.due}</Text>
                  </View>
                  <Text style={{ color: on ? g.ink : g.mute, fontSize: TYPE.body, fontWeight: "500", textDecorationLine: on ? "none" : "line-through", fontVariant: ["tabular-nums"] }}>{money(p.amount)}</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </Well>

      <Well style={{ paddingVertical: SPACE(3), gap: SPACE(2) }}>
        <View style={st.between}>
          <Text style={{ color: g.mute, fontSize: TYPE.footnote }}>Last six payments to {shown.to}</Text>
          {shown.flag ? <Tag tone="coral" icon="flag">Higher</Tag> : <Tag tone="teal" icon="check">Usual</Tag>}
        </View>
        <Bars values={shown.history} lit={[5]} tone={() => (shown.flag ? "coral" : "accent")} height={88} />
        {shown.flag && <Text style={{ color: g.tone("coral"), fontSize: TYPE.footnote, paddingHorizontal: SPACE(4) }}>{shown.flag}</Text>}
      </Well>

      <View style={st.footer}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: g.mute, fontSize: TYPE.footnote }}>{state === "sent" ? "Paid" : `Paying ${paying.length} of ${payments.length}`}</Text>
          <Text style={{ color: g.ink, fontSize: TYPE.title, fontWeight: "500", fontVariant: ["tabular-nums"] }}>{money(total)}</Text>
          <Text style={{ color: g.mute, fontSize: TYPE.caption }}>{money(balance - total)} left after</Text>
        </View>
        {state === "sent"
          ? <Button icon="rotate-ccw" onPress={() => { fill.setValue(0); setState("ready"); }}>Undo</Button>
          : (
            <Pressable accessibilityRole="button" accessibilityLabel={`Press and hold to pay ${money(total)}`} accessibilityHint="Hold for about a second" accessibilityActions={[{ name: "activate" }]}
              onAccessibilityAction={start} disabled={!paying.length} onPressIn={start} onPressOut={stop} style={[st.hold, { backgroundColor: g.ink, opacity: paying.length ? 1 : 0.4 }]}>
              <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: g.accent, width: fill.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }) }]} />
              <Text style={{ color: g.onInk, fontSize: TYPE.body, fontWeight: "500" }}>{!paying.length ? "Tick a payment" : state === "holding" ? "Keep holding" : "Hold to pay"}</Text>
            </Pressable>
          )}
      </View>
    </Card>
  );
}

const st = StyleSheet.create({
  pay: { flexDirection: "row", alignItems: "center", paddingLeft: SPACE(4) },
  tick: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  payBody: { flex: 1, flexDirection: "row", alignItems: "center", gap: SPACE(3), minHeight: 60, paddingHorizontal: SPACE(3) },
  between: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: SPACE(4) },
  footer: { flexDirection: "row", alignItems: "center", gap: SPACE(3), padding: SPACE(2) },
  hold: { height: HIT + 8, minWidth: 168, paddingHorizontal: SPACE(5), borderRadius: 26, alignItems: "center", justifyContent: "center", overflow: "hidden" },
});
