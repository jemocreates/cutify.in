import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Download,
  FolderOpen,
  Loader2,
  Share2,
  Upload,
} from 'lucide-react';
import { DocumentItem } from '../types';
import { TranslationStrings } from '../i18n/translations';
import {
  ConvertResult,
  IMAGE_CONVERTER_ACCEPT,
  ImageFormat,
  convertUnifiedImage,
  detectImageFormat,
} from '../utils/convertEngine';
import { loadImageFromBlob } from '../utils/imageProcessor';
import { formatBytes } from '../utils/helpers';
import { notifyDownloadResult, saveFileBlob, shareFileBlob } from '../utils/download';
import { getDocumentBlob } from '../utils/storage';
import { USE_AUTHENTIC_FORMAT_ICONS } from './FileFormatGlyph';
import { ToolGlyph } from './ToolGlyph';

interface ImageConverterToolProps {
  t: TranslationStrings;
  documents: DocumentItem[];
  initialFile?: { key: number; name: string; blob: Blob } | null;
  onSaveOutput: (
    blob: Blob,
    name: string,
    kind: DocumentItem['kind']
  ) => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const ImageConverterTool: React.FC<ImageConverterToolProps> = ({
  t,
  documents,
  initialFile = null,
  onSaveOutput,
  onToast,
}) => {
  const ic = t.tools.imageConverter;
  const inputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<{
    name: string;
    blob: Blob;
    sourceFormat: ImageFormat;
    width: number;
    height: number;
    previewUrl: string;
  } | null>(null);

  const [targetFormat, setTargetFormat] = useState<ImageFormat>('png');
  const [quality, setQuality] = useState<number>(90);
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [maxDimension, setMaxDimension] = useState<number>(0);

  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ConvertResult | null>(null);

  const imageDocs = documents.filter(
    (d) => detectImageFormat(d.name, d.mimeType) !== null
  );

  // Clean up object URL on source change or unmount
  useEffect(() => {
    const url = sourceFile?.previewUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [sourceFile]);

  const ingestImage = async (name: string, blob: Blob, mime = '') => {
    const detected = detectImageFormat(name, mime || blob.type);
    if (!detected) {
      onToast(ic.wrongImage, 'error');
      return;
    }
    try {
      const img = await loadImageFromBlob(blob);
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      const previewUrl = URL.createObjectURL(blob);
      setSourceFile({
        name,
        blob,
        sourceFormat: detected,
        width,
        height,
        previewUrl,
      });
      // Smart default: if JPG -> PNG, if PNG/WebP -> JPG
      setTargetFormat(detected === 'jpg' ? 'png' : 'jpg');
      setResult(null);
    } catch {
      onToast(ic.wrongImage, 'error');
    }
  };

  useEffect(() => {
    if (!initialFile) return;
    void ingestImage(initialFile.name, initialFile.blob, initialFile.blob.type);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFile]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    await ingestImage(f.name, f, f.type);
  };

  const handleLibraryPick = async (doc: DocumentItem) => {
    const blob = await getDocumentBlob(doc.id);
    if (!blob) {
      onToast(t.common.error, 'error');
      return;
    }
    await ingestImage(doc.name, blob, doc.mimeType);
  };

  const handleConvert = async () => {
    if (!sourceFile) return;
    setBusy(true);
    setResult(null);
    try {
      const res = await convertUnifiedImage(
        sourceFile.blob,
        sourceFile.name,
        targetFormat,
        {
          quality,
          backgroundColor: bgColor,
          maxDimension: maxDimension > 0 ? maxDimension : undefined,
        }
      );
      setResult(res);
      onToast(t.tools.processingDone, 'success');
    } catch (err) {
      const msg =
        err instanceof Error && err.message === 'WEBP_UNSUPPORTED'
          ? t.convertStudio.webpUnsupported
          : err instanceof Error
            ? err.message
            : t.common.error;
      onToast(msg, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_CONVERTER_ACCEPT}
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Upload & Library Picker */}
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

          {imageDocs.length > 0 && (
            <div className="flex items-center gap-2">
              {!USE_AUTHENTIC_FORMAT_ICONS && (
                <FolderOpen className="h-4 w-4 text-theme-muted" />
              )}
              <select
                defaultValue=""
                aria-label={t.tools.useLibraryDoc}
                onChange={(e) => {
                  const found = imageDocs.find((d) => d.id === e.target.value);
                  if (found) void handleLibraryPick(found);
                  e.target.value = '';
                }}
                className="min-h-[44px] rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-xs text-theme-text"
              >
                <option value="">{t.tools.useLibraryDoc}</option>
                {imageDocs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {sourceFile ? (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-theme-border bg-theme-soft p-3 sm:flex-row sm:items-center">
            <img
              src={sourceFile.previewUrl}
              alt={sourceFile.name}
              className="h-16 w-16 shrink-0 rounded-lg border border-theme-border bg-white object-contain"
            />
            <div className="min-w-0 flex-1 text-xs">
              <p className="truncate font-semibold text-theme-text">{sourceFile.name}</p>
              <p className="mt-0.5 font-mono tabular-nums text-theme-muted">
                {ic.detectedSource}: {sourceFile.sourceFormat.toUpperCase()} ·{' '}
                {sourceFile.width}×{sourceFile.height} px · {formatBytes(sourceFile.blob.size)}
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-xs text-theme-muted">{t.convertStudio.dropHint}</p>
        )}
      </section>

      {/* Conversion Options */}
      {sourceFile && (
        <section className="space-y-4 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
          <div>
            <label className="block text-xs font-medium text-theme-muted">
              {ic.targetFormat}
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(['jpg', 'png', 'webp'] as ImageFormat[]).map((fmt) => {
                const active = targetFormat === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => {
                      setTargetFormat(fmt);
                      setResult(null);
                    }}
                    className={`cutify-tool-interactive flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold uppercase ${
                      active
                        ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                        : 'border-theme-border bg-theme-soft text-theme-text hover:border-theme-accent'
                    }`}
                  >
                    <span>{sourceFile.sourceFormat.toUpperCase()}</span>
                    <ArrowRight className="h-3 w-3" />
                    <span>{fmt.toUpperCase()}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {targetFormat !== 'png' && (
              <div>
                <div className="flex justify-between text-xs text-theme-muted">
                  <span>{ic.qualityLabel}</span>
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

            <div>
              <label className="block text-xs font-medium text-theme-muted">
                {ic.resizeLabel}
              </label>
              <select
                value={maxDimension}
                onChange={(e) => setMaxDimension(Number(e.target.value))}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-xs text-theme-text"
              >
                <option value={0}>{ic.resizeOriginal}</option>
                <option value={2400}>2400 px</option>
                <option value={1920}>1920 px</option>
                <option value={1280}>1280 px</option>
                <option value={800}>800 px</option>
              </select>
            </div>

            {targetFormat === 'jpg' && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-theme-muted">
                  {ic.backgroundLabel}
                </label>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {['#FFFFFF', '#000000', '#F5F5F0'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={hex}
                      onClick={() => setBgColor(hex)}
                      className={`h-9 w-9 rounded-xl border ${
                        bgColor.toUpperCase() === hex
                          ? 'border-theme-accent ring-2 ring-theme-accent/40'
                          : 'border-theme-border-strong'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label={ic.backgroundLabel}
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-9 w-11 cursor-pointer rounded-xl border border-theme-border bg-theme-soft p-1"
                  />
                </div>
              </div>
            )}

            {targetFormat !== 'jpg' && (
              <p className="text-xs text-theme-muted sm:col-span-2">
                {ic.transparentHint}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleConvert}
            className="cutify-tool-interactive flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-theme-accent px-5 py-2.5 text-sm font-semibold text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active disabled:bg-theme-disabled disabled:text-theme-disabled-text sm:w-auto"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {busy ? ic.converting : ic.convertBtn}
          </button>
        </section>
      )}

      {/* Result Preview & Export */}
      {result && (
        <section className="space-y-4 rounded-2xl border border-[var(--color-success-border)] bg-theme-surface p-5 shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h3 className="font-display text-sm font-semibold text-[var(--color-success-text)]">
                {t.tools.processingDone}
              </h3>
              <p className="mt-0.5 truncate font-mono text-xs tabular-nums text-theme-muted">
                {result.fileName} · {formatBytes(result.blob.size)}
                {result.width && result.height
                  ? ` · ${result.width}×${result.height} px`
                  : ''}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onSaveOutput(result.blob, result.fileName, 'image');
                  onToast(t.common.savedToLibrary, 'success');
                }}
                className="min-h-[44px] whitespace-nowrap rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
              >
                {t.convertStudio.saveToLibrary}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await saveFileBlob(result.blob, result.fileName);
                  notifyDownloadResult(res, t, onToast);
                }}
                className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-theme-accent px-4 py-2 text-xs font-semibold text-theme-on-accent hover:bg-theme-accent-hover"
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
                  const res = await shareFileBlob(result.blob, result.fileName);
                  notifyDownloadResult(res, t, onToast);
                }}
                className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-3.5 py-2 text-xs font-medium text-theme-text"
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

          {result.previewDataUrl && (
            <div className="overflow-hidden rounded-xl border border-theme-border bg-theme-muted-surface p-2">
              <img
                src={result.previewDataUrl}
                alt={result.fileName}
                className="mx-auto max-h-72 rounded-lg object-contain"
              />
            </div>
          )}
        </section>
      )}
    </div>
  );
};
