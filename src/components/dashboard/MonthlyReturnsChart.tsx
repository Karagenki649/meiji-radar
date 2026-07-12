import { useId, useMemo } from "react";
import type { EChartsOption } from "echarts";
import ReactEChartsCore from "echarts-for-react/lib/core";
import { echarts } from "./chartRuntime";
import { ChartState } from "./ChartState";
import type { MonthlyReturnPoint } from "./types";

export interface MonthlyReturnsChartProps {
  data: MonthlyReturnPoint[];
  loading?: boolean;
  title?: string;
  subtitle?: string;
}

const percentLabel = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;

export function MonthlyReturnsChart({
  data,
  loading = false,
  title = "纳指 100 vs 标普 500 · 月度收益",
  subtitle = "最近 12 个月（基金收益中位数）",
}: MonthlyReturnsChartProps) {
  const titleId = useId();
  const visibleData = data.slice(-12);
  const hasValues = visibleData.some(
    (point) => point.nasdaq100 !== null || point.sp500 !== null,
  );
  const option = useMemo<EChartsOption>(
    () => ({
      animationDuration: 450,
      color: ["#1487e3", "#0f9a9a"],
      aria: {
        enabled: true,
        decal: { show: true },
        label: { description: `${title}。${subtitle}。` },
      },
      grid: { left: 8, right: 8, top: 38, bottom: 4, containLabel: true },
      legend: {
        top: 0,
        right: 0,
        itemWidth: 12,
        itemHeight: 8,
        textStyle: { color: "#64748b", fontSize: 11 },
      },
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(15, 23, 42, 0.94)",
        borderWidth: 0,
        textStyle: { color: "#fff" },
        valueFormatter: (value) => (typeof value === "number" ? percentLabel(value) : "暂无"),
      },
      xAxis: {
        type: "category",
        data: visibleData.map((point) => point.month),
        axisTick: { show: false },
        axisLine: { lineStyle: { color: "#dbe3ec" } },
        axisLabel: { color: "#94a3b8", fontSize: 11, hideOverlap: true },
      },
      yAxis: {
        type: "value",
        axisLabel: { color: "#94a3b8", formatter: "{value}%", fontSize: 11 },
        splitLine: { lineStyle: { color: "#e8edf3", type: "dashed" } },
      },
      series: [
        {
          name: "纳指 100",
          type: "bar",
          barMaxWidth: 18,
          itemStyle: { borderRadius: [4, 4, 0, 0] },
          data: visibleData.map((point) => point.nasdaq100 ?? "-"),
        },
        {
          name: "标普 500",
          type: "bar",
          barMaxWidth: 18,
          itemStyle: { borderRadius: [4, 4, 0, 0] },
          data: visibleData.map((point) => point.sp500 ?? "-"),
        },
      ],
    }),
    [subtitle, title, visibleData],
  );

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-6" aria-labelledby={titleId}>
      <header>
        <h2 id={titleId} className="text-base font-semibold text-slate-800">
          {title}
        </h2>
        <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
      </header>
      <div className="mt-4" aria-busy={loading}>
        {loading || visibleData.length === 0 || !hasValues ? (
          <ChartState loading={loading} message="暂无月度收益数据" />
        ) : (
          <div role="img" aria-label={`${title}，展示最近 ${visibleData.length} 个月的基金收益中位数对比`}>
            <ReactEChartsCore
              echarts={echarts}
              option={option}
              notMerge
              lazyUpdate
              style={{ height: 320, width: "100%" }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
