const test = require('node:test');
const assert = require('node:assert/strict');
const {
  inspectDesignerImage,
  MAX_DESIGNER_IMAGE_BYTES,
  sanitizeDesignerFilename,
} = require('../.test-dist/designers/designer-asset.policy.js');

const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0x00]);
const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const webp = Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);

test('recognizes only valid JPEG, PNG and WebP signatures with matching declared MIME', () => {
  assert.deepEqual(inspectDesignerImage(jpeg, 'image/jpeg'), { contentType: 'image/jpeg', extension: 'jpg' });
  assert.deepEqual(inspectDesignerImage(png, 'image/png'), { contentType: 'image/png', extension: 'png' });
  assert.deepEqual(inspectDesignerImage(webp, 'image/webp'), { contentType: 'image/webp', extension: 'webp' });
});

test('rejects MIME spoofing, unsupported types, empty files and invalid signatures', () => {
  assert.equal(inspectDesignerImage(jpeg, 'image/png'), null);
  assert.equal(inspectDesignerImage(jpeg, 'application/pdf'), null);
  assert.equal(inspectDesignerImage(Uint8Array.from([0x00, 0x01, 0x02]), 'image/jpeg'), null);
  assert.equal(inspectDesignerImage(new Uint8Array(0), 'image/jpeg'), null);
});

test('rejects files above the hard 10 MB cap', () => {
  assert.equal(inspectDesignerImage(new Uint8Array(MAX_DESIGNER_IMAGE_BYTES + 1), 'image/jpeg'), null);
});

test('sanitizes path separators, control characters and overlong file names', () => {
  assert.equal(sanitizeDesignerFilename('../folder\\design.png', 'png'), '..-folder-design.png');
  assert.equal(sanitizeDesignerFilename('  design  name.png  ', 'png'), 'design name.png');
  assert.equal(sanitizeDesignerFilename('design\nname.png', 'png'), 'designname.png');
  assert.equal(sanitizeDesignerFilename('', 'webp'), 'design.webp');
  assert.equal(sanitizeDesignerFilename('x'.repeat(400), 'jpg').length, 255);
});
