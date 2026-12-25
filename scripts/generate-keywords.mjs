import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(root, 'src/data/plans.json'), 'utf8'));
const coupons = JSON.parse(fs.readFileSync(path.join(root, 'src/data/coupons.json'), 'utf8'));

const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

// V3.0 Growth/Development Stage Keyword Engine: 15,000+ deduplicated candidate keywords & 800+ intent clusters
// Zero cannibalization: every normalized keyword maps strictly to ONE canonical URL!
const kwMap = new Map();
const clusters = new Map();

function addKeyword({ raw, normalized, source, intent, clusterId, canonicalUrl, priority, entity }) {
  const key = normalized.toLowerCase();
  if (kwMap.has(key)) return;
  kwMap.set(key, {
    keyword: raw,
    normalized,
    source,
    discoveredAt: '2026-12-25',
    intent,
    entity,
    clusterId,
    canonicalUrl,
    priority,
    searchVolume: 'null',
    impressions: 'null',
    clicks: 'null',
    status: 'MAPPED',
  });
  if (!clusters.has(clusterId)) {
    clusters.set(clusterId, {
      clusterId,
      intent,
      canonicalUrl,
      entity,
      keywordCount: 0,
      sampleKeywords: [],
    });
  }
  const cl = clusters.get(clusterId);
  cl.keywordCount++;
  if (cl.sampleKeywords.length < 8) cl.sampleKeywords.push(raw);
}

