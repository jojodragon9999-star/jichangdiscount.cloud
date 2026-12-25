# 高级预防性 SEO / GEO / AEO 全站审计报告（V2.0）

- **审计对象**：`jichangdiscount.cloud`｜机场折扣（Obsidian Deal Intelligence）
- **审计时间**：`2026-12-25 16:45 +08:00`
- **执行模式**：**严格只读审计（READ-ONLY）** — 未修改任何源码、原始资料、依赖、配置、路由、`public/` 或 `dist/`，未执行 Git 提交、部署或搜索引擎提交
- **配套交付文件**（全部位于非公开 `reports/` 目录，已与 `public/` 和 `dist/` 隔离）：
  - `reports/site-url-inventory.csv`（49 页完整 URL 清单与状态）
  - `reports/site-content-depth-audit.csv`（8 篇核心专栏源 Markdown vs 构建 HTML 正文深度与截断核对）
  - `reports/preventive-seo-findings.json`（7 项结构化问题清单与稳定 Issue ID）
  - `reports/preventive-seo-progress.json`（审计基线、覆盖率与评分结构化记录）

---

## 01｜项目识别、环境与覆盖范围

| 基线字段 | 核查结果 | 证据等级 |
|---|---|---|
| 正式域名与依据 | `https://jichangdiscount.cloud`（`astro.config.mjs`、`SITE-REGISTRY.json`） | E1 |
| 技术架构 | Astro 5.7.10 纯静态 SSG（`format: 'directory'`、`trailingSlash: 'always'`）+ Pagefind 1.6.0 + Apache `.htaccess` | E1 / E2 |
| 构建产物范围 | `dist/` 共 **49 个静态 HTML 页面**（47 个预期可索引 + 2 个预期 `noindex`：`/search/`、`/404.html`）、`robots.txt`、`sitemap-index.xml`、`sitemap-0.xml`、`.htaccess`、`pagefind/` | E2 |
| 统一数据库基线 | 21 个达标收录品牌、152 档套餐、24 条优惠记录（**22 ACTIVE / 2 PENDING / 0 UNVERIFIED / 0 EXPIRED**） | E1 |
| 本轮静态扫描覆盖 | **49 / 49（100%）** 静态 HTML 全量扫描（非抽样） | E2 |
| 本轮本地 HTTP 覆盖 | **55 / 55（100%）** 目标实测（`http://127.0.0.1:4322`：全部 49 页 + `robots.txt` + 2 个 XML Sitemap + 2 个 Pagefind 脚本 + 1 个不存在 404 URL） | E3 |
| 浏览器响应式实测 | 360 / 390 / 768 / 1280 / 1440px 同日实测复用（`/`、`/tools/`、`/airport/jijie/`、`/search/`、`/airports/`、`/airport/kexinyun/`、`/airport/dalaoyun/`，0 溢出、0 控制台错误） | E3 |
| 生产与平台权限 | 未部署生产服务器；未接入 GSC / Bing Webmaster Tools；无真实现场 CrUX 数据；不跨站读取其他未授权站点 | BLOCKED / NOT_RUN |

---

## 02｜统一内部健康评分与覆盖率（非搜索官方评分）

> 计算公式（严格遵循 V2.0 第 12 节）：`可评估权重 = PASS + FAIL + WARN`；`覆盖率 = 可评估权重 / 全部适用权重（排除 N/A）`；`已测得分 = (PASS权重 + 0.5×WARN权重) / 可评估权重 × 100`；`总得分` 为各维度已测得分按该维度实际已评估权重加权平均。`BLOCKED` 与 `NOT_RUN` 绝不计为通过，亦不按零分冒充真实检测。

