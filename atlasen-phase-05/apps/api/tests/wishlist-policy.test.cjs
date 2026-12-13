const test = require('node:test');
const assert = require('node:assert/strict');
const { MAX_WISHLIST_ITEMS, canAddWishlistItem } = require('../.test-dist/wishlist/wishlist.policy.js');

test('wishlist ceiling is one hundred items', () => {
  assert.equal(MAX_WISHLIST_ITEMS, 100);
  assert.equal(canAddWishlistItem(99), true);
  assert.equal(canAddWishlistItem(100), false);
});

test('wishlist capacity rejects invalid counts instead of treating them as available', () => {
  for (const count of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(canAddWishlistItem(count), false);
  }
  assert.equal(canAddWishlistItem(0), true);
});
