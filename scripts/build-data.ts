import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { optionalNumber, parseCsv, requiredText } from "../src/lib/csv";
import { resolvePurchaseEvidence } from "../src/lib/purchase";
import {
  evidenceTypes,
  fundCategories,
  purchaseStatuses,
  type AlipayManualCheck,
  type ChannelNoticeEvent,
  type EvidenceType,
  type FundCategory,
  type FundCurrency,
  type FundRecord,
  type PurchaseStatus
} from "../src/types";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDirectory = path.join(projectRoot, "data");
const outputDirectory = path.join(projectRoot, "src", "data", "generated");
const outputPath = path.join(outputDirectory, "funds.json");
const temporaryPath = `${outputPath}.tmp`;
const backupPath = `${outputPath}.previous`;

function enumValue<T extends string>(
  value: string,
  allowed: readonly T[],
  label: string
): T {
  if (!allowed.includes(value as T)) throw new Error(`Invalid ${label}: ${value}`);
  return value as T;
}

function nullableText(value: string | undefined): string | null {
  return value?.trim() || null;
}

function parseNotice(row: Record<string, string>, index: number): ChannelNoticeEvent {
  const rowLabel = `channel-notices.csv row ${index + 2}`;
  const evidenceType = enumValue(
    requiredText(row, "evidence_type", rowLabel),
    evidenceTypes,
    "evidence_type"
  ) as EvidenceType;
  if (evidenceType !== "ant_channel_notice" && evidenceType !== "general_notice") {
    throw new Error(`${rowLabel} must use ant_channel_notice or general_notice`);
  }

  return {
    fundCode: requiredText(row, "fund_code", rowLabel),
    publishedAt: requiredText(row, "published_at", rowLabel),
    effectiveFrom: nullableText(row.effective_from),
    effectiveTo: nullableText(row.effective_to),
    status: enumValue(
      requiredText(row, "status", rowLabel),
      purchaseStatuses,
      "purchase status"
    ),
    dailyLimitCny: optionalNumber(row.daily_limit_cny),
    evidenceType,
    sourceLabel: requiredText(row, "source_label", rowLabel),
    sourceUrl: nullableText(row.source_url),
    notes: nullableText(row.notes)
  };
}

function parseManualCheck(row: Record<string, string>, index: number): AlipayManualCheck {
  const rowLabel = `alipay-checks.csv row ${index + 2}`;
  const evidenceType = requiredText(row, "evidence_type", rowLabel);
  if (evidenceType !== "manual_alipay_check") {
    throw new Error(`${rowLabel} must use manual_alipay_check`);
  }

  return {
    fundCode: requiredText(row, "fund_code", rowLabel),
    checkedAt: requiredText(row, "checked_at", rowLabel),
    status: enumValue(
      requiredText(row, "status", rowLabel),
      purchaseStatuses,
      "purchase status"
    ),
    dailyLimitCny: optionalNumber(row.daily_limit_cny),
    evidenceType,
    sourceLabel: requiredText(row, "source_label", rowLabel),
    sourceUrl: nullableText(row.source_url),
    checker: requiredText(row, "checker", rowLabel),
    notes: nullableText(row.notes)
  };
}

function validateLimit(status: PurchaseStatus, limit: number | null, rowLabel: string): void {
  if (status === "limited" && (limit == null || limit <= 0)) {
    throw new Error(`${rowLabel} is limited but does not contain a positive daily limit`);
  }
}

