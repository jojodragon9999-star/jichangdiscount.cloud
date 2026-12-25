# SEO-AUDIT.md — 全站技术 SEO / GEO / AEO 审计报告

审计日期：`2026-12-25`

| 审计项 | 检查结果 | 说明 |
|---|---|---|
| 静态 HTML 页面总数 | **58** | 全部静态输出，不依赖纯客户端渲染 |
| 唯一 Title / Description | **PASS** | 共 58 个唯一 Title，58 个唯一 Description |
| 单页唯一 H1 | **PASS** | 每页严格保持唯一 H1 标题层级 |
| 绝对 Canonical | **PASS** | 全部指向 `https://jichangdiscount.cloud/...` |
| JSON-LD 结构化数据块 | **258 块（0 语法错）** | Organization / WebSite / BreadcrumbList / Article / ItemList / FAQPage；零虚构 AggregateRating |
| 推广链接规范属性 | **285 处** | 统一使用 `rel="nofollow sponsored noopener"` |
| XML Sitemap | **PASS** | `dist/sitemap-index.xml`（已排除 404 与 /search/） |
| robots.txt | **PASS** | `dist/robots.txt` |
| 真实 404 页面 | **PASS** | `dist/404.html` + `noindex` |
| Pagefind 静态索引 | **PASS** | `dist/pagefind/` 中文分词索引已构建 |
| Apache .htaccess | **PASS** | `dist/.htaccess`（含 HTTPS/规范域/WASM MIME/404/缓存压缩） |

## 审计错误列表

无任何阻塞性错误（0 errors）。
