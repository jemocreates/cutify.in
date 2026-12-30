import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  ExportOptions,
  ImageAdjustments,
  QuadPoints,
  ScanFilter,
} from '../types';
import {
  FULL_FRAME_QUAD,
  estimateOutputSize,
} from './geometry';
import { getResolutionMaxDimension } from './helpers';
import {
  computeFrameSignature,
  detectBookSpineFromPixels,
  detectDocumentEdgesFromPixels,
  frameSignatureDiff,
  warpAndFilterPixels,
} from './scanKernels';
import type { ScanWorkerRequest, ScanWorkerResponse } from './scanWorker';

export { computeFrameSignature, frameSignatureDiff };

export const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  sharpness: 0,
  warmth: 0,
  shadowRemoval: 35,
  autoRestore: false,
  dewarpStrength: 0,
};

type ImageDrawable = HTMLImageElement | HTMLCanvasElement;

export interface ProcessImageOptions {
  cacheKey?: string;
}

function getSourceDimensions(source: ImageDrawable): { w: number; h: number } {
  if (typeof HTMLImageElement !== 'undefined' && source instanceof HTMLImageElement) {
    return { w: source.naturalWidth || source.width, h: source.naturalHeight || source.height };
  }
  return { w: source.width, h: source.height };
}

function isNearFullFrameQuad(quad: QuadPoints, eps = 0.004): boolean {
  return (
    Math.abs(quad[0].x) <= eps &&
    Math.abs(quad[0].y) <= eps &&
    Math.abs(quad[1].x - 1) <= eps &&
    Math.abs(quad[1].y) <= eps &&
    Math.abs(quad[2].x - 1) <= eps &&
    Math.abs(quad[2].y - 1) <= eps &&
    Math.abs(quad[3].x) <= eps &&
    Math.abs(quad[3].y - 1) <= eps
  );
}

function hasColorAdjustments(adj: ImageAdjustments): boolean {
  return (
    adj.brightness !== 0 ||
    adj.contrast !== 0 ||
    adj.saturation !== 0 ||
    adj.warmth !== 0
  );
}

function getEffectiveSharpness(filter: ScanFilter, adj: ImageAdjustments): number {
  return Math.max(
    adj.sharpness,
    adj.autoRestore ? 28 : filter === 'magicColor' ? 24 : filter === 'enhancedColor' ? 18 : 0
  );
}

// ---------- Singleton Web Worker bridge with graceful main-thread fallback ----------

let scanWorker: Worker | null = null;
let workerFailed = false;
let workerMsgId = 1;
let workerCachedKey: string | null = null;
const pendingWorkerJobs = new Map<
  number,
  { resolve: (res: ScanWorkerResponse) => void; reject: (err: Error) => void }
>();

function getScanWorker(): Worker | null {
  if (workerFailed || typeof Worker === 'undefined') return null;
  if (scanWorker) return scanWorker;
  try {
    const worker = new Worker(new URL('./scanWorker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<ScanWorkerResponse>) => {
      const msg = e.data;
      const entry = pendingWorkerJobs.get(msg.id);
      if (!entry) return;
      pendingWorkerJobs.delete(msg.id);
      entry.resolve(msg);
    };
    worker.onerror = (err) => {
      console.warn('Scan worker error, falling back to main thread:', err.message);
      workerFailed = true;
      workerCachedKey = null;
      const rejection = new Error(err.message || 'Scan worker crashed');
      pendingWorkerJobs.forEach(({ reject }) => reject(rejection));
      pendingWorkerJobs.clear();
      try {
        worker.terminate();
      } catch {
        // ignore terminate error
      }
      scanWorker = null;
    };
    scanWorker = worker;
    return scanWorker;
  } catch {
    workerFailed = true;
    return null;
  }
}

export function isScanWorkerAvailable(): boolean {
  return getScanWorker() !== null;
}

function sendWorkerMessage(
  msg: ScanWorkerRequest,
  transfer: Transferable[] = []
): Promise<ScanWorkerResponse> {
  const worker = getScanWorker();
  if (!worker) return Promise.reject(new Error('Worker unavailable'));
  return new Promise<ScanWorkerResponse>((resolve, reject) => {
    pendingWorkerJobs.set(msg.id, { resolve, reject });
    try {
      worker.postMessage(msg, transfer);
    } catch (err) {
      pendingWorkerJobs.delete(msg.id);
      reject(err instanceof Error ? err : new Error('Worker postMessage failed'));
    }
  });
}

export function evictScanWorkerCache(): void {
  workerCachedKey = null;
  const worker = scanWorker;
  if (!worker) return;
  const id = workerMsgId++;
  worker.postMessage({ id, type: 'evictCache' } as ScanWorkerRequest);
}

// Reusable probe canvas for fast downsampled edge/spine detection
let sharedProbeCanvas: HTMLCanvasElement | null = null;
function getProbeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (!sharedProbeCanvas) sharedProbeCanvas = document.createElement('canvas');
  if (sharedProbeCanvas.width !== w) sharedProbeCanvas.width = w;
  if (sharedProbeCanvas.height !== h) sharedProbeCanvas.height = h;
  const ctx = sharedProbeCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  return { canvas: sharedProbeCanvas, ctx };
}

