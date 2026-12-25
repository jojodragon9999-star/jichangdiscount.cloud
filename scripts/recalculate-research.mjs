import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

const brands = readJson('src/data/brands.json');
const plans = readJson('src/data/plans.json');
const coupons = readJson('src/data/coupons.json');
const history = readJson('src/data/coupon-history.json');
const sources = readJson('src/data/sources.json');
const scoringConfig = readJson('src/data/scoring-config.json');

const round2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
const round3 = (v) => Math.round((v + Number.EPSILON) * 1000) / 1000;
const cycleMonths = { monthly: 1, quarterly: 3, semiannual: 6, annual: 12 };

function calcPlanMetrics(plan, discountOff) {
  const eff = plan.eligibleForPromo === true && discountOff ? discountOff : 0;
  const discountedPrice = round2(plan.price * ((100 - eff) / 100));
  const months = cycleMonths[plan.billingCycle] ?? null;
  if (plan.billingCycle === 'one_time' || plan.trafficCycle === 'one_time_total') {
    return {
      discountedPrice,
      appliedDiscountOff: eff,
      monthlyEquivalent: null,
      costPerGbDiscounted: round3(discountedPrice / plan.trafficGb),
    };
  }
  const totalTraffic = months && plan.trafficCycle === 'monthly_reset' ? plan.trafficGb * months : plan.trafficGb;
  return {
    discountedPrice,
    appliedDiscountOff: eff,
    monthlyEquivalent: months ? round2(discountedPrice / months) : null,
    costPerGbDiscounted: totalTraffic > 0 ? round3(discountedPrice / totalTraffic) : null,
  };
}

// Build EVIDENCE-REGISTRY.json
const evidenceRegistry = {
  generatedAt: '2026-12-25',
  totalSources: sources.length,
  records: sources,
};
fs.writeFileSync(path.join(root, 'EVIDENCE-REGISTRY.json'), JSON.stringify(evidenceRegistry, null, 2) + '\n', 'utf8');

// Build COUPON-HISTORY.json (root research artifact synced with src/data/coupon-history.json)
fs.writeFileSync(path.join(root, 'COUPON-HISTORY.json'), JSON.stringify({ baselineDate: '2026-12-25', events: history }, null, 2) + '\n', 'utf8');

// Build PRICE-HISTORY.json (initial 2026-12-25 price snapshot across all 143 plans)
const priceHistory = {
  baselineDate: '2026-12-25',
  policy: '仅自首次实际采集日 2026-12-25 起保存快照，不补造过往不存在的价格趋势。',
  totalPlans: plans.length,
  snapshots: plans.map((p) => {
    const activeCoupon = coupons.find((c) => c.brandId === p.brandId && c.verificationStatus === 'ACTIVE' && c.discountType === 'coupon_percent');
    const m = calcPlanMetrics(p, activeCoupon?.discountValue ?? null);
    return {
      planId: p.planId,
      brandId: p.brandId,
      planName: p.planName,
      billingCycle: p.billingCycle,
      trafficGb: p.trafficGb,
      observedAt: '2026-12-25',
      originalPrice: p.price,
      discountedReferencePrice: m.discountedPrice,
      monthlyEquivalent: m.monthlyEquivalent,
      costPerGbDiscounted: m.costPerGbDiscounted,
      pricePendingReview: p.pricePendingReview,
    };
  }),
};
fs.writeFileSync(path.join(root, 'PRICE-HISTORY.json'), JSON.stringify(priceHistory, null, 2) + '\n', 'utf8');

// Build RESEARCH-MANIFEST.json
const recurringSnapshots = priceHistory.snapshots.filter(
  (s) => (s.billingCycle === 'monthly' || s.billingCycle === 'annual') && !s.pricePendingReview && s.costPerGbDiscounted !== null
);
const oneTimeSnapshots = priceHistory.snapshots.filter((s) => s.billingCycle === 'one_time');
const activeCoupons = coupons.filter((c) => c.verificationStatus === 'ACTIVE');

const researchManifest = {
  generatedAt: '2026-12-25',
  recalculationCommand: 'npm run research:recalculate',
  scoringAlgorithmVersion: scoringConfig.algorithmVersion,
  commercialIndependence: true,
  summaryMetrics: {
    includedBrands: brands.length,
    totalPlans: plans.length,
    recurringConfirmedPlans: recurringSnapshots.length,
    oneTimePlans: oneTimeSnapshots.length,
    totalCoupons: coupons.length,
    activeCoupons: activeCoupons.length,
    pendingCoupons: coupons.filter((c) => c.verificationStatus === 'PENDING').length,
    unverifiedCoupons: coupons.filter((c) => c.verificationStatus === 'UNVERIFIED').length,
    minRecurringCostPerGb: Math.min(...recurringSnapshots.map((s) => s.costPerGbDiscounted)),
    medianRecurringCostPerGb: recurringSnapshots.map((s) => s.costPerGbDiscounted).sort((a, b) => a - b)[Math.floor(recurringSnapshots.length / 2)],
    minOneTimeCostPerGb: Math.min(...oneTimeSnapshots.map((s) => s.costPerGbDiscounted)),
    maxOneTimeCostPerGb: Math.max(...oneTimeSnapshots.map((s) => s.costPerGbDiscounted)),
  },
  studies: [
    {
      studyId: 'RES-20261225-DISCOUNT-DIST',
      title: '2026–2027 机场优惠码折率分布与年付排除率研究',
      url: '/research/',
      evidenceIds: ['EV-20261225-V22', 'EV-20261225-CALC'],
      status: 'PUBLISHED_LOCAL',
    },
    {
      studyId: 'RES-20261225-PER-GB-UNIT',
      title: '周期套餐 vs 一次性不限时包名义每 GB 单价对照研究',
      url: '/guides/one-time-vs-recurring-traffic/',
      evidenceIds: ['EV-20261225-V22', 'EV-20261225-KEXIN', 'EV-20261225-CALC'],
      status: 'PUBLISHED_LOCAL',
    },
    {
      studyId: 'RES-20261225-ANNUAL-VS-MONTHLY',
      title: '官方多周期直降 vs 月付用码年度成本回本线研究',
      url: '/guides/annual-vs-monthly-cost/',
      evidenceIds: ['EV-20261225-V22', 'EV-20261225-CALC'],
      status: 'PUBLISHED_LOCAL',
    },
  ],
};
fs.writeFileSync(path.join(root, 'RESEARCH-MANIFEST.json'), JSON.stringify(researchManifest, null, 2) + '\n', 'utf8');

console.log('[research:recalculate] PASS — generated EVIDENCE-REGISTRY.json, COUPON-HISTORY.json, PRICE-HISTORY.json, RESEARCH-MANIFEST.json.');
console.log('[research:recalculate] Summary:', JSON.stringify(researchManifest.summaryMetrics));
