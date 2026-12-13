const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeAddressText, normalizeCountryCode, validateAddressInput } = require('../.test-dist/customers/address-policy.js');

test('normalizes address whitespace without altering meaningful punctuation', () => {
  assert.equal(normalizeAddressText('  Çınar   Sokak, No:  8 / 2  '), 'Çınar Sokak, No: 8 / 2');
});

test('normalizes ISO country code casing', () => {
  assert.equal(normalizeCountryCode(' tr '), 'TR');
});

test('requires the minimum address fields on create and rejects whitespace-only values', () => {
  const invalid = { firstName: '   ', lastName: 'Test', countryCode: 'TR', city: 'Osmaniye', addressLine1: 'Cadde 1' };
  assert.equal(validateAddressInput(invalid, 'create'), 'firstName cannot be blank');
});

test('allows partial update but rejects empty patches', () => {
  assert.equal(validateAddressInput({ city: 'Adana' }, 'update'), null);
  assert.equal(validateAddressInput({}, 'update'), 'At least one address field must be provided');
  assert.equal(validateAddressInput({ city: '  ' }, 'update'), 'city cannot be blank');
});
