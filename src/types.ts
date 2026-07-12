/**
 * The public data contract used by the dashboard and by the CSV build step.
 * Percentages are stored as percentage points (12.4 means 12.4%, not 0.124).
 */
export const purchaseStatuses = [
  "open",
  "limited",
  "suspended",
  "not_listed",
  "unknown"
] as const;

export type PurchaseStatus = (typeof purchaseStatuses)[number];

export const evidenceTypes = [
  "manual_alipay_check",
  "ant_channel_notice",
  "general_notice",
  "unknown"
] as const;

export type EvidenceType = (typeof evidenceTypes)[number];

export const fundCategories = [
  "nasdaq_passive",
  "sp500_passive",
  "us_active",
  "on_exchange_etf"
] as const;

export type FundCategory = (typeof fundCategories)[number];
export type FundCurrency = "CNY" | "USD";
export type DataHealth = "fresh" | "stale" | "partial";

export interface FundRecord {
  id: string;
  code: string;
  parentId: string;
  parentName: string;
  name: string;
  shareClass: string;
  currency: FundCurrency;
  category: FundCategory;
  benchmark: string;
  tags: string[];
  annualFee: number | null;
  assetSizeCny100m: number | null;
  ytdReturn: number | null;
  oneYearReturn: number | null;
  previousDayReturn: number | null;
  navDate: string;
  trackingError: number | null;
  premiumRate: number | null;
  dataSourceLabel: string;
  dataSourceUrl: string;

  /** Purchase fields are null for on-exchange ETFs. */
  purchaseStatus: PurchaseStatus | null;
  purchaseLimitCny: number | null;
  evidenceType: EvidenceType | null;
  evidenceLabel: string | null;
  evidenceUrl: string | null;
  verifiedAt: string | null;
  verificationExpired: boolean;
  purchaseNote: string | null;

  /** Every bundled record is an explicitly labelled, non-live snapshot. */
  snapshotDate: string;
  isSnapshot: true;
}

export interface FundGroup {
  parentId: string;
  parentName: string;
  category: FundCategory;
  benchmark: string;
  funds: FundRecord[];
  shareClasses: string[];
  assetSizeCny100m: number | null;
}

export interface ChannelNoticeEvent {
  fundCode: string;
  publishedAt: string;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  status: PurchaseStatus;
  dailyLimitCny: number | null;
  evidenceType: "ant_channel_notice" | "general_notice";
  sourceLabel: string;
  sourceUrl: string | null;
  notes: string | null;
}

export interface AlipayManualCheck {
  fundCode: string;
  checkedAt: string;
  status: PurchaseStatus;
  dailyLimitCny: number | null;
  evidenceType: "manual_alipay_check";
  sourceLabel: string;
  sourceUrl: string | null;
  checker: string;
  notes: string | null;
}

export interface ResolvedPurchaseEvidence {
  status: PurchaseStatus;
  dailyLimitCny: number | null;
  evidenceType: EvidenceType;
  sourceLabel: string;
  sourceUrl: string | null;
  verifiedAt: string | null;
  expired: boolean;
  note: string | null;
}

export interface NavPoint {
  date: string;
  /** A dividend-reinvested/adjusted NAV, already normalized by the data job. */
  adjustedNav: number;
}

export type FundSortKey =
  | "code"
  | "name"
  | "shareClass"
  | "annualFee"
  | "assetSizeCny100m"
  | "ytdReturn"
  | "oneYearReturn"
  | "previousDayReturn"
  | "trackingError"
  | "premiumRate"
  | "purchaseLimitCny"
  | "navDate";

export interface FundFilterOptions {
  query?: string;
  categories?: FundCategory[];
  statuses?: PurchaseStatus[];
  currencies?: FundCurrency[];
  tags?: string[];
  sortBy?: FundSortKey;
  sortDirection?: "asc" | "desc";
}

export interface MonthlyReturnPoint {
  month: string;
  nasdaq100: number;
  sp500: number;
}

export interface PremiumPoint {
  date: string;
  premiumRate: number;
}

export interface DashboardData {
  snapshot: {
    asOf: string;
    generatedAt: string;
    label: string;
    isSnapshot: true;
    isSample: true;
    health: DataHealth;
  };
  stats: {
    nasdaqOneYearMedian: number | null;
    sp500OneYearMedian: number | null;
    activeOneYearMedian: number | null;
    monitoredCount: number;
    purchasableCount: number;
    limitedCount: number;
    etfPremiumMedian: number | null;
  };
  monthlyReturns: MonthlyReturnPoint[];
  premiumSeriesByCode: Record<string, PremiumPoint[]>;
}
