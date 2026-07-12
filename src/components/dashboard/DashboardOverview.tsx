import { DataHealthBanner } from "./DataHealthBanner";
import { EtfPremiumChart } from "./EtfPremiumChart";
import { MonthlyReturnsChart } from "./MonthlyReturnsChart";
import { SummaryCards } from "./SummaryCards";
import type {
  DashboardHealthStatus,
  DashboardOverviewData,
  EtfOption,
  EtfPremiumFund,
  SummaryMetric,
} from "./types";

export interface DashboardOverviewProps {
  data?: DashboardOverviewData | null;
  etfOptions?: EtfOption[];
  loading?: boolean;
  errorMessage?: string;
  className?: string;
}

const percent = (value: number | null, digits = 1) =>
  value === null || !Number.isFinite(value) ? "—" : `${value > 0 ? "+" : ""}${value.toFixed(digits)}%`;

const normaliseHealthStatus = (health: string, loading: boolean): DashboardHealthStatus => {
  if (loading) return "loading";
  const normalised = health.toLowerCase();
  if (["healthy", "fresh", "ok"].includes(normalised)) return "healthy";
  if (["stale", "outdated", "expired"].includes(normalised)) return "stale";
  return "degraded";
};

const buildMetrics = (data: DashboardOverviewData | null | undefined): SummaryMetric[] => {
  if (!data) return [];
  const { stats } = data;

  return [
    {
      id: "nasdaq-one-year",
      label: "纳指被动近一年",
      value: percent(stats.nasdaqOneYearMedian),
      helper: "基金收益中位数",
      tone: "blue",
    },
    {
      id: "sp500-one-year",
      label: "标普被动近一年",
      value: percent(stats.sp500OneYearMedian),
      helper: "基金收益中位数",
      tone: "cyan",
    },
    {
      id: "active-one-year",
      label: "美股主动近一年",
      value: percent(stats.activeOneYearMedian),
      helper: "基金收益中位数",
      tone: "violet",
    },
    {
      id: "monitored-funds",
      label: "监控基金",
      value: stats.monitoredCount.toLocaleString("zh-CN"),
      helper: `快照记录 ${stats.purchasableCount} 只可申购 · 其中 ${stats.limitedCount} 只限购`,
      tone: "green",
    },
    {
      id: "etf-premium",
      label: "场内 ETF 溢价中位数",
      value: percent(stats.etfPremiumMedian, 2),
      helper: "以最近有效行情计算",
      tone: "amber",
    },
  ];
};

const buildPremiumFunds = (
  data: DashboardOverviewData | null | undefined,
  etfOptions: EtfOption[],
): EtfPremiumFund[] => {
  if (!data) return [];
  const names = new Map(etfOptions.map((fund) => [fund.code, fund.name]));
  return Object.entries(data.premiumSeriesByCode).map(([code, points]) => ({
    code,
    name: names.get(code) ?? "场内 ETF",
    points,
  }));
};

export function DashboardOverview({
  data,
  etfOptions = [],
  loading = false,
  errorMessage,
  className = "",
}: DashboardOverviewProps) {
  const healthStatus = data
    ? normaliseHealthStatus(data.snapshot.health, loading)
    : loading
      ? "loading"
      : "degraded";
  const healthMessage = errorMessage ?? (!data && !loading ? "暂时无法读取总览数据，请稍后重试。" : undefined);

  return (
    <div className={`space-y-4 sm:space-y-6 ${className}`}>
      <DataHealthBanner
        status={healthStatus}
        updatedAt={data?.snapshot.asOf}
        label={data?.snapshot.label}
        isSnapshot={data?.snapshot.isSnapshot}
        message={healthMessage}
      />

      <SummaryCards metrics={buildMetrics(data)} loading={loading} />

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-2">
        <MonthlyReturnsChart data={data?.monthlyReturns ?? []} loading={loading} />
        <EtfPremiumChart funds={buildPremiumFunds(data, etfOptions)} loading={loading} />
      </div>
    </div>
  );
}