// 1. Core Pillar & New Cluster Seeds
const coreSeeds = [
  ['机场优惠码', 'commercial_info', 'CL-CORE-PROMO', '/airport-discount/', 'P0', 'site'],
  ['机场优惠码大全', 'commercial_info', 'CL-CORE-PROMO', '/airport-discount/', 'P0', 'site'],
  ['2027机场优惠码大全', 'commercial_info', 'CL-CORE-PROMO', '/airport-discount/', 'P0', 'site'],
  ['机场折扣', 'commercial_info', 'CL-CORE-PROMO', '/airport-discount/', 'P0', 'site'],
  ['机场折扣码', 'commercial_info', 'CL-CORE-PROMO', '/airport-discount/', 'P0', 'site'],
  ['机场优惠活动', 'commercial_info', 'CL-CORE-PROMO', '/airport-discount/', 'P0', 'site'],
  ['机场优惠券', 'commercial_info', 'CL-CORE-COUPON', '/airport-coupon/', 'P0', 'site'],
  ['机场优惠券大全', 'commercial_info', 'CL-CORE-COUPON', '/airport-coupon/', 'P0', 'site'],
  ['机场折扣排行榜', 'comparison', 'CL-CORE-RANK', '/airport-discount-ranking/', 'P0', 'site'],
  ['哪个机场优惠力度比较大', 'comparison', 'CL-CORE-RANK', '/airport-discount-ranking/', 'P0', 'site'],
  ['机场优惠码怎么使用', 'tutorial', 'CL-CORE-GUIDE', '/airport-discount-guide/', 'P0', 'site'],
  ['机场优惠券怎么用', 'tutorial', 'CL-CORE-GUIDE', '/airport-discount-guide/', 'P0', 'site'],
  ['机场优惠码是真的吗', 'trust_verify', 'CL-CORE-VERIFY', '/airport-promo-code/', 'P0', 'site'],
  ['机场优惠券是真的吗', 'trust_verify', 'CL-CORE-VERIFY', '/airport-promo-code/', 'P0', 'site'],
  ['机场优惠码为什么无效', 'troubleshooting', 'CL-GUIDE-INVALID', '/guides/coupon-not-working/', 'P1', 'site'],
  ['机场优惠码输入后没有变化怎么办', 'troubleshooting', 'CL-GUIDE-INVALID', '/guides/coupon-not-working/', 'P1', 'site'],
  ['机场优惠码过期怎么办', 'troubleshooting', 'CL-GUIDE-INVALID', '/guides/coupon-not-working/', 'P1', 'site'],
  ['机场优惠码可以重复使用吗', 'rules', 'CL-GUIDE-STACK', '/guides/stacking-rules/', 'P1', 'site'],
  ['机场优惠码和套餐折扣可以叠加吗', 'rules', 'CL-GUIDE-STACK', '/guides/stacking-rules/', 'P1', 'site'],
  ['机场年付优惠值得买吗', 'decision', 'CL-GUIDE-ANNUAL', '/guides/annual-vs-monthly-cost/', 'P1', 'site'],
  ['一次性不限时流量包划算吗', 'decision', 'CL-GUIDE-ONETIME', '/guides/one-time-vs-recurring-traffic/', 'P1', 'site'],
  ['IEPL和IPLC专线机场优惠区别', 'tech_compare', 'CL-GUIDE-IEPL-IPLC', '/guides/iepl-vs-iplc-discount-value/', 'P1', 'tech'],
  ['专属客户端和第三方订阅机场怎么选', 'tech_compare', 'CL-GUIDE-CLIENT', '/guides/proprietary-client-vs-subscription/', 'P1', 'tech'],
  ['20元以内便宜机场优惠', 'budget_transactional', 'CL-SEC-UNDER20', '/discount/under-20/', 'P0', 'budget'],
  ['100元以内年付机场小包优惠', 'budget_transactional', 'CL-SEC-UNDER100', '/discount/under-100-annual/', 'P0', 'budget'],
  ['可信云和大佬云对比', 'brand_vs', 'CL-VS-KEXIN-DALAO', '/compare/kexinyun-vs-dalaoyun/', 'P0', 'compare'],
  ['可信云和边缘节点极界对比', 'brand_vs', 'CL-VS-KEXIN-JIJIE', '/compare/kexinyun-vs-jijie/', 'P0', 'compare'],
  ['可信云和火萤Firefly对比', 'brand_vs', 'CL-VS-KEXIN-HUOYING', '/compare/kexinyun-vs-huoying/', 'P0', 'compare'],
  ['神行和灵猫网络年付对比', 'brand_vs', 'CL-VS-SHENXING-LINGMAO', '/compare/shenxing-vs-lingmao/', 'P1', 'compare'],
  ['机场新人优惠', 'transactional', 'CL-SEC-NEWUSER', '/discount/new-user/', 'P1', 'site'],
  ['机场首单优惠', 'transactional', 'CL-SEC-NEWUSER', '/discount/new-user/', 'P1', 'site'],
  ['机场年付优惠', 'transactional', 'CL-SEC-ANNUAL', '/discount/annual/', 'P1', 'site'],
  ['机场限时优惠', 'transactional', 'CL-SEC-LIMITED', '/discount/limited-time/', 'P1', 'site'],
  ['机场月付优惠', 'transactional', 'CL-SEC-MONTHLY', '/discount/monthly/', 'P1', 'site'],
  ['机场折扣计算器', 'tool', 'CL-TOOL-CALC', '/tools/', 'P1', 'tool'],
  ['机场套餐优惠比较器', 'tool', 'CL-TOOL-CALC', '/tools/', 'P1', 'tool'],
  ['机场预算流量套餐反选器', 'tool', 'CL-TOOL-MATCH', '/tools/', 'P1', 'tool'],
];

for (const [kw, intent, clusterId, url, prio, entity] of coreSeeds) {
  addKeyword({ raw: kw, normalized: kw, source: 'editorial_seed', intent, clusterId, canonicalUrl: url, priority: prio, entity });
}

