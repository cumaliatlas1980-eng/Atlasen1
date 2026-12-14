const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const buildRoot = process.env.ATLASEN_POLICY_BUILD_DIR || path.join(__dirname, '../.test-dist');
const { RETURN_REASON_CODES, RETURN_RESOLUTION_PREFERENCES, RETURN_ITEM_CONDITIONS, RETURN_REASON_HELP, canReturnQuantity, capDeliveredQuantity, normalizeReturnItemNote, normalizeReturnNote, validateReturnLines, isReturnResolutionPreference, isReturnItemCondition, isValidReturnIdempotencyKey, assessReturnRequestReadiness, validateShipmentAllocations, canTransitionReturnStatus, parseAdminReturnQueueQuery } = require(path.join(buildRoot, 'returns/return.policy.js'));

const idA = '91ec51ed-4758-4f1f-8f31-5f42151bb03f';
const idB = '07f1a278-a24e-48c6-87e4-a5e51ce204e8';

test('return quantity cannot exceed the carrier-confirmed delivered amount after previous requests', () => {
  assert.equal(canReturnQuantity(3, 1, 2), true);
  assert.equal(canReturnQuantity(3, 2, 2), false);
  assert.equal(canReturnQuantity(0, 0, 1), false);
  assert.equal(canReturnQuantity(3, -1, 1), false);
});

test('return lines require unique UUID order items and bounded integer quantities', () => {
  assert.equal(validateReturnLines([{ orderItemId: idA, quantity: 1 }, { orderItemId: idB, quantity: 2 }]), true);
  assert.equal(validateReturnLines([{ orderItemId: idA, quantity: 1 }, { orderItemId: idA, quantity: 1 }]), false);
  assert.equal(validateReturnLines([{ orderItemId: 'not-a-uuid', quantity: 1 }]), false);
  assert.equal(validateReturnLines([{ orderItemId: idA, quantity: 1.2 }]), false);
  assert.equal(validateReturnLines([]), false);
  assert.equal(validateReturnLines(Array(21).fill({ orderItemId: idA, quantity: 1 })), false);
});

test('return note is normalized and control characters are removed', () => {
  assert.equal(normalizeReturnNote('  Paket\nhasarlı   geldi.  '), 'Paket hasarlı geldi.');
  assert.equal(normalizeReturnNote('   '), null);
  assert.equal(normalizeReturnNote(undefined), null);
  assert.throws(() => normalizeReturnNote('x'.repeat(1_001)), /maximum length/);
});

test('return reasons are a finite allowlist', () => {
  assert.equal(RETURN_REASON_CODES.includes('WRONG_SIZE'), true);
  assert.equal(RETURN_REASON_CODES.includes('REFUND_ME'), false);
});


test('return reason taxonomy provides distinct product-level feedback categories', () => {
  for (const code of ['WRONG_SIZE', 'COLOR_DIFFERENT', 'MATERIAL_EXPECTATION', 'DESCRIPTION_MISMATCH', 'DAMAGED_ITEM']) {
    assert.equal(RETURN_REASON_CODES.includes(code), true);
    assert.equal(typeof RETURN_REASON_HELP[code].guidance, 'string');
  }
});

test('resolution preferences and item-condition codes are strict allowlists', () => {
  assert.deepEqual(RETURN_RESOLUTION_PREFERENCES, ['EXCHANGE', 'STORE_CREDIT', 'REFUND']);
  assert.equal(isReturnResolutionPreference('EXCHANGE'), true);
  assert.equal(isReturnResolutionPreference('CASH_TO_CRYPTO'), false);
  assert.equal(RETURN_ITEM_CONDITIONS.includes('TRIED_ON'), true);
  assert.equal(isReturnItemCondition('TRIED_ON'), true);
  assert.equal(isReturnItemCondition('UNKNOWN'), false);
});

test('item-level notes are normalized and bounded independently', () => {
  assert.equal(normalizeReturnItemNote('  Omuz\nkalıbı dar. '), 'Omuz kalıbı dar.');
  assert.equal(normalizeReturnItemNote(' '), null);
  assert.throws(() => normalizeReturnItemNote('x'.repeat(501)), /maximum length/);
});

test('idempotency keys are bounded and reject unsafe characters', () => {
  assert.equal(isValidReturnIdempotencyKey('ret_2026-12-12_request-001'), true);
  assert.equal(isValidReturnIdempotencyKey('short'), false);
  assert.equal(isValidReturnIdempotencyKey('invalid key with spaces'), false);
  assert.equal(isValidReturnIdempotencyKey('x'.repeat(121)), false);
});