function rotateCanvas(
  source: HTMLCanvasElement,
  rotation: 0 | 90 | 180 | 270
): HTMLCanvasElement {
  if (rotation === 0) return source;
  const rotCanvas = document.createElement('canvas');
  const swap = rotation === 90 || rotation === 270;
  rotCanvas.width = swap ? source.height : source.width;
  rotCanvas.height = swap ? source.width : source.height;
  const rCtx = rotCanvas.getContext('2d');
  if (!rCtx) return source;
  rCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
  rCtx.rotate((rotation * Math.PI) / 180);
  rCtx.drawImage(source, -source.width / 2, -source.height / 2);
  return rotCanvas;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: 'image/jpeg' | 'image/png',
  quality: number
): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode processed image'))),
      mimeType,
      mimeType === 'image/jpeg' ? quality : undefined
    );
  });
}

function bufferToCanvas(buffer: ArrayBuffer, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  const imgData = new ImageData(new Uint8ClampedArray(buffer), width, height);
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function readSourcePixels(source: ImageDrawable, srcW: number, srcH: number): ArrayBuffer {
  const canvas = document.createElement('canvas');
  canvas.width = srcW;
  canvas.height = srcH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.drawImage(source, 0, 0, srcW, srcH);
  return ctx.getImageData(0, 0, srcW, srcH).data.buffer as ArrayBuffer;
}

// ---------- Public API ----------

export function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode image'));
    };
    img.src = url;
  });
}

/**
 * Fast document corner detection reusing a single probe canvas and zero-allocation BFS kernel.
 */
export function detectDocumentEdgesFast(source: ImageDrawable, maxSide = 240): QuadPoints {
  const { w: srcW, h: srcH } = getSourceDimensions(source);
  if (srcW < 8 || srcH < 8) return FULL_FRAME_QUAD;
  const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
  const w = Math.max(32, Math.round(srcW * scale));
  const h = Math.max(32, Math.round(srcH * scale));
  const probe = getProbeCanvas(w, h);
  if (!probe) return FULL_FRAME_QUAD;
  probe.ctx.drawImage(source, 0, 0, w, h);
  const { data } = probe.ctx.getImageData(0, 0, w, h);
  return detectDocumentEdgesFromPixels(data, w, h);
}

/**
 * Detects both document corners and (optionally) open-book center spine
 * from a single downsampled canvas read.
 */
export function detectEdgesAndSpine(
  source: ImageDrawable,
  isBook: boolean,
  skipEdgeDetection = false
): { corners: QuadPoints; spineX?: number } {
  const { w: srcW, h: srcH } = getSourceDimensions(source);
  if (srcW < 8 || srcH < 8) {
    return { corners: FULL_FRAME_QUAD, spineX: isBook ? 0.5 : undefined };
  }
  const maxSide = isBook ? 260 : 240;
  const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
  const w = Math.max(32, Math.round(srcW * scale));
  const h = Math.max(32, Math.round(srcH * scale));
  const probe = getProbeCanvas(w, h);
  if (!probe) return { corners: FULL_FRAME_QUAD, spineX: isBook ? 0.5 : undefined };
  probe.ctx.drawImage(source, 0, 0, w, h);
  const { data } = probe.ctx.getImageData(0, 0, w, h);
  const corners = skipEdgeDetection
    ? ([
        { x: 0.03, y: 0.03 },
        { x: 0.97, y: 0.03 },
        { x: 0.97, y: 0.97 },
        { x: 0.03, y: 0.97 },
      ] as QuadPoints)
    : detectDocumentEdgesFromPixels(data, w, h);
  const spineX = isBook ? detectBookSpineFromPixels(data, w, h, corners) : undefined;
  return { corners, spineX };
}

