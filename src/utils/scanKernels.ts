import { ImageAdjustments, Point2D, QuadPoints, ScanFilter } from '../types';
import {
  FULL_FRAME_QUAD,
  computeInverseHomography,
  orderQuadCorners,
  quadArea,
} from './geometry';

// Reusable scratch buffers for edge detection (avoids per-frame heap churn on low-end devices)
let scratchCapacity = 0;
let scratchGray = new Uint8Array(0);
let scratchMask = new Uint8Array(0);
let scratchVisited = new Uint8Array(0);
let scratchQueue = new Int32Array(0);
const scratchHist = new Uint32Array(256);

function ensureScratch(len: number): void {
  if (len <= scratchCapacity) return;
  scratchCapacity = len;
  scratchGray = new Uint8Array(len);
  scratchMask = new Uint8Array(len);
  scratchVisited = new Uint8Array(len);
  scratchQueue = new Int32Array(len);
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : (v + 0.5) | 0;
}

function getOtsuThreshold(hist: Uint32Array, total: number): number {
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sumB = 0;
  let wB = 0;
  let maxVar = 0;
  let firstT = 128;
  let lastT = 128;

  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const diff = mB - mF;
    const between = wB * wF * diff * diff;
    if (between > maxVar + 1e-6) {
      maxVar = between;
      firstT = t;
      lastT = t;
    } else if (Math.abs(between - maxVar) <= 1e-6 && maxVar > 0) {
      lastT = t;
    }
  }
  return Math.round((firstT + lastT) / 2);
}

/**
 * Computes a tiny 16x12 luminance signature (192 bytes) from RGBA pixel data
 * so live camera edge detection can skip full segmentation when the frame is steady.
 */
export function computeFrameSignature(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  out?: Uint8Array
): Uint8Array {
  const sw = 16;
  const sh = 12;
  const sig = out && out.length === sw * sh ? out : new Uint8Array(sw * sh);
  for (let sy = 0; sy < sh; sy++) {
    const py = Math.min(h - 1, Math.floor(((sy + 0.5) / sh) * h));
    const rowOff = py * w;
    for (let sx = 0; sx < sw; sx++) {
      const px = Math.min(w - 1, Math.floor(((sx + 0.5) / sw) * w));
      const i = (rowOff + px) * 4;
      sig[sy * sw + sx] = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
    }
  }
  return sig;
}

/**
 * Returns mean absolute luminance difference (0..255) between two frame signatures.
 */
export function frameSignatureDiff(a: Uint8Array, b: Uint8Array): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 255;
  let sum = 0;
  for (let i = 0; i < len; i++) {
    const d = a[i] - b[i];
    sum += d < 0 ? -d : d;
  }
  return sum / len;
}

/**
 * Fast, allocation-free document edge detection operating directly on downsampled RGBA pixels.
 * Uses fixed-point luma, Otsu segmentation, and a single-pass BFS with inline corner projection.
 */
