import { useEffect, useId, useMemo, useState } from "react";
import type { EChartsOption } from "echarts";
import ReactEChartsCore from "echarts-for-react/lib/core";
import { echarts } from "./chartRuntime";
import { ChartState } from "./ChartState";
import type { EtfPremiumFund } from "./types";

export interface EtfPremiumChartProps {
  funds: EtfPremiumFund[];
  loading?: boolean;
  initialFundCode?: string;
  onFundChange?: (fundCode: string) => void;
}

const percentLabel = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;

export function EtfPremiumChart({
  funds,
  loading = false,
  initialFundCode,
  onFundChange,
}: EtfPremiumChartProps) {
  const titleId = useId();
  const selectId = useId();
  const [selectedCode, setSelectedCode] = useState(initialFundCode ?? funds[0]?.code ?? "");

  useEffect(() => {
    if (!funds.some((fund) => fund.code === selectedCode)) {
      setSelectedCode(initialFundCode ?? funds[0]?.code ?? "");
    }
  }, [funds, initialFundCode, selectedCode]);

  const selectedFund = funds.find((fund) => fund.code === selectedCode) ?? funds[0];
  const points = selectedFund?.points.slice(-30) ?? [];
  const hasValues = points.some((point) => point.premiumRate !== null);
  const option = useMemo<EChartsOption>(
    () => ({
      animationDuration: 450,
      color: ["#d97706"],
      aria: {
        enabled: true,
        decal: { show: true },
        label: {
          description: `${selectedFund?.name ?? "场内 ETF"} 最近 ${points.length} 个交易日溢价率走势。`,
        },
      },
      grid: { left: 8, right: 8, top: 18, bottom: 4, containLabel: true },
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(15, 23, 42, 0.94)",
        borderWidth: 0,
        textStyle: { color: "#fff" },
        valueFormatter: (value) => (typeof value === "number" ? percentLabel(value) : "暂无"),
      },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: points.map((point) => point.date),
        axisTick: { show: false },
        axisLine: { lineStyle: { color: "#dbe3ec" } },
        axisLabel: { color: "#94a3b8", fontSize: 11, hideOverlap: true },
      },
      yAxis: {
        type: "value",
        scale: true,
        axisLabel: { color: "#94a3b8", formatter: "{value}%", fontSize: 11 },
        splitLine: { lineStyle: { color: "#e8edf3", type: "dashed" } },
      },
      series: [
        {
          name: "溢价率",
          type: "line",
          smooth: 0.25,
          symbol: "circle",
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2 },
          areaStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(217, 119, 6, 0.24)" },
                { offset: 1, color: "rgba(217, 119, 6, 0.02)" },
              ],
            },
          },
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: { color: "#94a3b8", type: "dashed" },
            label: { color: "#64748b", formatter: "0%" },
            data: [{ yAxis: 0 }],
          },
          data: points.map((point) => point.premiumRate ?? "-"),
        },
      ],
    }),
    [points, selectedFund?.name],
  );

  const handleFundChange = (nextCode: string) => {
    setSelectedCode(nextCode);
    onFundChange?.(nextCode);
  };

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-6" aria-labelledby={titleId}>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id={titleId} className="text-base font-semibold text-slate-800">
            场内 ETF 溢价走势
          </h2>
          <p className="mt-1 text-xs text-slate-400">最近 30 个交易日</p>
        </div>
        {funds.length > 0 ? (
          <div className="w-full sm:w-auto">
            <label htmlFor={selectId} className="sr-only">
              选择要查看的场内 ETF
            </label>
            <select
              id={selectId}
              value={selectedFund?.code ?? ""}
              onChange={(event) => handleFundChange(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 sm:min-h-9 sm:w-64"
            >
              {funds.map((fund) => (
                <option key={fund.code} value={fund.code}>
                  {fund.code} {fund.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </header>
      <div className="mt-4" aria-busy={loading}>
        {loading || !selectedFund || points.length === 0 || !hasValues ? (
          <ChartState loading={loading} message="暂无场内 ETF 溢价数据" />
        ) : (
          <div role="img" aria-label={`${selectedFund.code} ${selectedFund.name} 最近 ${points.length} 个交易日溢价率走势`}>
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
