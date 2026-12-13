const test = require('node:test');
const assert = require('node:assert/strict');
const { isValidCartQuantity, evaluateCartCapacity } = require('../.test-dist/cart/cart-policy.js');

test('cart quantity accepts only safe integer values from 1 to 10', () => {
  for (const value of [1, 2, 10]) assert.equal(isValidCartQuantity(value), true);
  for (const value of [0, -1, 11, 1.5, Number.MAX_SAFE_INTEGER + 1, NaN]) assert.equal(isValidCartQuantity(value), false);
});

test('cart line capacity allows updating an existing line at the line limit', () => {
  const items = Array.from({ length: 40 }, (_, index) => ({ variantId: `v${index}`, quantity: 1 }));
  assert.deepEqual(evaluateCartCapacity(items, 'v0', 2), { allowed: true });
  assert.deepEqual(evaluateCartCapacity(items, 'new-variant', 1), { allowed: false, reason: 'LINE_LIMIT' });
});

test('cart total item capacity counts other lines but replaces target quantity', () => {
  const items = [{ variantId: 'v1', quantity: 10 }, { variantId: 'v2', quantity: 10 }];
  assert.deepEqual(evaluateCartCapacity(items, 'v1', 10), { allowed: true });
  assert.deepEqual(evaluateCartCapacity(items, 'v1', 71), { allowed: false, reason: 'ITEM_LIMIT' });
});
