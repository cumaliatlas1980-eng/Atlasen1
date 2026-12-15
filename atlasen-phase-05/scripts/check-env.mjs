import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const envPath = resolve(root, '.env');
const templatePath = resolve(root, '.env.example');
const production = process.argv.includes('--production');

if (!existsSync(templatePath)) {
  console.error('ATLASEN ENV: .env.example not found at repository root.');
  process.exit(2);
}
if (!existsSync(envPath)) {
  console.error('ATLASEN ENV: root .env file is missing.');
  console.error('Copy .env.example to .env, then fill only the providers you use.');
  process.exit(1);
}

function parseEnv(source) {
  const values = new Map();
  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    values.set(match[1], value);
  }
  return values;
}

const actual = parseEnv(readFileSync(envPath, 'utf8'));
const template = parseEnv(readFileSync(templatePath, 'utf8'));
const errors = [];
const warnings = [];
const publicSecretPattern = /^NEXT_PUBLIC_.*(SECRET|PASSWORD|TOKEN|PRIVATE_KEY|DATABASE_URL|ACCESS_KEY|API_KEY)/i;
const placeholderPattern = /(replace-with|change-me|local-only-change-me|your[-_ ]?(key|token|secret)|example\.com|<your|placeholder)/i;

for (const [key, value] of actual) {
  if (value && publicSecretPattern.test(key)) errors.push(key + ' must never be exposed with NEXT_PUBLIC_.');
  if (value && placeholderPattern.test(value)) (production ? errors : warnings).push(key + ' still contains a placeholder/default value.');
}

const required = production
  ? ['NODE_ENV', 'PUBLIC_STOREFRONT_URL', 'ADMIN_URL', 'API_URL', 'DATABASE_URL', 'SESSION_SECRET', 'CORS_ALLOWED_ORIGINS']
  : ['DATABASE_URL', 'SESSION_SECRET'];
for (const key of required) if (!actual.get(key)) errors.push(key + ' is required but empty.');

const databaseUrl = actual.get('DATABASE_URL') ?? '';
if (databaseUrl && !/^postgres(?:ql)?:\/\//i.test(databaseUrl)) errors.push('DATABASE_URL must use the PostgreSQL protocol.');
const sessionSecret = actual.get('SESSION_SECRET') ?? '';
if (sessionSecret && sessionSecret.length < 32) errors.push('SESSION_SECRET must be at least 32 characters.');

const emptyOptional = [...template.keys()].filter((key) => !actual.get(key));
console.log('ATLASEN environment validation');
console.log('Profile:', production ? 'production' : 'local/development');
console.log('Variables present:', actual.size);
console.log('Template variables still empty:', emptyOptional.length);
if (warnings.length) {
  console.warn('\nWarnings (variable names only):');
  for (const warning of [...new Set(warnings)]) console.warn(' -', warning);
}
if (errors.length) {
  console.error('\nBlocking issues:');
  for (const error of [...new Set(errors)]) console.error(' -', error);
  process.exit(1);
}
console.log('\nNo blocking environment-structure errors found. Empty provider fields remain disconnected by design.');
