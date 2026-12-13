const test = require('node:test');
const assert = require('node:assert/strict');
const { readSessionCookie, setSessionCookie, clearSessionCookie } = require('../.test-dist/auth/auth.cookies.js');

const token = 'a'.repeat(43);

test('reads a single valid opaque session cookie', () => {
  assert.equal(readSessionCookie(`other=x; atlasen_session=${token}; theme=dark`), token);
});

test('rejects malformed, oversized and duplicate session cookies', () => {
  assert.equal(readSessionCookie('atlasen_session=short'), null);
  assert.equal(readSessionCookie(`atlasen_session=${token}; atlasen_session=${token}`), null);
  assert.equal(readSessionCookie(`x=${'a'.repeat(9_000)}`), null);
  assert.equal(readSessionCookie(undefined), null);
});

test('sets a production HttpOnly Secure SameSite cookie and no-store headers', () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  const headers = new Map();
  setSessionCookie({ setHeader: (name, value) => headers.set(name.toLowerCase(), value) }, token);
  assert.match(headers.get('set-cookie'), /HttpOnly/);
  assert.match(headers.get('set-cookie'), /Secure/);
  assert.match(headers.get('set-cookie'), /SameSite=Lax/);
  assert.equal(headers.get('cache-control'), 'no-store');
  if (previous === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previous;
});

test('clears the session cookie with zero max-age', () => {
  const headers = new Map();
  clearSessionCookie({ setHeader: (name, value) => headers.set(name.toLowerCase(), value) });
  assert.match(headers.get('set-cookie'), /Max-Age=0/);
  assert.match(headers.get('set-cookie'), /HttpOnly/);
});
