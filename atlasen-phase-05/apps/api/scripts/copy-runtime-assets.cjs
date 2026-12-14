'use strict';

const assert = require('node:assert/strict');
const { copyFileSync, existsSync, mkdirSync } = require('node:fs');
const { dirname, resolve } = require('node:path');

const source = resolve(process.cwd(), 'src/modules/payments/paytr-crypto.cjs');
const destination = resolve(process.cwd(), 'dist/modules/payments/paytr-crypto.cjs');

if (!existsSync(source)) {
  throw new Error('Required PayTR runtime asset is missing from the API source tree.');
}

mkdirSync(dirname(destination), { recursive: true });
copyFileSync(source, destination);

// Fail the build if the asset is missing or its expected API has changed.
// This prevents a successful image build from shipping an API that cannot boot.
const crypto = require(destination);
for (const exportName of [
  'createPaytrIframeSignature',
  'createPaytrNotificationSignature',
  'constantTimeBase64Equal',
]) {
  assert.equal(typeof crypto[exportName], 'function', `Missing PayTR crypto export: ${exportName}`);
}

console.log('Verified and copied PayTR CommonJS runtime asset.');
