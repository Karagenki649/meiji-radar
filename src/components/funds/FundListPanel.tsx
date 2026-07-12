import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Scale } from "lucide-react";
import { useFundFavorites } from "../../hooks/useFundFavorites";
import { useFundListUrlState } from "../../hooks/useFundListUrlState";
import { ComparisonDrawer } from "./ComparisonDrawer";
import { FundTable } from "./FundTable";
import { FundToolbar } from "./FundToolbar";
import {
  countPurchaseStatuses,
  filterFundRecords,
  matchesFundSearch,
  sortFundRecords,
} from "./fundListUtils";
import type { FundRecord, FundSortKey, FundTableVariant } from "./types";

export interface FundListPanelProps {
  records: FundRecord[];
  variant: FundTableVariant;
  comparisonPool?: FundRecord[];
  defaultSortKey?: FundSortKey;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  favoriteIds?: ReadonlySet<string>;
  onToggleFavorite?: (fund: FundRecord) => void;
  onlyFavorites?: boolean;
  favoritesStorageKey?: string;
  dataUpdatedAt?: string | null;
  dataIsStale?: boolean;
  staleMessage?: string;
  ariaLabel?: string;
  className?: string;
}

function formatUpdateTime(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Ready-to-use list composition. It owns URL filters/sorting/comparison and browser-local favorites,
 * while every primitive below it can also be mounted as a controlled component.
 */
export function FundListPanel({
  records,
  variant,
  comparisonPool = records,
  defaultSortKey = variant === "etf" ? "premiumRate" : "oneYearReturn",
  loading = false,
  error = null,
  onRetry,
  favoriteIds: controlledFavoriteIds,
  onToggleFavorite: controlledToggleFavorite,
  onlyFavorites = false,
  favoritesStorageKey,
  dataUpdatedAt,
  dataIsStale = false,
  staleMessage,
  ariaLabel,
  className = "",
}: FundListPanelProps) {
  const localFavorites = useFundFavorites(favoritesStorageKey);
  const favoriteIds = controlledFavoriteIds ?? localFavorites.favoriteIds;
  const toggleFavorite = controlledToggleFavorite ?? ((fund: FundRecord) => localFavorites.toggleFavorite(fund.id));
  const {
    search,
    status,
    sortKey,
    sortDirection,
    comparisonCodes,
    setSearch,
    setStatus,
    requestSort,
    toggleComparison,
    clearComparison,
  } = useFundListUrlState({ defaultSortKey });
  const [drawerOpen, setDrawerOpen] = useState(() => comparisonCodes.length > 0);
  const [limitNotice, setLimitNotice] = useState(false);

  const favoriteScopedRecords = useMemo(
    () => (onlyFavorites ? records.filter((fund) => favoriteIds.has(fund.id)) : records),
    [favoriteIds, onlyFavorites, records],
  );
  const searchMatchedRecords = useMemo(
    () => favoriteScopedRecords.filter((fund) => matchesFundSearch(fund, search)),
    [favoriteScopedRecords, search],
  );
  const statusCounts = useMemo(() => countPurchaseStatuses(searchMatchedRecords), [searchMatchedRecords]);
  const visibleRecords = useMemo(
    () =>
      sortFundRecords(
        filterFundRecords(favoriteScopedRecords, search, variant === "etf" ? "all" : status),
        { key: sortKey, direction: sortDirection },
        variant !== "etf",
      ),
    [favoriteScopedRecords, search, sortDirection, sortKey, status, variant],
  );
  const comparisonCodeSet = useMemo(() => new Set(comparisonCodes), [comparisonCodes]);
  const comparisonRecords = useMemo(
    () =>
      comparisonCodes
        .map((code) => comparisonPool.find((fund) => fund.code === code))
        .filter((fund): fund is FundRecord => fund != null),
    [comparisonCodes, comparisonPool],
  );

  useEffect(() => {
    if (!limitNotice) return;
    const timer = window.setTimeout(() => setLimitNotice(false), 3_000);
    return () => window.clearTimeout(timer);
  }, [limitNotice]);

  useEffect(() => {
    if (!comparisonCodes.length) setDrawerOpen(false);
  }, [comparisonCodes.length]);

  const handleComparison = (fund: FundRecord) => {
    const result = toggleComparison(fund.code);
    if (result === "added") setDrawerOpen(true);
    if (result === "limit") setLimitNotice(true);
  };
  const updatedAtLabel = formatUpdateTime(dataUpdatedAt);

  return (
    <div className={`space-y-3 ${className}`}>
      {dataIsStale ? (
        <div role="status" className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertTriangle aria-hidden="true" className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-600" />
          <p className="leading-5">
            <span className="font-semibold">当前展示上一次有效数据。</span>{" "}
            {staleMessage || "自动刷新未成功，请结合数据日期谨慎参考。"}
            {updatedAtLabel ? <span className="ml-1 text-amber-700">最近更新：{updatedAtLabel}</span> : null}
          </p>
        </div>
      ) : null}

      <FundToolbar
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        resultCount={visibleRecords.length}
        totalCount={favoriteScopedRecords.length}
        statusCounts={statusCounts}
        showStatusFilter={variant !== "etf"}
      />

      <FundTable
        records={visibleRecords}
        variant={variant}
        sort={{ key: sortKey, direction: sortDirection }}
        onSort={requestSort}
        favoriteIds={favoriteIds}
        comparisonCodes={comparisonCodeSet}
        onToggleFavorite={toggleFavorite}
        onToggleComparison={handleComparison}
        loading={loading}
        error={error}
        onRetry={onRetry}
        ariaLabel={ariaLabel}
        emptyTitle={onlyFavorites && !search ? "还没有收藏基金" : undefined}
        emptyDescription={onlyFavorites && !search ? "点击基金旁的星标，即可在这里快速查看。" : undefined}
      />

      {limitNotice ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 z-50 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl sm:right-6"
        >
          最多同时对比 3 只基金，请先移除一只。
        </div>
      ) : null}

      {comparisonCodes.length && !drawerOpen ? (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="fixed bottom-5 right-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white shadow-xl transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 sm:right-6"
        >
          <Scale aria-hidden="true" className="h-4.5 w-4.5" />
          查看对比
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[10px] font-bold text-brand-700">
            {comparisonCodes.length}
          </span>
        </button>
      ) : null}

      <ComparisonDrawer
        open={drawerOpen}
        records={comparisonRecords}
        onClose={() => setDrawerOpen(false)}
        onRemove={(fund) => toggleComparison(fund.code)}
        onClear={clearComparison}
      />
    </div>
  );
}
