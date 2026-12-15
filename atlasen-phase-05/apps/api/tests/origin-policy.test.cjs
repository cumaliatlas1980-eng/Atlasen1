const test = require('node:test');
const assert = require('node:assert/strict');
const policy = require('../.test-dist/auth/origin.policy.js');

test('trusts exact configured storefront origins only', () => {
  const env = { CORS_ALLOWED_ORIGINS: 'https://atlasen.com,https://admin.atlasen.com' };
  assert.equal(policy.isTrustedOrigin('https://atlasen.com', env), true);
  assert.equal(policy.isTrustedOrigin('https://evil.atlasen.com', env), false);
  assert.equal(policy.isTrustedOrigin('https://atlasen.com.evil.test', env), false);
});

test('recognizes deployment-specific and branch-specific Vercel origins', () => {
  const env = {
    CORS_ALLOWED_ORIGINS: 'https://atlasen.com',
    VERCEL_URL: 'atlasen1-atlasen-phase-05-xyz.vercel.app',
    VERCEL_BRANCH_URL: 'atlasen1-atlasen-phase-05-git-integration-staging-atlasen.vercel.app',
    VERCEL_PROJECT_PRODUCTION_URL: 'atlasen.com',
  };
  assert.equal(policy.isTrustedOrigin('https://atlasen1-atlasen-phase-05-xyz.vercel.app', env), true);
  assert.equal(policy.isTrustedOrigin('https://atlasen1-atlasen-phase-05-git-integration-staging-atlasen.vercel.app', env), true);
  assert.equal(policy.isTrustedOrigin('https://atlasen.com', env), true);
  assert.equal(policy.isTrustedOrigin('https://unrelated.vercel.app', env), false);
});

test('rejects malformed, path-bearing and insecure non-local origins', () => {
  const env = {
    CORS_ALLOWED_ORIGINS: 'https://good.atlasen.com,https://bad.atlasen.com/path,http://insecure.example.com,http://localhost:3000',
  };
  assert.deepEqual([...policy.getTrustedOrigins(env)].sort(), ['http://localhost:3000', 'https://good.atlasen.com'].sort());
  assert.equal(policy.isTrustedOrigin(undefined, env), false);
});
