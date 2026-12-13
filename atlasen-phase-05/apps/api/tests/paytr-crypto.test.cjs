const test = require('node:test');
const assert = require('node:assert/strict');
const { createHmac } = require('node:crypto');
const {
  createPaytrIframeSignature,
  createPaytrNotificationSignature,
  constantTimeBase64Equal,
} = require('../src/modules/payments/paytr-crypto.cjs');

const key = 'test-merchant-key-123456';
const salt = 'test-merchant-salt-abcdef';

test('PayTR iFrame signature follows the documented field order and HMAC-SHA256 construction', () => {
  const input = {
    merchantId: '123456', userIp: '203.0.113.15', merchantOid: 'ATL20261212A1B2C3',
    email: 'test@example.com', paymentAmount: '129900', userBasket: 'W1siUHJvZHVjdCIsIjEyOTkuMDAiLDFdXQ==',
    noInstallment: '1', maxInstallment: '0', currency: 'TL', testMode: '1',
  };
  const raw = `${input.merchantId}${input.userIp}${input.merchantOid}${input.email}${input.paymentAmount}${input.userBasket}${input.noInstallment}${input.maxInstallment}${input.currency}${input.testMode}${salt}`;
  const expected = createHmac('sha256', key).update(raw, 'utf8').digest('base64');
  assert.equal(createPaytrIframeSignature(input, key, salt), expected);
});

test('PayTR notification signature binds merchant order, salt, status and amount', () => {
  const input = { merchantOid: 'ATL20261212A1B2C3', status: 'success', totalAmount: '129900' };
  const raw = `${input.merchantOid}${salt}${input.status}${input.totalAmount}`;
  const expected = createHmac('sha256', key).update(raw, 'utf8').digest('base64');
  assert.equal(createPaytrNotificationSignature(input, key, salt), expected);
});

test('PayTR notification signatures reject amount, order and status tampering', () => {
  const input = { merchantOid: 'ATL20261212A1B2C3', status: 'success', totalAmount: '129900' };
  const signature = createPaytrNotificationSignature(input, key, salt);
  for (const altered of [
    { ...input, totalAmount: '1' },
    { ...input, merchantOid: 'ATL20261212FFFF' },
    { ...input, status: 'failed' },
  ]) {
    const candidate = createPaytrNotificationSignature(altered, key, salt);
    assert.equal(constantTimeBase64Equal(signature, candidate), false);
  }
});

test('constant-time base64 comparison handles unequal lengths and malformed inputs safely', () => {
  assert.equal(constantTimeBase64Equal('abc', 'abcd'), false);
  assert.equal(constantTimeBase64Equal('', ''), false);
  assert.equal(constantTimeBase64Equal('not base64', 'not base64'), false);
  assert.equal(constantTimeBase64Equal('AA==', 'AQ=='), false);
});
