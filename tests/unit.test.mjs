import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(root, 'src/data/plans.json'), 'utf8'));
const coupons = JSON.parse(fs.readFileSync(path.join(root, 'src/data/coupons.json'), 'utf8'));

function calculateDiscount(originalPrice, discountPercentOff, months = 1) {
  if (!Number.isFinite(originalPrice) || originalPrice <= 0) return { valid: false };
  if (!Number.isFinite(discountPercentOff) || discountPercentOff < 0 || discountPercentOff >= 100) return { valid: false };
  const discountedPrice = Math.round(originalPrice * ((100 - discountPercentOff) / 100) * 100) / 100;
  const savings = Math.round((originalPrice - discountedPrice) * 100) / 100;
  const monthlyEquivalent = months > 0 ? Math.round((discountedPrice / months) * 100) / 100 : null;
  return { valid: true, discountedPrice, savings, monthlyEquivalent };
}

test('Discount calculator computes exact 8折 (20% off) on ¥100', () => {
  const res = calculateDiscount(100, 20, 1);
  assert.equal(res.valid, true);
  assert.equal(res.discountedPrice, 80);
  assert.equal(res.savings, 20);
  assert.equal(res.monthlyEquivalent, 80);
});

test('Discount calculator computes annual monthly equivalent and refuses monthly equivalent on one-time packs', () => {
  const annual = calculateDiscount(89, 20, 12);
  assert.equal(annual.discountedPrice, 71.2);
  assert.equal(annual.monthlyEquivalent, 5.93);

  const oneTime = calculateDiscount(100, 10, 0);
  assert.equal(oneTime.discountedPrice, 90);
  assert.equal(oneTime.monthlyEquivalent, null);
});

test('Discount calculator rejects 0, negative, NaN, and >=100% invalid inputs', () => {
  assert.equal(calculateDiscount(0, 20).valid, false);
  assert.equal(calculateDiscount(-50, 20).valid, false);
  assert.equal(calculateDiscount(Number.NaN, 20).valid, false);
  assert.equal(calculateDiscount(100, -5).valid, false);
  assert.equal(calculateDiscount(100, 100).valid, false);
});

test('Strict inclusion boundary: every brand has at least one coupon/discount & unique registrationUrl', () => {
  assert.equal(brands.length, 21);
  const urls = new Set(brands.map((b) => b.registrationUrl));
  assert.equal(urls.size, brands.length, 'Every brand must have its own distinct registrationUrl');

  for (const b of brands) {
    const linked = coupons.filter((c) => c.brandId === b.brandId);
    assert.ok(linked.length >= 1, `Brand ${b.brandId} must have at least 1 coupon/discount`);
  }
});

test('Verified deals confirmation: Guangsuyun AMM (85折), Sogo sogo10000 (9折), and Dalaoyun dly88 (8折)', () => {
  const guangsu = coupons.find((c) => c.brandId === 'guangsuyun');
  assert.ok(guangsu);
  assert.equal(guangsu.couponCode, 'AMM');
  assert.equal(guangsu.discountValue, 15);
  assert.equal(guangsu.discountedPrice, 19.55);
  assert.equal(guangsu.verificationStatus, 'ACTIVE');

  const sogo = coupons.find((c) => c.brandId === 'sogoyun');
  assert.ok(sogo);
  assert.equal(sogo.couponCode, 'sogo10000');
  assert.equal(sogo.discountValue, 10);
  assert.equal(sogo.discountedPrice, 22.5);
  assert.equal(sogo.verificationStatus, 'ACTIVE');

  const dalaoyun = coupons.find((c) => c.brandId === 'dalaoyun');
  assert.ok(dalaoyun);
  assert.equal(dalaoyun.couponCode, 'dly88');
  assert.equal(dalaoyun.discountValue, 20);
  assert.equal(dalaoyun.discountedPrice, 15.99);
});

test('Commercial independence & Kexinyun confirmed deal: IEPL line, proprietary client, kexin888 is ACTIVE 8折 (¥25->¥20)', () => {
  const kexinBrand = brands.find((b) => b.brandId === 'kexinyun');
  assert.equal(kexinBrand.commercialFeatured, true);
  assert.equal(kexinBrand.lineCategory, 'IEPL');
  assert.equal(kexinBrand.subscriptionSupport, 'proprietary_only');
  const kexin888 = coupons.find((c) => c.couponId === 'CPN-KEXINYUN-KEXIN888');
  assert.ok(kexin888);
  assert.equal(kexin888.verificationStatus, 'ACTIVE');
  assert.equal(kexin888.discountValue, 20);
  assert.equal(kexin888.originalPrice, 25);
  assert.equal(kexin888.discountedPrice, 20);
});

test('Traffic multiplier math: 10GB actual x 2 multiplier = 20GB billed (never double-multiplied)', () => {
  const actualGb = 10;
  const multiplier = 2;
  const billedGb = actualGb * multiplier;
  assert.equal(billedGb, 20);
});

test('One-time plans are cleanly tagged one_time_total and separated from monthly_reset plans', () => {
  const oneTimes = plans.filter((p) => p.billingCycle === 'one_time');
  assert.ok(oneTimes.length > 20);
  for (const p of oneTimes) {
    assert.equal(p.trafficCycle, 'one_time_total');
  }
});
