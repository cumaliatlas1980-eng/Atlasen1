const test = require('node:test');
const assert = require('node:assert/strict');
const { sanitizeWishlistOptions } = require('../.test-dist/wishlist/wishlist-options.policy.js');

test('exposes only bounded, simple text and numeric option values', () => {
  assert.deepEqual({ ...sanitizeWishlistOptions({ color: 'Black', size: 'M', fit: 'Relaxed', weight: 380 }) }, {
    color: 'Black', size: 'M', fit: 'Relaxed', weight: 380,
  });
});

test('drops arrays, nested objects, invalid keys, empty and oversized values', () => {
  const safe = sanitizeWishlistOptions({
    '<script>': 'bad', nested: { secret: true }, array: ['x'], blank: '  ', tooLong: 'x'.repeat(65),
    valid: 'Cotton',
  });
  assert.deepEqual({ ...safe }, { valid: 'Cotton' });
});

test('caps public variant option count and ignores non-finite numbers', () => {
  const input = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [`Option ${index}`, index]));
  input['Infinity'] = Number.POSITIVE_INFINITY;
  assert.equal(Object.keys(sanitizeWishlistOptions(input)).length, 10);
  assert.deepEqual({ ...sanitizeWishlistOptions(null) }, {});
  assert.deepEqual({ ...sanitizeWishlistOptions(['not', 'an', 'object']) }, {});
});
