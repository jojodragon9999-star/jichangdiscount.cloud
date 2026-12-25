import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
if (!fs.existsSync(distDir)) {
  console.error('[links] dist/ not found. Run npm run build first.');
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
const validUrls = new Set(
  files.map(({ rel }) => (rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/\/index\.html$/, '/')))
);
validUrls.add('/sitemap-index.xml');

const edges = [];
const inbound = new Map();
const outbound = new Map();
for (const u of validUrls) {
  inbound.set(u, 0);
  outbound.set(u, 0);
}

const brokenLinks = [];

for (const { abs, rel } of files) {
  const fromUrl = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/\/index\.html$/, '/');
  const html = fs.readFileSync(abs, 'utf8');
  const mainOnly = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || html)
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');

  const anchorRe = /<a\s+[^>]*href="(\/[^"#?]*)(?:#[^"]*)?(?:\?[^"]*)?"[^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  const seenTargets = new Set();
  while ((match = anchorRe.exec(mainOnly)) !== null) {
    let target = match[1];
    if (!target.endsWith('/') && !target.includes('.')) target += '/';
    const anchor = match[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (target === fromUrl) continue;
    if (!validUrls.has(target)) {
      brokenLinks.push({ fromUrl, target, anchor });
      continue;
    }
    if (!seenTargets.has(target)) {
      seenTargets.add(target);
      edges.push({ from: fromUrl, to: target, anchor, status: 'VALID' });
      outbound.set(fromUrl, (outbound.get(fromUrl) || 0) + 1);
      inbound.set(target, (inbound.get(target) || 0) + 1);
    }
  }
}

const orphans = [];
for (const u of validUrls) {
  if (u === '/' || u === '/404.html' || u === '/sitemap-index.xml' || u === '/search/') continue;
  // Also count header/footer global links by checking full HTML if main inbound is 0
  if ((inbound.get(u) || 0) === 0) {
    let foundInAnyHtml = false;
    for (const { abs, rel } of files) {
      const fUrl = rel === 'index.html' ? '/' : '/' + rel.replace(/\/index\.html$/, '/');
      if (fUrl === u) continue;
      if (fs.readFileSync(abs, 'utf8').includes(`href="${u}"`)) {
        foundInAnyHtml = true;
        break;
      }
    }
    if (!foundInAnyHtml) orphans.push(u);
  }
}

const graph = {
  generatedAt: '2026-12-25',
  totalPages: files.length,
  totalMainSemanticEdges: edges.length,
  brokenCount: brokenLinks.length,
  orphanCount: orphans.length,
  brokenLinks,
  orphans,
  edges,
};

fs.writeFileSync(path.join(root, 'INTERNAL-LINK-GRAPH.json'), JSON.stringify(graph, null, 2) + '\n', 'utf8');

const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
fs.writeFileSync(
  path.join(root, 'INTERNAL-LINK-OPPORTUNITIES.csv'),
  [
    'sourceUrl,targetUrl,recommendedAnchor,reason,status',
    '"/research/","/discount/annual/","查看全库年付套餐折算表","补充价格研究向年付专区的直接转化路径","RECOMMENDED"',
    '"/discount/monthly/","/guides/one-time-vs-recurring-traffic/","对比一次性不限时流量包盈亏线","帮助月付低用量用户核验是否该选一次性包","RECOMMENDED"',
  ].join('\n') + '\n',
  'utf8'
);

const pillars = ['/airport-discount/', '/airport-discount-ranking/', '/airport-discount-guide/', '/airport-promo-code/', '/airport-coupon/'];
fs.writeFileSync(
  path.join(root, 'PILLAR-LINK-REPORT.csv'),
  [
    'pillarUrl,mainInboundEdges,mainOutboundEdges,status',
    ...pillars.map((p) => [p, inbound.get(p) || 0, outbound.get(p) || 0, (inbound.get(p) || 0) > 0 && (outbound.get(p) || 0) > 0 ? 'CONNECTED' : 'WEAK'].map(csvEsc).join(',')),
  ].join('\n') + '\n',
  'utf8'
);

console.log(`[links:graph] Extracted ${edges.length} main-content semantic internal links across ${files.length} pages (broken=${brokenLinks.length}, orphans=${orphans.length}).`);
if (brokenLinks.length > 0) {
  console.error('[links] Broken internal links:', brokenLinks);
  process.exit(1);
}