export function detectDocumentEdges(img: HTMLImageElement): QuadPoints {
  return detectDocumentEdgesFast(img, 240);
}

export function detectBookSpine(img: HTMLImageElement, quad: QuadPoints): number {
  const { w: srcW, h: srcH } = getSourceDimensions(img);
  const maxSide = 260;
  const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
  const w = Math.max(64, Math.round(srcW * scale));
  const h = Math.max(64, Math.round(srcH * scale));
  const probe = getProbeCanvas(w, h);
  if (!probe) return 0.5;
  probe.ctx.drawImage(img, 0, 0, w, h);
  const { data } = probe.ctx.getImageData(0, 0, w, h);
  return detectBookSpineFromPixels(data, w, h, quad);
}

/**
 * Fast-path rotation directly on an already-processed image blob (~5-12ms).
 * Avoids re-running homography warp, shadow flattening, and enhancement filters.
 */
export async function rotateImageBlob(
  blob: Blob,
  deltaDegrees: 90 | 180 | 270,
  mimeType: 'image/jpeg' | 'image/png' = 'image/jpeg',
  quality = 0.92
): Promise<{ blob: Blob; width: number; height: number }> {
  const img = await loadImageFromBlob(blob);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const swap = deltaDegrees === 90 || deltaDegrees === 270;
  const canvas = document.createElement('canvas');
  canvas.width = swap ? h : w;
  canvas.height = swap ? w : h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((deltaDegrees * Math.PI) / 180);
  ctx.drawImage(img, -w / 2, -h / 2);
  const outBlob = await canvasToBlob(canvas, mimeType, quality);
  return { blob: outBlob, width: canvas.width, height: canvas.height };
}

/**
 * Processes an already-decoded HTMLImageElement or HTMLCanvasElement directly,
 * using the singleton Web Worker with single-entry source pixel caching when available.
 */
