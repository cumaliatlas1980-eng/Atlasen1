const test = require('node:test');
const assert = require('node:assert/strict');
const { isPublicWishlistItem, parsePublicWishlist } = require('../.test-dist/wishlist.js');

const validItem = () => ({
  id: 'whi_123',
  variantId: '07f1a278-a24e-48c6-87e4-a5e51ce204e8',
  createdAt: '2026-12-12T00:00:00.000Z',
  sku: 'ATL-OVS-001-BLK-M',
  options: { color: 'Black', size: 'M' },
  product: { slug: 'architectural-overshirt', name: 'Architectural Overshirt', shortDescription: 'Structured layer.' },
  price: { amountMinor: '129900', currency: 'TRY' },
});

test('accepts valid public wishlist item and payload', () => {
  const item = validItem();
  assert.equal(isPublicWishlistItem(item), true);
  assert.deepEqual(parsePublicWishlist({ items: [item] }), [item]);
});

test('accepts saved variants with no currently published price', () => {
  const item = validItem();
  item.price = null;
  assert.equal(isPublicWishlistItem(item), true);
});

test('rejects malformed minor-unit price and currency', () => {
  const item = validItem();
  item.price.amountMinor = '1299.90';
  assert.equal(isPublicWishlistItem(item), false);
  const item2 = validItem();
  item2.price.currency = 'TRY<script>';
  assert.equal(isPublicWishlistItem(item2), false);
});

test('rejects invalid timestamps, product metadata and oversized payloads', () => {
  const badDate = validItem();
  badDate.createdAt = 'yesterday';
  assert.equal(isPublicWishlistItem(badDate), false);
  const badProduct = validItem();
  badProduct.product.name = { html: '<script>' };
  assert.equal(isPublicWishlistItem(badProduct), false);
  assert.equal(parsePublicWishlist({ items: Array(101).fill(validItem()) }), null);
});

test('rejects unexpected response structures and malformed items', () => {
  assert.equal(parsePublicWishlist([]), null);
  assert.equal(parsePublicWishlist({ items: [null] }), null);
  assert.equal(parsePublicWishlist({ items: 'not-an-array' }), null);
});
