const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const outputDirectory = path.join(root, 'docs', 'audit');
const ignoredDirectories = new Set([
  '.git', 'node_modules', '.next', 'dist', '.test-dist', 'generated', 'coverage', '.turbo', 'playwright-report', 'test-results',
]);
const ignoredExtensions = new Set(['.zip', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico', '.woff', '.woff2', '.ttf', '.otf', '.pdf']);
const secretRules = [
  ['PRIVATE_KEY_BLOCK', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g],
  ['AWS_ACCESS_KEY_ID', /\bAKIA[0-9A-Z]{16}\b/g],
  ['GITHUB_TOKEN', /\b(?:ghp|github_pat)_[A-Za-z0-9_]{24,}\b/g],
  ['SLACK_TOKEN', /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/g],
  ['STRIPE_SECRET', /\bsk_(?:live|test)_[A-Za-z0-9]{16,}\b/g],
];
const riskySinks = [
  ['DANGEROUSLY_SET_INNER_HTML', /dangerouslySetInnerHTML/g],
  ['DIRECT_INNER_HTML', /\.innerHTML\s*=/g],
  ['EVAL_CALL', /\beval\s*\(/g],
  ['DYNAMIC_FUNCTION', /new\s+Function\s*\(/g],
];

function walk(directory, output = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath, output);
    else if (entry.isFile()) output.push(fullPath);
  }
  return output;
}

function csv(value) {
  const text = String(value ?? '');
  return `"${text.replaceAll('"', '""')}"`;
}

const generatedReports = new Set([
  'docs/audit/FILE_INVENTORY.csv',
  'docs/audit/SOURCE_SCAN_SUMMARY.md',
]);
const files = walk(root).filter((file) => {
  const relative = path.relative(root, file).split(path.sep).join('/');
  return !ignoredExtensions.has(path.extname(file).toLowerCase()) && !generatedReports.has(relative);
});
const inventory = [];
const extensionCounts = new Map();
const findings = [];
const routePages = [];
const apiModules = new Set();
let sourceCount = 0;
let testCount = 0;
let docsCount = 0;
let bytesTotal = 0;

for (const file of files) {
  const relative = path.relative(root, file).split(path.sep).join('/');
  const buffer = fs.readFileSync(file);
  const stat = fs.statSync(file);
  const extension = path.extname(file).toLowerCase() || '[no extension]';
  extensionCounts.set(extension, (extensionCounts.get(extension) ?? 0) + 1);
  bytesTotal += stat.size;
  inventory.push({ path: relative, bytes: stat.size, sha256: crypto.createHash('sha256').update(buffer).digest('hex') });

  if (/\.(ts|tsx|js|jsx|mjs|cjs|css|scss|sql|sh|ps1)$/.test(extension)) sourceCount += 1;
  if (/(?:^|\/)(?:tests?|__tests__)(?:\/|\.)/.test(relative) || /\.test\.(?:c|m)?js$/.test(relative) || /\.spec\.ts$/.test(relative)) testCount += 1;
  if (/\.(?:md|mdx)$/.test(extension)) docsCount += 1;
  if (/^apps\/storefront\/app\/.+\/page\.tsx$/.test(relative) || relative === 'apps/storefront/app/page.tsx') routePages.push(relative);
  if (relative.startsWith('apps/api/src/modules/')) apiModules.add(relative.split('/').slice(0, 5).join('/'));

  if (buffer.includes(0)) continue;
  const text = buffer.toString('utf8');
  const lines = text.split(/\r?\n/);

  if (path.basename(file).startsWith('.env') && !['.env.example', '.env.sample', '.env.template'].includes(path.basename(file))) {
    findings.push({ severity: 'HIGH', rule: 'ENV_FILE_IN_SOURCE_TREE', path: relative, line: 1 });
  }

  for (const [rule, pattern] of secretRules) {
    pattern.lastIndex = 0;
    let match;
    while ((match = pattern.exec(text))) {
      const line = text.slice(0, match.index).split('\n').length;
      findings.push({ severity: 'CRITICAL', rule, path: relative, line });
    }
  }
  const isExecutableSource = /\.(?:ts|tsx|js|jsx|mjs|cjs|html)$/.test(extension) && relative !== 'scripts/audit-project.cjs';
  if (isExecutableSource) for (const [rule, pattern] of riskySinks) {
    pattern.lastIndex = 0;
    let match;
    while ((match = pattern.exec(text))) {
      const line = text.slice(0, match.index).split('\n').length;
      findings.push({ severity: 'REVIEW', rule, path: relative, line });
    }
  }
  if (isExecutableSource) for (let i = 0; i < lines.length; i += 1) {
    if (/\b(TODO|FIXME|HACK|XXX)\b/.test(lines[i])) {
      findings.push({ severity: 'INFO', rule: 'FOLLOW_UP_MARKER', path: relative, line: i + 1 });
    }
  }
}

fs.mkdirSync(outputDirectory, { recursive: true });
inventory.sort((a, b) => a.path.localeCompare(b.path));
const csvRows = ['path,bytes,sha256', ...inventory.map((item) => [csv(item.path), item.bytes, item.sha256].join(','))];
fs.writeFileSync(path.join(outputDirectory, 'FILE_INVENTORY.csv'), `${csvRows.join('\n')}\n`);

const sortedExtensions = [...extensionCounts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
const severityRank = { CRITICAL: 0, HIGH: 1, REVIEW: 2, INFO: 3 };
const sortedFindings = findings.sort((a, b) => severityRank[a.severity] - severityRank[b.severity] || a.path.localeCompare(b.path) || a.line - b.line);
const countsBySeverity = new Map();
for (const finding of sortedFindings) countsBySeverity.set(finding.severity, (countsBySeverity.get(finding.severity) ?? 0) + 1);

const report = [
  '# ATLASEN project inventory and static review',
  '',
  `Generated: ${new Date().toISOString()}`,
  '',
  '## Scope and inventory',
  '',
  `- Files inventoried: **${inventory.length}**`,
  `- Total text-file bytes: **${bytesTotal.toLocaleString('en-US')}**`,
  `- Source/config files: **${sourceCount}**`,
  `- Test/spec files: **${testCount}**`,
  `- Markdown documents: **${docsCount}**`,
  `- Storefront route page files: **${routePages.length}**`,
  `- API module directories detected: **${apiModules.size}**`,
  '',
  '### File extensions',
  '',
  '| Extension | Count |',
  '|---|---:|',
  ...sortedExtensions.map(([extension, count]) => `| \`${extension}\` | ${count} |`),
  '',
  '## Static review signals',
  '',
  'This scan is a repository inventory and heuristic source review. Findings require human review; absence of a finding does not prove safety. It does not replace semantic typechecking, dependency analysis, runtime tests, database tests or a penetration test.',
  '',
  ...['CRITICAL', 'HIGH', 'REVIEW', 'INFO'].map((severity) => `- ${severity}: **${countsBySeverity.get(severity) ?? 0}**`),
  '',
  '### Findings',
  '',
  ...(sortedFindings.length ? [
    '| Severity | Rule | File | Line |',
    '|---|---|---|---:|',
    ...sortedFindings.map((finding) => `| ${finding.severity} | \`${finding.rule}\` | \`${finding.path}\` | ${finding.line} |`),
  ] : ['No heuristic findings were detected by the configured patterns.']),
  '',
  '## Storefront route files',
  '',
  ...routePages.sort().map((route) => `- \`${route}\``),
  '',
  '## Reproducibility',
  '',
  'The complete file list with SHA-256 checksums is in `FILE_INVENTORY.csv`. Rerun with `node scripts/audit-project.cjs` after every material change.',
  '',
].join('\n');
fs.writeFileSync(path.join(outputDirectory, 'SOURCE_SCAN_SUMMARY.md'), report);

process.stdout.write(`Project audit inventory: ${inventory.length} files, ${sourceCount} source/config files, ${routePages.length} storefront route pages, ${findings.length} heuristic findings.\n`);
process.stdout.write(`Reports: docs/audit/FILE_INVENTORY.csv and docs/audit/SOURCE_SCAN_SUMMARY.md\n`);
if (findings.some((finding) => finding.severity === 'CRITICAL' || finding.severity === 'HIGH')) process.exitCode = 1;
