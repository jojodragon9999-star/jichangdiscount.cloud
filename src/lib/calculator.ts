import type { BillingCycle, BrandRecord, CouponRecord, PlanRecord, ScoreBreakdown } from './types';

export interface DiscountCalcResult {
  valid: boolean;
  error?: string;
  originalPrice: number;
  discountPercentOff: number;
  discountRateZh: string;
  discountedPrice: number;
  savings: number;
  monthlyEquivalentOriginal: number | null;
  monthlyEquivalentDiscounted: number | null;
  monthsInCycle: number | null;
}

export function getCycleMonths(cycle: BillingCycle): number | null {
  switch (cycle) {
    case 'monthly':
      return 1;
    case 'quarterly':
      return 3;
    case 'semiannual':
      return 6;
    case 'annual':
      return 12;
    default:
      return null;
  }
}

export function getCycleLabel(cycle: BillingCycle | string): string {
  const map: Record<string, string> = {
    monthly: '月付',
    quarterly: '季付',
    semiannual: '半年付',
    annual: '年付',
    one_time: '一次性不限时',
    custom: '定制周期',
    monthly_and_annual: '月付/年付（以档位为准）',
    multi_year: '年付/两年付/三年付',
  };
  return map[cycle] ?? cycle;
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function round3(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

/**
 * 折扣计算引擎：输入原价、立减百分比(如20表示8折)、付款周期，输出精确折后价与节省金额。
 * 拒绝负数、0、NaN 及超出 0-99 范围的非法折扣。
 */
export function calculateDiscount(
  originalPrice: number,
  discountPercentOff: number,
  billingCycle: BillingCycle = 'monthly'
): DiscountCalcResult {
  if (!Number.isFinite(originalPrice) || originalPrice <= 0) {
    return {
      valid: false,
      error: '原价必须为大于 0 的有效数字',
      originalPrice: 0,
      discountPercentOff: 0,
      discountRateZh: '—',
      discountedPrice: 0,
      savings: 0,
      monthlyEquivalentOriginal: null,
      monthlyEquivalentDiscounted: null,
      monthsInCycle: null,
    };
  }
  if (!Number.isFinite(discountPercentOff) || discountPercentOff < 0 || discountPercentOff >= 100) {
    return {
      valid: false,
      error: '立减比例须位于 0% 至 99% 之间',
      originalPrice,
      discountPercentOff: 0,
      discountRateZh: '—',
      discountedPrice: originalPrice,
      savings: 0,
      monthlyEquivalentOriginal: null,
      monthlyEquivalentDiscounted: null,
      monthsInCycle: null,
    };
  }

  const multiplier = (100 - discountPercentOff) / 100;
  const discountedPrice = round2(originalPrice * multiplier);
  const savings = round2(originalPrice - discountedPrice);
  const months = getCycleMonths(billingCycle);
  const zhNum = round2((100 - discountPercentOff) / 10);
  const discountRateZh = discountPercentOff === 0 ? '无折扣' : `${zhNum}折`;

  return {
    valid: true,
    originalPrice: round2(originalPrice),
    discountPercentOff,
    discountRateZh,
    discountedPrice,
    savings,
    monthlyEquivalentOriginal: months ? round2(originalPrice / months) : null,
    monthlyEquivalentDiscounted: months ? round2(discountedPrice / months) : null,
    monthsInCycle: months,
  };
}

/**
 * 计算单套餐月均成本与名义每 GB 成本。
 * 严格区分周期套餐与一次性流量包，绝不将一次性包混入月均计算。
 */
export function calculatePlanUnitMetrics(plan: PlanRecord, discountPercentOff: number | null) {
  const effectiveOff =
    plan.eligibleForPromo === true && discountPercentOff !== null && discountPercentOff > 0
      ? discountPercentOff
      : 0;
  const discountedPrice = round2(plan.price * ((100 - effectiveOff) / 100));
  const months = getCycleMonths(plan.billingCycle);

  if (plan.billingCycle === 'one_time' || plan.trafficCycle === 'one_time_total') {
    const costPerGbOriginal = plan.trafficGb > 0 ? round3(plan.price / plan.trafficGb) : null;
    const costPerGbDiscounted = plan.trafficGb > 0 ? round3(discountedPrice / plan.trafficGb) : null;
    return {
      discountedPrice,
      appliedDiscountOff: effectiveOff,
      monthlyPriceOriginal: null,
      monthlyPriceDiscounted: null,
      costPerGbOriginal,
      costPerGbDiscounted,
      isRecurring: false,
    };
  }

  const monthlyPriceOriginal = months ? round2(plan.price / months) : null;
  const monthlyPriceDiscounted = months ? round2(discountedPrice / months) : null;
  const totalCycleTrafficGb = months && plan.trafficCycle === 'monthly_reset' ? plan.trafficGb * months : plan.trafficGb;
  const costPerGbOriginal = totalCycleTrafficGb > 0 ? round3(plan.price / totalCycleTrafficGb) : null;
  const costPerGbDiscounted = totalCycleTrafficGb > 0 ? round3(discountedPrice / totalCycleTrafficGb) : null;

  return {
    discountedPrice,
    appliedDiscountOff: effectiveOff,
    monthlyPriceOriginal,
    monthlyPriceDiscounted,
    costPerGbOriginal,
    costPerGbDiscounted,
    isRecurring: true,
  };
}

/**
 * 独立客观优惠评价算法（总分 100 分，严格与商业合作/推广费/主推身份隔离）
 * 权重：优惠力度 25% + 适用范围 20% + 用户限制 10% + 信息完整度 15% + 核验可信度 20% + 实际套餐性价比 10%
 */
export function scoreCouponObjective(
  coupon: CouponRecord,
  brand: BrandRecord,
  brandPlans: PlanRecord[]
): ScoreBreakdown {
  const reasons: string[] = [];

  // A. 优惠力度 (25)
  let discountStrength = 4;
  if (coupon.discountValue === null) {
    discountStrength = 4;
    reasons.push('优惠力度：源资料未注明具体折数，按基础分 4/25 计');
  } else if (coupon.discountValue >= 30) {
    discountStrength = 25;
    reasons.push(`优惠力度：${coupon.discountLabel}（立省 ${coupon.discountValue}%），获满分 25/25`);
  } else if (coupon.discountValue >= 25) {
    discountStrength = 22;
    reasons.push(`优惠力度：${coupon.discountLabel}（最高立省 ${coupon.discountValue}%），得 22/25`);
  } else if (coupon.discountValue >= 22) {
    discountStrength = 20;
    reasons.push(`优惠力度：${coupon.discountLabel}（立省 ${coupon.discountValue}%），得 20/25`);
  } else if (coupon.discountValue >= 20) {
    discountStrength = 18;
    reasons.push(`优惠力度：${coupon.discountLabel}（立省 ${coupon.discountValue}%），得 18/25`);
  } else if (coupon.discountValue >= 15) {
    discountStrength = 14;
    reasons.push(`优惠力度：${coupon.discountLabel}（立省 ${coupon.discountValue}%），得 14/25`);
  } else {
    discountStrength = 11;
    reasons.push(`优惠力度：${coupon.discountLabel}（立省 ${coupon.discountValue}%），得 11/25`);
  }

  // B. 适用套餐范围 (20)
  let applicableScope = 15;
  if (coupon.verificationStatus === 'UNVERIFIED' || coupon.applicablePlans.some((p) => p.includes('待核实'))) {
    applicableScope = 6;
    reasons.push('适用范围：适用套餐尚待核实，得 6/20');
  } else if (coupon.excludedPlans.length === 0) {
    applicableScope = 20;
    reasons.push('适用范围：源资料未标注排除套餐，得 20/20');
  } else if (coupon.excludedPlans.length === 1 && !coupon.usageConditions.includes('仅') && !coupon.usageConditions.includes('部分套餐')) {
    applicableScope = 15;
    reasons.push(`适用范围：仅排除 ${coupon.excludedPlans[0]}，得 15/20`);
  } else {
    applicableScope = 11;
    reasons.push(`适用范围：存在多档排除或限定部分档位（排除 ${coupon.excludedPlans.length} 项），得 11/20`);
  }

  // C. 用户限制友好度 (10)
  let userRestrictions = 7;
  if (coupon.newUserOnly === false && coupon.existingUserAllowed === true) {
    userRestrictions = 10;
    reasons.push('用户限制：明确新老用户均可享，得 10/10');
  } else if (coupon.newUserOnly === true) {
    userRestrictions = 5;
    reasons.push('用户限制：仅限新用户/首次订阅，得 5/10');
  } else {
    userRestrictions = 7;
    reasons.push('用户限制：源资料未明确新老用户边界，按中性 7/10 计');
  }

  // D. 信息完整度 (15)
  let dataCompleteness = 0;
  if (coupon.couponCode || coupon.discountType === 'cycle_discount') dataCompleteness += 3;
  if (coupon.discountValue !== null) dataCompleteness += 2;
  if (brandPlans.length >= 4) dataCompleteness += 3;
  else if (brandPlans.length >= 1) dataCompleteness += 1;
  if (brand.lineCategory !== '待核实') dataCompleteness += 2;
  if (!brand.nodeRegions[0]?.includes('待核实') && !brand.nodeRegions[0]?.includes('待补充')) dataCompleteness += 2;
  if (brand.subscriptionSupport !== 'unknown') dataCompleteness += 2;
  if (!brand.trafficMultiplier.includes('待核实')) dataCompleteness += 1;
  dataCompleteness = Math.min(15, dataCompleteness);
  reasons.push(`信息完整度：依据码值、套餐数(${brandPlans.length}档)、线路/节点/客户端及倍率完整度得 ${dataCompleteness}/15`);

  // E. 核验可信度 (20) — 未经实地结账实测不授 20/20 满分
  let verificationCredibility = 0;
  if (coupon.verificationStatus === 'ACTIVE') {
    verificationCredibility = coupon.discountType === 'cycle_discount' ? 18 : 16;
    reasons.push(
      `核验可信度：状态 ACTIVE（已核对授权资料${coupon.discountType === 'cycle_discount' ? '且具备多周期官方公开标价' : ''}，保留 2–4 分结账实测空间），得 ${verificationCredibility}/20`
    );
  } else if (coupon.verificationStatus === 'PENDING') {
    verificationCredibility = 8;
    reasons.push('核验可信度：状态 PENDING（存在待复核折数/字符/首单条件），得 8/20');
  } else if (coupon.verificationStatus === 'UNVERIFIED') {
    verificationCredibility = 3;
    reasons.push('核验可信度：状态 UNVERIFIED（源资料存在冲突未核实），得 3/20');
  } else {
    verificationCredibility = 0;
    reasons.push(`核验可信度：状态 ${coupon.verificationStatus}，得 0/20`);
  }

  // F. 实际套餐性价比 (10)
  let planValueRatio = 4;
  const eligibleRecurring = brandPlans.filter(
    (p) => (p.billingCycle === 'monthly' || p.billingCycle === 'annual') && p.trafficGb > 0 && p.eligibleForPromo !== false
  );
  if (eligibleRecurring.length > 0 && coupon.discountValue !== null) {
    const unitCosts = eligibleRecurring
      .map((p) => calculatePlanUnitMetrics(p, coupon.discountValue).costPerGbDiscounted)
      .filter((v): v is number => v !== null && v > 0);
    if (unitCosts.length > 0) {
      const bestCost = Math.min(...unitCosts);
      if (bestCost <= 0.1) planValueRatio = 10;
      else if (bestCost <= 0.13) planValueRatio = 9;
      else if (bestCost <= 0.16) planValueRatio = 8;
      else if (bestCost <= 0.2) planValueRatio = 7;
      else planValueRatio = 6;
      reasons.push(`套餐性价比：可用周期套餐最优折后名义单价约 ¥${bestCost.toFixed(3)}/GB，得 ${planValueRatio}/10`);
    }
  } else {
    reasons.push('套餐性价比：因折数待核或可用周期数据不足，按基准 4/10 计');
  }

  const total =
    discountStrength +
    applicableScope +
    userRestrictions +
    dataCompleteness +
    verificationCredibility +
    planValueRatio;

  return {
    total,
    discountStrength,
    applicableScope,
    userRestrictions,
    dataCompleteness,
    verificationCredibility,
    planValueRatio,
    reasons,
  };
}
