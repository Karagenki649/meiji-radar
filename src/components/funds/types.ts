import type { FundRecord, PurchaseStatus } from "../../types";

export type FundTableVariant = "passive" | "active" | "etf";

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
  | "purchaseLimitCny";

export type SortDirection = "asc" | "desc";
export type PurchaseStatusFilter = "all" | PurchaseStatus;

export interface FundTableSort {
  key: FundSortKey;
  direction: SortDirection;
}

export interface StatusFilterOption {
  value: PurchaseStatusFilter;
  label: string;
  count?: number;
}

export type FundActionHandler = (fund: FundRecord) => void;

export type { FundRecord, PurchaseStatus } from "../../types";
