import { BarChart3, LoaderCircle } from "lucide-react";

interface ChartStateProps {
  loading?: boolean;
  message?: string;
}

export function ChartState({ loading = false, message = "暂无可展示的数据" }: ChartStateProps) {
  return (
    <div
      className="flex h-[280px] w-full flex-col items-center justify-center gap-3 rounded-2xl bg-slate-50/70 px-6 text-center sm:h-[320px]"
      role="status"
      aria-live="polite"
    >
      {loading ? (
        <LoaderCircle className="h-7 w-7 animate-spin text-brand-500" aria-hidden="true" />
      ) : (
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-slate-400 shadow-sm">
          <BarChart3 className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
      <p className="text-sm text-slate-500">{loading ? "正在加载图表数据…" : message}</p>
    </div>
  );
}
