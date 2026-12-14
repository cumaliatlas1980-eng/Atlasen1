const test = require('node:test');
const assert = require('node:assert/strict');
const { isPublicProductPayload } = require('../.test-dist/catalog.js');

const validProduct = () => ({
  id: '91ec51ed-4758-4f1f-8f31-5f42151bb03f',
  slug: 'architectural-overshirt',
  name: 'Architectural Overshirt',
  shortDescription: 'A structured everyday layer.',
  media: [{ imageUrl: 'https://cdn.atlasen.example/products/overshirt/main.webp', altText: 'Front view', mediaType: 'IMAGE' }],
  variants: [{
    id: '07f1a278-a24e-48c6-87e4-a5e51ce204e8',
    sku: 'ATL-OVS-001-BLK-M',
    options: { color: 'Black', size: 'M' },
    available: true,
    price: { amountMinor: '129900', compareAtMinor: '149900', currency: 'TRY' },
  }],
});

test('accepts a correctly shaped public catalogue product', () => {
  assert.equal(isPublicProductPayload(validProduct()), true);
});

test('rejects unsafe image URL schemes and credential-bearing URLs', () => {
  for (const imageUrl of ['javascript:alert(1)', 'data:image/svg+xml,abc', 'https://user:pass@cdn.example/a.webp']) {
    const product = validProduct();
    product.media[0].imageUrl = imageUrl;
    assert.equal(isPublicProductPayload(product), false, imageUrl);
  }
});

test('rejects malformed optional product text fields', () => {
  const product = validProduct();
  product.description = { html: '<script>alert(1)</script>' };
  assert.equal(isPublicProductPayload(product), false);
});

test('rejects malformed comparison prices and non-decimal minor units', () => {
  const malformedCompareAt = validProduct();
  malformedCompareAt.variants[0].price.compareAtMinor = '1299.00';
  assert.equal(isPublicProductPayload(malformedCompareAt), false);

  const malformedAmount = validProduct();
  malformedAmount.variants[0].price.amountMinor = '1e5';
  assert.equal(isPublicProductPayload(malformedAmount), false);
});

test('accepts absent media and unavailable variant prices without inventing values', () => {
  const product = validProduct();
  product.media = [{ imageUrl: null, altText: null, mediaType: 'IMAGE' }];
  product.variants[0].price = null;
  assert.equal(isPublicProductPayload(product), true);
});

const { isCatalogListPayload } = require('../.test-dist/catalog.js');

function validListPayload() {
  return {
    items: [validProduct()],
    pagination: { page: 1, pageSize: 24, total: 1, totalPages: 1, hasPreviousPage: false, hasNextPage: false },
  };
}

test('accepts a coherent paginated catalogue response', () => {
  assert.equal(isCatalogListPayload(validListPayload()), true);
});

test('rejects pagination metadata that contradicts its own totals', () => {
  const payload = validListPayload();
  payload.pagination.hasNextPage = true;
  assert.equal(isCatalogListPayload(payload), false);
});

test('rejects malformed page sizes and out-of-range page numbers', () => {
  const tooLarge = validListPayload();
  tooLarge.pagination.pageSize = 100;
  assert.equal(isCatalogListPayload(tooLarge), false);
  const outOfRange = validListPayload();
  outOfRange.pagination.page = 2;
  assert.equal(isCatalogListPayload(outOfRange), false);
});

test('exposes garment fit and measurements only in a verified, bounded contract', () => {
  const product = validProduct();
  product.fit = {
    profileCode: 'REGULAR', stretchLevelCode: 'MEDIUM', fabricWeightGsm: 320,
    fitNote: 'Regular kalıp.', measurementMethodNote: 'Düz zeminde ölçülmüştür.',
    measurementToleranceMm: 5, verifiedAt: '2026-12-12T00:00:00.000Z', revision: 'v1',
  };
  product.variants[0].garmentMeasurements = { unit: 'CM', measurements: { chest: 54.5, length: 71 } };
  assert.equal(isPublicProductPayload(product), true);
});

