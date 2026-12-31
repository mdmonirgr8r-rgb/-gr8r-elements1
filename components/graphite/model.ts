import { clamp, lerp } from "./sand";

/** Sample valuation: value per share at 7–11% discount rate, half-point steps, 3% growth. */
const TABLE = { Low: [115, 107, 98, 90, 82, 76, 71, 66, 61], Base: [153, 140, 128, 118, 109, 101, 94, 88, 82], High: [178, 161, 147, 136, 127, 119, 112, 105, 99] };
export const CASES = ["Low", "Base", "High"] as const;
export type Case = (typeof CASES)[number];
export const TODAY = 100;

export function valueAt(which: Case, rate: number, growth = 3): number {
  const row = TABLE[which];
  const p = clamp((rate - 7) * 2, 0, 7.9999), i = Math.floor(p);
  return lerp(row[i], row[i + 1], p - i) * ((rate - 3) / (rate - growth));
}

export const usd = (v: number, digits = 0) => `$${v.toFixed(digits)}`;
export const signed = (v: number, digits = 0) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(digits)}%`;
export const gain = (value: number) => (value / TODAY - 1) * 100;

export interface Quarter { label: string; revenue: number; gross: number; cash: number }
/** Sample accounts in $M. Eight quarters are shown; the four before them are there to compare with. */
export const QUARTERS: Quarter[] = [
  ["Q1 ’24", 412, 206, 48], ["Q2 ’24", 448, 226, 61], ["Q3 ’24", 476, 243, 72], ["Q4 ’24", 561, 283, 118],
  ["Q1 ’25", 508, 262, 74], ["Q2 ’25", 547, 285, 92], ["Q3 ’25", 589, 309, 108], ["Q4 ’25", 702, 366, 171],
  ["Q1 ’26", 641, 340, 122], ["Q2 ’26", 688, 367, 141], ["Q3 ’26", 735, 395, 159], ["Q4 ’26", 868, 469, 226],
].map(([label, revenue, gross, cash]) => ({ label, revenue, gross, cash }) as Quarter);
