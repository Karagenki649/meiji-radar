import { describe, expect, it } from "vitest";
import { dashboardData, fundRecords, groupFundShares } from "./index";

describe("bundled static snapshot", () => {
  it("covers every V1 category and labels itself as a non-live snapshot", () => {
    expect(new Set(fundRecords.map((fund) => fund.category))).toEqual(
      new Set(["nasdaq_passive", "sp500_passive", "us_active", "on_exchange_etf"])
    );
    expect(fundRecords.every((fund) => fund.isSnapshot)).toBe(true);
    expect(dashboardData.snapshot).toMatchObject({
      asOf: "2026-07-04",
      isSnapshot: true,
      isSample: true,
      health: "stale"
    });
    expect(dashboardData.snapshot.label).toContain("非实时");
  });

  it("contains grouped A/C/USD/LOF shares", () => {
    const group = groupFundShares(fundRecords).find((item) => item.parentId === "nasdaq-efund");
    expect(group?.shareClasses).toEqual(["A/LOF", "C/LOF", "美元现汇A/LOF"]);
  });

  it("keeps purchase fields off ETFs and does not infer open from general notices", () => {
    expect(
      fundRecords
        .filter((fund) => fund.category === "on_exchange_etf")
        .every((fund) => fund.purchaseStatus === null && fund.evidenceType === null)
    ).toBe(true);
    expect(fundRecords.find((fund) => fund.code === "003718")).toMatchObject({
      purchaseStatus: "unknown",
      evidenceType: "general_notice",
      verificationExpired: true
    });
  });

  it("derives dashboard counts and 30-day premium series from records", () => {
    expect(dashboardData.stats.monitoredCount).toBe(fundRecords.length);
    expect(dashboardData.stats.purchasableCount).toBe(
      fundRecords.filter(
        (fund) => fund.purchaseStatus === "open" || fund.purchaseStatus === "limited"
      ).length
    );
    expect(dashboardData.premiumSeriesByCode["513100"]).toHaveLength(30);
    expect(dashboardData.monthlyReturns).toHaveLength(12);
  });
});
