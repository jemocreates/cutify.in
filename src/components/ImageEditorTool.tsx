import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { DocumentItem } from '../types';
import { TranslationStrings } from '../i18n/translations';
import { formatBytes } from '../utils/helpers';
import { loadImageFromBlob } from '../utils/imageProcessor';
import { notifyDownloadResult, saveFileBlob } from '../utils/download';
import { getDocumentBlob } from '../utils/storage';
import { iconFgClass } from '../theme/iconColors';
import { USE_AUTHENTIC_FORMAT_ICONS } from './FileFormatGlyph';
import { ToolGlyph } from './ToolGlyph';

interface BlurBox {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
}

interface ImageEditorToolProps {
  t: TranslationStrings;
  documents: DocumentItem[];
  initialFile?: { key: number; name: string; blob: Blob } | null;
  onSaveOutput: (blob: Blob, name: string, kind: DocumentItem['kind']) => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const ImageEditorTool: React.FC<ImageEditorToolProps> = ({
  t,
  documents,
  initialFile = null,
  onSaveOutput,
  onToast,
}) => {
  const [sourceFile, setSourceFile] = useState<{
    name: string;
    blob: Blob;
    width: number;
    height: number;
  } | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);

  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);

  // Crop margins (percentage 0..40% from each side)
  const [cropTop, setCropTop] = useState(0);
  const [cropRight, setCropRight] = useState(0);
  const [cropBottom, setCropBottom] = useState(0);
  const [cropLeft, setCropLeft] = useState(0);

  // Output pixel dimensions
  const [targetW, setTargetW] = useState(0);
  const [targetH, setTargetH] = useState(0);
  const [lockAspect, setLockAspect] = useState(true);

  // Blur privacy boxes (relative to transformed + cropped preview canvas)
  const [blurMode, setBlurMode] = useState(false);
  const [blurBoxes, setBlurBoxes] = useState<BlurBox[]>([]);
  const [draftBox, setDraftBox] = useState<BlurBox | null>(null);
  const dragStartRef = useRef<{ xPct: number; yPct: number } | null>(null);

  // Export settings
  const [format, setFormat] = useState<'jpeg' | 'png' | 'webp'>('jpeg');
  const [quality, setQuality] = useState(90);
  const [busy, setBusy] = useState(false);
  const [outputFile, setOutputFile] = useState<{
    blob: Blob;
    name: string;
    width: number;
    height: number;
  } | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastInitialFileKeyRef = useRef<number | null>(null);

  const imageDocs = documents.filter(
    (d) => d.kind === 'image' || d.kind === 'photo' || d.kind === 'scan'
  );

  const computeTransformedBounds = (
    img: HTMLImageElement,
    rot: 0 | 90 | 180 | 270,
    ct: number,
    cr: number,
    cb: number,
    cl: number
  ) => {
    const rawW = img.naturalWidth || img.width;
    const rawH = img.naturalHeight || img.height;
    const rotW = rot === 90 || rot === 270 ? rawH : rawW;
    const rotH = rot === 90 || rot === 270 ? rawW : rawH;
    const w = Math.max(16, Math.round(rotW * (1 - (cl + cr) / 100)));
    const h = Math.max(16, Math.round(rotH * (1 - (ct + cb) / 100)));
    return { rotW, rotH, w, h };
  };

  const loadSelectedImage = async (blob: Blob, name: string) => {
    try {
      const img = await loadImageFromBlob(blob);
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      setSourceFile({ name, blob, width: w, height: h });
      setImgEl(img);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      setCropTop(0);
      setCropRight(0);
      setCropBottom(0);
      setCropLeft(0);
      setTargetW(w);
      setTargetH(h);
      setBlurBoxes([]);
      setOutputFile(null);
    } catch {
      onToast(t.common.error, 'error');
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    await loadSelectedImage(f, f.name);
  };

  const handleUseDoc = async (doc: DocumentItem) => {
    const blob = await getDocumentBlob(doc.id);
    if (!blob) return;
    await loadSelectedImage(blob, doc.name);
  };

  useEffect(() => {
    if (!initialFile || lastInitialFileKeyRef.current === initialFile.key) return;
    lastInitialFileKeyRef.current = initialFile.key;
    void loadSelectedImage(initialFile.blob, initialFile.name);
  }, [initialFile]);

  // Sync target dimensions whenever rotation or crop changes
  useEffect(() => {
    if (!imgEl) return;
    const { w, h } = computeTransformedBounds(
      imgEl,
      rotation,
      cropTop,
      cropRight,
      cropBottom,
      cropLeft
    );
    setTargetW(w);
    setTargetH(h);
    setOutputFile(null);
  }, [imgEl, rotation, cropTop, cropRight, cropBottom, cropLeft]);

  const applyAspectPreset = (ratioW: number, ratioH: number) => {
    if (!imgEl) return;
    const rawW = imgEl.naturalWidth || imgEl.width;
    const rawH = imgEl.naturalHeight || imgEl.height;
    const rotW = rotation === 90 || rotation === 270 ? rawH : rawW;
    const rotH = rotation === 90 || rotation === 270 ? rawW : rawH;
    const currentRatio = rotW / Math.max(1, rotH);
    const targetRatio = ratioW / ratioH;

    if (currentRatio > targetRatio) {
      const desiredW = rotH * targetRatio;
      const sidePct = Math.max(0, Math.min(40, Math.round(((rotW - desiredW) / (2 * rotW)) * 100)));
      setCropLeft(sidePct);
      setCropRight(sidePct);
      setCropTop(0);
      setCropBottom(0);
    } else {
      const desiredH = rotW / targetRatio;
      const vertPct = Math.max(0, Math.min(40, Math.round(((rotH - desiredH) / (2 * rotH)) * 100)));
      setCropTop(vertPct);
      setCropBottom(vertPct);
      setCropLeft(0);
      setCropRight(0);
    }
  };

  const renderToCanvas = (
    canvas: HTMLCanvasElement,
    outWidth: number,
    outHeight: number,
    includeDraftBox: boolean
  ) => {
    if (!imgEl) return;
    const rawW = imgEl.naturalWidth || imgEl.width;
    const rawH = imgEl.naturalHeight || imgEl.height;
    const rotW = rotation === 90 || rotation === 270 ? rawH : rawW;
    const rotH = rotation === 90 || rotation === 270 ? rawW : rawH;

    // Step 1: Draw rotated/flipped image onto temporary canvas
    const temp = document.createElement('canvas');
    temp.width = rotW;
    temp.height = rotH;
    const tctx = temp.getContext('2d');
    if (!tctx) return;
    tctx.save();
    tctx.translate(rotW / 2, rotH / 2);
    tctx.rotate((rotation * Math.PI) / 180);
    tctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    tctx.drawImage(imgEl, -rawW / 2, -rawH / 2);
    tctx.restore();

    // Step 2: Crop onto destination canvas scaled to outWidth x outHeight
    const sx = (cropLeft / 100) * rotW;
    const sy = (cropTop / 100) * rotH;
    const sw = Math.max(16, rotW * (1 - (cropLeft + cropRight) / 100));
    const sh = Math.max(16, rotH * (1 - (cropTop + cropBottom) / 100));

    canvas.width = outWidth;
    canvas.height = outHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, outWidth, outHeight);
    ctx.drawImage(temp, sx, sy, sw, sh, 0, 0, outWidth, outHeight);

    // Step 3: Render pixelate/blur privacy boxes
    const boxes = includeDraftBox && draftBox ? [...blurBoxes, draftBox] : blurBoxes;
    for (const box of boxes) {
      const bx = Math.max(0, Math.round(box.xPct * outWidth));
      const by = Math.max(0, Math.round(box.yPct * outHeight));
      const bw = Math.max(4, Math.round(box.wPct * outWidth));
      const bh = Math.max(4, Math.round(box.hPct * outHeight));
      const pixelTemp = document.createElement('canvas');
      pixelTemp.width = Math.max(2, Math.round(bw / 14));
      pixelTemp.height = Math.max(2, Math.round(bh / 14));
      const pctx = pixelTemp.getContext('2d');
      if (pctx) {
        pctx.drawImage(canvas, bx, by, bw, bh, 0, 0, pixelTemp.width, pixelTemp.height);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(pixelTemp, 0, 0, pixelTemp.width, pixelTemp.height, bx, by, bw, bh);
        ctx.restore();
      }
      if (includeDraftBox && box === draftBox) {
        ctx.save();
        ctx.strokeStyle = '#0A0A0A';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(bx, by, bw, bh);
        ctx.restore();
      }
    }
  };

  // Update interactive preview canvas
  useEffect(() => {
    if (!imgEl || !previewCanvasRef.current) return;
    const maxPreview = 720;
    const aspect = targetW / Math.max(1, targetH);
    const pw = aspect >= 1 ? Math.min(maxPreview, Math.max(200, targetW)) : Math.max(140, Math.round(Math.min(maxPreview, targetH) * aspect));
    const ph = Math.max(120, Math.round(pw / Math.max(0.1, aspect)));
    renderToCanvas(previewCanvasRef.current, pw, ph, true);
  }, [imgEl, rotation, flipH, flipV, cropTop, cropRight, cropBottom, cropLeft, targetW, targetH, blurBoxes, draftBox]);

  const getPointerPct = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      xPct: Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width))),
      yPct: Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height))),
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!blurMode) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPointerPct(e);
    dragStartRef.current = pt;
    setDraftBox({ xPct: pt.xPct, yPct: pt.yPct, wPct: 0, hPct: 0 });
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!blurMode || !dragStartRef.current) return;
    const pt = getPointerPct(e);
    const start = dragStartRef.current;
    setDraftBox({
      xPct: Math.min(start.xPct, pt.xPct),
      yPct: Math.min(start.yPct, pt.yPct),
      wPct: Math.abs(pt.xPct - start.xPct),
      hPct: Math.abs(pt.yPct - start.yPct),
    });
  };

  const handleCanvasPointerUp = () => {
    if (!blurMode || !dragStartRef.current) return;
    if (draftBox && draftBox.wPct > 0.015 && draftBox.hPct > 0.015) {
      setBlurBoxes((prev) => [...prev, draftBox]);
    }
    dragStartRef.current = null;
    setDraftBox(null);
  };

  const handleExport = async () => {
    if (!imgEl || !sourceFile) return;
    setBusy(true);
    try {
      const outW = Math.max(16, Math.min(8000, targetW));
      const outH = Math.max(16, Math.min(8000, targetH));
      const exportCanvas = document.createElement('canvas');
      renderToCanvas(exportCanvas, outW, outH, false);
      const mime = `image/${format}`;
      const blob = await new Promise<Blob>((resolve, reject) => {
        exportCanvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Failed to encode image'))),
          mime,
          format === 'png' ? undefined : quality / 100
        );
      });
      const base = sourceFile.name.replace(/\.[^.]+$/, '');
      const ext = format === 'jpeg' ? 'jpg' : format;
      setOutputFile({
        blob,
        name: `${base}-edited.${ext}`,
        width: outW,
        height: outH,
      });
      onToast(t.tools.processingDone, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : t.common.error, 'error');
    } finally {
      setBusy(false);
    }
  };

  const croppedRatio = (() => {
    if (!imgEl) return 1;
    const { w, h } = computeTransformedBounds(imgEl, rotation, cropTop, cropRight, cropBottom, cropLeft);
    return w / Math.max(1, h);
  })();

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        onChange={handleFileInput}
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
          {imageDocs.length > 0 && (
            <select
              defaultValue=""
              aria-label={t.tools.useLibraryDoc}
              onChange={(e) => {
                const doc = imageDocs.find((d) => d.id === e.target.value);
                if (doc) handleUseDoc(doc);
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
          )}
          {sourceFile && (
            <span className="ml-auto font-mono text-xs tabular-nums text-theme-muted">
              {sourceFile.name} · {sourceFile.width}×{sourceFile.height} · {formatBytes(sourceFile.blob.size)}
            </span>
          )}
        </div>
      </div>

      {imgEl && sourceFile && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          {/* Interactive Canvas Preview */}
          <div className="space-y-3 rounded-2xl border border-theme-border bg-theme-surface p-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs tabular-nums text-theme-muted">
                {targetW} × {targetH} px
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setBlurMode((v) => !v)}
                  className={`flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    blurMode
                      ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                      : 'border-theme-border bg-theme-soft text-theme-text hover:border-theme-border-strong'
                  }`}
                >
                  {USE_AUTHENTIC_FORMAT_ICONS ? (
                    <ToolGlyph kind="security-shield" className="h-4 w-4 shrink-0" />
                  ) : (
                    <ShieldAlert className={`h-3.5 w-3.5 ${blurMode ? '' : iconFgClass('green')}`} />
                  )}
                  {blurMode ? 'Drawing Blur Box' : 'Blur Region'}
                </button>
                {blurBoxes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setBlurBoxes((prev) => prev.slice(0, -1))}
                    className="flex min-h-[36px] items-center gap-1 rounded-lg border border-theme-border bg-theme-soft px-2.5 py-1.5 text-xs font-medium text-theme-text hover:border-theme-border-strong"
                  >
                    {USE_AUTHENTIC_FORMAT_ICONS ? (
                      <ToolGlyph kind="trash" className="h-4 w-4 shrink-0" />
                    ) : (
                      <Trash2 className={`h-3.5 w-3.5 ${iconFgClass('rose')}`} />
                    )}
                    Undo Blur ({blurBoxes.length})
                  </button>
                )}
              </div>
            </div>

            {blurMode && (
              <p className="text-xs text-theme-muted">
                Drag across any area of the image to pixelate and hide sensitive information.
              </p>
            )}

            <div className="flex min-h-[260px] items-center justify-center overflow-hidden rounded-xl border border-theme-border bg-theme-soft p-3">
              <canvas
                ref={previewCanvasRef}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                className={`max-h-[460px] max-w-full rounded shadow-xs ${
                  blurMode ? 'cursor-crosshair touch-none' : ''
                }`}
              />
            </div>
          </div>

          {/* Editing Controls */}
          <div className="space-y-5 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
            {/* Orientation */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-theme-muted">
                Rotate & Flip
              </p>
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (((r + 270) % 360) as 0 | 90 | 180 | 270))}
                  className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-theme-border bg-theme-soft text-xs font-medium text-theme-text hover:border-theme-border-strong"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  -90°
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (((r + 90) % 360) as 0 | 90 | 180 | 270))}
                  className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-theme-border bg-theme-soft text-xs font-medium text-theme-text hover:border-theme-border-strong"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  +90°
                </button>
                <button
                  type="button"
                  onClick={() => setFlipH((v) => !v)}
                  className={`flex min-h-[44px] items-center justify-center gap-1 rounded-xl border text-xs font-medium ${
                    flipH
                      ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                      : 'border-theme-border bg-theme-soft text-theme-text'
                  }`}
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  Flip H
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV((v) => !v)}
                  className={`flex min-h-[44px] items-center justify-center gap-1 rounded-xl border text-xs font-medium ${
                    flipV
                      ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                      : 'border-theme-border bg-theme-soft text-theme-text'
                  }`}
                >
                  <FlipVertical2 className="h-3.5 w-3.5" />
                  Flip V
                </button>
              </div>
            </div>

            {/* Crop Presets & Edge Trim */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-theme-muted">
                  Crop & Aspect
                </p>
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
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: '1:1', w: 1, h: 1 },
                  { label: '4:3', w: 4, h: 3 },
                  { label: '16:9', w: 16, h: 9 },
                  { label: '3:4', w: 3, h: 4 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyAspectPreset(preset.w, preset.h)}
                    className="min-h-[36px] rounded-lg border border-theme-border bg-theme-soft font-mono text-xs font-medium text-theme-text hover:border-theme-border-strong"
                  >
                    {preset.label}
                  </button>
                ))}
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
                      max={40}
                      value={edge.val}
                      onChange={(e) => edge.set(Number(e.target.value))}
                      className="w-full accent-theme-accent"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Resize Pixels */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-theme-muted">
                  Resize (px)
                </p>
                <label className="flex items-center gap-1.5 text-xs text-theme-muted">
                  <input
                    type="checkbox"
                    checked={lockAspect}
                    onChange={(e) => setLockAspect(e.target.checked)}
                    className="accent-theme-accent"
                  />
                  Lock aspect
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-theme-muted">Width</label>
                  <input
                    type="number"
                    min={16}
                    max={8000}
                    value={targetW}
                    onChange={(e) => {
                      const nextW = Math.max(16, Number(e.target.value) || 16);
                      setTargetW(nextW);
                      if (lockAspect) setTargetH(Math.max(16, Math.round(nextW / croppedRatio)));
                    }}
                    className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 font-mono text-sm tabular-nums text-theme-text"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-theme-muted">Height</label>
                  <input
                    type="number"
                    min={16}
                    max={8000}
                    value={targetH}
                    onChange={(e) => {
                      const nextH = Math.max(16, Number(e.target.value) || 16);
                      setTargetH(nextH);
                      if (lockAspect) setTargetW(Math.max(16, Math.round(nextH * croppedRatio)));
                    }}
                    className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 font-mono text-sm tabular-nums text-theme-text"
                  />
                </div>
              </div>
            </div>

            {/* Format & Quality */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-theme-muted">Format</label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as 'jpeg' | 'png' | 'webp')}
                  className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text"
                >
                  <option value="jpeg">JPG</option>
                  <option value="png">PNG</option>
                  <option value="webp">WebP</option>
                </select>
              </div>
              {format !== 'png' && (
                <div>
                  <div className="flex justify-between text-xs text-theme-muted">
                    <span>Quality</span>
                    <span className="font-mono tabular-nums text-theme-text">{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={98}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="mt-3 w-full accent-theme-accent"
                  />
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleExport}
              className="cutify-tool-interactive flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-theme-accent px-5 py-2.5 text-sm font-medium text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active disabled:bg-theme-disabled disabled:text-theme-disabled-text"
            >
              {busy ? t.common.processing : t.common.apply}
            </button>
          </div>
        </div>
      )}

      {outputFile && (
        <div className="flex flex-col gap-3 rounded-2xl border border-theme-border-strong bg-theme-surface p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-sm font-semibold text-theme-text">
              {t.tools.processingDone}
            </h3>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-theme-muted">
              {outputFile.name} · {outputFile.width}×{outputFile.height} · {formatBytes(outputFile.blob.size)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await onSaveOutput(outputFile.blob, outputFile.name, 'image');
                onToast(t.common.savedToLibrary, 'success');
              }}
              className="min-h-[40px] whitespace-nowrap rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
            >
              {t.scanner.saveToLibrary}
            </button>
            <button
              type="button"
              onClick={async () => {
                const res = await saveFileBlob(outputFile.blob, outputFile.name);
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
