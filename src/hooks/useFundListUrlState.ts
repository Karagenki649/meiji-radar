import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type {
  FundSortKey,
  PurchaseStatusFilter,
  SortDirection,
} from "../components/funds/types";

const SORT_KEYS = new Set<FundSortKey>([
  "code",
  "name",
  "shareClass",
  "annualFee",
  "assetSizeCny100m",
  "ytdReturn",
  "oneYearReturn",
  "previousDayReturn",
  "trackingError",
  "premiumRate",
  "purchaseLimitCny",
]);

const STATUS_FILTERS = new Set<PurchaseStatusFilter>([
  "all",
  "open",
  "limited",
  "suspended",
  "not_listed",
  "unknown",
]);

export interface FundListUrlState {
  search: string;
  status: PurchaseStatusFilter;
  sortKey: FundSortKey;
  sortDirection: SortDirection;
  comparisonCodes: string[];
  /** Compatibility alias. Values are serialized verbatim in the `compare` URL parameter. */
  comparisonIds: string[];
  setSearch: (value: string) => void;
  setStatus: (value: PurchaseStatusFilter) => void;
  requestSort: (key: FundSortKey) => void;
  setComparisonCodes: (codes: string[]) => void;
  /** Compatibility alias for callers using stable record ids instead of fund codes. */
  setComparisonIds: (ids: string[]) => void;
  toggleComparison: (fundCode: string) => "added" | "removed" | "limit";
  clearComparison: () => void;
}

export interface FundListUrlStateOptions {
  defaultSortKey?: FundSortKey;
  defaultSortDirection?: SortDirection;
  maximumComparisons?: number;
}

function preferredDirection(key: FundSortKey): SortDirection {
  return key === "name" || key === "code" || key === "shareClass" ? "asc" : "desc";
}

/**
 * Stores list controls in the current HashRouter location query string.
 */
export function useFundListUrlState({
  defaultSortKey = "oneYearReturn",
  defaultSortDirection = "desc",
  maximumComparisons = 3,
}: FundListUrlStateOptions = {}): FundListUrlState {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawSortKey = searchParams.get("sort") as FundSortKey | null;
  const rawStatus = searchParams.get("status") as PurchaseStatusFilter | null;
  const rawDirection = searchParams.get("dir");

  const search = searchParams.get("q") ?? "";
  const status = rawStatus && STATUS_FILTERS.has(rawStatus) ? rawStatus : "all";
  const sortKey = rawSortKey && SORT_KEYS.has(rawSortKey) ? rawSortKey : defaultSortKey;
  const sortDirection: SortDirection =
    rawDirection === "asc" || rawDirection === "desc" ? rawDirection : defaultSortDirection;
  const comparisonCodes = useMemo(
    () =>
      [...new Set((searchParams.get("compare") ?? "").split(",").filter(Boolean))].slice(
        0,
        maximumComparisons,
      ),
    [maximumComparisons, searchParams],
  );

  const updateParams = useCallback(
    (update: (next: URLSearchParams) => void) => {
      const next = new URLSearchParams(searchParams);
      update(next);
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const setSearch = useCallback(
    (value: string) =>
      updateParams((next) => {
        const normalized = value.trimStart();
        if (normalized) next.set("q", normalized);
        else next.delete("q");
      }),
    [updateParams],
  );

  const setStatus = useCallback(
    (value: PurchaseStatusFilter) =>
      updateParams((next) => {
        if (value === "all") next.delete("status");
        else next.set("status", value);
      }),
    [updateParams],
  );

  const requestSort = useCallback(
    (key: FundSortKey) =>
      updateParams((next) => {
        const direction = key === sortKey ? (sortDirection === "asc" ? "desc" : "asc") : preferredDirection(key);
        next.set("sort", key);
        next.set("dir", direction);
      }),
    [sortDirection, sortKey, updateParams],
  );

  const setComparisonCodes = useCallback(
    (codes: string[]) =>
      updateParams((next) => {
        const normalized = [...new Set(codes)].slice(0, maximumComparisons);
        if (normalized.length) next.set("compare", normalized.join(","));
        else next.delete("compare");
      }),
    [maximumComparisons, updateParams],
  );

  const toggleComparison = useCallback(
    (fundCode: string): "added" | "removed" | "limit" => {
      if (comparisonCodes.includes(fundCode)) {
        setComparisonCodes(comparisonCodes.filter((code) => code !== fundCode));
        return "removed";
      }
      if (comparisonCodes.length >= maximumComparisons) return "limit";
      setComparisonCodes([...comparisonCodes, fundCode]);
      return "added";
    },
    [comparisonCodes, maximumComparisons, setComparisonCodes],
  );

  const clearComparison = useCallback(() => setComparisonCodes([]), [setComparisonCodes]);

  return {
    search,
    status,
    sortKey,
    sortDirection,
    comparisonCodes,
    comparisonIds: comparisonCodes,
    setSearch,
    setStatus,
    requestSort,
    setComparisonCodes,
    setComparisonIds: setComparisonCodes,
    toggleComparison,
    clearComparison,
  };
}
