const test = require('node:test');
const assert = require('node:assert/strict');
const policy = require('../dist/outbox-policy.js');

test('retry delay grows exponentially and respects cap', () => {
  assert.equal(policy.calculateRetryDelayMs({ attempt: 1, maxAttempts: 12 }), 1_000);
  assert.equal(policy.calculateRetryDelayMs({ attempt: 2, maxAttempts: 12 }), 2_000);
  assert.equal(policy.calculateRetryDelayMs({ attempt: 8, maxAttempts: 12 }), 128_000);
  assert.equal(policy.calculateRetryDelayMs({ attempt: 12, maxAttempts: 12 }), 1_800_000);
});

test('retry policy rejects invalid input', () => {
  assert.throws(() => policy.calculateRetryDelayMs({ attempt: 0, maxAttempts: 12 }));
  assert.throws(() => policy.calculateRetryDelayMs({ attempt: 1, maxAttempts: 0 }));
  assert.throws(() => policy.calculateRetryDelayMs({ attempt: 3, maxAttempts: 2 }));
});

test('arbitrary exception messages are not persisted; safe error codes are retained', () => {
  assert.equal(policy.sanitizeErrorMessage(new Error('password=do-not-store')), 'UNCLASSIFIED_Error');
  assert.equal(policy.sanitizeErrorMessage(new policy.OutboxHandlerError('PROVIDER_TIMEOUT')), 'HANDLER_PROVIDER_TIMEOUT');
});
