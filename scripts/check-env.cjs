#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const candidates = [
  path.join(root, 'SETUP-KIT/private-config/.env'),
  path.join(root, '.env'),
];
const configPath = candidates.find((candidate) => fs.existsSync(candidate));

if (!configPath) {
  console.error('ATLASEN config not found. Copy SETUP-KIT/private-config/.env.example to SETUP-KIT/private-config/.env');
  process.exit(2);
}

const raw = fs.readFileSync(configPath, 'utf8');
const values = new Map();
const duplicates = new Set();

for (const [index, line] of raw.split(/\r?\n/).entries()) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const match = trimmed.match(/^(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=\s*(.*)$/);
  if (!match) {
    console.error(`Invalid assignment syntax at line ${index + 1}`);
    process.exitCode = 1;
    continue;
  }
  const [, key, rawValue] = match;
  if (values.has(key)) duplicates.add(key);
  let value = rawValue.trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  values.set(key, value);
}

const missing = (key) => !values.get(key)?.trim();
const errors = [];
const warnings = [];

for (const key of duplicates) errors.push(`Duplicate variable: ${key}`);
const nodeEnv = values.get('NODE_ENV') || 'development';
const payment = values.get('PAYMENT_PROVIDER') || 'disabled';
const shipping = values.get('SHIPPING_PROVIDER') || 'disabled';
const email = values.get('EMAIL_PROVIDER') || 'disabled';
const storage = values.get('OBJECT_STORAGE_PROVIDER') || 'disabled';

if (nodeEnv === 'production') {
  for (const key of ['DATABASE_URL', 'SESSION_SECRET', 'CORS_ALLOWED_ORIGINS', 'STOREFRONT_URL', 'ADMIN_URL']) {
    if (missing(key)) errors.push(`Production requires ${key}`);
  }
  const secret = values.get('SESSION_SECRET') || '';
  if (secret.length < 32) errors.push('Production SESSION_SECRET must contain at least 32 characters');
  for (const key of ['STOREFRONT_URL', 'ADMIN_URL', 'API_URL']) {
    const value = values.get(key);
    if (value && !value.startsWith('https://')) errors.push(`Production ${key} must use HTTPS`);
  }
}

const paymentRequirements = {
  iyzico: ['IYZICO_API_KEY', 'IYZICO_SECRET_KEY', 'IYZICO_BASE_URL'],
  paytr: ['PAYTR_MERCHANT_ID', 'PAYTR_MERCHANT_KEY', 'PAYTR_MERCHANT_SALT'],
  stripe: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'],
  paypal: ['PAYPAL_CLIENT_ID', 'PAYPAL_CLIENT_SECRET', 'PAYPAL_WEBHOOK_ID'],
};
if (payment !== 'disabled') {
  if (!paymentRequirements[payment]) errors.push(`Unsupported PAYMENT_PROVIDER value: ${payment}`);
  else for (const key of paymentRequirements[payment]) if (missing(key)) errors.push(`${payment} requires ${key}`);
  if (values.get('PAYMENT_LIVE_APPROVED') !== 'true') warnings.push('Payment stays non-live until PAYMENT_LIVE_APPROVED=true and separate provider/legal acceptance is complete');
}

const emailRequirements = {
  resend: ['RESEND_API_KEY', 'EMAIL_FROM'],
  postmark: ['POSTMARK_SERVER_TOKEN', 'EMAIL_FROM'],
  sendgrid: ['SENDGRID_API_KEY', 'EMAIL_FROM'],
  smtp: ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASSWORD', 'EMAIL_FROM'],
};
if (email !== 'disabled') {
  if (!emailRequirements[email]) errors.push(`Unsupported EMAIL_PROVIDER value: ${email}`);
  else for (const key of emailRequirements[email]) if (missing(key)) errors.push(`${email} requires ${key}`);
}
if (shipping !== 'disabled' && missing('SHIPPING_API_KEY') && missing('SHIPPING_API_SECRET')) {
  errors.push('A shipping provider is selected but SHIPPING_API_KEY / SHIPPING_API_SECRET are empty');
}
if (storage !== 'disabled' && !['s3', 'cloudinary'].includes(storage)) {
  errors.push(`Unsupported OBJECT_STORAGE_PROVIDER value: ${storage}`);
}
if (storage === 's3') {
  for (const key of ['OBJECT_STORAGE_ENDPOINT', 'OBJECT_STORAGE_BUCKET', 'OBJECT_STORAGE_ACCESS_KEY', 'OBJECT_STORAGE_SECRET_KEY']) {
    if (missing(key)) errors.push(`s3 storage requires ${key}`);
  }
}
if (storage === 'cloudinary') {
  for (const key of ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']) {
    if (missing(key)) errors.push(`cloudinary storage requires ${key}`);
  }
}

if (payment !== 'disabled' && values.get('PAYMENT_LIVE_APPROVED') === 'true') {
  warnings.push('This checker does not enable or certify payments; perform provider sandbox, webhook, refund and legal checks separately');
}
if (values.get('POSTHOG_CAPTURE_ENABLED') === 'true' || values.get('ENABLE_POSTHOG_CAPTURE') === 'true') {
  warnings.push('Confirm consent gating and privacy notice before enabling analytics capture');
}
if (values.get('ENABLE_LIVE_CHECKOUT') === 'true' || values.get('ENABLE_ORDER_CREATION') === 'true') {
  warnings.push('Feature flags alone cannot activate checkout: verify payment, order, stock, tax, shipping and rollback acceptance gates');
}
if (!fs.existsSync(path.join(root, 'SETUP-KIT/private-config/.env'))) {
  warnings.push('Using legacy root .env; move it to SETUP-KIT/private-config/.env for the single-file workflow');
}
if (process.platform !== 'win32') {
  try {
    const mode = fs.statSync(configPath).mode & 0o777;
    if ((mode & 0o077) !== 0) warnings.push('Restrict local config permissions: chmod 600 SETUP-KIT/private-config/.env');
  } catch {
    warnings.push('Could not inspect local config file permissions');
  }
}

for (const error of errors) console.error(`ERROR: ${error}`);
for (const warning of warnings) console.warn(`WARNING: ${warning}`);
if (errors.length) process.exitCode = 1;
else console.log(`ATLASEN configuration syntax OK. Checked ${values.size} variable names; secret values were not displayed.`);
