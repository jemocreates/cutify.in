import {
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  TextRun,
} from 'docx';
import * as XLSX from 'xlsx';
import PptxGenJS from 'pptxgenjs';
import { PDFDocument } from 'pdf-lib';
import {
  bundleImagesToZip,
  openPdfJsDocumentWithCleanup,
  renderPdfPageToCanvas,
  renderPdfToImages,
} from './pdfTools';
import { loadImageFromBlob } from './imageProcessor';

export type ConversionId =
  | 'pdf-to-docx'
  | 'pdf-to-xlsx'
  | 'pdf-to-pptx'
  | 'pdf-to-jpg'
  | 'pdf-to-png'
  | 'jpg-to-png'
  | 'png-to-jpg'
  | 'jpg-to-webp'
  | 'png-to-webp'
  | 'webp-to-jpg'
  | 'webp-to-png'
  | 'image-to-pdf';

export interface ConversionMeta {
  id: ConversionId;
  group: 'pdf' | 'image';
  accept: string;
  multiple?: boolean;
  outputExt: string;
}

export type ImageFormat = 'jpg' | 'png' | 'webp';

export const IMAGE_CONVERTER_ACCEPT = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';

export function detectImageFormat(name: string, mime = ''): ImageFormat | null {
  const lowerMime = mime.toLowerCase().split(';')[0].trim();
  const lowerName = name.toLowerCase();
  if (lowerMime === 'image/jpeg' || lowerMime === 'image/jpg' || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) {
    return 'jpg';
  }
  if (lowerMime === 'image/png' || lowerName.endsWith('.png')) {
    return 'png';
  }
  if (lowerMime === 'image/webp' || lowerName.endsWith('.webp')) {
    return 'webp';
  }
  return null;
}

export function resolveImageConversionPair(
  source: ImageFormat,
  target: ImageFormat
): ConversionId | null {
  if (source === target) return null;
  if (source === 'jpg' && target === 'png') return 'jpg-to-png';
  if (source === 'jpg' && target === 'webp') return 'jpg-to-webp';
  if (source === 'png' && target === 'jpg') return 'png-to-jpg';
  if (source === 'png' && target === 'webp') return 'png-to-webp';
  if (source === 'webp' && target === 'jpg') return 'webp-to-jpg';
  if (source === 'webp' && target === 'png') return 'webp-to-png';
  return null;
}

export const CONVERSION_LIST: ConversionMeta[] = [
  // PDF conversions
  { id: 'pdf-to-docx', group: 'pdf', accept: 'application/pdf,.pdf', outputExt: '.docx' },
  { id: 'pdf-to-xlsx', group: 'pdf', accept: 'application/pdf,.pdf', outputExt: '.xlsx' },
  { id: 'pdf-to-pptx', group: 'pdf', accept: 'application/pdf,.pdf', outputExt: '.pptx' },
  { id: 'pdf-to-jpg', group: 'pdf', accept: 'application/pdf,.pdf', outputExt: '.jpg' },
  { id: 'pdf-to-png', group: 'pdf', accept: 'application/pdf,.pdf', outputExt: '.png' },
  // Image conversions
  { id: 'jpg-to-png', group: 'image', accept: 'image/jpeg,.jpg,.jpeg', outputExt: '.png' },
  { id: 'png-to-jpg', group: 'image', accept: 'image/png,.png', outputExt: '.jpg' },
  { id: 'jpg-to-webp', group: 'image', accept: 'image/jpeg,.jpg,.jpeg', outputExt: '.webp' },
  { id: 'png-to-webp', group: 'image', accept: 'image/png,.png', outputExt: '.webp' },
  { id: 'webp-to-jpg', group: 'image', accept: 'image/webp,.webp', outputExt: '.jpg' },
  { id: 'webp-to-png', group: 'image', accept: 'image/webp,.webp', outputExt: '.png' },
  {
    id: 'image-to-pdf',
    group: 'image',
    accept: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
    multiple: true,
    outputExt: '.pdf',
  },
];

