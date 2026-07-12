import type {
  FundFilterOptions,
  FundGroup,
  FundRecord,
  FundSortKey
} from "../types";
import { sumNullable } from "./statistics";

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase("zh-CN").replace(/\s+/g, "");
}

export function groupFundShares(records: ReadonlyArray<FundRecord>): FundGroup[] {
  const groups = new Map<string, FundRecord[]>();
  records.forEach((fund) => {
    const existing = groups.get(fund.parentId) ?? [];
    existing.push(fund);
    groups.set(fund.parentId, existing);
  });

  return [...groups.entries()].map(([parentId, funds]) => {
    const first = funds[0];
    return {
      parentId,
      parentName: first.parentName,
      category: first.category,
      benchmark: first.benchmark,
      funds: [...funds],
      shareClasses: funds.map((fund) => fund.shareClass),
      assetSizeCny100m: sumNullable(funds.map((fund) => fund.assetSizeCny100m))
    };
  });
}

type SortableValue = string | number | null;

function sortableValue(record: FundRecord, key: FundSortKey): SortableValue {
  return record[key];
}

function compareKnown(left: string | number, right: string | number): number {
  if (typeof left === "number" && typeof right === "number") return left - right;
  return String(left).localeCompare(String(right), "zh-CN", { numeric: true });
}

/** Sorts null/unknown values last in both ascending and descending directions. */
export function sortFunds(
  records: ReadonlyArray<FundRecord>,
  sortBy: FundSortKey = "oneYearReturn",
  direction: "asc" | "desc" = "desc"
): FundRecord[] {
  return records
    .map((fund, originalIndex) => ({ fund, originalIndex }))
    .sort((left, right) => {
      const leftValue = sortableValue(left.fund, sortBy);
      const rightValue = sortableValue(right.fund, sortBy);
      const leftUnknown = leftValue == null || leftValue === "";
      const rightUnknown = rightValue == null || rightValue === "";
      if (leftUnknown !== rightUnknown) return leftUnknown ? 1 : -1;
      if (leftUnknown && rightUnknown) return left.originalIndex - right.originalIndex;

      const comparison = compareKnown(
        leftValue as string | number,
        rightValue as string | number
      );
      return comparison === 0
        ? left.originalIndex - right.originalIndex
        : direction === "asc"
          ? comparison
          : -comparison;
    })
    .map(({ fund }) => fund);
}

export function filterAndSortFunds(
  records: ReadonlyArray<FundRecord>,
  options: FundFilterOptions = {}
): FundRecord[] {
  const query = options.query ? normalize(options.query) : "";
  const tags = options.tags?.map(normalize) ?? [];

  const filtered = records.filter((fund) => {
    if (options.categories?.length && !options.categories.includes(fund.category)) return false;
    if (options.statuses?.length) {
      if (fund.purchaseStatus == null || !options.statuses.includes(fund.purchaseStatus)) return false;
    }
    if (options.currencies?.length && !options.currencies.includes(fund.currency)) return false;
    if (tags.length && !tags.every((tag) => fund.tags.some((value) => normalize(value) === tag))) {
      return false;
    }
    if (!query) return true;
    const haystack = normalize(
      [fund.code, fund.name, fund.parentName, fund.benchmark, fund.shareClass, ...fund.tags].join(" ")
    );
    return haystack.includes(query);
  });

  return sortFunds(
    filtered,
    options.sortBy ?? "oneYearReturn",
    options.sortDirection ?? "desc"
  );
}
