import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowUp,
  ArrowUpDown,
  Bookmark,
  Contrast,
  Crop,
  Download,
  FileCode2,
  FilePlus2,
  FileText,
  FolderArchive,
  GitCompareArrows,
  Hash,
  Image as ImageIcon,
  Images,
  Layers,
  LayoutGrid,
  List,
  Loader2,
  Lock,
  Minimize2,
  PenTool,
  RotateCw,
  Scissors,
  Search,
  SlidersHorizontal,
  Stamp,
  Trash2,
  Unlock,
  Upload,
  Wrench,
} from 'lucide-react';
import { BookmarkEntry, DocumentItem, PdfToolCategory, PdfToolId } from '../types';
import { TranslationStrings } from '../i18n/translations';
import {
  PDF_TOOLS,
  addPageNumbersPdf,
  bundleImagesToZip,
  comparePdfs,
  deletePdfPages,
  extractImagesFromPdf,
  extractPdfText,
  getPdfPageCount,
  imagesToPdf,
  mergePdfs,
  protectPdfToVault,
  rasterizeOptimizePdf,
  readPdfMetadata,
  rearrangePdfPages,
  repairPdf,
  renderPdfToImages,
  rotatePdfPages,
  saveBookmarksToPdf,
  signPdf,
  splitPdf,
  unlockPdfOrVault,
  updatePdfMetadata,
  watermarkPdf,
} from '../utils/pdfTools';
import {
  formatBytes,
  generateId,
  parsePageRange,
} from '../utils/helpers';
import { notifyDownloadResult, saveFileBlob } from '../utils/download';
import { getDocumentBlob } from '../utils/storage';
import { CompressTool } from './CompressTool';
import { ConvertTool } from './ConvertTool';
import { ImageEditorTool } from './ImageEditorTool';
import { PdfRedactCropTool } from './PdfRedactCropTool';
import { ConversionId } from '../utils/convertEngine';
import { CompressFocusMode } from '../data/toolsHubCatalog';
import { toolCardTouchProps } from '../utils/touchFeedback';
import {
  PDF_CATEGORY_TONE,
  getPdfToolIconTone,
  iconChipClass,
  iconFgClass,
} from '../theme/iconColors';
import { USE_AUTHENTIC_FORMAT_ICONS, renderToolGlyph } from './AppIconRegistry';
import { ToolGlyph } from './ToolGlyph';

const ICON_MAP: Record<string, React.ReactNode> = {
  ArrowLeftRight: <ArrowLeftRight className="h-5 w-5" />,
  Layers: <Layers className="h-5 w-5" />,
  Scissors: <Scissors className="h-5 w-5" />,
  Trash2: <Trash2 className="h-5 w-5" />,
  ArrowUpDown: <ArrowUpDown className="h-5 w-5" />,
  RotateCw: <RotateCw className="h-5 w-5" />,
  PenTool: <PenTool className="h-5 w-5" />,
  Stamp: <Stamp className="h-5 w-5" />,
  Hash: <Hash className="h-5 w-5" />,
  Bookmark: <Bookmark className="h-5 w-5" />,
  Minimize2: <Minimize2 className="h-5 w-5" />,
  Contrast: <Contrast className="h-5 w-5" />,
  Wrench: <Wrench className="h-5 w-5" />,
  GitCompareArrows: <GitCompareArrows className="h-5 w-5" />,
  Lock: <Lock className="h-5 w-5" />,
  Unlock: <Unlock className="h-5 w-5" />,
  FileCode2: <FileCode2 className="h-5 w-5" />,
  Image: <ImageIcon className="h-5 w-5" />,
  FilePlus2: <FilePlus2 className="h-5 w-5" />,
  FolderArchive: <FolderArchive className="h-5 w-5" />,
  Images: <Images className="h-5 w-5" />,
  FileText: <FileText className="h-5 w-5" />,
  SlidersHorizontal: <SlidersHorizontal className="h-5 w-5" />,
  Crop: <Crop className="h-5 w-5" />,
};