export interface PdfTextItemInput {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontName?: string;
}

export interface ReconstructedLine {
  y: number;
  height: number;
  text: string;
  isBold: boolean;
  items: PdfTextItemInput[];
}

export interface ConvertOptions {
  /** 1..100 for lossy image targets (JPG / WebP) */
  quality?: number;
  /** Hex background fill when converting transparent images (PNG/WebP) to JPG */
  backgroundColor?: string;
  /** Optional scale multiplier for PDF -> Image / PPTX image rendering */
  renderScale?: number;
  /** PPTX reconstruction mode */
  pptxMode?: 'editable' | 'image';
  /** Image -> PDF page sizing */
  pdfPageSize?: 'fit' | 'a4' | 'letter';
  /** Optional resize target for image-to-image (0 or undefined keeps original dimensions) */
  maxDimension?: number;
}

export interface ConvertImageItem {
  name: string;
  blob: Blob;
  dataUrl: string;
}

export interface ConvertResult {
  blob: Blob;
  fileName: string;
  mimeType: string;
  conversionId: ConversionId;
  pageCount?: number;
  width?: number;
  height?: number;
  images?: ConvertImageItem[];
  previewDataUrl?: string;
  mode?: 'editable-text' | 'mixed' | 'image-pages' | 'raster-images' | 'direct-image' | 'pdf';
  warningCodes: Array<'scanned-pages-embedded' | 'no-table-text' | 'complex-layout-note'>;
  durationMs: number;
}

