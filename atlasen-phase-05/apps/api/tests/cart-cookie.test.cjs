const test = require('node:test');
const assert = require('node:assert/strict');
const { readGuestCartToken, hashGuestCartToken, serializeGuestCartCookie } = require('../.test-dist/cart/cart-cookie.js');

test('guest cart parser accepts exactly one well-formed cookie among other cookies', () => {
  const token = 'a'.repeat(43);
  assert.equal(readGuestCartToken(`theme=dark; atlasen_cart=${token}; locale=tr`), token);
});

test('guest cart parser rejects absent, malformed and duplicate cookies', () => {
  const token = 'b'.repeat(43);
  assert.equal(readGuestCartToken(undefined), null);
  assert.equal(readGuestCartToken('theme=dark'), null);
  assert.equal(readGuestCartToken('atlasen_cart=short'), null);
  assert.equal(readGuestCartToken(`atlasen_cart=${token}; atlasen_cart=${token}`), null);
});

test('guest cart parser rejects oversized cookie headers', () => {
  assert.equal(readGuestCartToken(`atlasen_cart=${'c'.repeat(43)}; ${'x'.repeat(8200)}`), null);
});

test('guest cart cookie is HttpOnly, host-only, SameSite Lax and Secure in production', () => {
  const cookie = serializeGuestCartCookie('d'.repeat(43), true);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /Path=\//);
  assert.doesNotMatch(cookie, /Domain=/i);
});

test('guest cart token hashes are non-reversible stable digests', () => {
  const token = 'e'.repeat(43);
  assert.match(hashGuestCartToken(token), /^[a-f0-9]{64}$/);
  assert.equal(hashGuestCartToken(token), hashGuestCartToken(token));
  assert.notEqual(hashGuestCartToken(token), token);
  assert.throws(() => hashGuestCartToken('invalid'));
});
