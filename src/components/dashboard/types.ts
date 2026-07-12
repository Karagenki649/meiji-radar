export type DashboardHealthStatus = "healthy" | "stale" | "degraded" | "loading";

export type SummaryTone = "blue" | "cyan" | "violet" | "amber" | "green";

export interface SummaryMetric {
  id: string;
  label: string;
  value: string;
  helper?: string;
  tone?: SummaryTone;
}

export interface MonthlyReturnPoint {
  month: string;
  nasdaq100: number | null;
  sp500: number | null;
}

export interface PremiumPoint {
  date: string;
  premiumRate: number | null;
}

export interface EtfPremiumFund {
  code: string;
  name: string;
  points: PremiumPoint[];
}

export interface EtfOption {
  code: string;
  name: string;
}

export interface DashboardOverviewData {
  snapshot: {
    asOf: string;
    label: string;
    isSnapshot: boolean;
    health: string;
  };
  stats: {
    nasdaqOneYearMedian: number | null;
    sp500OneYearMedian: number | null;
    activeOneYearMedian: number | null;
    monitoredCount: number;
    purchasableCount: number;
    limitedCount: number;
    etfPremiumMedian: number | null;
  };
  monthlyReturns: MonthlyReturnPoint[];
  premiumSeriesByCode: Record<string, PremiumPoint[]>;
}
