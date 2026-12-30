import { ImageAdjustments, QuadPoints, ScanFilter } from '../types';
import {
  detectBookSpineFromPixels,
  detectDocumentEdgesFromPixels,
  warpAndFilterPixels,
} from './scanKernels';

export type ScanWorkerRequest =
  | {
      id: number;
      type: 'warpAndFilter';
      cacheKey?: string;
      srcBuffer?: ArrayBuffer;
      srcW: number;
      srcH: number;
      dstBuffer?: ArrayBuffer;
      dstW: number;
      dstH: number;
      quad: QuadPoints;
      filter: ScanFilter;
      adjustments: ImageAdjustments;
      alreadyCopied: boolean;
    }
  | {
      id: number;
      type: 'splitSpread';
      cacheKey?: string;
      srcBuffer?: ArrayBuffer;
      srcW: number;
      srcH: number;
      leftDstW: number;
      leftDstH: number;
      rightDstW: number;
      rightDstH: number;
      leftQuad: QuadPoints;
      rightQuad: QuadPoints;
      filter: ScanFilter;
      adjustments: ImageAdjustments;
    }
  | {
      id: number;
      type: 'detect';
      srcBuffer: ArrayBuffer;
      srcW: number;
      srcH: number;
      detectSpine: boolean;
    }
  | {
      id: number;
      type: 'evictCache';
    };

export type ScanWorkerResponse =
  | {
      id: number;
      ok: true;
      type: 'warpAndFilter';
      dstBuffer: ArrayBuffer;
      dstW: number;
      dstH: number;
    }
  | {
      id: number;
      ok: true;
      type: 'splitSpread';
      leftBuffer: ArrayBuffer;
      leftW: number;
      leftH: number;
      rightBuffer: ArrayBuffer;
      rightW: number;
      rightH: number;
    }
  | {
      id: number;
      ok: true;
      type: 'detect';
      corners: QuadPoints;
      spineX?: number;
    }
  | {
      id: number;
      ok: true;
      type: 'evictCache';
    }
  | {
      id: number;
      ok: false;
      code?: 'CACHE_MISS';
      error: string;
    };

const workerSelf = self as unknown as {
  onmessage: ((e: MessageEvent<ScanWorkerRequest>) => void) | null;
  postMessage: (msg: ScanWorkerResponse, transfer?: Transferable[]) => void;
};

// Keep at most one decoded source buffer cached so low-end devices never accumulate memory
let cachedKey: string | null = null;
let cachedSrc: Uint8ClampedArray | null = null;
let cachedW = 0;
let cachedH = 0;

function resolveSourcePixels(
  cacheKey: string | undefined,
  srcBuffer: ArrayBuffer | undefined,
  srcW: number,
  srcH: number
): { src: Uint8ClampedArray; w: number; h: number } | null {
  if (srcBuffer && srcBuffer.byteLength > 0) {
    const src = new Uint8ClampedArray(srcBuffer);
    if (cacheKey) {
      cachedKey = cacheKey;
      cachedSrc = src;
      cachedW = srcW;
      cachedH = srcH;
    }
    return { src, w: srcW, h: srcH };
  }
  if (cacheKey && cachedKey === cacheKey && cachedSrc) {
    return { src: cachedSrc, w: cachedW, h: cachedH };
  }
  return null;
}

workerSelf.onmessage = (e: MessageEvent<ScanWorkerRequest>) => {
  const msg = e.data;
  try {
    if (msg.type === 'evictCache') {
      cachedKey = null;
      cachedSrc = null;
      cachedW = 0;
      cachedH = 0;
      workerSelf.postMessage({ id: msg.id, ok: true, type: 'evictCache' });
      return;
    }

    if (msg.type === 'detect') {
      const data = new Uint8ClampedArray(msg.srcBuffer);
      const corners = detectDocumentEdgesFromPixels(data, msg.srcW, msg.srcH);
      const spineX = msg.detectSpine ? detectBookSpineFromPixels(data, msg.srcW, msg.srcH, corners) : undefined;
      workerSelf.postMessage({ id: msg.id, ok: true, type: 'detect', corners, spineX });
      return;
    }

    if (msg.type === 'warpAndFilter') {
      const dst = msg.dstBuffer
        ? new Uint8ClampedArray(msg.dstBuffer)
        : new Uint8ClampedArray(msg.dstW * msg.dstH * 4);

      if (msg.alreadyCopied) {
        // Caller already blitted the identity full-frame into dstBuffer
        warpAndFilterPixels(
          dst,
          msg.dstW,
          msg.dstH,
          dst,
          msg.dstW,
          msg.dstH,
          msg.quad,
          msg.filter,
          msg.adjustments,
          true
        );
      } else {
        const resolved = resolveSourcePixels(msg.cacheKey, msg.srcBuffer, msg.srcW, msg.srcH);
        if (!resolved) {
          workerSelf.postMessage({ id: msg.id, ok: false, code: 'CACHE_MISS', error: 'Source buffer not cached' });
          return;
        }
        warpAndFilterPixels(
          resolved.src,
          resolved.w,
          resolved.h,
          dst,
          msg.dstW,
          msg.dstH,
          msg.quad,
          msg.filter,
          msg.adjustments,
          false
        );
      }

      workerSelf.postMessage(
        { id: msg.id, ok: true, type: 'warpAndFilter', dstBuffer: dst.buffer, dstW: msg.dstW, dstH: msg.dstH },
        [dst.buffer]
      );
      return;
    }

    if (msg.type === 'splitSpread') {
      const resolved = resolveSourcePixels(msg.cacheKey, msg.srcBuffer, msg.srcW, msg.srcH);
      if (!resolved) {
        workerSelf.postMessage({ id: msg.id, ok: false, code: 'CACHE_MISS', error: 'Source buffer not cached' });
        return;
      }
      const leftDst = new Uint8ClampedArray(msg.leftDstW * msg.leftDstH * 4);
      const rightDst = new Uint8ClampedArray(msg.rightDstW * msg.rightDstH * 4);
      warpAndFilterPixels(
        resolved.src,
        resolved.w,
        resolved.h,
        leftDst,
        msg.leftDstW,
        msg.leftDstH,
        msg.leftQuad,
        msg.filter,
        msg.adjustments,
        false
      );
      warpAndFilterPixels(
        resolved.src,
        resolved.w,
        resolved.h,
        rightDst,
        msg.rightDstW,
        msg.rightDstH,
        msg.rightQuad,
        msg.filter,
        msg.adjustments,
        false
      );
      workerSelf.postMessage(
        {
          id: msg.id,
          ok: true,
          type: 'splitSpread',
          leftBuffer: leftDst.buffer,
          leftW: msg.leftDstW,
          leftH: msg.leftDstH,
          rightBuffer: rightDst.buffer,
          rightW: msg.rightDstW,
          rightH: msg.rightDstH,
        },
        [leftDst.buffer, rightDst.buffer]
      );
    }
  } catch (err) {
    workerSelf.postMessage({
      id: msg.id,
      ok: false,
      error: err instanceof Error ? err.message : 'Worker processing failed',
    });
  }
};
