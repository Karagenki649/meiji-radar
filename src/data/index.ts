import generatedFunds from "./generated/funds.json";
import type { FundRecord } from "../types";
import { createDashboardData } from "./dashboard";

/** Checked-in last-good static snapshot generated from the three CSV sources. */
export const fundRecords = generatedFunds as FundRecord[];
export const funds = fundRecords;
export const dashboardData = createDashboardData(fundRecords);

export { createDashboardData, SNAPSHOT_AS_OF, SNAPSHOT_LABEL } from "./dashboard";
export { monthlyReturns, premiumSeriesByCode } from "./series";
export * from "../types";
export { filterAndSortFunds, groupFundShares, sortFunds } from "../lib/funds";
export {
  isEvidenceExpired,
  isVerificationExpired,
  resolvePurchaseEvidence,
  resolvePurchaseStatus
} from "../lib/purchase";
export { calculateAdjustedOneYearReturn, calculateOneYearReturn } from "../lib/returns";
export { median } from "../lib/statistics";