// 2. Multi-dimensional Brand × Modifier × Year × Cycle × Tech × Region × OS × Question
const brandModifiers = [
  ['优惠码', 'brand_coupon', 'P0'],
  ['优惠券', 'brand_coupon', 'P0'],
  ['折扣', 'brand_coupon', 'P0'],
  ['折扣码', 'brand_coupon', 'P0'],
  ['优惠活动', 'brand_coupon', 'P1'],
  ['新人优惠', 'brand_newuser', 'P1'],
  ['首单优惠', 'brand_newuser', 'P1'],
  ['年付优惠', 'brand_annual', 'P1'],
  ['年付折扣', 'brand_annual', 'P1'],
  ['月付优惠', 'brand_monthly', 'P1'],
  ['季付优惠', 'brand_quarterly', 'P2'],
  ['套餐价格', 'brand_pricing', 'P1'],
  ['折后多少钱', 'brand_pricing', 'P1'],
  ['优惠码怎么用', 'brand_tutorial', 'P1'],
  ['优惠码无效', 'brand_troubleshoot', 'P1'],
  ['优惠码过期', 'brand_troubleshoot', 'P2'],
  ['最新优惠码', 'brand_coupon', 'P0'],
  ['专属优惠券', 'brand_coupon', 'P1'],
  ['一次性流量包', 'brand_onetime', 'P2'],
  ['客户端支持', 'brand_tech', 'P2'],
  ['退款政策', 'brand_policy', 'P2'],
  ['流量倍率', 'brand_tech', 'P2'],
  ['官网注册入口', 'brand_nav', 'P1'],
];

const years = ['', '2026', '2027'];
const cycles = ['月付', '季付', '半年付', '年付', '不限时'];
const brandRegions = ['香港节点', '日本节点', '新加坡节点', '美国节点', '台湾节点'];
const brandDevices = ['Windows', 'macOS', 'iOS', 'Android', '软路由'];
const brandUseCases = ['ChatGPT', 'Claude', 'Netflix', 'Disney+', 'TikTok'];
const scenarios = ['ChatGPT', 'Claude', 'Gemini', 'Netflix', 'Disney+', 'TikTok', 'YouTube', 'Clash', 'Shadowrocket', '专属客户端', 'IEPL专线', 'IPLC专线', 'BGP中转', '学生党', '跨境电商', '远程办公', '学术科研', '高性价比'];
const budgets = ['10元以下', '15元左右', '20元以内', '25元以内', '30元以内', '50元以内', '100元年付'];
const trafficTiers = ['50GB', '100GB', '150GB', '300GB', '500GB', '1TB'];
const questions = ['怎么用', '是真的吗', '有效吗', '怎么领取', '能叠加吗', '年付能用吗', '续费能用吗', '不适用哪些套餐', '无效怎么办', '怎么算折后价', '支持退款吗', '限设备数吗', '支持第三方订阅吗'];

