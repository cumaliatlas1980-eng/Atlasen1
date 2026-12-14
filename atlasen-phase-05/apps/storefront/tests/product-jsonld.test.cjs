const test = require('node:test');
const assert = require('node:assert/strict');
const { buildProductStructuredData, serializeJsonLd } = require('../.test-dist/product-jsonld.js');

function product(overrides = {}) {
  return {
    id: '91ec51ed-4758-4f1f-8f31-5f42151bb03f',
    slug: 'architectural-overshirt',
    name: 'Architectural Overshirt',
    shortDescription: 'Structured everyday layer.',
    media: [{ imageUrl: 'https://cdn.atlasen.example/overshirt.webp', altText: 'Front view' }],
    variants: [{
      id: '07f1a278-a24e-48c6-87e4-a5e51ce204e8',
      sku: 'ATL-OVS-001-BLK-M',
      options: { color: 'Black', size: 'M' },
      available: true,
      price: { amountMinor: '129900', currency: 'TRY' },
    }],
    ...overrides,
  };
}

test('creates product structured data from actual prices and stock signals', () => {
  const data = buildProductStructuredData(product(), 'https://shop.atlasen.com/products/architectural-overshirt');
  assert.equal(data['@type'], 'Product');
  assert.equal(data.brand.name, 'ATLASEN');
  assert.equal(data.offers.price, '1299.00');
  assert.equal(data.offers.priceCurrency, 'TRY');
  assert.equal(data.offers.availability, 'https://schema.org/InStock');
  assert.equal(data.image[0], 'https://cdn.atlasen.example/overshirt.webp');
});

test('does not fabricate an offer for an unpriced product', () => {
  const value = product({ variants: [{ id: 'v1', sku: 'SKU-1', options: {}, available: false, price: null }] });
  const data = buildProductStructuredData(value, 'https://shop.atlasen.com/products/architectural-overshirt');
  assert.equal(Object.hasOwn(data, 'offers'), false);
});

test('reports sold-out variants without exposing stock quantities', () => {
  const value = product({ variants: [{
    id: 'v1', sku: 'SKU-1', options: { size: 'M', color: 'Black' }, available: false,
    price: { amountMinor: '129900', currency: 'TRY' },
  }] });
  const data = buildProductStructuredData(value, 'https://shop.atlasen.com/products/architectural-overshirt');
  assert.equal(data.offers.availability, 'https://schema.org/OutOfStock');
  assert.equal(JSON.stringify(data).includes('onHand'), false);
});

test('rejects non-canonical and non-HTTPS production URLs', () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    assert.equal(buildProductStructuredData(product(), 'http://shop.atlasen.com/products/x'), null);
    assert.equal(buildProductStructuredData(product(), 'https://user:pass@shop.atlasen.com/products/x'), null);
    assert.equal(buildProductStructuredData(product(), 'https://shop.atlasen.com/products/x?secret=1'), null);
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
});

test('escapes script-breaking characters and Unicode separators in product data', () => {
  const separator = String.fromCharCode(0x2028);
  const json = serializeJsonLd({ name: '</script><img src=x onerror=alert(1)>&', line: separator });
  assert.equal(json.includes('</script>'), false);
  assert.equal(json.includes('<img'), false);
  assert.equal(json.includes('\\u003c'), true);
  assert.equal(json.includes('\\u0026'), true);
  assert.equal(json.includes('\\u2028'), true);
  assert.equal(JSON.parse(json).line, separator);
});
