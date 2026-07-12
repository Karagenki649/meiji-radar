import { getEffectivePurchaseStatus } from "./PurchaseStatusBadge";
import type {
  FundRecord,
  FundSortKey,
  FundTableSort,
  PurchaseStatus,
  PurchaseStatusFilter,
} from "./types";

type SortableValue = string | number | null;

function getSortValue(fund: FundRecord, key: FundSortKey): SortableValue {
  const value = fund[key];
  if (typeof value === "string") return value.trim() || null;
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function compareNullable(
  left: SortableValue,
  right: SortableValue,
  direction: FundTableSort["direction"],
): number {
  const leftMissing = left == null;
  const rightMissing = right == null;
  // Missing values stay last in both directions.
  if (leftMissing || rightMissing) return leftMissing === rightMissing ? 0 : leftMissing ? 1 : -1;

  const base =
    typeof left === "number" && typeof right === "number"
      ? left - right
      : String(left).localeCompare(String(right), "zh-CN", { numeric: true, sensitivity: "base" });
  return direction === "asc" ? base : -base;
}

function compareFunds(left: FundRecord, right: FundRecord, sort: FundTableSort): number {
  const result = compareNullable(getSortValue(left, sort.key), getSortValue(right, sort.key), sort.direction);
  return result || left.code.localeCompare(right.code, "zh-CN", { numeric: true });
}

function groupValue(records: FundRecord[], sort: FundTableSort): SortableValue {
  if (sort.key === "name") return records[0]?.parentName || getSortValue(records[0], sort.key);
  const values = records.map((record) => getSortValue(record, sort.key)).filter((value) => value != null);
  if (!values.length) return null;
  return [...values].sort((left, right) => compareNullable(left, right, sort.direction))[0] ?? null;
}

/**
 * Sorts parent funds while keeping their share classes adjacent. Null values are always last.
 */
export function sortFundRecords(
  records: FundRecord[],
  sort: FundTableSort,
  groupByParent = true,
): FundRecord[] {
  if (!groupByParent) return [...records].sort((left, right) => compareFunds(left, right, sort));

  const groups = new Map<string, FundRecord[]>();
  records.forEach((fund) => {
    const groupKey = fund.parentId || fund.id;
    const existing = groups.get(groupKey);
    if (existing) existing.push(fund);
    else groups.set(groupKey, [fund]);
  });

  return [...groups.values()]
    .sort((left, right) => {
      const result = compareNullable(groupValue(left, sort), groupValue(right, sort), sort.direction);
      return result || left[0].parentName.localeCompare(right[0].parentName, "zh-CN", { numeric: true });
    })
    .flatMap((group) => group.sort((left, right) => compareFunds(left, right, sort)));
}

export function matchesFundSearch(fund: FundRecord, search: string): boolean {
  const normalized = search.trim().toLocaleLowerCase("zh-CN");
  if (!normalized) return true;
  return [
    fund.code,
    fund.name,
    fund.parentName,
    fund.shareClass,
    fund.benchmark,
    ...fund.tags,
  ].some((value) => value.toLocaleLowerCase("zh-CN").includes(normalized));
}

export function filterFundRecords(
  records: FundRecord[],
  search: string,
  status: PurchaseStatusFilter = "all",
  now = new Date(),
): FundRecord[] {
  return records.filter(
    (fund) => matchesFundSearch(fund, search) && (status === "all" || getEffectivePurchaseStatus(fund, now) === status),
  );
}

export function countPurchaseStatuses(records: FundRecord[], now = new Date()): Record<PurchaseStatus, number> {
  const counts: Record<PurchaseStatus, number> = {
    open: 0,
    limited: 0,
    suspended: 0,
    not_listed: 0,
    unknown: 0,
  };
  records.forEach((fund) => {
    counts[getEffectivePurchaseStatus(fund, now)] += 1;
  });
  return counts;
}
