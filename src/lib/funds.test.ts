import { describe, expect, it } from "vitest";
import type { FundRecord } from "../types";
import { filterAndSortFunds, groupFundShares, sortFunds } from "./funds";

function fund(overrides: Partial<FundRecord>): FundRecord {
  return {
    id: "one",
    code: "000001",
    parentId: "parent",
    parentName: "测试母基金",
    name: "纳指测试 A",
    shareClass: "A",
    currency: "CNY",
    category: "nasdaq_passive",
    benchmark: "纳斯达克100",
    tags: ["被动", "A类"],
    annualFee: 0.8,
    assetSizeCny100m: 2,
    ytdReturn: 8,
    oneYearReturn: 12,
    previousDayReturn: -1,
    navDate: "2026-07-03",
    trackingError: 1.1,
    premiumRate: null,
    dataSourceLabel: "test data source",
    dataSourceUrl: "https://example.com/data",
    purchaseStatus: "open",
    purchaseLimitCny: null,
    evidenceType: "manual_alipay_check",
    evidenceLabel: "test",
    evidenceUrl: null,
    verifiedAt: "2026-07-03",
    verificationExpired: false,
    purchaseNote: null,
    snapshotDate: "2026-07-04",
    isSnapshot: true,
    ...overrides
  };
}

describe("groupFundShares", () => {
  it("groups A/C/USD/LOF shares by parent and sums known sizes", () => {
    const records = [
      fund({ id: "a", shareClass: "A/LOF", assetSizeCny100m: 2 }),
      fund({ id: "c", code: "000002", shareClass: "C/LOF", assetSizeCny100m: 3 }),
      fund({ id: "usd", code: "000003", shareClass: "美元现汇A/LOF", currency: "USD", assetSizeCny100m: null })
    ];

    const [group] = groupFundShares(records);
    expect(group.funds).toHaveLength(3);
    expect(group.shareClasses).toEqual(["A/LOF", "C/LOF", "美元现汇A/LOF"]);
    expect(group.assetSizeCny100m).toBe(5);
  });
});

describe("fund filtering and sorting", () => {
  const records = [
    fund({ id: "known-low", code: "2", oneYearReturn: 8, purchaseStatus: "open" }),
    fund({ id: "unknown", code: "3", oneYearReturn: null, purchaseStatus: "unknown" }),
    fund({
      id: "known-high",
      code: "1",
      name: "全球科技成长",
      category: "us_active",
      tags: ["主动", "科技"],
      oneYearReturn: 20,
      purchaseStatus: "limited",
      purchaseLimitCny: 100
    })
  ];

  it("always puts null values last", () => {
    expect(sortFunds(records, "oneYearReturn", "asc").map((item) => item.id)).toEqual([
      "known-low",
      "known-high",
      "unknown"
    ]);
    expect(sortFunds(records, "oneYearReturn", "desc").map((item) => item.id)).toEqual([
      "known-high",
      "known-low",
      "unknown"
    ]);
  });

  it("combines search, category, status, tags and sort options", () => {
    expect(
      filterAndSortFunds(records, {
        query: "科 技",
        categories: ["us_active"],
        statuses: ["limited"],
        tags: ["科技"],
        sortBy: "code",
        sortDirection: "asc"
      }).map((item) => item.id)
    ).toEqual(["known-high"]);
  });
});
