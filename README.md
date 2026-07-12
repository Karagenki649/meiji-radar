# 美基雷达

面向中国投资者的美股相关基金观察工具，集中展示纳斯达克 100、标普 500、美股主动 QDII 与境内场内 ETF 的收益、费率、规模和申购证据。

## 本地开发

```powershell
npm install
npm run data:build
npm run dev
```

测试与生产构建：

```powershell
npm test
npm run build
```

## 数据原则

- `data/fund-metadata.csv`：基金份额、分类、费率与收益快照。
- `data/channel-notices.csv`：基金管理人或蚂蚁渠道公告证据。
- `data/alipay-checks.csv`：人工核验的支付宝状态快照。
- `npm run data:build` 校验并合并这些来源；无证据时状态保持“待核验”，不会推断为开放。
- 当前仓库数据是带日期的演示快照，不应被描述为实时行情。接入官方净值源后仍需保留 `navDate`、来源和失败回退。

不抓取支付宝 App、登录页面或私有接口，不提交密钥、账户信息或支付宝截图。

### 官方净值接入边界

[证监会基金信息披露体系](https://www.csrc.gov.cn/csrc/c100028/c1002707/content.shtml)确认净值公告采用机器可读 XBRL；[中基协 2026 年新版模板](https://www.amac.org.cn/xwfb/xhyw/202603/t20260313_27409.html)自 2026 年 5 月起施行。但截至 2026-07-12，没有找到文档化且承诺稳定的全量历史下载 API，官网前端使用的分页接口也不作为本项目的数据合同。

因此当前工作日任务只校验和发布版本化 CSV。未来适配器必须在 CI 端运行，并在更新线上快照前校验 Schema、日期、覆盖率和记录数；任何网络失败或字段漂移都继续保留 last-known-good 数据。

## GitHub Pages

仓库使用 GitHub Actions 在 `main` 分支推送、手动触发以及工作日上午 08:30（北京时间）重新校验版本化 CSV、运行测试、构建和 Pages 发布。CSV 尚未人工更新时，生成器继续保留最后一次有效快照，网站会根据日期显示过期状态；当前未接入非官方或私有数据接口。

在仓库的 **Settings → Pages** 中将 Source 设为 **GitHub Actions** 即可发布。

## 免责声明

网站仅用于信息整理，不提供购买入口或基金推荐。数据可能延迟或有误，不构成投资建议。
