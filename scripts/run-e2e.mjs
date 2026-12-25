import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
if (!fs.existsSync(distDir)) {
  console.error('[test:e2e] dist/ not found. Run npm run build first.');
  process.exit(1);
}

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(distDir, urlPath === '/' ? 'index.html' : urlPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const notFound = path.join(distDir, '404.html');
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : '404 Not Found');
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const routesToVerify = [
  '/',
  '/airport-discount/',
  '/airport-discount-ranking/',
  '/airport-discount-guide/',
  '/airport-promo-code/',
  '/airport-coupon/',
  '/airports/',
  '/tools/',
  '/research/',
  '/search/',
  '/guides/',
  '/guides/coupon-not-working/',
  '/guides/stacking-rules/',
  '/guides/annual-vs-monthly-cost/',
  '/guides/one-time-vs-recurring-traffic/',
  '/discount/new-user/',
  '/discount/annual/',
  '/discount/limited-time/',
  '/discount/monthly/',
  '/discount/under-20/',
  '/discount/under-100-annual/',
  '/discount/verified/',
  '/discount/expired/',
  '/compare/',
  '/compare/kexinyun-vs-dalaoyun/',
  '/compare/kexinyun-vs-jijie/',
  '/compare/kexinyun-vs-huoying/',
  '/compare/shenxing-vs-lingmao/',
  '/guides/iepl-vs-iplc-discount-value/',
  '/guides/proprietary-client-vs-subscription/',
  '/airport/kexinyun/',
  '/airport/dalaoyun/',
  '/airport/jijie/',
  '/airport/huoying/',
  '/airport/sogoyun/',
  '/about/',
  '/verification-methodology/',
  '/affiliate-disclosure/',
  '/privacy/',
  '/disclaimer/',
  '/sitemap/',
  '/sitemap-index.xml',
  '/robots.txt',
  '/pagefind/pagefind-ui.js',
];

const failures = [];
try {
  for (const r of routesToVerify) {
    const res = await fetch(`${baseUrl}${r}`);
    const body = await res.text();
    if (res.status !== 200) {
      failures.push(`GET ${r} returned ${res.status} (expected 200)`);
      continue;
    }
    if (r === '/') {
      if (!body.includes('机场优惠码大全')) failures.push('Homepage missing H1 title');
      if (!body.includes('data-copy-code="dly88"')) failures.push('Homepage missing copy-code button for dly88');
      if (body.includes('CPN-SOGOYUN-UNVERIFIED')) failures.push('Homepage leaked UNVERIFIED record');
      if (!body.includes('rel="nofollow sponsored noopener"')) failures.push('Homepage missing sponsored promo link attributes');
    }
    if (r === '/tools/') {
      if (!body.includes('calc-price') || !body.includes('cmp-tbody') || !body.includes('fav-list')) {
        failures.push('/tools/ missing required interactive tool DOM hooks');
      }
    }
    if (r === '/airport/jijie/') {
      if (!body.includes('by668') || !body.includes('xk808')) {
        failures.push('/airport/jijie/ missing expected dual coupon codes by668/xk808');
      }
    }
    if (r === '/airport/sogoyun/') {
      if (!body.includes('sogo10000') || !body.includes('已核验有效')) {
        failures.push('/airport/sogoyun/ missing verified sogo10000 coupon');
      }
    }
  }

  // Verify real 404 handling
  const res404 = await fetch(`${baseUrl}/non-existent-airport-test-404/`);
  const body404 = await res404.text();
  if (res404.status !== 404 || !body404.includes('404')) {
    failures.push(`Invalid route expected HTTP 404 with 404 page, got ${res404.status}`);
  }
} finally {
  server.close();
}

console.log(`[test:e2e] Verified ${routesToVerify.length} live local HTTP routes + real 404 check on 127.0.0.1:${port}.`);
if (failures.length > 0) {
  console.error('[test:e2e] FAIL:\n - ' + failures.join('\n - '));
  process.exit(1);
}
console.log('[test:e2e] PASS — all static routes, copy hooks, status isolations, Pagefind assets, and 404 verified.');
