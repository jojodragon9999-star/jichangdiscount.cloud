import { execSync } from 'node:child_process';

const steps = [
  'npm run data:validate',
  'npm run entity:graph',
  'npm run coupons:audit',
  'npm run research:recalculate',
  'npm run content:audit',
  'npm run keywords:discover',
  'npm run keywords:audit',
  'npm run check',
  'npm run test',
  'npm run build',
  'npm run pages:matrix',
  'npm run links:graph',
  'npm run links:audit',
  'npm run seo:audit',
  'npm run privacy:audit',
  'npm run growth:weekly',
  'npm run test:e2e',
];

for (const cmd of steps) {
  console.log(`\n=== [release:check] Running: ${cmd} ===`);
  execSync(cmd, { stdio: 'inherit' });
}

console.log(`\n[release:check] ALL ${steps.length} ENGINEERING GATES PASSED.`);
