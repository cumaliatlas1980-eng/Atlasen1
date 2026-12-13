const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const buildRoot = process.env.ATLASEN_POLICY_BUILD_DIR || path.join(__dirname, '../.test-dist');
const { preventSensitiveResponseCaching } = require(path.join(buildRoot, 'auth/private-response.js'));

function responseWithHeaders(initial = {}) {
  const headers = new Map(Object.entries(initial));
  return {
    headers,
    getHeader(name) { return headers.get(name); },
    setHeader(name, value) { headers.set(name, value); },
  };
}

test('customer/admin responses are marked private and non-cacheable', () => {
  const response = responseWithHeaders();
  preventSensitiveResponseCaching(response);
  assert.equal(response.getHeader('Cache-Control'), 'private, no-store, max-age=0');
  assert.equal(response.getHeader('Pragma'), 'no-cache');
  assert.equal(response.getHeader('Expires'), '0');
  assert.equal(response.getHeader('Vary'), 'Cookie');
});

test('private response helper preserves existing Vary dimensions and avoids duplicate Cookie tokens', () => {
  const response = responseWithHeaders({ Vary: 'Origin, Accept-Encoding, cookie' });
  preventSensitiveResponseCaching(response);
  assert.equal(response.getHeader('Vary'), 'Origin, Accept-Encoding, cookie');
});
