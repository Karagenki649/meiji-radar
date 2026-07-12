import { BookmarkX, Scale } from "lucide-react";
import { useMemo, useState } from "react";
import { ComparisonDrawer } from "../components/funds/ComparisonDrawer";
import { FundTable } from "../components/funds/FundTable";
import { sortFundRecords } from "../components/funds/fundListUtils";
import PageIntro from "../components/layout/PageIntro";
import { useFundFavorites, useFundListUrlState } from "../hooks";
import type { FundRecord } from "../types";

export default function WatchlistPage({ records }: { records: FundRecord[] }) {
  const favorites = useFundFavorites();
  const listState = useFundListUrlState();
  const [drawerOpen, setDrawerOpen] = useState(listState.comparisonCodes.length > 0);
  const favoriteRecords = useMemo(() => records.filter((fund) => favorites.favoriteIds.has(fund.id)), [favorites.favoriteIds, records]);
  const comparisonSet = useMemo(() => new Set(listState.comparisonCodes), [listState.comparisonCodes]);
  const comparisonRecords = useMemo(() => listState.comparisonCodes.map((code) => records.find((fund) => fund.code === code)).filter((fund): fund is FundRecord => Boolean(fund)), [listState.comparisonCodes, records]);

  const sections = [
    { title: "场外指数与主动基金", variant: "passive" as const, records: favoriteRecords.filter((fund) => fund.category !== "on_exchange_etf" && fund.category !== "us_active") },
    { title: "美股主动基金", variant: "active" as const, records: favoriteRecords.filter((fund) => fund.category === "us_active") },
    { title: "场内 ETF", variant: "etf" as const, records: favoriteRecords.filter((fund) => fund.category === "on_exchange_etf") },
  ].filter((section) => section.records.length > 0);

  const toggleComparison = (fund: FundRecord) => {
    const result = listState.toggleComparison(fund.code);
    if (result === "added") setDrawerOpen(true);
  };

  return (
    <div className="space-y-5">
      <PageIntro
        title="我的自选"
        description="收藏只保存在当前浏览器，不会上传，也不会在其他电脑自动同步。"
        count={favoriteRecords.length}
        accent="emerald"
        actions={listState.comparisonCodes.length ? (
          <button type="button" onClick={() => setDrawerOpen(true)} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">
            <Scale size={16} /> 查看对比（{listState.comparisonCodes.length}）
          </button>
        ) : undefined}
      />

      {sections.length ? sections.map((section) => (
        <section key={section.title} className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-700">{section.title}</h2>
          <FundTable
            records={sortFundRecords(section.records, { key: "oneYearReturn", direction: "desc" }, section.variant !== "etf")}
            variant={section.variant}
            favoriteIds={favorites.favoriteIds}
            comparisonCodes={comparisonSet}
            onToggleFavorite={(fund) => favorites.toggleFavorite(fund.id)}
            onToggleComparison={toggleComparison}
            ariaLabel={`${section.title}自选列表`}
          />
        </section>
      )) : (
        <section className="surface-card grid min-h-[360px] place-items-center px-6 text-center">
          <div>
            <BookmarkX className="mx-auto text-slate-300" size={42} aria-hidden="true" />
            <h2 className="mt-4 font-semibold text-slate-800">还没有收藏基金</h2>
            <p className="mt-2 text-sm text-slate-500">前往任一基金列表，点击星标即可加入这里。</p>
          </div>
        </section>
      )}

      <ComparisonDrawer
        open={drawerOpen}
        records={comparisonRecords}
        onClose={() => setDrawerOpen(false)}
        onRemove={(fund) => listState.toggleComparison(fund.code)}
        onClear={() => { listState.clearComparison(); setDrawerOpen(false); }}
      />
    </div>
  );
}
