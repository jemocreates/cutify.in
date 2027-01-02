import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import { PdfToolDefinition } from '../types';
import { loadImageFromBlob } from './imageProcessor';

function pdfBytesToBlob(bytes: Uint8Array): Blob {
  return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
}

// Configure pdf.js worker cleanly for Vite bundling
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export const PDF_TOOLS: PdfToolDefinition[] = [
  // Editing & Organization
  { id: 'merge', category: 'editing', icon: 'Layers', availability: 'offline', tier: 'essential' },
  { id: 'split', category: 'editing', icon: 'Scissors', availability: 'offline', tier: 'essential' },
  { id: 'organize-pages', category: 'editing', icon: 'ArrowUpDown', availability: 'offline', tier: 'essential' },
  { id: 'signature', category: 'editing', icon: 'PenTool', availability: 'offline', tier: 'essential' },
  { id: 'page-numbers', category: 'editing', icon: 'Hash', availability: 'offline', tier: 'essential' },
  { id: 'watermark', category: 'editing', icon: 'Stamp', availability: 'offline', tier: 'advanced' },
  { id: 'pdf-redact-crop', category: 'editing', icon: 'Crop', availability: 'offline', tier: 'advanced' },
  // Optimization
  { id: 'compress', category: 'optimization', icon: 'Minimize2', availability: 'offline', tier: 'essential' },
  { id: 'grayscale', category: 'optimization', icon: 'Contrast', availability: 'offline', tier: 'essential' },
  // Security
  { id: 'unlock', category: 'security', icon: 'Unlock', availability: 'offline', tier: 'advanced' },
  // Conversion & Image Tools
  { id: 'convert', category: 'conversion', icon: 'ArrowLeftRight', availability: 'offline', tier: 'essential' },
  { id: 'pdf-to-image', category: 'conversion', icon: 'Image', availability: 'offline', tier: 'essential' },
  { id: 'image-to-pdf', category: 'conversion', icon: 'FilePlus2', availability: 'offline', tier: 'essential' },
  { id: 'image-converter', category: 'conversion', icon: 'ArrowLeftRight', availability: 'offline', tier: 'essential' },
  { id: 'image-editor', category: 'conversion', icon: 'SlidersHorizontal', availability: 'offline', tier: 'essential' },
  { id: 'pdf-to-text', category: 'conversion', icon: 'FileText', availability: 'offline', tier: 'advanced' },
];

export async function openPdfJsDocumentWithCleanup(bytes: Uint8Array, password?: string) {
  const loadingTask = pdfjsLib.getDocument({
    data: bytes.slice(),
    password,
    useSystemFonts: true,
  });
  const doc = await loadingTask.promise;
  return {
    doc,
    destroy: async () => {
      try {
        await doc.cleanup();
      } catch {
        // ignore cleanup errors on already-torn-down proxies
      }
      try {
        await loadingTask.destroy();
      } catch {
        // ignore destroy errors on already-torn-down tasks
      }
    },
  };
}

export async function renderPdfPageToCanvas(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  scale = 1.5,
  grayscale = false
): Promise<HTMLCanvasElement> {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  const ctx = canvas.getContext('2d', { willReadFrequently: grayscale });
  if (!ctx) throw new Error('Canvas context unavailable');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({ canvasContext: ctx, viewport, canvas }).promise;

  if (grayscale) {
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
      d[i] = lum;
      d[i + 1] = lum;
      d[i + 2] = lum;
    }
    ctx.putImageData(imgData, 0, 0);
  }
  return canvas;
}

export async function getPdfPageCount(blob: Blob): Promise<number> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  return doc.getPageCount();
}

// 1. Merge PDF
export async function mergePdfs(blobs: Blob[]): Promise<Blob> {
  const merged = await PDFDocument.create();
  for (const blob of blobs) {
    const src = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), {
      ignoreEncryption: true,
    });
    const copied = await merged.copyPages(src, src.getPageIndices());
    copied.forEach((p) => merged.addPage(p));
  }
  return pdfBytesToBlob(await merged.save());
}

// 2. Split PDF (keep selected 1-indexed pages)
export async function splitPdf(blob: Blob, keepPages1Based: number[]): Promise<Blob> {
  const src = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), {
    ignoreEncryption: true,
  });
  const dst = await PDFDocument.create();
  const indices = keepPages1Based
    .map((p) => p - 1)
    .filter((i) => i >= 0 && i < src.getPageCount());
  if (indices.length === 0) throw new Error('No valid pages selected');
  const copied = await dst.copyPages(src, indices);
  copied.forEach((p) => dst.addPage(p));
  return pdfBytesToBlob(await dst.save());
}

