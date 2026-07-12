import type { MonthlyReturnPoint, PremiumPoint } from "../types";

/** Static chart samples aligned to the 2026-07-04 verification snapshot. */
export const monthlyReturns: MonthlyReturnPoint[] = [
  { month: "2025-08", nasdaq100: 1.6, sp500: 1.9 },
  { month: "2025-09", nasdaq100: 5.4, sp500: 3.5 },
  { month: "2025-10", nasdaq100: 4.7, sp500: 2.3 },
  { month: "2025-11", nasdaq100: -1.5, sp500: -0.7 },
  { month: "2025-12", nasdaq100: 0.8, sp500: 1.2 },
  { month: "2026-01", nasdaq100: 3.9, sp500: 2.6 },
  { month: "2026-02", nasdaq100: -2.3, sp500: -1.1 },
  { month: "2026-03", nasdaq100: 2.8, sp500: 1.7 },
  { month: "2026-04", nasdaq100: 6.2, sp500: 3.8 },
  { month: "2026-05", nasdaq100: 4.1, sp500: 2.9 },
  { month: "2026-06", nasdaq100: 3.5, sp500: 2.2 },
  { month: "2026-07", nasdaq100: 0.9, sp500: 0.5 }
];

function isoDateFromOffset(offset: number): string {
  const date = new Date(Date.UTC(2026, 5, 5 + offset));
  return date.toISOString().slice(0, 10);
}

function createStaticPremiumSeries(
  base: number,
  amplitude: number,
  phase: number
): PremiumPoint[] {
  return Array.from({ length: 30 }, (_, index) => ({
    date: isoDateFromOffset(index),
    premiumRate: Number(
      (base + Math.sin((index + phase) * 0.76) * amplitude + (index % 6) * 0.035).toFixed(2)
    )
  }));
}

export const premiumSeriesByCode: Record<string, PremiumPoint[]> = {
  "513100": createStaticPremiumSeries(4.42, 1.16, 0),
  "513110": createStaticPremiumSeries(3.08, 0.88, 2),
  "159941": createStaticPremiumSeries(3.92, 1.03, 4),
  "513300": createStaticPremiumSeries(3.36, 0.91, 1),
  "513500": createStaticPremiumSeries(4.02, 0.96, 3),
  "159612": createStaticPremiumSeries(4.15, 0.82, 5),
  "513650": createStaticPremiumSeries(2.84, 0.72, 6)
};

