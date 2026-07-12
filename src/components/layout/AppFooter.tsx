import { ExternalLink } from "lucide-react";

export default function AppFooter() {
  return (
    <footer className="mt-10 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-[1480px] gap-4 px-4 py-7 text-xs leading-6 text-slate-500 lg:grid-cols-[1fr_auto] lg:px-6">
        <div>
          <p className="font-semibold text-slate-700">数据与风险说明</p>
          <p>净值与收益以公开披露为准，QDII 数据通常存在 T+1/T+2 延迟；支付宝状态为公告证据与人工核验快照，不代表所有账户的实时可购情况。</p>
          <p className="mt-1 font-medium text-slate-600">仅供信息参考，不构成投资建议。基金有风险，投资需谨慎。</p>
        </div>
        <div className="flex flex-wrap items-start gap-x-4 gap-y-1 lg:justify-end">
          <a className="inline-flex items-center gap-1 hover:text-brand-600" href="https://eid.csrc.gov.cn/fund" target="_blank" rel="noreferrer">证监会基金披露 <ExternalLink size={12} /></a>
          <a className="inline-flex items-center gap-1 hover:text-brand-600" href="https://etf.sse.com.cn/fundlist/" target="_blank" rel="noreferrer">上交所基金 <ExternalLink size={12} /></a>
          <a className="inline-flex items-center gap-1 hover:text-brand-600" href="https://www.szse.cn/www/market/product/list/etfList/" target="_blank" rel="noreferrer">深交所 ETF <ExternalLink size={12} /></a>
        </div>
      </div>
    </footer>
  );
}
