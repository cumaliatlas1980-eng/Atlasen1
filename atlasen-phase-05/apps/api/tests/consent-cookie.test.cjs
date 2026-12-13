const test = require('node:test');
const assert = require('node:assert/strict');
const cookie = require('../.test-dist/consent/consent-cookie.js');

test('consent visitor identity accepts one UUIDv4 cookie', () => {
  const id = '5f8f7f2a-0ca9-4d52-9de5-08aee14d6932';
  assert.equal(cookie.readConsentSubject(`other=value; ${cookie.CONSENT_COOKIE_NAME}=${id}`), id);
});

test('consent visitor identity rejects duplicate and malformed cookies', () => {
  const id = '5f8f7f2a-0ca9-4d52-9de5-08aee14d6932';
  assert.equal(cookie.readConsentSubject(undefined), null);
  assert.equal(cookie.readConsentSubject(`${cookie.CONSENT_COOKIE_NAME}=bad`), null);
  assert.equal(cookie.readConsentSubject(`${cookie.CONSENT_COOKIE_NAME}=${id}; ${cookie.CONSENT_COOKIE_NAME}=${id}`), null);
  assert.equal(cookie.readConsentSubject(`${cookie.CONSENT_COOKIE_NAME}=5f8f7f2a-0ca9-1d52-9de5-08aee14d6932`), null);
});

test('consent cookie is opaque, HttpOnly, SameSite Lax, host-only and Secure in production', () => {
  const prior = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  const request = { headers: { cookie: undefined } };
  const headers = {};
  const response = { setHeader(name, value) { headers[name] = value; } };
  try {
    const subject = cookie.ensureConsentSubject(request, response);
    assert.match(subject, /^[0-9a-f-]{36}$/i);
    assert.match(headers['Set-Cookie'], /HttpOnly/);
    assert.match(headers['Set-Cookie'], /SameSite=Lax/);
    assert.match(headers['Set-Cookie'], /Secure/);
    assert.match(headers['Set-Cookie'], /Max-Age=15552000/);
    assert.doesNotMatch(headers['Set-Cookie'], /Domain=/i);
    assert.equal(headers['Cache-Control'], 'no-store');
  } finally {
    if (prior === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = prior;
  }
});
