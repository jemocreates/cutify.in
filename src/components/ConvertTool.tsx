import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Download,
  FileImage,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Info,
  Loader2,
  Presentation,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { DocumentItem } from '../types';
import { TranslationStrings } from '../i18n/translations';
import {
  CONVERSION_LIST,
  ConversionId,
  ConvertResult,
  runConversion,
  validateConversionInput,
} from '../utils/convertEngine';
import { getPdfPageCount } from '../utils/pdfTools';
import { formatBytes } from '../utils/helpers';
import { notifyDownloadResult, saveFileBlob, shareFileBlob } from '../utils/download';
import { getDocumentBlob } from '../utils/storage';
import { getConversionIconTone, iconChipClass, iconFgClass } from '../theme/iconColors';
import { USE_AUTHENTIC_FORMAT_ICONS, renderConversionGlyph } from './AppIconRegistry';
import { ToolGlyph } from './ToolGlyph';

interface ConvertToolProps {
  t: TranslationStrings;
  documents: DocumentItem[];
  onSaveOutput: (
    blob: Blob,
    name: string,
    kind: DocumentItem['kind'],
    pageCount?: number
  ) => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
  initialConversion?: ConversionId;
  initialPdfFile?: { key: number; name: string; blob: Blob; pageCount?: number } | null;
}

interface InputFileEntry {
  name: string;
  blob: Blob;
  type: string;
  size: number;
  pageCount?: number;
}

function getConversionIcon(id: ConversionId) {
  if (USE_AUTHENTIC_FORMAT_ICONS) {
    return renderConversionGlyph(id, 'h-7 w-7');
  }
  if (id === 'pdf-to-xlsx') return <FileSpreadsheet className="h-4 w-4" />;
  if (id === 'pdf-to-pptx') return <Presentation className="h-4 w-4" />;
  if (id === 'pdf-to-docx') return <FileText className="h-4 w-4" />;
  if (id === 'image-to-pdf') return <FileText className="h-4 w-4" />;
  return <FileImage className="h-4 w-4" />;
}

