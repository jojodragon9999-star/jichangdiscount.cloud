import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

const brands = readJson('src/data/brands.json');
const plans = readJson('src/data/plans.json');
const coupons = readJson('src/data/coupons.json');
const history = readJson('src/data/coupon-history.json');
const sources = readJson('src/data/sources.json');
const scoring = readJson('src/data/scoring-config.json');

const errors = [];
const warnings = [];

const VALID_STATUSES = new Set(['ACTIVE', 'PENDING', 'EXPIRED', 'UNVERIFIED', 'REVOKED']);
const REQUIRED_COUPON_FIELDS = [
  'couponId', 'brandId', 'brandName', 'couponCode', 'discountType', 'discountValue',
  'originalPrice', 'discountedPrice', 'currency', 'applicablePlans', 'excludedPlans',
  'newUserOnly', 'existingUserAllowed', 'minimumPurchase', 'paymentCycle', 'startDate',
  'endDate', 'usageLimit', 'usageConditions', 'registrationUrl', 'sourceUrl', 'sourceType',
  'verificationDate', 'lastCheckedAt', 'verificationStatus', 'evidenceId', 'editorNotes'
];

const brandIds = new Set();
const regUrls = new Map();
for (const b of brands) {
  if (brandIds.has(b.brandId)) errors.push(`Duplicate brandId: ${b.brandId}`);
  brandIds.add(b.brandId);
  if (!b.registrationUrl || !b.registrationUrl.startsWith('https://')) {
    errors.push(`Invalid registrationUrl on brand ${b.brandId}`);
  }
  if (regUrls.has(b.registrationUrl)) {
    errors.push(`Shared registrationUrl detected between ${regUrls.get(b.registrationUrl)} and ${b.brandId}`);
  }
  regUrls.set(b.registrationUrl, b.brandId);
}

const evidenceIds = new Set(sources.map((s) => s.evidenceId));
const couponIds = new Set();
const brandsWithCoupons = new Set();

for (const c of coupons) {
  if (couponIds.has(c.couponId)) errors.push(`Duplicate couponId: ${c.couponId}`);
  couponIds.add(c.couponId);
  for (const field of REQUIRED_COUPON_FIELDS) {
    if (!(field in c)) errors.push(`Coupon ${c.couponId} missing required field: ${field}`);
  }
  if (!brandIds.has(c.brandId)) errors.push(`Coupon ${c.couponId} references unknown brandId: ${c.brandId}`);
  brandsWithCoupons.add(c.brandId);
  if (!VALID_STATUSES.has(c.verificationStatus)) {
    errors.push(`Coupon ${c.couponId} has invalid status: ${c.verificationStatus}`);
  }
  if (!evidenceIds.has(c.evidenceId)) {
    errors.push(`Coupon ${c.couponId} references unknown evidenceId: ${c.evidenceId}`);
  }
  const brand = brands.find((b) => b.brandId === c.brandId);
  if (brand && c.registrationUrl !== brand.registrationUrl) {
    errors.push(`Coupon ${c.couponId} registrationUrl mismatch with brand ${brand.brandId}`);
  }
  if (c.verificationStatus === 'ACTIVE' && c.discountType === 'coupon_percent') {
    if (!c.couponCode) errors.push(`ACTIVE coupon_percent ${c.couponId} missing couponCode`);
    if (c.discountValue === null || c.discountValue <= 0 || c.discountValue >= 100) {
      errors.push(`ACTIVE coupon_percent ${c.couponId} invalid discountValue: ${c.discountValue}`);
    }
    if (c.originalPrice !== null && c.discountedPrice !== null) {
      const expected = Math.round(c.originalPrice * ((100 - c.discountValue) / 100) * 100) / 100;
      if (Math.abs(expected - c.discountedPrice) > 0.05) {
        errors.push(`Coupon ${c.couponId} discountedPrice mismatch: got ${c.discountedPrice}, expected ${expected}`);
      }
    }
  }
  if (c.verificationStatus === 'UNVERIFIED' && c.couponCode !== null) {
    warnings.push(`UNVERIFIED coupon ${c.couponId} carries non-null code`);
  }
}

for (const b of brands) {
  if (!brandsWithCoupons.has(b.brandId)) {
    errors.push(`Brand ${b.brandId} has NO coupon/discount records — violates strict inclusion rule!`);
  }
}

const planIds = new Set();
for (const p of plans) {
  if (planIds.has(p.planId)) errors.push(`Duplicate planId: ${p.planId}`);
  planIds.add(p.planId);
  if (!brandIds.has(p.brandId)) errors.push(`Plan ${p.planId} references unknown brandId: ${p.brandId}`);
  if (typeof p.price !== 'number' || p.price <= 0) errors.push(`Plan ${p.planId} invalid price: ${p.price}`);
  if (typeof p.trafficGb !== 'number' || p.trafficGb <= 0) errors.push(`Plan ${p.planId} invalid trafficGb: ${p.trafficGb}`);
}

const totalWeight = Object.values(scoring.weights).reduce((acc, w) => acc + w.maxScore, 0);
if (totalWeight !== 100) errors.push(`Scoring weights sum to ${totalWeight}, expected 100`);

if (history.length === 0) errors.push('coupon-history.json cannot be empty');

console.log(`[data:validate] brands=${brands.length}, plans=${plans.length}, coupons=${coupons.length}, history=${history.length}, sources=${sources.length}`);
if (warnings.length) {
  console.warn('[data:validate] WARNINGS:\n - ' + warnings.join('\n - '));
}
if (errors.length) {
  console.error('[data:validate] ERRORS:\n - ' + errors.join('\n - '));
  process.exit(1);
}
console.log('[data:validate] PASS — all schema, uniqueness, promo-link isolation, and math checks succeeded.');
