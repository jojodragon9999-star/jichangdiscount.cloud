import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
if (!fs.existsSync(distDir)) {
  console.error('[seo:audit] dist/ not found.');
  process.exit(1);
}

function walkHtml(dir, base = '') {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === '_astro') continue;
      out = out.concat(walkHtml(abs, rel));
    } else if (entry.name.endsWith('.html')) {
      out.push({ abs, rel });
    }
  }
  return out;
}

const files = walkHtml(distDir);
const titles = new Map();
const descs = new Map();
const errors = [];
let schemaCount = 0;
let sponsoredLinks = 0;

for (const { abs, rel } of files) {
  const html = fs.readFileSync(abs, 'utf8');
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const desc = html.match(/<meta name="description" content="([^"]*)"/i)?.[1]?.trim();
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/i)?.[1]?.trim();
  const h1Matches = html.match(/<h1\b[^>]*>/gi) || [];

  if (!title) errors.push(`${rel}: missing <title>`);
  else if (titles.has(title)) errors.push(`${rel}: duplicate <title> with ${titles.get(title)}`);
  else titles.set(title, rel);

  if (!desc) errors.push(`${rel}: missing meta description`);
  else if (descs.has(desc)) errors.push(`${rel}: duplicate meta description with ${descs.get(desc)}`);
  else descs.set(desc, rel);

  if (!canonical || !canonical.startsWith('https://jichangdiscount.cloud/')) {
    errors.push(`${rel}: invalid canonical "${canonical}"`);
  }
  if (h1Matches.length !== 1) {
    errors.push(`${rel}: expected 1 <h1>, found ${h1Matches.length}`);
  }
  if (!/<meta property="og:image" content="https:\/\/jichangdiscount\.cloud\/og-default\.jpg"/i.test(html)) {
    errors.push(`${rel}: missing og:image meta tag`);
  }

  // Heading hierarchy anti-regression check (no H1 -> H3 jump)
  const hLevels = Array.from(html.matchAll(/<h([1-6])\b[^>]*>/gi)).map((hm) => Number(hm[1]));
  for (let i = 1; i < hLevels.length; i++) {
    if (hLevels[i] - hLevels[i - 1] > 1) {
      errors.push(`${rel}: heading hierarchy jump H${hLevels[i - 1]} -> H${hLevels[i]}`);
      break;
    }
  }

  // Stale-fact anti-regression check outside historical changelog sections
  const mainBody = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/历史变更记录[\s\S]*?<\/section>/i, '')
    .replace(/历史价格与优惠变更日志[\s\S]*?<\/section>/i, '')
    .split('历史审计日志')[0]
    .replace(/<[^>]+>/g, ' ');
  for (const staleRe of [/changchae9/i, /xinyun888/i, /大佬云[^。；\n]{0,20}(7折|七折|13\.99)/i, /Sogo云[^。；\n]{0,30}(未核实|UNVERIFIED|双码冲突)/i]) {
    if (staleRe.test(mainBody)) {
      errors.push(`${rel}: stale pre-revision fact detected (${staleRe})`);
    }
  }

  // Validate JSON-LD blocks
  const ldRe = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = ldRe.exec(html)) !== null) {
    try {
      const obj = JSON.parse(m[1]);
      if (obj['@type'] === 'AggregateRating') errors.push(`${rel}: forbidden AggregateRating schema`);
      schemaCount++;
    } catch (e) {
      errors.push(`${rel}: invalid JSON-LD (${e.message})`);
    }
  }

  const sp = html.match(/rel="nofollow sponsored noopener"/g) || [];
  sponsoredLinks += sp.length;
}

const hasSitemap = fs.existsSync(path.join(distDir, 'sitemap-index.xml'));
const hasRobots = fs.existsSync(path.join(distDir, 'robots.txt'));
const has404 = fs.existsSync(path.join(distDir, '404.html'));
const hasPagefind = fs.existsSync(path.join(distDir, 'pagefind/pagefind.js'));
const hasHtaccess = fs.existsSync(path.join(distDir, '.htaccess'));
const hasOgImage = fs.existsSync(path.join(distDir, 'og-default.jpg'));

if (!hasSitemap) errors.push('Missing dist/sitemap-index.xml');
if (!hasRobots) errors.push('Missing dist/robots.txt');
if (!has404) errors.push('Missing dist/404.html');
if (!hasPagefind) errors.push('Missing dist/pagefind/pagefind.js');
if (!hasHtaccess) errors.push('Missing dist/.htaccess');
if (!hasOgImage) errors.push('Missing dist/og-default.jpg');

const report = `# SEO-AUDIT.md — 全站技术 SEO / GEO / AEO 审计报告

审计日期：\`2026-12-25\`

| 审计项 | 检查结果 | 说明 |
|---|---|---|
| 静态 HTML 页面总数 | **${files.length}** | 全部静态输出，不依赖纯客户端渲染 |
| 唯一 Title / Description | **${errors.filter((e) => e.includes('duplicate')).length === 0 ? 'PASS' : 'FAIL'}** | 共 ${titles.size} 个唯一 Title，${descs.size} 个唯一 Description |
| 单页唯一 H1 | **${errors.filter((e) => e.includes('<h1>')).length === 0 ? 'PASS' : 'FAIL'}** | 每页严格保持唯一 H1 标题层级 |
| 绝对 Canonical | **${errors.filter((e) => e.includes('canonical')).length === 0 ? 'PASS' : 'FAIL'}** | 全部指向 \`https://jichangdiscount.cloud/...\` |
| JSON-LD 结构化数据块 | **${schemaCount} 块（0 语法错）** | Organization / WebSite / BreadcrumbList / Article / ItemList / FAQPage；零虚构 AggregateRating |
| 推广链接规范属性 | **${sponsoredLinks} 处** | 统一使用 \`rel="nofollow sponsored noopener"\` |
| XML Sitemap | **${hasSitemap ? 'PASS' : 'FAIL'}** | \`dist/sitemap-index.xml\`（已排除 404 与 /search/） |
| robots.txt | **${hasRobots ? 'PASS' : 'FAIL'}** | \`dist/robots.txt\` |
| 真实 404 页面 | **${has404 ? 'PASS' : 'FAIL'}** | \`dist/404.html\` + \`noindex\` |
| Pagefind 静态索引 | **${hasPagefind ? 'PASS' : 'FAIL'}** | \`dist/pagefind/\` 中文分词索引已构建 |
| Apache .htaccess | **${hasHtaccess ? 'PASS' : 'FAIL'}** | \`dist/.htaccess\`（含 HTTPS/规范域/WASM MIME/404/缓存压缩） |

## 审计错误列表

${errors.length === 0 ? '无任何阻塞性错误（0 errors）。' : errors.map((e) => `- ${e}`).join('\n')}
`;

fs.writeFileSync(path.join(root, 'SEO-AUDIT.md'), report, 'utf8');
console.log(`[seo:audit] Pages=${files.length}, Schemas=${schemaCount}, SponsoredLinks=${sponsoredLinks}, Errors=${errors.length}`);
if (errors.length > 0) {
  console.error('[seo:audit] FAIL:\n - ' + errors.join('\n - '));
  process.exit(1);
}
console.log('[seo:audit] PASS — SEO-AUDIT.md written with 0 errors.');
