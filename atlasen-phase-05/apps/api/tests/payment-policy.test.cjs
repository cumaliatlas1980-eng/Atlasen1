const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const buildRoot = process.env.ATLASEN_POLICY_BUILD_DIR || path.resolve(__dirname, '../.test-dist');
const {
  isPaytrTestMode,
  canInitializeLivePayment,
  canInitializePaytrPayment,
  toPublicPaymentReadiness,
} = require(path.join(buildRoot, 'payments/payment-policy.js'));

test('PayTR defaults to test mode unless explicitly configured otherwise', () => {
  assert.equal(isPaytrTestMode(undefined), true);
  assert.equal(isPaytrTestMode('1'), true);
  assert.equal(isPaytrTestMode('0'), false);
});

test('live payments require both production mode and explicit approval', () => {
  assert.equal(canInitializeLivePayment({ nodeEnv: 'production', liveApproval: 'true' }), true);
  assert.equal(canInitializeLivePayment({ nodeEnv: 'staging', liveApproval: 'true' }), false);
  assert.equal(canInitializeLivePayment({ nodeEnv: 'production', liveApproval: 'false' }), false);
  assert.equal(canInitializeLivePayment({ nodeEnv: 'development', liveApproval: 'true' }), false);
});

test('a false live approval cannot disable sandbox and cannot enable live mode', () => {
  assert.equal(canInitializePaytrPayment('1', { nodeEnv: 'development', liveApproval: 'false' }), true);
  assert.equal(canInitializePaytrPayment('0', { nodeEnv: 'staging', liveApproval: 'true' }), false);
});


test('public payment readiness exposes availability booleans only', () => {
  assert.deepEqual(toPublicPaymentReadiness(false), { paymentAvailable: false, checkoutEnabled: false });
  assert.deepEqual(Object.keys(toPublicPaymentReadiness(true)).sort(), ['checkoutEnabled', 'paymentAvailable']);
});
