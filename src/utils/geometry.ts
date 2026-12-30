import { Point2D, QuadPoints } from '../types';

export const FULL_FRAME_QUAD: QuadPoints = [
  { x: 0.04, y: 0.04 },
  { x: 0.96, y: 0.04 },
  { x: 0.96, y: 0.96 },
  { x: 0.04, y: 0.96 },
];

export function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

export function distance(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Sorts 4 arbitrary points into clockwise order starting from top-left:
 * [top-left, top-right, bottom-right, bottom-left].
 */
export function orderQuadCorners(points: Point2D[]): QuadPoints {
  if (points.length !== 4) return FULL_FRAME_QUAD;
  const sumSorted = [...points].sort((a, b) => a.x + a.y - (b.x + b.y));
  const diffSorted = [...points].sort((a, b) => a.y - a.x - (b.y - b.x));
  return [
    { x: clamp01(sumSorted[0].x), y: clamp01(sumSorted[0].y) },
    { x: clamp01(diffSorted[0].x), y: clamp01(diffSorted[0].y) },
    { x: clamp01(sumSorted[3].x), y: clamp01(sumSorted[3].y) },
    { x: clamp01(diffSorted[3].x), y: clamp01(diffSorted[3].y) },
  ];
}

/**
 * Computes shoelace area of a normalized quad (0..1).
 */
export function quadArea(quad: QuadPoints): number {
  let sum = 0;
  for (let i = 0; i < 4; i++) {
    const a = quad[i];
    const b = quad[(i + 1) % 4];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) * 0.5;
}

/**
 * Interpolates a point along segment a->b at parameter t in [0,1].
 */
export function lerpPoint(a: Point2D, b: Point2D, t: number): Point2D {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

/**
 * Splits a two-page book spread quad into separate left and right page quads
 * along the normalized spine ratio (0.2..0.8 relative to top/bottom edges).
 */
export function splitBookSpreadQuad(
  quad: QuadPoints,
  spineRatio: number,
  gutterInset = 0.008
): { left: QuadPoints; right: QuadPoints } {
  const s = Math.max(0.2, Math.min(0.8, spineRatio));
  const sLeft = Math.max(0.05, s - gutterInset);
  const sRight = Math.min(0.95, s + gutterInset);

  const [tl, tr, br, bl] = quad;
  const topLeftSpine = lerpPoint(tl, tr, sLeft);
  const bottomLeftSpine = lerpPoint(bl, br, sLeft);
  const topRightSpine = lerpPoint(tl, tr, sRight);
  const bottomRightSpine = lerpPoint(bl, br, sRight);

  return {
    left: [tl, topLeftSpine, bottomLeftSpine, bl],
    right: [topRightSpine, tr, br, bottomRightSpine],
  };
}

/**
 * Estimates the rectified pixel output dimensions from a normalized quad
 * and source image size.
 */
export function estimateOutputSize(
  quad: QuadPoints,
  srcW: number,
  srcH: number,
  maxDimension = 2000
): { width: number; height: number } {
  const p = quad.map((pt) => ({ x: pt.x * srcW, y: pt.y * srcH }));
  const topW = distance(p[0], p[1]);
  const botW = distance(p[3], p[2]);
  const leftH = distance(p[0], p[3]);
  const rightH = distance(p[1], p[2]);

  let width = Math.max(120, Math.round(Math.max(topW, botW)));
  let height = Math.max(120, Math.round(Math.max(leftH, rightH)));

  if (Math.max(width, height) > maxDimension) {
    const scale = maxDimension / Math.max(width, height);
    width = Math.max(120, Math.round(width * scale));
    height = Math.max(120, Math.round(height * scale));
  }
  return { width, height };
}

/**
 * Solves an 8x8 linear system using Gaussian elimination with partial pivoting.
 */
export function solveLinear8(matrix: number[][], rhs: number[]): number[] | null {
  const n = 8;
  const A = matrix.map((row, i) => [...row, rhs[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(A[col][col]);
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(A[r][col]);
      if (val > maxVal) {
        maxVal = val;
        pivotRow = r;
      }
    }
    if (maxVal < 1e-12) return null;
    if (pivotRow !== col) {
      [A[col], A[pivotRow]] = [A[pivotRow], A[col]];
    }
    const diag = A[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = A[r][col] / diag;
      for (let c = col; c <= n; c++) {
        A[r][c] -= factor * A[col][c];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let sum = A[r][n];
    for (let c = r + 1; c < n; c++) {
      sum -= A[r][c] * x[c];
    }
    x[r] = sum / A[r][r];
  }
  return x;
}

/**
 * Computes a 3x3 projective homography matrix (flattened length-9 array)
 * mapping destination rectangle (0..dstW, 0..dstH) to source quad pixel coordinates.
 * Used for inverse perspective warping without holes.
 */
export function computeInverseHomography(
  dstW: number,
  dstH: number,
  srcQuadPx: [Point2D, Point2D, Point2D, Point2D]
): number[] | null {
  const dst: [Point2D, Point2D, Point2D, Point2D] = [
    { x: 0, y: 0 },
    { x: dstW, y: 0 },
    { x: dstW, y: dstH },
    { x: 0, y: dstH },
  ];

  const M: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const sx = dst[i].x;
    const sy = dst[i].y;
    const dx = srcQuadPx[i].x;
    const dy = srcQuadPx[i].y;

    M.push([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy]);
    b.push(dx);
    M.push([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy]);
    b.push(dy);
  }

  const h = solveLinear8(M, b);
  if (!h) return null;
  return [...h, 1];
}

/**
 * Applies a 3x3 homography matrix to a 2D point.
 */
export function applyHomography(h: number[], x: number, y: number): Point2D {
  const denom = h[6] * x + h[7] * y + h[8];
  if (Math.abs(denom) < 1e-8) return { x: 0, y: 0 };
  return {
    x: (h[0] * x + h[1] * y + h[2]) / denom,
    y: (h[3] * x + h[4] * y + h[5]) / denom,
  };
}
