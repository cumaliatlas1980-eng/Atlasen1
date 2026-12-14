const test = require('node:test');
const assert = require('node:assert/strict');
const { isCheckoutQuote } = require('../.test-dist/checkout.js');

function validQuote() {
  return {
    cartId: 'cart_123',
    marketCode: 'TR',
    destination: { countryCode: 'TR', regionCode: null, postalCode: null },
    currency: 'TRY',
    lines: [{
      itemId: 'item_123', variantId: 'variant_123', sku: 'AT-001-BLK-M',
      options: { color: 'Black', size: 'M' },
      product: { id: 'product_123', slug: 'architectural-overshirt', name: 'Architectural Overshirt' },
      quantity: 2, unitAmountMinor: '125000', lineAmountMinor: '250000',
      priceValid: true, stockAvailable: true,
    }],
    itemCount: 2, subtotalMinor: '250000', shippingMinor: null, taxMinor: null, additionalTaxMinor: null, grandTotalMinor: null,
    readiness: {
      canPlaceOrder: false,
      capabilities: { catalog: true, inventory: true, shipping: false, tax: false, payment: false },
      blockers: ['shipping', 'tax', 'payment'],
    },
    canPlaceOrder: false, blockers: ['shipping', 'tax', 'payment'],
    quoteType: 'PRELIMINARY', diagnostics: { shipping: 'no_rate', tax: 'no_rule' },
    note: 'Preliminary quote only; no order was created.',
  };
}

test('accepts a structurally valid preliminary checkout quote', () => {
  assert.equal(isCheckoutQuote(validQuote()), true);
});

test('rejects a line total that does not equal unit price times quantity', () => {
  const value = validQuote();
  value.lines[0].lineAmountMinor = '249999';
  assert.equal(isCheckoutQuote(value), false);
});

test('rejects mismatched item counts', () => {
  const value = validQuote();
  value.itemCount = 99;
  assert.equal(isCheckoutQuote(value), false);
});

test('rejects unsupported blockers and inconsistent readiness', () => {
  const value = validQuote();
  value.blockers = ['shipping', 'tax', 'payment', 'admin'];
  assert.equal(isCheckoutQuote(value), false);
});

test('rejects unsafe nested objects in variant options', () => {
  const value = validQuote();
  value.lines[0].options.internal = { private: true };
  assert.equal(isCheckoutQuote(value), false);
});

test('rejects a quote claiming ordering is possible while a capability is missing', () => {
  const value = validQuote();
  value.canPlaceOrder = true;
  assert.equal(isCheckoutQuote(value), false);
});

test('accepts an empty cart quote with no active cart', () => {
  const value = validQuote();
  value.cartId = null;
  value.lines = [];
  value.itemCount = 0;
  value.subtotalMinor = '0';
  value.readiness = {
    canPlaceOrder: false,
    capabilities: { catalog: false, inventory: false, shipping: false, tax: false, payment: false },
    blockers: ['catalog', 'inventory', 'shipping', 'tax', 'payment'],
  };
  value.blockers = ['catalog', 'inventory', 'shipping', 'tax', 'payment'];
  assert.equal(isCheckoutQuote(value), true);
});


test('rejects a subtotal that differs from the sum of validated line totals', () => {
  const value = validQuote();
  value.subtotalMinor = '250001';
  assert.equal(isCheckoutQuote(value), false);
});

test('rejects duplicate cart line or variant identifiers', () => {
  const value = validQuote();
  value.lines.push({ ...value.lines[0], itemId: 'item_456' });
  value.itemCount = 4;
  value.subtotalMinor = '500000';
  assert.equal(isCheckoutQuote(value), false);
});

test('validates final preliminary total against subtotal, shipping and additional tax', () => {
  const value = validQuote();
  value.shippingMinor = '10000';
  value.taxMinor = '50000';
  value.additionalTaxMinor = '10000';
  value.grandTotalMinor = '270000';
  assert.equal(isCheckoutQuote(value), true);
  value.grandTotalMinor = '260000';
  assert.equal(isCheckoutQuote(value), false);
});

test('accepts boolean stock availability without revealing exact warehouse quantity', () => {
  const available = validQuote();
  assert.equal(isCheckoutQuote(available), true);

  const soldOut = validQuote();
  soldOut.lines[0].stockAvailable = false;
  soldOut.readiness.capabilities.inventory = false;
  soldOut.readiness.blockers = ['inventory', 'shipping', 'tax', 'payment'];
  soldOut.blockers = ['inventory', 'shipping', 'tax', 'payment'];
  assert.equal(isCheckoutQuote(soldOut), true);
});

test('rejects checkout payloads that expose internal stock quantities', () => {
  for (const field of ['availableStock', 'availableQuantity', 'onHand', 'reserved', 'quarantined', 'stockQuantity']) {
    const value = validQuote();
    value.lines[0][field] = 9;
    assert.equal(isCheckoutQuote(value), false, field);
  }
});