export function detectDocumentEdgesFromPixels(
  data: Uint8ClampedArray,
  w: number,
  h: number
): QuadPoints {
  const total = w * h;
  if (total < 64) return FULL_FRAME_QUAD;

  ensureScratch(total);
  const gray = scratchGray;
  const mask = scratchMask;
  const visited = scratchVisited;
  const queue = scratchQueue;
  scratchHist.fill(0);

  // Fixed-point luma + histogram in one pass
  for (let i = 0, p = 0; i < total; i++, p += 4) {
    const lum = (data[p] * 77 + data[p + 1] * 150 + data[p + 2] * 29) >> 8;
    gray[i] = lum;
    scratchHist[lum]++;
  }

  // Estimate border background luminance
  let borderSum = 0;
  let borderCount = 0;
  const lastRow = (h - 1) * w;
  for (let x = 0; x < w; x++) {
    borderSum += gray[x] + gray[lastRow + x];
    borderCount += 2;
  }
  for (let y = 0; y < h; y++) {
    const row = y * w;
    borderSum += gray[row] + gray[row + w - 1];
    borderCount += 2;
  }
  const borderMean = borderSum / (borderCount || 1);
  const otsu = getOtsuThreshold(scratchHist, total);
  const thresh = Math.max(60, Math.min(220, Math.round(otsu * 0.85 + borderMean * 0.15)));
  const brightIsForeground = borderMean < otsu;

  if (brightIsForeground) {
    for (let i = 0; i < total; i++) mask[i] = gray[i] > thresh ? 1 : 0;
  } else {
    for (let i = 0; i < total; i++) mask[i] = gray[i] < thresh ? 1 : 0;
  }

  visited.fill(0, 0, total);

  let bestSize = 0;
  let bestTl = 0;
  let bestTr = 0;
  let bestBr = 0;
  let bestBl = 0;

  const wMax = w - 2;
  const hMax = h - 2;

  for (let y = 1; y < h - 1; y++) {
    const rowOff = y * w;
    for (let x = 1; x < w - 1; x++) {
      const startIdx = rowOff + x;
      if (mask[startIdx] !== 1 || visited[startIdx] !== 0) continue;

      let head = 0;
      let tail = 0;
      queue[tail++] = startIdx;
      visited[startIdx] = 1;

      let borderHits = 0;
      let tlIdx = startIdx;
      let trIdx = startIdx;
      let brIdx = startIdx;
      let blIdx = startIdx;
      let minSum = 0x7fffffff;
      let maxSum = -0x7fffffff;
      let minDiff = 0x7fffffff;
      let maxDiff = -0x7fffffff;

      while (head < tail) {
        const cur = queue[head++];
        const cx = cur % w;
        const cy = (cur - cx) / w;
        if (cx <= 1 || cy <= 1 || cx >= wMax || cy >= hMax) borderHits++;

        const s = cx + cy;
        const d = cy - cx;
        if (s < minSum) {
          minSum = s;
          tlIdx = cur;
        }
        if (s > maxSum) {
          maxSum = s;
          brIdx = cur;
        }
        if (d < minDiff) {
          minDiff = d;
          trIdx = cur;
        }
        if (d > maxDiff) {
          maxDiff = d;
          blIdx = cur;
        }

        // Inline 4-neighbor expansion (zero heap allocations)
        const left = cur - 1;
        if (cx > 0 && mask[left] === 1 && visited[left] === 0) {
          visited[left] = 1;
          queue[tail++] = left;
        }
        const right = cur + 1;
        if (cx < w - 1 && mask[right] === 1 && visited[right] === 0) {
          visited[right] = 1;
          queue[tail++] = right;
        }
        const up = cur - w;
        if (cy > 0 && mask[up] === 1 && visited[up] === 0) {
          visited[up] = 1;
          queue[tail++] = up;
        }
        const down = cur + w;
        if (cy < h - 1 && mask[down] === 1 && visited[down] === 0) {
          visited[down] = 1;
          queue[tail++] = down;
        }
      }

      if (tail > bestSize && borderHits < tail * 0.18) {
        bestSize = tail;
        bestTl = tlIdx;
        bestTr = trIdx;
        bestBr = brIdx;
        bestBl = blIdx;
      }
    }
  }

  if (bestSize < total * 0.08 || bestSize > total * 0.96) {
    return FULL_FRAME_QUAD;
  }

  const rawQuad: Point2D[] = [
    { x: (bestTl % w) / w, y: Math.floor(bestTl / w) / h },
    { x: (bestTr % w) / w, y: Math.floor(bestTr / w) / h },
    { x: (bestBr % w) / w, y: Math.floor(bestBr / w) / h },
    { x: (bestBl % w) / w, y: Math.floor(bestBl / w) / h },
  ];

  const ordered = orderQuadCorners(rawQuad);
  const area = quadArea(ordered);
  if (area < 0.09 || area > 0.97) return FULL_FRAME_QUAD;
  return ordered;
}

/**
 * Detects the vertical center spine gutter of an open book spread directly
 * from an already-decoded pixel buffer.
 */
