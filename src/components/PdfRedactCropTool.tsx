import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { DocumentItem } from '../types';
import { TranslationStrings } from '../i18n/translations';
import {
  PdfRedactionBox,
  getPdfPageCount,
  openPdfJsDocumentWithCleanup,
  redactAndCropPdf,
  renderPdfPageToCanvas,
} from '../utils/pdfTools';
import { formatBytes } from '../utils/helpers';
import { notifyDownloadResult, saveFileBlob } from '../utils/download';
import { getDocumentBlob } from '../utils/storage';
import { iconFgClass } from '../theme/iconColors';
import { USE_AUTHENTIC_FORMAT_ICONS } from './FileFormatGlyph';
import { ToolGlyph } from './ToolGlyph';

interface PdfRedactCropToolProps {
  t: TranslationStrings;
  documents: DocumentItem[];
  onSaveOutput: (
    blob: Blob,
    name: string,
    kind: DocumentItem['kind'],
    pageCount?: number
  ) => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
  initialPdfFile?: { key: number; name: string; blob: Blob; pageCount?: number } | null;
}

export const PdfRedactCropTool: React.FC<PdfRedactCropToolProps> = ({
  t,
  documents,
  onSaveOutput,
  onToast,
  initialPdfFile = null,
}) => {
  const [pdfFile, setPdfFile] = useState<{ name: string; blob: Blob; pageCount: number } | null>(null);
  const [pdfProxy, setPdfProxy] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);

  const [redactions, setRedactions] = useState<PdfRedactionBox[]>([]);
  const [draftBox, setDraftBox] = useState<Omit<PdfRedactionBox, 'pageNumber'> | null>(null);
  const dragStartRef = useRef<{ xPct: number; yPct: number } | null>(null);

  const [cropTop, setCropTop] = useState(0);
  const [cropRight, setCropRight] = useState(0);
  const [cropBottom, setCropBottom] = useState(0);
  const [cropLeft, setCropLeft] = useState(0);
  const [applyCropAll, setApplyCropAll] = useState(true);

  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [outputPdf, setOutputPdf] = useState<{ blob: Blob; name: string; pageCount: number } | null>(null);

  const baseImageRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const destroyProxyRef = useRef<(() => Promise<void>) | null>(null);
  const loadSeqRef = useRef(0);

  const pdfDocs = documents.filter((d) => d.kind === 'pdf');

  useEffect(() => {
    return () => {
      if (destroyProxyRef.current) {
        void destroyProxyRef.current();
        destroyProxyRef.current = null;
      }
    };
  }, []);

  const loadPdf = async (blob: Blob, name: string) => {
    const seq = ++loadSeqRef.current;
    try {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const { doc: proxy, destroy } = await openPdfJsDocumentWithCleanup(bytes);
      if (seq !== loadSeqRef.current) {
        await destroy();
        return;
      }
      if (destroyProxyRef.current) {
        void destroyProxyRef.current();
      }
      destroyProxyRef.current = destroy;
      setPdfProxy(proxy);
      setPdfFile({ name, blob, pageCount: proxy.numPages });
      setPageNumber(1);
      setRedactions([]);
      setCropTop(0);
      setCropRight(0);
      setCropBottom(0);
      setCropLeft(0);
      setOutputPdf(null);
    } catch {
      onToast(t.common.error, 'error');
    }
  };

  useEffect(() => {
    if (!initialPdfFile) return;
    void loadPdf(initialPdfFile.blob, initialPdfFile.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPdfFile?.key]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    await loadPdf(f, f.name);
  };

  const handleLibraryPick = async (doc: DocumentItem) => {
    const blob = await getDocumentBlob(doc.id);
    if (!blob) return;
    await loadPdf(blob, doc.name);
  };

  // Render active page to cached offscreen canvas
  useEffect(() => {
    if (!pdfProxy) return;
    let cancelled = false;
    (async () => {
      const rendered = await renderPdfPageToCanvas(pdfProxy, pageNumber, 1.35, false);
      if (cancelled) return;
      baseImageRef.current = rendered;
      drawComposite();
    })();
    return () => {
      cancelled = true;
    };
  }, [pdfProxy, pageNumber]);

  const drawComposite = () => {
    const base = baseImageRef.current;
    const dst = overlayCanvasRef.current;
    if (!base || !dst) return;
    dst.width = base.width;
    dst.height = base.height;
    const ctx = dst.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(base, 0, 0);

    // Draw saved redaction rectangles on current page
    ctx.fillStyle = '#000000';
    for (const box of redactions) {
      if (box.pageNumber !== pageNumber) continue;
      ctx.fillRect(
        box.xPct * dst.width,
        box.yPct * dst.height,
        box.wPct * dst.width,
        box.hPct * dst.height
      );
    }

    // Draw live draft box
    if (draftBox && draftBox.wPct > 0.005 && draftBox.hPct > 0.005) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(
        draftBox.xPct * dst.width,
        draftBox.yPct * dst.height,
        draftBox.wPct * dst.width,
        draftBox.hPct * dst.height
      );
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(
        draftBox.xPct * dst.width,
        draftBox.yPct * dst.height,
        draftBox.wPct * dst.width,
        draftBox.hPct * dst.height
      );
    }

    // Draw margin crop preview guide
    if (cropTop > 0 || cropRight > 0 || cropBottom > 0 || cropLeft > 0) {
      const cx = (cropLeft / 100) * dst.width;
      const cy = (cropTop / 100) * dst.height;
      const cw = Math.max(8, ((100 - cropLeft - cropRight) / 100) * dst.width);
      const ch = Math.max(8, ((100 - cropTop - cropBottom) / 100) * dst.height);
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(0, 0, dst.width, cy);
      ctx.fillRect(0, cy + ch, dst.width, dst.height - (cy + ch));
      ctx.fillRect(0, cy, cx, ch);
      ctx.fillRect(cx + cw, cy, dst.width - (cx + cw), ch);
      ctx.strokeStyle = '#0A0A0A';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(cx, cy, cw, ch);
      ctx.restore();
    }
  };

  useEffect(() => {
    drawComposite();
  }, [redactions, draftBox, cropTop, cropRight, cropBottom, cropLeft, pageNumber]);

  const getPointerPct = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      xPct: Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width))),
      yPct: Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height))),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPointerPct(e);
    dragStartRef.current = pt;
    setDraftBox({ xPct: pt.xPct, yPct: pt.yPct, wPct: 0, hPct: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStartRef.current) return;
    const pt = getPointerPct(e);
    const start = dragStartRef.current;
    setDraftBox({
      xPct: Math.min(start.xPct, pt.xPct),
      yPct: Math.min(start.yPct, pt.yPct),
      wPct: Math.abs(pt.xPct - start.xPct),
      hPct: Math.abs(pt.yPct - start.yPct),
    });
  };

  const handlePointerUp = () => {
    if (!dragStartRef.current) return;
    if (draftBox && draftBox.wPct > 0.01 && draftBox.hPct > 0.01) {
      setRedactions((prev) => [...prev, { pageNumber, ...draftBox }]);
    }
    dragStartRef.current = null;
    setDraftBox(null);
  };

  const currentPageBoxes = redactions.filter((r) => r.pageNumber === pageNumber);

  const handleExport = async () => {
    if (!pdfFile) return;
    setBusy(true);
    setProgress(0);
    try {
      const out = await redactAndCropPdf(
        pdfFile.blob,
        redactions,
        {
          topPct: cropTop / 100,
          rightPct: cropRight / 100,
          bottomPct: cropBottom / 100,
          leftPct: cropLeft / 100,
          applyToAll: applyCropAll,
          targetPage: pageNumber,
        },
        (pct) => setProgress(pct)
      );
      const count = await getPdfPageCount(out);
      const base = pdfFile.name.replace(/\.[^.]+$/, '');
      setOutputPdf({
        blob: out,
        name: `${base}-redacted.pdf`,
        pageCount: count,
      });
      onToast(t.tools.processingDone, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : t.common.error, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* File Picker */}
      <div className="rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="cutify-tool-interactive flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="upload" className="h-4 w-4 shrink-0" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {t.common.uploadFile}
          </button>
          {pdfDocs.length > 0 && (
            <select
              defaultValue=""
              aria-label={t.tools.useLibraryDoc}
              onChange={(e) => {
                const doc = pdfDocs.find((d) => d.id === e.target.value);
                if (doc) handleLibraryPick(doc);
                e.target.value = '';
              }}
              className="min-h-[44px] rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-xs text-theme-text"
            >
              <option value="">{t.tools.useLibraryDoc}</option>
              {pdfDocs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
          {pdfFile && (
            <span className="ml-auto font-mono text-xs tabular-nums text-theme-muted">
              {pdfFile.name} · {pdfFile.pageCount} {t.common.pages} · {formatBytes(pdfFile.blob.size)}
            </span>
          )}
        </div>
      </div>

      {pdfFile && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          {/* Interactive Page Canvas */}
          <div className="space-y-3 rounded-2xl border border-theme-border bg-theme-surface p-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={pageNumber <= 1}
                  onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                  aria-label={t.common.previous}
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-theme-border bg-theme-soft text-theme-text disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-2 font-mono text-xs tabular-nums text-theme-text">
                  {t.common.page} {pageNumber} / {pdfFile.pageCount}
                </span>
                <button
                  type="button"
                  disabled={pageNumber >= pdfFile.pageCount}
                  onClick={() => setPageNumber((p) => Math.min(pdfFile.pageCount, p + 1))}
                  aria-label={t.common.next}
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-theme-border bg-theme-soft text-theme-text disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {currentPageBoxes.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setRedactions((prev) => {
                      const lastIdx = prev.map((r) => r.pageNumber).lastIndexOf(pageNumber);
                      if (lastIdx === -1) return prev;
                      return prev.filter((_, idx) => idx !== lastIdx);
                    })
                  }
                  className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-medium text-theme-text hover:border-theme-border-strong"
                >
                  {USE_AUTHENTIC_FORMAT_ICONS ? (
                    <ToolGlyph kind="trash" className="h-4 w-4 shrink-0" />
                  ) : (
                    <Trash2 className={`h-3.5 w-3.5 ${iconFgClass('rose')}`} />
                  )}
                  Undo Redaction ({currentPageBoxes.length})
                </button>
              )}
            </div>

            <p className="text-xs text-theme-muted">
              Drag directly across the page to place permanent black redaction boxes over sensitive text.
            </p>

            <div className="flex justify-center overflow-auto rounded-xl border border-theme-border bg-theme-soft p-3">
              <canvas
                ref={overlayCanvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="max-h-[520px] max-w-full cursor-crosshair touch-none rounded bg-white shadow-xs"
              />
            </div>
          </div>

          {/* Crop Margins & Export Controls */}
          <div className="space-y-5 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-theme-muted">
                  Trim Page Margins (%)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setCropTop(0);
                    setCropRight(0);
                    setCropBottom(0);
                    setCropLeft(0);
                  }}
                  className="text-xs font-medium text-theme-muted hover:text-theme-text hover:underline"
                >
                  {t.common.reset}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Top', val: cropTop, set: setCropTop },
                  { label: 'Bottom', val: cropBottom, set: setCropBottom },
                  { label: 'Left', val: cropLeft, set: setCropLeft },
                  { label: 'Right', val: cropRight, set: setCropRight },
                ].map((edge) => (
                  <label key={edge.label} className="block space-y-1 text-xs text-theme-muted">
                    <span className="flex justify-between">
                      <span>{edge.label}</span>
                      <span className="font-mono tabular-nums text-theme-text">{edge.val}%</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={35}
                      value={edge.val}
                      onChange={(e) => edge.set(Number(e.target.value))}
                      className="w-full accent-theme-accent"
                    />
                  </label>
                ))}
              </div>

              <label className="flex items-center gap-2 pt-1 text-xs text-theme-text">
                <input
                  type="checkbox"
                  checked={applyCropAll}
                  onChange={(e) => setApplyCropAll(e.target.checked)}
                  className="accent-theme-accent"
                />
                Apply margin crop to all pages
              </label>
            </div>

            <div className="space-y-1 border-t border-theme-border pt-4 text-xs text-theme-muted">
              <p className="font-mono tabular-nums">
                Redaction boxes placed: {redactions.length}
              </p>
              <p>
                Redacted pages are flattened cleanly so underlying hidden text cannot be copied out.
              </p>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleExport}
              className="cutify-tool-interactive flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-theme-accent px-5 py-2.5 text-sm font-medium text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active disabled:bg-theme-disabled disabled:text-theme-disabled-text"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {busy && progress !== null ? `${t.common.processing} ${progress}%` : t.tools.runTool}
            </button>
          </div>
        </div>
      )}

      {outputPdf && (
        <div className="flex flex-col gap-3 rounded-2xl border border-theme-border-strong bg-theme-surface p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-sm font-semibold text-theme-text">
              {t.tools.processingDone}
            </h3>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-theme-muted">
              {outputPdf.name} · {outputPdf.pageCount} {t.common.pages} · {formatBytes(outputPdf.blob.size)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await onSaveOutput(outputPdf.blob, outputPdf.name, 'pdf', outputPdf.pageCount);
                onToast(t.common.savedToLibrary, 'success');
              }}
              className="min-h-[40px] whitespace-nowrap rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
            >
              {t.scanner.saveToLibrary}
            </button>
            <button
              type="button"
              onClick={async () => {
                const res = await saveFileBlob(outputPdf.blob, outputPdf.name);
                notifyDownloadResult(res, t, onToast);
              }}
              className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-theme-accent px-4 py-2 text-xs font-medium text-theme-on-accent hover:bg-theme-accent-hover"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="download" className="h-4 w-4 shrink-0" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              {t.common.download}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