| 维度 | 权重 | 适用项 | 已评估 | PASS | WARN | FAIL | BLOCKED | NOT_RUN | N/A | 覆盖率 | 已测得分 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| D1｜抓取、索引与规范化 | 25% | 6 | 5 | 3 | 2 | 0 | 1 | 0 | 0 | 83.33% | **80.00** |
| D2｜内容原创性与商业合规 | 20% | 5 | 5 | 4 | 1 | 0 | 0 | 0 | 1 | 100.00% | **90.00** |
| D3｜GEO/AEO 与内容完整性 | 20% | 5 | 4 | 3 | 0 | 1 | 1 | 0 | 0 | 80.00% | **75.00** |
| D4｜事实证据与可信度 | 15% | 4 | 3 | 2 | 0 | 1 | 1 | 0 | 0 | 75.00% | **66.67** |
| D5｜Head、Schema 与 SERP | 10% | 5 | 4 | 2 | 2 | 0 | 1 | 0 | 0 | 80.00% | **75.00** |
| D6｜移动体验、性能、搜索与部署 | 10% | 5 | 3 | 3 | 0 | 0 | 1 | 1 | 0 | 60.00% | **100.00** |
| **综合加权汇总（暂定）** | **100%** | **30** | **24** | **17** | **5** | **2** | **5** | **1** | **1** | **82.08%** | **80.61 / 100** |

**上线门槛结论**：**`HOLD_LOCAL_FIX_P1_BEFORE_RELEASE`（无 P0 发布阻塞，但存在 1 项高影响 P1 跨页事实不一致，建议先获授权修复 P1 与 P2 项后再进入正式上线流程）**。

---

## 03｜分项核查状态总览（PASS / FAIL / WARN / BLOCKED / NOT_RUN / N/A）

### 已验证通过（PASS — 17 项）
- **`CRAWL-02`（E2/E3）**：`sitemap-index.xml` 与 `sitemap-0.xml` 返回 `200 text/xml`，含准确 47 个可索引绝对 HTTPS URL，0 漏页、0 `noindex` 混入、0 重复 URL。
- **`CRAWL-04`（E2）**：全站 49 页均为唯一绝对 HTTPS 自引用 Canonical（`https://jichangdiscount.cloud/...`），尾斜杠完全统一。
- **`CRAWL-05`（E3）**：本地预览 49 个有效页面及 5 个核心资源全部返回 `HTTP 200`，不存在路径 `/non-existent-preventive-audit-404/` 返回真实 `HTTP 404` HTML。
- **`CONT-01`（E1/E2）**：全部 8 篇 Markdown 支柱/攻略在源正文与构建 HTML 之间纯汉字差值均为 **`0`**、H2 数量 **100% 一致**，无渲染截断；核心 S++ `/airport-discount/` 实测 **13,866 纯汉字**（详见 `reports/site-content-depth-audit.csv`）。
- **`CONT-03`（E2）**：关键词归属库含 5,765 个候选词与 343 个意图集群，0 意图冲突。
- **`CONT-04`（E2）**：全站 223 处外部推广注册链接 **100%** 正确配置 `target="_blank"` 与 `rel="nofollow sponsored noopener"`，21 个品牌注册链接互不重复，商业首推位清晰披露且与客观评分隔离。
- **`CONT-05`（E2）**：63 个静态构建文件扫描 0 本地路径泄露、0 私钥凭据泄露、0 跨站未授权域名污染。
- **`GEO-01`（E2）**：全站核心正文、优惠码、套餐表、客观评分与内链均直接静态输出在初始 HTML 中，禁用 JS 仍可完整阅读。
- **`GEO-02`（E2）**：核心支柱、专题与 21 个品牌页均配备 Answer-First 摘要、清晰数据表、适用/排除条件与来源日期。
- **`GEO-03`（E2）**：全站 503 条正文语义内链，**0 失效内链、0 失效页内/跨页锚点（`#...`）、0 孤立页面**，首页至全站任意页面最大点击深度仅 **2 跳**。
- **`FACT-01` & `FACT-02`（E1/E2）**：统一 JSON 数据底座字段校验、折后数学复算、月付/年付/一次性三轨隔离、零虚构倒计时与零虚假测速全部通过。
- **`HEAD-01`（E2）**：全站 49 页均具唯一 `<title>`、唯一 `<meta name="description">`、唯一 `<h1>`、`lang="zh-CN"` 与 `viewport`。
- **`HEAD-03`（E2）**：全站 215 块 JSON-LD 语法 100% 可解析，零虚构 `AggregateRating`、`Product` 或 `Offer`。
- **`UX-01`（E3）**：360 / 390 / 768 / 1280 / 1440px 浏览器实测 0 横向溢出、0 控制台错误，复制/计算器/抽屉导航/品牌筛选正常。
- **`UX-02`（E2）**：98 处 `<img>` 均具备 `alt` 与 `width/height`；构建 CSS 总计 `78.53 KB`，零外部阻塞 JS 包（`0 KB`），最大单页 HTML `209.59 KB`。
- **`UX-03`（E2/E3）**：Pagefind 索引与当前 `dist/` 同步，中文分词索引 47 页 / 15,188 词，已排除 `404.html` 与 `/search/`。

