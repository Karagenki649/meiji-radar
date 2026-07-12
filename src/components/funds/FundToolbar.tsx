import { useId } from "react";
import { Filter, Search, X } from "lucide-react";
import type { PurchaseStatus, PurchaseStatusFilter, StatusFilterOption } from "./types";

const defaultStatusOptions: StatusFilterOption[] = [
  { value: "all", label: "全部" },
  { value: "open", label: "开放" },
  { value: "limited", label: "限购" },
  { value: "suspended", label: "暂停" },
  { value: "not_listed", label: "未上架" },
  { value: "unknown", label: "待核验" },
];

export interface FundToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status?: PurchaseStatusFilter;
  onStatusChange?: (value: PurchaseStatusFilter) => void;
  resultCount: number;
  totalCount?: number;
  statusCounts?: Partial<Record<PurchaseStatus, number>>;
  showStatusFilter?: boolean;
  searchPlaceholder?: string;
  statusOptions?: StatusFilterOption[];
  className?: string;
}

export function FundToolbar({
  search,
  onSearchChange,
  status = "all",
  onStatusChange,
  resultCount,
  totalCount,
  statusCounts,
  showStatusFilter = true,
  searchPlaceholder = "搜索基金名称、代码、基准或标签…",
  statusOptions = defaultStatusOptions,
  className = "",
}: FundToolbarProps) {
  const searchId = useId();
  const statusId = useId();
  const options = statusOptions.map((option) => ({
    ...option,
    count:
      option.count ??
      (option.value === "all"
        ? totalCount
        : statusCounts?.[option.value as PurchaseStatus]),
  }));

  return (
    <section
      aria-label="基金搜索与筛选"
      className={`rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 ${className}`}
    >
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="relative min-w-0 flex-1">
          <label htmlFor={searchId} className="sr-only">
            搜索基金
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
          />
          <input
            id={searchId}
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            autoComplete="off"
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
          />
          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="清除搜索"
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 xl:justify-end">
          {showStatusFilter && onStatusChange ? (
            <div className="sm:hidden">
              <label htmlFor={statusId} className="sr-only">
                申购状态
              </label>
              <div className="relative">
                <Filter
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <select
                  id={statusId}
                  value={status}
                  onChange={(event) => onStatusChange(event.target.value as PurchaseStatusFilter)}
                  className="h-10 rounded-xl border border-slate-200 bg-white pl-9 pr-8 text-sm font-medium text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                >
                  {options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}{option.count == null ? "" : ` (${option.count})`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : null}

          <p aria-live="polite" className="whitespace-nowrap text-xs text-slate-500 sm:text-sm">
            <span className="font-semibold tabular-nums text-slate-800">{resultCount}</span> 只结果
            {totalCount != null && totalCount !== resultCount ? (
              <span className="hidden sm:inline"> / 共 {totalCount} 只</span>
            ) : null}
          </p>
        </div>
      </div>

      {showStatusFilter && onStatusChange ? (
        <div className="mt-3 hidden flex-wrap items-center gap-2 sm:flex" role="group" aria-label="按申购状态筛选">
          {options.map((option) => {
            const selected = status === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => onStatusChange(option.value)}
                className={`min-h-9 rounded-full border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${
                  selected
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
                }`}
              >
                {option.label}
                {option.count != null ? (
                  <span className={`ml-1.5 tabular-nums ${selected ? "text-brand-600" : "text-slate-400"}`}>
                    {option.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