export function detectBookSpineFromPixels(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  quad: QuadPoints
): number {
  const minX = Math.max(0, Math.min(quad[0].x, quad[3].x));
  const maxX = Math.min(1, Math.max(quad[1].x, quad[2].x));
  const minY = Math.max(0, Math.min(quad[0].y, quad[1].y) + 0.08);
  const maxY = Math.min(1, Math.max(quad[2].y, quad[3].y) - 0.08);

  const spanX = Math.max(0.1, maxX - minX);
  const startS = 0.4;
  const endS = 0.6;
  const steps = 40;

  const y0 = Math.round(minY * h);
  const y1 = Math.round(maxY * h);
  const yStep = Math.max(1, Math.floor((y1 - y0) / 110));
  const colSamples = new Uint8Array(Math.max(1, Math.ceil((y1 - y0) / yStep)));

  let bestRatio = 0.5;
  let lowestScore = Infinity;

  for (let i = 0; i <= steps; i++) {
    const ratio = startS + (endS - startS) * (i / steps);
    const px = Math.round((minX + spanX * ratio) * w);
    const pxL = Math.max(0, px - 1);
    const pxR = Math.min(w - 1, px + 1);
    const pxC = Math.min(w - 1, Math.max(0, px));

    let count = 0;
    for (let y = y0; y < y1; y += yStep) {
      const rowOff = y * w;
      const oL = (rowOff + pxL) * 4;
      const oC = (rowOff + pxC) * 4;
      const oR = (rowOff + pxR) * 4;
      const lL = (data[oL] * 77 + data[oL + 1] * 150 + data[oL + 2] * 29) >> 8;
      const lC = (data[oC] * 77 + data[oC + 1] * 150 + data[oC + 2] * 29) >> 8;
      const lR = (data[oR] * 77 + data[oR + 1] * 150 + data[oR + 2] * 29) >> 8;
      colSamples[count++] = ((lL + lC + lR) / 3) | 0;
    }
    if (count === 0) continue;
    const view = colSamples.subarray(0, count);
    view.sort();
    const p88 = view[Math.min(count - 1, Math.floor(count * 0.88))];
    const centerBias = Math.abs(ratio - 0.5) * 28;
    const score = p88 + centerBias;
    if (score < lowestScore) {
      lowestScore = score;
      bestRatio = ratio;
    }
  }
  return Number(bestRatio.toFixed(3));
}

const LUM_BW = 24;
const LUM_BH = 24;

/**
 * Computes a compact 24x24 (2.3 KB) smoothed illumination grid instead of
 * allocating a multi-megabyte full-resolution Float32Array.
 */
function computeCompactIlluminationGrid(
  pixels: Uint8ClampedArray,
  w: number,
  h: number
): Float32Array {
  const bw = LUM_BW;
  const bh = LUM_BH;
  const grid = new Float32Array(bw * bh);
  const count = new Uint16Array(bw * bh);
  const step = Math.max(2, Math.floor(Math.min(w, h) / 220));

  for (let y = 0; y < h; y += step) {
    const gy = Math.min(bh - 1, ((y * bh) / h) | 0);
    const rowOff = y * w;
    const gRow = gy * bw;
    for (let x = 0; x < w; x += step) {
      const gx = Math.min(bw - 1, ((x * bw) / w) | 0);
      const idx = (rowOff + x) * 4;
      const lum = (pixels[idx] * 77 + pixels[idx + 1] * 150 + pixels[idx + 2] * 29) >> 8;
      const gIdx = gRow + gx;
      if (count[gIdx] === 0) {
        grid[gIdx] = lum;
      } else if (lum > grid[gIdx]) {
        grid[gIdx] = grid[gIdx] * 0.65 + lum * 0.35;
      }
      count[gIdx]++;
    }
  }

  // Smooth the tiny 24x24 grid twice
  const tmp = new Float32Array(bw * bh);
  for (let pass = 0; pass < 2; pass++) {
    const src = pass === 0 ? grid : tmp;
    const dst = pass === 0 ? tmp : grid;
    for (let y = 0; y < bh; y++) {
      const yMin = y > 0 ? y - 1 : 0;
      const yMax = y < bh - 1 ? y + 1 : bh - 1;
      for (let x = 0; x < bw; x++) {
        const xMin = x > 0 ? x - 1 : 0;
        const xMax = x < bw - 1 ? x + 1 : bw - 1;
        let s = 0;
        let c = 0;
        for (let ny = yMin; ny <= yMax; ny++) {
          const rOff = ny * bw;
          for (let nx = xMin; nx <= xMax; nx++) {
            s += src[rOff + nx];
            c++;
          }
        }
        const avg = s / c;
        dst[y * bw + x] = avg < 85 ? 85 : avg;
      }
    }
  }
  return grid;
}

/**
 * Fast adaptive threshold using an integral image and integer fixed-point luma.
 */
