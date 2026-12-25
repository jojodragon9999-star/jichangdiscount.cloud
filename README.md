# jichangdiscount.cloud｜机场折扣（Obsidian Deal Intelligence）

中文机场优惠码情报中心、机场优惠券数据库、独立客观折扣排行榜、原创套餐价格研究与消费决策工具平台。

## 核心工程特性

- **架构**：Astro 5 + TypeScript + Markdown/MDX + JSON 结构化数据库 + Pagefind 中文全文检索 + Apache 静态部署。
- **视觉系统**：Obsidian Deal Intelligence（黑曜石黑 `#090B10` × 香槟金 `#E3BE76` × 冰川蓝 `#6CC4FF` × 翡翠绿 `#34D399`），含 3D 金属优惠券、立体折扣数字与双编码核验状态徽章。
- **严格数据边界**：仅收录具备真实优惠资料的 **21 个品牌、151 档套餐、25 条优惠记录**（19 ACTIVE / 5 PENDING / 1 UNVERIFIED），明确排除 13 个无优惠信息品牌；商业合作与 100 分客观评分彻底隔离。
- **6 大本地决策工具**：优惠码搜索器、折扣计算器、套餐比较器、有效性筛选器、localStorage 收藏夹与动态排行榜（纯前端本地运行，零隐私收集）。
- **多级 SEO/GEO/AEO 矩阵**：49 个静态 HTML 页面（含 13,879 纯汉字 S++ 核心旗舰 `/airport-discount/`）、5,761 候选关键词、342 意图集群、500 条正文静态语义内链与 215 块 JSON-LD 结构化数据。

## 常用工程命令

| 命令 | 用途 |
|---|---|
| `npm run dev` | 启动本地 127.0.0.1:4321 开发服务器 |
| `npm run build` | 静态构建 49 页面、XML Sitemap 并构建 Pagefind 索引 |
| `npm run build:preview` | 带 `noindex` 保护的私有预览静态构建 |
| `npm run data:validate` | 校验品牌、套餐、优惠字段完整性、唯一推广链接与折后数学精度 |
| `npm run coupons:audit` | 审计五态生命周期与过期漂移 |
| `npm run research:recalculate` | 复算客观评分与研究资产 JSON |
| `npm run content:audit` | 统计正文纯有效汉字（排除 Frontmatter/表格/代码）与质量报告 |
| `npm run keywords:discover` | 生成 5,761+ 候选关键词与意图集群资产 |
| `npm run keywords:audit` | 审计关键词归属与零内耗 |
| `npm run pages:matrix` | 生成全站 49 页审计与关键词矩阵 CSV |
| `npm run links:graph` / `links:audit` | 从静态 HTML 提取真实内链图谱并检测孤立页与死链 |
| `npm run seo:audit` / `privacy:audit` | 全站 SEO/Schema 审计与隐私防泄露扫描 |
| `npm run growth:weekly` | 生成每周搜索增长报告与 GSC/Bing 导入模板 |
| `npm run test` / `test:e2e` | 运行单元测试与本地 127.0.0.1 HTTP 端到端验收 |
| `npm run release:check` | 一键串行运行全部 16 道发布前质量闸门 |

## 关键文档索引

- 项目配置与设计：`PROJECT.md`、`SITE-DNA.md`、`DECISIONS.md`、`DATA-AUDIT.md`
- 验收与交付：`ACCEPTANCE.md`、`HANDOFF.md`、`SEO-AUDIT.md`、`PRIVACY-AUDIT.md`、`CHANGELOG.md`
- 增长与资产：`SEARCH-GROWTH-REPORT.md`、`KEYWORD-MASTER.csv`、`PAGE-KEYWORD-MATRIX.csv`、`INTERNAL-LINK-GRAPH.json`