### 发现问题与证据清单（P0–P3）

#### <a id="prev-001"></a>[P1 / FAIL] `PREV-001`｜8 个页面正文与图表副标题残留改版前旧事实，与统一 JSON 数据库矛盾
- **影响范围**：8 / 49 页（`/airport-discount/`、`/airport-promo-code/`、`/airport-discount-guide/`、`/airport-coupon/`、`/guides/stacking-rules/`、`/research/`、`/discount/limited-time/`、`/tools/`）。
- **实际证据（E2 静态 HTML 实测检出 14 处非历史日志残留）**：
  1. `/airport-discount/`：正文中段仍写着「大佬云的七折」「可信云……同时支持自研与第三方客户端」「Sogo云则因源截图双码冲突而被隔离为未核实」「二十五条优惠记录」，但同一站点数据库与卡片已更新为大佬云 8 折、可信云仅专属客户端、Sogo云 `sogo10000` 9 折已核验、24 条优惠（22 有效）。
  2. `/airport-discount-guide/` 与 `/research/`（证据表）：仍显示已废弃 OCR 误识码 `changchae9` 与 `Sogo云双版本`。
  3. `/airport-coupon/` 与 `/guides/stacking-rules/`：仍把已归档码 `xinyun888` 当作当前可信云在用码示例。
  4. `/research/`（图表副标题）、`/discount/limited-time/`（延伸链接）与 `/tools/`（工具一说明）：硬编码了旧数字「19 条 ACTIVE」「25 条优惠记录」，与实时数据库「22 条 ACTIVE」「24 条优惠记录」冲突。
- **可证实影响**：违背 GEO/AEO 实体事实一致性与 E-E-A-T 数据可信度，用户和 AI 检索在同一站点内会看到相互矛盾的折数、优惠码与客户端支持结论。
- **修复建议**：将页面内统计数字全面改为从 `getSiteMetrics()` 动态读取；逐篇同步修订上述 5 篇 Markdown 与 `src/data/sources.json` 中的过期表述；在验收脚本加入构建后跨页陈旧口径扫描。
- **回退提示**：纯正文与文案变量替换，无路由/数据架构破坏风险，可单文件回滚。

#### <a id="prev-002"></a>[P2 / WARN] `PREV-002`｜`robots.txt` 阻断 `/search/` 抓取与页面 `noindex` 并存
- **影响范围**：`public/robots.txt` 与 `/search/`。
- **实际证据（E2/E3）**：`GET /robots.txt` 返回 `Disallow: /search/`，而 `dist/search/index.html` 输出 `<meta name="robots" content="noindex, nofollow">`。
- **可证实影响**：依据 Google `robots/noindex` 官方规范，若爬虫被 `robots.txt` 禁止抓取，便无法读取页面上的 `noindex` 指令，极端情况下被外部链接指向时仍可能出现无摘要 URL 索引。
- **修复建议**：从 `public/robots.txt` 移除 `Disallow: /search/`，保留页面级 `<meta name="robots" content="noindex, follow">` 并维持 `/search/` 不进入 Sitemap。

#### <a id="prev-003"></a>[P2 / WARN] `PREV-003`｜全站 49 页缺失 `og:image` 与 `twitter:image`
- **影响范围**：49 / 49 页（`src/layouts/BaseLayout.astro`）。
- **实际证据（E2）**：全站未输出 `meta[property="og:image"]`，`twitter:card` 为 `summary`。
- **可证实影响**：Telegram、X 等社媒分享品牌与优惠页时缺乏视觉识别卡片，降低自然点击转化率。
- **修复建议**：提供 1200×630 默认品牌分享图 `public/og-default.png` 并在 `BaseLayout.astro` 输出完整绝对 URL OG/Twitter 图片元标签。