function applyAdaptiveThreshold(
  pixels: Uint8ClampedArray,
  w: number,
  h: number,
  bias = 12
): void {
  const total = w * h;
  const gray = new Uint8Array(total);
  const stride = w + 1;
  const integral = new Uint32Array(stride * (h + 1));

  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    const yOff = y * w;
    const intPrev = y * stride;
    const intCur = (y + 1) * stride;
    for (let x = 0; x < w; x++) {
      const i = yOff + x;
      const p = i * 4;
      const lum = (pixels[p] * 77 + pixels[p + 1] * 150 + pixels[p + 2] * 29) >> 8;
      gray[i] = lum;
      rowSum += lum;
      integral[intCur + x + 1] = integral[intPrev + x + 1] + rowSum;
    }
  }

  const radius = Math.max(8, Math.round(Math.min(w, h) * 0.025));
  for (let y = 0; y < h; y++) {
    const y0 = y > radius ? y - radius : 0;
    const y1 = y + radius < h ? y + radius : h - 1;
    const r0 = y0 * stride;
    const r1 = (y1 + 1) * stride;
    const rows = y1 - y0 + 1;
    const yOff = y * w;
    for (let x = 0; x < w; x++) {
      const x0 = x > radius ? x - radius : 0;
      const x1 = x + radius < w ? x + radius : w - 1;
      const count = (x1 - x0 + 1) * rows;
      const sum =
        integral[r1 + x1 + 1] -
        integral[r0 + x1 + 1] -
        integral[r1 + x0] +
        integral[r0 + x0];
      const v = gray[yOff + x] * count < (sum - bias * count) ? 12 : 255;
      const o = (yOff + x) * 4;
      pixels[o] = v;
      pixels[o + 1] = v;
      pixels[o + 2] = v;
    }
  }
}

function applyUnsharpMask(
  pixels: Uint8ClampedArray,
  w: number,
  h: number,
  amount: number
): void {
  if (amount <= 0) return;
  const k = Math.min(1.8, (amount / 100) * 1.4);
  const src = new Uint8ClampedArray(pixels);
  const rowStride = w * 4;

  for (let y = 1; y < h - 1; y++) {
    const row = y * rowStride;
    for (let x = 1; x < w - 1; x++) {
      const i = row + x * 4;
      const l = i - 4;
      const r = i + 4;
      const u = i - rowStride;
      const d = i + rowStride;

      const s0 = src[i];
      const s1 = src[i + 1];
      const s2 = src[i + 2];
      pixels[i] = clampByte(s0 + (s0 - (src[l] + src[r] + src[u] + src[d] + s0 * 2) / 6) * k);
      pixels[i + 1] = clampByte(
        s1 + (s1 - (src[l + 1] + src[r + 1] + src[u + 1] + src[d + 1] + s1 * 2) / 6) * k
      );
      pixels[i + 2] = clampByte(
        s2 + (s2 - (src[l + 2] + src[r + 2] + src[u + 2] + src[d + 2] + s2 * 2) / 6) * k
      );
    }
  }
}

/**
 * Pure pixel-buffer warp & filter pipeline (runs identically inside a Web Worker or main thread).
 * Inlines homography math, uses a 2.3 KB illumination grid, and fuses adjustments into a single pass.
 */
