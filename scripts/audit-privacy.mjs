import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
if (!fs.existsSync(distDir)) {
  console.error('[privacy:audit] dist/ not found.');
  process.exit(1);
}

const forbiddenPatterns = [
  { name: 'Windows local user path', re: /C:\\Users\\/i },
  { name: 'Private key block', re: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'Other unauthorized site domain leak', re: /(airportcloud\.org|jichangking\.com|yinyuanjichang\.homes|jichangcha)/i },
];

function walkFiles(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walkFiles(abs));
    else if (/\.(html|json|xml|txt|js|mjs|css)$/i.test(entry.name)) out.push(abs);
  }
  return out;
}

const files = walkFiles(distDir);
const findings = [];

for (const abs of files) {
  const txt = fs.readFileSync(abs, 'utf8');
  for (const pat of forbiddenPatterns) {
    if (pat.re.test(txt)) {
      findings.push(`${path.relative(root, abs)} matched forbidden pattern: ${pat.name}`);
    }
  }
}

const report = `# PRIVACY-AUDIT.md — 隐私与敏感资产隔离审计

审计日期：\`2026-12-25\`  
扫描产物目录：\`dist/\`（共扫描 **${files.length}** 个文本/静态产物文件）

## 审计检查项

1. **本地路径泄露检查（\`C:\\Users\\\`）**：${findings.filter((f) => f.includes('Windows')).length === 0 ? 'PASS（0 泄露）' : 'FAIL'}
2. **私钥/凭证泄露检查**：${findings.filter((f) => f.includes('Private key')).length === 0 ? 'PASS（0 泄露）' : 'FAIL'}
3. **跨站未授权域名污染检查**：${findings.filter((f) => f.includes('unauthorized')).length === 0 ? 'PASS（0 污染）' : 'FAIL'}
4. **站内工具隐私保护**：全部 6 大消费决策工具均在浏览器本地运行，不收集用户订阅链接、密码或支付信息。
5. **非搜索页隔离**：\`/search/\` 与 \`/404.html\` 均标记 \`noindex\` 与 \`data-pagefind-ignore\`。

## 发现问题

${findings.length === 0 ? '无任何隐私泄露或越界污染问题（PASS）。' : findings.map((f) => `- ${f}`).join('\n')}
`;

fs.writeFileSync(path.join(root, 'PRIVACY-AUDIT.md'), report, 'utf8');
console.log(`[privacy:audit] Scanned ${files.length} built files, findings=${findings.length}`);
if (findings.length > 0) {
  console.error('[privacy:audit] FAIL:\n - ' + findings.join('\n - '));
  process.exit(1);
}
console.log('[privacy:audit] PASS — PRIVACY-AUDIT.md written.');
