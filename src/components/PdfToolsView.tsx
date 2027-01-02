import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowUpDown,
  Contrast,
  Crop,
  Download,
  FilePlus2,
  FileText,
  Hash,
  Images,
  Layers,
  Loader2,
  Minimize2,
  PenTool,
  Scissors,
  SlidersHorizontal,
  Stamp,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import { DocumentItem, PdfToolId } from '../types';
import { TranslationStrings } from '../i18n/translations';
import {
  PDF_TOOLS,
  addPageNumbersPdf,
  extractPdfText,
  getPdfPageCount,
  imagesToPdf,
  mergePdfs,
  rasterizeOptimizePdf,
  signPdf,
  splitPdf,
  unlockPdfOrVault,
  watermarkPdf,
} from '../utils/pdfTools';
import {
  formatBytes,
  parsePageRange,
} from '../utils/helpers';
import { notifyDownloadResult, saveFileBlob } from '../utils/download';
import { getDocumentBlob } from '../utils/storage';
import { CompressTool } from './CompressTool';
import { ConvertTool } from './ConvertTool';
import { ImageEditorTool } from './ImageEditorTool';
import { PdfRedactCropTool } from './PdfRedactCropTool';
import { OrganizePdfPagesTool } from './OrganizePdfPagesTool';
import { PdfToImagesTool } from './PdfToImagesTool';
import { ImageConverterTool } from './ImageConverterTool';
import { ConversionId } from '../utils/convertEngine';
import { CompressFocusMode } from '../data/toolsHubCatalog';
import {
  getPdfToolIconTone,
  iconChipClass,
  iconFgClass,
} from '../theme/iconColors';
import { USE_AUTHENTIC_FORMAT_ICONS, renderToolGlyph } from './AppIconRegistry';
import { ToolGlyph } from './ToolGlyph';

const ICON_MAP: Record<string, React.ReactNode> = {
  ArrowLeftRight: <ArrowLeftRight className="h-5 w-5" />,
  ArrowUpDown: <ArrowUpDown className="h-5 w-5" />,
  Layers: <Layers className="h-5 w-5" />,
  Scissors: <Scissors className="h-5 w-5" />,
  PenTool: <PenTool className="h-5 w-5" />,
  Stamp: <Stamp className="h-5 w-5" />,
  Hash: <Hash className="h-5 w-5" />,
  Minimize2: <Minimize2 className="h-5 w-5" />,
  Contrast: <Contrast className="h-5 w-5" />,
  Unlock: <Unlock className="h-5 w-5" />,
  FilePlus2: <FilePlus2 className="h-5 w-5" />,
  Images: <Images className="h-5 w-5" />,
  FileText: <FileText className="h-5 w-5" />,
  SlidersHorizontal: <SlidersHorizontal className="h-5 w-5" />,
  Crop: <Crop className="h-5 w-5" />,
};

interface PdfToolsViewProps {
  t: TranslationStrings;
  documents: DocumentItem[];
  onSaveOutput: (
    blob: Blob,
    name: string,
    kind: DocumentItem['kind'],
    pageCount?: number,
    extractedText?: string
  ) => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
  initialTool?: PdfToolId | null;
  initialCompressMode?: CompressFocusMode;
  initialConversion?: ConversionId;
  initialImageFile?: { key: number; name: string; blob: Blob } | null;
  initialPdfFile?: { key: number; name: string; blob: Blob; pageCount?: number } | null;
  onBackToHub?: () => void;
}

