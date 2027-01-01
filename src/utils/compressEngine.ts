import { PDFDocument } from 'pdf-lib';
import UPNG from 'upng-js';
import { openPdfJsDocumentWithCleanup, renderPdfPageToCanvas } from './pdfTools';
import { loadImageFromBlob } from './imageProcessor';

export type CompressFormat = 'pdf' | 'jpeg' | 'png' | 'webp';
export type CompressQualityPreset = 'low' | 'medium' | 'high';
export type CompressWarningCode =
  | 'target-unreachable'
  | 'already-under-target'
  | 'already-optimal'
  | 'text-rasterized'
  | 'png-quantized'
  | 'resized-to-fit'
  | 'webp-unsupported';

export interface CompressOptions {
  /** Target size in bytes. Omit or pass <= 0 for quality-only compression. */
  targetBytes?: number | null;
  /** 1..100 user quality slider */
  quality: number;
  /** Optional preset label associated with slider */
  preset?: CompressQualityPreset;
}

export interface CompressResult {
  blob: Blob;
  fileName: string;
  format: CompressFormat;
  originalSize: number;
  compressedSize: number;
  reductionPercent: number;
  targetBytes: number | null;
  targetReached: boolean;
  alreadyUnderTarget: boolean;
  alreadyOptimal: boolean;
  methodUsed:
    | 'lossless-structure'
    | 'adaptive-raster'
    | 'lossless-png'
    | 'quantized-png'
    | 'quality-jpeg'
    | 'quality-webp'
    | 'original-kept';
  qualityUsed?: number;
  scaleUsed?: number;
  resized?: boolean;
  width?: number;
  height?: number;
  pageCount?: number;
  warnings: CompressWarningCode[];
  durationMs: number;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const STRIPPABLE_PNG_CHUNKS = new Set(['tEXt', 'zTXt', 'iTXt', 'tIME', 'eXIf', 'pHYs']);

export const COMPRESS_PRESET_TARGETS = [
  { label: '100 KB', value: 100, unit: 'KB' as const, bytes: 100 * 1024 },
  { label: '200 KB', value: 200, unit: 'KB' as const, bytes: 200 * 1024 },
  { label: '500 KB', value: 500, unit: 'KB' as const, bytes: 500 * 1024 },
  { label: '1 MB', value: 1, unit: 'MB' as const, bytes: 1024 * 1024 },
  { label: '2 MB', value: 2, unit: 'MB' as const, bytes: 2 * 1024 * 1024 },
  { label: '5 MB', value: 5, unit: 'MB' as const, bytes: 5 * 1024 * 1024 },
];

export function qualityPresetToValue(preset: CompressQualityPreset): number {
  if (preset === 'low') return 42;
  if (preset === 'high') return 88;
  return 68;
}

export function parseTargetBytes(value: number, unit: 'KB' | 'MB'): number | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  const bytes = unit === 'MB' ? value * 1024 * 1024 : value * 1024;
  return Math.max(1024, Math.round(bytes));
}

export function computeReductionPercent(originalBytes: number, compressedBytes: number): number {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0) return 0;
  const pct = ((originalBytes - compressedBytes) / originalBytes) * 100;
  return Math.round(pct * 10) / 10;
}

export function detectCompressFileType(fileName: string, mimeType = ''): CompressFormat | null {
  const mime = mimeType.trim().toLowerCase().split(';')[0];
  const lower = fileName.trim().toLowerCase();

  if (mime === 'application/pdf' || lower.endsWith('.pdf')) return 'pdf';
  if (mime === 'image/jpeg' || mime === 'image/jpg' || lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
    return 'jpeg';
  }
  if (mime === 'image/png' || lower.endsWith('.png')) return 'png';
  if (mime === 'image/webp' || lower.endsWith('.webp')) return 'webp';
  return null;
}

