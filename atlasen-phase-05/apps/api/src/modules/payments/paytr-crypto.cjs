'use strict';

const { createHmac, timingSafeEqual } = require('node:crypto');

function createPaytrIframeSignature(input, merchantKey, merchantSalt) {
  const parts = [
    input.merchantId,
    input.userIp,
    input.merchantOid,
    input.email,
    input.paymentAmount,
    input.userBasket,
    input.noInstallment,
    input.maxInstallment,
    input.currency,
    input.testMode,
    merchantSalt,
  ];
  return createHmac('sha256', merchantKey).update(parts.join(''), 'utf8').digest('base64');
}

function createPaytrNotificationSignature(input, merchantKey, merchantSalt) {
  const message = `${input.merchantOid}${merchantSalt}${input.status}${input.totalAmount}`;
  return createHmac('sha256', merchantKey).update(message, 'utf8').digest('base64');
}

function constantTimeBase64Equal(expected, supplied) {
  if (typeof expected !== 'string' || typeof supplied !== 'string') return false;
  const signaturePattern = /^[A-Za-z0-9+/]{43}=$/;
  if (!signaturePattern.test(expected) || !signaturePattern.test(supplied)) return false;
  if (expected.length !== supplied.length) return false;
  const left = Buffer.from(expected, 'base64');
  const right = Buffer.from(supplied, 'base64');
  if (left.length !== 32 || right.length !== 32) return false;
  if (left.toString('base64') !== expected || right.toString('base64') !== supplied) return false;
  return timingSafeEqual(left, right);
}

module.exports = {
  createPaytrIframeSignature,
  createPaytrNotificationSignature,
  constantTimeBase64Equal,
};
