const test = require('node:test');
const assert = require('node:assert/strict');
const policy = require('../.test-dist/support/support.policy.js');

test('support ticket normalizes unicode subject and message whitespace', () => {
  assert.deepEqual(policy.normalizeSupportCreate({ subject: '  Ｏrder   help  ', body: ' Merhaba\r\n\tDünya  ' }), {
    subject: 'Order help', body: 'Merhaba\nDünya',
  });
});

test('support ticket rejects missing values and non-object payloads', () => {
  for (const value of [null, [], 'x', {}, { subject: 'x' }, { subject: 1, body: 'x' }]) {
    assert.throws(() => policy.normalizeSupportCreate(value));
  }
});

test('support ticket rejects extra fields', () => {
  assert.throws(() => policy.normalizeSupportCreate({ subject: 'x', body: 'y', customerId: 'attacker' }), /unsupported fields/);
});

test('support ticket enforces normalized subject and body limits', () => {
  assert.throws(() => policy.normalizeSupportCreate({ subject: 'x'.repeat(241), body: 'y' }), /240/);
  assert.throws(() => policy.normalizeSupportCreate({ subject: 'x', body: 'y'.repeat(5001) }), /5000/);
});

test('support body rejects control characters while retaining meaningful line breaks', () => {
  const result = policy.normalizeSupportBody('A\u0000B\nC\u0007D');
  assert.equal(result, 'A B\nC D');
});

test('support reply accepts only one bounded body field', () => {
  assert.equal(policy.normalizeSupportReply({ body: '  Yardım   rica ederim. ' }), 'Yardım rica ederim.');
  assert.throws(() => policy.normalizeSupportReply({ body: 'ok', ticketId: 'x' }));
  assert.throws(() => policy.normalizeSupportReply({ body: 'x'.repeat(5001) }));
});
