import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import { BookmarkEntry, PdfToolDefinition } from '../types';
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
  // Editing (10)
  { id: 'merge', category: 'editing', icon: 'Layers' },
  { id: 'split', category: 'editing', icon: 'Scissors' },
  { id: 'delete-pages', category: 'editing', icon: 'Trash2' },
  { id: 'rearrange-pages', category: 'editing', icon: 'ArrowUpDown' },
  { id: 'rotate-pages', category: 'editing', icon: 'RotateCw' },
  { id: 'signature', category: 'editing', icon: 'PenTool' },
  { id: 'watermark', category: 'editing', icon: 'Stamp' },
  { id: 'page-numbers', category: 'editing', icon: 'Hash' },
  { id: 'bookmarks', category: 'editing', icon: 'Bookmark', availability: 'offline' },
  { id: 'pdf-redact-crop', category: 'editing', icon: 'Crop', availability: 'offline' },
  // Optimization (4)
  { id: 'compress', category: 'optimization', icon: 'Minimize2', availability: 'offline' },
  { id: 'grayscale', category: 'optimization', icon: 'Contrast', availability: 'offline' },
  { id: 'repair', category: 'optimization', icon: 'Wrench', availability: 'offline' },
  { id: 'compare', category: 'optimization', icon: 'GitCompareArrows', availability: 'offline' },
  // Security (3)
  { id: 'protect', category: 'security', icon: 'Lock', availability: 'offline' },
  { id: 'unlock', category: 'security', icon: 'Unlock', availability: 'offline' },
  { id: 'metadata', category: 'security', icon: 'FileCode2', availability: 'offline' },
  // Conversion (7)
  { id: 'convert', category: 'conversion', icon: 'ArrowLeftRight', availability: 'offline' },
  { id: 'pdf-to-image', category: 'conversion', icon: 'Image', availability: 'offline' },
  { id: 'image-to-pdf', category: 'conversion', icon: 'FilePlus2', availability: 'offline' },
  { id: 'pdf-to-zip', category: 'conversion', icon: 'FolderArchive', availability: 'offline' },
  { id: 'extract-images', category: 'conversion', icon: 'Images', availability: 'offline' },
  { id: 'pdf-to-text', category: 'conversion', icon: 'FileText', availability: 'offline' },
  { id: 'image-editor', category: 'conversion', icon: 'SlidersHorizontal', availability: 'offline' },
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

export async function openPdfJsDocument(bytes: Uint8Array, password?: string) {
  const { doc } = await openPdfJsDocumentWithCleanup(bytes, password);
  return doc;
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

  try {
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
  } finally {
    // Release per-page operator lists and graphics resources after the canvas is rendered.
    page.cleanup();
  }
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

// 3. Delete Pages
export async function deletePdfPages(blob: Blob, removePages1Based: number[]): Promise<Blob> {
  const src = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), {
    ignoreEncryption: true,
  });
  const removeSet = new Set(removePages1Based);
  const keepIndices = src
    .getPageIndices()
    .filter((i) => !removeSet.has(i + 1));
  if (keepIndices.length === 0) throw new Error('Cannot delete all pages from a PDF');
  const dst = await PDFDocument.create();
  const copied = await dst.copyPages(src, keepIndices);
  copied.forEach((p) => dst.addPage(p));
  return pdfBytesToBlob(await dst.save());
}

// 4. Rearrange Pages
export async function rearrangePdfPages(blob: Blob, order1Based: number[]): Promise<Blob> {
  return splitPdf(blob, order1Based);
}

// 5. Rotate Pages
export async function rotatePdfPages(
  blob: Blob,
  angle: 90 | 180 | 270,
  targetPages1Based?: number[]
): Promise<Blob> {
  const doc = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), {
    ignoreEncryption: true,
  });
  const targets = targetPages1Based?.length ? new Set(targetPages1Based) : null;
  doc.getPages().forEach((page, i) => {
    if (!targets || targets.has(i + 1)) {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + angle) % 360));
    }
  });
  return pdfBytesToBlob(await doc.save());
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

// 9. Bookmarks (embedded cleanly as PDF Subject/Keywords TOC manifest + app metadata)
export async function saveBookmarksToPdf(
  blob: Blob,
  bookmarks: BookmarkEntry[]
): Promise<Blob> {
  const doc = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), {
    ignoreEncryption: true,
  });
  const existingKw = doc.getKeywords() || '';
  const cleaned = existingKw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith('pk-bm:'));
  const serialized = bookmarks.map((b) => `pk-bm:${b.pageNumber}:${encodeURIComponent(b.title)}`);
  doc.setKeywords([...cleaned, ...serialized]);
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

