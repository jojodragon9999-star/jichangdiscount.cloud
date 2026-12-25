export type VerificationStatus = 'ACTIVE' | 'PENDING' | 'EXPIRED' | 'UNVERIFIED' | 'REVOKED';
export type BillingCycle = 'monthly' | 'quarterly' | 'semiannual' | 'annual' | 'one_time' | 'custom';
export type DiscountType = 'coupon_percent' | 'coupon_pending' | 'cycle_discount';

export interface BrandRecord {
  brandId: string;
  slug: string;
  brandName: string;
  aliases: string[];
  establishedYear: string | null;
  registrationUrl: string;
  commercialFeatured: boolean;
  commercialDisclosure: string | null;
  lineType: string;
  lineCategory: string;
  protocols: string[];
  trafficMultiplier: string;
  speedClaim: string;
  ipType: string;
  deviceLimit: string;
  clientSupport: string;
  subscriptionSupport: 'hybrid' | 'proprietary_only' | 'unknown';
  paymentMethods: string[];
  refundPolicy: string;
  nodeCount: string | null;
  nodeRegions: string[];
  streamingAndAiClaim: string[];
  sellingPoints: string[];
  editorialSummary: string;
  usageNotes: string[];
  verificationItems: string[];
  sourceIds: string[];
  lastVerifiedAt: string;
}

export interface PlanRecord {
  planId: string;
  brandId: string;
  planName: string;
  price: number;
  currency: string;
  billingCycle: BillingCycle;
  trafficGb: number;
  trafficCycle: 'monthly_reset' | 'one_time_total' | 'custom';
  pricePendingReview: boolean;
  eligibleForPromo: boolean | null;
  notes: string;
  sourceId: string;
}

export interface CouponRecord {
  couponId: string;
  brandId: string;
  brandName: string;
  couponCode: string | null;
  discountType: DiscountType;
  discountValue: number | null;
  discountLabel: string;
  originalPrice: number | null;
  discountedPrice: number | null;
  currency: string;
  applicablePlans: string[];
  excludedPlans: string[];
  newUserOnly: boolean | null;
  existingUserAllowed: boolean | null;
  minimumPurchase: number | null;
  paymentCycle: string;
  startDate: string | null;
  endDate: string | null;
  usageLimit: string | null;
  usageConditions: string;
  registrationUrl: string;
  sourceUrl: string;
  sourceType: string;
  verificationDate: string;
  lastCheckedAt: string;
  verificationStatus: VerificationStatus;
  evidenceId: string;
  editorNotes: string;
}

export interface ScoreBreakdown {
  total: number;
  discountStrength: number;
  applicableScope: number;
  userRestrictions: number;
  dataCompleteness: number;
  verificationCredibility: number;
  planValueRatio: number;
  reasons: string[];
}

export interface SourceRecord {
  sourceId: string;
  evidenceId: string;
  title: string;
  sourceType: string;
  originLabel: string;
  observedAt: string;
  verificationScope: string;
  limitations: string;
  publicPermitted: boolean;
}

export interface HistoryRecord {
  historyId: string;
  recordedAt: string;
  eventType: string;
  couponId: string;
  brandId: string;
  summary: string;
  evidenceId: string;
  note: string;
}
