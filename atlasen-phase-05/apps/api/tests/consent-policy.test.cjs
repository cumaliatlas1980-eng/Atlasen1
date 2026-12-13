const test = require('node:test');
const assert = require('node:assert/strict');
const policy = require('../.test-dist/consent/consent.policy.js');

test('optional consent preferences require exactly three explicit boolean choices', () => {
  assert.equal(policy.validateConsentPreferences({ analytics: true, personalization: false, marketing: false }), true);
  assert.equal(policy.validateConsentPreferences({ analytics: true, personalization: false }), false);
  assert.equal(policy.validateConsentPreferences({ analytics: true, personalization: false, marketing: false, other: true }), false);
  assert.equal(policy.validateConsentPreferences({ analytics: 'true', personalization: false, marketing: false }), false);
  assert.equal(policy.validateConsentPreferences(null), false);
});

test('unknown visitor state defaults every optional purpose to false', () => {
  assert.deepEqual(policy.emptyConsentState(), {
    analytics: false, personalization: false, marketing: false, hasDecision: false,
  });
});

test('latest purpose actions determine effective preferences', () => {
  const state = policy.toConsentState([
    { purpose: 'ANALYTICS', action: 'WITHDRAWN' },
    { purpose: 'ANALYTICS', action: 'GRANTED' }, // older record is ignored
    { purpose: 'MARKETING', action: 'GRANTED' },
  ]);
  assert.deepEqual(state, {
    analytics: false, personalization: false, marketing: true, hasDecision: true,
  });
});

test('first explicit reject is recorded for all optional purposes', () => {
  const records = policy.changedConsentRecords(policy.emptyConsentState(), {
    analytics: false, personalization: false, marketing: false,
  });
  assert.deepEqual(records, [
    { purpose: 'ANALYTICS', action: 'DENIED' },
    { purpose: 'PERSONALIZATION', action: 'DENIED' },
    { purpose: 'MARKETING', action: 'DENIED' },
  ]);
});

test('unchanged choices do not create redundant consent history', () => {
  const current = { analytics: true, personalization: false, marketing: false, hasDecision: true };
  assert.deepEqual(policy.changedConsentRecords(current, {
    analytics: true, personalization: false, marketing: false,
  }), []);
  assert.deepEqual(policy.changedConsentRecords(current, {
    analytics: false, personalization: true, marketing: false,
  }), [
    { purpose: 'ANALYTICS', action: 'WITHDRAWN' },
    { purpose: 'PERSONALIZATION', action: 'GRANTED' },
  ]);
});