function parseFund(
  row: Record<string, string>,
  index: number,
  notices: ChannelNoticeEvent[],
  checks: AlipayManualCheck[]
): FundRecord {
  const rowLabel = `fund-metadata.csv row ${index + 2}`;
  const category = enumValue(
    requiredText(row, "category", rowLabel),
    fundCategories,
    "fund category"
  ) as FundCategory;
  const currency = enumValue(
    requiredText(row, "currency", rowLabel),
    ["CNY", "USD"] as const,
    "currency"
  ) as FundCurrency;
  if (row.is_snapshot !== "true") {
    throw new Error(`${rowLabel} must explicitly set is_snapshot=true`);
  }

  const code = requiredText(row, "code", rowLabel);
  const snapshotDate = requiredText(row, "snapshot_date", rowLabel);
  const evidence =
    category === "on_exchange_etf"
      ? null
      : resolvePurchaseEvidence(code, notices, checks, snapshotDate);
  const isEtf = category === "on_exchange_etf";
  const isShenzhenEtf = isEtf && code.startsWith("1");

  return {
    id: requiredText(row, "id", rowLabel),
    code,
    parentId: requiredText(row, "parent_id", rowLabel),
    parentName: requiredText(row, "parent_name", rowLabel),
    name: requiredText(row, "name", rowLabel),
    shareClass: requiredText(row, "share_class", rowLabel),
    currency,
    category,
    benchmark: requiredText(row, "benchmark", rowLabel),
    tags: requiredText(row, "tags", rowLabel)
      .split(";")
      .map((tag) => tag.trim())
      .filter(Boolean),
    annualFee: optionalNumber(row.annual_fee),
    assetSizeCny100m: optionalNumber(row.asset_size_cny_100m),
    ytdReturn: optionalNumber(row.ytd_return),
    oneYearReturn: optionalNumber(row.one_year_return),
    previousDayReturn: optionalNumber(row.previous_day_return),
    navDate: requiredText(row, "nav_date", rowLabel),
    trackingError: optionalNumber(row.tracking_error),
    premiumRate: optionalNumber(row.premium_rate),
    dataSourceLabel: isEtf
      ? "沪深交易所公开信息（静态样例，正式发布前须逐项复核）"
      : "证监会/基金管理人公开披露（静态样例，正式发布前须逐项复核）",
    dataSourceUrl: isEtf
      ? isShenzhenEtf
        ? "https://www.szse.cn/www/market/product/list/etfList/"
        : "https://etf.sse.com.cn/fundlist/"
      : "https://www.csrc.gov.cn/csrc/c100028/c1002707/content.shtml",
    purchaseStatus: evidence?.status ?? null,
    purchaseLimitCny: evidence?.dailyLimitCny ?? null,
    evidenceType: evidence?.evidenceType ?? null,
    evidenceLabel: evidence?.sourceLabel ?? null,
    evidenceUrl: evidence?.sourceUrl ?? null,
    verifiedAt: evidence?.verifiedAt ?? null,
    verificationExpired: evidence?.expired ?? false,
    purchaseNote: evidence?.note ?? null,
    snapshotDate,
    isSnapshot: true
  };
}

function validateDataset(records: FundRecord[]): void {
  if (records.length === 0) throw new Error("Refusing to replace the last good snapshot with no records");
  const ids = new Set<string>();
  const codes = new Set<string>();
  records.forEach((record) => {
    if (ids.has(record.id)) throw new Error(`Duplicate id: ${record.id}`);
    if (codes.has(record.code)) throw new Error(`Duplicate code: ${record.code}`);
    ids.add(record.id);
    codes.add(record.code);
    if ((record.assetSizeCny100m ?? 1) <= 0) throw new Error(`Invalid size for ${record.code}`);
    if ((record.annualFee ?? 1) < 0) throw new Error(`Invalid annual fee for ${record.code}`);
    if (record.purchaseStatus === "limited") {
      validateLimit(record.purchaseStatus, record.purchaseLimitCny, record.code);
    }
    if (
      (record.purchaseStatus === "open" || record.purchaseStatus === "limited") &&
      record.evidenceType !== "manual_alipay_check" &&
      record.evidenceType !== "ant_channel_notice"
    ) {
      throw new Error(`${record.code} cannot be shown as purchasable without current evidence`);
    }
  });

  fundCategories.forEach((category) => {
    if (!records.some((record) => record.category === category)) {
      throw new Error(`Snapshot is missing required category ${category}`);
    }
  });
}

async function replaceLastGoodSnapshot(): Promise<void> {
  await rm(backupPath, { force: true });
  let backedUp = false;
  try {
    await rename(outputPath, backupPath);
    backedUp = true;
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
  }

  try {
    await rename(temporaryPath, outputPath);
    if (backedUp) await rm(backupPath, { force: true });
  } catch (error) {
    // If publishing the validated candidate fails, restore the prior snapshot.
    if (backedUp) await rename(backupPath, outputPath);
    throw error;
  }
}

async function main(): Promise<void> {
  const [metadataCsv, noticesCsv, checksCsv] = await Promise.all([
    readFile(path.join(dataDirectory, "fund-metadata.csv"), "utf8"),
    readFile(path.join(dataDirectory, "channel-notices.csv"), "utf8"),
    readFile(path.join(dataDirectory, "alipay-checks.csv"), "utf8")
  ]);

  const notices = parseCsv(noticesCsv).map(parseNotice);
  const checks = parseCsv(checksCsv).map(parseManualCheck);
  notices.forEach((notice) => validateLimit(notice.status, notice.dailyLimitCny, notice.fundCode));
  checks.forEach((check) => validateLimit(check.status, check.dailyLimitCny, check.fundCode));

  const records = parseCsv(metadataCsv).map((row, index) =>
    parseFund(row, index, notices, checks)
  );
  validateDataset(records);

  await mkdir(outputDirectory, { recursive: true });
  await writeFile(temporaryPath, `${JSON.stringify(records, null, 2)}\n`, "utf8");
  await replaceLastGoodSnapshot();
  process.stdout.write(
    `Built ${records.length} static snapshot records at ${path.relative(projectRoot, outputPath)}\n`
  );
}

main().catch(async (error: unknown) => {
  await rm(temporaryPath, { force: true });
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