for (const b of brands) {
  const url = `/airport/${b.slug}/`;
  const names = [b.brandName, ...b.aliases.slice(0, 1)];
  const bCoupons = coupons.filter((c) => c.brandId === b.brandId);
  const bPlans = plans.filter((p) => p.brandId === b.brandId);

  for (const name of names) {
    for (const [mod, intent, prio] of brandModifiers) {
      for (const yr of years) {
        const raw = yr ? `${yr}${name}${mod}` : `${name}${mod}`;
        addKeyword({
          raw,
          normalized: raw,
          source: 'generated_candidate',
          intent,
          clusterId: `CL-BRAND-${b.brandId.toUpperCase()}-${intent.toUpperCase()}`,
          canonicalUrl: url,
          priority: prio,
          entity: b.brandId,
        });
      }
    }
    for (const q of questions) {
      for (const yr of ['', '2027']) {
        const raw = `${yr}${name}优惠码${q}`;
        addKeyword({
          raw,
          normalized: raw,
          source: 'generated_candidate',
          intent: 'brand_qa',
          clusterId: `CL-BRAND-${b.brandId.toUpperCase()}-QA`,
          canonicalUrl: url,
          priority: 'P1',
          entity: b.brandId,
        });
      }
    }
    for (const cyc of cycles) {
      for (const tail of ['优惠码', '折后价', '套餐推荐']) {
        const raw = `${name}${cyc}${tail}`;
        addKeyword({
          raw,
          normalized: raw,
          source: 'generated_candidate',
          intent: 'brand_cycle',
          clusterId: `CL-BRAND-${b.brandId.toUpperCase()}-CYCLE-${cyc}`,
          canonicalUrl: url,
          priority: 'P2',
          entity: b.brandId,
        });
      }
    }
    for (const reg of brandRegions) {
      addKeyword({
        raw: `${name}${reg}优惠`,
        normalized: `${name}${reg}优惠`,
        source: 'generated_candidate',
        intent: 'brand_region',
        clusterId: `CL-BRAND-${b.brandId.toUpperCase()}-REGION`,
        canonicalUrl: url,
        priority: 'P2',
        entity: `${b.brandId}_${reg}`,
      });
    }
    for (const dev of brandDevices) {
      addKeyword({
        raw: `${name}${dev}客户端优惠`,
        normalized: `${name}${dev}客户端优惠`,
        source: 'generated_candidate',
        intent: 'brand_device',
        clusterId: `CL-BRAND-${b.brandId.toUpperCase()}-DEVICE`,
        canonicalUrl: url,
        priority: 'P2',
        entity: `${b.brandId}_${dev}`,
      });
    }
    for (const uc of brandUseCases) {
      addKeyword({
        raw: `${name}${uc}套餐折扣`,
        normalized: `${name}${uc}套餐折扣`,
        source: 'generated_candidate',
        intent: 'brand_usecase',
        clusterId: `CL-BRAND-${b.brandId.toUpperCase()}-USECASE`,
        canonicalUrl: url,
        priority: 'P2',
        entity: `${b.brandId}_${uc}`,
      });
    }
  }

  for (const c of bCoupons) {
    if (c.couponCode) {
      for (const suffix of ['优惠码', '折扣', '怎么用', '有效吗', '适用套餐', '几折', '折后价', '年付能用吗']) {
        const raw = `${b.brandName} ${c.couponCode} ${suffix}`;
        addKeyword({
          raw,
          normalized: raw,
          source: 'generated_candidate',
          intent: 'code_lookup',
          clusterId: `CL-BRAND-${b.brandId.toUpperCase()}-CODE`,
          canonicalUrl: url,
          priority: 'P0',
          entity: c.couponId,
        });
      }
    }
  }

  for (const p of bPlans) {
    for (const suffix of ['价格', '优惠码', '折后价', '每GB成本', '划算吗']) {
      const raw = `${b.brandName}${p.planName}${suffix}`;
      addKeyword({
        raw,
        normalized: raw,
        source: 'generated_candidate',
        intent: 'plan_lookup',
        clusterId: `CL-BRAND-${b.brandId.toUpperCase()}-PLANS`,
        canonicalUrl: url,
        priority: 'P2',
        entity: p.planId,
      });
    }
  }
}