function yieldToUi(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function fileStem(name: string): string {
  return name.replace(/\.[^.]+$/, '').trim() || 'converted';
}

export function validateConversionInput(
  id: ConversionId,
  files: Array<{ name: string; type?: string }>
): { ok: boolean; errorKey?: 'wrongPdf' | 'wrongJpg' | 'wrongPng' | 'wrongWebp' | 'wrongImage' } {
  if (!files.length) return { ok: false };
  const f = files[0];
  const lower = f.name.toLowerCase();
  const mime = (f.type || '').toLowerCase().split(';')[0];

  if (id.startsWith('pdf-to-')) {
    return mime === 'application/pdf' || lower.endsWith('.pdf')
      ? { ok: true }
      : { ok: false, errorKey: 'wrongPdf' };
  }
  if (id.startsWith('jpg-to-')) {
    return mime === 'image/jpeg' || mime === 'image/jpg' || lower.endsWith('.jpg') || lower.endsWith('.jpeg')
      ? { ok: true }
      : { ok: false, errorKey: 'wrongJpg' };
  }
  if (id.startsWith('png-to-')) {
    return mime === 'image/png' || lower.endsWith('.png')
      ? { ok: true }
      : { ok: false, errorKey: 'wrongPng' };
  }
  if (id.startsWith('webp-to-')) {
    return mime === 'image/webp' || lower.endsWith('.webp')
      ? { ok: true }
      : { ok: false, errorKey: 'wrongWebp' };
  }
  // image-to-pdf
  const allImages = files.every((item) => {
    const lm = (item.type || '').toLowerCase();
    const ln = item.name.toLowerCase();
    return (
      lm.startsWith('image/') ||
      ln.endsWith('.jpg') ||
      ln.endsWith('.jpeg') ||
      ln.endsWith('.png') ||
      ln.endsWith('.webp')
    );
  });
  return allImages ? { ok: true } : { ok: false, errorKey: 'wrongImage' };
}

/**
 * Groups pdf.js text items into horizontal visual lines sorted top-to-bottom, left-to-right.
 */
export function groupPdfTextIntoLines(items: PdfTextItemInput[]): ReconstructedLine[] {
  const clean = items.filter((it) => it.str && it.str.trim().length > 0);
  if (clean.length === 0) return [];

  // Sort top-to-bottom (higher Y first in PDF coordinates), then left-to-right
  const sorted = [...clean].sort((a, b) => {
    if (Math.abs(b.y - a.y) > 4) return b.y - a.y;
    return a.x - b.x;
  });

  const groups: PdfTextItemInput[][] = [];
  for (const item of sorted) {
    const tol = Math.max(3, Math.min(8, (item.height || 10) * 0.45));
    const target = groups.find((g) => Math.abs(g[0].y - item.y) <= tol);
    if (target) {
      target.push(item);
    } else {
      groups.push([item]);
    }
  }

  return groups
    .map((g) => {
      g.sort((a, b) => a.x - b.x);
      let text = '';
      let boldCount = 0;
      let maxH = 0;
      for (let i = 0; i < g.length; i++) {
        const curr = g[i];
        maxH = Math.max(maxH, curr.height || 10);
        if (curr.fontName && /bold|black|heavy|semibold/i.test(curr.fontName)) {
          boldCount++;
        }
        if (i > 0) {
          const prev = g[i - 1];
          const gap = curr.x - (prev.x + (prev.width || 0));
          if (gap > Math.max(2, maxH * 0.18) && !text.endsWith(' ') && !curr.str.startsWith(' ')) {
            text += ' ';
          }
        }
        text += curr.str;
      }
      return {
        y: g[0].y,
        height: maxH || 10,
        text: text.replace(/\s+/g, ' ').trim(),
        isBold: boldCount >= Math.max(1, Math.ceil(g.length / 2)),
        items: g,
      };
    })
    .filter((l) => l.text.length > 0)
    .sort((a, b) => b.y - a.y);
}

/**
 * Clusters text lines into an editable 2D table grid using shared X-coordinate column bins.
 */
export function clusterRowsIntoTableGrid(lines: ReconstructedLine[]): string[][] {
  if (lines.length === 0) return [];

  // Collect candidate column start X positions across all items
  const allX: number[] = [];
  for (const line of lines) {
    for (const item of line.items) {
      if (item.str.trim()) allX.push(item.x);
    }
  }
  allX.sort((a, b) => a - b);

  // Merge nearby X positions into shared column anchors
  const colAnchors: number[] = [];
  const colTol = 18;
  for (const x of allX) {
    const last = colAnchors[colAnchors.length - 1];
    if (last === undefined || x - last > colTol) {
      colAnchors.push(x);
    } else {
      // Smoothly update anchor centroid
      colAnchors[colAnchors.length - 1] = (last + x) / 2;
    }
  }

  // Collapse single-column-only rows cleanly when appropriate
  const grid: string[][] = [];
  for (const line of lines) {
    if (colAnchors.length <= 1 || line.items.length === 1) {
      grid.push([line.text]);
      continue;
    }
    const row = new Array<string>(colAnchors.length).fill('');
    for (const item of line.items) {
      const txt = item.str.trim();
      if (!txt) continue;
      let bestCol = 0;
      let bestDist = Infinity;
      for (let c = 0; c < colAnchors.length; c++) {
        const d = Math.abs(item.x - colAnchors[c]);
        if (d < bestDist) {
          bestDist = d;
          bestCol = c;
        }
      }
      row[bestCol] = row[bestCol] ? `${row[bestCol]} ${txt}` : txt;
    }
    grid.push(row);
  }

  // Trim trailing empty columns across the whole table
  let maxUsed = 0;
  for (const r of grid) {
    for (let c = r.length - 1; c >= 0; c--) {
      if (r[c] && r[c].trim()) {
        maxUsed = Math.max(maxUsed, c + 1);
        break;
      }
    }
  }
  return maxUsed > 0 ? grid.map((r) => r.slice(0, maxUsed)) : grid;
}

export function parseExcelCellValue(raw: string): string | number {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // Match pure integers or decimals (optional comma grouping) without leading zeros like zip codes/IDs
  if (/^-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(trimmed)) {
    const normalized = trimmed.replace(/,/g, '');
    if (normalized.length > 1 && normalized.startsWith('0') && !normalized.startsWith('0.')) {
      return trimmed;
    }
    const num = Number(normalized);
    if (Number.isFinite(num) && Math.abs(num) <= Number.MAX_SAFE_INTEGER) {
      return num;
    }
  }
  return trimmed;
}

async function extractStructuredPdfPages(
  blob: Blob,
  onProgress?: (pct: number) => void,
  progressMax = 65
) {
  const { doc: pdfJs, destroy } = await openPdfJsDocumentWithCleanup(
    new Uint8Array(await blob.arrayBuffer())
  );
  const pages: Array<{
    pageNumber: number;
    width: number;
    height: number;
    lines: ReconstructedLine[];
    hasText: boolean;
  }> = [];

  try {
    for (let i = 1; i <= pdfJs.numPages; i++) {
      const page = await pdfJs.getPage(i);
      const vp = page.getViewport({ scale: 1 });
      const tc = await page.getTextContent();
      const mapped: PdfTextItemInput[] = (tc.items as any[])
        .filter((it) => typeof it?.str === 'string' && it.str.length > 0)
        .map((it) => ({
          str: it.str,
          x: Number(it.transform?.[4] ?? 0),
          y: Number(it.transform?.[5] ?? 0),
          width: Number(it.width ?? 0),
          height: Number(Math.abs(it.height || it.transform?.[3] || 10)),
          fontName: typeof it.fontName === 'string' ? it.fontName : undefined,
        }));
      const lines = groupPdfTextIntoLines(mapped);
      pages.push({
        pageNumber: i,
        width: vp.width,
        height: vp.height,
        lines,
        hasText: lines.length > 0,
      });
      onProgress?.(Math.round((i / pdfJs.numPages) * progressMax));
      await yieldToUi();
    }
  } catch (err) {
    await destroy();
    throw err;
  }

  return { pdfJs, pages, destroy };
}

function getMedianBodyHeight(pages: Array<{ lines: ReconstructedLine[] }>): number {
  const heights: number[] = [];
  for (const p of pages) {
    for (const l of p.lines) {
      if (l.height > 4 && l.height < 48) heights.push(Math.round(l.height * 2) / 2);
    }
  }
  if (!heights.length) return 11;
  heights.sort((a, b) => a - b);
  return heights[Math.floor(heights.length / 2)];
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

// ── PDF → Word (.docx) ───────────────────────────────────────────────────────
async function convertPdfToDocx(
  blob: Blob,
  fileName: string,
  onProgress?: (pct: number) => void
): Promise<ConvertResult> {
  const start = performance.now();
  const { pdfJs, pages, destroy } = await extractStructuredPdfPages(blob, onProgress, 55);
  try {
  const bodyHeight = getMedianBodyHeight(pages);

  const children: Paragraph[] = [];
  let textPageCount = 0;
  let imagePageCount = 0;
  const warningCodes: ConvertResult['warningCodes'] = [];

  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    if (i > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    if (p.hasText) {
      textPageCount++;
      let lastY: number | null = null;
      for (const line of p.lines) {
        const gapBefore = lastY !== null ? lastY - line.y : 0;
        const isHeading = line.height >= bodyHeight * 1.28;
        const headingLevel =
          line.height >= bodyHeight * 1.65
            ? HeadingLevel.HEADING_1
            : isHeading
              ? HeadingLevel.HEADING_2
              : undefined;

        children.push(
          new Paragraph({
            heading: headingLevel,
            spacing: {
              before: gapBefore > line.height * 1.55 ? 160 : isHeading ? 120 : 40,
              after: isHeading ? 80 : 60,
            },
            children: [
              new TextRun({
                text: line.text,
                bold: line.isBold || isHeading,
                size: Math.max(16, Math.min(56, Math.round(line.height * 2))),
              }),
            ],
          })
        );
        lastY = line.y;
      }
    } else {
      // Scanned/image-only page: embed rendered page PNG honestly inside the .docx
      imagePageCount++;
      const canvas = await renderPdfPageToCanvas(pdfJs, p.pageNumber, 1.5);
      const pngBlob = await canvasToBlob(canvas, 'image/png');
      const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
      const maxW = 580;
      const aspect = p.height / Math.max(1, p.width);
      children.push(
        new Paragraph({
          children: [
            new ImageRun({
              data: pngBytes,
              type: 'png',
              transformation: {
                width: maxW,
                height: Math.round(maxW * aspect),
              },
            }),
          ],
        })
      );
    }

    onProgress?.(55 + Math.round(((i + 1) / pages.length) * 35));
    await yieldToUi();
  }

  if (imagePageCount > 0) warningCodes.push('scanned-pages-embedded');
  if (textPageCount > 0) warningCodes.push('complex-layout-note');

  const doc = new Document({
    sections: [
      {
        properties: {},
        children:
          children.length > 0
            ? children
            : [new Paragraph({ children: [new TextRun('')] })],
      },
    ],
  });

  const outBlob = await Packer.toBlob(doc);
  onProgress?.(100);
  const mode: ConvertResult['mode'] =
    textPageCount > 0 && imagePageCount > 0
      ? 'mixed'
      : imagePageCount > 0
        ? 'image-pages'
        : 'editable-text';

  return {
    blob: new Blob([outBlob], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    }),
    fileName: `${fileStem(fileName)}.docx`,
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    conversionId: 'pdf-to-docx',
    pageCount: pages.length,
    mode,
    warningCodes,
    durationMs: Math.round(performance.now() - start),
  };
  } finally {
    await destroy();
  }
}

// ── PDF → Excel (.xlsx) ──────────────────────────────────────────────────────
async function convertPdfToXlsx(
  blob: Blob,
  fileName: string,
  onProgress?: (pct: number) => void
): Promise<ConvertResult> {
  const start = performance.now();
  const { pages, destroy } = await extractStructuredPdfPages(blob, onProgress, 70);
  await destroy();
  const wb = XLSX.utils.book_new();
  const warningCodes: ConvertResult['warningCodes'] = [];
  let pagesWithData = 0;

  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    const sheetName = `Page ${p.pageNumber}`.slice(0, 31);
    if (!p.hasText) {
      const ws = XLSX.utils.aoa_to_sheet([['No selectable text detected on this page (scanned/image PDF).']]);
      ws['!cols'] = [{ wch: 62 }];
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
      continue;
    }

    pagesWithData++;
    const rawGrid = clusterRowsIntoTableGrid(p.lines);
    const typedGrid = rawGrid.map((row) => row.map((cell) => parseExcelCellValue(cell)));
    const ws = XLSX.utils.aoa_to_sheet(typedGrid);

    // Auto-size columns reasonably based on content length
    const maxCols = typedGrid.reduce((acc, r) => Math.max(acc, r.length), 1);
    const colWidths: Array<{ wch: number }> = [];
    for (let c = 0; c < maxCols; c++) {
      let maxLen = 10;
      for (const r of typedGrid) {
        const val = r[c];
        if (val !== undefined && val !== null) {
          maxLen = Math.max(maxLen, String(val).length + 2);
        }
      }
      colWidths.push({ wch: Math.min(48, maxLen) });
    }
    ws['!cols'] = colWidths;
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    onProgress?.(70 + Math.round(((i + 1) / pages.length) * 25));
    await yieldToUi();
  }

  if (pagesWithData === 0) {
    warningCodes.push('no-table-text');
  } else {
    warningCodes.push('complex-layout-note');
  }

  const xlsxArray = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  onProgress?.(100);

  return {
    blob: new Blob([xlsxArray], { type: mime }),
    fileName: `${fileStem(fileName)}.xlsx`,
    mimeType: mime,
    conversionId: 'pdf-to-xlsx',
    pageCount: pages.length,
    mode: pagesWithData > 0 ? 'editable-text' : 'image-pages',
    warningCodes,
    durationMs: Math.round(performance.now() - start),
  };
}