export async function processScanImageFromSource(
  source: ImageDrawable,
  quad: QuadPoints,
  rotation: 0 | 90 | 180 | 270,
  filter: ScanFilter,
  adjustments: ImageAdjustments,
  maxDimension = 1800,
  mimeType: 'image/jpeg' | 'image/png' = 'image/jpeg',
  quality = 0.9,
  options?: ProcessImageOptions
): Promise<{ blob: Blob; width: number; height: number }> {
  const { w: srcW, h: srcH } = getSourceDimensions(source);
  const { width: dstW, height: dstH } = estimateOutputSize(quad, srcW, srcH, maxDimension);
  const isIdentity = isNearFullFrameQuad(quad) && adjustments.dewarpStrength === 0;
  const needsPixels =
    filter !== 'original' ||
    adjustments.autoRestore ||
    hasColorAdjustments(adjustments) ||
    getEffectiveSharpness(filter, adjustments) > 0;

  // Instant hardware-accelerated path when no pixel filter/warp is needed
  if (isIdentity && !needsPixels) {
    const dstCanvas = document.createElement('canvas');
    dstCanvas.width = dstW;
    dstCanvas.height = dstH;
    const dstCtx = dstCanvas.getContext('2d');
    if (!dstCtx) throw new Error('Canvas unavailable');
    dstCtx.drawImage(source, 0, 0, dstW, dstH);
    const finalCanvas = rotateCanvas(dstCanvas, rotation);
    const blob = await canvasToBlob(finalCanvas, mimeType, quality);
    return { blob, width: finalCanvas.width, height: finalCanvas.height };
  }

  const cacheKey = options?.cacheKey;

  // Worker path (non-blocking UI + zero redundant copies when cacheKey hits)
  if (getScanWorker()) {
    try {
      let res: ScanWorkerResponse;
      if (isIdentity) {
        const dstCanvas = document.createElement('canvas');
        dstCanvas.width = dstW;
        dstCanvas.height = dstH;
        const dstCtx = dstCanvas.getContext('2d', { willReadFrequently: true });
        if (!dstCtx) throw new Error('Canvas unavailable');
        dstCtx.drawImage(source, 0, 0, dstW, dstH);
        const dstData = dstCtx.getImageData(0, 0, dstW, dstH).data;
        const id = workerMsgId++;
        res = await sendWorkerMessage(
          {
            id,
            type: 'warpAndFilter',
            dstBuffer: dstData.buffer,
            srcW: dstW,
            srcH: dstH,
            dstW,
            dstH,
            quad,
            filter,
            adjustments,
            alreadyCopied: true,
          },
          [dstData.buffer]
        );
      } else {
        const useCached = Boolean(cacheKey && workerCachedKey === cacheKey);
        const id = workerMsgId++;
        if (useCached) {
          res = await sendWorkerMessage({
            id,
            type: 'warpAndFilter',
            cacheKey,
            srcW,
            srcH,
            dstW,
            dstH,
            quad,
            filter,
            adjustments,
            alreadyCopied: false,
          });
          if (!res.ok && res.code === 'CACHE_MISS') {
            workerCachedKey = null;
            const srcBuffer = readSourcePixels(source, srcW, srcH);
            const retryId = workerMsgId++;
            res = await sendWorkerMessage(
              {
                id: retryId,
                type: 'warpAndFilter',
                cacheKey,
                srcBuffer,
                srcW,
                srcH,
                dstW,
                dstH,
                quad,
                filter,
                adjustments,
                alreadyCopied: false,
              },
              [srcBuffer]
            );
            if (res.ok && cacheKey) workerCachedKey = cacheKey;
          }
        } else {
          const srcBuffer = readSourcePixels(source, srcW, srcH);
          res = await sendWorkerMessage(
            {
              id,
              type: 'warpAndFilter',
              cacheKey,
              srcBuffer,
              srcW,
              srcH,
              dstW,
              dstH,
              quad,
              filter,
              adjustments,
              alreadyCopied: false,
            },
            [srcBuffer]
          );
          if (res.ok && cacheKey) workerCachedKey = cacheKey;
        }
      }

      if (res.ok && res.type === 'warpAndFilter') {
        const dstCanvas = bufferToCanvas(res.dstBuffer, res.dstW, res.dstH);
        const finalCanvas = rotateCanvas(dstCanvas, rotation);
        const blob = await canvasToBlob(finalCanvas, mimeType, quality);
        return { blob, width: finalCanvas.width, height: finalCanvas.height };
      }
    } catch (err) {
      console.warn('Worker warpAndFilter failed, using main thread:', err);
    }
  }

  // Main-thread fallback (still uses optimized zero-allocation kernels)
  const dstCanvas = document.createElement('canvas');
  dstCanvas.width = dstW;
  dstCanvas.height = dstH;
  const dstCtx = dstCanvas.getContext('2d', { willReadFrequently: true });
  if (!dstCtx) throw new Error('Canvas unavailable');

  if (isIdentity) {
    dstCtx.drawImage(source, 0, 0, dstW, dstH);
    const dstImgData = dstCtx.getImageData(0, 0, dstW, dstH);
    warpAndFilterPixels(
      dstImgData.data,
      dstW,
      dstH,
      dstImgData.data,
      dstW,
      dstH,
      quad,
      filter,
      adjustments,
      true
    );
    dstCtx.putImageData(dstImgData, 0, 0);
  } else {
    const sp = new Uint8ClampedArray(readSourcePixels(source, srcW, srcH));
    const dstImgData = dstCtx.createImageData(dstW, dstH);
    warpAndFilterPixels(sp, srcW, srcH, dstImgData.data, dstW, dstH, quad, filter, adjustments, false);
    dstCtx.putImageData(dstImgData, 0, 0);
  }

  const finalCanvas = rotateCanvas(dstCanvas, rotation);
  const blob = await canvasToBlob(finalCanvas, mimeType, quality);
  return { blob, width: finalCanvas.width, height: finalCanvas.height };
}

/**
 * Splits a two-page book spread into left & right processed images while
 * decoding the source image only ONCE.
 */
