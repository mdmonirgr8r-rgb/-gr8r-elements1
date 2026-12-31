/**
 * Runs, native. One bar per run; tap one and its steps open in a bottom sheet, the phone way to show detail
 * without leaving the screen. A failed run says why and offers to run again.
 */
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Card, Segmented, Tag, Well, tap } from "./kit";
import { SPACE, TYPE, tint, useGraphite } from "./theme";

export interface Run { day: string; steps: number[]; failed?: { step: number; why: string } }
const STEPS = ["Filings", "Prices", "Value", "Report"];
const SAMPLE: Run[] = Array.from({ length: 20 }, (_, i) => ({
  day: `${3 + i + (i > 12 ? 2 : 0)} December`,
  steps: [2.2 + (i % 3) * 0.2, 1.6 + (i % 4) * 0.15, 3.1 + (i % 5) * 0.2, 2 + (i % 2) * 0.3],
  ...(i === 5 ? { failed: { step: 2, why: "A price feed timed out." } } : i === 18 ? { failed: { step: 0, why: "The filing was locked by its owner." } } : {}),
}));

export function RunsCard({ runs = SAMPLE, onRunAgain }: { runs?: Run[]; onRunAgain?: (r: Run) => void }) {
  const g = useGraphite(), insets = useSafeAreaInsets();
  const [show, setShow] = useState<"All" | "Failed">("All");
  const [open, setOpen] = useState<Run | null>(null);
  const len = (r: Run) => (r.failed ? r.steps.slice(0, r.failed.step).reduce((a, b) => a + b, 0) + 1.4 : r.steps.reduce((a, b) => a + b, 0));
  const max = Math.max(...runs.map(len)), list = runs.filter((r) => show === "All" || r.failed);
  const usual = runs.filter((r) => !r.failed).reduce((s, r) => s + len(r), 0) / runs.filter((r) => !r.failed).length;
  return (
    <Card title="Runs" icon="list" subtitle={`${runs.filter((r) => !r.failed).length} of ${runs.length} went through`} control={<Segmented label="Show" options={["All", "Failed"] as const} value={show} onChange={setShow} />}>
      <Well style={{ paddingVertical: SPACE(4) }}>
        <View style={st.cols}>
          {list.map((r) => (
            <Pressable key={r.day} accessibilityRole="button" accessibilityLabel={`${r.day}, ${r.failed ? "failed" : `${len(r).toFixed(1)} seconds`}`} hitSlop={{ top: 8, bottom: 8 }}
              onPress={() => { tap(); setOpen(r); }} style={st.col}>
              <View style={{ height: `${(len(r) / max) * 100}%`, borderRadius: 4, backgroundColor: r.failed ? g.tone("coral") : tint(g.tone("sand"), 0.5) }} />
            </Pressable>
          ))}
        </View>
        <View style={[st.between, { paddingHorizontal: SPACE(4), marginTop: SPACE(2) }]}>
          <Text style={{ color: g.mute, fontSize: TYPE.caption }}>{list[0]?.day}</Text>
          <Text style={{ color: g.mute, fontSize: TYPE.caption }}>{list[list.length - 1]?.day}</Text>
        </View>
      </Well>

      <Modal visible={!!open} transparent animationType="slide" onRequestClose={() => setOpen(null)}>
        <Pressable accessibilityLabel="Close" style={st.scrim} onPress={() => setOpen(null)} />
        {open && (
          <View style={[st.sheet, { backgroundColor: g.card, paddingBottom: insets.bottom + SPACE(4) }]}>
            <View style={[st.grabber, { backgroundColor: g.rule }]} />
            <View style={st.between}>
              <View>
                <Text accessibilityRole="header" style={{ color: g.ink, fontSize: TYPE.title, fontWeight: "500" }}>{open.day}</Text>
                <Text style={{ color: g.mute, fontSize: TYPE.footnote }}>{open.failed ? `Stopped at ${STEPS[open.failed.step]}` : `Took ${len(open).toFixed(1)}s, usual is ${usual.toFixed(1)}s`}</Text>
              </View>
              {open.failed ? <Tag tone="coral" icon="x">Failed</Tag> : <Tag tone="teal" icon="check">Passed</Tag>}
            </View>
            <ScrollView style={{ marginTop: SPACE(4) }}>
              {STEPS.map((name, i) => {
                const bad = open.failed?.step === i, skipped = !!open.failed && i > open.failed.step;
                return (
                  <View key={name} style={st.step}>
                    <Feather name={bad ? "x-circle" : skipped ? "minus-circle" : "check-circle"} size={20} color={bad ? g.tone("coral") : skipped ? g.mute : g.tone("teal")} />
                    <Text style={{ flex: 1, color: skipped ? g.mute : g.ink, fontSize: TYPE.body }}>{name}</Text>
                    <Text style={{ color: g.mute, fontSize: TYPE.footnote, fontVariant: ["tabular-nums"] }}>{bad ? "1.4s" : skipped ? "Skipped" : `${open.steps[i].toFixed(1)}s`}</Text>
                  </View>
                );
              })}
            </ScrollView>
            {open.failed && (
              <View style={[st.why, { backgroundColor: tint(g.tone("coral"), 0.12) }]}>
                <Text style={{ color: g.ink, fontSize: TYPE.body, fontWeight: "500" }}>{STEPS[open.failed.step]} did not finish</Text>
                <Text style={{ color: g.mute, fontSize: TYPE.footnote }}>{open.failed.why} The steps after it were skipped.</Text>
              </View>
            )}
            {open.failed && <Button solid icon="refresh-cw" onPress={() => { onRunAgain?.(open); setOpen(null); }}>Run again</Button>}
          </View>
        )}
      </Modal>
    </Card>
  );
}

const st = StyleSheet.create({
  cols: { flexDirection: "row", alignItems: "flex-end", gap: 4, height: 140, paddingHorizontal: SPACE(4) },
  col: { flex: 1, height: "100%", justifyContent: "flex-end" },
  between: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: SPACE(5), gap: SPACE(3), maxHeight: "75%" },
  grabber: { alignSelf: "center", width: 36, height: 5, borderRadius: 3, marginBottom: SPACE(2) },
  step: { flexDirection: "row", alignItems: "center", gap: SPACE(3), minHeight: 48 },
  why: { borderRadius: 14, padding: SPACE(4), gap: 2 },
});
