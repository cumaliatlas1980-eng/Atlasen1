const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const buildRoot = process.env.ATLASEN_POLICY_BUILD_DIR || path.join(__dirname, '../.test-dist');
const policy = require(path.join(buildRoot, 'customers/shipment-tracking.policy.js'));

test('tracking number normalization rejects markup, control characters and oversized values', () => {
  assert.equal(policy.normalizeTrackingNumber('  TR-123 456  '), 'TR-123 456');
  assert.equal(policy.normalizeTrackingNumber('<script>alert(1)</script>'), null);
  assert.equal(policy.normalizeTrackingNumber('TR\u0000123'), 'TR123');
  assert.equal(policy.normalizeTrackingNumber('A'.repeat(81)), null);
  assert.equal(policy.normalizeTrackingNumber(null), null);
});

test('tracking links require HTTPS and an explicitly allowlisted exact or subdomain host', () => {
  const allow = 'carrier.example,tracking.test';
  assert.equal(policy.sanitizeCarrierTrackingUrl('https://carrier.example/track/123', allow), 'https://carrier.example/track/123');
  assert.equal(policy.sanitizeCarrierTrackingUrl('https://www.carrier.example/track?id=123', allow), 'https://www.carrier.example/track?id=123');
  assert.equal(policy.sanitizeCarrierTrackingUrl('https://evilcarrier.example/track/123', allow), null);
  assert.equal(policy.sanitizeCarrierTrackingUrl('http://carrier.example/track/123', allow), null);
  assert.equal(policy.sanitizeCarrierTrackingUrl('https://user:pass@carrier.example/track/123', allow), null);
  assert.equal(policy.sanitizeCarrierTrackingUrl('https://carrier.example:444/track/123', allow), null);
  assert.equal(policy.sanitizeCarrierTrackingUrl('javascript:alert(1)', allow), null);
  assert.equal(policy.sanitizeCarrierTrackingUrl('https://carrier.example/track/123', ''), null);
});

test('customer shipment events map provider codes to safe text and never expose raw descriptions', () => {
  const now = new Date('2026-12-12T10:00:00.000Z');
  const event = policy.toCustomerShipmentEvent({
    id: 'evt-1', eventCode: 'DELIVERED', occurredAt: new Date('2026-12-12T09:30:00.000Z'), createdAt: new Date('2026-12-12T09:31:00.000Z'),
    description: '<script>secret carrier payload</script>',
  }, now);
  assert.deepEqual(event, {
    id: 'evt-1', eventCode: 'DELIVERED', label: 'Gönderi teslim edildi', occurredAt: '2026-12-12T09:30:00.000Z',
  });
  assert.equal(Object.hasOwn(event, 'description'), false);
});

test('unknown shipment events use a generic label and implausible future event dates fall back to ingestion time', () => {
  const now = new Date('2026-12-12T10:00:00.000Z');
  const event = policy.toCustomerShipmentEvent({
    id: 'evt-2', eventCode: 'UNRECOGNIZED_CARRIER_INTERNAL_CODE', occurredAt: new Date('2027-01-01T00:00:00.000Z'), createdAt: new Date('2026-12-12T09:00:00.000Z'),
  }, now);
  assert.equal(event.label, 'Gönderi bilgisi güncellendi');
  assert.equal(event.eventCode, 'UPDATE');
  assert.equal(event.occurredAt, '2026-12-12T09:00:00.000Z');
});

test('carrier display names are bounded and stripped of control characters', () => {
  assert.equal(policy.normalizeCarrierDisplayName('  Example\nCarrier '), 'Example Carrier');
  assert.equal(policy.normalizeCarrierDisplayName(''), 'Taşıyıcı');
  assert.equal(policy.normalizeCarrierDisplayName('x'.repeat(81)), 'Taşıyıcı');
});


test('invalid provider timestamps use a valid ingestion timestamp or safe fallback', () => {
  const event = policy.toCustomerShipmentEvent({
    id: 'evt-3', eventCode: 'DELIVERED', occurredAt: new Date(Number.NaN), createdAt: new Date(Number.NaN),
  }, new Date('2026-12-12T10:00:00.000Z'));
  assert.equal(event.occurredAt, '2026-12-12T10:00:00.000Z');
});
