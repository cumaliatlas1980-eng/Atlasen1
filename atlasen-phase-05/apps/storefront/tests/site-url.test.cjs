const test = require('node:test');
const assert = require('node:assert/strict');
const { getStorefrontUrl } = require('../.test-dist/site-url.js');

const keys = ['STOREFRONT_URL', 'PUBLIC_STOREFRONT_URL', 'NODE_ENV'];

function withEnvironment(values, run) {
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  for (const key of keys) {
    if (Object.hasOwn(values, key) && values[key] !== undefined) process.env[key] = values[key];
    else delete process.env[key];
  }
  try {
    run();
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
}

test('does not invent a canonical origin when no storefront URL is configured', () => {
  withEnvironment({ STOREFRONT_URL: undefined, PUBLIC_STOREFRONT_URL: undefined, NODE_ENV: 'production' }, () => {
    assert.equal(getStorefrontUrl(), null);
  });
});

test('normalizes a configured HTTPS storefront URL to its origin', () => {
  withEnvironment({ STOREFRONT_URL: 'https://shop.atlasen.com/collections/new', NODE_ENV: 'production' }, () => {
    assert.equal(getStorefrontUrl()?.toString(), 'https://shop.atlasen.com/');
  });
});

test('rejects credentials, query strings, fragments and unsupported protocols', () => {
  for (const value of [
    'https://user:secret@shop.atlasen.com',
    'https://shop.atlasen.com?campaign=private',
    'https://shop.atlasen.com#fragment',
    'javascript:alert(1)',
  ]) {
    withEnvironment({ STOREFRONT_URL: value, NODE_ENV: 'production' }, () => {
      assert.equal(getStorefrontUrl(), null, value);
    });
  }
});

test('requires HTTPS in production and refuses a localhost canonical origin', () => {
  withEnvironment({ STOREFRONT_URL: 'http://shop.atlasen.com', NODE_ENV: 'production' }, () => {
    assert.equal(getStorefrontUrl(), null);
  });
  withEnvironment({ STOREFRONT_URL: 'http://localhost:3000', NODE_ENV: 'production' }, () => {
    assert.equal(getStorefrontUrl(), null);
  });
});

test('allows local HTTP origins outside production for development', () => {
  withEnvironment({ STOREFRONT_URL: 'http://localhost:3000', NODE_ENV: 'development' }, () => {
    assert.equal(getStorefrontUrl()?.toString(), 'http://localhost:3000/');
  });
});