// ── PDF → PowerPoint (.pptx) ─────────────────────────────────────────────────
async function convertPdfToPptx(
  blob: Blob,
  fileName: string,
  options: ConvertOptions,
  onProgress?: (pct: number) => void
): Promise<ConvertResult> {
  const start = performance.now();
  const pptxMode = options.pptxMode || 'editable';
  const { pdfJs, pages, destroy } = await extractStructuredPdfPages(blob, onProgress, 40);
  try {

  const first = pages[0];
  const slideW = first ? Math.max(4, Math.min(13.33, first.width / 72)) : 10;
  const slideH = first ? Math.max(3, Math.min(10, first.height / 72)) : 7.5;

  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: 'CUTIFY_CUSTOM', width: slideW, height: slideH });
  pptx.layout = 'CUTIFY_CUSTOM';

  const warningCodes: ConvertResult['warningCodes'] = [];
  let textSlides = 0;
  let imageSlides = 0;

  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    const slide = pptx.addSlide();
    slide.background = { color: 'FFFFFF' };

    const useImage = pptxMode === 'image' || !p.hasText;
    if (useImage) {
      imageSlides++;
      const canvas = await renderPdfPageToCanvas(pdfJs, p.pageNumber, options.renderScale || 1.6);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      slide.addImage({ data: dataUrl, x: 0, y: 0, w: slideW, h: slideH });
    } else {
      textSlides++;
      for (const line of p.lines) {
        // Convert PDF bottom-left origin coordinates to PPTX top-left inches
        const normX = Math.max(0, Math.min(0.95, (line.items[0]?.x ?? 36) / Math.max(1, p.width)));
        const normY = Math.max(0, Math.min(0.94, 1 - (line.y + line.height) / Math.max(1, p.height)));
        const boxX = normX * slideW;
        const boxY = normY * slideH;
        const boxW = Math.max(1.2, slideW - boxX - 0.25);
        const fontPt = Math.max(8, Math.min(44, Math.round(line.height * 0.92)));
        const boxH = Math.max(0.28, (fontPt / 72) * 1.65);

        slide.addText(line.text, {
          x: boxX,
          y: boxY,
          w: boxW,
          h: boxH,
          fontSize: fontPt,
          bold: line.isBold,
          color: '1F2328',
          margin: 0,
          valign: 'top',
        });
      }
    }

    onProgress?.(40 + Math.round(((i + 1) / pages.length) * 50));
    await yieldToUi();
  }

  if (imageSlides > 0 && pptxMode === 'editable') warningCodes.push('scanned-pages-embedded');
  if (textSlides > 0) warningCodes.push('complex-layout-note');

  const outData = await pptx.write({ outputType: 'blob' });
  const mime = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  const outBlob = outData instanceof Blob ? outData : new Blob([outData as ArrayBuffer], { type: mime });
  onProgress?.(100);

  return {
    blob: outBlob.type === mime ? outBlob : new Blob([outBlob], { type: mime }),
    fileName: `${fileStem(fileName)}.pptx`,
    mimeType: mime,
    conversionId: 'pdf-to-pptx',
    pageCount: pages.length,
    mode:
      textSlides > 0 && imageSlides > 0
        ? 'mixed'
        : imageSlides > 0
          ? 'image-pages'
          : 'editable-text',
    warningCodes,
    durationMs: Math.round(performance.now() - start),
  };
  } finally {
    await destroy();
  }
}

