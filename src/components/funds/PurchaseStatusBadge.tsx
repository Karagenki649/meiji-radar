import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Clock3, ExternalLink, Info, ShieldCheck } from "lucide-react";
import type { FundRecord, PurchaseStatus } from "./types";

const MAX_VERIFICATION_AGE_DAYS = 7;

const statusPresentation: Record<
  PurchaseStatus,
  { label: string; className: string; dotClassName: string }
> = {
  open: {
    label: "开放",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dotClassName: "bg-emerald-500",
  },
  limited: {
    label: "限购",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    dotClassName: "bg-amber-500",
  },
  suspended: {
    label: "暂停",
    className: "border-rose-200 bg-rose-50 text-rose-700",
    dotClassName: "bg-rose-500",
  },
  not_listed: {
    label: "未上架",
    className: "border-slate-200 bg-slate-100 text-slate-600",
    dotClassName: "bg-slate-400",
  },
  unknown: {
    label: "待核验",
    className: "border-slate-300 bg-white text-slate-600",
    dotClassName: "bg-slate-400",
  },
};

const evidenceLabels: Record<string, string> = {
  manual_alipay_check: "支付宝人工核验",
  ant_channel_notice: "蚂蚁渠道公告",
  general_notice: "基金公司一般公告",
  unknown: "暂无可靠证据",
};

export function isVerificationStale(
  verifiedAt: string | null,
  now = new Date(),
  maximumAgeDays = MAX_VERIFICATION_AGE_DAYS,
): boolean {
  if (!verifiedAt) return true;
  const verifiedTime = Date.parse(verifiedAt);
  if (!Number.isFinite(verifiedTime)) return true;
  return now.getTime() - verifiedTime > maximumAgeDays * 24 * 60 * 60 * 1_000;
}

/**
 * A stale or weakly-evidenced positive state must never be presented as currently purchasable.
 */
export function getEffectivePurchaseStatus(fund: FundRecord, now = new Date()): PurchaseStatus {
  const status = fund.purchaseStatus ?? "unknown";
  if (status !== "open" && status !== "limited") return status;

  const hasStrongEvidence =
    fund.evidenceType === "manual_alipay_check" || fund.evidenceType === "ant_channel_notice";
  return hasStrongEvidence && !fund.verificationExpired && !isVerificationStale(fund.verifiedAt, now)
    ? status
    : "unknown";
}

function formatVerifiedAt(value: string | null): string {
  if (!value) return "尚未核验";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "核验时间无效";
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

interface PopoverPosition {
  top?: number;
  bottom?: number;
  left: number;
}

export interface PurchaseStatusBadgeProps {
  fund: FundRecord;
  now?: Date;
  className?: string;
}

export function PurchaseStatusBadge({ fund, now = new Date(), className = "" }: PurchaseStatusBadgeProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<PopoverPosition>({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();
  const effectiveStatus = getEffectivePurchaseStatus(fund, now);
  const presentation = statusPresentation[effectiveStatus];
  const stale = fund.verificationExpired || isVerificationStale(fund.verifiedAt, now);

  useEffect(() => {
    if (!open) return;

    const placePopover = () => {
      const trigger = triggerRef.current?.getBoundingClientRect();
      if (!trigger) return;
      const width = Math.min(320, window.innerWidth - 24);
      const left = Math.max(12, Math.min(window.innerWidth - width - 12, trigger.right - width));
      const roomBelow = window.innerHeight - trigger.bottom;
      setPosition(
        roomBelow >= 260
          ? { top: trigger.bottom + 8, left }
          : { bottom: window.innerHeight - trigger.top + 8, left },
      );
    };

    const closeOnOutsidePointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !popoverRef.current?.contains(target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    placePopover();
    document.addEventListener("mousedown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", placePopover);
    window.addEventListener("scroll", placePopover, true);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", placePopover);
      window.removeEventListener("scroll", placePopover, true);
    };
  }, [open]);

  const originalPresentation = statusPresentation[fund.purchaseStatus ?? "unknown"];

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={popoverId}
        aria-label={`${fund.name}：${presentation.label}，查看申购状态依据`}
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex min-h-8 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold transition hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${presentation.className} ${className}`}
      >
        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${presentation.dotClassName}`} />
        {presentation.label}
        {stale ? <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5" /> : <Info aria-hidden="true" className="h-3.5 w-3.5 opacity-70" />}
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={popoverRef}
              id={popoverId}
              role="dialog"
              aria-label={`${fund.name}申购状态依据`}
              style={{
                position: "fixed",
                top: position.top,
                bottom: position.bottom,
                left: position.left,
                width: "min(320px, calc(100vw - 24px))",
              }}
              className="z-[80] rounded-2xl border border-slate-200 bg-white p-4 text-left text-sm text-slate-700 shadow-2xl"
            >
              <div className="flex items-start gap-2.5">
                {stale ? (
                  <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                ) : (
                  <ShieldCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                )}
                <div>
                  <p className="font-semibold text-slate-900">
                    {stale ? "核验已过期" : `${presentation.label}状态已核验`}
                  </p>
                  {effectiveStatus !== (fund.purchaseStatus ?? "unknown") ? (
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      上次记录为“{originalPresentation.label}”，因证据不足或超过 7 天，当前按“待核验”展示。
                    </p>
                  ) : null}
                </div>
              </div>

              <dl className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <dt className="shrink-0 text-slate-500">证据</dt>
                  <dd className="text-right font-medium text-slate-700">
                    {fund.evidenceLabel || evidenceLabels[fund.evidenceType ?? "unknown"] || "暂无可靠证据"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="flex shrink-0 items-center gap-1 text-slate-500">
                    <Clock3 aria-hidden="true" className="h-3.5 w-3.5" /> 核验时间
                  </dt>
                  <dd className="text-right tabular-nums text-slate-700">{formatVerifiedAt(fund.verifiedAt)}</dd>
                </div>
                {fund.purchaseStatus === "limited" ? (
                  <div className="flex items-start justify-between gap-3">
                    <dt className="shrink-0 text-slate-500">限购额度</dt>
                    <dd className="text-right font-semibold text-slate-800">
                      {fund.purchaseLimitCny == null
                        ? "额度待核验"
                        : `${new Intl.NumberFormat("zh-CN").format(fund.purchaseLimitCny)} 元`}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {fund.purchaseNote ? (
                <p className="mt-3 rounded-lg border border-slate-100 bg-white text-xs leading-5 text-slate-500">
                  {fund.purchaseNote}
                </p>
              ) : null}

              {fund.evidenceUrl ? (
                <a
                  href={fund.evidenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-brand-700 hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  查看来源 <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              ) : (
                <p className="mt-3 text-xs text-slate-400">暂无可公开访问的来源链接</p>
              )}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