function buildCompressedFileName(originalName: string, format: CompressFormat): string {
  const stem = originalName.replace(/\.[^.]+$/, '').trim() || 'file';
  const ext = format === 'jpeg' ? '.jpg' : `.${format}`;
  return `${stem}-compressed${ext}`;
}

function yieldToUi(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Losslessly strips non-essential PNG ancillary metadata chunks (text, EXIF, timestamps)
 * while strictly keeping image data, palette, transparency, and color profile chunks.
 */
export function stripPngMetadataChunks(input: Uint8Array): Uint8Array {
  if (input.length < 33) return input;
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    if (input[i] !== PNG_SIGNATURE[i]) return input;
  }

  const kept: Uint8Array[] = [input.subarray(0, 8)];
  let totalLen = 8;
  let offset = 8;

  while (offset + 12 <= input.length) {
    const view = new DataView(input.buffer, input.byteOffset + offset, 8);
    const dataLen = view.getUint32(0, false);
    const type = String.fromCharCode(
      input[offset + 4],
      input[offset + 5],
      input[offset + 6],
      input[offset + 7]
    );
    const chunkEnd = offset + 12 + dataLen;
    if (chunkEnd > input.length) return input;

    if (!STRIPPABLE_PNG_CHUNKS.has(type)) {
      const slice = input.subarray(offset, chunkEnd);
      kept.push(slice);
      totalLen += slice.length;
    }

    offset = chunkEnd;
    if (type === 'IEND') break;
  }

  if (totalLen >= input.length) return input;
  const out = new Uint8Array(totalLen);
  let cursor = 0;
  for (const part of kept) {
    out.set(part, cursor);
    cursor += part.length;
  }
  return out;
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error(`Encoding failed for ${mime}`))),
      mime,
      quality
    );
  });
}

