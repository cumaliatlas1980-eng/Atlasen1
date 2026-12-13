const test = require('node:test');
const assert = require('node:assert/strict');
const policy = require('../.test-dist/reviews/review.policy.js');

test('normalizes review title, body and line endings with Unicode compatibility normalization', () => {
  const result = policy.normalizeReviewInput({
    orderItemId: 'e58d08f0-5911-4b46-a225-4b68259d1304', rating: 5,
    title: '  Ｇreat   quality  ', body: 'First line\r\n\tSecond line  ',
  });
  assert.deepEqual(result, {
    orderItemId: 'e58d08f0-5911-4b46-a225-4b68259d1304', rating: 5,
    title: 'Great quality', body: 'First line\nSecond line',
  });
});

test('review requires a versioned UUID order item and an integer rating from one through five', () => {
  const base = { orderItemId: 'e58d08f0-5911-4b46-a225-4b68259d1304', rating: 5, title: 'Great', body: 'Very good' };
  for (const orderItemId of ['not-a-uuid', '00000000-0000-0000-0000-000000000000', 1]) {
    assert.throws(() => policy.normalizeReviewInput({ ...base, orderItemId }));
  }
  for (const rating of [0, 6, 1.5, '5', NaN]) assert.throws(() => policy.normalizeReviewInput({ ...base, rating }));
});

test('review rejects unknown fields and malformed payloads', () => {
  const base = { orderItemId: 'e58d08f0-5911-4b46-a225-4b68259d1304', rating: 5, title: 'Great', body: 'Very good' };
  for (const value of [null, [], 'x', {}, { ...base, customerId: 'attacker' }]) assert.throws(() => policy.normalizeReviewInput(value));
});

test('review enforces bounded title and body lengths after normalization', () => {
  const base = { orderItemId: 'e58d08f0-5911-4b46-a225-4b68259d1304', rating: 5, title: 'Great', body: 'Very good' };
  assert.throws(() => policy.normalizeReviewInput({ ...base, title: 'x'.repeat(121) }));
  assert.throws(() => policy.normalizeReviewInput({ ...base, body: 'x'.repeat(3001) }));
  assert.throws(() => policy.normalizeReviewInput({ ...base, title: '  ', body: 'fine' }));
  assert.throws(() => policy.normalizeReviewInput({ ...base, title: 'ok', body: 'fine' }));
});

test('review removes control characters but preserves deliberate paragraph breaks', () => {
  const base = { orderItemId: 'e58d08f0-5911-4b46-a225-4b68259d1304', rating: 4, title: 'Nice', body: 'Good\u0000 fabric\nSoft\u0007 finish' };
  assert.equal(policy.normalizeReviewInput(base).body, 'Good fabric\nSoft finish');
});

test('review pagination uses bounded defaults and rejects ambiguous or unsafe values', () => {
  assert.deepEqual(policy.parseReviewPagination(), { page: 1, pageSize: 10 });
  assert.deepEqual(policy.parseReviewPagination('3', '24'), { page: 3, pageSize: 24 });
  for (const pair of [['0', '10'], ['-1', '10'], ['1e2', '10'], ['1', '25'], ['10001', '10'], ['abc', '10']]) {
    assert.throws(() => policy.parseReviewPagination(pair[0], pair[1]));
  }
});