// ── PDF → JPG / PNG ──────────────────────────────────────────────────────────
async function convertPdfToImages(
  blob: Blob,
  fileName: string,
  target: 'jpg' | 'png',
  options: ConvertOptions,
  onProgress?: (pct: number) => void
): Promise<ConvertResult> {
  const start = performance.now();
  const fmt = target === 'jpg' ? 'jpeg' : 'png';
  const scale = options.renderScale || 1.6;
  const stem = fileStem(fileName);
  const quality = Math.max(0.4, Math.min(1, (options.quality ?? 92) / 100));
  const rawImages = await renderPdfToImages(blob, fmt, scale, onProgress, quality);
  const images: ConvertImageItem[] = rawImages.map((img, i) => ({
    name: `${stem}-page-${String(i + 1).padStart(3, '0')}.${target}`,
    blob: img.blob,
    dataUrl: img.dataUrl,
  }));

  if (images.length === 1) {
    return {
      blob: images[0].blob,
      fileName: images[0].name,
      mimeType: target === 'jpg' ? 'image/jpeg' : 'image/png',
      conversionId: target === 'jpg' ? 'pdf-to-jpg' : 'pdf-to-png',
      pageCount: 1,
      images,
      previewDataUrl: images[0].dataUrl,
      mode: 'raster-images',
      warningCodes: [],
      durationMs: Math.round(performance.now() - start),
    };
  }

  const zipBlob = await bundleImagesToZip(images.map((i) => ({ name: i.name, blob: i.blob })));
  return {
    blob: zipBlob,
    fileName: `${stem}-${target}-pages.zip`,
    mimeType: 'application/zip',
    conversionId: target === 'jpg' ? 'pdf-to-jpg' : 'pdf-to-png',
    pageCount: images.length,
    images,
    previewDataUrl: images[0]?.dataUrl,
    mode: 'raster-images',
    warningCodes: [],
    durationMs: Math.round(performance.now() - start),
  };
}