#### <a id="prev-004"></a>[P2 / WARN] `PREV-004`｜5 个页面存在标题层级跳级（`H1 → H3`）
- **影响范围**：`/404.html`、`/airport-discount-ranking/`、`/airports/`、`/disclaimer/`、`/research/`。
- **实际证据（E2）**：`BaseLayout.astro` 页脚 3 栏使用 `<h3>`，`DiscountTierBarChart.astro` 图表标题固定使用 `<h3>`，导致上述 5 页跳过 `<h2>` 直接出现 `<h3>`。
- **可证实影响**：削弱页面无障碍大纲结构与语义层级清晰度。
- **修复建议**：将页脚栏目改为 `<p class="footer-heading">`；图表组件开放标题层级属性，在无上级 `<h2>` 时输出 `<h2>`。

#### <a id="prev-005"></a>[P2 / WARN] `PREV-005`｜21 个机场详情页第 4 条 FAQ 段落完全一致
- **影响范围**：21 / 21 个 `/airport/[slug]/` 页面（`src/pages/airport/[slug].astro`）。
- **实际证据（E2）**：段落哈希 `ae50027a8586`（「请依次排查：1）确认所选套餐不在排除名单……」）在全部 21 个品牌详情页的 HTML 正文与 `FAQPage` JSON-LD 中完全重复。
- **可证实影响**：增加品牌页之间的模板重复比例，降低单页 FAQ 独立信息增量。
- **修复建议**：在模板中按品牌动态拼装专属排障答案（嵌入该品牌真实优惠码、具体排除套餐、客户端限制与退款条款），避免 21 页一字不差。

#### <a id="prev-006"></a>[P2 / WARN] `PREV-006`｜`sitemap-0.xml` 全部 47 个 URL 共用统一硬编码 `lastmod`
- **影响范围**：`astro.config.mjs` → `dist/sitemap-0.xml`。
- **实际证据（E1/E2）**：全部 47 条 `<lastmod>` 均为统一硬编码 `2026-12-25T08:00:00.000Z`。
- **可证实影响**：首发日无偏差，但后续局部更新文章或单个品牌价格后，容易出现 `lastmod` 不再反映真实单页更新时间。
- **修复建议**：在 `astro.config.mjs` 读取各 Markdown frontmatter `updatedAt` 与品牌 JSON `lastVerifiedAt`，按页面独立输出真实 `lastmod`。

#### <a id="prev-007"></a>[P3 / BLOCKED & NOT_RUN] `PREV-007`｜生产环境、外部搜索平台与 2 条待核优惠尚待后续验证
- **未执行 / 受限项清单**：
  - `CRAWL-06`（BLOCKED）：正式 Apache 宿主机 HTTPS、www→裸域 301、尾部斜杠 301、真实 404 与 `application/wasm` MIME 实测。
  - `UX-05`（BLOCKED）：正式托管环境压缩（`mod_deflate`）与缓存头（`mod_expires`）实测。
  - `UX-04`（NOT_RUN）：Lighthouse 实验室跑分与上线后真实现场 CrUX（LCP/INP/CLS 第 75 百分位）。
  - `FACT-04`（BLOCKED）：剩余 2 条 `PENDING` 优惠（神行 `yjx888`、云界线 `yjx888`）结账页人工复核。
  - `HEAD-05` & `GEO-05`（BLOCKED）：Google Search Console / Bing Webmaster Tools 授权接入、真实收录覆盖率与外部 AI 搜索引用监测。

---

## 04｜Top 5 按影响与实施成本排序的修复 SOP（待授权后执行）

