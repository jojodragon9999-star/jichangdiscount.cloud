import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const graphPath = path.join(root, 'INTERNAL-LINK-GRAPH.json');
if (!fs.existsSync(graphPath)) {
  console.error('[links:audit] INTERNAL-LINK-GRAPH.json missing. Run npm run links:graph first.');
  process.exit(1);
}
const g = JSON.parse(fs.readFileSync(graphPath, 'utf8'));
console.log(`[links:audit] Pages=${g.totalPages}, SemanticEdges=${g.totalMainSemanticEdges}, Broken=${g.brokenCount}, Orphans=${g.orphanCount}`);
if (g.brokenCount > 0 || g.orphanCount > 0) {
  console.error('[links:audit] FAIL — broken links or orphan pages found:', { broken: g.brokenLinks, orphans: g.orphans });
  process.exit(1);
}
console.log('[links:audit] PASS — zero broken internal links, zero orphan pages.');
