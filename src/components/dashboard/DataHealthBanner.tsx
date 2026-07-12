import { CheckCircle2, Clock3, DatabaseZap, LoaderCircle, TriangleAlert } from "lucide-react";
import type { DashboardHealthStatus } from "./types";

export interface DataHealthBannerProps {
  status: DashboardHealthStatus;
  updatedAt?: string | null;
  label?: string;
  isSnapshot?: boolean;
  message?: string;
}

const statusPresentation = {
  healthy: {
    label: "数据正常",
    icon: CheckCircle2,
    container: "border-emerald-200 bg-emerald-50/80 text-emerald-900",
    badge: "bg-emerald-100 text-emerald-700",
  },
  stale: {
    label: "数据已过期",
    icon: Clock3,
    container: "border-amber-200 bg-amber-50/80 text-amber-950",
    badge: "bg-amber-100 text-amber-800",
  },
  degraded: {
    label: "使用备用数据",
    icon: TriangleAlert,
    container: "border-rose-200 bg-rose-50/80 text-rose-950",
    badge: "bg-rose-100 text-rose-700",
  },
  loading: {
    label: "正在更新",
    icon: LoaderCircle,
    container: "border-sky-200 bg-sky-50/80 text-sky-950",
    badge: "bg-sky-100 text-sky-700",
  },
} satisfies Record<DashboardHealthStatus, object>;

export function DataHealthBanner({
  status,
  updatedAt,
  label,
  isSnapshot = false,
  message,
}: DataHealthBannerProps) {
  const presentation = statusPresentation[status];
  const Icon = presentation.icon;
  const defaultMessage =
    status === "healthy"
      ? "各项指标已通过完整性校验。"
      : status === "stale"
        ? "自动更新暂未完成，页面保留最近一次有效数据。"
        : status === "degraded"
          ? "本次更新未完全成功，页面未用空值覆盖历史有效数据。"
          : "正在读取最近一次有效数据。";

  return (
    <section
      className={`flex flex-col gap-3 rounded-2xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${presentation.container}`}
      role={status === "healthy" || status === "loading" ? "status" : "alert"}
      aria-live="polite"
    >
      <div className="flex min-w-0 items-start gap-3 sm:items-center">
        <Icon
          className={`mt-0.5 h-5 w-5 shrink-0 sm:mt-0 ${status === "loading" ? "animate-spin" : ""}`}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${presentation.badge}`}>
              {presentation.label}
            </span>
            {isSnapshot ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium opacity-75">
                <DatabaseZap className="h-3.5 w-3.5" aria-hidden="true" />
                版本化快照
              </span>
            ) : null}
          </div>
          <p className="mt-1.5 text-sm leading-5 opacity-80">{message ?? defaultMessage}</p>
        </div>
      </div>
      <div className="shrink-0 text-xs leading-5 opacity-70 sm:text-right">
        {label ? <p className="font-medium">{label}</p> : null}
        <p>更新时间：{updatedAt || "待确认"}</p>
      </div>
    </section>
  );
}
