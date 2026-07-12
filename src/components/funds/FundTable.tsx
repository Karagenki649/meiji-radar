import type { ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronsUpDown,
  CircleAlert,
  Plus,
  RefreshCw,
  SearchX,
  Star,
} from "lucide-react";
import { getEffectivePurchaseStatus, PurchaseStatusBadge } from "./PurchaseStatusBadge";
import type {
  FundRecord,
  FundSortKey,
  FundTableSort,
  FundTableVariant,
} from "./types";

const numberFormatter = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 });
const moneyFormatter = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 0 });

function trimFixed(value: number, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat("zh-CN", { maximumFractionDigits }).format(value);
}

function formatSignedPercentage(value: number | null, maximumFractionDigits = 2): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const sign = value >= 0 ? "+" : "−";
  return `${sign}${trimFixed(Math.abs(value), maximumFractionDigits)}%`;
}

function formatPercentage(value: number | null, maximumFractionDigits = 2): string {
  return value == null || !Number.isFinite(value) ? "—" : `${trimFixed(value, maximumFractionDigits)}%`;
}

function formatLimit(fund: FundRecord): string {
  const status = getEffectivePurchaseStatus(fund);
  if (status === "limited") {
    return fund.purchaseLimitCny == null ? "额度待核验" : `${moneyFormatter.format(fund.purchaseLimitCny)} 元`;
  }
  if (status === "open") return fund.purchaseLimitCny == null ? "不限额" : `${moneyFormatter.format(fund.purchaseLimitCny)} 元`;
  return "—";
}

function valueTone(value: number | null): string {
  if (value == null) return "text-slate-400";
  if (value > 0) return "text-emerald-600";
  if (value < 0) return "text-rose-600";
  return "text-slate-600";
}

