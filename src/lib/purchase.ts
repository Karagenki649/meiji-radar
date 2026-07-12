import type {
  AlipayManualCheck,
  ChannelNoticeEvent,
  ResolvedPurchaseEvidence
} from "../types";

const DAY_MS = 86_400_000;

function dateOnlyTimestamp(value: string): number {
  const timestamp = Date.parse(`${value.slice(0, 10)}T00:00:00Z`);
  return timestamp;
}

export function isVerificationExpired(
  verifiedAt: string | null | undefined,
  asOf = new Date().toISOString().slice(0, 10),
  maxAgeDays = 7
): boolean {
  if (!verifiedAt) return true;
  const checked = dateOnlyTimestamp(verifiedAt);
  const reference = dateOnlyTimestamp(asOf);
  if (!Number.isFinite(checked) || !Number.isFinite(reference)) return true;
  if (checked > reference) return false;
  return reference - checked > maxAgeDays * DAY_MS;
}

export const isEvidenceExpired = isVerificationExpired;

function occurredBy(date: string, asOf: string): boolean {
  return dateOnlyTimestamp(date) <= dateOnlyTimestamp(asOf);
}

function latestBy<T>(values: T[], date: (value: T) => string): T | undefined {
  return [...values].sort(
    (left, right) => dateOnlyTimestamp(date(right)) - dateOnlyTimestamp(date(left))
  )[0];
}

function unknownEvidence(
  source?: Pick<ChannelNoticeEvent, "evidenceType" | "sourceLabel" | "sourceUrl" | "publishedAt" | "notes">
): ResolvedPurchaseEvidence {
  return {
    status: "unknown",
    dailyLimitCny: null,
    evidenceType: source?.evidenceType ?? "unknown",
    sourceLabel: source?.sourceLabel ?? "暂无可核验的支付宝渠道证据",
    sourceUrl: source?.sourceUrl ?? null,
    verifiedAt: source?.publishedAt ?? null,
    expired: true,
    note: source
      ? "仅确认历史代销或公告关系，支付宝当前状态待核验。"
      : "支付宝当前状态待核验。"
  };
}

/**
 * Resolves a safe display status. A recent manual Alipay check wins, followed
 * by an Ant-channel notice whose effective window contains `asOf`. A general
 * distribution notice never promotes a fund to open/limited.
 */
export function resolvePurchaseEvidence(
  fundCode: string,
  notices: ReadonlyArray<ChannelNoticeEvent>,
  manualChecks: ReadonlyArray<AlipayManualCheck>,
  asOf: string,
  maxManualAgeDays = 7
): ResolvedPurchaseEvidence {
  const checks = manualChecks.filter(
    (check) => check.fundCode === fundCode && occurredBy(check.checkedAt, asOf)
  );
  const latestCheck = latestBy(checks, (check) => check.checkedAt);
  if (latestCheck) {
    const expired = isVerificationExpired(latestCheck.checkedAt, asOf, maxManualAgeDays);
    if (!expired) {
      return {
        status: latestCheck.status,
        dailyLimitCny: latestCheck.status === "limited" ? latestCheck.dailyLimitCny : null,
        evidenceType: "manual_alipay_check",
        sourceLabel: latestCheck.sourceLabel,
        sourceUrl: latestCheck.sourceUrl,
        verifiedAt: latestCheck.checkedAt,
        expired: false,
        note: latestCheck.notes
      };
    }
  }

  const relevantNotices = notices.filter(
    (notice) => notice.fundCode === fundCode && occurredBy(notice.publishedAt, asOf)
  );
  const antNotices = relevantNotices.filter(
    (notice) =>
      notice.evidenceType === "ant_channel_notice" &&
      (!notice.effectiveFrom || occurredBy(notice.effectiveFrom, asOf)) &&
      (!notice.effectiveTo || occurredBy(asOf, notice.effectiveTo))
  );
  const activeAntNotice = latestBy(antNotices, (notice) => notice.publishedAt);
  if (activeAntNotice) {
    return {
      status: activeAntNotice.status,
      dailyLimitCny:
        activeAntNotice.status === "limited" ? activeAntNotice.dailyLimitCny : null,
      evidenceType: "ant_channel_notice",
      sourceLabel: activeAntNotice.sourceLabel,
      sourceUrl: activeAntNotice.sourceUrl,
      verifiedAt: activeAntNotice.publishedAt,
      expired: false,
      note: activeAntNotice.notes
    };
  }

  if (latestCheck) {
    return {
      status: "unknown",
      dailyLimitCny: null,
      evidenceType: "manual_alipay_check",
      sourceLabel: `${latestCheck.sourceLabel}（核验已过期）`,
      sourceUrl: latestCheck.sourceUrl,
      verifiedAt: latestCheck.checkedAt,
      expired: true,
      note: "人工核验已超过 7 天，支付宝当前状态待核验。"
    };
  }

  return unknownEvidence(latestBy(relevantNotices, (notice) => notice.publishedAt));
}

export const resolvePurchaseStatus = resolvePurchaseEvidence;
