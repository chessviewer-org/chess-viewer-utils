import assert from 'node:assert/strict';
import { test } from 'node:test';

import { physicalSize, readImageDimensions } from '../../src/image/dimensions.ts';
import { QUALITY_PRESETS, getQualityPreset } from '../../src/image/presets.ts';

test('QUALITY_PRESETS: valid structure', () => {
  for (const p of QUALITY_PRESETS) {
    assert.ok(p.value >= 1);
    assert.ok(p.label.length > 0);
    assert.ok(p.mode === 'print' || p.mode === 'social');
  }
});

test('getQualityPreset: by multiplier value', () => {
  assert.equal(getQualityPreset(1)?.mode, 'print');
  assert.equal(getQualityPreset(99), null);
});

test('readImageDimensions: reads a PNG IHDR', () => {
  const png = new Uint8Array(24);
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const dv = new DataView(png.buffer);
  dv.setUint32(16, 640);
  dv.setUint32(20, 480);
  assert.deepEqual(readImageDimensions(png), { width: 640, height: 480 });
});

test('readImageDimensions: reads a JPEG SOF0', () => {
  const jpeg = new Uint8Array([
    0xff, 0xd8,             // SOI
    0xff, 0xc0, 0x00, 0x11, // SOF0, length 17
    0x08,                   // precision
    0x01, 0x2c,             // height = 300
    0x02, 0x58,             // width = 600
    0x03, 0x01, 0x22, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01,
    0xff, 0xd9,             // EOI
  ]);
  assert.deepEqual(readImageDimensions(jpeg), { width: 600, height: 300 });
});

test('readImageDimensions: null for unknown format', () => {
  assert.equal(readImageDimensions(new Uint8Array([0, 1, 2, 3])), null);
});

test('physicalSize: pixels to inches and mm', () => {
  const { inches, mm } = physicalSize(600, 300);
  assert.equal(inches, 2);
  assert.equal(Math.round(mm), 51);
  assert.deepEqual(physicalSize(600, 0), { inches: 0, mm: 0 });
});
