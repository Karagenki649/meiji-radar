import { Navigate, Route, Routes } from "react-router-dom";
import { DashboardOverview } from "./components/dashboard";
import AppFooter from "./components/layout/AppFooter";
import AppHeader from "./components/layout/AppHeader";
import PageIntro from "./components/layout/PageIntro";
import { dashboardData, fundRecords } from "./data";
import FundCategoryPage from "./pages/FundCategoryPage";
import WatchlistPage from "./pages/WatchlistPage";

function formatUpdateLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return value;
  return new Intl.DateTimeFormat("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
}

function OverviewPage() {
  const etfs = fundRecords
    .filter((fund) => fund.category === "on_exchange_etf")
    .map((fund) => ({ code: fund.code, name: fund.name }));

  return (
    <div className="space-y-5">
      <PageIntro
        title="美股基金全景"
        description="一处查看纳指、标普、美股主动 QDII 与场内 ETF 的收益表现、费率和申购证据。"
        accent="blue"
      />
      <DashboardOverview data={dashboardData} etfOptions={etfs} />
      <section className="surface-card grid gap-4 p-5 text-sm md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <h2 className="font-semibold text-slate-800">如何理解“支付宝状态”</h2>
          <p className="mt-1 leading-6 text-slate-500">“开放”需要近期人工核验；基金公司只确认蚂蚁代销、但没有当前货架证据时，会显示“待核验”。点击状态徽章可以查看证据类型、来源和核验时间。</p>
        </div>
        <a href="#/nasdaq" className="inline-flex min-h-10 items-center justify-center rounded-xl bg-slate-900 px-4 font-semibold text-white transition hover:bg-brand-700">开始查看基金</a>
      </section>
    </div>
  );
}

export default function App() {
  const snapshotLabel = dashboardData.snapshot.label;
  const headerStale = dashboardData.snapshot.health !== "fresh";

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-800">
      <AppHeader updatedAt={formatUpdateLabel(dashboardData.snapshot.asOf)} stale={headerStale} />
      <main className="mx-auto min-h-[calc(100vh-210px)] max-w-[1480px] px-4 py-6 lg:px-6 lg:py-8">
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/nasdaq" element={
            <FundCategoryPage
              records={fundRecords.filter((fund) => fund.category === "nasdaq_passive")}
              allRecords={fundRecords}
              category="nasdaq_passive"
              title="纳斯达克 100 被动基金"
              description="覆盖跟踪纳斯达克 100 的场外 QDII 各类份额，默认按近一年收益排序。"
              variant="passive"
              accent="blue"
              snapshotLabel={snapshotLabel}
              snapshotDate={dashboardData.snapshot.asOf}
              dataIsStale={headerStale}
            />
          } />
          <Route path="/sp500" element={
            <FundCategoryPage
              records={fundRecords.filter((fund) => fund.category === "sp500_passive")}
              allRecords={fundRecords}
              category="sp500_passive"
              title="标普 500 被动基金"
              description="比较跟踪标普 500 的场外 QDII 份额、费率、收益与蚂蚁渠道证据。"
              variant="passive"
              accent="cyan"
              snapshotLabel={snapshotLabel}
              snapshotDate={dashboardData.snapshot.asOf}
              dataIsStale={headerStale}
            />
          } />
          <Route path="/active" element={
            <FundCategoryPage
              records={fundRecords.filter((fund) => fund.category === "us_active")}
              allRecords={fundRecords}
              category="us_active"
              title="美股主动基金"
              description="以美国股票为主要投资方向的主动 QDII，按科技、成长、医疗等标签分类。"
              variant="active"
              accent="violet"
              snapshotLabel={snapshotLabel}
              snapshotDate={dashboardData.snapshot.asOf}
              dataIsStale={headerStale}
            />
          } />
          <Route path="/etf" element={
            <FundCategoryPage
              records={fundRecords.filter((fund) => fund.category === "on_exchange_etf")}
              allRecords={fundRecords}
              category="on_exchange_etf"
              title="场内 ETF（纳指 / 标普）"
              description="境内证券账户可交易的纳指与标普 ETF，重点关注跟踪误差和溢价风险。"
              variant="etf"
              accent="orange"
              snapshotLabel={snapshotLabel}
              snapshotDate={dashboardData.snapshot.asOf}
              dataIsStale={headerStale}
            />
          } />
          <Route path="/watchlist" element={<WatchlistPage records={fundRecords} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <AppFooter />
    </div>
  );
}
