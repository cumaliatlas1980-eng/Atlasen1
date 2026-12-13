const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const buildRoot = process.env.ATLASEN_POLICY_BUILD_DIR || path.join(__dirname, '../.test-dist');
const { parseTrustedProxyHops } = require(path.join(buildRoot, 'auth/proxy-policy.js'));

test('trusted proxy hop count defaults to zero and accepts an explicit bounded count', () => {
  assert.equal(parseTrustedProxyHops(undefined), 0);
  assert.equal(parseTrustedProxyHops(''), 0);
  assert.equal(parseTrustedProxyHops(' 1 '), 1);
  assert.equal(parseTrustedProxyHops('5'), 5);
});

test('trusted proxy hop count rejects ambiguous or unsafe values', () => {
  for (const value of ['-1', '6', '1.5', 'true', 'all', '1,2']) {
    assert.throws(() => parseTrustedProxyHops(value), /TRUST_PROXY_HOPS/);
  }
});
