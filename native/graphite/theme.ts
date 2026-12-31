/**
 * Graphite for React Native: the same tokens as the web cards, as plain values.
 * No CSS. Colours come in light and dark pairs and are picked with the system colour scheme.
 */
import { createContext, useContext } from "react";
import { useColorScheme } from "react-native";

export const TONES = {
  sand: { light: "#8b8b97", dark: "#a3a3a6" },
  amber: { light: "#e58a0c", dark: "#cf7d18" },
  violet: { light: "#7a56f5", dark: "#8b6cf0" },
  teal: { light: "#10a187", dark: "#14a58c" },
  coral: { light: "#ee5240", dark: "#e8574a" },
  blue: { light: "#2f78f6", dark: "#3f82f0" },
} as const;
export type Tone = keyof typeof TONES | "accent";

const SURFACES = {
  light: { screen: "#f2f2f4", card: "#f6f6f7", well: "#ffffff", field: "#f5f5f7", rule: "#ececf0", ink: "#1d1d1f", mute: "#6e6e78", onInk: "#ffffff" },
  dark: { screen: "#111112", card: "#252526", well: "#1b1b1c", field: "#212122", rule: "#303032", ink: "#f5f5f7", mute: "#98989f", onInk: "#161618" },
};

/** Text sizes in points, matched to the web type scale. */
export const TYPE = { caption: 12, footnote: 13, body: 15, callout: 16, title: 19, large: 32 } as const;
/** Spacing on a 4 pt grid. */
export const SPACE = (n: number) => n * 4;
/** Smallest comfortable touch target. */
export const HIT = 44;

export interface Brand { accent?: { light: string; dark: string }; round?: number; font?: string }
const BrandContext = createContext<Brand>({});
export const BrandProvider = BrandContext.Provider;

/** Everything a card needs to paint itself in the current scheme. */
export function useGraphite() {
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  const brand = useContext(BrandContext), s = SURFACES[scheme];
  const accent = (brand.accent ?? { light: "#4059f2", dark: "#5c95ff" })[scheme];
  const tone = (t: Tone) => (t === "accent" ? accent : TONES[t][scheme]);
  const radius = (base: number) => Math.round(base * (brand.round ?? 1));
  return { scheme, ...s, accent, tone, radius, font: brand.font };
}
export type Graphite = ReturnType<typeof useGraphite>;

/** A colour at some opacity, for tinted fills: tint("#ee5240", 0.15). */
export const tint = (hex: string, alpha: number) => hex + Math.round(alpha * 255).toString(16).padStart(2, "0");
