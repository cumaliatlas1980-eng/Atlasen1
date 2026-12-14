const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const buildRoot = process.env.ATLASEN_POLICY_BUILD_DIR || path.resolve(__dirname, '../.test-dist');
const policy = require(path.join(buildRoot, 'admin-auth/admin-access.policy.js'));

const now = new Date('2026-12-12T10:00:00.000Z');
const trusted = {
  userStatus: 'ACTIVE',
  emailVerifiedAt: new Date('2026-01-01T00:00:00.000Z'),
  hasCustomerProfile: false,
  adminStatus: 'ACTIVE',
  mfaEnabled: true,
  mfaEnrolledAt: new Date('2026-10-01T00:00:00.000Z'),
  mfaVerifiedAt: new Date('2026-12-12T09:30:00.000Z'),
};

test('admin access requires a verified active admin account and fresh MFA proof', () => {
  assert.equal(policy.isTrustedAdminSession(trusted, now), true);
});

test('admin access rejects customer profiles even when admin flags are present', () => {
  assert.equal(policy.isTrustedAdminSession({ ...trusted, hasCustomerProfile: true }, now), false);
});

test('admin access rejects missing or unenrolled MFA', () => {
  assert.equal(policy.isTrustedAdminSession({ ...trusted, mfaEnabled: false }, now), false);
  assert.equal(policy.isTrustedAdminSession({ ...trusted, mfaEnrolledAt: null }, now), false);
  assert.equal(policy.isTrustedAdminSession({ ...trusted, mfaVerifiedAt: null }, now), false);
});

test('admin access rejects stale or implausibly future MFA proof', () => {
  assert.equal(policy.isTrustedAdminSession({ ...trusted, mfaVerifiedAt: new Date(now.getTime() - policy.ADMIN_MFA_SESSION_MAX_AGE_MS - 1) }, now), false);
  assert.equal(policy.isTrustedAdminSession({ ...trusted, mfaVerifiedAt: new Date(now.getTime() + policy.ADMIN_MFA_FUTURE_CLOCK_SKEW_MS + 1) }, now), false);
});

test('admin access rejects disabled or unverified accounts', () => {
  assert.equal(policy.isTrustedAdminSession({ ...trusted, userStatus: 'LOCKED' }, now), false);
  assert.equal(policy.isTrustedAdminSession({ ...trusted, adminStatus: 'SUSPENDED' }, now), false);
  assert.equal(policy.isTrustedAdminSession({ ...trusted, emailVerifiedAt: null }, now), false);
});

test('permission checks require every named permission', () => {
  assert.equal(policy.hasAllAdminPermissions(['orders.read', 'orders.refund'], ['orders.read']), true);
  assert.equal(policy.hasAllAdminPermissions(['orders.read'], ['orders.read', 'orders.refund']), false);
});

test('permission checks reject empty, duplicate or oversized requirements', () => {
  assert.equal(policy.hasAllAdminPermissions(['orders.read'], []), false);
  assert.equal(policy.hasAllAdminPermissions(['orders.read'], ['orders.read', 'orders.read']), false);
  assert.equal(policy.hasAllAdminPermissions(['a'], Array.from({ length: 21 }, (_, i) => `perm${i}.read`)), false);
});

test('permission identifiers use a bounded dot-delimited namespace', () => {
  assert.equal(policy.isValidAdminPermissionIdentifier('orders.refund'), true);
  assert.equal(policy.isValidAdminPermissionIdentifier('inventory.health.read'), true);
  assert.equal(policy.isValidAdminPermissionIdentifier('orders.*'), false);
  assert.equal(policy.isValidAdminPermissionIdentifier('Orders.Read'), false);
  assert.equal(policy.isValidAdminPermissionIdentifier('orders'), false);
});


test('sensitive administrator actions require step-up permissions', () => {
  assert.equal(policy.requiresStepUpMfa(['payments.refund']), true);
  assert.equal(policy.requiresStepUpMfa(['roles.manage']), true);
  assert.equal(policy.requiresStepUpMfa(['designers.applications.approve']), true);
  assert.equal(policy.requiresStepUpMfa(['designers.submissions.review']), true);
  assert.equal(policy.requiresStepUpMfa(['orders.read']), false);
});

test('step-up MFA proof must be no older than five minutes', () => {
  assert.equal(policy.hasFreshStepUpMfa(new Date(now.getTime() - policy.ADMIN_STEP_UP_MFA_MAX_AGE_MS), now), true);
  assert.equal(policy.hasFreshStepUpMfa(new Date(now.getTime() - policy.ADMIN_STEP_UP_MFA_MAX_AGE_MS - 1), now), false);
  assert.equal(policy.hasFreshStepUpMfa(null, now), false);
});