export async function processSplitSpreadFromBlob(
  sourceBlob: Blob,
  leftQuad: QuadPoints,
  rightQuad: QuadPoints,
  rotation: 0 | 90 | 180 | 270,
  filter: ScanFilter,
  adjustments: ImageAdjustments,
  maxDimension = 1700,
  options?: ProcessImageOptions
): Promise<{
  left: { blob: Blob; width: number; height: number };
  right: { blob: Blob; width: number; height: number };
}> {
  const img = await loadImageFromBlob(sourceBlob);
  const { w: srcW, h: srcH } = getSourceDimensions(img);
  const { width: leftDstW, height: leftDstH } = estimateOutputSize(leftQuad, srcW, srcH, maxDimension);
  const { width: rightDstW, height: rightDstH } = estimateOutputSize(rightQuad, srcW, srcH, maxDimension);
  const cacheKey = options?.cacheKey;

  if (getScanWorker()) {
    try {
      const useCached = Boolean(cacheKey && workerCachedKey === cacheKey);
      let res: ScanWorkerResponse;
      if (useCached) {
        const id = workerMsgId++;
        res = await sendWorkerMessage({
          id,
          type: 'splitSpread',
          cacheKey,
          srcW,
          srcH,
          leftDstW,
          leftDstH,
          rightDstW,
          rightDstH,
          leftQuad,
          rightQuad,
          filter,
          adjustments,
        });
        if (!res.ok && res.code === 'CACHE_MISS') {
          workerCachedKey = null;
          const srcBuffer = readSourcePixels(img, srcW, srcH);
          const retryId = workerMsgId++;
          res = await sendWorkerMessage(
            {
              id: retryId,
              type: 'splitSpread',
              cacheKey,
              srcBuffer,
              srcW,
              srcH,
              leftDstW,
              leftDstH,
              rightDstW,
              rightDstH,
              leftQuad,
              rightQuad,
              filter,
              adjustments,
            },
            [srcBuffer]
          );
          if (res.ok && cacheKey) workerCachedKey = cacheKey;
        }
      } else {
        const srcBuffer = readSourcePixels(img, srcW, srcH);
        const id = workerMsgId++;
        res = await sendWorkerMessage(
          {
            id,
            type: 'splitSpread',
            cacheKey,
            srcBuffer,
            srcW,
            srcH,
            leftDstW,
            leftDstH,
            rightDstW,
            rightDstH,
            leftQuad,
            rightQuad,
            filter,
            adjustments,
          },
          [srcBuffer]
        );
        if (res.ok && cacheKey) workerCachedKey = cacheKey;
      }

      if (res.ok && res.type === 'splitSpread') {
        const leftCanvas = rotateCanvas(bufferToCanvas(res.leftBuffer, res.leftW, res.leftH), rotation);
        const rightCanvas = rotateCanvas(bufferToCanvas(res.rightBuffer, res.rightW, res.rightH), rotation);
        const [leftBlob, rightBlob] = await Promise.all([
          canvasToBlob(leftCanvas, 'image/jpeg', 0.92),
          canvasToBlob(rightCanvas, 'image/jpeg', 0.92),
        ]);
        return {
          left: { blob: leftBlob, width: leftCanvas.width, height: leftCanvas.height },
          right: { blob: rightBlob, width: rightCanvas.width, height: rightCanvas.height },
        };
      }
    } catch (err) {
      console.warn('Worker splitSpread failed, using main thread:', err);
    }
  }

  // Single-decode main-thread fallback
  const sp = new Uint8ClampedArray(readSourcePixels(img, srcW, srcH));
  const leftCanvas = document.createElement('canvas');
  leftCanvas.width = leftDstW;
  leftCanvas.height = leftDstH;
  const lCtx = leftCanvas.getContext('2d', { willReadFrequently: true });
  const rightCanvas = document.createElement('canvas');
  rightCanvas.width = rightDstW;
  rightCanvas.height = rightDstH;
  const rCtx = rightCanvas.getContext('2d', { willReadFrequently: true });
  if (!lCtx || !rCtx) throw new Error('Canvas unavailable');

  const lData = lCtx.createImageData(leftDstW, leftDstH);
  warpAndFilterPixels(sp, srcW, srcH, lData.data, leftDstW, leftDstH, leftQuad, filter, adjustments, false);
  lCtx.putImageData(lData, 0, 0);

  const rData = rCtx.createImageData(rightDstW, rightDstH);
  warpAndFilterPixels(sp, srcW, srcH, rData.data, rightDstW, rightDstH, rightQuad, filter, adjustments, false);
  rCtx.putImageData(rData, 0, 0);

  const finalLeft = rotateCanvas(leftCanvas, rotation);
  const finalRight = rotateCanvas(rightCanvas, rotation);
  const [leftBlob, rightBlob] = await Promise.all([
    canvasToBlob(finalLeft, 'image/jpeg', 0.92),
    canvasToBlob(finalRight, 'image/jpeg', 0.92),
  ]);
  return {
    left: { blob: leftBlob, width: finalLeft.width, height: finalLeft.height },
    right: { blob: rightBlob, width: finalRight.width, height: finalRight.height },
  };
}

