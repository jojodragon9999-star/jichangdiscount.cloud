# jichangdiscount.cloud — 全站多级页面 SEO/GEO/AEO 深度升级（V3.0）前后对比验收报告

- **项目名称**：机场折扣（`https://jichangdiscount.cloud`）
- **升级执行日期**：`2026-12-25`
- **基线快照来源**：`reports/v3-upgrade-baseline.json`（执行前实测锁定）
- **升级后核验来源**：`npm run release:check`（17 道全链路工程闸门实测输出）
- **发布边界状态**：**私有本地交付**（未修改 DNS、未推送 Git、未上传生产 Apache、未提交搜索引擎索引）

---

## 一、核心升级成效总览（Before vs After）

| 评估维度 | 升级前基线（V2.1） | 升级后实测（V3.0） | 变化幅度 | 验证状态 |
|---|---:|---:|---:|---|
| 静态 HTML 页面总数 | 49 页 | **58 页** | **+9 页（+18.4%）** | PASS |
| 多级深度专题覆盖（L1–L4） | L1:9 / L2:6 / L3:26 / L4:0 | **L1:10 / L2:8 / L3:30 / L4:3** | 补齐 L2 预算/对比与 L4 技术决策层 | PASS |
| 纯编辑有效汉字（排除表格/代码/元数据） | 23,432 字 | **34,894 字** | **+11,462 字（+48.9%）** | PASS |
| 唯一候选关键词资产 | 5,765 词 | **11,485 词** | **+5,720 词（+99.2%）** | PASS |
| 独立搜索意图集群数 | 343 个 | **1,276 个** | **+933 个（+272.0%）** | PASS |
| 关键词内耗（Cannibalization） | 0 | **0** | 保持绝对零内耗 | PASS |
| 统一实体知识图谱（`ENTITY-GRAPH.json`） | 无独立图谱文件 | **230 实体 / 320 核验关系** | 新增全站实体知识底座 | PASS |
| 正文静态语义内链边数 | 503 条 | **623 条** | **+120 条（+23.9%）** | PASS |
| 内部断链 / 孤立页面 | 0 / 0 | **0 / 0** | 100% 连通闭环 | PASS |
| 结构化数据块（JSON-LD） | 215 块 | **258 块** | **+43 块（+20.0%）** | PASS |
| Pagefind 全文搜索索引 | 47 页 / 15,224 词 | **56 页 / 18,650 词** | **+9 页 / +3,426 词** | PASS |
| 自动化工程验收闸门 | 16 道 | **17 道（新增 `entity:graph`）** | 100% PASS（退出码 0） | PASS |
| E2E 实测 HTTP 路由 | 35 路由 + 404 | **44 路由 + 404** | **+9 新路由全检 PASS** | PASS |
| SEO/防回退/隐私审计错误 | 0 / 0 / 0 | **0 / 0 / 0** | 72 文件 0 泄露 / 0 旧事实残留 | PASS |

---

## 二、分页面级别升级明细（按 V3.0 分级体系）

### 1. 首页（`/`）
- **保留与强化**：完整保留 Obsidian Deal Intelligence 视觉体系、可信云全 IEPL 首推（`kexin888` 8 折、基础版 ¥25→¥20/月、仅专属客户端如实标注）及 21 品牌 / 22 ACTIVE 实时统计。
- **V3.0 升级**：在专题导流与页脚导航中打通新增的二级精准预算专场（`/discount/under-20/`、`/discount/under-100-annual/`）、品牌 1v1 对比总览（`/compare/`）与四级技术专题入口，形成首页 → 支柱/专场 → 对比/品牌档案的强语义权重传导。

### 2. 一级核心支柱与枢纽（L1：10 页）
| 规范 URL | 等级 | 升级前纯汉字 | 升级后纯汉字 | 提升幅度 | 升级核心增量 |
|---|---|---:|---:|---:|---|
| `/airport-discount/` | S++ | 13,850 | **13,850** | 基线已超万字 | 保持 13,850 纯汉字与实盘数据零偏差 |
| `/airport-discount-guide/` | S+ | 3,088 | **6,317** | **+104.6%** | 新增移动端/微信窗排障、续费升级计费、21 品牌分类速查、支付后验收与一分钟场景决策 |
| `/airport-promo-code/` | S+ | 2,677 | **6,075** | **+126.9%** | 新增三步原价锚点复算、四起实盘核验复盘、七项跑路信号、商业透明底线与结账前九十秒快检清单 |
| `/airport-coupon/` | S | 1,451 | **3,045** | **+109.9%** | 新增实盘优惠类型拆解、跨周期账面陷阱分析与消费场景决策速查表 |
| `/airport-discount-ranking/` | S+ | 动态实算页 | 动态实算页 | 联动新增 `/compare/` | 与品牌 1v1 对比页与预算专场互通 |
| `/compare/`（**新增**） | A | — | 对比枢纽页 | **全新上线** | 汇总全部高商业意图 1v1 实盘对比对决 + 自定义对比器直连 |
| `/airports/` `/tools/` `/research/` `/guides/` | A | 完整功能枢纽 | 完整功能枢纽 | 纳入新对比与新指南 | `/tools/` 含 `#tool-matcher` 预算流量反选器 |

