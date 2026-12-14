const test = require('node:test');
const assert = require('node:assert/strict');
const {
  EMAIL_VERIFICATION_RESEND_COOLDOWN_MS,
  EMAIL_VERIFICATION_TTL_MS,
  createEmailVerificationToken,
  hashEmailVerificationToken,
  isValidEmailVerificationToken,
  isVerificationResendAllowed,
  normalizeCustomerEmail,
} = require('../.test-dist/auth/auth-verification.policy.js');

test('creates a random URL-safe token and stores only its SHA-256 hash', () => {
  const now = new Date('2026-12-14T12:00:00.000Z');
  const first = createEmailVerificationToken(now);
  const second = createEmailVerificationToken(now);

  assert.equal(first.token.length, 43);
  assert.match(first.token, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(first.token, first.tokenHash);
  assert.equal(first.tokenHash, hashEmailVerificationToken(first.token));
  assert.notEqual(first.tokenHash, second.tokenHash);
  assert.equal(first.expiresAt.getTime(), now.getTime() + EMAIL_VERIFICATION_TTL_MS);
  assert.equal(isValidEmailVerificationToken(first.token), true);
});

test('rejects malformed, empty and non-string verification tokens', () => {
  assert.equal(isValidEmailVerificationToken(''), false);
  assert.equal(isValidEmailVerificationToken('A'.repeat(42)), false);
  assert.equal(isValidEmailVerificationToken('A'.repeat(44)), false);
  assert.equal(isValidEmailVerificationToken('A'.repeat(42) + '!'), false);
  assert.equal(isValidEmailVerificationToken(null), false);
});

test('enforces verification resend cooldown using server timestamps', () => {
  const sentAt = new Date('2026-12-14T12:00:00.000Z');
  assert.equal(isVerificationResendAllowed(null, sentAt), true);
  assert.equal(isVerificationResendAllowed(sentAt, new Date(sentAt.getTime() + EMAIL_VERIFICATION_RESEND_COOLDOWN_MS - 1)), false);
  assert.equal(isVerificationResendAllowed(sentAt, new Date(sentAt.getTime() + EMAIL_VERIFICATION_RESEND_COOLDOWN_MS)), true);
});

test('normalizes customer emails using NFKC, trimming and lowercase', () => {
  assert.equal(normalizeCustomerEmail('  USER@Example.COM  '), 'user@example.com');
});

test('creates a separate short-lived password reset token', () => {
  const now = new Date('2026-12-14T12:00:00.000Z');
  const reset = require('../.test-dist/auth/auth-verification.policy.js').createPasswordResetToken(now);
  assert.equal(reset.token.length, 43);
  assert.match(reset.token, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(reset.tokenHash, hashEmailVerificationToken(reset.token));
  assert.equal(reset.expiresAt.getTime(), now.getTime() + 30 * 60 * 1_000);
});