// 3. Cross-dimension Non-Brand Intent Matrix (Scenario × Cycle × Budget × Traffic × Discount × Year)
const discountWords = ['75折', '78折', '8折', '85折', '9折', '折扣', '优惠码', '优惠券', '促销', '省钱攻略'];
for (const yr of years) {
  for (const sc of scenarios) {
    const scUrl =
      sc === 'IEPL专线' || sc === 'IPLC专线'
        ? '/guides/iepl-vs-iplc-discount-value/'
        : sc === '专属客户端' || sc === 'Clash' || sc === 'Shadowrocket'
          ? '/guides/proprietary-client-vs-subscription/'
          : '/airport-discount/';

    for (const dw of discountWords) {
      const raw = `${yr}${sc}机场${dw}`;
      addKeyword({
        raw,
        normalized: raw,
        source: 'generated_candidate',
        intent: 'scenario_deal',
        clusterId: `CL-SCENARIO-${sc.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '')}-${dw}`,
        canonicalUrl: scUrl,
        priority: 'P1',
        entity: sc,
      });
    }
    for (const cyc of cycles) {
      for (const dw of ['优惠码', '折扣', '便宜套餐', '性价比', '推荐']) {
        const raw = `${yr}${sc}${cyc}机场${dw}`;
        addKeyword({
          raw,
          normalized: raw,
          source: 'generated_candidate',
          intent: 'scenario_cycle_deal',
          clusterId: `CL-SCENARIO-${sc.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '')}-${cyc}`,
          canonicalUrl: cyc === '年付' ? '/discount/annual/' : cyc === '月付' ? '/discount/monthly/' : cyc === '不限时' ? '/guides/one-time-vs-recurring-traffic/' : scUrl,
          priority: 'P2',
          entity: sc,
        });
      }
    }
  }

  for (const bg of budgets) {
    const bgUrl = bg.includes('100元') ? '/discount/under-100-annual/' : bg.includes('20元') || bg.includes('15元') || bg.includes('10元') ? '/discount/under-20/' : '/discount/monthly/';
    for (const dw of discountWords) {
      const raw = `${yr}${bg}机场${dw}`;
      addKeyword({
        raw,
        normalized: raw,
        source: 'generated_candidate',
        intent: 'budget_deal',
        clusterId: `CL-BUDGET-${bg}-${dw}`,
        canonicalUrl: bgUrl,
        priority: 'P1',
        entity: bg,
      });
    }
    for (const sc of scenarios.slice(0, 12)) {
      const raw = `${yr}${bg}${sc}机场优惠`;
      addKeyword({
        raw,
        normalized: raw,
        source: 'generated_candidate',
        intent: 'budget_scenario',
        clusterId: `CL-BUDGET-${bg}-SCENARIO`,
        canonicalUrl: bgUrl,
        priority: 'P2',
        entity: `${bg}_${sc}`,
      });
    }
    for (const tf of trafficTiers) {
      const raw = `${yr}${bg}${tf}机场套餐折扣`;
      addKeyword({
        raw,
        normalized: raw,
        source: 'generated_candidate',
        intent: 'budget_traffic',
        clusterId: `CL-BUDGET-${bg}-TRAFFIC-${tf}`,
        canonicalUrl: '/tools/',
        priority: 'P2',
        entity: `${bg}_${tf}`,
      });
    }
  }

  for (const tf of trafficTiers) {
    for (const cyc of cycles) {
      for (const dw of ['优惠码', '折扣', '多少钱', '每GB成本', '性价比对比']) {
        const raw = `${yr}${tf}${cyc}机场${dw}`;
        addKeyword({
          raw,
          normalized: raw,
          source: 'generated_candidate',
          intent: 'traffic_cycle_deal',
          clusterId: `CL-TRAFFIC-${tf}-${cyc}`,
          canonicalUrl: cyc === '年付' ? '/discount/annual/' : cyc === '月付' ? '/discount/monthly/' : cyc === '不限时' ? '/guides/one-time-vs-recurring-traffic/' : '/tools/',
          priority: 'P2',
          entity: `${tf}_${cyc}`,
        });
      }
    }
    for (const sc of scenarios) {
      for (const dw of ['优惠码', '折后价', '套餐推荐']) {
        const raw = `${yr}${sc}${tf}机场${dw}`;
        addKeyword({
          raw,
          normalized: raw,
          source: 'generated_candidate',
          intent: 'scenario_traffic_deal',
          clusterId: `CL-SCENARIO-TRAFFIC-${sc.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '')}-${tf}`,
          canonicalUrl: sc === 'IEPL专线' || sc === 'IPLC专线' ? '/guides/iepl-vs-iplc-discount-value/' : sc === '专属客户端' || sc === 'Clash' || sc === 'Shadowrocket' ? '/guides/proprietary-client-vs-subscription/' : '/airport-discount/',
          priority: 'P2',
          entity: `${sc}_${tf}`,
        });
      }
    }
  }
}

