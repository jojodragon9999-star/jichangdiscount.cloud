import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const kwPath = path.join(root, 'KEYWORD-MASTER.csv');
const clustersPath = path.join(root, 'TOPIC-CLUSTERS.json');

if (!fs.existsSync(kwPath) || !fs.existsSync(clustersPath)) {
  console.error('[keywords:audit] Missing KEYWORD-MASTER.csv or TOPIC-CLUSTERS.json. Run npm run keywords:discover first.');
  process.exit(1);
}

const lines = fs.readFileSync(kwPath, 'utf8').trim().split(/\r?\n/);
const clusters = JSON.parse(fs.readFileSync(clustersPath, 'utf8'));
const seen = new Map();
const cannibal = [];

for (let i = 1; i < lines.length; i++) {
  const cols = lines[i].match(/(".*?"|[^,]+)/g) || [];
  const norm = (cols[1] || '').replace(/^"|"$/g, '').toLowerCase();
  const url = (cols[7] || '').replace(/^"|"$/g, '');
  if (seen.has(norm) && seen.get(norm) !== url) {
    cannibal.push(`${norm}: ${seen.get(norm)} vs ${url}`);
  }
  seen.set(norm, url);
}

console.log(`[keywords:audit] Total unique candidate keywords: ${seen.size}, intent clusters: ${clusters.totalClusters}`);
if (seen.size < 5000) {
  console.error(`[keywords:audit] FAIL — candidate keyword count ${seen.size} below initial 5,000 target.`);
  process.exit(1);
}
if (clusters.totalClusters < 100) {
  console.error(`[keywords:audit] FAIL — cluster count ${clusters.totalClusters} below initial 100 target.`);
  process.exit(1);
}
if (cannibal.length > 0) {
  console.error(`[keywords:audit] FAIL — cannibalization detected:\n - ${cannibal.slice(0, 10).join('\n - ')}`);
  process.exit(1);
}
console.log('[keywords:audit] PASS — zero cannibalization, 5,000+ candidate keywords and 100+ clusters verified.');
