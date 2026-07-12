import { FundListPanel } from "../components/funds";
import type { FundTableVariant } from "../components/funds/types";
import PageIntro from "../components/layout/PageIntro";
import type { FundCategory, FundRecord } from "../types";

interface FundCategoryPageProps {
  records: FundRecord[];
  allRecords: FundRecord[];
  category: FundCategory;
  title: string;
  description: string;
  variant: FundTableVariant;
  accent?: "blue" | "cyan" | "violet" | "orange" | "emerald";
  snapshotLabel: string;
  snapshotDate: string;
  dataIsStale: boolean;
}

export default function FundCategoryPage({
  records,
  allRecords,
  category,
  title,
  description,
  variant,
  accent = "blue",
  snapshotLabel,
  snapshotDate,
  dataIsStale,
}: FundCategoryPageProps) {
  return (
    <div className="space-y-5">
      <PageIntro title={title} description={description} count={records.length} accent={accent} />

      <FundListPanel
        records={records}
        comparisonPool={allRecords}
        variant={variant}
        defaultSortKey={category === "on_exchange_etf" ? "premiumRate" : "oneYearReturn"}
        dataUpdatedAt={snapshotDate}
        dataIsStale={dataIsStale}
        staleMessage="当前为带日期的最后核验快照，并非实时行情。"
        ariaLabel={`${title}基金列表`}
      />

      <div className="rounded-xl border border-slate-200 bg-slate-100/70 px-4 py-3 text-xs leading-5 text-slate-500">
        当前展示：{snapshotLabel}。净值日期以每行标注为准；支付宝状态徽章可查看证据类型、来源与核验时间。
      </div>
    </div>
  );
}