// ── Image ↔ Image ────────────────────────────────────────────────────────────
async function convertImageFormat(
  blob: Blob,
  fileName: string,
  conversionId: ConversionId,
  target: 'jpg' | 'png' | 'webp',
  options: ConvertOptions,
  onProgress?: (pct: number) => void
): Promise<ConvertResult> {
  const start = performance.now();
  onProgress?.(15);

  const img = await loadImageFromBlob(blob);
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;

  let outW = origW;
  let outH = origH;
  if (options.maxDimension && options.maxDimension > 0 && Math.max(origW, origH) > options.maxDimension) {
    const ratio = options.maxDimension / Math.max(origW, origH);
    outW = Math.max(1, Math.round(origW * ratio));
    outH = Math.max(1, Math.round(origH * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');

  if (target === 'jpg') {
    ctx.fillStyle = options.backgroundColor || '#FFFFFF';
    ctx.fillRect(0, 0, outW, outH);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, outW, outH);
  onProgress?.(60);

  const mime = target === 'jpg' ? 'image/jpeg' : target === 'webp' ? 'image/webp' : 'image/png';
  const quality = target === 'png' ? undefined : Math.max(0.2, Math.min(1, (options.quality ?? 90) / 100));
  const outBlob = await canvasToBlob(canvas, mime, quality);

  if (target === 'webp' && outBlob.type !== 'image/webp') {
    throw new Error('WEBP_UNSUPPORTED');
  }

  const previewDataUrl = canvas.toDataURL(mime, quality ?? 0.92);
  onProgress?.(100);

  return {
    blob: outBlob,
    fileName: `${fileStem(fileName)}.${target}`,
    mimeType: mime,
    conversionId,
    width: outW,
    height: outH,
    previewDataUrl,
    mode: 'direct-image',
    warningCodes: [],
    durationMs: Math.round(performance.now() - start),
  };
}

// ── Image(s) → PDF ───────────────────────────────────────────────────────────
async function convertImagesToPdf(
  files: Array<{ name: string; blob: Blob }>,
  options: ConvertOptions,
  onProgress?: (pct: number) => void
): Promise<ConvertResult> {
  const start = performance.now();
  const pageSize = options.pdfPageSize || 'fit';
  const pdf = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const img = await loadImageFromBlob(f.blob);
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0);
    const jpgBlob = await canvasToBlob(canvas, 'image/jpeg', Math.max(0.5, Math.min(1, (options.quality ?? 92) / 100)));
    const embedded = await pdf.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));

    if (pageSize === 'fit') {
      const page = pdf.addPage([embedded.width, embedded.height]);
      page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
    } else {
      const isLandscape = embedded.width > embedded.height;
      const baseW = pageSize === 'letter' ? 612 : 595.28;
      const baseH = pageSize === 'letter' ? 792 : 841.89;
      const pw = isLandscape ? baseH : baseW;
      const ph = isLandscape ? baseW : baseH;
      const margin = 24;
      const scale = Math.min((pw - margin * 2) / embedded.width, (ph - margin * 2) / embedded.height);
      const dw = embedded.width * scale;
      const dh = embedded.height * scale;
      const page = pdf.addPage([pw, ph]);
      page.drawImage(embedded, {
        x: (pw - dw) / 2,
        y: (ph - dh) / 2,
        width: dw,
        height: dh,
      });
    }

    onProgress?.(Math.round(((i + 1) / files.length) * 95));
    await yieldToUi();
  }

  const outBytes = await pdf.save({ useObjectStreams: true });
  onProgress?.(100);
  return {
    blob: new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }),
    fileName: `${fileStem(files[0].name)}.pdf`,
    mimeType: 'application/pdf',
    conversionId: 'image-to-pdf',
    pageCount: files.length,
    mode: 'pdf',
    warningCodes: [],
    durationMs: Math.round(performance.now() - start),
  };
}

