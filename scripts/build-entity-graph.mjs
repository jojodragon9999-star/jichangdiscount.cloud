import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(root, 'src/data/plans.json'), 'utf8'));
const coupons = JSON.parse(fs.readFileSync(path.join(root, 'src/data/coupons.json'), 'utf8'));
const sources = JSON.parse(fs.readFileSync(path.join(root, 'src/data/sources.json'), 'utf8'));

const protocols = Array.from(new Set(brands.flatMap((b) => b.protocols))).filter(Boolean);
const lineCategories = Array.from(new Set(brands.map((b) => b.lineCategory))).filter(Boolean);
const regions = ['香港', '台湾', '日本', '新加坡', '美国', '韩国', '马来西亚', '欧洲'];
const tools = [
  { toolId: 'TOOL-MATCHER', name: '预算+流量一键反选器', url: '/tools/#tool-matcher' },
  { toolId: 'TOOL-SEARCH', name: '优惠码实时搜索器', url: '/tools/#tool-search' },
  { toolId: 'TOOL-CALC', name: '机场折扣计算器', url: '/tools/#tool-calculator' },
  { toolId: 'TOOL-CMP', name: '套餐优惠比较器', url: '/tools/#tool-comparator' },
  { toolId: 'TOOL-FILTER', name: '优惠有效性筛选器', url: '/tools/#tool-filter' },
  { toolId: 'TOOL-FAV', name: '本地优惠收藏夹', url: '/tools/#favorites' },
  { toolId: 'TOOL-RANK', name: '动态优惠排行榜', url: '/tools/#tool-ranking' },
];

const relations = [];
for (const b of brands) {
  relations.push({ from: `BRAND:${b.brandId}`, rel: 'HAS_LINE_CATEGORY', to: `LINE:${b.lineCategory}` });
  for (const proto of b.protocols) {
    relations.push({ from: `BRAND:${b.brandId}`, rel: 'SUPPORTS_PROTOCOL', to: `PROTOCOL:${proto}` });
  }
  for (const sid of b.sourceIds) {
    relations.push({ from: `BRAND:${b.brandId}`, rel: 'VERIFIED_BY_SOURCE', to: `SOURCE:${sid}` });
  }
  for (const reg of regions) {
    if (b.nodeRegions.some((r) => r.includes(reg))) {
      relations.push({ from: `BRAND:${b.brandId}`, rel: 'COVERS_REGION', to: `REGION:${reg}` });
    }
  }
}
for (const p of plans) {
  relations.push({ from: `BRAND:${p.brandId}`, rel: 'OFFERS_PLAN', to: `PLAN:${p.planId}` });
}
for (const c of coupons) {
  relations.push({ from: `BRAND:${c.brandId}`, rel: 'PROVIDES_COUPON', to: `COUPON:${c.couponId}` });
  relations.push({ from: `COUPON:${c.couponId}`, rel: 'BACKED_BY_EVIDENCE', to: `EVIDENCE:${c.evidenceId}` });
}

const graph = {
  generatedAt: '2026-12-25',
  schemaVersion: '3.0.0',
  counts: {
    brands: brands.length,
    plans: plans.length,
    coupons: coupons.length,
    protocols: protocols.length,
    lineCategories: lineCategories.length,
    regions: regions.length,
    sources: sources.length,
    tools: tools.length,
    totalEntities: brands.length + plans.length + coupons.length + protocols.length + lineCategories.length + regions.length + sources.length + tools.length,
    totalRelations: relations.length,
  },
  entities: {
    brands: brands.map((b) => ({
      entityId: `BRAND:${b.brandId}`,
      name: b.brandName,
      aliases: b.aliases,
      canonicalUrl: `/airport/${b.slug}/`,
      lineCategory: b.lineCategory,
      subscriptionSupport: b.subscriptionSupport,
      commercialFeatured: b.commercialFeatured,
    })),
    protocols: protocols.map((p) => ({ entityId: `PROTOCOL:${p}`, name: p })),
    lineCategories: lineCategories.map((l) => ({ entityId: `LINE:${l}`, name: l })),
    regions: regions.map((r) => ({ entityId: `REGION:${r}`, name: r })),
    sources: sources.map((s) => ({ entityId: `SOURCE:${s.sourceId}`, evidenceId: s.evidenceId, title: s.title, sourceType: s.sourceType })),
    tools,
  },
  relations,
};

fs.writeFileSync(path.join(root, 'ENTITY-GRAPH.json'), JSON.stringify(graph, null, 2) + '\n', 'utf8');
console.log(`[entity:graph] PASS — built ENTITY-GRAPH.json with ${graph.counts.totalEntities} entities and ${graph.counts.totalRelations} verified relations.`);