export const PdfToolsView: React.FC<PdfToolsViewProps> = ({
  t,
  documents,
  onSaveOutput,
  onToast,
  initialTool = null,
  initialCompressMode = 'all',
  initialConversion = 'pdf-to-docx',
  initialImageFile = null,
  initialPdfFile = null,
  onBackToHub,
}) => {
  const [activeTool, setActiveTool] = useState<PdfToolId | null>(initialTool);
  const [compressMode] = useState<CompressFocusMode>(initialCompressMode);

  // Active tool files & state
  const [files, setFiles] = useState<{ name: string; blob: Blob; pageCount?: number }[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [outputBlob, setOutputBlob] = useState<{
    blob: Blob;
    name: string;
    kind: 'pdf' | 'zip' | 'text';
    pageCount?: number;
  } | null>(null);
  const [extractedText, setExtractedText] = useState('');

  // Tool parameters
  const [pageRange, setPageRange] = useState('1-2');
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.22);
  const [startNumber, setStartNumber] = useState(1);
  const [numPosition, setNumPosition] = useState<'bottom-center' | 'bottom-right' | 'top-right'>(
    'bottom-center'
  );
  const [password, setPassword] = useState('');

  // Signature state
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const [sigMode, setSigMode] = useState<'draw' | 'type'>('draw');
  const [sigText, setSigText] = useState('');
  const [sigPage, setSigPage] = useState(1);
  const [isDrawing, setIsDrawing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleBack = () => {
    if (onBackToHub) {
      onBackToHub();
      return;
    }
    setActiveTool(null);
  };

  const primaryFile = files[0] ?? null;

  useEffect(() => {
    if (!initialPdfFile || !activeTool) return;
    if (
      activeTool === 'image-to-pdf' ||
      activeTool === 'image-editor' ||
      activeTool === 'image-converter' ||
      activeTool === 'compress' ||
      activeTool === 'convert' ||
      activeTool === 'pdf-redact-crop' ||
      activeTool === 'organize-pages' ||
      activeTool === 'pdf-to-image'
    ) {
      return;
    }
    let cancelled = false;
    (async () => {
      let pageCount = initialPdfFile.pageCount;
      if (!pageCount) {
        pageCount = await getPdfPageCount(initialPdfFile.blob).catch(() => undefined);
      }
      if (cancelled) return;
      setFiles([{ name: initialPdfFile.name, blob: initialPdfFile.blob, pageCount }]);
      setOutputBlob(null);
    })();
    return () => {
      cancelled = true;
    };
  }, [initialPdfFile, activeTool]);

  const handleLoadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!picked.length) return;
    const loaded: { name: string; blob: Blob; pageCount?: number }[] = [];
    for (const f of picked) {
      let pageCount: number | undefined;
      if (f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) {
        try {
          pageCount = await getPdfPageCount(f);
        } catch {
          pageCount = undefined;
        }
      }
      loaded.push({ name: f.name, blob: f, pageCount });
    }
    setFiles((prev) =>
      activeTool === 'merge' || activeTool === 'image-to-pdf'
        ? [...prev, ...loaded]
        : [loaded[0]]
    );
    setOutputBlob(null);
  };

  const handleUseLibraryDoc = async (doc: DocumentItem) => {
    const blob = await getDocumentBlob(doc.id);
    if (!blob) return;
    let pageCount = doc.pageCount;
    if (!pageCount && doc.kind === 'pdf') {
      try {
        pageCount = await getPdfPageCount(blob);
      } catch {
        pageCount = undefined;
      }
    }
    setFiles((prev) =>
      activeTool === 'merge'
        ? [...prev, { name: doc.name, blob, pageCount }]
        : [{ name: doc.name, blob, pageCount }]
    );
    setOutputBlob(null);
  };

  const getSignatureDataUrl = (): string => {
    if (sigMode === 'type') {
      const c = document.createElement('canvas');
      c.width = 480;
      c.height = 140;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = 'rgba(0,0,0,0)';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.font = 'italic 54px Georgia, serif';
      ctx.fillStyle = '#111827';
      ctx.textBaseline = 'middle';
      ctx.fillText(sigText.trim() || 'Signature', 24, 72);
      return c.toDataURL('image/png');
    }
    return sigCanvasRef.current?.toDataURL('image/png') || '';
  };

  const handleRun = async () => {
    if (!activeTool || !primaryFile) return;
    setBusy(true);
    setProgress(null);
    setOutputBlob(null);
    setExtractedText('');

    try {
      const baseName = primaryFile.name.replace(/\.[^.]+$/, '');
      switch (activeTool) {
        case 'merge': {
          if (files.length < 2) {
            onToast('Add at least two PDF files to merge.', 'error');
            return;
          }
          const out = await mergePdfs(files.map((f) => f.blob));
          const count = await getPdfPageCount(out);
          setOutputBlob({
            blob: out,
            name: `merged-${baseName}.pdf`,
            kind: 'pdf',
            pageCount: count,
          });
          break;
        }
        case 'split': {
          const max = primaryFile.pageCount ?? (await getPdfPageCount(primaryFile.blob));
          const keep = parsePageRange(pageRange, max);
          const out = await splitPdf(primaryFile.blob, keep);
          setOutputBlob({
            blob: out,
            name: `${baseName}-split.pdf`,
            kind: 'pdf',
            pageCount: keep.length,
          });
          break;
        }
        case 'signature': {
          const dataUrl = getSignatureDataUrl();
          if (!dataUrl) throw new Error('Signature is empty');
          const out = await signPdf(primaryFile.blob, dataUrl, sigPage);
          const count = await getPdfPageCount(out);
          setOutputBlob({
            blob: out,
            name: `${baseName}-signed.pdf`,
            kind: 'pdf',
            pageCount: count,
          });
          break;
        }
        case 'watermark': {
          const out = await watermarkPdf(primaryFile.blob, watermarkText, watermarkOpacity);
          const count = await getPdfPageCount(out);
          setOutputBlob({
            blob: out,
            name: `${baseName}-watermarked.pdf`,
            kind: 'pdf',
            pageCount: count,
          });
          break;
        }
        case 'page-numbers': {
          const out = await addPageNumbersPdf(primaryFile.blob, startNumber, numPosition);
          const count = await getPdfPageCount(out);
          setOutputBlob({
            blob: out,
            name: `${baseName}-numbered.pdf`,
            kind: 'pdf',
            pageCount: count,
          });
          break;
        }
        case 'grayscale': {
          const out = await rasterizeOptimizePdf(
            primaryFile.blob,
            { scale: 1.4, quality: 0.82, grayscale: true },
            (pct) => setProgress(pct)
          );
          const count = await getPdfPageCount(out);
          setOutputBlob({
            blob: out,
            name: `${baseName}-grayscale.pdf`,
            kind: 'pdf',
            pageCount: count,
          });
          break;
        }
        case 'unlock': {
          if (!password) {
            onToast('Enter the file password.', 'error');
            return;
          }
          const out = await unlockPdfOrVault(primaryFile.blob, password);
          const count = await getPdfPageCount(out);
          setOutputBlob({
            blob: out,
            name: `${baseName}-unlocked.pdf`,
            kind: 'pdf',
            pageCount: count,
          });
          break;
        }
        case 'image-to-pdf': {
          const out = await imagesToPdf(files.map((f) => f.blob));
          const count = await getPdfPageCount(out);
          setOutputBlob({
            blob: out,
            name: `${baseName}.pdf`,
            kind: 'pdf',
            pageCount: count,
          });
          break;
        }
        case 'pdf-to-text': {
          const txt = await extractPdfText(primaryFile.blob);
          setExtractedText(txt);
          const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
          setOutputBlob({ blob, name: `${baseName}.txt`, kind: 'text' });
          break;
        }
      }
      onToast(t.tools.processingDone, 'success');
    } catch (err) {
      console.error(err);
      onToast(err instanceof Error ? err.message : t.common.error, 'error');
    } finally {
      setBusy(false);
    }
  };

  // Signature pointer helpers
  const startSigDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = sigCanvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const ctx = c.getContext('2d')!;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(
      (e.clientX - rect.left) * (c.width / rect.width),
      (e.clientY - rect.top) * (c.height / rect.height)
    );
    setIsDrawing(true);
  };
  const moveSigDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !sigCanvasRef.current) return;
    const c = sigCanvasRef.current;
    const rect = c.getBoundingClientRect();
    const ctx = c.getContext('2d')!;
    ctx.lineTo(
      (e.clientX - rect.left) * (c.width / rect.width),
      (e.clientY - rect.top) * (c.height / rect.height)
    );
    ctx.stroke();
  };
  const endSigDraw = () => setIsDrawing(false);
  const clearSig = () => {
    const c = sigCanvasRef.current;
    if (!c) return;
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
  };

  // Active Tool Workspace
  if (activeTool) {
    const toolInfo = t.tools.items[activeTool];
    const pdfDocs = documents.filter((d) => d.kind === 'pdf');

    if (activeTool === 'compress' || activeTool === 'convert') {
      const headingTitle =
        activeTool === 'compress'
          ? compressMode === 'pdf'
            ? t.toolsHub.items['pdf-compress'].name
            : compressMode === 'image'
              ? t.toolsHub.items['image-compress'].name
              : t.compressStudio.title
          : t.convertStudio.title;
      const headingSubtitle =
        activeTool === 'compress'
          ? compressMode === 'pdf'
            ? t.toolsHub.items['pdf-compress'].desc
            : compressMode === 'image'
              ? t.toolsHub.items['image-compress'].desc
              : t.compressStudio.subtitle
          : t.convertStudio.subtitle;

      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-theme-border pb-4">
            <button
              type="button"
              onClick={handleBack}
              className="cutify-tool-interactive flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-theme-border bg-theme-surface text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent"
              aria-label={onBackToHub ? t.toolsHub.backToHub : t.common.back}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-theme-soft/75 ring-1 ring-inset ring-theme-border/60"
              >
                {renderToolGlyph(
                  activeTool === 'compress'
                    ? compressMode === 'image'
                      ? 'image-compress'
                      : 'pdf-compress'
                    : 'convert',
                  'h-8 w-8'
                )}
              </span>
            ) : (
              <span
                aria-hidden="true"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconChipClass(
                  activeTool === 'compress'
                    ? compressMode === 'image'
                      ? 'blue'
                      : 'red'
                    : 'indigo'
                )}`}
              >
                {activeTool === 'compress' ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <ArrowLeftRight className="h-4 w-4" />
                )}
              </span>
            )}
            <div>
              <h2 className="font-display text-xl font-bold text-theme-text">{headingTitle}</h2>
              <p className="text-xs text-theme-muted">{headingSubtitle}</p>
            </div>
          </div>

          {activeTool === 'compress' ? (
            <CompressTool
              key={`compress-${compressMode}`}
              t={t}
              documents={documents}
              initialMode={compressMode}
              initialPdfFile={compressMode !== 'image' ? initialPdfFile : null}
              onSaveOutput={onSaveOutput}
              onToast={onToast}
            />
          ) : (
            <ConvertTool
              key={`convert-${initialConversion}`}
              t={t}
              documents={documents}
              initialConversion={initialConversion}
              initialPdfFile={initialPdfFile}
              onSaveOutput={onSaveOutput}
              onToast={onToast}
            />
          )}
        </div>
      );
    }

    if (
      activeTool === 'image-editor' ||
      activeTool === 'pdf-redact-crop' ||
      activeTool === 'organize-pages' ||
      activeTool === 'pdf-to-image' ||
      activeTool === 'image-converter'
    ) {
      const fallbackIcon =
        activeTool === 'image-editor' ? (
          <SlidersHorizontal className="h-4 w-4" />
        ) : activeTool === 'organize-pages' ? (
          <ArrowUpDown className="h-4 w-4" />
        ) : activeTool === 'pdf-to-image' ? (
          <Images className="h-4 w-4" />
        ) : activeTool === 'image-converter' ? (
          <ArrowLeftRight className="h-4 w-4" />
        ) : (
          <Crop className="h-4 w-4" />
        );

      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-theme-border pb-4">
            <button
              type="button"
              onClick={handleBack}
              className="cutify-tool-interactive flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-theme-border bg-theme-surface text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent"
              aria-label={onBackToHub ? t.toolsHub.backToHub : t.common.back}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-theme-soft/75 ring-1 ring-inset ring-theme-border/60"
              >
                {renderToolGlyph(activeTool, 'h-8 w-8')}
              </span>
            ) : (
              <span
                aria-hidden="true"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconChipClass(
                  getPdfToolIconTone(activeTool)
                )}`}
              >
                {fallbackIcon}
              </span>
            )}
            <div>
              <h2 className="font-display text-xl font-bold text-theme-text">
                {toolInfo.name}
              </h2>
              <p className="text-xs text-theme-muted">{toolInfo.desc}</p>
            </div>
          </div>

          {activeTool === 'image-editor' && (
            <ImageEditorTool
              t={t}
              documents={documents}
              initialFile={initialImageFile}
              onSaveOutput={onSaveOutput}
              onToast={onToast}
            />
          )}

          {activeTool === 'pdf-redact-crop' && (
            <PdfRedactCropTool
              t={t}
              documents={documents}
              initialPdfFile={initialPdfFile}
              onSaveOutput={onSaveOutput}
              onToast={onToast}
            />
          )}

          {activeTool === 'organize-pages' && (
            <OrganizePdfPagesTool
              t={t}
              documents={documents}
              initialPdfFile={initialPdfFile}
              onSaveOutput={onSaveOutput}
              onToast={onToast}
            />
          )}

          {activeTool === 'pdf-to-image' && (
            <PdfToImagesTool
              t={t}
              documents={documents}
              initialPdfFile={initialPdfFile}
              onSaveOutput={onSaveOutput}
              onToast={onToast}
            />
          )}

          {activeTool === 'image-converter' && (
            <ImageConverterTool
              t={t}
              documents={documents}
              initialFile={initialImageFile}
              onSaveOutput={onSaveOutput}
              onToast={onToast}
            />
          )}
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 border-b border-theme-border pb-4">
          <button
            type="button"
            onClick={handleBack}
            className="cutify-tool-interactive flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-surface px-3 py-1.5 text-xs font-medium text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {onBackToHub ? t.toolsHub.backToHub : t.common.back}
          </button>
          {(() => {
            const activeDef = PDF_TOOLS.find((pt) => pt.id === activeTool);
            if (!activeDef) return null;
            const authenticGlyph = USE_AUTHENTIC_FORMAT_ICONS
              ? renderToolGlyph(activeTool, 'h-8 w-8')
              : null;
            if (authenticGlyph) {
              return (
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-theme-soft/75 ring-1 ring-inset ring-theme-border/60"
                >
                  {authenticGlyph}
                </span>
              );
            }
            return (
              <span
                aria-hidden="true"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconChipClass(
                  getPdfToolIconTone(activeTool)
                )}`}
              >
                {ICON_MAP[activeDef.icon]}
              </span>
            );
          })()}
          <div>
            <h2 className="font-display text-lg font-semibold text-theme-text">
              {toolInfo.name}
            </h2>
            <p className="text-xs text-theme-muted">{toolInfo.desc}</p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple={activeTool === 'merge' || activeTool === 'image-to-pdf'}
          accept={
            activeTool === 'image-to-pdf'
              ? 'image/*'
              : activeTool === 'unlock'
                ? '.pdf,.pkvault'
                : 'application/pdf,.pdf'
          }
          onChange={handleLoadFiles}
          className="hidden"
        />

        {/* File Picker Strip */}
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
              {files.length > 0 && (activeTool === 'merge' || activeTool === 'image-to-pdf')
                ? t.common.addFiles
                : t.common.uploadFile}
            </button>
            {pdfDocs.length > 0 && activeTool !== 'image-to-pdf' && (
              <select
                defaultValue=""
                aria-label={t.tools.useLibraryDoc}
                onChange={(e) => {
                  const found = pdfDocs.find((d) => d.id === e.target.value);
                  if (found) void handleUseLibraryDoc(found);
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
          </div>

          {files.length > 0 ? (
            <ul className="mt-4 divide-y divide-theme-border rounded-xl border border-theme-border bg-theme-soft">
              {files.map((f, idx) => (
                <li
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-theme-text">{f.name}</p>
                    <p className="font-mono text-xs tabular-nums text-theme-muted">
                      {formatBytes(f.blob.size)}
                      {f.pageCount ? ` · ${f.pageCount} ${t.common.pages}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={t.common.delete}
                    onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                    className={`rounded-lg p-1.5 ${iconFgClass('rose')} hover:bg-theme-accent-soft`}
                  >
                    {USE_AUTHENTIC_FORMAT_ICONS ? (
                      <ToolGlyph kind="trash" className="h-4 w-4" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-theme-muted">{t.tools.selectPdfFirst}</p>
          )}
        </div>

        {/* Tool-specific controls */}
        {primaryFile && (
          <div className="space-y-4 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
            {activeTool === 'split' && (
              <div>
                <label className="block text-xs font-medium text-theme-muted">
                  {t.tools.params.pageRange} ({t.tools.params.pageRangeHint})
                </label>
                <input
                  type="text"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  placeholder="1-2"
                  className="mt-1 w-full max-w-sm rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
                />
              </div>
            )}

            {activeTool === 'signature' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSigMode('draw')}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                      sigMode === 'draw'
                        ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                        : 'border-theme-border bg-theme-soft text-theme-text hover:border-theme-accent'
                    }`}
                  >
                    {t.tools.params.signatureDraw}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSigMode('type')}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                      sigMode === 'type'
                        ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                        : 'border-theme-border bg-theme-soft text-theme-text hover:border-theme-accent'
                    }`}
                  >
                    {t.tools.params.signatureType}
                  </button>
                  <label className="ml-auto flex items-center gap-2 text-xs text-theme-muted">
                    <span>{t.tools.params.signaturePage}</span>
                    <input
                      type="number"
                      min={1}
                      max={primaryFile.pageCount ?? 999}
                      value={sigPage}
                      onChange={(e) => setSigPage(Math.max(1, Number(e.target.value)))}
                      className="w-16 rounded-lg border border-theme-border bg-theme-soft px-2 py-1 font-mono text-xs tabular-nums text-theme-text"
                    />
                  </label>
                </div>
                {sigMode === 'draw' ? (
                  <div>
                    <canvas
                      ref={sigCanvasRef}
                      width={480}
                      height={140}
                      onPointerDown={startSigDraw}
                      onPointerMove={moveSigDraw}
                      onPointerUp={endSigDraw}
                      onPointerLeave={endSigDraw}
                      className="w-full max-w-[480px] touch-none rounded-xl border border-theme-border bg-white"
                    />
                    <button
                      type="button"
                      onClick={clearSig}
                      className="mt-2 text-xs font-semibold text-theme-accent-text hover:underline"
                    >
                      {t.tools.params.signatureClear}
                    </button>
                  </div>
                ) : (
                  <input
                    type="text"
                    value={sigText}
                    onChange={(e) => setSigText(e.target.value)}
                    placeholder="Your Name"
                    className="w-full max-w-md rounded-xl border border-theme-border bg-theme-soft px-3 py-2 font-serif text-xl italic text-theme-text"
                  />
                )}
              </div>
            )}

            {activeTool === 'watermark' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-theme-muted">
                    {t.tools.params.watermarkText}
                  </label>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-theme-muted">
                    <span>{t.tools.params.watermarkOpacity}</span>
                    <span className="font-mono font-semibold tabular-nums text-theme-accent-text">
                      {Math.round(watermarkOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.08}
                    max={0.75}
                    step={0.02}
                    value={watermarkOpacity}
                    onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                    className="mt-3 w-full accent-theme-accent"
                  />
                </div>
              </div>
            )}

            {activeTool === 'page-numbers' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-theme-muted">
                    {t.tools.params.startNumber}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={startNumber}
                    onChange={(e) => setStartNumber(Math.max(1, Number(e.target.value)))}
                    className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 font-mono text-sm tabular-nums text-theme-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-theme-muted">
                    {t.tools.params.position}
                  </label>
                  <select
                    value={numPosition}
                    onChange={(e) => setNumPosition(e.target.value as any)}
                    className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
                  >
                    <option value="bottom-center">Bottom center</option>
                    <option value="bottom-right">Bottom right</option>
                    <option value="top-right">Top right</option>
                  </select>
                </div>
              </div>
            )}

            {activeTool === 'unlock' && (
              <div className="space-y-3">
                <p className="text-xs text-theme-muted">{t.tools.params.unlockNotice}</p>
                <input
                  type="password"
                  placeholder={t.tools.params.password}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full max-w-sm rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
                />
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleRun}
                className="cutify-tool-interactive flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-theme-accent px-5 py-2.5 text-sm font-medium text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active disabled:bg-theme-disabled disabled:text-theme-disabled-text"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy && progress !== null ? `${t.common.processing} ${progress}%` : t.tools.runTool}
              </button>
            </div>
          </div>
        )}

        {/* Output Card */}
        {outputBlob && (
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--color-success-border)] bg-[var(--color-success-bg)] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-sm font-semibold text-[var(--color-success-text)]">
                {t.tools.processingDone}
              </h3>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-[var(--color-success-text)] opacity-90">
                {outputBlob.name} · {formatBytes(outputBlob.blob.size)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onSaveOutput(
                    outputBlob.blob,
                    outputBlob.name,
                    outputBlob.kind,
                    outputBlob.pageCount,
                    extractedText || undefined
                  );
                  onToast(t.common.savedToLibrary, 'success');
                }}
                className="min-h-[44px] whitespace-nowrap rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy transition-colors hover:bg-theme-navy-hover"
              >
                {t.scanner.saveToLibrary}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const result = await saveFileBlob(outputBlob.blob, outputBlob.name);
                  notifyDownloadResult(result, t, onToast);
                }}
                className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-theme-accent px-4 py-2 text-xs font-medium text-theme-on-accent transition-colors hover:bg-theme-accent-hover"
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

        {/* Extracted Text Result */}
        {extractedText && (
          <div className="rounded-2xl border border-theme-border bg-theme-surface p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-theme-text">
                {t.tools.params.extractedText}
              </h3>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(extractedText);
                  onToast(t.common.copied, 'success');
                }}
                className="text-xs font-semibold text-theme-accent-text hover:underline"
              >
                {t.common.copy}
              </button>
            </div>
            <textarea
              readOnly
              rows={10}
              value={extractedText}
              className="mt-2 w-full rounded-xl border border-theme-border bg-theme-soft p-3 font-mono text-xs text-theme-text"
            />
          </div>
        )}
      </div>
    );
  }

  return null;
};