test('rejects unbounded or malformed fit and garment measurement values', () => {
  const invalidFit = validProduct();
  invalidFit.fit = {
    profileCode: 'MAGIC', stretchLevelCode: 'EXTREME', fabricWeightGsm: 99_999,
    fitNote: null, measurementMethodNote: null, measurementToleranceMm: 500,
    verifiedAt: 'not-a-date', revision: '../secret',
  };
  assert.equal(isPublicProductPayload(invalidFit), false);

  const invalidMeasurements = validProduct();
  invalidMeasurements.variants[0].garmentMeasurements = { unit: 'INCH', measurements: { chest: 54.5, internalCost: 999 } };
  assert.equal(isPublicProductPayload(invalidMeasurements), false);
});

const { isCatalogCategoryListPayload } = require('../.test-dist/catalog.js');

test('accepts published catalogue categories with safe slugs', () => {
  assert.equal(isCatalogCategoryListPayload({
    items: [
      { slug: 'women-outerwear', name: 'Kadın dış giyim', parentId: null },
      { slug: 'unisex-tops', name: 'Unisex üst giyim', parentId: '91ec51ed-4758-4f1f-8f31-5f42151bb03f' },
    ],
  }), true);
});

test('rejects unsafe, duplicate, empty or oversized category records', () => {
  for (const items of [
    [{ slug: '../admin', name: 'Invalid', parentId: null }],
    [{ slug: 'empty-name', name: '   ', parentId: null }],
    [{ slug: 'same-category', name: 'A', parentId: null }, { slug: 'same-category', name: 'B', parentId: null }],
    Array.from({ length: 101 }, (_, index) => ({ slug: `category-${index}`, name: 'Category', parentId: null })),
  ]) {
    assert.equal(isCatalogCategoryListPayload({ items }), false);
  }
});

test('requires an explicit boolean availability value for every public product variant', () => {
  const missingAvailability = validProduct();
  delete missingAvailability.variants[0].available;
  assert.equal(isPublicProductPayload(missingAvailability), false);

  const malformedAvailability = validProduct();
  malformedAvailability.variants[0].available = 'in-stock';
  assert.equal(isPublicProductPayload(malformedAvailability), false);

  const soldOut = validProduct();
  soldOut.variants[0].available = false;
  assert.equal(isPublicProductPayload(soldOut), true);
});


const { getApiBase } = require('../.test-dist/catalog.js');

function withCatalogEnv(values, run) {
  const keys = ['API_INTERNAL_URL', 'API_URL', 'PUBLIC_API_URL', 'NODE_ENV'];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  for (const key of keys) {
    if (Object.hasOwn(values, key)) process.env[key] = values[key];
    else delete process.env[key];
  }
  try { run(); }
  finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
}

test('uses the Vercel public API origin when an internal service binding is absent', () => {
  withCatalogEnv({
    NODE_ENV: 'production',
    PUBLIC_API_URL: 'https://atlasen-preview.example.vercel.app/',
  }, () => {
    assert.equal(getApiBase(), 'https://atlasen-preview.example.vercel.app');
  });
});

test('prefers a valid internal service binding over public API fallbacks', () => {
  withCatalogEnv({
    NODE_ENV: 'production',
    API_INTERNAL_URL: 'https://api.internal.atlasen/',
    API_URL: 'https://api-fallback.atlasen/',
    PUBLIC_API_URL: 'https://public.atlasen/',
  }, () => {
    assert.equal(getApiBase(), 'https://api.internal.atlasen');
  });
});

test('skips malformed higher-priority URLs and continues to the public fallback', () => {
  withCatalogEnv({
    NODE_ENV: 'production',
    API_URL: 'https://user:password@api.atlasen/',
    PUBLIC_API_URL: 'https://public.atlasen/',
  }, () => {
    assert.equal(getApiBase(), 'https://public.atlasen');
  });
});

test('does not use an insecure public HTTP API URL in production', () => {
  withCatalogEnv({
    NODE_ENV: 'production',
    PUBLIC_API_URL: 'http://api.atlasen/',
  }, () => {
    assert.equal(getApiBase(), null);
  });
});

test('keeps the local API fallback for non-production development only', () => {
  withCatalogEnv({ NODE_ENV: 'development' }, () => {
    assert.equal(getApiBase(), 'http://localhost:4000');
  });
});
