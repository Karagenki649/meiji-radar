import type { DashboardData, FundRecord } from "../types";
import { median } from "../lib/statistics";
import { monthlyReturns, premiumSeriesByCode } from "./series";

export const SNAPSHOT_AS_OF = "2026-07-04";
export const SNAPSHOT_LABEL = "最后核验快照 · 2026-07-04（静态样例，非实时）";

export function createDashboardData(records: ReadonlyArray<FundRecord>): DashboardData {
  const valuesFor = (category: FundRecord["category"]) =>
    records.filter((fund) => fund.category === category).map((fund) => fund.oneYearReturn);

  return {
    snapshot: {
      asOf: SNAPSHOT_AS_OF,
      generatedAt: "2026-07-04T09:00:00+08:00",
      label: SNAPSHOT_LABEL,
      isSnapshot: true,
      isSample: true,
      // A bundled demonstration snapshot must never imply live-data freshness.
      health: "stale"
    },
    stats: {
      nasdaqOneYearMedian: median(valuesFor("nasdaq_passive")),
      sp500OneYearMedian: median(valuesFor("sp500_passive")),
      activeOneYearMedian: median(valuesFor("us_active")),
      monitoredCount: records.length,
      purchasableCount: records.filter(
        (fund) => fund.purchaseStatus === "open" || fund.purchaseStatus === "limited"
      ).length,
      limitedCount: records.filter((fund) => fund.purchaseStatus === "limited").length,
      etfPremiumMedian: median(
        records
          .filter((fund) => fund.category === "on_exchange_etf")
          .map((fund) => fund.premiumRate)
      )
    },
    monthlyReturns,
    premiumSeriesByCode
  };
}

