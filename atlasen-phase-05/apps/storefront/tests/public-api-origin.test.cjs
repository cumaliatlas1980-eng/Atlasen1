const test = require('node:test');
const assert = require('node:assert/strict');
const { getPublicApiOrigin } = require('../.test-dist/public-api.js');

const prior = { NODE_ENV: process.env.NODE_ENV, PUBLIC_API_URL: process.env.PUBLIC_API_URL };
function restore() {
  if (prior.NODE_ENV === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = prior.NODE_ENV;
  if (prior.PUBLIC_API_URL === undefined) delete process.env.PUBLIC_API_URL; else process.env.PUBLIC_API_URL = prior.PUBLIC_API_URL;
}

test('uses the local development API origin when not configured', () => {
  process.env.NODE_ENV = 'development';
  delete process.env.PUBLIC_API_URL;
  assert.equal(getPublicApiOrigin(), 'http://localhost:4000');
  restore();
});

test('accepts only a canonical HTTPS production API origin', () => {
  process.env.NODE_ENV = 'production';
  process.env.PUBLIC_API_URL = 'https://api.atlasen.example';
  assert.equal(getPublicApiOrigin(), 'https://api.atlasen.example');
  process.env.PUBLIC_API_URL = 'http://api.atlasen.example';
  assert.equal(getPublicApiOrigin(), null);
  process.env.PUBLIC_API_URL = 'https://user:pass@api.atlasen.example';
  assert.equal(getPublicApiOrigin(), null);
  process.env.PUBLIC_API_URL = 'https://api.atlasen.example/path';
  assert.equal(getPublicApiOrigin(), null);
  restore();
});
