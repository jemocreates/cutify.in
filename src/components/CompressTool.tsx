import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileImage,
  FileText,
  FolderOpen,
  Info,
  Loader2,
  Minimize2,
  Share2,
  Upload,
} from 'lucide-react';
import { DocumentItem } from '../types';
import { TranslationStrings } from '../i18n/translations';
import {
  COMPRESS_PRESET_TARGETS,
  CompressFormat,
  CompressQualityPreset,
  CompressResult,
  compressFile,
  detectCompressFileType,
  parseTargetBytes,
  qualityPresetToValue,
} from '../utils/compressEngine';
import { getPdfPageCount, openPdfJsDocumentWithCleanup, renderPdfPageToCanvas } from '../utils/pdfTools';
import { loadImageFromBlob } from '../utils/imageProcessor';
import { formatBytes } from '../utils/helpers';
import { notifyDownloadResult, saveFileBlob, shareFileBlob } from '../utils/download';
import { getDocumentBlob } from '../utils/storage';
import { iconChipClass, iconFgClass } from '../theme/iconColors';
import { FileFormatGlyph, USE_AUTHENTIC_FORMAT_ICONS } from './FileFormatGlyph';
import { ToolGlyph } from './ToolGlyph';

interface CompressToolProps {
  t: TranslationStrings;
  documents: DocumentItem[];
  onSaveOutput: (
    blob: Blob,
    name: string,
    kind: DocumentItem['kind'],
    pageCount?: number
  ) => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
  initialMode?: 'all' | 'pdf' | 'image';
  initialPdfFile?: { key: number; name: string; blob: Blob; pageCount?: number } | null;
}

interface SourceFileInfo {
  name: string;
  blob: Blob;
  format: CompressFormat;
  size: number;
  pageCount?: number;
  width?: number;
  height?: number;
}