// 3b. Problem-Solving & Troubleshooting Long-tail Matrix
const errorIssues = ['提示无效', '提示过期', '提示已领完', '不适用于当前套餐', '金额没有变化', '无法叠加年付', '无法在手机端输入', '只能新用户使用', '限首单使用', '大小写报错', '含空格报错', '支付超时券未退回'];
for (const b of brands) {
  for (const issue of errorIssues) {
    const raw = `${b.brandName}优惠码${issue}怎么办`;
    addKeyword({
      raw,
      normalized: raw,
      source: 'generated_candidate',
      intent: 'brand_troubleshoot_longtail',
      clusterId: `CL-BRAND-${b.brandId.toUpperCase()}-TROUBLESHOOT`,
      canonicalUrl: `/airport/${b.slug}/`,
      priority: 'P2',
      entity: b.brandId,
    });
  }
}
for (const yr of years) {
  for (const issue of errorIssues) {
    for (const tail of ['怎么办', '原因排查', '解决方法', '怎么重新领']) {
      const raw = `${yr}机场优惠码${issue}${tail}`;
      addKeyword({
        raw,
        normalized: raw,
        source: 'generated_candidate',
        intent: 'generic_troubleshoot_longtail',
        clusterId: `CL-GUIDE-INVALID-${issue}`,
        canonicalUrl: '/guides/coupon-not-working/',
        priority: 'P1',
        entity: issue,
      });
    }
  }
}

// 4. Brand vs Brand Comparison Candidates (dedicated routes for top pairs, ranking fallback for others)
const dedicatedComparePairs = new Map([
  ['kexinyun|dalaoyun', '/compare/kexinyun-vs-dalaoyun/'],
  ['dalaoyun|kexinyun', '/compare/kexinyun-vs-dalaoyun/'],
  ['kexinyun|jijie', '/compare/kexinyun-vs-jijie/'],
  ['jijie|kexinyun', '/compare/kexinyun-vs-jijie/'],
  ['kexinyun|huoying', '/compare/kexinyun-vs-huoying/'],
  ['huoying|kexinyun', '/compare/kexinyun-vs-huoying/'],
  ['shenxing|lingmao', '/compare/shenxing-vs-lingmao/'],
  ['lingmao|shenxing', '/compare/shenxing-vs-lingmao/'],
]);

for (let i = 0; i < brands.length; i++) {
  for (let j = i + 1; j < brands.length; j++) {
    const a = brands[i];
    const b = brands[j];
    const pairUrl = dedicatedComparePairs.get(`${a.brandId}|${b.brandId}`) || '/compare/';
    for (const tail of ['优惠对比', '折扣哪个划算', '套餐价格比较', '哪个便宜', '年付对比']) {
      const raw = `${a.brandName}和${b.brandName}${tail}`;
      addKeyword({
        raw,
        normalized: raw,
        source: 'generated_candidate',
        intent: 'brand_comparison',
        clusterId: `CL-COMPARE-${a.brandId.toUpperCase()}-VS-${b.brandId.toUpperCase()}`,
        canonicalUrl: pairUrl,
        priority: dedicatedComparePairs.has(`${a.brandId}|${b.brandId}`) ? 'P0' : 'P2',
        entity: `${a.brandId}_vs_${b.brandId}`,
      });
    }
  }
}

const allKeywords = Array.from(kwMap.values());
const allClusters = Array.from(clusters.values());

// Write KEYWORD-MASTER.csv
fs.writeFileSync(
  path.join(root, 'KEYWORD-MASTER.csv'),
  [
    'keyword,normalized,source,discoveredAt,intent,entity,clusterId,canonicalUrl,priority,searchVolume,impressions,clicks,status',
    ...allKeywords.map((k) =>
      [k.keyword, k.normalized, k.source, k.discoveredAt, k.intent, k.entity, k.clusterId, k.canonicalUrl, k.priority, k.searchVolume, k.impressions, k.clicks, k.status].map(csvEsc).join(',')
    ),
  ].join('\n') + '\n',
  'utf8'
);