export const ConvertTool: React.FC<ConvertToolProps> = ({
  t,
  documents,
  onSaveOutput,
  onToast,
  initialConversion = 'pdf-to-docx',
  initialPdfFile = null,
}) => {
  const cv = t.convertStudio;
  const inputRef = useRef<HTMLInputElement>(null);

  const [conversionId, setConversionId] = useState<ConversionId>(initialConversion);
  const [files, setFiles] = useState<InputFileEntry[]>([]);
  const [dragging, setDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Options
  const [quality, setQuality] = useState(90);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [renderScale, setRenderScale] = useState(1.6);
  const [pptxMode, setPptxMode] = useState<'editable' | 'image'>('editable');
  const [pdfPageSize, setPdfPageSize] = useState<'fit' | 'a4' | 'letter'>('fit');
  const [maxDimension, setMaxDimension] = useState<number>(0);

  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ConvertResult | null>(null);

  const activeMeta = CONVERSION_LIST.find((c) => c.id === conversionId)!;
  const pdfConversions = CONVERSION_LIST.filter((c) => c.group === 'pdf');
  const imgConversions = CONVERSION_LIST.filter((c) => c.group === 'image');

  useEffect(() => {
    if (!initialPdfFile || activeMeta.group !== 'pdf') return;
    let cancelled = false;
    (async () => {
      let pageCount = initialPdfFile.pageCount;
      if (!pageCount) {
        pageCount = await getPdfPageCount(initialPdfFile.blob).catch(() => undefined);
      }
      if (cancelled) return;
      setFiles([
        {
          name: initialPdfFile.name,
          blob: initialPdfFile.blob,
          type: initialPdfFile.blob.type || 'application/pdf',
          size: initialPdfFile.blob.size,
          pageCount,
        },
      ]);
      setErrorMsg(null);
      setResult(null);
      setProgress(0);
    })();
    return () => {
      cancelled = true;
    };
  }, [initialPdfFile, activeMeta.group]);

  const compatibleLibraryDocs = documents.filter((d) => {
    if (activeMeta.group === 'pdf') return d.kind === 'pdf' || d.name.toLowerCase().endsWith('.pdf');
    return validateConversionInput(conversionId, [{ name: d.name, type: d.mimeType }]).ok;
  });

  const handleSelectConversion = (id: ConversionId) => {
    setConversionId(id);
    setFiles([]);
    setResult(null);
    setErrorMsg(null);
    setProgress(0);
  };

  const ingestFiles = async (rawList: Array<{ name: string; blob: Blob; type: string }>) => {
    setErrorMsg(null);
    setResult(null);
    setProgress(0);

    const check = validateConversionInput(conversionId, rawList);
    if (!check.ok) {
      const msg = check.errorKey ? cv[check.errorKey] : t.common.error;
      setErrorMsg(msg);
      onToast(msg, 'error');
      return;
    }

    const mapped: InputFileEntry[] = [];
    for (const item of rawList) {
      let pageCount: number | undefined;
      if (activeMeta.group === 'pdf') {
        try {
          pageCount = await getPdfPageCount(item.blob);
        } catch {
          pageCount = undefined;
        }
      }
      mapped.push({
        name: item.name,
        blob: item.blob,
        type: item.type,
        size: item.blob.size,
        pageCount,
      });
    }

    setFiles((prev) => (activeMeta.multiple ? [...prev, ...mapped] : [mapped[0]]));
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!picked.length) return;
    await ingestFiles(picked.map((f) => ({ name: f.name, blob: f, type: f.type })));
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files ?? []);
    if (!dropped.length) return;
    await ingestFiles(dropped.map((f) => ({ name: f.name, blob: f, type: f.type })));
  };

  const handleLibraryPick = async (doc: DocumentItem) => {
    const blob = await getDocumentBlob(doc.id);
    if (!blob) {
      onToast(t.common.error, 'error');
      return;
    }
    await ingestFiles([{ name: doc.name, blob, type: doc.mimeType }]);
  };

  const handleConvert = async () => {
    if (!files.length) return;
    setBusy(true);
    setProgress(5);
    setResult(null);
    setErrorMsg(null);

    try {
      const res = await runConversion(
        conversionId,
        files.map((f) => ({ name: f.name, blob: f.blob })),
        {
          quality,
          backgroundColor: bgColor,
          renderScale,
          pptxMode,
          pdfPageSize,
          maxDimension: maxDimension > 0 ? maxDimension : undefined,
        },
        (pct) => setProgress(pct)
      );
      setResult(res);
    } catch (err) {
      const msg =
        err instanceof Error && err.message === 'WEBP_UNSUPPORTED'
          ? cv.webpUnsupported
          : err instanceof Error
            ? err.message
            : t.common.error;
      setErrorMsg(msg);
      onToast(msg, 'error');
    } finally {
      setBusy(false);
    }
  };

  const needsQuality =
    conversionId === 'png-to-jpg' ||
    conversionId === 'webp-to-jpg' ||
    conversionId === 'jpg-to-webp' ||
    conversionId === 'png-to-webp' ||
    conversionId === 'image-to-pdf';
  const needsBackground = conversionId === 'png-to-jpg' || conversionId === 'webp-to-jpg';
  const needsRenderScale = conversionId === 'pdf-to-jpg' || conversionId === 'pdf-to-png';
  const isImageToImage = activeMeta.group === 'image' && conversionId !== 'image-to-pdf';

  const resultDocKind = (res: ConvertResult): DocumentItem['kind'] => {
    if (res.mimeType === 'application/pdf') return 'pdf';
    if (res.mimeType.startsWith('image/')) return 'image';
    return 'zip';
  };

  return (
    <div className="space-y-5">
      <input
        ref={inputRef}
        type="file"
        accept={activeMeta.accept}
        multiple={activeMeta.multiple}
        onChange={handleFileInput}
        className="hidden"
      />

      {/* Step 1: Select Conversion Type */}
      <section className="space-y-4 rounded-2xl border border-theme-border bg-theme-surface p-5 text-theme-text shadow-xs">
        <h3 className="font-display text-sm font-semibold text-theme-text">{cv.stepSelect}</h3>

        <div className="space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-theme-muted">
            {cv.groupPdf}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {pdfConversions.map((item) => {
              const active = conversionId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectConversion(item.id)}
                  className={`cutify-tool-interactive flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium ${
                    active
                      ? 'border-theme-accent bg-theme-accent text-theme-on-accent shadow-xs'
                      : 'border-theme-border bg-theme-soft text-theme-text'
                  }`}
                >
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      USE_AUTHENTIC_FORMAT_ICONS
                        ? active
                          ? 'bg-white/95 shadow-xs'
                          : 'bg-theme-surface/80 ring-1 ring-inset ring-theme-border/60'
                        : active
                          ? 'bg-white/20 text-current'
                          : iconChipClass(getConversionIconTone(item.id))
                    }`}
                  >
                    {getConversionIcon(item.id)}
                  </span>
                  <span className="truncate">{cv.items[item.id].name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-theme-muted">
            {cv.groupImage}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {imgConversions.map((item) => {
              const active = conversionId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectConversion(item.id)}
                  className={`cutify-tool-interactive flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium ${
                    active
                      ? 'border-theme-accent bg-theme-accent text-theme-on-accent shadow-xs'
                      : 'border-theme-border bg-theme-soft text-theme-text'
                  }`}
                >
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      USE_AUTHENTIC_FORMAT_ICONS
                        ? active
                          ? 'bg-white/95 shadow-xs'
                          : 'bg-theme-surface/80 ring-1 ring-inset ring-theme-border/60'
                        : active
                          ? 'bg-white/20 text-current'
                          : iconChipClass(getConversionIconTone(item.id))
                    }`}
                  >
                    {getConversionIcon(item.id)}
                  </span>
                  <span className="truncate">{cv.items[item.id].name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-theme-muted">{cv.items[conversionId].desc}</p>
      </section>

      {/* Step 2: Upload Source File */}
      <section className="space-y-3 rounded-2xl border border-theme-border bg-theme-surface p-5 text-theme-text shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-theme-text">{cv.stepUpload}</h3>
          {files.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setResult(null);
              }}
              className="text-xs font-semibold text-theme-accent-text hover:underline"
            >
              {cv.clearFiles}
            </button>
          )}
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border border-dashed p-5 transition-colors duration-200 ${
            dragging ? 'border-theme-accent bg-theme-accent-soft' : 'border-theme-border-strong bg-theme-soft'
          }`}
        >
          <div className="flex flex-col items-center gap-2.5 text-center">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="cutify-tool-interactive flex items-center gap-2 rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="upload" className="h-4 w-4 shrink-0" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              {files.length > 0 && activeMeta.multiple ? cv.addMoreImages : t.common.uploadFile}
            </button>
            <p className="text-xs text-theme-muted">{cv.dropHint}</p>

            {compatibleLibraryDocs.length > 0 && (
              <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                <span className="flex items-center gap-1 text-[11px] text-theme-muted">
                  {USE_AUTHENTIC_FORMAT_ICONS ? (
                    <ToolGlyph kind="documents" className="h-4 w-4 shrink-0" />
                  ) : (
                    <FolderOpen className="h-3.5 w-3.5" />
                  )}
                  {t.tools.useLibraryDoc}:
                </span>
                {compatibleLibraryDocs.slice(0, 4).map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => handleLibraryPick(doc)}
                    className="cutify-tool-interactive max-w-[180px] truncate rounded-lg border border-theme-border bg-theme-surface px-2.5 py-1 text-[11px] text-theme-text"
                  >
                    {doc.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {files.length > 0 && (
          <ul className="divide-y divide-theme-border rounded-xl border border-theme-border bg-theme-soft">
            {files.map((f, idx) => (
              <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-medium text-theme-text">{f.name}</p>
                  <p className="font-mono text-[11px] text-theme-muted">
                    {formatBytes(f.size)}
                    {f.pageCount ? ` · ${f.pageCount} ${t.common.pages}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={t.common.delete}
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  className={`rounded-lg p-1 ${iconFgClass('rose')} hover:bg-theme-accent-soft`}
                >
                  {USE_AUTHENTIC_FORMAT_ICONS ? (
                    <ToolGlyph kind="trash" className="h-4 w-4" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] p-3 text-xs text-[var(--color-danger-text)]">
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="warning" className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{errorMsg}</span>
          </div>
        )}
      </section>

      {/* Step 3: Options & Convert */}
      {files.length > 0 && (
        <section className="space-y-4 rounded-2xl border border-theme-border bg-theme-surface p-5 text-theme-text shadow-xs">
          <h3 className="font-display text-sm font-semibold text-theme-text">{cv.stepOptions}</h3>

          <div className="grid gap-4 sm:grid-cols-2">
            {conversionId === 'pdf-to-pptx' && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-theme-muted">{cv.pptxModeLabel}</label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(['editable', 'image'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPptxMode(m)}
                      className={`cutify-tool-interactive rounded-xl border px-3 py-2 text-xs font-medium ${
                        pptxMode === m
                          ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                          : 'border-theme-border bg-theme-soft text-theme-text'
                      }`}
                    >
                      {m === 'editable' ? cv.pptxEditable : cv.pptxImage}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {needsQuality && (
              <div>
                <div className="flex justify-between text-xs text-theme-muted">
                  <span>{cv.qualityLabel}</span>
                  <span className="font-mono font-semibold text-theme-accent-text">{quality}%</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-1.5 w-full accent-theme-accent"
                />
              </div>
            )}

            {needsBackground && (
              <div>
                <label className="block text-xs font-medium text-theme-muted">{cv.backgroundLabel}</label>
                <div className="mt-1.5 flex items-center gap-2">
                  {['#FFFFFF', '#000000', '#F5F5F0'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={hex}
                      onClick={() => setBgColor(hex)}
                      className={`h-7 w-7 rounded-lg border ${
                        bgColor === hex ? 'border-theme-accent ring-2 ring-theme-accent/40' : 'border-theme-border-strong'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {needsRenderScale && (
              <div>
                <div className="flex justify-between text-xs text-theme-muted">
                  <span>{cv.renderScaleLabel}</span>
                  <span className="font-mono font-semibold text-theme-accent-text">{renderScale.toFixed(1)}×</span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={2.6}
                  step={0.2}
                  value={renderScale}
                  onChange={(e) => setRenderScale(Number(e.target.value))}
                  className="mt-1.5 w-full accent-theme-accent"
                />
              </div>
            )}

            {conversionId === 'image-to-pdf' && (
              <div>
                <label className="block text-xs font-medium text-theme-muted">{cv.pdfPageSizeLabel}</label>
                <select
                  value={pdfPageSize}
                  onChange={(e) => setPdfPageSize(e.target.value as 'fit' | 'a4' | 'letter')}
                  className="mt-1.5 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-xs text-theme-text"
                >
                  <option value="fit">{cv.pageSizeFit}</option>
                  <option value="a4">{cv.pageSizeA4}</option>
                  <option value="letter">{cv.pageSizeLetter}</option>
                </select>
              </div>
            )}

            {isImageToImage && (
              <div>
                <label className="block text-xs font-medium text-theme-muted">{cv.resizeLabel}</label>
                <select
                  value={maxDimension}
                  onChange={(e) => setMaxDimension(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-xs text-theme-text"
                >
                  <option value={0}>{cv.resizeOriginal}</option>
                  <option value={2400}>2400 px</option>
                  <option value={1920}>1920 px</option>
                  <option value={1280}>1280 px</option>
                  <option value={800}>800 px</option>
                </select>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={handleConvert}
              className="cutify-tool-interactive flex w-full items-center justify-center gap-2 rounded-xl bg-theme-accent px-5 py-3 text-sm font-semibold text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active disabled:bg-theme-disabled disabled:text-theme-disabled-text sm:w-auto"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : USE_AUTHENTIC_FORMAT_ICONS ? (
                <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-white/95">
                  <ToolGlyph kind="convert" className="h-4 w-4" />
                </span>
              ) : (
                <ArrowLeftRight className="h-4 w-4" />
              )}
              {busy ? `${cv.converting} ${progress}%` : cv.convertBtn}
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

      {/* Step 4: Result */}
      {result && (
        <section className="space-y-4 rounded-2xl border border-[var(--color-success-border)] bg-theme-surface p-5 text-theme-text shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h3 className="font-display text-sm font-semibold text-[var(--color-success-text)]">
                {cv.stepResult}
              </h3>
              <p className="mt-0.5 truncate font-mono text-xs text-theme-text">
                {result.fileName} · {formatBytes(result.blob.size)}
                {result.pageCount ? ` · ${result.pageCount} ${t.common.pages}` : ''}
                {result.width && result.height ? ` · ${result.width}×${result.height}px` : ''}
              </p>
              {result.mode === 'editable-text' && (
                <p className="mt-1 text-[11px] text-theme-muted">{cv.modeEditable}</p>
              )}
              {result.mode === 'mixed' && (
                <p className="mt-1 text-[11px] text-theme-muted">{cv.modeMixed}</p>
              )}
              {result.mode === 'image-pages' && (
                <p className="mt-1 text-[11px] text-theme-muted">{cv.modeImagePages}</p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onSaveOutput(result.blob, result.fileName, resultDocKind(result), result.pageCount);
                  onToast(t.common.savedToLibrary, 'success');
                }}
                className="cutify-tool-interactive rounded-xl bg-theme-navy px-3.5 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
              >
                {cv.saveToLibrary}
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
                {result.images && result.images.length > 1 ? cv.downloadAllZip : cv.downloadFile}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const out = await shareFileBlob(result.blob, result.fileName);
                  notifyDownloadResult(out, t, onToast);
                }}
                className="cutify-tool-interactive flex items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft px-3.5 py-2 text-xs font-medium text-theme-text"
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

          {/* Honest Accuracy Notes */}
          {result.warningCodes.map((code) => (
            <div
              key={code}
              className="flex items-start gap-2 rounded-xl border border-theme-border bg-theme-soft p-3 text-xs text-theme-text"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="info" className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <Info className={`mt-0.5 h-4 w-4 shrink-0 ${iconFgClass('blue')}`} />
              )}
              <span>
                {code === 'scanned-pages-embedded'
                  ? cv.warnScannedEmbedded
                  : code === 'no-table-text'
                    ? cv.warnNoTableText
                    : cv.warnComplexLayout}
              </span>
            </div>
          ))}

          {/* Single image preview */}
          {result.previewDataUrl && (!result.images || result.images.length <= 1) && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-theme-text">{cv.previewTitle}</h4>
              <div className="overflow-hidden rounded-xl border border-theme-border bg-theme-muted-surface p-2">
                <img
                  src={result.previewDataUrl}
                  alt={result.fileName}
                  className="mx-auto max-h-72 rounded-lg object-contain"
                />
              </div>
            </div>
          )}

          {/* Multi-page image grid for PDF -> JPG / PNG */}
          {result.images && result.images.length > 1 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-theme-text">{cv.previewTitle}</h4>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {result.images.map((img) => (
                  <div
                    key={img.name}
                    className="rounded-xl border border-theme-border bg-theme-soft p-2"
                  >
                    <img
                      src={img.dataUrl}
                      alt={img.name}
                      className="aspect-[3/4] w-full rounded-lg bg-white object-contain"
                    />
                    <div className="mt-2 flex items-center justify-between gap-1 text-[11px]">
                      <span className="truncate font-mono text-theme-muted">{img.name}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          const out = await saveFileBlob(img.blob, img.name);
                          notifyDownloadResult(out, t, onToast);
                        }}
                        className="shrink-0 font-semibold text-theme-accent-text hover:underline"
                      >
                        {t.common.download}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