export const CompressTool: React.FC<CompressToolProps> = ({
  t,
  documents,
  onSaveOutput,
  onToast,
  initialMode = 'all',
  initialPdfFile = null,
}) => {
  const cs = t.compressStudio;
  const inputRef = useRef<HTMLInputElement>(null);

  const [source, setSource] = useState<SourceFileInfo | null>(null);
  const [dragging, setDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [targetMode, setTargetMode] = useState<'none' | 'preset' | 'custom'>('none');
  const [selectedPresetBytes, setSelectedPresetBytes] = useState<number>(500 * 1024);
  const [customValue, setCustomValue] = useState<string>('300');
  const [customUnit, setCustomUnit] = useState<'KB' | 'MB'>('KB');

  const [qualityPreset, setQualityPreset] = useState<CompressQualityPreset>('medium');
  const [quality, setQuality] = useState<number>(68);

  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number>(0);
  const [result, setResult] = useState<CompressResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const acceptAttr =
    initialMode === 'pdf'
      ? 'application/pdf,.pdf'
      : initialMode === 'image'
        ? 'image/jpeg,.jpg,.jpeg,image/png,.png,image/webp,.webp'
        : 'application/pdf,.pdf,image/jpeg,.jpg,.jpeg,image/png,.png,image/webp,.webp';

  const libraryFiles = documents.filter((d) => {
    const detected = detectCompressFileType(d.name, d.mimeType);
    if (initialMode === 'pdf') return d.kind === 'pdf' || detected === 'pdf';
    if (initialMode === 'image') {
      return (
        d.kind === 'image' ||
        d.kind === 'photo' ||
        d.kind === 'scan' ||
        (detected !== null && detected !== 'pdf')
      );
    }
    return (
      d.kind === 'pdf' ||
      d.kind === 'image' ||
      d.kind === 'photo' ||
      d.kind === 'scan' ||
      detected !== null
    );
  });

  // Manage preview object URL cleanly
  useEffect(() => {
    let activeUrl: string | null = null;
    let cancelled = false;

    if (!result) {
      setPreviewUrl(null);
      return;
    }

    (async () => {
      try {
        if (result.format === 'pdf') {
          const bytes = new Uint8Array(await result.blob.arrayBuffer());
          const { doc, destroy } = await openPdfJsDocumentWithCleanup(bytes);
          try {
            const canvas = await renderPdfPageToCanvas(doc, 1, 1.0);
            if (cancelled) return;
            setPreviewUrl(canvas.toDataURL('image/jpeg', 0.85));
          } finally {
            await destroy();
          }
        } else {
          activeUrl = URL.createObjectURL(result.blob);
          if (!cancelled) setPreviewUrl(activeUrl);
        }
      } catch {
        if (!cancelled) setPreviewUrl(null);
      }
    })();

    return () => {
      cancelled = true;
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [result]);

  useEffect(() => {
    if (!initialPdfFile || initialMode === 'image') return;
    void ingestFile(initialPdfFile.name, initialPdfFile.blob);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPdfFile?.key]);

  const ingestFile = async (name: string, blob: Blob) => {
    setErrorMsg(null);
    setResult(null);
    setProgress(0);

    const detected = detectCompressFileType(name, blob.type);
    if (!detected) {
      setSource(null);
      setErrorMsg(cs.invalidFile);
      onToast(cs.invalidFile, 'error');
      return;
    }

    const info: SourceFileInfo = {
      name,
      blob,
      format: detected,
      size: blob.size,
    };

    try {
      if (detected === 'pdf') {
        info.pageCount = await getPdfPageCount(blob);
      } else {
        const img = await loadImageFromBlob(blob);
        info.width = img.naturalWidth || img.width;
        info.height = img.naturalHeight || img.height;
      }
    } catch {
      // Keep basic metadata even if preview probe fails
    }

    setSource(info);
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    await ingestFile(f.name, f);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (!f) return;
    await ingestFile(f.name, f);
  };

  const handleLibraryPick = async (doc: DocumentItem) => {
    const blob = await getDocumentBlob(doc.id);
    if (!blob) {
      onToast(t.common.error, 'error');
      return;
    }
    await ingestFile(doc.name, blob);
  };

  const activeTargetBytes =
    targetMode === 'preset'
      ? selectedPresetBytes
      : targetMode === 'custom'
        ? parseTargetBytes(Number(customValue), customUnit)
        : null;

  const handleCompress = async () => {
    if (!source) return;
    setBusy(true);
    setProgress(4);
    setResult(null);
    setErrorMsg(null);

    try {
      const res = await compressFile(
        source.blob,
        source.name,
        {
          targetBytes: activeTargetBytes,
          quality,
          preset: qualityPreset,
        },
        (pct) => setProgress(pct)
      );
      setResult(res);
    } catch (err) {
      const msg =
        err instanceof Error && err.message === 'WEBP_UNSUPPORTED'
          ? cs.webpUnsupported
          : err instanceof Error
            ? err.message
            : t.common.error;
      setErrorMsg(msg);
      onToast(msg, 'error');
    } finally {
      setBusy(false);
    }
  };

  const methodLabel = (r: CompressResult): string => {
    switch (r.methodUsed) {
      case 'lossless-structure':
        return cs.methodLosslessPdf;
      case 'adaptive-raster':
        return cs.methodAdaptivePdf;
      case 'lossless-png':
        return cs.methodLosslessPng;
      case 'quantized-png':
        return cs.methodQuantizedPng;
      case 'original-kept':
        return cs.methodOriginalKept;
      default:
        return cs.methodLossyImage;
    }
  };

  const formatBadge = (fmt: CompressFormat) => fmt.toUpperCase();

  return (
    <div className="space-y-5">
      <input
        ref={inputRef}
        type="file"
        accept={acceptAttr}
        onChange={handleFileInput}
        className="hidden"
      />

      {/* Upload / Drag-and-Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border border-dashed p-6 transition-colors duration-200 ${
          dragging
            ? 'border-theme-accent bg-theme-accent-soft'
            : 'border-theme-border-strong bg-theme-surface'
        }`}
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="cutify-tool-interactive flex items-center gap-2 rounded-xl bg-theme-navy px-5 py-2.5 text-sm font-medium text-theme-on-navy hover:bg-theme-navy-hover"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="upload" className="h-4 w-4 shrink-0" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {source ? cs.changeFile : t.common.uploadFile}
          </button>
          <p className="text-xs text-theme-muted">{cs.dropHint}</p>
          <p className="text-[11px] text-theme-muted/85">{cs.supportedFormats}</p>

          {libraryFiles.length > 0 && (
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
              <span className="flex items-center gap-1 text-[11px] text-theme-muted">
                {USE_AUTHENTIC_FORMAT_ICONS ? (
                  <ToolGlyph kind="documents" className="h-4 w-4 shrink-0" />
                ) : (
                  <FolderOpen className="h-3.5 w-3.5" />
                )}
                {t.tools.useLibraryDoc}:
              </span>
              {libraryFiles.slice(0, 4).map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => handleLibraryPick(doc)}
                  className="cutify-tool-interactive max-w-[180px] truncate rounded-lg border border-theme-border bg-theme-soft px-2.5 py-1 text-[11px] text-theme-text"
                >
                  {doc.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] p-4 text-xs text-[var(--color-danger-text)]">
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <ToolGlyph kind="warning" className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${iconFgClass('rose')}`} />
          )}
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Source File Info */}
      {source && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-theme-border bg-theme-surface p-4 text-theme-text shadow-xs">
          <div className="flex min-w-0 items-center gap-3">
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center">
                <FileFormatGlyph
                  kind={source.format === 'pdf' ? 'pdf' : 'image'}
                  badge={source.format === 'pdf' ? undefined : formatBadge(source.format)}
                  className="h-10 w-10"
                />
              </span>
            ) : (
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconChipClass(
                  source.format === 'pdf' ? 'red' : 'blue'
                )}`}
              >
                {source.format === 'pdf' ? (
                  <FileText className="h-5 w-5" />
                ) : (
                  <FileImage className="h-5 w-5" />
                )}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-theme-text">{source.name}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-theme-muted">
                <span className="rounded-md bg-theme-soft px-1.5 py-0.5 font-semibold text-theme-text">
                  {formatBadge(source.format)}
                </span>
                <span>{formatBytes(source.size)}</span>
                {source.pageCount ? (
                  <span>
                    {source.pageCount} {t.common.pages}
                  </span>
                ) : null}
                {source.width && source.height ? (
                  <span>
                    {source.width} × {source.height} px
                  </span>
                ) : null}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Compression Settings */}
      {source && (
        <div className="space-y-5 rounded-2xl border border-theme-border bg-theme-surface p-5 text-theme-text shadow-xs">
          {/* Target File Size */}
          <div className="space-y-2.5">
            <div>
              <h3 className="font-display text-sm font-semibold text-theme-text">{cs.targetSizeTitle}</h3>
              <p className="mt-0.5 text-[11px] leading-relaxed text-theme-muted">
                {cs.targetSizeHint}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTargetMode('none')}
                className={`cutify-tool-interactive rounded-xl border px-3 py-1.5 text-xs font-medium ${
                  targetMode === 'none'
                    ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                    : 'border-theme-border bg-theme-soft text-theme-text'
                }`}
              >
                {cs.noTarget}
              </button>
              {COMPRESS_PRESET_TARGETS.map((p) => {
                const active = targetMode === 'preset' && selectedPresetBytes === p.bytes;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setTargetMode('preset');
                      setSelectedPresetBytes(p.bytes);
                    }}
                    className={`cutify-tool-interactive rounded-xl border px-3 py-1.5 font-mono text-xs font-medium ${
                      active
                        ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                        : 'border-theme-border bg-theme-soft text-theme-text'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setTargetMode('custom')}
                className={`cutify-tool-interactive rounded-xl border px-3 py-1.5 text-xs font-medium ${
                  targetMode === 'custom'
                    ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                    : 'border-theme-border bg-theme-soft text-theme-text'
                }`}
              >
                {cs.customTarget}
              </button>
            </div>

            {targetMode === 'custom' && (
              <div className="mt-2 flex max-w-xs items-center gap-2">
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={customValue}
                  onChange={(e) => setCustomValue(e.target.value)}
                  className="w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 font-mono text-sm text-theme-text"
                  placeholder="300"
                />
                <div className="flex shrink-0 overflow-hidden rounded-xl border border-theme-border bg-theme-soft">
                  {(['KB', 'MB'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setCustomUnit(u)}
                      className={`px-3 py-2 font-mono text-xs font-semibold ${
                        customUnit === u
                          ? 'bg-theme-accent text-theme-on-accent'
                          : 'text-theme-muted'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quality Presets & Slider */}
          <div className="space-y-2.5 border-t border-theme-border pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-theme-text">{cs.qualityTitle}</h3>
              <span className="font-mono text-xs font-semibold tabular-nums text-theme-accent-text">{quality}%</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as CompressQualityPreset[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setQualityPreset(lvl);
                    setQuality(qualityPresetToValue(lvl));
                  }}
                  className={`cutify-tool-interactive rounded-xl border px-2.5 py-2 text-xs font-medium ${
                    qualityPreset === lvl
                      ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                      : 'border-theme-border bg-theme-soft text-theme-text'
                  }`}
                >
                  {lvl === 'low' ? cs.presetLow : lvl === 'medium' ? cs.presetMedium : cs.presetHigh}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={20}
              max={95}
              value={quality}
              onChange={(e) => {
                const v = Number(e.target.value);
                setQuality(v);
                setQualityPreset(v <= 48 ? 'low' : v >= 82 ? 'high' : 'medium');
              }}
              className="w-full accent-theme-accent"
            />
          </div>

          {/* Action Button & Progress */}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={handleCompress}
              className="cutify-tool-interactive flex w-full items-center justify-center gap-2 rounded-xl bg-theme-accent px-5 py-3 text-sm font-semibold text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active disabled:bg-theme-disabled disabled:text-theme-disabled-text sm:w-auto"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : USE_AUTHENTIC_FORMAT_ICONS ? (
                <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-white/95">
                  <ToolGlyph
                    kind={source.format === 'pdf' ? 'compress-pdf' : 'compress-image'}
                    className="h-4 w-4"
                  />
                </span>
              ) : (
                <Minimize2 className="h-4 w-4" />
              )}
              {busy ? `${cs.compressing} ${progress}%` : cs.compressBtn}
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
        </div>
      )}

      {/* Result Card */}
      {result && (
        <div className="space-y-4 rounded-2xl border border-theme-border bg-theme-surface p-5 text-theme-text shadow-xs">
          {/* Size Comparison Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-theme-border bg-theme-soft p-3">
              <p className="text-[11px] text-theme-muted">{cs.originalLabel}</p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-theme-text">
                {formatBytes(result.originalSize)}
              </p>
            </div>
            <div className="rounded-xl border border-theme-border bg-theme-soft p-3">
              <p className="text-[11px] text-theme-muted">{cs.compressedLabel}</p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--color-success-text)]">
                {formatBytes(result.compressedSize)}
              </p>
            </div>
            <div className="rounded-xl border border-theme-border bg-theme-soft p-3">
              <p className="text-[11px] text-theme-muted">{cs.reductionLabel}</p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-theme-accent-text">
                {result.reductionPercent > 0 ? `-${result.reductionPercent}%` : '0%'}
              </p>
            </div>
          </div>

          {/* Honest Status Banner */}
          {result.warnings.includes('target-unreachable') ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-3 text-xs text-[var(--color-warning-text)]">
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="warning" className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${iconFgClass('amber')}`} />
              )}
              <span>{cs.targetMissed}</span>
            </div>
          ) : result.alreadyUnderTarget ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-theme-border bg-theme-soft p-3 text-xs text-theme-text">
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="info" className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <Info className={`mt-0.5 h-4 w-4 shrink-0 ${iconFgClass('blue')}`} />
              )}
              <span>{cs.alreadyUnderTarget}</span>
            </div>
          ) : result.alreadyOptimal ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-theme-border bg-theme-soft p-3 text-xs text-theme-text">
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="info" className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <Info className={`mt-0.5 h-4 w-4 shrink-0 ${iconFgClass('blue')}`} />
              )}
              <span>{cs.alreadyOptimal}</span>
            </div>
          ) : result.targetBytes && result.targetReached ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-success-border)] bg-[var(--color-success-bg)] p-3 text-xs text-[var(--color-success-text)]">
              <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${iconFgClass('green')}`} />
              <span>{cs.targetHit}</span>
            </div>
          ) : null}

          {/* Method & Transparency Notes */}
          <div className="space-y-1 text-xs text-theme-muted">
            <p>
              <span className="font-mono font-medium text-theme-text">{result.fileName}</span> · {methodLabel(result)}
              {result.qualityUsed ? ` (${result.qualityUsed}%)` : ''}
            </p>
            {result.width && result.height && (
              <p className="font-mono text-[11px] text-theme-muted">
                {cs.dimensionsLabel}: {result.width} × {result.height} px
              </p>
            )}
            {result.warnings.includes('text-rasterized') && (
              <p className="text-[11px] text-theme-muted">{cs.textRasterizedNote}</p>
            )}
            {result.warnings.includes('png-quantized') && (
              <p className="text-[11px] text-theme-muted">{cs.pngQuantizedNote}</p>
            )}
            {result.warnings.includes('resized-to-fit') && (
              <p className="text-[11px] text-theme-muted">{cs.resizedNote}</p>
            )}
          </div>

          {/* Preview */}
          {previewUrl && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-theme-text">{cs.previewTitle}</h4>
              <div className="overflow-hidden rounded-xl border border-theme-border bg-theme-muted-surface p-2">
                <img
                  src={previewUrl}
                  alt={result.fileName}
                  className="mx-auto max-h-72 rounded-lg object-contain"
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                const kind: DocumentItem['kind'] = result.format === 'pdf' ? 'pdf' : 'image';
                await onSaveOutput(result.blob, result.fileName, kind, result.pageCount);
                onToast(t.common.savedToLibrary, 'success');
              }}
              className="cutify-tool-interactive rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
            >
              {cs.saveToLibrary}
            </button>
            <button
              type="button"
              onClick={async () => {
                const out = await saveFileBlob(result.blob, result.fileName);
                notifyDownloadResult(out, t, onToast);
              }}
              className="cutify-tool-interactive flex items-center gap-1.5 rounded-xl bg-theme-accent px-4 py-2 text-xs font-semibold text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="download" className="h-4 w-4 shrink-0" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              {t.common.download}
            </button>
            <button
              type="button"
              onClick={async () => {
                const out = await shareFileBlob(result.blob, result.fileName);
                notifyDownloadResult(out, t, onToast);
              }}
              className="cutify-tool-interactive flex items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft px-4 py-2 text-xs font-medium text-theme-text"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="share" className="h-4 w-4 shrink-0" />
              ) : (
                <Share2 className="h-3.5 w-3.5" />
              )}
              {t.common.share}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
