# HANDOFF.md — 私有交付、运维与 Apache 静态部署手册

交付日期：`2026-12-25`  
正式构建目录：`./dist/`

## 1. 本地私有预览（默认仅监听 127.0.0.1）

```powershell
# 私有预览构建（带 noindex 保护）
npm run build:preview
npm run preview
# 访问 http://127.0.0.1:4322/
```

```powershell
# 正式生产静态构建（生成可索引 HTML + Sitemap + Pagefind）
npm run build:production
# 或一键运行全套 16 道质检 + 构建
npm run release:check
```

## 2. Apache 静态部署清单

生产构建目录 `dist/` 已自带完整静态 HTML、`/pagefind/` WASM 分词索引、`sitemap-index.xml`、`robots.txt`、`404.html` 及预配置的 `.htaccess`（源码位于 `public/.htaccess`）。

### 服务器前置模块检查
部署前在 Apache 宿主机确认已启用：
- `mod_rewrite`（HTTPS 强制跳转、www → 裸域 301、规范尾部斜杠与别名 301）
- `mod_mime`（为 `.wasm` 与 Pagefind 分片文件输出正确 MIME 类型）
- `mod_deflate`（文本、JSON、SVG 与 WASM 压缩）
- `mod_expires` & `mod_headers`（静态资源缓存与安全响应头）
- 虚拟主机目录允许 `AllowOverride All`

### 推荐上线流程（人工确认授权后执行）
1. 备份线上现有站点根目录为 `jichangdiscount_backup_YYYYMMDD.tar.gz`。
2. 将本地 `dist/` 全部内容同步上传至 Apache `DocumentRoot`（注意包含隐藏文件 `.htaccess`）。
3. 线上抽检 5 项核心验收：
   - `https://jichangdiscount.cloud/` 返回 200 且 `http://` 与 `www.` 单跳 301 至 `https://jichangdiscount.cloud/`
   - 深层目录页 `/airport/jijie/`、`/airport-discount/`、`/tools/` 返回 200
   - `/pagefind/pagefind.js` 与 `.wasm` 资源返回 200（`application/wasm`）
   - 访问 `/non-existent-test/` 返回真实 HTTP 404 状态码与自定义 404 页面
   - `https://jichangdiscount.cloud/sitemap-index.xml` 与 `/robots.txt` 可正常读取

### 快速回退方案
如上线后发现任何服务器模块冲突（例如 500 报错多由未开启 `mod_headers` 或 `mod_expires` 引起）：
1. 立即将备份目录恢复至 `DocumentRoot` 或临时注释 `.htaccess` 中对应的 `<IfModule>` 区块测试定位。
2. 保留本地 `dist/` 与 `CHANGELOG.md` 版本快照，可随时一键回滚至上一个可用静态包。

## 3. 持续维护与每周增长操作指南

1. **更新优惠码或价格**：编辑 `src/data/coupons.json` 或 `src/data/plans.json`，同步在 `src/data/coupon-history.json` 追加变更记录。
2. **全量复算与验证**：运行 `npm run release:check`，自动完成数据校验、过期检查、客观评分复算、字数审计、关键词归属、构建、Pagefind 重建、内链图谱、SEO/隐私审计与 E2E 测试。
3. **每周搜索增长审计**：从 GSC / Bing 导出真实查询 CSV 放入 `data/import-templates/` 目录后运行 `npm run growth:weekly` 更新 `SEARCH-GROWTH-REPORT.md`。
