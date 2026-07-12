import type { SummaryMetric, SummaryTone } from "./types";

export interface SummaryCardsProps {
  metrics: SummaryMetric[];
  loading?: boolean;
}

const toneClasses: Record<SummaryTone, { accent: string; value: string; glow: string }> = {
  blue: {
    accent: "bg-brand-500",
    value: "text-brand-600",
    glow: "bg-brand-100/70",
  },
  cyan: {
    accent: "bg-cyan-500",
    value: "text-cyan-700",
    glow: "bg-cyan-100/70",
  },
  violet: {
    accent: "bg-violet-500",
    value: "text-violet-700",
    glow: "bg-violet-100/70",
  },
  amber: {
    accent: "bg-amber-500",
    value: "text-amber-700",
    glow: "bg-amber-100/70",
  },
  green: {
    accent: "bg-emerald-500",
    value: "text-emerald-700",
    glow: "bg-emerald-100/70",
  },
};

function SummaryCardSkeleton() {
  return (
    <div className="min-h-32 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card last:col-span-2 sm:last:col-span-1">
      <div className="h-3 w-20 rounded-full bg-slate-200" />
      <div className="mt-5 h-8 w-28 rounded-lg bg-slate-200" />
      <div className="mt-3 h-3 w-24 rounded-full bg-slate-100" />
    </div>
  );
}

export function SummaryCards({ metrics, loading = false }: SummaryCardsProps) {
  return (
    <section aria-label="市场摘要" aria-busy={loading}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
        {loading
          ? Array.from({ length: 5 }, (_, index) => <SummaryCardSkeleton key={index} />)
          : metrics.map((metric) => {
              const tone = toneClasses[metric.tone ?? "blue"];

              return (
                <article
                  key={metric.id}
                  className="relative min-h-32 min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card last:col-span-2 sm:last:col-span-1 sm:p-5"
                >
                  <span
                    className={`absolute left-0 top-5 h-8 w-1 rounded-r-full ${tone.accent}`}
                    aria-hidden="true"
                  />
                  <span
                    className={`absolute -right-7 -top-8 h-24 w-24 rounded-full blur-2xl ${tone.glow}`}
                    aria-hidden="true"
                  />
                  <p className="relative truncate text-xs font-medium text-slate-500 sm:text-sm" title={metric.label}>
                    {metric.label}
                  </p>
                  <p className={`relative mt-3 truncate text-2xl font-semibold tracking-tight sm:text-3xl ${tone.value}`}>
                    {metric.value}
                  </p>
                  {metric.helper ? (
                    <p className="relative mt-2 line-clamp-2 text-xs leading-5 text-slate-400" title={metric.helper}>
                      {metric.helper}
                    </p>
                  ) : null}
                </article>
              );
            })}
      </div>
      {!loading && metrics.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
          暂无市场摘要数据
        </p>
      ) : null}
    </section>
  );
}
