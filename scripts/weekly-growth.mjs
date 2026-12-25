import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const templatesDir = path.join(root, 'data/import-templates');
fs.mkdirSync(templatesDir, { recursive: true });

// Provide standard CSV import templates for GSC & Bing Webmaster Tools (honestly marked NOT_CONNECTED)
fs.writeFileSync(
  path.join(templatesDir, 'gsc-search-analytics-template.csv'),
  'query,page,clicks,impressions,ctr,position,date_range\n',
  'utf8'
);
fs.writeFileSync(
  path.join(templatesDir, 'bing-webmaster-template.csv'),
  'query,url,clicks,impressions,avg_click_pos,avg_impression_pos,date_range\n',
  'utf8'
);

const coupons = JSON.parse(fs.readFileSync(path.join(root, 'src/data/coupons.json'), 'utf8'));
const pending = coupons.filter((c) => c.verificationStatus === 'PENDING');
const unverified = coupons.filter((c) => c.verificationStatus === 'UNVERIFIED');
const expired = coupons.filter((c) => c.verificationStatus === 'EXPIRED');

const report = `# SEARCH-GROWTH-REPORT.md — 每周主动搜索增长审计报告

生成日期：\`2026-12-25\`  
执行命令：\`npm run growth:weekly\`

## 1. 外部搜索平台接入状态

| 数据源 | 接入状态 | 日期范围 | 说明与导入模板 |
|---|---|---|---|
| Google Search Console | **NOT_CONNECTED（未接入）** | null | 尚未获得正式站 GSC 授权；导入模板已就绪：\`data/import-templates/gsc-search-analytics-template.csv\` |
| Bing Webmaster Tools | **NOT_CONNECTED（未接入）** | null | 尚未获得正式站 Bing 授权；导入模板已就绪：\`data/import-templates/bing-webmaster-template.csv\` |

> 严格原则：未接入外部平台前绝不伪造曝光、点击、CTR 或排名数字，全部未知指标标 \`null\`。

## 2. 本周站内高优先级内容与数据进化队列

### P0 阻塞与待核验升级（优先更新已有高价值页）
${pending.map((c) => `- **${c.brandName}**（\`/airport/${c.brandId}/\`）：优惠码 \`${c.couponCode}\` 处于 \`PENDING\`，待核实折数/字符/首单价。`).join('\n')}
${unverified.map((c) => `- **${c.brandName}**（\`/airport/${c.brandId}/\`）：源截图双版本冲突处于 \`UNVERIFIED\`，核对唯一有效码后升级为 \`ACTIVE\`。`).join('\n')}

### P1 过期与价格快照维护
- 当前过期记录数：\`${expired.length}\`
- 当前已完成 2026-12-25 首轮基线快照；下周复核后如出现价格或折数变动，追加至 \`PRICE-HISTORY.json\` 与 \`src/data/coupon-history.json\`，触发 \`npm run research:recalculate\`。

### P2 新长尾拓展边界
- 优先深化已有 49 个页面（尤其 21 个品牌详情页与 4 大旗舰支柱），仅在 GSC/Bing 出现明确独立搜索意图且现有页面无法自然承接时创建新 URL。
`;

fs.writeFileSync(path.join(root, 'SEARCH-GROWTH-REPORT.md'), report, 'utf8');
console.log('[growth:weekly] PASS — generated SEARCH-GROWTH-REPORT.md and GSC/Bing CSV import templates.');
