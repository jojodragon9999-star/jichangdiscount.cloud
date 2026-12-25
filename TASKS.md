# TASKS.md — 断点续建任务清单

| taskId | 阶段 | 目标 | 优先级 | 状态 | 验收命令 / 产物 |
|---|---|---|---|---|---|
| T-001 | Phase 00 | 盘点工作区与授权品牌清单，确认收录边界 | P0 | DONE | `DATA-AUDIT.md` |
| T-002 | Phase 01 | 编写 Site DNA、项目配置与决策日志 | P0 | DONE | `PROJECT.md`、`SITE-DNA.md`、`DECISIONS.md` |
| T-003 | Phase 02 | 初始化 Astro 5 工程与 Obsidian Deal Intelligence 样式体系 | P0 | DONE | `npm run check`（0 errors） |
| T-004 | Phase 03–04 | 建立五大核心 JSON 数据库 + 客观评分算法库 | P0 | DONE | `npm run data:validate`、`npm run coupons:audit` |
| T-005 | Phase 05 | 构建首页 11 大模块与 21 个独立机场优惠详情页 | P0 | DONE | `dist/index.html`、`dist/airport/*/index.html` |
| T-006 | Phase 06 | 开发 6 大原生交互消费决策工具与本地收藏夹 | P1 | DONE | `dist/tools/index.html`、`npm run test`（8/8 PASS） |
| T-007 | Phase 07 | 创作万字级核心旗舰《2027机场优惠码大全》及核心支柱 | P0 | DONE | `npm run content:audit`（S++ 13,879 纯汉字） |
| T-008 | Phase 07 | 建设二级折扣专题（6大规范页）与三级/四级长尾问题专题 | P1 | DONE | `dist/discount/*/`、`dist/guides/*/` |
| T-009 | Phase 08 | 部署 JSON-LD、GEO/AEO 答案模块、语义内链引擎与 Pagefind | P0 | DONE | `npm run seo:audit`、`npm run links:audit` |
| T-010 | Phase 09 | 建设 5,761 候选关键词矩阵、原创价格研究与每周增长脚本 | P1 | DONE | `npm run keywords:audit`、`npm run growth:weekly` |
| T-011 | Phase 10 | 执行完整构建、单元测试、E2E 与 360/390/768/1280/1440px 实测 | P0 | DONE | `npm run release:check` + 浏览器实测全通过 |
| T-012 | Phase 11 | 输出 Apache `.htaccess`、部署/回退方案、`ACCEPTANCE.md`、`HANDOFF.md`、`README.md` | P0 | DONE | `ACCEPTANCE.md`、`HANDOFF.md`、`README.md` |
