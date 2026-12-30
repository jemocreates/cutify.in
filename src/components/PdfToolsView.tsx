import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  Bookmark,
  Contrast,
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
  downloadBlob,
  formatBytes,
  generateId,
  parsePageRange,
} from '../utils/helpers';
import { getDocumentBlob } from '../utils/storage';

const ICON_MAP: Record<string, React.ReactNode> = {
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
};

interface PdfToolsViewProps {
  t: TranslationStrings;
  layoutMode: 'grid' | 'list';
  onChangeLayoutMode: (m: 'grid' | 'list') => void;
  documents: DocumentItem[];
  onSaveOutput: (blob: Blob, name: string, kind: 'pdf' | 'zip' | 'text', pageCount?: number, extractedText?: string) => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const PdfToolsView: React.FC<PdfToolsViewProps> = ({
  t,
  layoutMode,
  onChangeLayoutMode,
  documents,
  onSaveOutput,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<PdfToolCategory>('all');
  const [activeTool, setActiveTool] = useState<PdfToolId | null>(null);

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
  const [compressionLevel, setCompressionLevel] = useState<'low' | 'medium' | 'high'>('medium');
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
    setActiveTool(id);
  };

  const filteredTools = PDF_TOOLS.filter((tool) => {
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
        case 'compress': {
          const preset =
            compressionLevel === 'low'
              ? { scale: 1.5, quality: 0.85 }
              : compressionLevel === 'high'
                ? { scale: 0.9, quality: 0.48 }
                : { scale: 1.2, quality: 0.68 };
          const out = await rasterizeOptimizePdf(
            primaryFile.blob,
            { ...preset, grayscale: false },
            (pct) => setProgress(pct)
          );
          const count = await getPdfPageCount(out);
          setOutputBlob({ blob: out, name: `${baseName}-compressed.pdf`, kind: 'pdf', pageCount: count });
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

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 border-b border-[#E4E4E0] pb-4 dark:border-[#24282E]">
          <button
            type="button"
            onClick={() => setActiveTool(null)}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#262B32] bg-[#16191D] px-3 py-1.5 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.common.back}
          </button>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#17191C] dark:text-[#F0F1F2]">
              {toolInfo.name}
            </h2>
            <p className="text-xs text-[#575C63] dark:text-[#A4ABB5]">{toolInfo.desc}</p>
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
        <div className="rounded-xl border border-[#E4E4E0] bg-white p-5 dark:border-[#24282E] dark:bg-[#16191D]">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#262B32] bg-[#16191D] px-4 py-2 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
            >
              <Upload className="h-3.5 w-3.5" />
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
                className="rounded-lg border border-[#DCDCD7] bg-white px-3 py-2 text-xs text-[#2A2E33] dark:border-[#343A43] dark:bg-[#1D2126] dark:text-[#E2E5E9]"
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
            <ul className="mt-4 divide-y divide-[#EFEFEA] rounded-lg border border-[#E4E4E0] dark:divide-[#24282E] dark:border-[#2A2F37]">
              {files.map((f, idx) => (
                <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#17191C] dark:text-[#F0F1F2]">{f.name}</p>
                    <p className="font-mono text-xs tabular-nums text-[#6B717A] dark:text-[#9CA3AF]">
                      {formatBytes(f.blob.size)}
                      {f.pageCount ? ` · ${f.pageCount} ${t.common.pages}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={t.common.delete}
                    onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded p-1.5 text-[#6B717A] hover:bg-[#F2F2EE] hover:text-[#C83226] dark:hover:bg-[#24282E]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-[#6B717A] dark:text-[#9CA3AF]">{t.tools.selectPdfFirst}</p>
          )}
        </div>

        {/* Tool-specific controls */}
        {primaryFile && (
          <div className="space-y-4 rounded-xl border border-[#E4E4E0] bg-white p-5 dark:border-[#24282E] dark:bg-[#16191D]">
            {(activeTool === 'split' || activeTool === 'delete-pages' || activeTool === 'rotate-pages') && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#4B5057] dark:text-[#B5BBC4]">
                    {t.tools.params.pageRange} ({t.tools.params.pageRangeHint})
                  </label>
                  <input
                    type="text"
                    value={pageRange}
                    onChange={(e) => setPageRange(e.target.value)}
                    placeholder={activeTool === 'rotate-pages' ? 'All pages (or e.g. 1-2)' : '1-2'}
                    className="mt-1 w-full rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
                  />
                </div>
                {activeTool === 'rotate-pages' && (
                  <div>
                    <label className="block text-xs font-medium text-[#4B5057] dark:text-[#B5BBC4]">
                      {t.tools.params.rotationAngle}
                    </label>
                    <select
                      value={rotationAngle}
                      onChange={(e) => setRotationAngle(Number(e.target.value) as 90 | 180 | 270)}
                      className="mt-1 w-full rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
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
                    className="flex items-center justify-between rounded-lg border border-[#E4E4E0] px-3 py-2 dark:border-[#2A2F37]"
                  >
                    <span className="font-mono text-sm tabular-nums text-[#17191C] dark:text-[#F0F1F2]">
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
                        className="rounded p-1.5 hover:bg-[#F2F2EE] disabled:opacity-30 dark:hover:bg-[#24282E]"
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
                        className="rounded p-1.5 hover:bg-[#F2F2EE] disabled:opacity-30 dark:hover:bg-[#24282E]"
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
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white ${sigMode === 'draw' ? 'border-white/50 bg-[#2A3038] text-white' : 'border-[#262B32] bg-[#16191D] text-[#A4ABB5]'}`}
                  >
                    {t.tools.params.signatureDraw}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSigMode('type')}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white ${sigMode === 'type' ? 'border-white/50 bg-[#2A3038] text-white' : 'border-[#262B32] bg-[#16191D] text-[#A4ABB5]'}`}
                  >
                    {t.tools.params.signatureType}
                  </button>
                  <label className="ml-auto flex items-center gap-2 text-xs text-[#4B5057] dark:text-[#B5BBC4]">
                    <span>{t.tools.params.signaturePage}</span>
                    <input
                      type="number"
                      min={1}
                      max={primaryFile.pageCount ?? 999}
                      value={sigPage}
                      onChange={(e) => setSigPage(Math.max(1, Number(e.target.value)))}
                      className="w-16 rounded border border-[#DCDCD7] bg-[#F7F7F5] px-2 py-1 text-xs font-mono tabular-nums dark:border-[#323840] dark:bg-[#111315]"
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
                      className="w-full max-w-[480px] rounded-lg border border-[#DCDCD7] bg-white touch-none"
                    />
                    <button
                      type="button"
                      onClick={clearSig}
                      className="mt-2 text-xs font-medium text-[#C83226] hover:underline"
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
                    className="w-full max-w-md rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 font-serif text-xl italic dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
                  />
                )}
              </div>
            )}

            {activeTool === 'watermark' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#4B5057] dark:text-[#B5BBC4]">
                    {t.tools.params.watermarkText}
                  </label>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-[#4B5057] dark:text-[#B5BBC4]">
                    <span>{t.tools.params.watermarkOpacity}</span>
                    <span className="font-mono tabular-nums">{Math.round(watermarkOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.08}
                    max={0.75}
                    step={0.02}
                    value={watermarkOpacity}
                    onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                    className="mt-3 w-full accent-[#C83226]"
                  />
                </div>
              </div>
            )}

            {activeTool === 'page-numbers' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#4B5057] dark:text-[#B5BBC4]">
                    {t.tools.params.startNumber}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={startNumber}
                    onChange={(e) => setStartNumber(Math.max(1, Number(e.target.value)))}
                    className="mt-1 w-full rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 font-mono text-sm tabular-nums dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4B5057] dark:text-[#B5BBC4]">
                    {t.tools.params.position}
                  </label>
                  <select
                    value={numPosition}
                    onChange={(e) => setNumPosition(e.target.value as any)}
                    className="mt-1 w-full rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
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
                    className="flex-1 min-w-[180px] rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
                  />
                  <input
                    type="number"
                    min={1}
                    max={primaryFile.pageCount ?? 999}
                    value={newBmPage}
                    onChange={(e) => setNewBmPage(Math.max(1, Number(e.target.value)))}
                    className="w-20 rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 font-mono text-sm tabular-nums dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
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
                    className="rounded-lg border border-[#262B32] bg-[#16191D] px-4 py-2 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
                  >
                    {t.tools.params.addBookmark}
                  </button>
                </div>
                {bookmarks.length > 0 && (
                  <ul className="divide-y divide-[#EFEFEA] rounded-lg border border-[#E4E4E0] dark:divide-[#24282E] dark:border-[#2A2F37]">
                    {bookmarks.map((b) => (
                      <li key={b.id} className="flex items-center justify-between px-3 py-2 text-sm">
                        <span>{b.title} — <span className="font-mono text-xs tabular-nums">{t.common.page} {b.pageNumber}</span></span>
                        <button
                          type="button"
                          onClick={() => setBookmarks((prev) => prev.filter((x) => x.id !== b.id))}
                          className="text-xs text-[#C83226]"
                        >
                          {t.common.delete}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTool === 'compress' && (
              <div>
                <label className="block text-xs font-medium text-[#4B5057] dark:text-[#B5BBC4]">
                  {t.tools.params.compressionLevel}
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(['low', 'medium', 'high'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCompressionLevel(lvl)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white ${
                        compressionLevel === lvl
                          ? 'border-white/50 bg-[#2A3038] text-white'
                          : 'border-[#262B32] bg-[#16191D] text-[#A4ABB5]'
                      }`}
                    >
                      {t.tools.params[lvl]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTool === 'compare' && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => secondInputRef.current?.click()}
                  className="rounded-lg border border-[#262B32] bg-[#16191D] px-4 py-2 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
                >
                  {t.tools.params.compareSecondPdf}
                </button>
                {secondFile && (
                  <span className="text-xs text-[#4B5057] dark:text-[#B5BBC4]">{secondFile.name}</span>
                )}
              </div>
            )}

            {(activeTool === 'protect' || activeTool === 'unlock') && (
              <div className="space-y-3">
                <p className="text-xs text-[#575C63] dark:text-[#A4ABB5]">
                  {activeTool === 'protect' ? t.tools.params.vaultNotice : t.tools.params.unlockNotice}
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="password"
                    placeholder={t.tools.params.password}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
                  />
                  {activeTool === 'protect' && (
                    <input
                      type="password"
                      placeholder={t.tools.params.confirmPassword}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
                    />
                  )}
                </div>
              </div>
            )}

            {activeTool === 'metadata' && (
              <div className="grid gap-3 sm:grid-cols-2">
                {(['title', 'author', 'subject', 'keywords'] as const).map((field) => (
                  <div key={field}>
                    <label className="block text-xs font-medium text-[#4B5057] dark:text-[#B5BBC4]">
                      {t.tools.params[field]}
                    </label>
                    <input
                      type="text"
                      value={meta[field]}
                      onChange={(e) => setMeta((m) => ({ ...m, [field]: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTool === 'pdf-to-image' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#4B5057] dark:text-[#B5BBC4]">
                    {t.tools.params.imageFormat}
                  </label>
                  <select
                    value={imageFormat}
                    onChange={(e) => setImageFormat(e.target.value as 'png' | 'jpeg')}
                    className="mt-1 w-full rounded-lg border border-[#DCDCD7] bg-[#F7F7F5] px-3 py-2 text-sm dark:border-[#323840] dark:bg-[#111315] dark:text-[#F0F1F2]"
                  >
                    <option value="png">PNG</option>
                    <option value="jpeg">JPG</option>
                  </select>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-[#4B5057] dark:text-[#B5BBC4]">
                    <span>{t.tools.params.dpiScale}</span>
                    <span className="font-mono tabular-nums">{dpiScale.toFixed(1)}×</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={2.5}
                    step={0.1}
                    value={dpiScale}
                    onChange={(e) => setDpiScale(Number(e.target.value))}
                    className="mt-3 w-full accent-[#C83226]"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleRun}
                className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#262B32] bg-[#16191D] px-5 py-2.5 text-sm font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white disabled:opacity-50"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy && progress !== null ? `${t.common.processing} ${progress}%` : t.tools.runTool}
              </button>
            </div>
          </div>
        )}

        {/* Output Card */}
        {outputBlob && (
          <div className="flex flex-col gap-3 rounded-xl border border-emerald-300 bg-emerald-50/70 p-5 dark:border-emerald-800/70 dark:bg-emerald-950/30 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                {t.tools.processingDone}
              </h3>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-emerald-800 dark:text-emerald-300">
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
                className="whitespace-nowrap rounded-lg border border-emerald-400 bg-white px-4 py-2 text-xs font-medium text-emerald-900 hover:bg-emerald-50 dark:border-emerald-700 dark:bg-[#16191D] dark:text-emerald-200"
              >
                {t.scanner.saveToLibrary}
              </button>
              <button
                type="button"
                onClick={() => downloadBlob(outputBlob.blob, outputBlob.name)}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800"
              >
                <Download className="h-3.5 w-3.5" />
                {t.common.download}
              </button>
            </div>
          </div>
        )}

        {/* Extracted Text Result */}
        {extractedText && (
          <div className="rounded-xl border border-[#E4E4E0] bg-white p-4 dark:border-[#24282E] dark:bg-[#16191D]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold">{t.tools.params.extractedText}</h3>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(extractedText);
                  onToast(t.common.copied, 'success');
                }}
                className="text-xs font-medium text-[#C83226] hover:underline"
              >
                {t.common.copy}
              </button>
            </div>
            <textarea
              readOnly
              rows={10}
              value={extractedText}
              className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F7F7F5] p-3 font-mono text-xs dark:border-[#2E343C] dark:bg-[#111315] dark:text-[#E2E5E9]"
            />
          </div>
        )}

        {/* Extracted Image Grid */}
        {extractedImages.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {extractedImages.map((img) => (
              <div
                key={img.name}
                className="rounded-lg border border-[#E4E4E0] bg-white p-2 dark:border-[#24282E] dark:bg-[#16191D]"
              >
                <img src={img.dataUrl} alt={img.name} className="aspect-[3/4] w-full rounded object-cover" />
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="truncate font-mono">{img.name}</span>
                  <button
                    type="button"
                    onClick={() => downloadBlob(img.blob, img.name)}
                    className="text-[#C83226] hover:underline"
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
          <div className="space-y-4 rounded-xl border border-[#E4E4E0] bg-white p-5 dark:border-[#24282E] dark:bg-[#16191D]">
            <h3 className="font-display text-sm font-semibold">{t.tools.params.diffSummary}</h3>
            <p className="font-mono text-xs tabular-nums text-[#575C63] dark:text-[#A4ABB5]">
              A: {compareResult.pagesA}p · B: {compareResult.pagesB}p · +{compareResult.addedCount} / -{compareResult.removedCount} lines
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <img src={compareResult.previewA} alt="PDF A page 1" className="w-full rounded border border-[#E4E4E0] dark:border-[#2A2F37]" />
              <img src={compareResult.previewB} alt="PDF B page 1" className="w-full rounded border border-[#E4E4E0] dark:border-[#2A2F37]" />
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
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#17191C] dark:text-[#F0F1F2]">
          {t.tools.title}
        </h2>
        <p className="mt-1 text-sm text-[#575C63] dark:text-[#A4ABB5]">{t.tools.subtitle}</p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#262B32] bg-[#111315] p-1">
          {(['all', 'editing', 'optimization', 'security', 'conversion'] as PdfToolCategory[]).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white ${
                  category === cat
                    ? 'border-white/40 bg-[#262B32] text-white'
                    : 'border-transparent bg-[#16191D] text-[#A4ABB5]'
                }`}
              >
                {t.tools.categories[cat]}
              </button>
            )
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B717A]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.tools.searchPlaceholder}
              className="w-full rounded-lg border border-[#DCDCD7] bg-white py-2 pl-9 pr-3 text-sm text-[#17191C] placeholder:text-[#8E949E] dark:border-[#2E343C] dark:bg-[#16191D] dark:text-[#F0F1F2]"
            />
          </div>
          <div className="flex shrink-0 items-center gap-0.5 rounded-lg border border-[#262B32] bg-[#111315] p-0.5">
            <button
              type="button"
              aria-label={t.common.grid}
              onClick={() => onChangeLayoutMode('grid')}
              className={`rounded-md p-1.5 transition-colors duration-[280ms] ease-out hover:bg-[#C83226] hover:text-white focus-visible:bg-[#C83226] focus-visible:text-white active:bg-[#C83226] active:text-white ${layoutMode === 'grid' ? 'bg-[#262B32] text-white' : 'bg-[#16191D] text-[#A4ABB5]'}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={t.common.list}
              onClick={() => onChangeLayoutMode('list')}
              className={`rounded-md p-1.5 transition-colors duration-[280ms] ease-out hover:bg-[#C83226] hover:text-white focus-visible:bg-[#C83226] focus-visible:text-white active:bg-[#C83226] active:text-white ${layoutMode === 'list' ? 'bg-[#262B32] text-white' : 'bg-[#16191D] text-[#A4ABB5]'}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {filteredTools.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#6B717A] dark:text-[#9CA3AF]">{t.common.noResults}</p>
      ) : layoutMode === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => {
            const copy = t.tools.items[tool.id];
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => openTool(tool.id)}
                className="group flex h-full flex-col justify-between rounded-xl border border-[#262B32] bg-[#16191D] p-5 text-left text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] focus-visible:border-[#C83226] focus-visible:bg-[#C83226] active:border-[#C83226] active:bg-[#C83226]"
              >
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#22262C] text-[#F0F1F2] transition-colors duration-[280ms] ease-out group-hover:bg-white/15 group-hover:text-white group-focus-visible:bg-white/15 group-focus-visible:text-white group-active:bg-white/15 group-active:text-white">
                    {ICON_MAP[tool.icon]}
                  </div>
                  <h3 className="mt-3.5 font-display text-[15px] font-semibold text-white">
                    {copy.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A4ABB5] transition-colors duration-[280ms] ease-out group-hover:text-white/90 group-focus-visible:text-white/90 group-active:text-white/90">
                    {copy.desc}
                  </p>
                </div>
                <span className="mt-4 text-[11px] font-medium text-[#FF8A80] transition-colors duration-[280ms] ease-out group-hover:text-white group-focus-visible:text-white group-active:text-white">
                  {t.tools.categories[tool.category].replace(/\s*\(\d+\)/, '')}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="divide-y divide-[#262B32] overflow-hidden rounded-xl border border-[#262B32] bg-[#16191D]">
          {filteredTools.map((tool) => {
            const copy = t.tools.items[tool.id];
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => openTool(tool.id)}
                className="group flex w-full items-center gap-4 bg-[#16191D] px-4 py-3.5 text-left text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:bg-[#C83226] focus-visible:bg-[#C83226] active:bg-[#C83226]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#22262C] text-[#F0F1F2] transition-colors duration-[280ms] ease-out group-hover:bg-white/15 group-hover:text-white group-focus-visible:bg-white/15 group-focus-visible:text-white group-active:bg-white/15 group-active:text-white">
                  {ICON_MAP[tool.icon]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-semibold text-white">
                    {copy.name}
                  </p>
                  <p className="truncate text-xs text-[#A4ABB5] transition-colors duration-[280ms] ease-out group-hover:text-white/90 group-focus-visible:text-white/90 group-active:text-white/90">
                    {copy.desc}
                  </p>
                </div>
                <span className="hidden whitespace-nowrap text-xs font-medium text-[#FF8A80] transition-colors duration-[280ms] ease-out group-hover:text-white group-focus-visible:text-white group-active:text-white sm:inline">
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