function ReturnMetric({ value, compact = false }: { value: number | null; compact?: boolean }) {
  const width = value == null ? 0 : Math.min(100, Math.max(5, Math.abs(value) * (compact ? 3 : 1.7)));
  return (
    <div className="min-w-[88px]">
      <span className={`whitespace-nowrap font-semibold tabular-nums ${valueTone(value)}`}>
        {formatSignedPercentage(value)}
      </span>
      <div aria-hidden="true" className="mt-1.5 h-1 w-14 overflow-hidden rounded-full bg-slate-100">
        <span
          className={`block h-full rounded-full ${value != null && value < 0 ? "bg-rose-400" : "bg-emerald-500"}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

interface SortableHeaderProps {
  sortKey: FundSortKey;
  label: string;
  sort?: FundTableSort;
  onSort?: (key: FundSortKey) => void;
  align?: "left" | "right";
  className?: string;
}

function SortableHeader({
  sortKey,
  label,
  sort,
  onSort,
  align = "right",
  className = "",
}: SortableHeaderProps) {
  const selected = sort?.key === sortKey;
  const Icon = !selected ? ChevronsUpDown : sort.direction === "asc" ? ArrowUp : ArrowDown;
  const alignment = align === "left" ? "text-left" : "text-right";
  return (
    <th
      scope="col"
      aria-sort={selected ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
      className={`whitespace-nowrap px-3 py-3.5 text-[11px] font-semibold tracking-wide text-slate-500 ${alignment} ${className}`}
    >
      {onSort ? (
        <button
          type="button"
          onClick={() => onSort(sortKey)}
          className={`inline-flex min-h-8 items-center gap-1 rounded-lg px-1.5 transition hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
            align === "right" ? "justify-end" : "justify-start"
          }`}
        >
          {label}
          <Icon aria-hidden="true" className={`h-3.5 w-3.5 ${selected ? "text-brand-600" : "text-slate-300"}`} />
        </button>
      ) : (
        label
      )}
    </th>
  );
}

function PlainHeader({ children, align = "left", className = "" }: { children: ReactNode; align?: "left" | "right" | "center"; className?: string }) {
  const alignment = align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";
  return (
    <th
      scope="col"
      className={`whitespace-nowrap px-3 py-3.5 text-[11px] font-semibold tracking-wide text-slate-500 ${alignment} ${className}`}
    >
      {children}
    </th>
  );
}

function FundNameCell({ fund, groupCount, startsGroup }: { fund: FundRecord; groupCount: number; startsGroup: boolean }) {
  return (
    <td className="sticky left-0 z-10 min-w-[250px] max-w-[310px] border-r border-slate-100 bg-white px-4 py-3.5 text-left shadow-[8px_0_14px_-14px_rgba(15,23,42,0.7)] transition-colors group-hover:bg-slate-50">
      {startsGroup ? (
        <div className="mb-1.5 flex min-w-0 items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-brand-600">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
          <span className="truncate" title={fund.parentName}>{fund.parentName}</span>
          {groupCount > 1 ? (
            <span className="shrink-0 rounded-full bg-brand-50 px-1.5 py-0.5 tabular-nums text-brand-600">
              {groupCount} 份额
            </span>
          ) : null}
        </div>
      ) : null}
      <p className="line-clamp-2 text-sm font-medium leading-5 text-slate-800" title={fund.name}>
        {fund.name}
      </p>
      <p className="mt-1 truncate text-[11px] text-slate-400 sm:hidden">{fund.code}</p>
    </td>
  );
}

function RowActions({
  fund,
  favorite,
  comparing,
  onToggleFavorite,
  onToggleComparison,
}: {
  fund: FundRecord;
  favorite: boolean;
  comparing: boolean;
  onToggleFavorite?: (fund: FundRecord) => void;
  onToggleComparison?: (fund: FundRecord) => void;
}) {
  return (
    <td className="w-[92px] px-2 py-3.5 text-center">
      <div className="flex items-center justify-center gap-0.5">
        <button
          type="button"
          onClick={() => onToggleFavorite?.(fund)}
          aria-label={`${favorite ? "取消收藏" : "收藏"}${fund.name}`}
          aria-pressed={favorite}
          disabled={!onToggleFavorite}
          className={`grid h-9 w-9 place-items-center rounded-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-default disabled:opacity-40 ${
            favorite ? "bg-amber-50 text-amber-500" : "text-slate-300 hover:bg-slate-100 hover:text-amber-500"
          }`}
        >
          <Star aria-hidden="true" className={`h-4.5 w-4.5 ${favorite ? "fill-current" : ""}`} />
        </button>
        <button
          type="button"
          onClick={() => onToggleComparison?.(fund)}
          aria-label={`${comparing ? "移出对比" : "加入对比"}${fund.name}`}
          aria-pressed={comparing}
          disabled={!onToggleComparison}
          className={`grid h-9 w-9 place-items-center rounded-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-default disabled:opacity-40 ${
            comparing ? "bg-brand-50 text-brand-700" : "text-slate-300 hover:bg-brand-50 hover:text-brand-700"
          }`}
        >
          {comparing ? <Check aria-hidden="true" className="h-4.5 w-4.5" /> : <Plus aria-hidden="true" className="h-4.5 w-4.5" />}
        </button>
      </div>
    </td>
  );
}

export interface FundTableProps {
  records: FundRecord[];
  variant: FundTableVariant;
  sort?: FundTableSort;
  onSort?: (key: FundSortKey) => void;
  favoriteIds?: ReadonlySet<string>;
  comparisonCodes?: ReadonlySet<string>;
  /** Compatibility input for integrations that serialize record ids. */
  comparisonIds?: ReadonlySet<string>;
  onToggleFavorite?: (fund: FundRecord) => void;
  onToggleComparison?: (fund: FundRecord) => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  ariaLabel?: string;
  className?: string;
}

export function FundTable({
  records,
  variant,
  sort,
  onSort,
  favoriteIds = new Set<string>(),
  comparisonCodes = new Set<string>(),
  comparisonIds = new Set<string>(),
  onToggleFavorite,
  onToggleComparison,
  loading = false,
  error = null,
  onRetry,
  emptyTitle = "没有找到匹配的基金",
  emptyDescription = "尝试更换关键词或清除筛选条件。",
  ariaLabel = "基金列表",
  className = "",
}: FundTableProps) {
  const groupCounts = new Map<string, number>();
  records.forEach((record) => groupCounts.set(record.parentId, (groupCounts.get(record.parentId) ?? 0) + 1));
  const isEtf = variant === "etf";
  const columnCount = isEtf ? 11 : 12;

  if (error) {
    return (
      <section className={`rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm ${className}`} role="alert">
        <CircleAlert aria-hidden="true" className="mx-auto h-8 w-8 text-rose-500" />
        <h3 className="mt-3 font-semibold text-slate-900">基金数据暂时无法加载</h3>
        <p className="mx-auto mt-1 max-w-lg text-sm leading-6 text-slate-500">{error}</p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <RefreshCw aria-hidden="true" className="h-4 w-4" /> 重新加载
          </button>
        ) : null}
      </section>
    );
  }

  if (!loading && records.length === 0) {
    return (
      <section className={`rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm ${className}`}>
        <SearchX aria-hidden="true" className="mx-auto h-9 w-9 text-slate-300" />
        <h3 className="mt-3 font-semibold text-slate-800">{emptyTitle}</h3>
        <p className="mt-1 text-sm text-slate-500">{emptyDescription}</p>
      </section>
    );
  }

  return (
    <section className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      <div className="w-full overflow-x-auto overscroll-x-contain" tabIndex={0} aria-label={`${ariaLabel}，可横向滚动`}>
        <table className="w-full min-w-[1320px] border-separate border-spacing-0 text-sm">
          <caption className="sr-only">{ariaLabel}</caption>
          <thead className="bg-slate-50/90">
            <tr>
              <PlainHeader align="center">收藏 / 对比</PlainHeader>
              <SortableHeader sortKey="code" label="代码" sort={sort} onSort={onSort} align="left" />
              <SortableHeader
                sortKey="name"
                label="基金名称"
                sort={sort}
                onSort={onSort}
                align="left"
                className="sticky left-0 z-20 min-w-[250px] border-r border-slate-100 bg-slate-50 shadow-[8px_0_14px_-14px_rgba(15,23,42,0.7)]"
              />
              {isEtf ? <PlainHeader>跟踪指数</PlainHeader> : null}
              {variant === "active" ? <PlainHeader>投资标签</PlainHeader> : null}
              {!isEtf ? <SortableHeader sortKey="shareClass" label="份额 / 币种" sort={sort} onSort={onSort} align="left" /> : null}
              <SortableHeader sortKey="annualFee" label="年费率" sort={sort} onSort={onSort} />
              <SortableHeader sortKey="assetSizeCny100m" label="规模（亿元）" sort={sort} onSort={onSort} />
              <SortableHeader sortKey="ytdReturn" label="今年以来" sort={sort} onSort={onSort} />
              <SortableHeader sortKey="oneYearReturn" label="近一年" sort={sort} onSort={onSort} />
              <SortableHeader sortKey="previousDayReturn" label="昨日涨跌" sort={sort} onSort={onSort} />
              {variant !== "active" ? (
                <SortableHeader sortKey="trackingError" label="跟踪误差" sort={sort} onSort={onSort} />
              ) : null}
              {isEtf ? (
                <SortableHeader
                  sortKey="premiumRate"
                  label="溢价率"
                  sort={sort}
                  onSort={onSort}
                  className="sticky right-0 z-20 border-l border-slate-100 bg-slate-50"
                />
              ) : (
                <>
                  <SortableHeader sortKey="purchaseLimitCny" label="申购上限" sort={sort} onSort={onSort} />
                  <PlainHeader align="right" className="sticky right-0 z-20 min-w-[116px] border-l border-slate-100 bg-slate-50">
                    支付宝状态
                  </PlainHeader>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 7 }, (_, index) => (
                  <tr key={index} aria-hidden="true" className="animate-pulse">
                    {Array.from({ length: columnCount }, (__, cellIndex) => (
                      <td key={cellIndex} className="border-t border-slate-100 px-3 py-4">
                        <span className="block h-4 rounded bg-slate-100" />
                      </td>
                    ))}
                  </tr>
                ))
              : records.map((fund, index) => {
                  const startsGroup = index === 0 || records[index - 1]?.parentId !== fund.parentId;
                  const groupCount = groupCounts.get(fund.parentId) ?? 1;
                  return (
                    <tr
                      key={fund.id}
                      className={`group transition-colors hover:bg-slate-50 ${
                        startsGroup && index > 0 ? "[&>td]:border-t-[6px] [&>td]:border-t-slate-100" : "[&>td]:border-t [&>td]:border-t-slate-100"
                      }`}
                    >
                      <RowActions
                        fund={fund}
                        favorite={favoriteIds.has(fund.id)}
                        comparing={comparisonCodes.has(fund.code) || comparisonIds.has(fund.id)}
                        onToggleFavorite={onToggleFavorite}
                        onToggleComparison={onToggleComparison}
                      />
                      <td className="whitespace-nowrap px-3 py-3.5 font-mono text-xs font-semibold tracking-wide text-brand-700">
                        {fund.code}
                      </td>
                      <FundNameCell fund={fund} groupCount={groupCount} startsGroup={startsGroup} />
                      {isEtf ? (
                        <td className="min-w-[140px] px-3 py-3.5 text-left text-xs text-slate-600">{fund.benchmark || "—"}</td>
                      ) : null}
                      {variant === "active" ? (
                        <td className="min-w-[160px] px-3 py-3.5 text-left">
                          <div className="flex max-w-[190px] flex-wrap gap-1">
                            {fund.tags.length ? fund.tags.slice(0, 3).map((tag) => (
                              <span key={tag} className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
                                {tag}
                              </span>
                            )) : <span className="text-slate-400">—</span>}
                          </div>
                        </td>
                      ) : null}
                      {!isEtf ? (
                        <td className="whitespace-nowrap px-3 py-3.5 text-left">
                          <span className="font-medium text-slate-700">{fund.shareClass}</span>
                          <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                            {fund.currency === "CNY" ? "人民币" : "美元"}
                          </span>
                        </td>
                      ) : null}
                      <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums text-slate-600">
                        {formatPercentage(fund.annualFee)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right font-semibold tabular-nums text-slate-800">
                        {fund.assetSizeCny100m == null ? "—" : numberFormatter.format(fund.assetSizeCny100m)}
                      </td>
                      <td className="px-3 py-3.5 text-right"><ReturnMetric value={fund.ytdReturn} /></td>
                      <td className="px-3 py-3.5 text-right"><ReturnMetric value={fund.oneYearReturn} /></td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right">
                        <span className={`font-semibold tabular-nums ${valueTone(fund.previousDayReturn)}`}>
                          {formatSignedPercentage(fund.previousDayReturn)}
                        </span>
                        <span className="mt-1 block text-[10px] font-normal text-slate-400">净值 {fund.navDate ? fund.navDate.slice(5) : "—"}</span>
                      </td>
                      {variant !== "active" ? (
                        <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums text-slate-600">
                          {formatPercentage(fund.trackingError)}
                        </td>
                      ) : null}
                      {isEtf ? (
                        <td className="sticky right-0 z-10 whitespace-nowrap border-l border-slate-100 bg-white px-3 py-3.5 text-right transition-colors group-hover:bg-slate-50">
                          <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold tabular-nums ${
                            fund.premiumRate == null
                              ? "border-slate-200 bg-slate-50 text-slate-400"
                              : fund.premiumRate > 1
                                ? "border-rose-200 bg-rose-50 text-rose-600"
                                : "border-amber-200 bg-amber-50 text-amber-700"
                          }`}>
                            {formatSignedPercentage(fund.premiumRate)}
                          </span>
                        </td>
                      ) : (
                        <>
                          <td className="whitespace-nowrap px-3 py-3.5 text-right text-xs tabular-nums text-slate-600">
                            {formatLimit(fund)}
                          </td>
                          <td className="sticky right-0 z-10 min-w-[116px] whitespace-nowrap border-l border-slate-100 bg-white px-3 py-3.5 text-right transition-colors group-hover:bg-slate-50">
                            <PurchaseStatusBadge fund={fund} />
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>
      {!loading ? (
        <p className="border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-400 sm:hidden">
          左右滑动查看完整数据；基金名称与{isEtf ? "溢价率" : "申购状态"}会固定显示。
        </p>
      ) : null}
    </section>
  );
}