// 6. Digital Signature
export async function signPdf(
  blob: Blob,
  signaturePngDataUrl: string,
  pageNumber1Based: number,
  position: 'bottom-right' | 'bottom-left' | 'bottom-center' = 'bottom-right'
): Promise<Blob> {
  const doc = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), {
    ignoreEncryption: true,
  });
  const pages = doc.getPages();
  const idx = Math.max(0, Math.min(pages.length - 1, pageNumber1Based - 1));
  const page = pages[idx];
  const base64 = signaturePngDataUrl.split(',')[1];
  const pngBytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const sigImg = await doc.embedPng(pngBytes);
  const { width } = page.getSize();
  const drawW = Math.min(180, width * 0.32);
  const drawH = (sigImg.height / Math.max(1, sigImg.width)) * drawW;
  const x =
    position === 'bottom-left'
      ? 48
      : position === 'bottom-center'
      ? (width - drawW) / 2
      : width - drawW - 48;
  page.drawImage(sigImg, { x, y: 54, width: drawW, height: drawH });
  return pdfBytesToBlob(await doc.save());
}

// 7. Watermark
export async function watermarkPdf(
  blob: Blob,
  text: string,
  opacity = 0.2,
  fontSize = 42
): Promise<Blob> {
  const doc = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), {
    ignoreEncryption: true,
  });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const safeText = text.trim() || 'CONFIDENTIAL';
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const tw = font.widthOfTextAtSize(safeText, fontSize);
    page.drawText(safeText, {
      x: width / 2 - tw / 2.6,
      y: height / 2 - fontSize / 2,
      size: fontSize,
      font,
      color: rgb(0.45, 0.14, 0.12),
      opacity: Math.max(0.05, Math.min(0.85, opacity)),
      rotate: degrees(38),
    });
  }
  return pdfBytesToBlob(await doc.save());
}

// 8. Page Numbers
export async function addPageNumbersPdf(
  blob: Blob,
  startNumber = 1,
  position: 'bottom-center' | 'bottom-right' | 'top-right' = 'bottom-center',
  fontSize = 11
): Promise<Blob> {
  const doc = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), {
    ignoreEncryption: true,
  });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const total = pages.length + startNumber - 1;
  pages.forEach((page, i) => {
    const { width, height } = page.getSize();
    const label = `${startNumber + i} / ${total}`;
    const lw = font.widthOfTextAtSize(label, fontSize);
    const x =
      position === 'bottom-center' ? (width - lw) / 2 : width - lw - 36;
    const y = position === 'top-right' ? height - 30 : 24;
    page.drawText(label, { x, y, size: fontSize, font, color: rgb(0.28, 0.3, 0.33) });
  });
  return pdfBytesToBlob(await doc.save());
}

// 10. Compress PDF (rasterized JPEG optimization) & 11. Grayscale PDF
export async function rasterizeOptimizePdf(
  blob: Blob,
  options: { scale: number; quality: number; grayscale: boolean },
  onProgress?: (pct: number) => void
): Promise<Blob> {
  const srcBytes = new Uint8Array(await blob.arrayBuffer());
  const { doc: pdfJs, destroy } = await openPdfJsDocumentWithCleanup(srcBytes);
  try {
    const out = await PDFDocument.create();

    for (let i = 1; i <= pdfJs.numPages; i++) {
      const origPage = await pdfJs.getPage(i);
      const baseVp = origPage.getViewport({ scale: 1 });
      const canvas = await renderPdfPageToCanvas(pdfJs, i, options.scale, options.grayscale);
      const jpgBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Failed to encode page'))),
          'image/jpeg',
          options.quality
        );
      });
      const jpg = await out.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
      const page = out.addPage([baseVp.width, baseVp.height]);
      page.drawImage(jpg, { x: 0, y: 0, width: baseVp.width, height: baseVp.height });
      onProgress?.(Math.round((i / pdfJs.numPages) * 100));
    }

    return pdfBytesToBlob(await out.save({ useObjectStreams: true }));
  } finally {
    await destroy();
  }
}

// AES-256-GCM .pkvault constants used by unlockPdfOrVault
const VAULT_MAGIC = new Uint8Array([0x50, 0x4b, 0x56, 0x31]); // "PKV1"

async function deriveAesKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveKey',
  ]);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: 120000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// 15. Unlock PDF (.pkvault AES-256-GCM OR password-protected PDF rendered cleanly)