// 12. Repair PDF (rebuild cross-reference tables & object streams)
export async function repairPdf(blob: Blob): Promise<Blob> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true, throwOnInvalidObject: false });
  const rebuilt = await PDFDocument.create();
  const copied = await rebuilt.copyPages(src, src.getPageIndices());
  copied.forEach((p) => rebuilt.addPage(p));
  if (src.getTitle()) rebuilt.setTitle(src.getTitle()!);
  if (src.getAuthor()) rebuilt.setAuthor(src.getAuthor()!);
  return pdfBytesToBlob(await rebuilt.save({ useObjectStreams: true }));
}

// 13. Compare PDF (extract text diff & page visual previews)
export async function comparePdfs(blobA: Blob, blobB: Blob) {
  const textA = await extractPdfText(blobA);
  const textB = await extractPdfText(blobB);
  const linesA = textA.split('\n').map((l) => l.trim()).filter(Boolean);
  const linesB = textB.split('\n').map((l) => l.trim()).filter(Boolean);
  const setA = new Set(linesA);
  const setB = new Set(linesB);
  const added = linesB.filter((l) => !setA.has(l));
  const removed = linesA.filter((l) => !setB.has(l));

  const [handleA, handleB] = await Promise.all([
    openPdfJsDocumentWithCleanup(new Uint8Array(await blobA.arrayBuffer())),
    openPdfJsDocumentWithCleanup(new Uint8Array(await blobB.arrayBuffer())),
  ]);
  try {
    const canvasA = await renderPdfPageToCanvas(handleA.doc, 1, 0.9);
    const canvasB = await renderPdfPageToCanvas(handleB.doc, 1, 0.9);

    return {
      pagesA: handleA.doc.numPages,
      pagesB: handleB.doc.numPages,
      addedCount: added.length,
      removedCount: removed.length,
      addedSample: added.slice(0, 12),
      removedSample: removed.slice(0, 12),
      previewA: canvasA.toDataURL('image/jpeg', 0.8),
      previewB: canvasB.toDataURL('image/jpeg', 0.8),
    };
  } finally {
    await Promise.all([handleA.destroy(), handleB.destroy()]);
  }
}

// 14. Protect PDF (Real Web Crypto AES-256-GCM encrypted .pkvault envelope)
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

export async function protectPdfToVault(blob: Blob, password: string): Promise<Blob> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(password, salt);
  const plaintext = new Uint8Array(await blob.arrayBuffer());
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext)
  );
  const combined = new Uint8Array(4 + 16 + 12 + ciphertext.length);
  combined.set(VAULT_MAGIC, 0);
  combined.set(salt, 4);
  combined.set(iv, 20);
  combined.set(ciphertext, 32);
  return new Blob([combined], { type: 'application/octet-stream' });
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

// 16. Metadata Editor
export async function readPdfMetadata(blob: Blob) {
  const doc = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), {
    ignoreEncryption: true,
  });
  return {
    title: doc.getTitle() || '',
    author: doc.getAuthor() || '',
    subject: doc.getSubject() || '',
    keywords: doc.getKeywords() || '',
    pageCount: doc.getPageCount(),
  };
}

export async function updatePdfMetadata(
  blob: Blob,
  meta: { title: string; author: string; subject: string; keywords: string }
): Promise<Blob> {
  const doc = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), {
    ignoreEncryption: true,
  });
  doc.setTitle(meta.title);
  doc.setAuthor(meta.author);
  doc.setSubject(meta.subject);
  doc.setKeywords(
    meta.keywords
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
  return pdfBytesToBlob(await doc.save());
}

// 17. PDF to Image & 19. PDF to ZIP
export async function renderPdfToImages(
  blob: Blob,
  format: 'jpeg' | 'png' = 'png',
  scale = 1.6,
  onProgress?: (pct: number) => void
): Promise<{ name: string; blob: Blob; dataUrl: string }[]> {
  const { doc: pdfJs, destroy } = await openPdfJsDocumentWithCleanup(new Uint8Array(await blob.arrayBuffer()));
  try {
    const ext = format === 'jpeg' ? 'jpg' : 'png';
    const results: { name: string; blob: Blob; dataUrl: string }[] = [];
    for (let i = 1; i <= pdfJs.numPages; i++) {
      const canvas = await renderPdfPageToCanvas(pdfJs, i, scale);
      const b = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (res) => (res ? resolve(res) : reject(new Error('Render failed'))),
          `image/${format}`,
          format === 'jpeg' ? 0.92 : undefined
        );
      });
      results.push({
        name: `page-${String(i).padStart(3, '0')}.${ext}`,
        blob: b,
        dataUrl: canvas.toDataURL(`image/${format}`, 0.8),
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

// 20. Extract Images (renders embedded PDF pages at crisp resolution for reliable offline export)
export async function extractImagesFromPdf(
  blob: Blob,
  onProgress?: (pct: number) => void
): Promise<{ name: string; blob: Blob; dataUrl: string }[]> {
  return renderPdfToImages(blob, 'png', 1.8, onProgress);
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