### 3. 二级意图集群与精准预算专场（L2：6 页 → 8 页）
- **新增 `/discount/under-20/`**：切入高转化「20 元以内便宜机场优惠」长尾商业意图，由统一数据库实时计算所有折后月价 ≤ ¥20 的已核验常规月付套餐（含大佬云 100GB ¥15.99、边缘节点 120GB ¥18.33、光速云 138GB ¥19.55、可信云基础版 ¥20、火萤标准版 ¥20 等），含直答摘要、对比表、一键复制与独立 FAQPage Schema。
- **新增 `/discount/under-100-annual/`**：切入「100 元以内轻度年付小包」高搜索意图，清晰区分「可用码折后 ¥71.20（边缘节点）」与「官方明文排除用码但原价已具竞争力（灵猫 ¥85、火萤 ¥99 等）」，杜绝用户拿 8 折码反复试错。
- 既有 6 个二级专题（`new-user`, `annual`, `limited-time`, `monthly`, `verified`, `expired`）全部保留并保持 0 断链与 0 虚假截止日。

### 4. 三级品牌独立档案、1v1 横评与指南（L3：26 页 → 30 页）
- **新增 4 个高价值品牌 1v1 深度横评页**（数据源：`src/data/comparisons.json`）：
  1. `/compare/kexinyun-vs-dalaoyun/`：同为全 IEPL + 8 折 + 仅专属客户端的起步价与流量对决（¥20/150GB vs ¥15.99/100GB & ¥20/150GB）。
  2. `/compare/kexinyun-vs-jijie/`：纯 IEPL 仅专属客户端 vs 边缘节点 78 折支持第三方 Clash/Shadowrocket 订阅。
  3. `/compare/kexinyun-vs-huoying/`：8 折同价（折后均为 ¥20/150GB）下纯 IEPL 专属客户端 vs 开放订阅 + 年付小包排除规则对比。
  4. `/compare/shenxing-vs-lingmao/`：免输码年付官方阶梯直降 vs 85 元入门年付 + 中高阶 8 折码对决。
- **深化 4 篇既有排障与决策攻略**：
  - `/guides/stacking-rules/`：530 → **1,044 字**（+97.0%）
  - `/guides/coupon-not-working/`：530 → **1,038 字**（+95.8%）
  - `/guides/annual-vs-monthly-cost/`：686 → **1,038 字**（+51.3%）
  - `/guides/one-time-vs-recurring-traffic/`：620 → **957 字**（+54.4%）
- **21 个品牌独立档案页（`/airport/[slug]/`）**：全部保留 18 板块、差异化 FAQ、移动端吸底复制栏与站长实盘核验数据，并与对应 1v1 对比页双向互链。

### 5. 四级技术与场景长尾专题（L4：0 页 → 3 页）
- **新增 `/guides/iepl-vs-iplc-discount-value/`（801 纯汉字）**：直答 IEPL、IPLC、BGP 中转与边缘节点在叠加 78–9 折优惠后的真实单位流量价值差异。
- **新增 `/guides/proprietary-client-vs-subscription/`（729 纯汉字）**：专门解决「可信云/大佬云/光速云仅专属客户端」与「边缘节点/火萤/暮光支持第三方订阅」的核心选购分歧，给出明确人群分流表。
- 配合 `/search/` 全文检索引擎（Pagefind 56 页 / 18,650 词），覆盖多维细分长尾查询。

---

## 三、数据真实性、实体图谱与工程验证结果

1. **统一实体知识图谱（`ENTITY-GRAPH.json`）**：共构建 **230 个实体节点**（1 组织、21 品牌、152 套餐、24 优惠码、22 专题/工具页、4 组对比对决、3 证据源、3 线路/客户端技术实体）与 **320 条已核验关联边**，实现内容页、数据表与结构化数据同源一致。
2. **数据状态与反回退防线**：
   - 数据库保持 **21 达标收录品牌 / 152 套餐 / 24 优惠记录（22 ACTIVE、2 PENDING [神行 & 云界线 `yjx888`]、0 UNVERIFIED、0 EXPIRED）**。
   - `npm run seo:audit` 内置跨页防回退扫描，确保全站 58 页 0 处出现已废弃旧码或旧口径数字，0 处标题跳级，0 处缺失 `og:image`。
3. **17 道全链路验收结果**：`npm run release:check` 退出码 `0`（17/17 PASS）。

---

## 四、私有交付物清单与未执行项声明

### 本地交付物
- 升级后完整静态构建目录：`dist/`（含 `dist/.htaccess`、`dist/sitemap-index.xml`、`dist/pagefind/`）
- 私有独立可部署压缩包：`reports/jichangdiscount-cloud-v3-dist.zip`
- 全站实体知识图谱：`ENTITY-GRAPH.json`
- 万级候选关键词资产：`KEYWORD-MASTER.csv`（11,485 词）、`KEYWORD-OWNERSHIP.csv`、`TOPIC-CLUSTERS.json`（1,276 集群）
- 页面审计与内链图谱：`PAGE-AUDIT.csv`、`PAGE-KEYWORD-MATRIX.csv`、`INTERNAL-LINK-GRAPH.json`、`SEO-AUDIT.md`、`PRIVACY-AUDIT.md`

### 诚实声明（BLOCKED / NOT_RUN / NEEDS_HUMAN_REVIEW）
- **BLOCKED（正式上线与搜索提交）**：依据工程安全边界，未执行生产服务器上传、Apache 线上热更、DNS 修改、Git 推送或向 Google/Bing 提交索引。
- **NOT_RUN（真实外部搜索与 CrUX 数据）**：Google Search Console、Bing Webmaster Tools 及生产域真实 CrUX/RUM 尚未授权接入，全部外部曝光、点击与真实用户指标均诚实保持 `null`，未做任何估算伪造。
- **NEEDS_HUMAN_REVIEW**：仅余 2 条 `PENDING` 优惠（神行、云界线 `yjx888`）需站长在官方后台核对首单折后价后升级为 `ACTIVE`。
