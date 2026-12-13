const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const buildRoot = process.env.ATLASEN_POLICY_BUILD_DIR || path.join(__dirname, '../.test-dist');
const { calculateDeliveredQuantity, getRemainingReturnSelectionQuantity } = require(path.join(buildRoot, 'returns/return-selection.policy.js'));

test('return selection availability is computed from delivered quantity minus all non-rejected requests', () => {
  assert.equal(getRemainingReturnSelectionQuantity(4, 0), 4);
  assert.equal(getRemainingReturnSelectionQuantity(4, 2), 2);
  assert.equal(getRemainingReturnSelectionQuantity(4, 4), 0);
  assert.equal(getRemainingReturnSelectionQuantity(4, 5), 0);
});

test('invalid selection counters fail closed', () => {
  assert.equal(getRemainingReturnSelectionQuantity(-1, 0), 0);
  assert.equal(getRemainingReturnSelectionQuantity(3, -1), 0);
  assert.equal(getRemainingReturnSelectionQuantity(1.5, 0), 0);
  assert.equal(getRemainingReturnSelectionQuantity(Number.MAX_SAFE_INTEGER + 1, 0), 0);
});


test('delivered quantity counts only delivered shipments and never exceeds the ordered quantity', () => {
  assert.equal(calculateDeliveredQuantity(5, [
    { quantity: 2, status: 'DELIVERED' },
    { quantity: 2, status: 'IN_TRANSIT' },
    { quantity: 1, status: 'DELIVERED' },
  ]), 3);
  assert.equal(calculateDeliveredQuantity(3, [
    { quantity: 2, status: 'DELIVERED' },
    { quantity: 2, status: 'DELIVERED' },
  ]), 3);
  assert.equal(calculateDeliveredQuantity(3, [{ quantity: 3, status: 'IN_TRANSIT' }]), 0);
});

test('invalid shipment evidence fails closed for return eligibility', () => {
  assert.equal(calculateDeliveredQuantity(2, [{ quantity: 0, status: 'DELIVERED' }]), 0);
  assert.equal(calculateDeliveredQuantity(2, [{ quantity: 2, status: 'DELIVERED' }, { quantity: -1, status: 'IN_TRANSIT' }]), 0);
  assert.equal(calculateDeliveredQuantity(0, [{ quantity: 1, status: 'DELIVERED' }]), 0);
});
