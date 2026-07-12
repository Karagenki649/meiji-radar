import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DashboardOverview } from "./DashboardOverview";
import { EtfPremiumChart } from "./EtfPremiumChart";
import type { DashboardOverviewData } from "./types";

vi.mock("echarts-for-react/lib/core", () => ({
  default: () => <div data-testid="echarts-canvas" />,
}));

afterEach(cleanup);

const data: DashboardOverviewData = {
  snapshot: {
    asOf: "2026-07-04",
    label: "最后核验快照",
    isSnapshot: true,
    health: "stale",
  },
  stats: {
    nasdaqOneYearMedian: 21.5,
    sp500OneYearMedian: 15.8,
    activeOneYearMedian: 31.6,
    monitoredCount: 51,
    purchasableCount: 41,
    limitedCount: 9,
    etfPremiumMedian: 4.52,
  },
  monthlyReturns: [
    { month: "2026-06", nasdaq100: 2.1, sp500: 1.5 },
    { month: "2026-07", nasdaq100: -0.4, sp500: 0.2 },
  ],
  premiumSeriesByCode: {
    "513100": [
      { date: "2026-07-03", premiumRate: 4.2 },
      { date: "2026-07-04", premiumRate: 4.5 },
    ],
  },
};

describe("DashboardOverview", () => {
  it("renders five summary metrics and both charts", () => {
    render(
      <DashboardOverview
        data={data}
        etfOptions={[{ code: "513100", name: "国泰纳斯达克100ETF" }]}
      />,
    );

    expect(screen.getAllByRole("article")).toHaveLength(5);
    expect(screen.getByText("+21.5%")).toBeInTheDocument();
    expect(screen.getByText("快照记录 41 只可申购 · 其中 9 只限购")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("数据已过期");
    expect(screen.getAllByTestId("echarts-canvas")).toHaveLength(2);
  });

  it("renders accessible loading and empty states", () => {
    const { rerender } = render(<DashboardOverview loading />);
    expect(screen.getAllByText("正在加载图表数据…")).toHaveLength(2);

    rerender(<DashboardOverview />);
    expect(screen.getByText("暂无市场摘要数据")).toBeInTheDocument();
    expect(screen.getByText("暂无月度收益数据")).toBeInTheDocument();
    expect(screen.getByText("暂无场内 ETF 溢价数据")).toBeInTheDocument();
  });
});

describe("EtfPremiumChart", () => {
  it("switches the selected ETF and reports the selected code", () => {
    const onFundChange = vi.fn();
    render(
      <EtfPremiumChart
        funds={[
          { code: "513100", name: "纳指 ETF", points: [{ date: "07-01", premiumRate: 2.1 }] },
          { code: "513500", name: "标普 ETF", points: [{ date: "07-01", premiumRate: 1.4 }] },
        ]}
        onFundChange={onFundChange}
      />,
    );

    fireEvent.change(screen.getByRole("combobox", { name: "选择要查看的场内 ETF" }), {
      target: { value: "513500" },
    });

    expect(onFundChange).toHaveBeenCalledWith("513500");
    expect(screen.getByRole("combobox")).toHaveValue("513500");
  });
});
