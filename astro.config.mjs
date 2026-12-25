import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

function buildLastmodMap() {
  const map = new Map();
  const root = process.cwd();
  const fallback = '2026-12-25';

  try {
    const brands = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands.json'), 'utf8'));
    for (const b of brands) {
      map.set(`/airport/${b.slug}/`, b.lastVerifiedAt || fallback);
    }
  } catch {}

  for (const dir of ['src/content/pillars', 'src/content/guides']) {
    const abs = path.join(root, dir);
    if (!fs.existsSync(abs)) continue;
    for (const file of fs.readdirSync(abs).filter((f) => f.endsWith('.md'))) {
      const raw = fs.readFileSync(path.join(abs, file), 'utf8');
      const cp = raw.match(/canonicalPath:\s*"([^"]+)"/)?.[1];
      const upd = raw.match(/updatedAt:\s*"([^"]+)"/)?.[1];
      if (cp && upd) map.set(cp, upd);
    }
  }

  return map;
}

const lastmodMap = buildLastmodMap();

export default defineConfig({
  site: 'https://jichangdiscount.cloud',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/404') && !page.includes('/search/'),
      serialize(item) {
        try {
          const pathname = new URL(item.url).pathname;
          const dateStr = lastmodMap.get(pathname) || '2026-12-25';
          item.lastmod = new Date(`${dateStr}T08:00:00Z`).toISOString();
        } catch {
          item.lastmod = '2026-12-25T08:00:00.000Z';
        }
        return item;
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
  },
});
