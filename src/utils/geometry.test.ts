import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyHomography,
  computeInverseHomography,
  estimateOutputSize,
  orderQuadCorners,
  quadArea,
  splitBookSpreadQuad,
} from './geometry';

test('orderQuadCorners sorts scrambled corners clockwise from top-left', () => {
  const ordered = orderQuadCorners([
    { x: 0.9, y: 0.8 },
    { x: 0.1, y: 0.2 },
    { x: 0.15, y: 0.85 },
    { x: 0.88, y: 0.18 },
  ]);
  assert.deepEqual(ordered[0], { x: 0.1, y: 0.2 });
  assert.deepEqual(ordered[1], { x: 0.88, y: 0.18 });
  assert.deepEqual(ordered[2], { x: 0.9, y: 0.8 });
  assert.deepEqual(ordered[3], { x: 0.15, y: 0.85 });
});

test('quadArea computes accurate area for unit rectangle', () => {
  const area = quadArea([
    { x: 0.1, y: 0.2 },
    { x: 0.6, y: 0.2 },
    { x: 0.6, y: 0.8 },
    { x: 0.1, y: 0.8 },
  ]);
  assert.ok(Math.abs(area - 0.3) < 1e-6);
});

test('splitBookSpreadQuad separates spread into left and right quads around spine', () => {
  const spread = [
    { x: 0.1, y: 0.1 },
    { x: 0.9, y: 0.1 },
    { x: 0.9, y: 0.9 },
    { x: 0.1, y: 0.9 },
  ] as [
    { x: number; y: number },
    { x: number; y: number },
    { x: number; y: number },
    { x: number; y: number },
  ];
  const { left, right } = splitBookSpreadQuad(spread, 0.5, 0.01);
  assert.ok(left[1].x < 0.5);
  assert.ok(right[0].x > 0.5);
  assert.ok(left[1].x < right[0].x);
});

test('computeInverseHomography maps all 4 destination corners accurately back to source quad', () => {
  const srcQuad = [
    { x: 120, y: 80 },
    { x: 920, y: 110 },
    { x: 960, y: 690 },
    { x: 90, y: 660 },
  ] as [
    { x: number; y: number },
    { x: number; y: number },
    { x: number; y: number },
    { x: number; y: number },
  ];
  const H = computeInverseHomography(800, 600, srcQuad);
  assert.ok(H !== null);
  const tl = applyHomography(H!, 0, 0);
  const tr = applyHomography(H!, 800, 0);
  const br = applyHomography(H!, 800, 600);
  const bl = applyHomography(H!, 0, 600);
  assert.ok(Math.abs(tl.x - 120) < 0.01 && Math.abs(tl.y - 80) < 0.01);
  assert.ok(Math.abs(tr.x - 920) < 0.01 && Math.abs(tr.y - 110) < 0.01);
  assert.ok(Math.abs(br.x - 960) < 0.01 && Math.abs(br.y - 690) < 0.01);
  assert.ok(Math.abs(bl.x - 90) < 0.01 && Math.abs(bl.y - 660) < 0.01);
});

test('estimateOutputSize respects maxDimension cap', () => {
  const size = estimateOutputSize(
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
    ],
    4000,
    3000,
    1800
  );
  assert.equal(size.width, 1800);
  assert.equal(size.height, 1350);
});