test('return readiness fails closed when no reviewed market policy snapshot exists', () => {
  const pending = assessReturnRequestReadiness({ orderDelivered: true, hasSelectedItems: true, hasValidReason: true, hasReturnWindowPolicy: false, hasPolicySnapshot: false });
  assert.equal(pending.readyForOperationsReview, false);
  assert.equal(pending.requiresManualEligibilityReview, true);
  assert.ok(pending.issues.includes('MARKET_POLICY_REVIEW_REQUIRED'));
  const complete = assessReturnRequestReadiness({ orderDelivered: true, hasSelectedItems: true, hasValidReason: true, hasReturnWindowPolicy: true, hasPolicySnapshot: true });
  assert.equal(complete.readyForOperationsReview, true);
  assert.equal(complete.requiresManualEligibilityReview, true);
});


test('shipment allocations cannot exceed order-line quantities or repeat order lines', () => {
  const ordered = new Map([[idA, 3], [idB, 2]]);
  const allocated = new Map([[idA, 1], [idB, 0]]);
  assert.equal(validateShipmentAllocations(ordered, allocated, [{ orderItemId: idA, quantity: 2 }]), true);
  assert.equal(validateShipmentAllocations(ordered, allocated, [{ orderItemId: idA, quantity: 3 }]), false);
  assert.equal(validateShipmentAllocations(ordered, allocated, [{ orderItemId: idA, quantity: 1 }, { orderItemId: idA, quantity: 1 }]), false);
  assert.equal(validateShipmentAllocations(ordered, allocated, [{ orderItemId: idB, quantity: 0 }]), false);
  assert.equal(validateShipmentAllocations(ordered, allocated, [{ orderItemId: 'not-an-id', quantity: 1 }]), false);
});

test('return workflow cannot approve, reject, ship, or refund without evidence', () => {
  assert.equal(canTransitionReturnStatus('REQUESTED', 'APPROVED'), false);
  assert.equal(canTransitionReturnStatus('REQUESTED', 'REJECTED'), false);
  const decision = { eligibilityReviewed: true, policySnapshotId: 'policy-v1-2026', decisionReasonCode: 'ELIGIBLE' };
  assert.equal(canTransitionReturnStatus('REQUESTED', 'APPROVED', decision), true);
  assert.equal(canTransitionReturnStatus('APPROVED', 'LABEL_CREATED'), false);
  assert.equal(canTransitionReturnStatus('APPROVED', 'LABEL_CREATED', { carrierLabelReference: 'LBL-123' }), true);
  assert.equal(canTransitionReturnStatus('LABEL_CREATED', 'IN_TRANSIT'), false);
  assert.equal(canTransitionReturnStatus('LABEL_CREATED', 'IN_TRANSIT', { carrierTrackingReference: 'TRK-123' }), true);
  assert.equal(canTransitionReturnStatus('INSPECTED', 'REFUNDED'), false);
  assert.equal(canTransitionReturnStatus('INSPECTED', 'REJECTED'), false);
  assert.equal(canTransitionReturnStatus('INSPECTED', 'REJECTED', decision), true);
  assert.equal(canTransitionReturnStatus('INSPECTED', 'REFUNDED', { providerRefundConfirmed: true }), true);
  assert.equal(canTransitionReturnStatus('REFUNDED', 'CLOSED'), false);
  assert.equal(canTransitionReturnStatus('REFUNDED', 'CLOSED', { dispositionCode: 'RESTOCKED' }), true);
  assert.equal(canTransitionReturnStatus('REFUNDED', 'CLOSED', { dispositionCode: 'ANY_TEXT' }), false);
  assert.equal(canTransitionReturnStatus('CLOSED', 'REFUNDED', { providerRefundConfirmed: true }), false);
});


test('administrator return queue strictly bounds filters and pagination', () => {
  const defaults = parseAdminReturnQueueQuery({});
  assert.deepEqual(defaults, { page: 1, pageSize: 20 });
  assert.equal(Object.hasOwn(defaults, 'status'), false);
  assert.deepEqual(parseAdminReturnQueueQuery({ status: 'REQUESTED', page: '2', pageSize: '50' }), { status: 'REQUESTED', page: 2, pageSize: 50 });
  assert.equal(parseAdminReturnQueueQuery({ status: 'UNKNOWN' }), null);
  assert.equal(parseAdminReturnQueueQuery({ page: '0' }), null);
  assert.equal(parseAdminReturnQueueQuery({ pageSize: '51' }), null);
  assert.equal(parseAdminReturnQueueQuery({ page: '1e5' }), null);
  assert.equal(parseAdminReturnQueueQuery({ page: '10001' }), null);
});


test('authoritative return eligibility caps carrier delivery evidence at the ordered line quantity', () => {
  assert.equal(capDeliveredQuantity(3, 5), 3);
  assert.equal(capDeliveredQuantity(3, 2), 2);
  assert.equal(capDeliveredQuantity(0, 2), 0);
  assert.equal(capDeliveredQuantity(3, -1), 0);
  assert.equal(capDeliveredQuantity(3, 1.5), 0);
});