/**
 * Warps an image blob to a crisp rectangle via inverse projective homography,
 * applies optional curved-page flattening, shadow removal, filters, and
 * restoration adjustments, and rotates to target angle.
 */
export async function processScanImage(
  sourceBlob: Blob,
  quad: QuadPoints,
  rotation: 0 | 90 | 180 | 270,
  filter: ScanFilter,
  adjustments: ImageAdjustments,
  maxDimension = 1800,
  mimeType: 'image/jpeg' | 'image/png' = 'image/jpeg',
  quality = 0.9,
  options?: ProcessImageOptions
): Promise<{ blob: Blob; width: number; height: number }> {
  const img = await loadImageFromBlob(sourceBlob);
  return processScanImageFromSource(
    img,
    quad,
    rotation,
    filter,
    adjustments,
    maxDimension,
    mimeType,
    quality,
    options
  );
}

/**
 * Exports processed image blobs into a multi-page PDF with configurable
 * page size, orientation, compression quality, and optional invisible OCR text layer.
 */
export async function exportImagesToPdf(
  items: { blob: Blob; ocrText?: string }[],
  options: Pick<ExportOptions, 'pageSize' | 'orientation' | 'quality' | 'searchableOcr'> &
    Partial<Pick<ExportOptions, 'resolution'>>
): Promise<Blob> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setCreator('Cutify');
  pdfDoc.setProducer('Cutify Offline Engine');
  const font = options.searchableOcr ? await pdfDoc.embedFont(StandardFonts.Helvetica) : null;
  const maxDim = getResolutionMaxDimension(options.resolution ?? 'medium');

  const PAGE_SIZES: Record<'a4' | 'letter' | 'legal', [number, number]> = {
    a4: [595.28, 841.89],
    letter: [612, 792],
    legal: [612, 1008],
  };

  for (const item of items) {
    const img = await loadImageFromBlob(item.blob);
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;

    let jpgBytes: Uint8Array;
    if (item.blob.type === 'image/jpeg' && Math.max(natW, natH) <= maxDim && options.quality >= 92) {
      // Avoid lossy double-compression when already a JPEG within target resolution
      jpgBytes = new Uint8Array(await item.blob.arrayBuffer());
    } else {
      const resizeScale = Math.min(1, maxDim / Math.max(natW, natH));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(natW * resizeScale));
      canvas.height = Math.max(1, Math.round(natH * resizeScale));
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const jpgBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('JPEG encode failed'))),
          'image/jpeg',
          Math.max(0.4, Math.min(1, options.quality / 100))
        );
      });
      jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    }

    const embedded = await pdfDoc.embedJpg(jpgBytes);

    let pw = embedded.width;
    let ph = embedded.height;

    if (options.pageSize !== 'fit') {
      const [baseW, baseH] = PAGE_SIZES[options.pageSize];
      const isLandscapeImg = embedded.width > embedded.height;
      const useLandscape =
        options.orientation === 'landscape' ||
        (options.orientation === 'auto' && isLandscapeImg);
      pw = useLandscape ? Math.max(baseW, baseH) : Math.min(baseW, baseH);
      ph = useLandscape ? Math.min(baseW, baseH) : Math.max(baseW, baseH);
    }

    const page = pdfDoc.addPage([pw, ph]);
    const margin = options.pageSize === 'fit' ? 0 : 18;
    const maxW = pw - margin * 2;
    const maxH = ph - margin * 2;
    const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
    const drawW = embedded.width * scale;
    const drawH = embedded.height * scale;
    const dx = (pw - drawW) / 2;
    const dy = (ph - drawH) / 2;

    page.drawImage(embedded, { x: dx, y: dy, width: drawW, height: drawH });

    if (options.searchableOcr && font && item.ocrText?.trim()) {
      const cleanText = item.ocrText
        .replace(/[^\x20-\x7E\n]/g, ' ')
        .trim()
        .slice(0, 6000);
      if (cleanText) {
        page.drawText(cleanText, {
          x: dx + 8,
          y: ph - 24,
          size: 8,
          font,
          color: rgb(0, 0, 0),
          opacity: 0.01,
          maxWidth: Math.max(60, drawW - 16),
          lineHeight: 10,
        });
      }
    }
  }

  const outBytes = await pdfDoc.save();
  return new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
}
