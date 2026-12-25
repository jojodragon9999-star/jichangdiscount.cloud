import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
if (!fs.existsSync(distDir)) {
  console.error('[pages:matrix] dist/ not found. Run npm run build first.');
  process.exit(1);
}

const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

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

const htmlFiles = walkHtml(distDir);
const rows = [];
const queueRows = [];

for (const { abs, rel } of htmlFiles) {
  const html = fs.readFileSync(abs, 'utf8');
  const url = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/\/index\.html$/, '/');
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '').trim();
  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/i)?.[1] || '').trim();
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '').replace(/<[^>]+>/g, '').trim();
  const noindex = /<meta name="robots" content="[^"]*noindex/i.test(html);
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
  const visibleText = mainMatch
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<table[\s\S]*?<\/table>/gi, '')
    .replace(/<[^>]+>/g, ' ');
  const hanCount = (visibleText.match(/\p{Script=Han}/gu) || []).length;

  let topicLevel = 1;
  let pageType = 'pillar';
  let grade = 'S+';
  let parent = '/';
  if (url === '/') { topicLevel = 0; pageType = 'home'; grade = 'T'; parent = ''; }
  else if (url === '/airport-discount/') { topicLevel = 1; pageType = 'pillar'; grade = 'S++'; }
  else if (url.startsWith('/airport/')) { topicLevel = 3; pageType = 'brand_profile'; grade = 'T'; parent = '/airports/'; }
  else if (url.startsWith('/discount/')) { topicLevel = 2; pageType = 'cluster'; grade = 'A'; parent = '/airport-discount/'; }
  else if (url.startsWith('/compare/') && url !== '/compare/') { topicLevel = 3; pageType = 'comparison'; grade = 'A'; parent = '/compare/'; }
  else if (url === '/compare/') { topicLevel = 2; pageType = 'comparison_hub'; grade = 'T'; parent = '/airport-discount-ranking/'; }
  else if (url.startsWith('/guides/') && url !== '/guides/') {
    topicLevel = url.includes('iepl-vs-iplc') || url.includes('proprietary-client') ? 4 : 3;
    pageType = 'guide'; grade = 'A'; parent = '/guides/';
  }
  else if (['/tools/', '/airports/', '/search/'].includes(url)) { topicLevel = 1; pageType = 'tool_or_directory'; grade = 'T'; }
  else if (['/about/', '/verification-methodology/', '/affiliate-disclosure/', '/privacy/', '/disclaimer/', '/sitemap/', '/404.html'].includes(url)) {
    topicLevel = 1; pageType = 'governance'; grade = 'C';
  }

  rows.push({
    pageId: `PG-${url.replace(/[^a-zA-Z0-9]/g, '_').replace(/^_+|_+$/g, '') || 'HOME'}`.toUpperCase(),
    url,
    canonical,
    parent,
    topicLevel,
    pageType,
    grade,
    title,
    h1,
    hanCount,
    indexPolicy: noindex ? 'NOINDEX' : 'INDEX',
    status: 'BUILT',
  });

  if (url === '/airport/kexinyun/' || url === '/airport/sogoyun/' || url === '/airport/dalaoyun/' || url === '/airport/guangsuyun/') {
    queueRows.push([url, grade, 'P0', '待补充结账页实测折数/唯一字符/完整套餐价格表', 'NEEDS_VERIFICATION']);
  }
}

fs.writeFileSync(
  path.join(root, 'PAGE-AUDIT.csv'),
  [
    'pageId,url,canonical,parent,topicLevel,pageType,grade,h1,visibleMainHan,indexPolicy,status',
    ...rows.map((r) => [r.pageId, r.url, r.canonical, r.parent, r.topicLevel, r.pageType, r.grade, r.h1, r.hanCount, r.indexPolicy, r.status].map(csvEsc).join(',')),
  ].join('\n') + '\n',
  'utf8'
);

fs.writeFileSync(
  path.join(root, 'PAGE-KEYWORD-MATRIX.csv'),
  [
    'pageId,canonicalURL,topicLevel,parentPageId,pageType,contentGrade,primaryKeyword,visibleMainHan,indexPolicy,coverageStatus',
    ...rows.map((r) => [r.pageId, r.canonical, r.topicLevel, r.parent, r.pageType, r.grade, r.h1.slice(0, 28), r.hanCount, r.indexPolicy, 'COVERED_IN_HTML'].map(csvEsc).join(',')),
  ].join('\n') + '\n',
  'utf8'
);

fs.writeFileSync(
  path.join(root, 'PAGE-UPGRADE-QUEUE.csv'),
  [
    'url,currentGrade,priority,upgradeAction,state',
    ...queueRows.map((r) => r.map(csvEsc).join(',')),
    '"/discount/limited-time/","A","P1","待品牌公布2027春节/618明确起止日期后补充活动倒计时与历史对比","QUEUED"',
    '"/research/","S","P1","待采集第2个时间点真实价格快照后生成历史价格变动阶梯图","QUEUED"',
  ].join('\n') + '\n',
  'utf8'
);

console.log(`[pages:matrix] PASS — audited ${rows.length} static HTML pages into PAGE-AUDIT.csv, PAGE-KEYWORD-MATRIX.csv, PAGE-UPGRADE-QUEUE.csv.`);
