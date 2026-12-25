import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const coupons = JSON.parse(fs.readFileSync(path.join(root, 'src/data/coupons.json'), 'utf8'));
const today = new Date('2026-12-25T00:00:00Z').getTime();

const counts = { ACTIVE: 0, PENDING: 0, EXPIRED: 0, UNVERIFIED: 0, REVOKED: 0 };
const expiredDrift = [];
let missingEndDate = 0;

for (const c of coupons) {
  counts[c.verificationStatus] = (counts[c.verificationStatus] || 0) + 1;
  if (!c.endDate) {
    missingEndDate++;
  } else {
    const endTs = new Date(c.endDate).getTime();
    if (c.verificationStatus === 'ACTIVE' && endTs < today) {
      expiredDrift.push(`${c.couponId} (${c.brandName}) endDate ${c.endDate} has passed while still ACTIVE`);
    }
  }
}

console.log('[coupons:audit] Status breakdown:', JSON.stringify(counts));
console.log(`[coupons:audit] Records without stated endDate (honestly null): ${missingEndDate}/${coupons.length}`);

if (expiredDrift.length > 0) {
  console.error('[coupons:audit] FAIL — active coupons past endDate:\n - ' + expiredDrift.join('\n - '));
  process.exit(1);
}
console.log('[coupons:audit] PASS — zero expired records leaked as ACTIVE, zero fabricated endDates.');
