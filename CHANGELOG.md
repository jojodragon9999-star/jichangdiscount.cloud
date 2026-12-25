# CHANGELOG.md — 版本与构建变更日志

## v3.0.0 — 2026-12-25（全站多级页面 SEO/GEO/AEO 深度升级版）

### 多级内容架构扩容（49 页 → 58 页，+9 个独立搜索意图页面）
- **二级精准预算决策专场（+2 页）**：新增 `/discount/under-20/`（20 元以内月付高性价比专场，含大佬云 ¥15.99、边缘节点 ¥18.33、光速云 ¥19.55、可信云/火萤 ¥20 等实算对比）与 `/discount/under-100-annual/`（100 元以内轻度年付小包专场，严格区分可用码 vs 排除用码）。
- **二级/三级品牌 1v1 深度横评矩阵（+5 页）**：新增 `src/data/comparisons.json`、`/compare/` 对比总览枢纽及 4 组高商业意图实盘对比页（`/compare/kexinyun-vs-dalaoyun/`、`/compare/kexinyun-vs-jijie/`、`/compare/kexinyun-vs-huoying/`、`/compare/shenxing-vs-lingmao/`），每页含直答摘要、多维参数表、场景裁决、独家 FAQ 与双向内链。
- **四级技术与决策深度专题（+2 页）**：新增 `/guides/iepl-vs-iplc-discount-value/`（IEPL vs IPLC vs BGP 线路折扣价值对比）与 `/guides/proprietary-client-vs-subscription/`（仅专属客户端 vs 第三方通用订阅选购指南）。

### 核心旗舰与三级指南深度跃升（23,432 → 34,875 纯有效汉字，+48.8%）
- S+ 教程支柱 `/airport-discount-guide/`：3,088 → **6,298 纯有效汉字**（+104%，新增移动端微信内置窗避坑、续费/升级/重置计费规则、21 品牌分类速查、支付后验收与一分钟场景决策）。
- S+ 真伪核验支柱 `/airport-promo-code/`：2,677 → **6,075 纯有效汉字**（+127%，新增三步原价锚点复算、四起真实核验纠偏复盘、七项跑路前置信号、商业透明底线与九十秒快检清单）。
- S 级分类支柱 `/airport-coupon/`：1,451 → **3,045 纯有效汉字**（+110%，新增实盘案例拆解、跨周期成本陷阱与全场景决策速查表）。
- 4 篇既有三级攻略（`annual-vs-monthly-cost`、`coupon-not-working`、`one-time-vs-recurring-traffic`、`stacking-rules`）全部深度扩写至 **957–1,044 纯有效汉字**。

### 实体知识图谱、万级关键词资产与工程校验升级
- **统一实体知识图谱**：新增 `scripts/build-entity-graph.mjs`（`npm run entity:graph`），接入 `release:check` 全链路，生成 `ENTITY-GRAPH.json`（**230 实体、320 条已核验关系**）。
- **关键词引擎跃升至成长阶段**：`scripts/generate-keywords.mjs` 升级至 **11,485 个去重候选关键词、1,276 个独立搜索意图集群**（+99.2% 关键词 / +272.0% 集群，0 关键词内耗）。
- **语义内链、Schema 与索引增长**：正文静态内链由 503 → **623 条**（0 断链 / 0 孤页），JSON-LD 结构化数据由 215 → **258 块**，Pagefind 索引扩展至 **56 页 / 18,650 词**，E2E 实测路由由 35 → **44 条**，17 道工程闸门 100% PASS。
- **对比报告与私有静态压缩包**：输出 `reports/V3_Upgrade_Before_After_Report.md` 与私有部署包 `reports/jichangdiscount-cloud-v3-dist.zip`。

---

## v2.1.0 — 2026-12-25（站长实盘数据纠偏 + V2.0 预防性审计全项整改）
- **品牌实盘核验升级**：可信云确立为首页首推（全 IEPL 专线、仅专属客户端、唯一有效 8 折码 `kexin888`、基础版 ¥25→¥20/月）；大佬云修正为 `dly88` 8 折（100GB ¥19.99→¥15.99、150GB ¥25→¥20）；光速云核实升级为 `AMM` 85 折；Sogo云核实升级为 `sogo10000` 9 折。已核验有效优惠升至 22/24，未核实清零。
- **V2.0 预防性审计全清（`PREV-001`–`PREV-006`）**：彻底清除跨页旧数据残留、修复 `robots.txt` `/search/` 冲突、补齐 `public/og-default.jpg` 与 OpenGraph/Twitter 标签、修复 5 处标题跳级、全站 21 品牌页 FAQ 差异化定制、Sitemap 动态注入真实 `lastmod`、新增 `/tools/#tool-matcher` 预算流量反选器与移动端详情页吸底复制栏。

---

## v1.0.0 — 2026-12-25（首发基线交付版）

### 新增核心功能与工程资产
- **品牌视觉系统**：建立 Obsidian Deal Intelligence（黑曜石黑 × 香槟金 × 冰川蓝 × 翡翠绿）设计规范、3D 金属实体优惠券、立体折扣数字与双编码状态徽章。
- **五大统一 JSON 数据库**：落地 `brands.json`（21 个达标收录品牌）、`plans.json`（151 档套餐）、`coupons.json`（25 条优惠记录）、`coupon-history.json`、`sources.json` 与 `scoring-config.json`。
- **全站 49 个静态 HTML 页面**与 16 道全流程验收闸门（`npm run release:check`）。
