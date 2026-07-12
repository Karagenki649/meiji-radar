import { describe, expect, it } from "vitest";
import type { AlipayManualCheck, ChannelNoticeEvent } from "../types";
import { isVerificationExpired, resolvePurchaseEvidence } from "./purchase";

const antNotice: ChannelNoticeEvent = {
  fundCode: "000001",
  publishedAt: "2026-07-01",
  effectiveFrom: "2026-07-01",
  effectiveTo: "2026-07-31",
  status: "open",
  dailyLimitCny: null,
  evidenceType: "ant_channel_notice",
  sourceLabel: "蚂蚁渠道公告",
  sourceUrl: "https://example.com/ant",
  notes: null
};

const manualCheck: AlipayManualCheck = {
  fundCode: "000001",
  checkedAt: "2026-07-03",
  status: "limited",
  dailyLimitCny: 100,
  evidenceType: "manual_alipay_check",
  sourceLabel: "人工核验",
  sourceUrl: null,
  checker: "reviewer",
  notes: "snapshot"
};

describe("isVerificationExpired", () => {
  it("expires only after the seventh full day", () => {
    expect(isVerificationExpired("2026-07-01", "2026-07-08")).toBe(false);
    expect(isVerificationExpired("2026-07-01", "2026-07-09")).toBe(true);
  });

  it("treats absent and invalid dates as expired", () => {
    expect(isVerificationExpired(null, "2026-07-04")).toBe(true);
    expect(isVerificationExpired("invalid", "2026-07-04")).toBe(true);
  });
});

describe("resolvePurchaseEvidence", () => {
  it("prefers a recent manual check to a channel notice", () => {
    const result = resolvePurchaseEvidence("000001", [antNotice], [manualCheck], "2026-07-04");
    expect(result).toMatchObject({
      status: "limited",
      dailyLimitCny: 100,
      evidenceType: "manual_alipay_check",
      expired: false
    });
  });

  it("uses an Ant notice only while its effective window is active", () => {
    expect(resolvePurchaseEvidence("000001", [antNotice], [], "2026-07-04")).toMatchObject({
      status: "open",
      evidenceType: "ant_channel_notice",
      expired: false
    });
    expect(resolvePurchaseEvidence("000001", [antNotice], [], "2026-08-01").status).toBe(
      "unknown"
    );
  });

  it("never infers current availability from a general distribution notice", () => {
    const result = resolvePurchaseEvidence(
      "000001",
      [{ ...antNotice, evidenceType: "general_notice" }],
      [],
      "2026-07-04"
    );
    expect(result.status).toBe("unknown");
    expect(result.note).toContain("当前状态待核验");
  });

  it("downgrades a stale manual check to unknown", () => {
    const result = resolvePurchaseEvidence(
      "000001",
      [],
      [{ ...manualCheck, checkedAt: "2026-06-20", status: "open", dailyLimitCny: null }],
      "2026-07-04"
    );
    expect(result).toMatchObject({
      status: "unknown",
      evidenceType: "manual_alipay_check",
      expired: true
    });
  });

  it("falls back to a currently effective Ant notice when a manual check is stale", () => {
    const result = resolvePurchaseEvidence(
      "000001",
      [antNotice],
      [{ ...manualCheck, checkedAt: "2026-06-20", status: "limited" }],
      "2026-07-04"
    );
    expect(result).toMatchObject({
      status: "open",
      evidenceType: "ant_channel_notice",
      expired: false
    });
  });
});