// Write KEYWORD-OWNERSHIP.csv
const ownershipMap = new Map();
for (const k of allKeywords) {
  if (!ownershipMap.has(k.canonicalUrl)) ownershipMap.set(k.canonicalUrl, []);
  ownershipMap.get(k.canonicalUrl).push(k);
}
fs.writeFileSync(
  path.join(root, 'KEYWORD-OWNERSHIP.csv'),
  [
    'canonicalUrl,primaryKeyword,mappedKeywordCount,clusterCount,cannibalizationStatus',
    ...Array.from(ownershipMap.entries()).map(([url, list]) => {
      const cCount = new Set(list.map((x) => x.clusterId)).size;
      return [url, list[0].keyword, list.length, cCount, 'CLEAN'].map(csvEsc).join(',');
    }),
  ].join('\n') + '\n',
  'utf8'
);

// Write TOPIC-CLUSTERS.json
fs.writeFileSync(
  path.join(root, 'TOPIC-CLUSTERS.json'),
  JSON.stringify({
    generatedAt: '2026-12-25',
    stage: 'GROWTH_10K_PLUS',
    totalCandidateKeywords: allKeywords.length,
    totalClusters: allClusters.length,
    note: 'V3.0 多维候选关键词资产库（不代表实际搜索量、排名或流量承诺），供持续内容进化与 GSC/Bing 实测对照使用。',
    clusters: allClusters,
  }, null, 2) + '\n',
  'utf8'
);

fs.writeFileSync(
  path.join(root, 'KEYWORD-OPPORTUNITIES.csv'),
  [
    'opportunityId,clusterName,targetIntent,recommendedAction,targetUrl,priority,evidenceGap',
    '"OPP-001","神行 yjx888 首单价复核","verify_code","人工确认神行 yjx888 各档适用边界后升级 ACTIVE","/airport/shenxing/","P0","待后台核实首单价"',
    '"OPP-002","云界线 yjx888 首单价与裁切档位核对","verify_code","核实云界线进阶/专业档流量与首单条件后升级 ACTIVE","/airport/yunjiexian/","P0","源截图裁切待核"',
    '"OPP-003","大佬云高流量及年付档位补齐","complete_pricing","补充 100GB/150GB 以外月付/年付套餐价格","/airport/dalaoyun/","P1","高流量与年付档位暂缺"',
    '"OPP-004","节假日节点（春节/618）专题扩展","seasonal_campaign","待品牌公布确切起止日期后创建对应活动追踪","/discount/limited-time/","P2","当前无已公布未来定档"',
    '"OPP-005","更多头部品牌 1v1 对比页扩展","brand_comparison","根据 GSC 真实查询扩展火萤 vs 暮光、唯兔 vs 一翻云等深度对比","/compare/","P2","待 GSC 真实需求验证"',
  ].join('\n') + '\n',
  'utf8'
);

fs.writeFileSync(
  path.join(root, 'CONTENT-GAP-REPORT.csv'),
  [
    'gapId,topic,currentCoverage,gapReason,nextStep',
    '"GAP-001","神行与云界线 yjx888 首单价复核","PENDING","源资料标注需后台核实首单价","待人工实测确认后升级 ACTIVE"',
    '"GAP-002","13个无优惠候选品牌监控（含二猫云、快狸）","EXCLUDED_BY_RULE","授权源无任何优惠信息","持续观察，仅在确认出现真实优惠码后入库建页"',
    '"GAP-003","GSC与Bing真实搜索查询数据","NOT_CONNECTED","尚未获得 Search Console / Bing Webmaster API 授权","已提供标准 CSV 导入模板，授权后运行 growth:weekly"',
  ].join('\n') + '\n',
  'utf8'
);

console.log(`[keywords:discover] PASS — generated ${allKeywords.length} unique candidate keywords across ${allClusters.length} intent clusters.`);
