import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  FolderOpen,
  Images,
  Loader2,
  Share2,
  Upload,
} from 'lucide-react';
import { DocumentItem } from '../types';
import { TranslationStrings } from '../i18n/translations';
import {
  bundleImagesToZip,
  getPdfPageCount,
  renderPdfToImages,
} from '../utils/pdfTools';
import { formatBytes } from '../utils/helpers';
import { notifyDownloadResult, saveFileBlob, shareFileBlob } from '../utils/download';
import { getDocumentBlob } from '../utils/storage';
import { USE_AUTHENTIC_FORMAT_ICONS } from './FileFormatGlyph';
import { ToolGlyph } from './ToolGlyph';

interface PdfToImagesToolProps {
  t: TranslationStrings;
  documents: DocumentItem[];
  initialPdfFile?: { key: number; name: string; blob: Blob; pageCount?: number } | null;
  onSaveOutput: (
    blob: Blob,
    name: string,
    kind: DocumentItem['kind'],
    pageCount?: number
  ) => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const PdfToImagesTool: React.FC<PdfToImagesToolProps> = ({
  t,
  documents,
  initialPdfFile = null,
  onSaveOutput,
  onToast,
}) => {
  const pti = t.tools.pdfToImages;
  const inputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<{
    name: string;
    blob: Blob;
    pageCount?: number;
  } | null>(null);
  const [format, setFormat] = useState<'jpg' | 'png'>('jpg');
  const [scale, setScale] = useState<number>(1.6);
  const [quality, setQuality] = useState<number>(92);

  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [images, setImages] = useState<{ name: string; blob: Blob; dataUrl: string }[]>([]);
  const [zipResult, setZipResult] = useState<{ blob: Blob; name: string } | null>(null);

  const pdfDocs = documents.filter(
    (d) => d.kind === 'pdf' || d.name.toLowerCase().endsWith('.pdf')
  );

  useEffect(() => {
    if (!initialPdfFile) return;
    let cancelled = false;
    (async () => {
      const pageCount =
        initialPdfFile.pageCount ??
        (await getPdfPageCount(initialPdfFile.blob).catch(() => undefined));
      if (cancelled) return;
      setSourceFile({
        name: initialPdfFile.name,
        blob: initialPdfFile.blob,
        pageCount,
      });
      setImages([]);
      setZipResult(null);
    })();
    return () => {
      cancelled = true;
    };
  }, [initialPdfFile]);

  const loadSource = async (name: string, blob: Blob, knownPages?: number) => {
    const pageCount = knownPages ?? (await getPdfPageCount(blob).catch(() => undefined));
    setSourceFile({ name, blob, pageCount });
    setImages([]);
    setZipResult(null);
    setProgress(0);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    await loadSource(f.name, f);
  };

  const handleLibraryPick = async (doc: DocumentItem) => {
    const blob = await getDocumentBlob(doc.id);
    if (!blob) {
      onToast(t.common.error, 'error');
      return;
    }
    await loadSource(doc.name, blob, doc.pageCount);
  };

  const handleConvert = async () => {
    if (!sourceFile) return;
    setBusy(true);
    setProgress(0);
    setImages([]);
    setZipResult(null);
    try {
      const stem = sourceFile.name.replace(/\.[^.]+$/, '') || 'document';
      const rendered = await renderPdfToImages(
        sourceFile.blob,
        format === 'jpg' ? 'jpeg' : 'png',
        scale,
        (pct) => setProgress(pct),
        quality / 100
      );
      const renamed = rendered.map((item, idx) => ({
        ...item,
        name: `${stem}-page-${String(idx + 1).padStart(3, '0')}.${format}`,
      }));
      setImages(renamed);
      const zipBlob = await bundleImagesToZip(
        renamed.map((r) => ({ name: r.name, blob: r.blob }))
      );
      setZipResult({
        blob: zipBlob,
        name: `${stem}-${format}-pages.zip`,
      });
      onToast(t.tools.processingDone, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : t.common.error, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Source Picker */}
      <section className="rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="cutify-tool-interactive flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="upload" className="h-4 w-4 shrink-0" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {t.common.uploadFile}
          </button>

          {pdfDocs.length > 0 && (
            <div className="flex items-center gap-2">
              {!USE_AUTHENTIC_FORMAT_ICONS && (
                <FolderOpen className="h-4 w-4 text-theme-muted" />
              )}
              <select
                defaultValue=""
                aria-label={t.tools.useLibraryDoc}
                onChange={(e) => {
                  const found = pdfDocs.find((d) => d.id === e.target.value);
                  if (found) void handleLibraryPick(found);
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
            </div>
          )}
        </div>

        {sourceFile ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-theme-border bg-theme-soft px-3.5 py-2.5 text-xs">
            <span className="truncate font-medium text-theme-text">{sourceFile.name}</span>
            <span className="font-mono tabular-nums text-theme-muted">
              {formatBytes(sourceFile.blob.size)}
              {sourceFile.pageCount ? ` · ${sourceFile.pageCount} ${t.common.pages}` : ''}
            </span>
          </div>
        ) : (
          <p className="mt-3 text-xs text-theme-muted">{t.tools.selectPdfFirst}</p>
        )}
      </section>

      {/* Conversion Controls */}
      {sourceFile && (
        <section className="space-y-4 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
          <div>
            <label className="block text-xs font-medium text-theme-muted">
              {pti.formatLabel}
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {(['jpg', 'png'] as const).map((fmt) => {
                const active = format === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => {
                      setFormat(fmt);
                      setImages([]);
                      setZipResult(null);
                    }}
                    className={`cutify-tool-interactive flex min-h-[48px] flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-left transition-colors ${
                      active
                        ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                        : 'border-theme-border bg-theme-soft text-theme-text hover:border-theme-accent'
                    }`}
                  >
                    <span className="text-xs font-bold uppercase">{fmt}</span>
                    <span
                      className={`text-[11px] ${
                        active ? 'text-white/85' : 'text-theme-muted'
                      }`}
                    >
                      {fmt === 'jpg' ? pti.jpgDesc : pti.pngDesc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs text-theme-muted">
                <span>{pti.renderScaleLabel}</span>
                <span className="font-mono font-semibold tabular-nums text-theme-accent-text">
                  {scale.toFixed(1)}× ({Math.round(scale * 72)} DPI)
                </span>
              </div>
              <input
                type="range"
                min={1.0}
                max={2.6}
                step={0.2}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="mt-2 w-full accent-theme-accent"
              />
            </div>

            {format === 'jpg' && (
              <div>
                <div className="flex justify-between text-xs text-theme-muted">
                  <span>{pti.qualityLabel}</span>
                  <span className="font-mono font-semibold tabular-nums text-theme-accent-text">
                    {quality}%
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-2 w-full accent-theme-accent"
                />
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={handleConvert}
              className="cutify-tool-interactive flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-theme-accent px-5 py-2.5 text-sm font-semibold text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active disabled:bg-theme-disabled disabled:text-theme-disabled-text sm:w-auto"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Images className="h-4 w-4" />
              )}
              {busy ? `${pti.rendering} ${progress}%` : pti.convertBtn}
            </button>

            {busy && (
              <div className="h-2 w-full overflow-hidden rounded-full bg-theme-muted-surface">
                <div
                  className="h-full rounded-full bg-theme-accent transition-[width] duration-200"
                  style={{ width: `${Math.max(4, progress)}%` }}
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Result Summary & Individual Image Grid */}
      {zipResult && images.length > 0 && (
        <section className="space-y-4 rounded-2xl border border-[var(--color-success-border)] bg-theme-surface p-5 shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h3 className="font-display text-sm font-semibold text-[var(--color-success-text)]">
                {t.tools.processingDone}
              </h3>
              <p className="mt-0.5 truncate font-mono text-xs tabular-nums text-theme-muted">
                {zipResult.name} · {formatBytes(zipResult.blob.size)} · {images.length}{' '}
                {t.common.pages}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onSaveOutput(zipResult.blob, zipResult.name, 'zip', images.length);
                  onToast(t.common.savedToLibrary, 'success');
                }}
                className="min-h-[44px] whitespace-nowrap rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
              >
                {pti.saveZipLibrary}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await saveFileBlob(zipResult.blob, zipResult.name);
                  notifyDownloadResult(res, t, onToast);
                }}
                className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-theme-accent px-4 py-2 text-xs font-semibold text-theme-on-accent hover:bg-theme-accent-hover"
              >
                {USE_AUTHENTIC_FORMAT_ICONS ? (
                  <ToolGlyph kind="download" className="h-4 w-4 shrink-0" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                {pti.downloadZip}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await shareFileBlob(zipResult.blob, zipResult.name);
                  notifyDownloadResult(res, t, onToast);
                }}
                className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-3.5 py-2 text-xs font-medium text-theme-text"
              >
                {USE_AUTHENTIC_FORMAT_ICONS ? (
                  <ToolGlyph kind="share" className="h-4 w-4 shrink-0" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
                {pti.shareZip}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {images.map((img) => (
              <div
                key={img.name}
                className="flex flex-col rounded-xl border border-theme-border bg-theme-soft p-2.5"
              >
                <img
                  src={img.dataUrl}
                  alt={img.name}
                  className="aspect-[3/4] w-full rounded-lg bg-white object-contain"
                />
                <p className="mt-2 truncate font-mono text-[11px] text-theme-muted">
                  {img.name} · {formatBytes(img.blob.size)}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await saveFileBlob(img.blob, img.name);
                      notifyDownloadResult(res, t, onToast);
                    }}
                    className="flex min-h-[40px] flex-1 items-center justify-center rounded-lg bg-theme-surface px-2 py-1 text-[11px] font-semibold text-theme-accent-text hover:border-theme-accent border border-theme-border"
                  >
                    {t.common.download}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onSaveOutput(img.blob, img.name, 'image');
                      onToast(t.common.savedToLibrary, 'success');
                    }}
                    className="flex min-h-[40px] items-center justify-center rounded-lg bg-theme-navy px-2.5 py-1 text-[11px] font-medium text-theme-on-navy hover:bg-theme-navy-hover"
                  >
                    {pti.saveImageLibrary}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
