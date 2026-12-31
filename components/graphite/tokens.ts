/**
 * Graphite design tokens: the one place that says which fonts, sizes, weights, colours and corners the cards may use.
 * graphite.css reads them as CSS variables; scripts/check-graphite.mjs fails the build when a card steps outside them.
 * A theme changes only what a brand should change: accent, font, corners and light or dark. Everything else stays fixed,
 * so every card keeps the same rhythm next to every other card.
 */
import type { CSSProperties } from "react";

/** Every text size the cards use, in px. */
export const TYPE_SCALE = [11, 12, 13, 14, 15, 16, 19, 22, 24, 26, 32, 36, 40, 42] as const;
/** Every font weight the cards use. */
export const WEIGHTS = [400, 500, 600] as const;
/** Corner radius of a card at round 1, in px. Inner parts scale with it. */
export const RADIUS = 25;
/** The card surfaces an accent has to stand out on. */
export const SURFACE = { light: "#f6f6f7", dark: "#252526" } as const;
/** The accent when a theme sets none. */
export const ACCENT = { light: "#4059f2", dark: "#5c95ff" } as const;
/** The six data tones beside the accent. Fixed, so charts read the same in every brand. */
export const TONES = {
  sand: { light: "#8b8b97", dark: "#a3a3a6" },
  amber: { light: "#e58a0c", dark: "#cf7d18" },
  violet: { light: "#7a56f5", dark: "#8b6cf0" },
  teal: { light: "#10a187", dark: "#14a58c" },
  coral: { light: "#ee5240", dark: "#e8574a" },
  blue: { light: "#2f78f6", dark: "#3f82f0" },
} as const;

export const FONTS = {
  geist: { name: "Geist", stack: 'var(--font-geist-sans, "Geist")', google: "" },
  inter: { name: "Inter", stack: '"Inter"', google: "Inter:wght@400;500;600" },
  manrope: { name: "Manrope", stack: '"Manrope"', google: "Manrope:wght@400;500;600" },
  dmsans: { name: "DM Sans", stack: '"DM Sans"', google: "DM+Sans:wght@400;500;600" },
  plexsans: { name: "IBM Plex Sans", stack: '"IBM Plex Sans"', google: "IBM+Plex+Sans:wght@400;500;600" },
  system: { name: "System", stack: "system-ui", google: "" },
} as const;
export type FontId = keyof typeof FONTS;

export interface Theme {
  name: string;
  scheme: "auto" | "light" | "dark";
  /** A hex colour, or null for the Graphite blue. */
  accent: string | null;
  font: FontId;
  /** 0 is square, 1 is the Graphite corner, 1.6 is very round. */
  round: number;
}
export const DEFAULT_THEME: Theme = { name: "Graphite", scheme: "auto", accent: null, font: "geist", round: 1 };

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
export const luma = (h: string) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const [x, y] = [luma(a), luma(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (a: string, b: string, t: number) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
export const isHex = (s: unknown): s is string => typeof s === "string" && /^#[0-9a-f]{6}$/i.test(s);

/**
 * One brand colour becomes an accent for both schemes, each at least 3 to 1 against its card, the WCAG level for
 * controls and large text. A colour that is too light for the light card is darkened, and the other way round.
 */
export function accentPair(hex: string): { light: string; dark: string } {
  const fit = (bg: string, toward: string) => { let c = hex.toLowerCase(); for (let t = 0.08; contrast(c, bg) < 3 && t <= 1; t += 0.08) c = mix(hex, toward, t); return c; };
  return { light: fit(SURFACE.light, "#000000"), dark: fit(SURFACE.dark, "#ffffff") };
}

/** The CSS variables a theme sets on any parent of the cards. */
export function themeStyle(t: Theme): CSSProperties {
  const s: Record<string, string | number> = { "--gx-font": FONTS[t.font].stack, "--gx-round": Math.min(1.6, Math.max(0, t.round)) };
  if (t.accent && isHex(t.accent)) { const p = accentPair(t.accent); s["--gx-brand"] = `light-dark(${p.light}, ${p.dark})`; }
  if (t.scheme !== "auto") s.colorScheme = t.scheme;
  return s as CSSProperties;
}
export const fontHref = (f: FontId) => (FONTS[f].google ? `https://fonts.googleapis.com/css2?family=${FONTS[f].google}&display=swap` : "");

const sat = (h: string) => { const v = rgb(h); return Math.max(...v) - Math.min(...v); };
const hex6 = (c: string) => { c = c.trim().toLowerCase(); const s = /^#([0-9a-f]{3})$/.exec(c); if (s) return "#" + [...s[1]].map((x) => x + x).join(""); const l = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/.exec(c); if (l) return "#" + l[1]; const r = /^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(c); return r ? "#" + r.slice(1, 4).map((x) => Math.min(255, +x).toString(16).padStart(2, "0")).join("") : null; };

/**
 * Reads a brand out of design tokens in any common shape: W3C design tokens, Figma or Tokens Studio exports, Style
 * Dictionary, CSS custom properties, or the plain text a design tool's MCP server returns. Names with brand, primary
 * or accent win; otherwise the most vivid colour does. A font is used when it is one of FONTS.
 */
export function parseTokens(text: string): { theme: Partial<Theme>; found: string[] } {
  const pairs: [string, string][] = [];
  const walk = (v: unknown, path: string) => {
    if (typeof v === "string" || typeof v === "number") pairs.push([path, String(v)]);
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  };
  try { walk(JSON.parse(text), ""); } catch { /* Not JSON: read name and value pairs from the text. */ }
  for (const m of text.matchAll(/["']?([\w./ -]{1,80}?)["']?\s*[:=]\s*["']?([^"',;\n}]{1,120})/g)) pairs.push([m[1].trim(), m[2].trim()]);
  const theme: Partial<Theme> = {}, found: string[] = [];
  const colors = pairs.flatMap(([k, v]) => { const c = hex6(v); return c ? [{ k: k.toLowerCase(), c }] : []; });
  const named = colors.find((x) => /brand|primary|accent/.test(x.k) && sat(x.c) > 40) ?? colors.filter((x) => sat(x.c) > 60).sort((a, b) => sat(b.c) - sat(a.c))[0];
  if (named) { theme.accent = named.c; found.push("Accent"); }
  const fams = pairs.filter(([k]) => /font|family|typeface/i.test(k)).map(([, v]) => v.split(",")[0].replace(/["']/g, "").trim().toLowerCase());
  const font = (Object.keys(FONTS) as FontId[]).find((id) => fams.some((f) => f === FONTS[id].name.toLowerCase()));
  if (font) { theme.font = font; found.push("Font"); }
  const rad = pairs.find(([k, v]) => /radius|corner|round/i.test(k) && /^\d+(\.\d+)?(px|rem)?$/.test(v));
  if (rad) { const n = parseFloat(rad[1]) * (rad[1].endsWith("rem") ? 16 : 1); theme.round = Math.round(Math.min(1.6, n / 12) * 20) / 20; found.push("Corners"); }
  return { theme, found };
}