export async function unlockPdfOrVault(blob: Blob, password: string): Promise<Blob> {
  const raw = new Uint8Array(await blob.arrayBuffer());
  const isVault =
    raw.length > 32 &&
    raw[0] === VAULT_MAGIC[0] &&
    raw[1] === VAULT_MAGIC[1] &&
    raw[2] === VAULT_MAGIC[2] &&
    raw[3] === VAULT_MAGIC[3];

  if (isVault) {
    const salt = raw.slice(4, 20);
    const iv = raw.slice(20, 32);
    const ciphertext = raw.slice(32);
    const key = await deriveAesKey(password, salt);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
    return new Blob([plain], { type: 'application/pdf' });
  }

  // Try unlocking standard password-protected PDF via pdf.js
  const { doc: pdfJs, destroy } = await openPdfJsDocumentWithCleanup(raw, password);
  try {
    const out = await PDFDocument.create();
    for (let i = 1; i <= pdfJs.numPages; i++) {
      const orig = await pdfJs.getPage(i);
      const vp = orig.getViewport({ scale: 1 });
      const canvas = await renderPdfPageToCanvas(pdfJs, i, 1.5);
      const jpgBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Encode failed'))), 'image/jpeg', 0.92);
      });
      const jpg = await out.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
      const page = out.addPage([vp.width, vp.height]);
      page.drawImage(jpg, { x: 0, y: 0, width: vp.width, height: vp.height });
    }
    return pdfBytesToBlob(await out.save());
  } finally {
    await destroy();
  }
}

// 17. PDF to Image & ZIP bundling
export async function renderPdfToImages(
  blob: Blob,
  format: 'jpeg' | 'png' = 'png',
  scale = 1.6,
  onProgress?: (pct: number) => void,
  quality = 0.92
): Promise<{ name: string; blob: Blob; dataUrl: string }[]> {
  const { doc: pdfJs, destroy } = await openPdfJsDocumentWithCleanup(new Uint8Array(await blob.arrayBuffer()));
  try {
    const ext = format === 'jpeg' ? 'jpg' : 'png';
    const clampedQuality = Math.max(0.4, Math.min(1, quality));
    const results: { name: string; blob: Blob; dataUrl: string }[] = [];
    for (let i = 1; i <= pdfJs.numPages; i++) {
      const canvas = await renderPdfPageToCanvas(pdfJs, i, scale);
      const b = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (res) => (res ? resolve(res) : reject(new Error('Render failed'))),
          `image/${format}`,
          format === 'jpeg' ? clampedQuality : undefined
        );
      });
      results.push({
        name: `page-${String(i).padStart(3, '0')}.${ext}`,
        blob: b,
        dataUrl: canvas.toDataURL(`image/${format}`, format === 'jpeg' ? clampedQuality : 0.9),
      });
      onProgress?.(Math.round((i / pdfJs.numPages) * 100));
    }
    return results;
  } finally {
    await destroy();
  }
}

export async function bundleImagesToZip(
  items: { name: string; blob: Blob }[]
): Promise<Blob> {
  const zip = new JSZip();
  for (const item of items) {
    zip.file(item.name, item.blob);
  }
  return zip.generateAsync({ type: 'blob' });
}

// 18. Image to PDF
export async function imagesToPdf(files: Blob[]): Promise<Blob> {
  const pdf = await PDFDocument.create();
  for (const f of files) {
    const img = await loadImageFromBlob(f);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    const jpgBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Image encode failed'))), 'image/jpeg', 0.92);
    });
    const jpg = await pdf.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
    const page = pdf.addPage([jpg.width, jpg.height]);
    page.drawImage(jpg, { x: 0, y: 0, width: jpg.width, height: jpg.height });
  }
  return pdfBytesToBlob(await pdf.save());
}

// 21. PDF to Text
export async function extractPdfText(blob: Blob): Promise<string> {
  const { doc: pdfJs, destroy } = await openPdfJsDocumentWithCleanup(new Uint8Array(await blob.arrayBuffer()));
  try {
    const chunks: string[] = [];
    for (let i = 1; i <= pdfJs.numPages; i++) {
      const page = await pdfJs.getPage(i);
      const content = await page.getTextContent();
      const lines: string[] = [];
      let currentLine = '';
      let lastY: number | null = null;

      for (const item of content.items as any[]) {
        const y = item.transform?.[5];
        if (lastY !== null && typeof y === 'number' && Math.abs(y - lastY) > 6) {
          if (currentLine.trim()) lines.push(currentLine.trim());
          currentLine = '';
        }
        currentLine += (currentLine ? ' ' : '') + (item.str || '');
        if (typeof y === 'number') lastY = y;
      }
      if (currentLine.trim()) lines.push(currentLine.trim());
      chunks.push(`--- Page ${i} ---\n${lines.join('\n')}`);
    }
    return chunks.join('\n\n');
  } finally {
    await destroy();
  }
}

export interface PdfRedactionBox {
  pageNumber: number; // 1-based
  xPct: number; // 0..1 from left
  yPct: number; // 0..1 from top
  wPct: number; // 0..1
  hPct: number; // 0..1
}