/**
 * Unified Image Converter entry point handling any JPG/PNG/WebP -> JPG/PNG/WebP
 * conversion (including re-encoding/resizing when source and target formats match).
 */
export async function convertUnifiedImage(
  blob: Blob,
  fileName: string,
  target: ImageFormat,
  options: ConvertOptions = {},
  onProgress?: (pct: number) => void
): Promise<ConvertResult> {
  const source = detectImageFormat(fileName, blob.type) ?? 'png';
  const mappedPair = resolveImageConversionPair(source, target);
  const fallbackId: ConversionId =
    target === 'jpg' ? 'png-to-jpg' : target === 'webp' ? 'png-to-webp' : 'jpg-to-png';
  return convertImageFormat(
    blob,
    fileName,
    mappedPair ?? fallbackId,
    target,
    options,
    onProgress
  );
}

export async function runConversion(
  conversionId: ConversionId,
  files: Array<{ name: string; blob: Blob }>,
  options: ConvertOptions = {},
  onProgress?: (pct: number) => void
): Promise<ConvertResult> {
  if (!files.length || !files[0].blob || files[0].blob.size === 0) {
    throw new Error('The selected file is empty.');
  }
  const primary = files[0];

  switch (conversionId) {
    case 'pdf-to-docx':
      return convertPdfToDocx(primary.blob, primary.name, onProgress);
    case 'pdf-to-xlsx':
      return convertPdfToXlsx(primary.blob, primary.name, onProgress);
    case 'pdf-to-pptx':
      return convertPdfToPptx(primary.blob, primary.name, options, onProgress);
    case 'pdf-to-jpg':
      return convertPdfToImages(primary.blob, primary.name, 'jpg', options, onProgress);
    case 'pdf-to-png':
      return convertPdfToImages(primary.blob, primary.name, 'png', options, onProgress);
    case 'jpg-to-png':
      return convertImageFormat(primary.blob, primary.name, conversionId, 'png', options, onProgress);
    case 'png-to-jpg':
      return convertImageFormat(primary.blob, primary.name, conversionId, 'jpg', options, onProgress);
    case 'jpg-to-webp':
      return convertImageFormat(primary.blob, primary.name, conversionId, 'webp', options, onProgress);
    case 'png-to-webp':
      return convertImageFormat(primary.blob, primary.name, conversionId, 'webp', options, onProgress);
    case 'webp-to-jpg':
      return convertImageFormat(primary.blob, primary.name, conversionId, 'jpg', options, onProgress);
    case 'webp-to-png':
      return convertImageFormat(primary.blob, primary.name, conversionId, 'png', options, onProgress);
    case 'image-to-pdf':
      return convertImagesToPdf(files, options, onProgress);
  }
}
