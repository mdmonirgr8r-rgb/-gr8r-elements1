/**
 * The building blocks every native Graphite card uses.
 * Mobile rules: targets are at least 44 pt, feedback is a press state plus a light haptic,
 * toggles are the system Switch, and text follows the user's Dynamic Type setting.
 */
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { useEffect, useRef, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Pressable, StyleSheet, Switch, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { HIT, SPACE, TYPE, tint, useGraphite, type Tone } from "./theme";

export type IconName = keyof typeof Feather.glyphMap;
export const tap = () => Haptics.selectionAsync();

/** The card shell: a header with icon, title and an optional control, then the body. */
export function Card({ title, subtitle, icon, control, children }: { title: string; subtitle?: string; icon: IconName; control?: ReactNode; children: ReactNode }) {
  const g = useGraphite();
  return (
    <View style={[s.card, { backgroundColor: g.card, borderRadius: g.radius(24) }]}>
      <View style={s.head}>
        <View style={[s.badge, { backgroundColor: g.accent }]}><Feather name={icon} size={18} color="#fff" /></View>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={[s.title, { color: g.ink }]}>{title}</Text>
          {subtitle ? <Text style={[s.sub, { color: g.mute }]}>{subtitle}</Text> : null}
        </View>
        {control}
      </View>
      <View style={{ gap: SPACE(2) }}>{children}</View>
    </View>
  );
}

/** An inset surface inside a card. */
export function Well({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const g = useGraphite();
  return <View style={[{ backgroundColor: g.well, borderRadius: g.radius(16), overflow: "hidden" }, style]}>{children}</View>;
}

/** A list row. Pass onPress to make the whole row one target. */
export function Row({ lead, title, note, end, onPress, selected, label }: { lead?: ReactNode; title: string; note?: string; end?: ReactNode; onPress?: () => void; selected?: boolean; label?: string }) {
  const g = useGraphite();
  const body = (
    <>
      {lead}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text numberOfLines={1} style={[s.rowTitle, { color: g.ink }]}>{title}</Text>
        {note ? <Text numberOfLines={1} style={[s.note, { color: g.mute }]}>{note}</Text> : null}
      </View>
      {end}
    </>
  );
  if (!onPress) return <View style={s.row}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [s.row, { backgroundColor: pressed || selected ? g.field : "transparent" }]}>
      {body}
    </Pressable>
  );
}

export function Divider() { const g = useGraphite(); return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: g.rule, marginLeft: SPACE(4) }} />; }

/** A short status in a tinted capsule. */
export function Tag({ tone = "sand", icon, children }: { tone?: Tone; icon?: IconName; children: string }) {
  const g = useGraphite(), c = g.tone(tone);
  return (
    <View style={[s.tag, { backgroundColor: tint(c, 0.15) }]}>
      {icon ? <Feather name={icon} size={12} color={c} /> : null}
      <Text style={{ color: c, fontSize: TYPE.caption, fontWeight: "500" }}>{children}</Text>
    </View>
  );
}

/** The iOS-style segmented control: one choice of a few. */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  const g = useGraphite();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[s.seg, { backgroundColor: g.field }]}>
      {options.map((o) => (
        <Pressable key={o} accessibilityRole="radio" accessibilityState={{ checked: o === value }} hitSlop={6} onPress={() => { tap(); onChange(o); }}
          style={[s.segItem, o === value && { backgroundColor: g.well, shadowOpacity: 0.12 }]}>
          <Text style={{ color: o === value ? g.ink : g.mute, fontSize: TYPE.footnote, fontWeight: o === value ? "500" : "400" }}>{o}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** A button. Solid for the one main action on a card. */
export function Button({ children, onPress, solid, icon, disabled, label }: { children?: string; onPress?: () => void; solid?: boolean; icon?: IconName; disabled?: boolean; label?: string }) {
  const g = useGraphite(), fg = solid ? g.onInk : g.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label ?? children} accessibilityState={{ disabled }} disabled={disabled} onPress={() => { tap(); onPress?.(); }}
      style={({ pressed }) => [s.button, { backgroundColor: solid ? g.ink : g.field, opacity: disabled ? 0.4 : pressed ? 0.75 : 1, paddingHorizontal: children ? SPACE(4) : 0, width: children ? undefined : HIT }]}>
      {icon ? <Feather name={icon} size={16} color={fg} /> : null}
      {children ? <Text style={{ color: fg, fontSize: TYPE.body, fontWeight: "500" }}>{children}</Text> : null}
    </Pressable>
  );
}

/** The system switch, tinted with the accent. */
export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const g = useGraphite();
  return <Switch accessibilityLabel={label} value={value} onValueChange={(v) => { tap(); onChange(v); }} trackColor={{ true: g.accent, false: g.rule }} ios_backgroundColor={g.rule} />;
}

/** Bars that grow into place. On phones sand would cost battery, so bars are solid and settle once. */
export function Bars({ values, lit = [], tone, height = 96 }: { values: number[]; lit?: number[]; tone?: (i: number) => Tone; height?: number }) {
  const g = useGraphite(), max = Math.max(...values, 1), grow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((still) => (still ? grow.setValue(1) : Animated.spring(grow, { toValue: 1, useNativeDriver: true, bounciness: 4 }).start()));
  }, [grow, values]);
  return (
    <View accessible accessibilityLabel={`Chart of ${values.length} values, highest ${max}`} style={[s.bars, { height }]}>
      {values.map((v, i) => (
        <Animated.View key={i} style={{ flex: 1, height: `${(v / max) * 100}%`, borderRadius: 4, backgroundColor: lit.includes(i) ? g.tone(tone?.(i) ?? "accent") : tint(g.tone(tone?.(i) ?? "sand"), 0.45), transform: [{ scaleY: grow }], transformOrigin: "bottom" }} />
      ))}
    </View>
  );
}

/** A round avatar with initials. */
export function Avatar({ text, tone = "accent", size = 32 }: { text: string; tone?: Tone; size?: number }) {
  const g = useGraphite();
  return <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center", backgroundColor: g.tone(tone) }}><Text style={{ color: "#fff", fontSize: size * 0.38, fontWeight: "600" }}>{text}</Text></View>;
}

const s = StyleSheet.create({
  card: { padding: SPACE(2), gap: SPACE(2) },
  head: { flexDirection: "row", alignItems: "center", gap: SPACE(3), padding: SPACE(2), minHeight: HIT + 8 },
  badge: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  title: { fontSize: TYPE.callout, fontWeight: "500" },
  sub: { fontSize: TYPE.footnote, marginTop: 1 },
  row: { flexDirection: "row", alignItems: "center", gap: SPACE(3), minHeight: 56, paddingHorizontal: SPACE(4), paddingVertical: SPACE(2) },
  rowTitle: { fontSize: TYPE.body, fontWeight: "500" },
  note: { fontSize: TYPE.footnote, marginTop: 1 },
  tag: { flexDirection: "row", alignItems: "center", gap: 4, height: 24, paddingHorizontal: 9, borderRadius: 12 },
  seg: { flexDirection: "row", borderRadius: 9, padding: 2 },
  segItem: { minHeight: 32, paddingHorizontal: 12, borderRadius: 7, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOpacity: 0, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: SPACE(2), height: HIT, borderRadius: HIT / 2 },
  bars: { flexDirection: "row", alignItems: "flex-end", gap: 4, paddingHorizontal: SPACE(4) },
});