export interface PdfMarginCrop {
  topPct: number; // 0..0.45
  rightPct: number; // 0..0.45
  bottomPct: number; // 0..0.45
  leftPct: number; // 0..0.45
  applyToAll: boolean;
  targetPage: number; // 1-based when applyToAll is false
}

// 22. Permanent PDF Redact & Margin Crop (rasterizes redacted pages so underlying text cannot leak)
export async function redactAndCropPdf(
  blob: Blob,
  redactions: PdfRedactionBox[],
  crop: PdfMarginCrop,
  onProgress?: (pct: number) => void
): Promise<Blob> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const hasCrop =
    crop.topPct > 0 || crop.rightPct > 0 || crop.bottomPct > 0 || crop.leftPct > 0;
  const redactedPages = new Set(redactions.map((r) => r.pageNumber));

  // Fast vector-preserving path when no pages have redaction boxes
  if (redactedPages.size === 0) {
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    if (hasCrop) {
      doc.getPages().forEach((page, idx) => {
        const pageNum = idx + 1;
        if (!crop.applyToAll && pageNum !== crop.targetPage) return;
        const { width, height } = page.getSize();
        const x = width * crop.leftPct;
        const y = height * crop.bottomPct;
        const w = Math.max(24, width * (1 - crop.leftPct - crop.rightPct));
        const h = Math.max(24, height * (1 - crop.topPct - crop.bottomPct));
        page.setCropBox(x, y, w, h);
        page.setMediaBox(x, y, w, h);
      });
    }
    onProgress?.(100);
    return pdfBytesToBlob(await doc.save());
  }

  // Hybrid path: rasterize redacted pages cleanly so hidden text streams are permanently destroyed
  const { doc: pdfJs, destroy } = await openPdfJsDocumentWithCleanup(bytes);
  try {
    const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const out = await PDFDocument.create();

    for (let i = 1; i <= pdfJs.numPages; i++) {
      const applyCropHere = hasCrop && (crop.applyToAll || i === crop.targetPage);
      if (redactedPages.has(i)) {
        const origPage = await pdfJs.getPage(i);
        const baseVp = origPage.getViewport({ scale: 1 });
        const canvas = await renderPdfPageToCanvas(pdfJs, i, 2.0, false);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context unavailable');
        ctx.fillStyle = '#000000';
        for (const box of redactions) {
          if (box.pageNumber !== i) continue;
          ctx.fillRect(
            box.xPct * canvas.width,
            box.yPct * canvas.height,
            box.wPct * canvas.width,
            box.hPct * canvas.height
          );
        }

        const sx = applyCropHere ? Math.round(crop.leftPct * canvas.width) : 0;
        const sy = applyCropHere ? Math.round(crop.topPct * canvas.height) : 0;
        const sw = Math.max(
          24,
          applyCropHere
            ? Math.round((1 - crop.leftPct - crop.rightPct) * canvas.width)
            : canvas.width
        );
        const sh = Math.max(
          24,
          applyCropHere
            ? Math.round((1 - crop.topPct - crop.bottomPct) * canvas.height)
            : canvas.height
        );

        let exportCanvas = canvas;
        if (applyCropHere) {
          const cropped = document.createElement('canvas');
          cropped.width = sw;
          cropped.height = sh;
          const cctx = cropped.getContext('2d');
          if (!cctx) throw new Error('Canvas context unavailable');
          cctx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
          exportCanvas = cropped;
        }

        const jpgBlob = await new Promise<Blob>((resolve, reject) => {
          exportCanvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Failed to encode redacted page'))),
            'image/jpeg',
            0.92
          );
        });
        const jpg = await out.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
        const outW = applyCropHere
          ? Math.max(24, baseVp.width * (1 - crop.leftPct - crop.rightPct))
          : baseVp.width;
        const outH = applyCropHere
          ? Math.max(24, baseVp.height * (1 - crop.topPct - crop.bottomPct))
          : baseVp.height;
        const newPage = out.addPage([outW, outH]);
        newPage.drawImage(jpg, { x: 0, y: 0, width: outW, height: outH });
      } else {
        const [copied] = await out.copyPages(srcDoc, [i - 1]);
        if (applyCropHere) {
          const { width, height } = copied.getSize();
          const x = width * crop.leftPct;
          const y = height * crop.bottomPct;
          const w = Math.max(24, width * (1 - crop.leftPct - crop.rightPct));
          const h = Math.max(24, height * (1 - crop.topPct - crop.bottomPct));
          copied.setCropBox(x, y, w, h);
          copied.setMediaBox(x, y, w, h);
        }
        out.addPage(copied);
      }
      onProgress?.(Math.round((i / pdfJs.numPages) * 100));
    }

    return pdfBytesToBlob(await out.save({ useObjectStreams: true }));
  } finally {
    await destroy();
  }
}