interface PdfToolsViewProps {
  t: TranslationStrings;
  isOnline: boolean;
  layoutMode: 'grid' | 'list';
  onChangeLayoutMode: (m: 'grid' | 'list') => void;
  documents: DocumentItem[];
  onSaveOutput: (blob: Blob, name: string, kind: DocumentItem['kind'], pageCount?: number, extractedText?: string) => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
  initialTool?: PdfToolId | null;
  initialCompressMode?: CompressFocusMode;
  initialConversion?: ConversionId;
  initialImageFile?: { key: number; name: string; blob: Blob } | null;
  initialPdfFile?: { key: number; name: string; blob: Blob; pageCount?: number } | null;
  onBackToHub?: () => void;
  onToolOpen?: (toolId: PdfToolId) => void;
}

export const PdfToolsView: React.FC<PdfToolsViewProps> = ({
  t,
  isOnline,
  layoutMode,
  onChangeLayoutMode,
  documents,
  onSaveOutput,
  onToast,
  initialTool = null,
  initialCompressMode = 'all',
  initialConversion = 'pdf-to-docx',
  initialImageFile = null,
  initialPdfFile = null,
  onBackToHub,
  onToolOpen,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<PdfToolCategory>('all');
  const [activeTool, setActiveTool] = useState<PdfToolId | null>(initialTool);
  const [compressMode, setCompressMode] = useState<CompressFocusMode>(initialCompressMode);

  // Active tool files & state
  const [files, setFiles] = useState<{ name: string; blob: Blob; pageCount?: number }[]>([]);
  const [secondFile, setSecondFile] = useState<{ name: string; blob: Blob } | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [outputBlob, setOutputBlob] = useState<{ blob: Blob; name: string; kind: 'pdf' | 'zip' | 'text'; pageCount?: number } | null>(null);
  const [extractedText, setExtractedText] = useState('');
  const [extractedImages, setExtractedImages] = useState<{ name: string; blob: Blob; dataUrl: string }[]>([]);
  const [compareResult, setCompareResult] = useState<Awaited<ReturnType<typeof comparePdfs>> | null>(null);

  // Tool parameters
  const [pageRange, setPageRange] = useState('1-2');
  const [pageOrder, setPageOrder] = useState<number[]>([]);
  const [rotationAngle, setRotationAngle] = useState<90 | 180 | 270>(90);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.22);
  const [startNumber, setStartNumber] = useState(1);
  const [numPosition, setNumPosition] = useState<'bottom-center' | 'bottom-right' | 'top-right'>('bottom-center');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [meta, setMeta] = useState({ title: '', author: '', subject: '', keywords: '' });
  const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>([]);
  const [newBmTitle, setNewBmTitle] = useState('');
  const [newBmPage, setNewBmPage] = useState(1);
  const [imageFormat, setImageFormat] = useState<'png' | 'jpeg'>('png');
  const [dpiScale, setDpiScale] = useState(1.6);

  // Signature state
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const [sigMode, setSigMode] = useState<'draw' | 'type'>('draw');
  const [sigText, setSigText] = useState('');
  const [sigPage, setSigPage] = useState(1);
  const [isDrawing, setIsDrawing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const secondInputRef = useRef<HTMLInputElement>(null);

  const resetToolState = () => {
    setFiles([]);
    setSecondFile(null);
    setOutputBlob(null);
    setExtractedText('');
    setExtractedImages([]);
    setCompareResult(null);
    setProgress(null);
    setPageOrder([]);
    setPassword('');
    setConfirmPassword('');
    setBookmarks([]);
  };

  const openTool = (id: PdfToolId) => {
    resetToolState();
    setCompressMode('all');
    setActiveTool(id);
    onToolOpen?.(id);
  };

  const handleBack = () => {
    if (onBackToHub) {
      onBackToHub();
      return;
    }
    setActiveTool(null);
    resetToolState();
  };

  const filteredTools = PDF_TOOLS.filter((tool) => {
    if (!isOnline && tool.availability === 'online') return false;
    if (category !== 'all' && tool.category !== category) return false;
    const copy = t.tools.items[tool.id];
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return copy.name.toLowerCase().includes(q) || copy.desc.toLowerCase().includes(q);
  });

  const primaryFile = files[0] ?? null;

  useEffect(() => {
    if (!primaryFile || !activeTool) return;
    if (activeTool === 'metadata') {
      readPdfMetadata(primaryFile.blob)
        .then((m) => setMeta({ title: m.title, author: m.author, subject: m.subject, keywords: m.keywords }))
        .catch(() => {});
    }
    if (primaryFile.pageCount && (activeTool === 'rearrange-pages' || pageOrder.length === 0)) {
      setPageOrder(Array.from({ length: primaryFile.pageCount }, (_, i) => i + 1));
    }
  }, [primaryFile, activeTool]);

  useEffect(() => {
    if (!initialPdfFile || !activeTool) return;
    if (
      activeTool === 'image-to-pdf' ||
      activeTool === 'image-editor' ||
      activeTool === 'compress' ||
      activeTool === 'convert' ||
      activeTool === 'pdf-redact-crop'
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
      activeTool === 'merge' || activeTool === 'image-to-pdf' ? [...prev, ...loaded] : [loaded[0]]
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
      activeTool === 'merge' ? [...prev, { name: doc.name, blob, pageCount }] : [{ name: doc.name, blob, pageCount }]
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
    setCompareResult(null);
    setExtractedImages([]);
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
          setOutputBlob({ blob: out, name: `merged-${baseName}.pdf`, kind: 'pdf', pageCount: count });
          break;
        }
        case 'split': {
          const max = primaryFile.pageCount ?? (await getPdfPageCount(primaryFile.blob));
          const keep = parsePageRange(pageRange, max);
          const out = await splitPdf(primaryFile.blob, keep);
          setOutputBlob({ blob: out, name: `${baseName}-split.pdf`, kind: 'pdf', pageCount: keep.length });
          break;
        }
        case 'delete-pages': {
          const max = primaryFile.pageCount ?? (await getPdfPageCount(primaryFile.blob));
          const rem = parsePageRange(pageRange, max);
          const out = await deletePdfPages(primaryFile.blob, rem);
          const count = await getPdfPageCount(out);
          setOutputBlob({ blob: out, name: `${baseName}-trimmed.pdf`, kind: 'pdf', pageCount: count });
          break;
        }
        case 'rearrange-pages': {
          const out = await rearrangePdfPages(primaryFile.blob, pageOrder);
          setOutputBlob({ blob: out, name: `${baseName}-reordered.pdf`, kind: 'pdf', pageCount: pageOrder.length });
          break;
        }
        case 'rotate-pages': {
          const max = primaryFile.pageCount ?? (await getPdfPageCount(primaryFile.blob));
          const targets = pageRange.trim() ? parsePageRange(pageRange, max) : undefined;
          const out = await rotatePdfPages(primaryFile.blob, rotationAngle, targets);
          setOutputBlob({ blob: out, name: `${baseName}-rotated.pdf`, kind: 'pdf', pageCount: max });
          break;
        }
        case 'signature': {
          const dataUrl = getSignatureDataUrl();
          if (!dataUrl) throw new Error('Signature is empty');
          const out = await signPdf(primaryFile.blob, dataUrl, sigPage);
          const count = await getPdfPageCount(out);
          setOutputBlob({ blob: out, name: `${baseName}-signed.pdf`, kind: 'pdf', pageCount: count });
          break;
        }
        case 'watermark': {
          const out = await watermarkPdf(primaryFile.blob, watermarkText, watermarkOpacity);
          const count = await getPdfPageCount(out);
          setOutputBlob({ blob: out, name: `${baseName}-watermarked.pdf`, kind: 'pdf', pageCount: count });
          break;
        }
        case 'page-numbers': {
          const out = await addPageNumbersPdf(primaryFile.blob, startNumber, numPosition);
          const count = await getPdfPageCount(out);
          setOutputBlob({ blob: out, name: `${baseName}-numbered.pdf`, kind: 'pdf', pageCount: count });
          break;
        }
        case 'bookmarks': {
          const out = await saveBookmarksToPdf(primaryFile.blob, bookmarks);
          const count = await getPdfPageCount(out);
          setOutputBlob({ blob: out, name: `${baseName}-bookmarked.pdf`, kind: 'pdf', pageCount: count });
          break;
        }
        case 'grayscale': {
          const out = await rasterizeOptimizePdf(
            primaryFile.blob,
            { scale: 1.4, quality: 0.82, grayscale: true },
            (pct) => setProgress(pct)
          );
          const count = await getPdfPageCount(out);
          setOutputBlob({ blob: out, name: `${baseName}-grayscale.pdf`, kind: 'pdf', pageCount: count });
          break;
        }
        case 'repair': {
          const out = await repairPdf(primaryFile.blob);
          const count = await getPdfPageCount(out);
          setOutputBlob({ blob: out, name: `${baseName}-repaired.pdf`, kind: 'pdf', pageCount: count });
          break;
        }
        case 'compare': {
          if (!secondFile) {
            onToast('Upload a second PDF to compare.', 'error');
            return;
          }
          const diff = await comparePdfs(primaryFile.blob, secondFile.blob);
          setCompareResult(diff);
          break;
        }
        case 'protect': {
          if (password.length < 4 || password !== confirmPassword) {
            onToast('Enter matching passwords (at least 4 characters).', 'error');
            return;
          }
          const out = await protectPdfToVault(primaryFile.blob, password);
          setOutputBlob({ blob: out, name: `${baseName}.pkvault`, kind: 'zip' });
          break;
        }
        case 'unlock': {
          if (!password) {
            onToast('Enter the file password.', 'error');
            return;
          }
          const out = await unlockPdfOrVault(primaryFile.blob, password);
          const count = await getPdfPageCount(out);
          setOutputBlob({ blob: out, name: `${baseName}-unlocked.pdf`, kind: 'pdf', pageCount: count });
          break;
        }
        case 'metadata': {
          const out = await updatePdfMetadata(primaryFile.blob, meta);
          const count = await getPdfPageCount(out);
          setOutputBlob({ blob: out, name: `${baseName}-meta.pdf`, kind: 'pdf', pageCount: count });
          break;
        }
        case 'pdf-to-image': {
          const imgs = await renderPdfToImages(primaryFile.blob, imageFormat, dpiScale, (p) => setProgress(p));
          setExtractedImages(imgs);
          const zip = await bundleImagesToZip(imgs.map((i) => ({ name: i.name, blob: i.blob })));
          setOutputBlob({ blob: zip, name: `${baseName}-images.zip`, kind: 'zip' });
          break;
        }
        case 'image-to-pdf': {
          const out = await imagesToPdf(files.map((f) => f.blob));
          const count = await getPdfPageCount(out);
          setOutputBlob({ blob: out, name: `${baseName}.pdf`, kind: 'pdf', pageCount: count });
          break;
        }
        case 'pdf-to-zip': {
          const imgs = await renderPdfToImages(primaryFile.blob, 'jpeg', 1.4, (p) => setProgress(p));
          const zip = await bundleImagesToZip(imgs.map((i) => ({ name: i.name, blob: i.blob })));
          setOutputBlob({ blob: zip, name: `${baseName}-pages.zip`, kind: 'zip' });
          break;
        }
        case 'extract-images': {
          const imgs = await extractImagesFromPdf(primaryFile.blob, (p) => setProgress(p));
          setExtractedImages(imgs);
          const zip = await bundleImagesToZip(imgs.map((i) => ({ name: i.name, blob: i.blob })));
          setOutputBlob({ blob: zip, name: `${baseName}-extracted.zip`, kind: 'zip' });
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
    ctx.moveTo((e.clientX - rect.left) * (c.width / rect.width), (e.clientY - rect.top) * (c.height / rect.height));
    setIsDrawing(true);
  };
  const moveSigDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !sigCanvasRef.current) return;
    const c = sigCanvasRef.current;
    const rect = c.getBoundingClientRect();
    const ctx = c.getContext('2d')!;
    ctx.lineTo((e.clientX - rect.left) * (c.width / rect.width), (e.clientY - rect.top) * (c.height / rect.height));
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
              className="cutify-tool-interactive flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-theme-border bg-theme-surface text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent"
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
              <h2 className="font-display text-xl font-bold text-theme-text">
                {headingTitle}
              </h2>
              <p className="text-xs text-theme-muted">
                {headingSubtitle}
              </p>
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
      activeTool === 'pdf-redact-crop'
    ) {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-theme-border pb-4">
            <button
              type="button"
              onClick={handleBack}
              className="cutify-tool-interactive flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-theme-border bg-theme-surface text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent"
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
                {activeTool === 'image-editor' ? (
                  <SlidersHorizontal className="h-4 w-4" />
                ) : (
                  <Crop className="h-4 w-4" />
                )}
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
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 border-b border-theme-border pb-4">
          <button
            type="button"
            onClick={handleBack}
            className="cutify-tool-interactive flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-surface px-3 py-1.5 text-xs font-medium text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent"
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
          accept={activeTool === 'image-to-pdf' ? 'image/*' : activeTool === 'unlock' ? '.pdf,.pkvault' : 'application/pdf,.pdf'}
          onChange={handleLoadFiles}
          className="hidden"
        />
        <input
          ref={secondInputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) setSecondFile({ name: f.name, blob: f });
          }}
          className="hidden"
        />

        {/* File Picker Strip */}
        <div className="rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="cutify-tool-interactive flex items-center gap-2 whitespace-nowrap rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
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
                  if (found) handleUseLibraryDoc(found);
                  e.target.value = '';
                }}
                className="rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-xs text-theme-text"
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
                <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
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
            {(activeTool === 'split' || activeTool === 'delete-pages' || activeTool === 'rotate-pages') && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-theme-muted">
                    {t.tools.params.pageRange} ({t.tools.params.pageRangeHint})
                  </label>
                  <input
                    type="text"
                    value={pageRange}
                    onChange={(e) => setPageRange(e.target.value)}
                    placeholder={activeTool === 'rotate-pages' ? 'All pages (or e.g. 1-2)' : '1-2'}
                    className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
                  />
                </div>
                {activeTool === 'rotate-pages' && (
                  <div>
                    <label className="block text-xs font-medium text-theme-muted">
                      {t.tools.params.rotationAngle}
                    </label>
                    <select
                      value={rotationAngle}
                      onChange={(e) => setRotationAngle(Number(e.target.value) as 90 | 180 | 270)}
                      className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
                    >
                      <option value={90}>90° clockwise</option>
                      <option value={180}>180°</option>
                      <option value={270}>270° (90° counter-clockwise)</option>
                    </select>
                  </div>
                )}
              </div>
            )}

            {activeTool === 'rearrange-pages' && (
              <div className="space-y-2">
                {pageOrder.map((pageNum, idx) => (
                  <div
                    key={`${pageNum}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-theme-border bg-theme-soft px-3 py-2"
                  >
                    <span className="font-mono text-sm tabular-nums text-theme-text">
                      {t.common.page} {pageNum}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label={t.tools.params.moveUp}
                        onClick={() => {
                          const next = [...pageOrder];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          setPageOrder(next);
                        }}
                        className="rounded-lg p-1.5 text-theme-text hover:bg-theme-muted-surface disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pageOrder.length - 1}
                        aria-label={t.tools.params.moveDown}
                        onClick={() => {
                          const next = [...pageOrder];
                          [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                          setPageOrder(next);
                        }}
                        className="rounded-lg p-1.5 text-theme-text hover:bg-theme-muted-surface disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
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
                      className="w-full max-w-[480px] rounded-xl border border-theme-border bg-white touch-none"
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
                    <span className="font-mono font-semibold tabular-nums text-theme-accent-text">{Math.round(watermarkOpacity * 100)}%</span>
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

            {activeTool === 'bookmarks' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    placeholder={t.tools.params.bookmarkTitle}
                    value={newBmTitle}
                    onChange={(e) => setNewBmTitle(e.target.value)}
                    className="flex-1 min-w-[180px] rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
                  />
                  <input
                    type="number"
                    min={1}
                    max={primaryFile.pageCount ?? 999}
                    value={newBmPage}
                    onChange={(e) => setNewBmPage(Math.max(1, Number(e.target.value)))}
                    className="w-20 rounded-xl border border-theme-border bg-theme-soft px-3 py-2 font-mono text-sm tabular-nums text-theme-text"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newBmTitle.trim()) return;
                      setBookmarks((prev) => [
                        ...prev,
                        { id: generateId('bm'), title: newBmTitle.trim(), pageNumber: newBmPage },
                      ]);
                      setNewBmTitle('');
                    }}
                    className="rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy transition-colors hover:bg-theme-navy-hover"
                  >
                    {t.tools.params.addBookmark}
                  </button>
                </div>
                {bookmarks.length > 0 && (
                  <ul className="divide-y divide-theme-border rounded-xl border border-theme-border bg-theme-soft">
                    {bookmarks.map((b) => (
                      <li key={b.id} className="flex items-center justify-between px-3 py-2 text-sm text-theme-text">
                        <span>{b.title} — <span className="font-mono text-xs tabular-nums text-theme-muted">{t.common.page} {b.pageNumber}</span></span>
                        <button
                          type="button"
                          onClick={() => setBookmarks((prev) => prev.filter((x) => x.id !== b.id))}
                          className="text-xs font-semibold text-theme-accent-text hover:underline"
                        >
                          {t.common.delete}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTool === 'compare' && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => secondInputRef.current?.click()}
                  className="cutify-tool-interactive rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
                >
                  {t.tools.params.compareSecondPdf}
                </button>
                {secondFile && (
                  <span className="text-xs text-theme-muted">{secondFile.name}</span>
                )}
              </div>
            )}

            {(activeTool === 'protect' || activeTool === 'unlock') && (
              <div className="space-y-3">
                <p className="text-xs text-theme-muted">
                  {activeTool === 'protect' ? t.tools.params.vaultNotice : t.tools.params.unlockNotice}
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="password"
                    placeholder={t.tools.params.password}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
                  />
                  {activeTool === 'protect' && (
                    <input
                      type="password"
                      placeholder={t.tools.params.confirmPassword}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
                    />
                  )}
                </div>
              </div>
            )}

            {activeTool === 'metadata' && (
              <div className="grid gap-3 sm:grid-cols-2">
                {(['title', 'author', 'subject', 'keywords'] as const).map((field) => (
                  <div key={field}>
                    <label className="block text-xs font-medium text-theme-muted">
                      {t.tools.params[field]}
                    </label>
                    <input
                      type="text"
                      value={meta[field]}
                      onChange={(e) => setMeta((m) => ({ ...m, [field]: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTool === 'pdf-to-image' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-theme-muted">
                    {t.tools.params.imageFormat}
                  </label>
                  <select
                    value={imageFormat}
                    onChange={(e) => setImageFormat(e.target.value as 'png' | 'jpeg')}
                    className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
                  >
                    <option value="png">PNG</option>
                    <option value="jpeg">JPG</option>
                  </select>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-theme-muted">
                    <span>{t.tools.params.dpiScale}</span>
                    <span className="font-mono font-semibold tabular-nums text-theme-accent-text">{dpiScale.toFixed(1)}×</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={2.5}
                    step={0.1}
                    value={dpiScale}
                    onChange={(e) => setDpiScale(Number(e.target.value))}
                    className="mt-3 w-full accent-theme-accent"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleRun}
                className="cutify-tool-interactive flex items-center gap-2 whitespace-nowrap rounded-xl bg-theme-accent px-5 py-2.5 text-sm font-medium text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active disabled:bg-theme-disabled disabled:text-theme-disabled-text"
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
                className="whitespace-nowrap rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy transition-colors hover:bg-theme-navy-hover"
              >
                {t.scanner.saveToLibrary}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const result = await saveFileBlob(outputBlob.blob, outputBlob.name);
                  notifyDownloadResult(result, t, onToast);
                }}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-theme-accent px-4 py-2 text-xs font-medium text-theme-on-accent transition-colors hover:bg-theme-accent-hover"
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
              <h3 className="font-display text-sm font-semibold text-theme-text">{t.tools.params.extractedText}</h3>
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

        {/* Extracted Image Grid */}
        {extractedImages.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {extractedImages.map((img) => (
              <div
                key={img.name}
                className="rounded-xl border border-theme-border bg-theme-surface p-2 shadow-xs"
              >
                <img src={img.dataUrl} alt={img.name} className="aspect-[3/4] w-full rounded-lg object-cover" />
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="truncate font-mono text-theme-muted">{img.name}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      const result = await saveFileBlob(img.blob, img.name);
                      notifyDownloadResult(result, t, onToast);
                    }}
                    className="font-semibold text-theme-accent-text hover:underline"
                  >
                    {t.common.download}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Compare PDF Diff Output */}
        {compareResult && (
          <div className="space-y-4 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
            <h3 className="font-display text-sm font-semibold text-theme-text">{t.tools.params.diffSummary}</h3>
            <p className="font-mono text-xs tabular-nums text-theme-muted">
              A: {compareResult.pagesA}p · B: {compareResult.pagesB}p · +{compareResult.addedCount} / -{compareResult.removedCount} lines
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <img src={compareResult.previewA} alt="PDF A page 1" className="w-full rounded-xl border border-theme-border" />
              <img src={compareResult.previewB} alt="PDF B page 1" className="w-full rounded-xl border border-theme-border" />
            </div>
          </div>
        )}
      </div>
    );
  }

  // Tool Catalog Grid / List
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-theme-text">
          {t.tools.title}
        </h2>
        <p className="mt-1 text-sm text-theme-muted">{t.tools.subtitle}</p>
      </div>

      {/* Featured Compress & Convert Quick-Launch Strip */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => openTool('compress')}
          {...toolCardTouchProps}
          className="cutify-tool-interactive cutify-tool-card group flex items-center gap-4 rounded-2xl border border-theme-border bg-theme-surface p-4 text-left text-theme-text shadow-xs hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:border-theme-accent focus-visible:bg-theme-accent focus-visible:text-theme-on-accent active:border-theme-accent active:bg-theme-accent active:text-theme-on-accent"
        >
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-theme-soft/75 ring-1 ring-inset ring-theme-border/60 transition-colors group-hover:bg-white/95 group-focus-visible:bg-white/95 group-active:bg-white/95">
              {renderToolGlyph('pdf-compress', 'h-9 w-9')}
            </span>
          ) : (
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconChipClass('red')}`}>
              <Minimize2 className="h-5 w-5" />
            </span>
          )}
          <div className="min-w-0">
            <p className="font-display text-base font-semibold text-theme-text group-hover:text-white group-focus-visible:text-white group-active:text-white">
              {t.compressStudio.title}
            </p>
            <p className="mt-0.5 text-xs leading-snug text-theme-muted group-hover:text-white/90 group-focus-visible:text-white/90 group-active:text-white/90">
              {t.compressStudio.subtitle}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => openTool('convert')}
          {...toolCardTouchProps}
          className="cutify-tool-interactive cutify-tool-card group flex items-center gap-4 rounded-2xl border border-theme-border bg-theme-surface p-4 text-left text-theme-text shadow-xs hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:border-theme-accent focus-visible:bg-theme-accent focus-visible:text-theme-on-accent active:border-theme-accent active:bg-theme-accent active:text-theme-on-accent"
        >
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-theme-soft/75 ring-1 ring-inset ring-theme-border/60 transition-colors group-hover:bg-white/95 group-focus-visible:bg-white/95 group-active:bg-white/95">
              {renderToolGlyph('convert', 'h-9 w-9')}
            </span>
          ) : (
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconChipClass('indigo')}`}>
              <ArrowLeftRight className="h-5 w-5" />
            </span>
          )}
          <div className="min-w-0">
            <p className="font-display text-base font-semibold text-theme-text group-hover:text-white group-focus-visible:text-white group-active:text-white">
              {t.convertStudio.title}
            </p>
            <p className="mt-0.5 text-xs leading-snug text-theme-muted group-hover:text-white/90 group-focus-visible:text-white/90 group-active:text-white/90">
              {t.convertStudio.subtitle}
            </p>
          </div>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-theme-border bg-theme-surface p-1">
          {(['all', 'editing', 'optimization', 'security', 'conversion'] as PdfToolCategory[]).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? 'bg-theme-accent text-theme-on-accent shadow-xs'
                    : 'text-theme-muted hover:bg-theme-soft hover:text-theme-text'
                }`}
              >
                {t.tools.categories[cat]}
              </button>
            )
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-64">
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2">
                <ToolGlyph kind="search" className="h-4 w-4" />
              </span>
            ) : (
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
            )}
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.tools.searchPlaceholder}
              className="w-full rounded-xl border border-theme-border bg-theme-surface py-2 pl-9 pr-3 text-sm text-theme-text"
            />
          </div>
          <div className="flex shrink-0 items-center gap-0.5 rounded-xl border border-theme-border bg-theme-surface p-0.5">
            <button
              type="button"
              aria-label={t.common.grid}
              onClick={() => onChangeLayoutMode('grid')}
              className={`rounded-lg p-1.5 transition-colors ${
                layoutMode === 'grid'
                  ? 'bg-theme-accent text-theme-on-accent'
                  : 'text-theme-muted hover:bg-theme-soft hover:text-theme-text'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={t.common.list}
              onClick={() => onChangeLayoutMode('list')}
              className={`rounded-lg p-1.5 transition-colors ${
                layoutMode === 'list'
                  ? 'bg-theme-accent text-theme-on-accent'
                  : 'text-theme-muted hover:bg-theme-soft hover:text-theme-text'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {filteredTools.length === 0 ? (
        <p className="py-10 text-center text-sm text-theme-muted">{t.common.noResults}</p>
      ) : layoutMode === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => {
            const copy = t.tools.items[tool.id];
            const tone = getPdfToolIconTone(tool.id);
            const catTone = PDF_CATEGORY_TONE[tool.category];
            const authenticGlyph = USE_AUTHENTIC_FORMAT_ICONS
              ? renderToolGlyph(tool.id, 'h-9 w-9')
              : null;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => openTool(tool.id)}
                {...toolCardTouchProps}
                className="cutify-tool-interactive cutify-tool-card group flex h-full flex-col justify-between rounded-2xl border border-theme-border bg-theme-surface p-5 text-left text-theme-text shadow-xs hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:border-theme-accent focus-visible:bg-theme-accent focus-visible:text-theme-on-accent active:border-theme-accent active:bg-theme-accent active:text-theme-on-accent"
              >
                <div>
                  {authenticGlyph ? (
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-theme-soft/75 ring-1 ring-inset ring-theme-border/60 transition-all duration-150 group-hover:scale-105 group-hover:bg-white/95 group-focus-visible:bg-white/95 group-active:bg-white/95">
                      {authenticGlyph}
                    </div>
                  ) : (
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconChipClass(tone)}`}>
                      {ICON_MAP[tool.icon]}
                    </div>
                  )}
                  <h3 className="mt-3.5 font-display text-[15px] font-semibold text-theme-text transition-colors duration-200 group-hover:text-white group-focus-visible:text-white group-active:text-white">
                    {copy.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-theme-muted transition-colors duration-200 group-hover:text-white/90 group-focus-visible:text-white/90 group-active:text-white/90">
                    {copy.desc}
                  </p>
                </div>
                <span className={`mt-4 text-[11px] font-semibold ${iconFgClass(catTone)} transition-colors duration-200`}>
                  {t.tools.categories[tool.category].replace(/\s*\(\d+\)/, '')}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="divide-y divide-theme-border/70 overflow-hidden rounded-2xl border border-theme-border bg-theme-surface shadow-xs">
          {filteredTools.map((tool) => {
            const copy = t.tools.items[tool.id];
            const tone = getPdfToolIconTone(tool.id);
            const catTone = PDF_CATEGORY_TONE[tool.category];
            const authenticGlyph = USE_AUTHENTIC_FORMAT_ICONS
              ? renderToolGlyph(tool.id, 'h-8 w-8')
              : null;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => openTool(tool.id)}
                {...toolCardTouchProps}
                className="cutify-tool-card--row group flex w-full items-center gap-4 bg-theme-surface px-4 py-3.5 text-left text-theme-text transition-colors hover:bg-theme-accent hover:text-theme-on-accent focus-visible:bg-theme-accent focus-visible:text-theme-on-accent active:bg-theme-accent active:text-theme-on-accent"
              >
                {authenticGlyph ? (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-theme-soft/75 ring-1 ring-inset ring-theme-border/60 transition-all duration-150 group-hover:scale-105 group-hover:bg-white/95 group-focus-visible:bg-white/95 group-active:bg-white/95">
                    {authenticGlyph}
                  </span>
                ) : (
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconChipClass(tone)}`}>
                    {ICON_MAP[tool.icon]}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-semibold text-theme-text transition-colors duration-200 group-hover:text-white group-focus-visible:text-white group-active:text-white">
                    {copy.name}
                  </p>
                  <p className="truncate text-xs text-theme-muted transition-colors duration-200 group-hover:text-white/90 group-focus-visible:text-white/90 group-active:text-white/90">
                    {copy.desc}
                  </p>
                </div>
                <span className={`hidden whitespace-nowrap text-xs font-semibold ${iconFgClass(catTone)} transition-colors duration-200 sm:inline`}>
                  {t.tools.categories[tool.category].replace(/\s*\(\d+\)/, '')}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
