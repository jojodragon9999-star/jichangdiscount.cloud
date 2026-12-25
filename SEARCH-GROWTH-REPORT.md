# SEARCH-GROWTH-REPORT.md — 每周主动搜索增长审计报告

生成日期：`2026-12-25`  
执行命令：`npm run growth:weekly`

## 1. 外部搜索平台接入状态

| 数据源 | 接入状态 | 日期范围 | 说明与导入模板 |
|---|---|---|---|
| Google Search Console | **NOT_CONNECTED（未接入）** | null | 尚未获得正式站 GSC 授权；导入模板已就绪：`data/import-templates/gsc-search-analytics-template.csv` |
| Bing Webmaster Tools | **NOT_CONNECTED（未接入）** | null | 尚未获得正式站 Bing 授权；导入模板已就绪：`data/import-templates/bing-webmaster-template.csv` |

> 严格原则：未接入外部平台前绝不伪造曝光、点击、CTR 或排名数字，全部未知指标标 `null`。

## 2. 本周站内高优先级内容与数据进化队列

### P0 阻塞与待核验升级（优先更新已有高价值页）
- **神行**（`/airport/shenxing/`）：优惠码 `yjx888` 处于 `PENDING`，待核实折数/字符/首单价。
- **云界线**（`/airport/yunjiexian/`）：优惠码 `yjx888` 处于 `PENDING`，待核实折数/字符/首单价。


### P1 过期与价格快照维护
- 当前过期记录数：`0`
- 当前已完成 2026-12-25 首轮基线快照；下周复核后如出现价格或折数变动，追加至 `PRICE-HISTORY.json` 与 `src/data/coupon-history.json`，触发 `npm run research:recalculate`。

### P2 新长尾拓展边界
- 优先深化已有 49 个页面（尤其 21 个品牌详情页与 4 大旗舰支柱），仅在 GSC/Bing 出现明确独立搜索意图且现有页面无法自然承接时创建新 URL。