export function warpAndFilterPixels(
  srcPixels: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  dstPixels: Uint8ClampedArray,
  dstW: number,
  dstH: number,
  quad: QuadPoints,
  filter: ScanFilter,
  adjustments: ImageAdjustments,
  alreadyCopied = false
): void {
  const dewarpAmp = adjustments.dewarpStrength > 0 ? (adjustments.dewarpStrength / 100) * 0.045 : 0;

  // Step 1: Perspective homography warp (skipped if caller already blitted identity full-frame)
  if (!alreadyCopied) {
    const srcQuadPx: [Point2D, Point2D, Point2D, Point2D] = [
      { x: quad[0].x * srcW, y: quad[0].y * srcH },
      { x: quad[1].x * srcW, y: quad[1].y * srcH },
      { x: quad[2].x * srcW, y: quad[2].y * srcH },
      { x: quad[3].x * srcW, y: quad[3].y * srcH },
    ];
    const H = computeInverseHomography(dstW, dstH, srcQuadPx);
    if (H) {
      const h0 = H[0], h1 = H[1], h2 = H[2];
      const h3 = H[3], h4 = H[4], h5 = H[5];
      const h6 = H[6], h7 = H[7];
      const maxX = srcW - 1.001;
      const maxY = srcH - 1.001;
      const srcRowStride = srcW * 4;

      // Precompute horizontal arch sine LUT when book curve flattening is active
      const sinXLut = dewarpAmp > 0 ? new Float32Array(dstW) : null;
      if (sinXLut) {
        const kX = Math.PI / dstW;
        for (let x = 0; x < dstW; x++) {
          sinXLut[x] = Math.sin(x * kX) * 0.35;
        }
      }

      const kY = Math.PI / dstH;
      for (let y = 0; y < dstH; y++) {
        const nxCurve = dewarpAmp > 0 ? Math.sin(y * kY) * dewarpAmp * dstH : 0;
        const dstRow = y * dstW * 4;
        const h1y = h1 * y + h2;
        const h4y = h4 * y + h5;
        const h7y = h7 * y + 1;

        for (let x = 0; x < dstW; x++) {
          let sx: number;
          let sy: number;
          if (sinXLut) {
            const yy = y + sinXLut[x] * nxCurve;
            const d = h6 * x + h7 * yy + 1;
            const invD = Math.abs(d) < 1e-8 ? 1 : 1 / d;
            sx = (h0 * x + h1 * yy + h2) * invD;
            sy = (h3 * x + h4 * yy + h5) * invD;
          } else {
            const d = h6 * x + h7y;
            const invD = Math.abs(d) < 1e-8 ? 1 : 1 / d;
            sx = (h0 * x + h1y) * invD;
            sy = (h3 * x + h4y) * invD;
          }

          if (sx < 0) sx = 0;
          else if (sx > maxX) sx = maxX;
          if (sy < 0) sy = 0;
          else if (sy > maxY) sy = maxY;

          const x0 = sx | 0;
          const y0 = sy | 0;
          const fx = sx - x0;
          const fy = sy - y0;
          const fx1 = 1 - fx;
          const fy1 = 1 - fy;

          const w00 = fx1 * fy1;
          const w10 = fx * fy1;
          const w01 = fx1 * fy;
          const w11 = fx * fy;

          const i00 = y0 * srcRowStride + x0 * 4;
          const i10 = i00 + 4;
          const i01 = i00 + srcRowStride;
          const i11 = i01 + 4;
          const o = dstRow + x * 4;

          dstPixels[o] = (srcPixels[i00] * w00 + srcPixels[i10] * w10 + srcPixels[i01] * w01 + srcPixels[i11] * w11 + 0.5) | 0;
          dstPixels[o + 1] = (srcPixels[i00 + 1] * w00 + srcPixels[i10 + 1] * w10 + srcPixels[i01 + 1] * w01 + srcPixels[i11 + 1] * w11 + 0.5) | 0;
          dstPixels[o + 2] = (srcPixels[i00 + 2] * w00 + srcPixels[i10 + 2] * w10 + srcPixels[i01 + 2] * w01 + srcPixels[i11 + 2] * w11 + 0.5) | 0;
          dstPixels[o + 3] = 255;
        }
      }
    }
  }

  // Fast exit: original with zero adjustments
  const hasAdj =
    adjustments.brightness !== 0 ||
    adjustments.contrast !== 0 ||
    adjustments.saturation !== 0 ||
    adjustments.warmth !== 0;

  const effectiveSharpness = Math.max(
    adjustments.sharpness,
    adjustments.autoRestore ? 28 : filter === 'magicColor' ? 24 : filter === 'enhancedColor' ? 18 : 0
  );

  if (filter === 'original' && !adjustments.autoRestore && !hasAdj && effectiveSharpness === 0) {
    return;
  }

  // Step 2: Precompute compact illumination grid only for filters that actually need shadow flattening
  const needsIllum =
    filter === 'document' ||
    filter === 'shadowRemoval' ||
    filter === 'magicColor' ||
    (filter === 'bw' && adjustments.shadowRemoval > 0);
  const grid = needsIllum ? computeCompactIlluminationGrid(dstPixels, dstW, dstH) : null;

  // Precompute x-axis interpolation indices for zero-division inner loop
  let ix0: Uint8Array | null = null;
  let ix1: Uint8Array | null = null;
  let txLut: Float32Array | null = null;
  if (grid) {
    ix0 = new Uint8Array(dstW);
    ix1 = new Uint8Array(dstW);
    txLut = new Float32Array(dstW);
    const sx = (LUM_BW - 1) / dstW;
    for (let x = 0; x < dstW; x++) {
      const fx = x * sx;
      const x0 = fx | 0;
      ix0[x] = x0;
      ix1[x] = x0 + 1 < LUM_BW ? x0 + 1 : LUM_BW - 1;
      txLut[x] = fx - x0;
    }
  }

  // Precompute auto-levels stretch when needed
  let rMin = 0, rInv = 1, gMin = 0, gInv = 1, bMin = 0, bInv = 1;
  let autoBlend = 0;
  let satBoost = 1;
  if (filter === 'enhancedColor' || filter === 'color' || adjustments.autoRestore) {
    satBoost = filter === 'enhancedColor' ? 1.24 : filter === 'color' ? 1.08 : 1;
    if (filter === 'enhancedColor' || adjustments.autoRestore) {
      autoBlend = adjustments.autoRestore ? 0.78 : 0.45;
      const rHist = new Uint32Array(256);
      const gHist = new Uint32Array(256);
      const bHist = new Uint32Array(256);
      const total = dstW * dstH;
      const step = Math.max(1, Math.floor(total / 12000));
      let samples = 0;
      for (let i = 0; i < total; i += step) {
        const p = i * 4;
        rHist[dstPixels[p]]++;
        gHist[dstPixels[p + 1]]++;
        bHist[dstPixels[p + 2]]++;
        samples++;
      }
      const lowTarget = samples * (adjustments.autoRestore ? 0.015 : 0.01);
      const highTarget = samples * (adjustments.autoRestore ? 0.985 : 0.99);
      const findPct = (hist: Uint32Array, target: number) => {
        let acc = 0;
        for (let v = 0; v < 256; v++) {
          acc += hist[v];
          if (acc >= target) return v;
        }
        return 255;
      };
      rMin = findPct(rHist, lowTarget);
      const rMax = Math.max(rMin + 20, findPct(rHist, highTarget));
      rInv = 255 / (rMax - rMin);
      gMin = findPct(gHist, lowTarget);
      const gMax = Math.max(gMin + 20, findPct(gHist, highTarget));
      gInv = 255 / (gMax - gMin);
      bMin = findPct(bHist, lowTarget);
      const bMax = Math.max(bMin + 20, findPct(bHist, highTarget));
      bInv = 255 / (bMax - bMin);
    }
  }

  // User adjustment constants (fused into the same single pixel pass!)
  const bOff = hasAdj ? adjustments.brightness * 1.4 : 0;
  const cFactor = hasAdj ? Math.pow((adjustments.contrast + 100) / 100, 1.35) : 1;
  const sFactor = hasAdj ? 1 + adjustments.saturation / 100 : 1;
  const wShift = hasAdj ? adjustments.warmth * 0.75 : 0;
  const hasSatAdj = hasAdj && adjustments.saturation !== 0;

  const strength =
    filter === 'bw'
      ? Math.min(1, adjustments.shadowRemoval / 100)
      : filter === 'document'
        ? Math.max(0.55, adjustments.shadowRemoval / 100)
        : filter === 'shadowRemoval'
          ? Math.max(0.75, adjustments.shadowRemoval / 100)
          : filter === 'magicColor'
            ? Math.max(0.7, adjustments.shadowRemoval / 100)
            : 0;
  const invStrength = 1 - strength;
  const targetWhite = filter === 'shadowRemoval' ? 244 : filter === 'bw' ? 242 : 248;

  const syScale = (LUM_BH - 1) / dstH;

  // Step 3: Single fused pixel pass (shadow removal + filter + fine adjustments)
  const applyFusedPass =
    filter !== 'original' || hasAdj || adjustments.autoRestore;

  if (applyFusedPass) {
    for (let y = 0; y < dstH; y++) {
      let gRow0 = 0, gRow1 = 0, ty = 0, ty1 = 1;
      if (grid) {
        const fy = y * syScale;
        const y0 = fy | 0;
        const y1 = y0 + 1 < LUM_BH ? y0 + 1 : LUM_BH - 1;
        ty = fy - y0;
        ty1 = 1 - ty;
        gRow0 = y0 * LUM_BW;
        gRow1 = y1 * LUM_BW;
      }

      const dstRow = y * dstW * 4;
      for (let x = 0; x < dstW; x++) {
        const o = dstRow + x * 4;
        let r = dstPixels[o];
        let g = dstPixels[o + 1];
        let b = dstPixels[o + 2];

        // Shadow flattening inline from compact 24x24 grid
        if (grid && ix0 && ix1 && txLut) {
          const x0 = ix0[x];
          const x1 = ix1[x];
          const tx = txLut[x];
          const tx1 = 1 - tx;
          const top = grid[gRow0 + x0] * tx1 + grid[gRow0 + x1] * tx;
          const bot = grid[gRow1 + x0] * tx1 + grid[gRow1 + x1] * tx;
          const bg = top * ty1 + bot * ty;
          const gain = (targetWhite / bg) * strength + invStrength;
          r *= gain;
          g *= gain;
          b *= gain;
        }

        // Filter transform
        if (filter === 'document') {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (lum > 188) {
            r = 250;
            g = 250;
            b = 250;
          } else {
            const factor = lum > 1 ? ((lum - 148) * 1.48 + 158) / lum : 1;
            r *= factor;
            g *= factor;
            b *= factor;
          }
        } else if (filter === 'magicColor') {
          if (r > 255) r = 255;
          if (g > 255) g = 255;
          if (b > 255) b = 255;
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (lum > 198) {
            const k = ((lum - 198) / 57) * 0.85;
            r += (253 - r) * k;
            g += (253 - g) * k;
            b += (253 - b) * k;
          } else {
            r = (r - 128) * 1.24 + 124;
            g = (g - 128) * 1.24 + 124;
            b = (b - 128) * 1.24 + 124;
          }
          const nextLum = 0.299 * r + 0.587 * g + 0.114 * b;
          r = nextLum + (r - nextLum) * 1.28;
          g = nextLum + (g - nextLum) * 1.28;
          b = nextLum + (b - nextLum) * 1.28;
        } else if (filter === 'grayscale') {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const v = (lum - 128) * 1.15 + 128;
          r = v;
          g = v;
          b = v;
        } else if (filter === 'enhancedColor' || filter === 'color' || adjustments.autoRestore) {
          if (autoBlend > 0) {
            const invB = 1 - autoBlend;
            r = r * invB + (r - rMin) * rInv * autoBlend;
            g = g * invB + (g - gMin) * gInv * autoBlend;
            b = b * invB + (b - bMin) * bInv * autoBlend;
          }
          if (satBoost !== 1) {
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            r = lum + (r - lum) * satBoost;
            g = lum + (g - lum) * satBoost;
            b = lum + (b - lum) * satBoost;
          }
        }

        // Skip user fine adjustments for B&W until after thresholding
        if (hasAdj && filter !== 'bw') {
          r = (r - 128) * cFactor + 128 + bOff + wShift;
          g = (g - 128) * cFactor + 128 + bOff;
          b = (b - 128) * cFactor + 128 + bOff - wShift;
          if (hasSatAdj) {
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            r = lum + (r - lum) * sFactor;
            g = lum + (g - lum) * sFactor;
            b = lum + (b - lum) * sFactor;
          }
        }

        dstPixels[o] = clampByte(r);
        dstPixels[o + 1] = clampByte(g);
        dstPixels[o + 2] = clampByte(b);
      }
    }
  }

  // Step 4: Adaptive threshold for B&W mode
  if (filter === 'bw') {
    applyAdaptiveThreshold(dstPixels, dstW, dstH, 12);
    if (hasAdj) {
      for (let i = 0; i < dstW * dstH; i++) {
        const o = i * 4;
        const r = clampByte((dstPixels[o] - 128) * cFactor + 128 + bOff + wShift);
        const g = clampByte((dstPixels[o + 1] - 128) * cFactor + 128 + bOff);
        const b = clampByte((dstPixels[o + 2] - 128) * cFactor + 128 + bOff - wShift);
        dstPixels[o] = r;
        dstPixels[o + 1] = g;
        dstPixels[o + 2] = b;
      }
    }
  }

  // Step 5: Unsharp mask only when requested
  if (effectiveSharpness > 0) {
    applyUnsharpMask(dstPixels, dstW, dstH, effectiveSharpness);
  }
}
