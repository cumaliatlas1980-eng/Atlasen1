const test = require('node:test');
const assert = require('node:assert/strict');
const { sanitizeMembershipBenefits } = require('../.test-dist/customers/membership-policy.js');

test('membership benefits expose only known boolean feature flags', () => {
  const result = sanitizeMembershipBenefits({ earlyAccess: true, privateEvents: true, unknownAdminFlag: true });
  assert.equal(result.flags.earlyAccess, true);
  assert.equal(result.flags.privateEvents, true);
  assert.equal(result.flags.prioritySupport, false);
  assert.deepEqual(result.custom, []);
});

test('membership benefits default to no perks for malformed JSON', () => {
  for (const value of [null, [], 'x', 3]) {
    const result = sanitizeMembershipBenefits(value);
    assert.equal(Object.values(result.flags).some(Boolean), false);
    assert.deepEqual(result.custom, []);
  }
});

test('membership custom benefit text is normalized and bounded', () => {
  const result = sanitizeMembershipBenefits({ custom: ['  Private   preview ', 'x'.repeat(121), 4, '', '<b>Safe text</b>'] });
  assert.deepEqual(result.custom, ['Private preview', '<b>Safe text</b>']);
});

test('membership custom benefits are capped at eight and control characters removed', () => {
  const result = sanitizeMembershipBenefits({ custom: Array.from({ length: 10 }, (_, index) => `Benefit\u0000 ${index}`) });
  assert.equal(result.custom.length, 8);
  assert.equal(result.custom[0], 'Benefit 0');
});
