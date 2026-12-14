const test = require('node:test');
const assert = require('node:assert/strict');
const policy = require('../.test-dist/designers/designer.policy.js');

test('normalizes designer handle, profile text and unique specialties', () => {
  const result = policy.normalizeDesignerProfile({
    handle: '  Atlas_Studio  ',
    displayName: '  ATLAS   Studio  ',
    bio: '  A\u0000 design\r\n studio  ',
    specialties: ['Streetwear', ' Streetwear ', '  Outerwear  ', ''],
  });
  assert.equal(result.handle, 'atlas_studio');
  assert.equal(result.displayName, 'ATLAS Studio');
  assert.equal(result.bio, 'A design\nstudio');
  assert.deepEqual(result.specialties, ['Streetwear', 'Outerwear']);
});

test('rejects blank normalized designer profile fields and invalid handles', () => {
  assert.throws(() => policy.normalizeDesignerProfile({ handle: 'aa', displayName: 'Designer' }));
  assert.throws(() => policy.normalizeDesignerProfile({ handle: 'good_handle', displayName: '   ' }));
});

test('normalizes required submission fields and converts proposed price to minor-unit BigInt', () => {
  const result = policy.normalizeDesignerSubmission({
    title: '  ＡＴＬＡＳＥＮ   Jacket ',
    categoryCode: ' Outerwear ',
    shortDescription: '  A technical, everyday jacket.  ',
    description: 'A versatile outerwear concept.\r\n\tDesigned for daily use.',
    proposedPriceMinor: '125000',
  });
  assert.equal(result.title, 'ATLASEN Jacket');
  assert.equal(result.categoryCode, 'outerwear');
  assert.equal(result.proposedPriceMinor, 125000n);
  assert.equal(result.proposedCurrency, 'TRY');
  assert.equal(result.description, 'A versatile outerwear concept.\nDesigned for daily use.');
});

test('rejects malformed or inconsistent proposed price and currency values', () => {
  assert.throws(() => policy.normalizeDesignerSubmission({
    title: 'Jacket', categoryCode: 'outerwear',
    shortDescription: 'A jacket concept', description: 'A description long enough for validation.',
    proposedCurrency: 'TRY',
  }));
  assert.throws(() => policy.normalizeDesignerSubmission({
    title: 'Jacket', categoryCode: 'INVALID CATEGORY',
    shortDescription: 'A jacket concept', description: 'A description long enough for validation.',
  }));
});

test('creates sparse update payloads and supports explicit clearing of nullable price data', () => {
  assert.deepEqual(policy.normalizeDesignerSubmissionUpdate({
    proposedPriceMinor: null,
    proposedCurrency: null,
    story: '   ',
  }), {
    proposedPriceMinor: null,
    proposedCurrency: null,
    story: null,
  });
  assert.deepEqual(policy.normalizeDesignerSubmissionUpdate({}), {});
});
