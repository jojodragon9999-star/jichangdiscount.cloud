import brandsRaw from '../data/brands.json';
import plansRaw from '../data/plans.json';
import couponsRaw from '../data/coupons.json';
import historyRaw from '../data/coupon-history.json';
import sourcesRaw from '../data/sources.json';
import scoringConfigRaw from '../data/scoring-config.json';
import { scoreCouponObjective, calculatePlanUnitMetrics } from './calculator';
import type {
  BrandRecord,
  CouponRecord,
  HistoryRecord,
  PlanRecord,
  ScoreBreakdown,
  SourceRecord,
  VerificationStatus,
} from './types';

export const brands = brandsRaw as BrandRecord[];
export const plans = plansRaw as PlanRecord[];
export const coupons = couponsRaw as CouponRecord[];
export const couponHistory = historyRaw as HistoryRecord[];
export const sources = sourcesRaw as SourceRecord[];
export const scoringConfig = scoringConfigRaw;

export interface EnrichedCoupon extends CouponRecord {
  brand: BrandRecord;
  score: ScoreBreakdown;
  plans: PlanRecord[];
}

const brandMap = new Map<string, BrandRecord>(brands.map((b) => [b.brandId, b]));
const plansByBrand = new Map<string, PlanRecord[]>();
for (const plan of plans) {
  const list = plansByBrand.get(plan.brandId) ?? [];
  list.push(plan);
  plansByBrand.set(plan.brandId, list);
}

export const enrichedCoupons: EnrichedCoupon[] = coupons.map((coupon) => {
  const brand = brandMap.get(coupon.brandId);
  if (!brand) {
    throw new Error(`Missing brand ${coupon.brandId} referenced by coupon ${coupon.couponId}`);
  }
  const brandPlans = plansByBrand.get(brand.brandId) ?? [];
  const score = scoreCouponObjective(coupon, brand, brandPlans);
  return {
    ...coupon,
    brand,
    score,
    plans: brandPlans,
  };
});

export function getBrandBySlug(slug: string): BrandRecord | undefined {
  return brands.find((b) => b.slug === slug);
}

export function getBrandById(brandId: string): BrandRecord | undefined {
  return brandMap.get(brandId);
}

export function getPlansForBrand(brandId: string): PlanRecord[] {
  return plansByBrand.get(brandId) ?? [];
}

export function getCouponsForBrand(brandId: string): EnrichedCoupon[] {
  return enrichedCoupons.filter((c) => c.brandId === brandId);
}

export function getActiveCoupons(): EnrichedCoupon[] {
  return enrichedCoupons
    .filter((c) => c.verificationStatus === 'ACTIVE')
    .sort((a, b) => (b.discountValue ?? 0) - (a.discountValue ?? 0) || b.score.total - a.score.total);
}

export function getPendingCoupons(): EnrichedCoupon[] {
  return enrichedCoupons.filter((c) => c.verificationStatus === 'PENDING');
}

export function getUnverifiedCoupons(): EnrichedCoupon[] {
  return enrichedCoupons.filter((c) => c.verificationStatus === 'UNVERIFIED');
}

export function getExpiredCoupons(): EnrichedCoupon[] {
  return enrichedCoupons.filter((c) => c.verificationStatus === 'EXPIRED' || c.verificationStatus === 'REVOKED');
}

export function getExpiringSoonCoupons(): EnrichedCoupon[] {
  const now = new Date('2026-12-25T00:00:00Z').getTime();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  return enrichedCoupons.filter((c) => {
    if (c.verificationStatus !== 'ACTIVE' || !c.endDate) return false;
    const end = new Date(c.endDate).getTime();
    return end >= now && end - now <= sevenDays;
  });
}

export function getSiteMetrics() {
  const active = getActiveCoupons();
  const pending = getPendingCoupons();
  const unverified = getUnverifiedCoupons();
  const expired = getExpiredCoupons();
  const expiringSoon = getExpiringSoonCoupons();
  return {
    brandCount: brands.length,
    planCount: plans.length,
    couponTotal: coupons.length,
    activeCount: active.length,
    pendingCount: pending.length,
    unverifiedCount: unverified.length,
    expiredCount: expired.length,
    expiringSoonCount: expiringSoon.length,
    baselineDate: '2026-12-25',
  };
}

export function getStatusLabelZh(status: VerificationStatus): string {
  const map: Record<VerificationStatus, string> = {
    ACTIVE: '已核验有效',
    PENDING: '待核验',
    EXPIRED: '已过期',
    UNVERIFIED: '未核实',
    REVOKED: '已撤销',
  };
  return map[status];
}

export function getDiscountTiers() {
  const active = getActiveCoupons();
  return [
    { tier: '7折', minOff: 30, maxOff: 100, items: active.filter((c) => (c.discountValue ?? 0) >= 30) },
    { tier: '75折（含长周期）', minOff: 25, maxOff: 29, items: active.filter((c) => (c.discountValue ?? 0) >= 25 && (c.discountValue ?? 0) < 30) },
    { tier: '78折', minOff: 22, maxOff: 24, items: active.filter((c) => (c.discountValue ?? 0) >= 22 && (c.discountValue ?? 0) < 25) },
    { tier: '8折', minOff: 20, maxOff: 21, items: active.filter((c) => (c.discountValue ?? 0) >= 20 && (c.discountValue ?? 0) < 22) },
    { tier: '85折（含年付官折）', minOff: 15, maxOff: 19, items: active.filter((c) => (c.discountValue ?? 0) >= 15 && (c.discountValue ?? 0) < 20) },
    { tier: '9折', minOff: 1, maxOff: 14, items: active.filter((c) => (c.discountValue ?? 0) >= 1 && (c.discountValue ?? 0) < 15) },
  ];
}

export function getComparableRecurringPlans() {
  return plans
    .filter((p) => p.billingCycle === 'monthly' || p.billingCycle === 'annual')
    .map((plan) => {
      const brand = brandMap.get(plan.brandId)!;
      const brandCoupons = getCouponsForBrand(plan.brandId);
      const bestActiveCoupon = brandCoupons
        .filter((c) => c.verificationStatus === 'ACTIVE' && c.discountType === 'coupon_percent' && c.discountValue !== null)
        .sort((a, b) => (b.discountValue ?? 0) - (a.discountValue ?? 0))[0];

      const effectiveDiscount =
        plan.eligibleForPromo === true && bestActiveCoupon?.discountValue ? bestActiveCoupon.discountValue : 0;
      const metrics = calculatePlanUnitMetrics(plan, effectiveDiscount);

      return {
        plan,
        brand,
        bestActiveCoupon: bestActiveCoupon ?? null,
        ...metrics,
      };
    });
}
