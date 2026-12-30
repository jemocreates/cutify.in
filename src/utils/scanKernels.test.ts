import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeFrameSignature,
  detectBookSpineFromPixels,
  detectDocumentEdgesFromPixels,
  frameSignatureDiff,
  warpAndFilterPixels,
} from './scanKernels';
import { ImageAdjustments, QuadPoints, ScanFilter } from '../types';

const BASE_ADJ: ImageAdjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  sharpness: 0,
  warmth: 0,
  shadowRemoval: 50,
  autoRestore: false,
  dewarpStrength: 0,
};

const FULL_QUAD: QuadPoints = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 1, y: 1 },
  { x: 0, y: 1 },
];

function makeCanvasPixels(w: number, h: number, fill: (x: number, y: number) => [number, number, number]): Uint8ClampedArray {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [r, g, b] = fill(x, y);
      const i = (y * w + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  return data;
}

test('computeFrameSignature and frameSignatureDiff detect static vs changed frames', () => {
  const w = 160;
  const h = 120;
  const frameA = makeCanvasPixels(w, h, (x, y) => [x % 255, y % 255, 128]);
  const frameB = new Uint8ClampedArray(frameA);
  // Subtle noise (+1 on red) should produce near-zero diff
  for (let i = 0; i < frameB.length; i += 4) frameB[i] = Math.min(255, frameB[i] + 1);
  // Large change
  const frameC = makeCanvasPixels(w, h, () => [240, 240, 240]);

  const sigA = computeFrameSignature(frameA, w, h);
  const sigB = computeFrameSignature(frameB, w, h);
  const sigC = computeFrameSignature(frameC, w, h);

  assert.equal(sigA.length, 16 * 12);
  assert.equal(frameSignatureDiff(sigA, sigA), 0);
  assert.ok(frameSignatureDiff(sigA, sigB) < 2, 'subtle noise should stay below threshold');
  assert.ok(frameSignatureDiff(sigA, sigC) > 40, 'major scene change should exceed threshold');
});

test('detectDocumentEdgesFromPixels locates bright paper rectangle on dark desk', () => {
  const w = 240;
  const h = 180;
  const data = makeCanvasPixels(w, h, (x, y) => {
    const inside = x >= 40 && x <= 198 && y >= 24 && y <= 156;
    return inside ? [242, 240, 235] : [28, 30, 34];
  });

  const quad = detectDocumentEdgesFromPixels(data, w, h);
  assert.ok(Math.abs(quad[0].x - 40 / w) < 0.04, `tl.x=${quad[0].x}`);
  assert.ok(Math.abs(quad[0].y - 24 / h) < 0.04, `tl.y=${quad[0].y}`);
  assert.ok(Math.abs(quad[2].x - 198 / w) < 0.04, `br.x=${quad[2].x}`);
  assert.ok(Math.abs(quad[2].y - 156 / h) < 0.04, `br.y=${quad[2].y}`);
});

test('detectBookSpineFromPixels finds dark vertical gutter near center', () => {
  const w = 260;
  const h = 180;
  const spinePx = Math.round(w * 0.48);
  const data = makeCanvasPixels(w, h, (x) => {
    const dist = Math.abs(x - spinePx);
    if (dist <= 3) return [95, 92, 88];
    return [240, 238, 230];
  });

  const spineX = detectBookSpineFromPixels(data, w, h, FULL_QUAD);
  assert.ok(Math.abs(spineX - 0.48) < 0.03, `expected spine near 0.48, got ${spineX}`);
});

test('warpAndFilterPixels applies all filters cleanly with valid byte outputs', () => {
  const w = 120;
  const h = 90;
  const src = makeCanvasPixels(w, h, (x, y) => {
    // Uneven shadow gradient left-to-right + dark text stripes + color patch
    const shadow = 120 + (x / w) * 115;
    if (y > 20 && y < 30 && x > 15 && x < 100) return [30, 35, 45];
    if (y > 50 && y < 70 && x > 70 && x < 105) return [210, 60, 50];
    return [shadow, shadow - 4, shadow - 10];
  });

  const filters: ScanFilter[] = [
    'original',
    'color',
    'enhancedColor',
    'magicColor',
    'shadowRemoval',
    'grayscale',
    'bw',
    'document',
  ];

  for (const filter of filters) {
    const dst = new Uint8ClampedArray(w * h * 4);
    warpAndFilterPixels(src, w, h, dst, w, h, FULL_QUAD, filter, BASE_ADJ, false);
    // Check alpha channel preserved
    assert.equal(dst[3], 255);
    if (filter === 'grayscale') {
      assert.equal(dst[(40 * w + 60) * 4], dst[(40 * w + 60) * 4 + 1]);
      assert.equal(dst[(40 * w + 60) * 4 + 1], dst[(40 * w + 60) * 4 + 2]);
    }
    if (filter === 'bw') {
      const sample = dst[(25 * w + 50) * 4];
      assert.ok(sample === 12 || sample === 255, `bw pixel should be binarized, got ${sample}`);
    }
    if (filter === 'shadowRemoval' || filter === 'document' || filter === 'magicColor') {
      const leftBg = dst[(10 * w + 10) * 4];
      const rightBg = dst[(10 * w + 110) * 4];
      assert.ok(leftBg > 190, `${filter} should lift dark shadow on left background, got ${leftBg}`);
      assert.ok(Math.abs(leftBg - rightBg) < 40, `${filter} should flatten uneven shadow`);
    }
  }
});

test('warpAndFilterPixels fast-exits on original with zero adjustments and alreadyCopied=true', () => {
  const w = 64;
  const h = 48;
  const buf = makeCanvasPixels(w, h, (x, y) => [x * 3, y * 4, 150]);
  const snap = new Uint8ClampedArray(buf);
  warpAndFilterPixels(
    buf,
    w,
    h,
    buf,
    w,
    h,
    FULL_QUAD,
    'original',
    { ...BASE_ADJ, shadowRemoval: 0 },
    true
  );
  assert.deepEqual(buf, snap);
});

test('warpAndFilterPixels supports curved book dewarp strength > 0 without NaN', () => {
  const w = 100;
  const h = 80;
  const src = makeCanvasPixels(w, h, (x, y) => [x * 2, y * 3, 200]);
  const dst = new Uint8ClampedArray(w * h * 4);
  warpAndFilterPixels(
    src,
    w,
    h,
    dst,
    w,
    h,
    [
      { x: 0.05, y: 0.05 },
      { x: 0.95, y: 0.08 },
      { x: 0.92, y: 0.95 },
      { x: 0.04, y: 0.92 },
    ],
    'magicColor',
    { ...BASE_ADJ, dewarpStrength: 35, sharpness: 25, contrast: 10 },
    false
  );
  assert.equal(dst[(40 * w + 50) * 4 + 3], 255);
  assert.ok(dst[(40 * w + 50) * 4] >= 0 && dst[(40 * w + 50) * 4] <= 255);
});