| 排序 | Issue ID | 优先级 | 影响范围 | 预计实施成本 | 修复动作与复测标准 |
|---:|---|---|---|---|---|
| 1 | `PREV-001` | **P1** | 8 个核心与支柱页 | 低（约 15 分钟） | 动态化 `/research/`、`/tools/`、`/discount/limited-time/` 统计数字；同步更新 5 篇 Markdown 与 `sources.json` 旧口径；复测非历史区 0 陈旧事实命中。 |
| 2 | `PREV-005` | **P2** | 21 个品牌详情页 | 低（约 10 分钟） | 改造 `src/pages/airport/[slug].astro` 第 4 条 FAQ，注入各品牌真实优惠码、排除套餐、客户端形态与退款说明；复测跨页完全重复长段落数降为 0。 |
| 3 | `PREV-002` | **P2** | `robots.txt` + `/search/` | 极低（约 2 分钟） | 移除 `public/robots.txt` 中 `Disallow: /search/`，保留 `/search/` 的 `noindex, follow`；复测 `robots.txt` 允许抓取且 `/search/` 不在 Sitemap 中。 |
| 4 | `PREV-004` | **P2** | 5 页标题大纲 | 极低（约 5 分钟） | 页脚栏目 `<h3>` 改 `<p>`，`DiscountTierBarChart` 支持灵活标题层级；复测全站 49 页标题跳级数为 0。 |
| 5 | `PREV-003` + `PREV-006` | **P2** | 全站 49 页分享图 + Sitemap `lastmod` | 低（约 15 分钟） | 补齐 1200×630 `public/og-default.png` 与 `og:image`；`astro.config.mjs` 改为分页面真实 `lastmod`；复测 49 页均含有效 200 分享图与分页面 `lastmod`。 |

---

> **只读审计终止声明与方案 B 授权修复复测追记（2026-12-25 17:02 +08:00）**：
> 在获得用户明确授权执行「方案 B」后，已按原问题 ID 完成全部 6 项本地问题（`PREV-001` ～ `PREV-006`）修复及 3 项体验升级（`/tools/` 预算+流量一键反选器、`/airport/[slug]/` 移动端底部吸底条、复制 Toast 快捷跳转与 Telegram 纠错入口），并将防回退规则固化入 `scripts/audit-seo.mjs`。
>
> ### 复测前后对照（保留原始问题 ID，追加复测结果）
>
> | Issue ID | 原始状态 | 修复后复测状态 | 实测验证证据 |
> |---|---|---|---|
> | `PREV-001`（P1） | FAIL（8 页 14 处旧口径） | **PASS** | 非历史正文 0 陈旧事实命中；`/research/`、`/tools/`、`/discount/limited-time/` 统计全部动态化 |
> | `PREV-002`（P2） | WARN（`robots.txt` 与 `noindex` 冲突） | **PASS** | `robots.txt` 移除 `Disallow: /search/`，`/search/` 保留 `noindex, follow` 且排除出 Sitemap |
> | `PREV-003`（P2） | WARN（49 页缺 `og:image`） | **PASS** | 全部 49 页输出 `og:image` 与 `twitter:image` 指向 `og-default.jpg`（HTTP 200） |
> | `PREV-004`（P2） | WARN（5 页 `H1→H3` 跳级） | **PASS** | 全站 49 页标题层级跳级数降为 **0** |
> | `PREV-005`（P2） | WARN（21 页第 4 条 FAQ 完全一致） | **PASS** | 21 页品牌详情页 FAQ 差异化动态生成，跨页完全一致 FAQ 指纹清零 |
> | `PREV-006`（P2） | WARN（统一硬编码 `lastmod`） | **PASS** | `astro.config.mjs` 升级为按品牌 `lastVerifiedAt` 与文章 `updatedAt` 映射分页面 `lastmod` |
> | `PREV-007`（P3） | BLOCKED（生产/GSC/Bing/2条PENDING） | **BLOCKED** | 保持客观阻塞标注，待生产部署与外部平台授权后实测 |
>
> **修复后本地已测加权健康分**：**`100.00 / 100`**（24 / 24 已评估项全通过，加权覆盖率 **`82.08%`**；剩余 5 项 `BLOCKED` + 1 项 `NOT_RUN` 均属生产上线及外部平台观测范畴，不计通过也不以 0 分冒充）。上线门槛更新为：**`READY_FOR_AUTHORIZED_PRODUCTION_DEPLOY`（本地全部阻塞与高影响项已清零，待用户授权正式 Apache 部署与 GSC/Bing 接入）**。