function drawImageToCanvas(
  img: HTMLImageElement,
  width: number,
  height: number,
  fillWhite: boolean
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');
  if (fillWhite) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function compressLossyImage(
  blob: Blob,
  fileName: string,
  format: 'jpeg' | 'webp',
  options: CompressOptions,
  onProgress?: (pct: number) => void
): Promise<CompressResult> {
  const start = performance.now();
  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/webp';
  const originalSize = blob.size;
  const targetBytes = options.targetBytes && options.targetBytes > 0 ? options.targetBytes : null;
  const warnings: CompressWarningCode[] = [];

  onProgress?.(10);
  const img = await loadImageFromBlob(blob);
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;

  // Verify browser/WebView actually encodes requested format (important for WebP)
  const testCanvas = drawImageToCanvas(img, Math.min(16, origW), Math.min(16, origH), format === 'jpeg');
  const testBlob = await canvasToBlob(testCanvas, mime, 0.8);
  if (format === 'webp' && testBlob.type !== 'image/webp') {
    throw new Error('WEBP_UNSUPPORTED');
  }

  let alreadyUnderTarget = false;
  if (targetBytes && originalSize <= targetBytes) {
    alreadyUnderTarget = true;
    warnings.push('already-under-target');
  }

  const baseCanvas = drawImageToCanvas(img, origW, origH, format === 'jpeg');
  onProgress?.(25);

  let bestBlob: Blob | null = null;
  let bestQuality = Math.max(0.15, Math.min(0.95, options.quality / 100));
  let bestW = origW;
  let bestH = origH;
  let resized = false;

  if (!targetBytes || alreadyUnderTarget) {
    // Quality-slider compression
    bestBlob = await canvasToBlob(baseCanvas, mime, bestQuality);
    onProgress?.(85);
  } else {
    // Binary search quality at full original resolution first
    const minQ = 0.25;
    const maxQ = Math.min(0.94, Math.max(minQ + 0.05, options.quality / 100 + 0.12));
    let lo = minQ;
    let hi = maxQ;
    let bestUnder: { blob: Blob; q: number } | null = null;
    let smallestSeen: { blob: Blob; q: number } | null = null;

    for (let step = 0; step < 7; step++) {
      const mid = Math.round(((lo + hi) / 2) * 1000) / 1000;
      const candidate = await canvasToBlob(baseCanvas, mime, mid);
      await yieldToUi();

      if (!smallestSeen || candidate.size < smallestSeen.blob.size) {
        smallestSeen = { blob: candidate, q: mid };
      }
      if (candidate.size <= targetBytes) {
        if (!bestUnder || mid > bestUnder.q) {
          bestUnder = { blob: candidate, q: mid };
        }
        lo = mid;
      } else {
        hi = mid;
      }
      onProgress?.(25 + Math.round(((step + 1) / 7) * 45));
    }

    if (bestUnder) {
      bestBlob = bestUnder.blob;
      bestQuality = bestUnder.q;
    } else {
      // Full-res hit quality floor — gently scale down proportionally down to readable limit
      bestBlob = smallestSeen?.blob || (await canvasToBlob(baseCanvas, mime, minQ));
      bestQuality = smallestSeen?.q || minQ;

      const scaleFactors = [0.85, 0.72, 0.6, 0.48];
      const maxOrigDim = Math.max(origW, origH);
      for (let i = 0; i < scaleFactors.length; i++) {
        const s = scaleFactors[i];
        const nextW = Math.round(origW * s);
        const nextH = Math.round(origH * s);
        if (Math.max(nextW, nextH) < Math.min(maxOrigDim, 480)) break;

        const scaledCanvas = drawImageToCanvas(img, nextW, nextH, format === 'jpeg');
        const cLow = await canvasToBlob(scaledCanvas, mime, 0.52);
        await yieldToUi();

        if (cLow.size < bestBlob.size) {
          bestBlob = cLow;
          bestQuality = 0.52;
          bestW = nextW;
          bestH = nextH;
          resized = true;
        }
        if (cLow.size <= targetBytes) {
          // Try slightly higher quality at this scale for best visual fidelity
          const cBetter = await canvasToBlob(scaledCanvas, mime, 0.72);
          if (cBetter.size <= targetBytes) {
            bestBlob = cBetter;
            bestQuality = 0.72;
          }
          break;
        }
        onProgress?.(72 + Math.round(((i + 1) / scaleFactors.length) * 20));
      }
      if (resized) warnings.push('resized-to-fit');
    }
  }

  let methodUsed: CompressResult['methodUsed'] = format === 'jpeg' ? 'quality-jpeg' : 'quality-webp';
  let alreadyOptimal = false;
  if (!bestBlob || bestBlob.size >= originalSize) {
    bestBlob = blob.type === mime ? blob : new Blob([blob], { type: mime });
    bestW = origW;
    bestH = origH;
    resized = false;
    methodUsed = 'original-kept';
    alreadyOptimal = true;
    if (!alreadyUnderTarget) warnings.push('already-optimal');
  }

  const targetReached = targetBytes ? bestBlob.size <= targetBytes : true;
  if (targetBytes && !targetReached) {
    warnings.push('target-unreachable');
  }

  onProgress?.(100);
  return {
    blob: bestBlob,
    fileName: buildCompressedFileName(fileName, format),
    format,
    originalSize,
    compressedSize: bestBlob.size,
    reductionPercent: computeReductionPercent(originalSize, bestBlob.size),
    targetBytes,
    targetReached,
    alreadyUnderTarget,
    alreadyOptimal,
    methodUsed,
    qualityUsed: Math.round(bestQuality * 100),
    resized,
    width: bestW,
    height: bestH,
    warnings,
    durationMs: Math.round(performance.now() - start),
  };
}

async function compressPngImage(
  blob: Blob,
  fileName: string,
  options: CompressOptions,
  onProgress?: (pct: number) => void
): Promise<CompressResult> {
  const start = performance.now();
  const originalSize = blob.size;
  const targetBytes = options.targetBytes && options.targetBytes > 0 ? options.targetBytes : null;
  const warnings: CompressWarningCode[] = [];

  onProgress?.(10);
  const rawBytes = new Uint8Array(await blob.arrayBuffer());
  const stripped = stripPngMetadataChunks(rawBytes);

  let alreadyUnderTarget = false;
  if (targetBytes && originalSize <= targetBytes) {
    alreadyUnderTarget = true;
    warnings.push('already-under-target');
  }

  // Decode image for lossless UPNG / canvas comparison and optional palette quantization
  const img = await loadImageFromBlob(blob);
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;
  const canvas = drawImageToCanvas(img, origW, origH, false);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');
  const rgba = ctx.getImageData(0, 0, origW, origH).data;
  const rgbaBuffer = rgba.buffer.slice(rgba.byteOffset, rgba.byteOffset + rgba.byteLength) as ArrayBuffer;
  onProgress?.(30);

  // Pick smallest lossless representation first
  let bestBlob: Blob = new Blob([new Uint8Array(stripped)], { type: 'image/png' });
  let methodUsed: CompressResult['methodUsed'] = 'lossless-png';

  try {
    const upngLossless = UPNG.encode([rgbaBuffer], origW, origH, 0);
    if (upngLossless.byteLength > 0 && upngLossless.byteLength < bestBlob.size) {
      bestBlob = new Blob([upngLossless], { type: 'image/png' });
      methodUsed = 'lossless-png';
    }
  } catch {
    // Fallback to metadata-stripped PNG
  }
  onProgress?.(50);

  // Try canvas PNG re-encode if smaller
  try {
    const canvasPng = await canvasToBlob(canvas, 'image/png');
    if (canvasPng.size > 0 && canvasPng.size < bestBlob.size) {
      bestBlob = canvasPng;
      methodUsed = 'lossless-png';
    }
  } catch {
    // Ignore
  }

  const needsQuantization =
    (targetBytes !== null && bestBlob.size > targetBytes) ||
    (!targetBytes && options.quality < 80);

  if (needsQuantization) {
    const paletteSteps = targetBytes
      ? [256, 128, 64, 32]
      : options.quality <= 45
        ? [64]
        : [128];

    for (let i = 0; i < paletteSteps.length; i++) {
      const cnum = paletteSteps[i];
      try {
        await yieldToUi();
        const quantized = UPNG.encode([rgbaBuffer], origW, origH, cnum);
        if (quantized.byteLength > 0 && quantized.byteLength < bestBlob.size) {
          bestBlob = new Blob([quantized], { type: 'image/png' });
          methodUsed = 'quantized-png';
        }
        onProgress?.(55 + Math.round(((i + 1) / paletteSteps.length) * 35));
        if (targetBytes && bestBlob.size <= targetBytes) break;
      } catch {
        // Skip quantization failure and keep best lossless result
      }
    }
    if (methodUsed === 'quantized-png') {
      warnings.push('png-quantized');
    }
  }

  let alreadyOptimal = false;
  if (bestBlob.size >= originalSize) {
    bestBlob = blob.type === 'image/png' ? blob : new Blob([rawBytes], { type: 'image/png' });
    methodUsed = 'original-kept';
    alreadyOptimal = true;
    warnings.length = 0;
    if (alreadyUnderTarget) warnings.push('already-under-target');
    else warnings.push('already-optimal');
  }

  const targetReached = targetBytes ? bestBlob.size <= targetBytes : true;
  if (targetBytes && !targetReached) {
    warnings.push('target-unreachable');
  }

  onProgress?.(100);
  return {
    blob: bestBlob,
    fileName: buildCompressedFileName(fileName, 'png'),
    format: 'png',
    originalSize,
    compressedSize: bestBlob.size,
    reductionPercent: computeReductionPercent(originalSize, bestBlob.size),
    targetBytes,
    targetReached,
    alreadyUnderTarget,
    alreadyOptimal,
    methodUsed,
    width: origW,
    height: origH,
    warnings,
    durationMs: Math.round(performance.now() - start),
  };
}

async function compressPdfFile(
  blob: Blob,
  fileName: string,
  options: CompressOptions,
  onProgress?: (pct: number) => void
): Promise<CompressResult> {
  const start = performance.now();
  const originalSize = blob.size;
  const targetBytes = options.targetBytes && options.targetBytes > 0 ? options.targetBytes : null;
  const warnings: CompressWarningCode[] = [];

  onProgress?.(8);
  const srcBytes = new Uint8Array(await blob.arrayBuffer());

  // 1. Always try lossless structural optimization first (preserves vector text & links!)
  let losslessBlob: Blob | null = null;
  let pageCount: number | undefined;
  try {
    const srcDoc = await PDFDocument.load(srcBytes, { ignoreEncryption: true, throwOnInvalidObject: false });
    pageCount = srcDoc.getPageCount();
    const rebuilt = await PDFDocument.create({ updateMetadata: false });
    const copied = await rebuilt.copyPages(srcDoc, srcDoc.getPageIndices());
    copied.forEach((p) => rebuilt.addPage(p));
    if (srcDoc.getTitle()) rebuilt.setTitle(srcDoc.getTitle()!);
    if (srcDoc.getAuthor()) rebuilt.setAuthor(srcDoc.getAuthor()!);
    if (srcDoc.getSubject()) rebuilt.setSubject(srcDoc.getSubject()!);
    const outBytes = await rebuilt.save({ useObjectStreams: true, addDefaultPage: false });
    losslessBlob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
  } catch {
    // Fall through to pdf.js rasterize path
  }
  onProgress?.(20);

  let alreadyUnderTarget = false;
  if (targetBytes && originalSize <= targetBytes) {
    alreadyUnderTarget = true;
    warnings.push('already-under-target');
  }

  // If lossless structural pass already achieves the goal (or user chose High quality without stricter target)
  const wantLosslessOnly =
    (targetBytes && losslessBlob && losslessBlob.size <= targetBytes) ||
    (!targetBytes && options.quality >= 85 && losslessBlob);

  if (wantLosslessOnly && losslessBlob) {
    const useOriginal = losslessBlob.size >= originalSize;
    const chosen = useOriginal ? blob : losslessBlob;
    if (useOriginal && !alreadyUnderTarget) warnings.push('already-optimal');
    onProgress?.(100);
    return {
      blob: chosen,
      fileName: buildCompressedFileName(fileName, 'pdf'),
      format: 'pdf',
      originalSize,
      compressedSize: chosen.size,
      reductionPercent: computeReductionPercent(originalSize, chosen.size),
      targetBytes,
      targetReached: targetBytes ? chosen.size <= targetBytes : true,
      alreadyUnderTarget,
      alreadyOptimal: useOriginal,
      methodUsed: useOriginal ? 'original-kept' : 'lossless-structure',
      pageCount,
      warnings,
      durationMs: Math.round(performance.now() - start),
    };
  }

  // 2. Adaptive raster optimization (preserves exact page dimensions & orientation)
  const { doc: pdfJs, destroy } = await openPdfJsDocumentWithCleanup(srcBytes);
  try {
  pageCount = pdfJs.numPages;

  const renderCandidate = async (
    scale: number,
    quality: number,
    rangeStart: number,
    rangeSpan: number
  ): Promise<Blob> => {
    const out = await PDFDocument.create();
    for (let i = 1; i <= pdfJs.numPages; i++) {
      const origPage = await pdfJs.getPage(i);
      const baseVp = origPage.getViewport({ scale: 1 });
      const canvas = await renderPdfPageToCanvas(pdfJs, i, scale, false);
      const jpgBlob = await canvasToBlob(canvas, 'image/jpeg', quality);
      const jpg = await out.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
      const page = out.addPage([baseVp.width, baseVp.height]);
      page.drawImage(jpg, { x: 0, y: 0, width: baseVp.width, height: baseVp.height });
      onProgress?.(Math.min(98, rangeStart + Math.round((i / pdfJs.numPages) * rangeSpan)));
      await yieldToUi();
    }
    const bytes = await out.save({ useObjectStreams: true, addDefaultPage: false });
    return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  };

  let bestBlob: Blob = losslessBlob && losslessBlob.size < originalSize ? losslessBlob : blob;
  let methodUsed: CompressResult['methodUsed'] =
    losslessBlob && losslessBlob.size < originalSize ? 'lossless-structure' : 'original-kept';
  let qualityUsed: number | undefined;
  let scaleUsed: number | undefined;

  if (!targetBytes || alreadyUnderTarget) {
    // Slider-based compression
    const q = Math.max(0.32, Math.min(0.92, options.quality / 100));
    const scale = options.quality <= 45 ? 1.0 : options.quality >= 80 ? 1.5 : 1.25;
    const candidate = await renderCandidate(scale, q, 22, 74);
    if (candidate.size < bestBlob.size) {
      bestBlob = candidate;
      methodUsed = 'adaptive-raster';
      qualityUsed = Math.round(q * 100);
      scaleUsed = scale;
      warnings.push('text-rasterized');
    }
  } else {
    // Stepped target-size search keeping readability above safe floor
    const candidates: Array<{ scale: number; quality: number }> = [
      { scale: 1.4, quality: 0.78 },
      { scale: 1.2, quality: 0.62 },
      { scale: 1.0, quality: 0.48 },
      { scale: 0.82, quality: 0.36 },
    ];
    const slice = 74 / candidates.length;
    for (let i = 0; i < candidates.length; i++) {
      const cfg = candidates[i];
      const candidate = await renderCandidate(cfg.scale, cfg.quality, 22 + Math.round(i * slice), Math.round(slice));
      if (candidate.size < bestBlob.size) {
        bestBlob = candidate;
        methodUsed = 'adaptive-raster';
        qualityUsed = Math.round(cfg.quality * 100);
        scaleUsed = cfg.scale;
      }
      if (candidate.size <= targetBytes) break;
    }
    if (methodUsed === 'adaptive-raster') {
      warnings.push('text-rasterized');
    }
  }

  let alreadyOptimal = false;
  if (bestBlob.size >= originalSize) {
    bestBlob = blob;
    methodUsed = 'original-kept';
    alreadyOptimal = true;
    warnings.length = 0;
    if (alreadyUnderTarget) warnings.push('already-under-target');
    else warnings.push('already-optimal');
  }

  const targetReached = targetBytes ? bestBlob.size <= targetBytes : true;
  if (targetBytes && !targetReached) {
    warnings.push('target-unreachable');
  }

  onProgress?.(100);
  return {
    blob: bestBlob,
    fileName: buildCompressedFileName(fileName, 'pdf'),
    format: 'pdf',
    originalSize,
    compressedSize: bestBlob.size,
    reductionPercent: computeReductionPercent(originalSize, bestBlob.size),
    targetBytes,
    targetReached,
    alreadyUnderTarget,
    alreadyOptimal,
    methodUsed,
    qualityUsed,
    scaleUsed,
    pageCount,
    warnings,
    durationMs: Math.round(performance.now() - start),
  };
  } finally {
    await destroy();
  }
}

export async function compressFile(
  blob: Blob,
  fileName: string,
  options: CompressOptions,
  onProgress?: (pct: number) => void
): Promise<CompressResult> {
  if (!blob || blob.size === 0) {
    throw new Error('The selected file is empty.');
  }
  const format = detectCompressFileType(fileName, blob.type);
  if (!format) {
    throw new Error('Unsupported file type. Please choose a PDF, JPG, PNG, or WebP file.');
  }

  if (format === 'pdf') return compressPdfFile(blob, fileName, options, onProgress);
  if (format === 'png') return compressPngImage(blob, fileName, options, onProgress);
  return compressLossyImage(blob, fileName, format, options, onProgress);
}
