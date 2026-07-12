import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Scale, Trash2, X } from "lucide-react";
import { PurchaseStatusBadge } from "./PurchaseStatusBadge";
import type { FundRecord } from "./types";

const numberFormatter = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 });

function percent(value: number | null, signed = false): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const prefix = signed ? (value >= 0 ? "+" : "−") : "";
  return `${prefix}${numberFormatter.format(signed ? Math.abs(value) : value)}%`;
}

function returnTone(value: number | null): string {
  if (value == null) return "text-slate-400";
  if (value > 0) return "text-emerald-600";
  if (value < 0) return "text-rose-600";
  return "text-slate-600";
}

function ComparisonMetric({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-10 items-center justify-between gap-3 border-t border-slate-100 py-2.5 text-xs">
      <dt className="shrink-0 text-slate-400">{label}</dt>
      <dd className="min-w-0 text-right font-medium text-slate-700">{children}</dd>
    </div>
  );
}

function ComparisonCard({ fund, onRemove }: { fund: FundRecord; onRemove: (fund: FundRecord) => void }) {
  const isEtf = fund.category === "on_exchange_etf";
  return (
    <article className="min-w-[220px] rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-xs font-semibold tracking-wide text-brand-700">{fund.code}</p>
          <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-slate-900" title={fund.name}>
            {fund.name}
          </h3>
          <p className="mt-1 truncate text-[11px] text-slate-400" title={fund.parentName}>{fund.parentName}</p>
        </div>
        <button
          type="button"
          onClick={() => onRemove(fund)}
          aria-label={`移出对比：${fund.name}`}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      <dl className="mt-3">
        <ComparisonMetric label="份额 / 币种">
          {isEtf ? "场内 ETF" : `${fund.shareClass} · ${fund.currency === "CNY" ? "人民币" : "美元"}`}
        </ComparisonMetric>
        <ComparisonMetric label="跟踪基准"><span className="line-clamp-2">{fund.benchmark || "—"}</span></ComparisonMetric>
        <ComparisonMetric label="规模">{fund.assetSizeCny100m == null ? "—" : `${numberFormatter.format(fund.assetSizeCny100m)} 亿元`}</ComparisonMetric>
        <ComparisonMetric label="年费率">{percent(fund.annualFee)}</ComparisonMetric>
        <ComparisonMetric label="今年以来">
          <span className={`tabular-nums ${returnTone(fund.ytdReturn)}`}>{percent(fund.ytdReturn, true)}</span>
        </ComparisonMetric>
        <ComparisonMetric label="近一年">
          <span className={`tabular-nums ${returnTone(fund.oneYearReturn)}`}>{percent(fund.oneYearReturn, true)}</span>
        </ComparisonMetric>
        <ComparisonMetric label="昨日涨跌">
          <span className={`tabular-nums ${returnTone(fund.previousDayReturn)}`}>{percent(fund.previousDayReturn, true)}</span>
        </ComparisonMetric>
        <ComparisonMetric label="净值日期">{fund.navDate || "—"}</ComparisonMetric>
        {fund.category !== "us_active" ? (
          <ComparisonMetric label="跟踪误差">{percent(fund.trackingError)}</ComparisonMetric>
        ) : null}
        {isEtf ? (
          <ComparisonMetric label="溢价率">
            <span className={`tabular-nums ${fund.premiumRate != null && fund.premiumRate > 1 ? "text-rose-600" : "text-amber-700"}`}>
              {percent(fund.premiumRate, true)}
            </span>
          </ComparisonMetric>
        ) : (
          <ComparisonMetric label="支付宝状态"><PurchaseStatusBadge fund={fund} /></ComparisonMetric>
        )}
      </dl>
    </article>
  );
}

export interface ComparisonDrawerProps {
  open: boolean;
  records: FundRecord[];
  onClose: () => void;
  onRemove: (fund: FundRecord) => void;
  onClear: () => void;
  maximum?: number;
}

export function ComparisonDrawer({
  open,
  records,
  onClose,
  onRemove,
  onClear,
  maximum = 3,
}: ComparisonDrawerProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const visibleRecords = records.slice(0, maximum);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose, open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[70]" role="presentation">
      <button
        type="button"
        aria-label="关闭基金对比"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-slate-950/30 backdrop-blur-[1px]"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="absolute inset-y-0 right-0 flex w-full max-w-[780px] flex-col border-l border-slate-200 bg-slate-50 shadow-2xl"
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <Scale aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 id={titleId} className="font-semibold text-slate-900">基金对比</h2>
              <p className="text-xs text-slate-500">已选 {visibleRecords.length}/{maximum} 只，最多同时对比 {maximum} 只</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {visibleRecords.length ? (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" /> 清空
              </button>
            ) : null}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="关闭对比抽屉"
              className="grid h-10 w-10 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 sm:p-6">
          {visibleRecords.length ? (
            <div
              className="grid min-w-max gap-3"
              style={{ gridTemplateColumns: `repeat(${visibleRecords.length}, minmax(220px, 1fr))` }}
            >
              {visibleRecords.map((fund) => <ComparisonCard key={fund.id} fund={fund} onRemove={onRemove} />)}
            </div>
          ) : (
            <div className="grid min-h-[50vh] place-items-center text-center">
              <div>
                <Scale aria-hidden="true" className="mx-auto h-10 w-10 text-slate-300" />
                <h3 className="mt-3 font-semibold text-slate-800">还没有选择基金</h3>
                <p className="mt-1 text-sm text-slate-500">在基金列表中点击“＋”加入对比。</p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>,
    document.body,
  );
}
