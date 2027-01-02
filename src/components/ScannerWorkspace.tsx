import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crop,
  Download,
  FileText,
  Flashlight,
  GripVertical,
  ImagePlus,
  Loader2,
  MoreVertical,
  Plus,
  Redo2,
  RefreshCw,
  RotateCw,
  ScanText,
  Settings,
  SlidersHorizontal,
  Sparkles,
  SplitSquareHorizontal,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { USE_AUTHENTIC_FORMAT_ICONS, renderScannerGlyph } from './AppIconRegistry';
import { ToolGlyph } from './ToolGlyph';
import {
  AppSettings,
  ExportCompression,
  ExportFormat,
  ExportOptions,
  ExportResolution,
  ImageAdjustments,
  PdfOrientation,
  PdfPageSize,
  QuadPoints,
  ScanFilter,
  ScanMode,
  ScanPage,
  ScanSessionMeta,
  ScannerKind,
} from '../types';
import { TranslationStrings } from '../i18n/translations';
import { SCANNER_KIND_TONE, iconChipClass, iconFgClass } from '../theme/iconColors';
import {
  DEFAULT_ADJUSTMENTS,
  computeFrameSignature,
  detectEdgesAndSpine,
  evictScanWorkerCache,
  exportImagesToPdf,
  frameSignatureDiff,
  loadImageFromBlob,
  processScanImageFromSource,
  processSplitSpreadFromBlob,
  rotateImageBlob,
} from '../utils/imageProcessor';
import { detectDocumentEdgesFromPixels } from '../utils/scanKernels';
import { quadArea, splitBookSpreadQuad } from '../utils/geometry';
import {
  clearActiveScanSession,
  deleteScanPage,
  getScanBlob,
  saveActiveScanSession,
  saveScanBlob,
} from '../utils/storage';
import { bundleImagesToZip } from '../utils/pdfTools';
import {
  ensureExtension,
  estimatePdfExportBytes,
  formatBytes,
  generateId,
  getCompressionPresetValues,
  reorderArray,
  sanitizeFileName,
} from '../utils/helpers';
import { notifyDownloadResult, saveFileBlob } from '../utils/download';
import {
  checkCameraPermissionStatus,
  ensureScannerCameraPermission,
  openAndroidAppSettings,
} from '../utils/cameraPermissions';
import { InteractiveCropOverlay } from './InteractiveCropOverlay';
import { ConfirmDialog } from './ConfirmDialog';

interface ScannerWorkspaceProps {
  t: TranslationStrings;
  kind: ScannerKind;
  onChangeKind: (kind: ScannerKind) => void;
  settings: AppSettings;
  initialSession?: { meta: ScanSessionMeta; pages: ScanPage[] } | null;
  onSessionChange: () => void;
  onSaveExportedDoc: (blob: Blob, name: string, kind: 'scan' | 'photo' | 'pdf' | 'zip' | 'image', pageCount?: number, ocrText?: string) => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const ScannerWorkspace: React.FC<ScannerWorkspaceProps> = ({
  t,
  kind,
  onChangeKind,
  settings,
  initialSession,
  onSessionChange,
  onSaveExportedDoc,
  onToast,
}) => {
  const [mode, setMode] = useState<ScanMode>(
    initialSession?.meta.mode ?? (kind === 'book' ? 'two-page' : 'single')
  );
  const [pages, setPages] = useState<ScanPage[]>(initialSession?.pages ?? []);
  const [activePageId, setActivePageId] = useState<string | null>(
    initialSession?.meta.activePageId ?? initialSession?.pages[0]?.id ?? null
  );
  const [historyPast, setHistoryPast] = useState<ScanPage[][]>([]);
  const [historyFuture, setHistoryFuture] = useState<ScanPage[][]>([]);

  const [thumbUrls, setThumbUrls] = useState<Record<string, string>>({});
  const [activeOrigUrl, setActiveOrigUrl] = useState<string | null>(null);
  const [activeProcUrl, setActiveProcUrl] = useState<string | null>(null);

  const [isEditingCrop, setIsEditingCrop] = useState(false);
  const [draftCorners, setDraftCorners] = useState<QuadPoints | null>(null);
  const [draftSpineX, setDraftSpineX] = useState(0.5);
  const [compareMode, setCompareMode] = useState(false);
  const [comparePos, setComparePos] = useState(50);

  // Camera state
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraPermissionPermanentDenied, setCameraPermissionPermanentDenied] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [flashOn, setFlashOn] = useState(false);
  const [flashSupported, setFlashSupported] = useState(false);
  const [autoCapture, setAutoCapture] = useState(false);
  const [autoCountdown, setAutoCountdown] = useState<number | null>(null);
  const [cameraZoom, setCameraZoom] = useState<number | null>(null);
  const [zoomCaps, setZoomCaps] = useState<{ min: number; max: number; step: number } | null>(null);

  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [quickBusy, setQuickBusy] = useState(false);
  const [ocrProgress, setOcrProgress] = useState<number | null>(null);
  const [ocrBatchLabel, setOcrBatchLabel] = useState<string | null>(null);
  const [liveQuad, setLiveQuad] = useState<QuadPoints | null>(null);
  const [draggedPageId, setDraggedPageId] = useState<string | null>(null);
  const [dragOverPageId, setDragOverPageId] = useState<string | null>(null);

  // Performance refs: avoid redundant IDB reads, image decodes, and overlapping jobs
  const thumbUrlCacheRef = useRef<Map<string, string>>(new Map());
  const activeOrigImgRef = useRef<{ key: string; img: HTMLImageElement } | null>(null);
  const jobSeqRef = useRef(0);
  const liveQuadRef = useRef<QuadPoints | null>(null);
  const lastFrameSigRef = useRef<Uint8Array | null>(null);
  const detectInFlightRef = useRef(false);
  const pagesRef = useRef<ScanPage[]>(pages);
  pagesRef.current = pages;
  const [showExportModal, setShowExportModal] = useState(false);
  const [confirmDeletePage, setConfirmDeletePage] = useState<ScanPage | null>(null);
  const [confirmClearSession, setConfirmClearSession] = useState(false);
  const [retakeTargetId, setRetakeTargetId] = useState<string | null>(null);
  const [batchMenuOpen, setBatchMenuOpen] = useState(false);
  const batchMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!batchMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (batchMenuRef.current && !batchMenuRef.current.contains(event.target as Node)) {
        setBatchMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setBatchMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [batchMenuOpen]);

  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'pdf',
    pageSize: settings.defaultPageSize,
    orientation: 'auto',
    quality: settings.defaultQuality,
    resolution: 'medium',
    compression: 'balanced',
    searchableOcr: true,
    fileName: `${kind}-scan-${new Date().toISOString().slice(0, 10)}`,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const activePage = pages.find((p) => p.id === activePageId) ?? null;

  // Keep mode sensible when switching ScannerKind if empty
  useEffect(() => {
    if (pages.length === 0) {
      setMode(kind === 'book' ? 'two-page' : 'single');
      setExportOptions((prev) => ({
        ...prev,
        format: 'pdf',
        fileName: `${kind}-scan-${new Date().toISOString().slice(0, 10)}`,
      }));
    }
  }, [kind, pages.length]);

  // Persist active session metadata immediately whenever pages/mode/active change
  const persistSession = useCallback(
    async (nextPages: ScanPage[], nextActiveId: string | null, nextMode: ScanMode) => {
      try {
        if (nextPages.length === 0) {
          await clearActiveScanSession();
        } else {
          await saveActiveScanSession(
            {
              kind,
              mode: nextMode,
              title: `${kind}-scan`,
              createdAt: nextPages[0]?.createdAt ?? Date.now(),
              updatedAt: Date.now(),
              activePageId: nextActiveId,
              pageIds: nextPages.map((p) => p.id),
              globalFilter: nextPages[0]?.filter ?? settings.defaultFilter,
              defaultExportFormat: exportOptions.format,
            },
            nextPages
          );
        }
        onSessionChange();
      } catch (err) {
        console.error('Session persistence error:', err);
      }
    },
    [exportOptions.format, kind, onSessionChange, settings.defaultFilter]
  );

  // Incremental thumbnail object URL cache keyed by processedKey (no flicker on slider drag/reorder)
  const thumbKeySig = pages.map((p) => `${p.id}:${p.processedKey}`).join('|');
  useEffect(() => {
    let cancelled = false;
    const cache = thumbUrlCacheRef.current;
    const activeKeys = new Set(pages.map((p) => p.processedKey));

    // Revoke only URLs for pages that were removed or replaced
    for (const [key, url] of Array.from(cache.entries())) {
      if (!activeKeys.has(key)) {
        URL.revokeObjectURL(url);
        cache.delete(key);
      }
    }

    const syncThumbs = async () => {
      const missing = pages.filter((p) => !cache.has(p.processedKey));
      if (missing.length > 0) {
        await Promise.all(
          missing.map(async (p) => {
            const blob = await getScanBlob(p.processedKey);
            if (blob && !cancelled && !cache.has(p.processedKey)) {
              cache.set(p.processedKey, URL.createObjectURL(blob));
            }
          })
        );
      }
      if (cancelled) return;
      const next: Record<string, string> = {};
      for (const p of pages) {
        const u = cache.get(p.processedKey);
        if (u) next[p.id] = u;
      }
      setThumbUrls(next);
    };
    void syncThumbs();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thumbKeySig]);

  // Clean up all cached thumbnail URLs & Worker pixel cache on unmount
  useEffect(() => {
    const cache = thumbUrlCacheRef.current;
    return () => {
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
      activeOrigImgRef.current = null;
      evictScanWorkerCache();
    };
  }, []);

  // Build object URLs for active page original & processed preview (reuse thumb URL for instant switch)
  useEffect(() => {
    let cancelled = false;
    let createdOrigUrl: string | null = null;
    let createdProcUrl: string | null = null;
    (async () => {
      if (!activePage) {
        setActiveOrigUrl(null);
        setActiveProcUrl(null);
        return;
      }
      const cachedProc = thumbUrlCacheRef.current.get(activePage.processedKey);
      if (cachedProc) {
        setActiveProcUrl(cachedProc);
      }
      setDraftCorners(activePage.corners);
      setDraftSpineX(activePage.spineX ?? 0.5);

      const origBlob = await getScanBlob(activePage.originalKey);
      if (!cancelled && origBlob) {
        createdOrigUrl = URL.createObjectURL(origBlob);
        setActiveOrigUrl(createdOrigUrl);
      }
      if (!cachedProc) {
        const procBlob = await getScanBlob(activePage.processedKey);
        if (!cancelled && procBlob) {
          createdProcUrl = URL.createObjectURL(procBlob);
          setActiveProcUrl(createdProcUrl);
        }
      }
    })();
    return () => {
      cancelled = true;
      if (createdOrigUrl) URL.revokeObjectURL(createdOrigUrl);
      if (createdProcUrl) URL.revokeObjectURL(createdProcUrl);
    };
  }, [activePage?.id, activePage?.processedKey, activePage?.originalKey]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
    setFlashOn(false);
    setAutoCountdown(null);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const startCamera = useCallback(
    async (requestedFacing: 'environment' | 'user' = facingMode) => {
      setCameraError(null);
      setCameraPermissionPermanentDenied(false);

      const permCheck = await ensureScannerCameraPermission();
      if (!permCheck.allowed) {
        const permanent = permCheck.status.permanentlyDenied || permCheck.status.state === 'denied';
        setCameraPermissionPermanentDenied(permanent);
        setCameraError(
          permanent ? t.scanner.cameraPermissionBlockedDesc : t.scanner.cameraPermissionDesc
        );
        setCameraActive(false);
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(t.scanner.cameraUnavailable);
        return;
      }
      stopCamera();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: requestedFacing },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const track = stream.getVideoTracks()[0];
        const caps = (track.getCapabilities?.() ?? {}) as any;
        setFlashSupported(Boolean(caps.torch));
        if (caps.zoom) {
          setZoomCaps({
            min: caps.zoom.min ?? 1,
            max: caps.zoom.max ?? 3,
            step: caps.zoom.step ?? 0.1,
          });
          setCameraZoom(caps.zoom.min ?? 1);
        } else {
          setZoomCaps(null);
          setCameraZoom(null);
        }
        setFacingMode(requestedFacing);
        setCameraActive(true);
      } catch {
        const status = await checkCameraPermissionStatus();
        const permanent =
          status.platform === 'android' &&
          (status.permanentlyDenied || status.state === 'denied');
        setCameraPermissionPermanentDenied(permanent);
        setCameraError(
          permanent ? t.scanner.cameraPermissionBlockedDesc : t.scanner.cameraPermissionDesc
        );
        setCameraActive(false);
      }
    },
    [
      facingMode,
      stopCamera,
      t.scanner.cameraPermissionBlockedDesc,
      t.scanner.cameraPermissionDesc,
      t.scanner.cameraUnavailable,
    ]
  );

  const toggleFlash = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !flashSupported) return;
    try {
      const next = !flashOn;
      await track.applyConstraints({ advanced: [{ torch: next } as any] });
      setFlashOn(next);
    } catch {
      setFlashSupported(false);
    }
  };

  const handleZoomChange = async (val: number) => {
    setCameraZoom(val);
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      await track.applyConstraints({ advanced: [{ zoom: val } as any] });
    } catch {
      // ignore unsupported constraint changes
    }
  };

  const pushHistory = (snapshot: ScanPage[]) => {
    setHistoryPast((prev) => [...prev.slice(-14), snapshot]);
    setHistoryFuture([]);
  };

  const getDefaultFilterForKind = (k: ScannerKind): ScanFilter => {
    if (k === 'book') return 'document';
    return settings.defaultFilter || 'document';
  };

  const getDefaultAdjustmentsForKind = (k: ScannerKind): ImageAdjustments =>
    k === 'book'
      ? { ...DEFAULT_ADJUSTMENTS, shadowRemoval: 65, dewarpStrength: 28 }
      : { ...DEFAULT_ADJUSTMENTS, shadowRemoval: 55 };

  const getCachedOriginalImage = useCallback(async (originalKey: string): Promise<HTMLImageElement> => {
    if (activeOrigImgRef.current?.key === originalKey) {
      return activeOrigImgRef.current.img;
    }
    const blob = await getScanBlob(originalKey);
    if (!blob) throw new Error('Original image missing');
    const img = await loadImageFromBlob(blob);
    activeOrigImgRef.current = { key: originalKey, img };
    return img;
  }, []);

  const commitIngestedPage = useCallback(
    async (
      origKey: string,
      procKey: string,
      processed: { blob: Blob; width: number; height: number },
      corners: QuadPoints,
      spineX: number | undefined,
      filter: ScanFilter,
      adjustments: ImageAdjustments,
      label?: string,
      replacePageId?: string | null
    ) => {
      // Pre-seed thumbnail cache so preview appears instantaneously on state commit
      thumbUrlCacheRef.current.set(procKey, URL.createObjectURL(processed.blob));

      const currentPages = pagesRef.current;
      let nextPages: ScanPage[];
      let targetId: string;

      if (replacePageId) {
        pushHistory(currentPages);
        targetId = replacePageId;
        nextPages = currentPages.map((p) =>
          p.id === replacePageId
            ? {
                ...p,
                originalKey: origKey,
                processedKey: procKey,
                width: processed.width,
                height: processed.height,
                corners,
                spineX,
                rotation: 0,
                filter,
                adjustments,
              }
            : p
        );
        setRetakeTargetId(null);
      } else {
        pushHistory(currentPages);
        targetId = generateId('page');
        const newPage: ScanPage = {
          id: targetId,
          order: currentPages.length,
          kind,
          name: label || `${t.common.page} ${currentPages.length + 1}`,
          createdAt: Date.now(),
          originalKey: origKey,
          processedKey: procKey,
          width: processed.width,
          height: processed.height,
          corners,
          spineX,
          rotation: 0,
          filter,
          adjustments,
        };
        nextPages = [...currentPages, newPage];
      }

      pagesRef.current = nextPages;
      setPages(nextPages);
      setActivePageId(targetId);
      await persistSession(nextPages, targetId, mode);
      if (mode !== 'batch') {
        setIsEditingCrop(kind === 'book' && mode === 'two-page');
      }
      onToast(t.scanner.autoSavedHint, 'success');
    },
    [kind, mode, onToast, persistSession, t.common.page, t.scanner.autoSavedHint]
  );

  const ingestSourceBlob = useCallback(
    async (rawBlob: Blob, label?: string, replacePageId?: string | null) => {
      setQuickBusy(true);
      try {
        const img = await loadImageFromBlob(rawBlob);
        const origKey = generateId('orig');
        activeOrigImgRef.current = { key: origKey, img };

        const isBook = kind === 'book' || mode === 'two-page';
        const { corners, spineX } = detectEdgesAndSpine(img, isBook, mode === 'manual');
        const filter = getDefaultFilterForKind(kind);
        const adjustments = getDefaultAdjustmentsForKind(kind);

        const processed = await processScanImageFromSource(
          img,
          corners,
          0,
          filter,
          adjustments,
          1700,
          'image/jpeg',
          0.92,
          { cacheKey: origKey }
        );

        const procKey = generateId('proc');
        await Promise.all([saveScanBlob(origKey, rawBlob), saveScanBlob(procKey, processed.blob)]);
        await commitIngestedPage(origKey, procKey, processed, corners, spineX, filter, adjustments, label, replacePageId);
      } catch (err) {
        console.error(err);
        onToast(t.common.error, 'error');
      } finally {
        setQuickBusy(false);
      }
    },
    [commitIngestedPage, kind, mode, onToast, settings.defaultFilter, t.common.error]
  );

  // Instant capture path: processes live video snapshot canvas directly (zero JPEG encode→decode round-trip)
  const ingestSourceCanvas = useCallback(
    async (canvas: HTMLCanvasElement, predetectedQuad: QuadPoints | null, replacePageId?: string | null) => {
      setQuickBusy(true);
      try {
        const origKey = generateId('orig');
        const isBook = kind === 'book' || mode === 'two-page';
        let corners: QuadPoints;
        let spineX: number | undefined;

        if (mode === 'manual') {
          corners = [
            { x: 0.03, y: 0.03 },
            { x: 0.97, y: 0.03 },
            { x: 0.97, y: 0.97 },
            { x: 0.03, y: 0.97 },
          ];
          if (isBook) {
            spineX = detectEdgesAndSpine(canvas, true, true).spineX;
          }
        } else if (predetectedQuad && !isBook) {
          corners = predetectedQuad;
        } else {
          const detected = detectEdgesAndSpine(canvas, isBook, false);
          corners = predetectedQuad ?? detected.corners;
          spineX = detected.spineX;
        }

        const filter = getDefaultFilterForKind(kind);
        const adjustments = getDefaultAdjustmentsForKind(kind);

        // Kick off raw JPEG encoding in parallel with Worker processing
        const rawBlobPromise = new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Capture encode failed'))),
            'image/jpeg',
            0.94
          );
        });

        const processed = await processScanImageFromSource(
          canvas,
          corners,
          0,
          filter,
          adjustments,
          1700,
          'image/jpeg',
          0.92,
          { cacheKey: origKey }
        );

        const procKey = generateId('proc');
        const rawBlob = await rawBlobPromise;
        await Promise.all([saveScanBlob(origKey, rawBlob), saveScanBlob(procKey, processed.blob)]);
        await commitIngestedPage(origKey, procKey, processed, corners, spineX, filter, adjustments, undefined, replacePageId);
      } catch (err) {
        console.error(err);
        onToast(t.common.error, 'error');
      } finally {
        setQuickBusy(false);
      }
    },
    [commitIngestedPage, kind, mode, onToast, settings.defaultFilter, t.common.error]
  );

  const captureFromCamera = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const reusedQuad = liveQuadRef.current;
    if (mode !== 'batch') stopCamera();
    await ingestSourceCanvas(canvas, reusedQuad, retakeTargetId);
  }, [ingestSourceCanvas, mode, retakeTargetId, stopCamera]);

  // Lightweight live edge detection: rAF-gated (~180ms), visibility-aware, signature-diff skip
  useEffect(() => {
    if (!cameraActive) {
      liveQuadRef.current = null;
      lastFrameSigRef.current = null;
      setLiveQuad(null);
      return;
    }
    let cancelled = false;
    let rafId = 0;
    let lastRun = 0;
    const probeCanvas = document.createElement('canvas');
    const probeCtx = probeCanvas.getContext('2d', { willReadFrequently: true });
    let sigBuf: Uint8Array | undefined;

    const tick = (now: number) => {
      if (cancelled) return;
      rafId = window.requestAnimationFrame(tick);
      if (document.visibilityState === 'hidden') return;
      if (now - lastRun < 180 || detectInFlightRef.current) return;

      const video = videoRef.current;
      if (!video || !video.videoWidth || !video.videoHeight || !probeCtx) return;

      lastRun = now;
      detectInFlightRef.current = true;
      try {
        const scale = Math.min(1, 220 / Math.max(video.videoWidth, video.videoHeight));
        const pw = Math.max(32, Math.round(video.videoWidth * scale));
        const ph = Math.max(32, Math.round(video.videoHeight * scale));
        if (probeCanvas.width !== pw) probeCanvas.width = pw;
        if (probeCanvas.height !== ph) probeCanvas.height = ph;
        probeCtx.drawImage(video, 0, 0, pw, ph);
        const { data } = probeCtx.getImageData(0, 0, pw, ph);

        // Skip full segmentation when frame luminance signature is essentially unchanged
        sigBuf = computeFrameSignature(data, pw, ph, sigBuf);
        if (lastFrameSigRef.current && frameSignatureDiff(sigBuf, lastFrameSigRef.current) < 4) {
          return;
        }
        if (!lastFrameSigRef.current) lastFrameSigRef.current = new Uint8Array(sigBuf.length);
        lastFrameSigRef.current.set(sigBuf);

        const quad = detectDocumentEdgesFromPixels(data, pw, ph);
        const area = quadArea(quad);
        const nextQuad = area > 0.14 && area < 0.94 ? quad : null;
        liveQuadRef.current = nextQuad;
        if (!cancelled) setLiveQuad(nextQuad);
      } finally {
        detectInFlightRef.current = false;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [cameraActive]);

  // Optional Auto-Capture timer when live camera is running
  useEffect(() => {
    if (!cameraActive || !autoCapture) {
      setAutoCountdown(null);
      return;
    }
    setAutoCountdown(3);
    const timer = window.setInterval(() => {
      setAutoCountdown((prev) => {
        if (prev === null) return 3;
        if (prev <= 1) {
          captureFromCamera();
          return mode === 'batch' ? 4 : null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cameraActive, autoCapture, captureFromCamera, mode]);

  const handleImportFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    stopCamera();
    for (const file of files) {
      await ingestSourceBlob(file, file.name.replace(/\.[^.]+$/, ''), retakeTargetId);
      if (retakeTargetId) break;
    }
  };

  const reprocessPage = async (
    page: ScanPage,
    overrides: Partial<Pick<ScanPage, 'corners' | 'rotation' | 'filter' | 'adjustments' | 'spineX'>>,
    recordHistory = true
  ) => {
    const seq = ++jobSeqRef.current;
    setQuickBusy(true);
    try {
      const img = await getCachedOriginalImage(page.originalKey);
      if (seq !== jobSeqRef.current) return;

      const nextCorners = overrides.corners ?? page.corners;
      const nextRot = overrides.rotation ?? page.rotation;
      const nextFilter = overrides.filter ?? page.filter;
      const nextAdj = overrides.adjustments ?? page.adjustments;
      const nextSpineX = overrides.spineX ?? page.spineX;

      const out = await processScanImageFromSource(
        img,
        nextCorners,
        nextRot,
        nextFilter,
        nextAdj,
        1700,
        'image/jpeg',
        0.9,
        { cacheKey: page.originalKey }
      );
      // Discard outdated result if user switched filters/sliders rapidly
      if (seq !== jobSeqRef.current) return;

      const procKey = generateId('proc');
      await saveScanBlob(procKey, out.blob);
      if (seq !== jobSeqRef.current) return;

      thumbUrlCacheRef.current.set(procKey, URL.createObjectURL(out.blob));
      const currentPages = pagesRef.current;
      if (recordHistory) pushHistory(currentPages);
      const nextPages = currentPages.map((p) =>
        p.id === page.id
          ? {
              ...p,
              corners: nextCorners,
              rotation: nextRot,
              filter: nextFilter,
              adjustments: nextAdj,
              spineX: nextSpineX,
              processedKey: procKey,
              width: out.width,
              height: out.height,
            }
          : p
      );
      pagesRef.current = nextPages;
      setPages(nextPages);
      await persistSession(nextPages, page.id, mode);
    } catch (err) {
      if (seq === jobSeqRef.current) {
        console.error(err);
        onToast(t.common.error, 'error');
      }
    } finally {
      if (seq === jobSeqRef.current) setQuickBusy(false);
    }
  };

  // Fast-path 90° rotation directly on the processed blob (skips homography + filter re-run)
  const handleRotateActive = async () => {
    if (!activePage) return;
    const seq = ++jobSeqRef.current;
    setQuickBusy(true);
    try {
      const procBlob = await getScanBlob(activePage.processedKey);
      if (!procBlob) {
        await reprocessPage(activePage, {
          rotation: ((activePage.rotation + 90) % 360) as 0 | 90 | 180 | 270,
        });
        return;
      }
      const out = await rotateImageBlob(procBlob, 90, 'image/jpeg', 0.92);
      if (seq !== jobSeqRef.current) return;

      const procKey = generateId('proc');
      await saveScanBlob(procKey, out.blob);
      if (seq !== jobSeqRef.current) return;

      thumbUrlCacheRef.current.set(procKey, URL.createObjectURL(out.blob));
      const nextRot = ((activePage.rotation + 90) % 360) as 0 | 90 | 180 | 270;
      const currentPages = pagesRef.current;
      pushHistory(currentPages);
      const nextPages = currentPages.map((p) =>
        p.id === activePage.id
          ? {
              ...p,
              rotation: nextRot,
              processedKey: procKey,
              width: out.width,
              height: out.height,
            }
          : p
      );
      pagesRef.current = nextPages;
      setPages(nextPages);
      await persistSession(nextPages, activePage.id, mode);
    } catch (err) {
      if (seq === jobSeqRef.current) {
        console.error(err);
        onToast(t.common.error, 'error');
      }
    } finally {
      if (seq === jobSeqRef.current) setQuickBusy(false);
    }
  };

  const handleApplyFilterToAll = async (filter: ScanFilter) => {
    if (pages.length === 0) return;
    setBusyMessage(t.common.processing);
    try {
      pushHistory(pages);
      const updated: ScanPage[] = [];
      for (const p of pages) {
        const orig = await getScanBlob(p.originalKey);
        if (!orig) {
          updated.push(p);
          continue;
        }
        const img = await loadImageFromBlob(orig);
        const out = await processScanImageFromSource(
          img,
          p.corners,
          p.rotation,
          filter,
          p.adjustments,
          1700,
          'image/jpeg',
          0.9,
          { cacheKey: p.originalKey }
        );
        const procKey = generateId('proc');
        await saveScanBlob(procKey, out.blob);
        thumbUrlCacheRef.current.set(procKey, URL.createObjectURL(out.blob));
        updated.push({ ...p, filter, processedKey: procKey, width: out.width, height: out.height });
      }
      setPages(updated);
      await persistSession(updated, activePageId, mode);
      onToast(`${t.scanner.filters[filter]} · ${t.scanner.applyToAll}`, 'success');
    } catch {
      onToast(t.common.error, 'error');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleSplitSpread = async () => {
    if (!activePage) return;
    setBusyMessage(t.common.processing);
    try {
      const origBlob = await getScanBlob(activePage.originalKey);
      if (!origBlob) throw new Error('Source missing');
      const quad = draftCorners ?? activePage.corners;
      const sx = draftSpineX ?? activePage.spineX ?? 0.5;
      const { left, right } = splitBookSpreadQuad(quad, sx, 0.008);

      // Single source decode + single Worker round-trip for both halves
      const { left: leftRes, right: rightRes } = await processSplitSpreadFromBlob(
        origBlob,
        left,
        right,
        activePage.rotation,
        activePage.filter,
        activePage.adjustments,
        1700,
        { cacheKey: activePage.originalKey }
      );

      const leftProcKey = generateId('proc');
      const rightProcKey = generateId('proc');
      await Promise.all([saveScanBlob(leftProcKey, leftRes.blob), saveScanBlob(rightProcKey, rightRes.blob)]);
      thumbUrlCacheRef.current.set(leftProcKey, URL.createObjectURL(leftRes.blob));
      thumbUrlCacheRef.current.set(rightProcKey, URL.createObjectURL(rightRes.blob));

      pushHistory(pages);
      const leftPage: ScanPage = {
        ...activePage,
        id: generateId('page'),
        name: `${activePage.name} (L)`,
        corners: left,
        spineX: undefined,
        processedKey: leftProcKey,
        width: leftRes.width,
        height: leftRes.height,
      };
      const rightPage: ScanPage = {
        ...activePage,
        id: generateId('page'),
        name: `${activePage.name} (R)`,
        corners: right,
        spineX: undefined,
        processedKey: rightProcKey,
        width: rightRes.width,
        height: rightRes.height,
        createdAt: Date.now() + 1,
      };

      const idx = pages.findIndex((p) => p.id === activePage.id);
      const nextPages = [
        ...pages.slice(0, idx),
        leftPage,
        rightPage,
        ...pages.slice(idx + 1),
      ].map((p, i) => ({ ...p, order: i }));

      setPages(nextPages);
      setActivePageId(leftPage.id);
      setIsEditingCrop(false);
      await persistSession(nextPages, leftPage.id, mode);
      onToast(t.scanner.splitSpreadSuccess, 'success');
    } catch (err) {
      console.error(err);
      onToast(t.common.error, 'error');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleAutoDetectOnActive = async () => {
    if (!activePage) return;
    try {
      const img = await getCachedOriginalImage(activePage.originalKey);
      const isBook = mode === 'two-page' || activePage.kind === 'book';
      const { corners, spineX } = detectEdgesAndSpine(img, isBook, false);
      setDraftCorners(corners);
      if (isBook && spineX !== undefined) {
        setDraftSpineX(spineX);
      }
    } catch {
      onToast(t.common.error, 'error');
    }
  };

  const handleReprocessAllAdjustments = async () => {
    if (!activePage || pages.length === 0) return;
    setBusyMessage(t.common.processing);
    try {
      pushHistory(pages);
      const updated: ScanPage[] = [];
      for (const p of pages) {
        const orig = await getScanBlob(p.originalKey);
        if (!orig) {
          updated.push(p);
          continue;
        }
        const img = await loadImageFromBlob(orig);
        const out = await processScanImageFromSource(
          img,
          p.corners,
          p.rotation,
          activePage.filter,
          activePage.adjustments,
          1700,
          'image/jpeg',
          0.9,
          { cacheKey: p.originalKey }
        );
        const procKey = generateId('proc');
        await saveScanBlob(procKey, out.blob);
        thumbUrlCacheRef.current.set(procKey, URL.createObjectURL(out.blob));
        updated.push({
          ...p,
          filter: activePage.filter,
          adjustments: activePage.adjustments,
          processedKey: procKey,
          width: out.width,
          height: out.height,
        });
      }
      setPages(updated);
      await persistSession(updated, activePageId, mode);
      onToast(`${t.scanner.reprocessAll} · ${t.common.success}`, 'success');
    } catch {
      onToast(t.common.error, 'error');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleReorderDrop = async (fromId: string, toId: string) => {
    if (fromId === toId) return;
    const fromIdx = pages.findIndex((p) => p.id === fromId);
    const toIdx = pages.findIndex((p) => p.id === toId);
    if (fromIdx < 0 || toIdx < 0) return;
    pushHistory(pages);
    const reordered = reorderArray(pages, fromIdx, toIdx).map((p, i) => ({ ...p, order: i }));
    setPages(reordered);
    await persistSession(reordered, activePageId, mode);
  };

  const handleMovePage = async (pageId: string, dir: -1 | 1) => {
    const idx = pages.findIndex((p) => p.id === pageId);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= pages.length) return;
    pushHistory(pages);
    const next = reorderArray(pages, idx, target).map((p, i) => ({ ...p, order: i }));
    setPages(next);
    await persistSession(next, activePageId, mode);
  };

  const handleDuplicatePage = async (page: ScanPage) => {
    pushHistory(pages);
    const dup: ScanPage = {
      ...page,
      id: generateId('page'),
      name: `${page.name} (copy)`,
      createdAt: Date.now(),
    };
    const idx = pages.findIndex((p) => p.id === page.id);
    const next = [...pages.slice(0, idx + 1), dup, ...pages.slice(idx + 1)].map((p, i) => ({
      ...p,
      order: i,
    }));
    setPages(next);
    setActivePageId(dup.id);
    await persistSession(next, dup.id, mode);
  };

  const handleConfirmDeletePage = async () => {
    if (!confirmDeletePage) return;
    pushHistory(pages);
    const target = confirmDeletePage;
    setConfirmDeletePage(null);
    const next = pages.filter((p) => p.id !== target.id).map((p, i) => ({ ...p, order: i }));
    await deleteScanPage(target);
    const nextActive = next.length > 0 ? next[Math.min(next.length - 1, Math.max(0, pages.findIndex((p) => p.id === target.id)))]?.id ?? next[0].id : null;
    setPages(next);
    setActivePageId(nextActive);
    await persistSession(next, nextActive, mode);
  };

  const handleUndo = useCallback(async () => {
    if (historyPast.length === 0) return;
    const prev = historyPast[historyPast.length - 1];
    setHistoryPast((p) => p.slice(0, -1));
    setHistoryFuture((f) => [pages, ...f]);
    setPages(prev);
    const nextActive = prev.find((p) => p.id === activePageId)?.id ?? prev[0]?.id ?? null;
    setActivePageId(nextActive);
    await persistSession(prev, nextActive, mode);
  }, [activePageId, historyPast, mode, pages, persistSession]);

  const handleRedo = useCallback(async () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    setHistoryFuture((f) => f.slice(1));
    setHistoryPast((p) => [...p, pages]);
    setPages(next);
    const nextActive = next.find((p) => p.id === activePageId)?.id ?? next[0]?.id ?? null;
    setActivePageId(nextActive);
    await persistSession(next, nextActive, mode);
  }, [activePageId, historyFuture, mode, pages, persistSession]);

  // Keyboard shortcuts for fast editing & accessible navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        void handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
        e.preventDefault();
        void handleRedo();
        return;
      }
      if (e.key === 'Escape') {
        if (showExportModal) setShowExportModal(false);
        else if (isEditingCrop) setIsEditingCrop(false);
        return;
      }
      if (cameraActive && e.code === 'Space') {
        e.preventDefault();
        void captureFromCamera();
        return;
      }
      if (pages.length > 1 && activePageId && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        const idx = pages.findIndex((p) => p.id === activePageId);
        if (idx < 0) return;
        const nextIdx = e.key === 'ArrowLeft' ? Math.max(0, idx - 1) : Math.min(pages.length - 1, idx + 1);
        if (nextIdx !== idx) {
          setActivePageId(pages[nextIdx].id);
          setIsEditingCrop(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePageId, cameraActive, captureFromCamera, handleRedo, handleUndo, isEditingCrop, pages, showExportModal]);

  const handleRunOcr = async () => {
    if (!activePage) return;
    setOcrProgress(0);
    setOcrBatchLabel(null);
    try {
      const procBlob = await getScanBlob(activePage.processedKey);
      if (!procBlob) throw new Error('Image missing');
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker('eng', 1, {
        logger: (m: any) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            setOcrProgress(Math.round(m.progress * 100));
          }
        },
      });
      const url = URL.createObjectURL(procBlob);
      const { data } = await worker.recognize(url);
      URL.revokeObjectURL(url);
      await worker.terminate();

      const nextPages = pages.map((p) =>
        p.id === activePage.id ? { ...p, ocrText: data.text.trim() } : p
      );
      setPages(nextPages);
      await persistSession(nextPages, activePage.id, mode);
      onToast(t.common.success, 'success');
    } catch (err) {
      console.error('OCR failed:', err);
      onToast(t.scanner.ocrOfflineNotice, 'error');
    } finally {
      setOcrProgress(null);
      setOcrBatchLabel(null);
    }
  };

  const handleRunOcrAll = async () => {
    if (pages.length === 0) return;
    setOcrProgress(0);
    let worker: any = null;
    try {
      const { createWorker } = await import('tesseract.js');
      worker = await createWorker('eng', 1, {
        logger: (m: any) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            setOcrProgress(Math.round(m.progress * 100));
          }
        },
      });
      const nextPages = [...pages];
      for (let i = 0; i < nextPages.length; i++) {
        setOcrBatchLabel(`${i + 1}/${nextPages.length}`);
        setOcrProgress(0);
        const procBlob = await getScanBlob(nextPages[i].processedKey);
        if (!procBlob) continue;
        const url = URL.createObjectURL(procBlob);
        const { data } = await worker.recognize(url);
        URL.revokeObjectURL(url);
        nextPages[i] = { ...nextPages[i], ocrText: data.text.trim() };
      }
      await worker.terminate();
      worker = null;
      setPages(nextPages);
      await persistSession(nextPages, activePageId, mode);
      onToast(`${t.scanner.ocrAllPages} · ${t.common.success}`, 'success');
    } catch (err) {
      console.error('Batch OCR failed:', err);
      if (worker) await worker.terminate().catch(() => {});
      onToast(t.scanner.ocrOfflineNotice, 'error');
    } finally {
      setOcrProgress(null);
      setOcrBatchLabel(null);
    }
  };

  const handleExport = async (action: 'download' | 'library') => {
    if (pages.length === 0) return;
    setBusyMessage(t.common.processing);
    try {
      const base = sanitizeFileName(exportOptions.fileName);
      const collected: { name: string; blob: Blob; ocrText?: string }[] = [];
      for (let i = 0; i < pages.length; i++) {
        const p = pages[i];
        const blob = await getScanBlob(p.processedKey);
        if (!blob) continue;
        collected.push({
          name: `${base}-page-${String(i + 1).padStart(2, '0')}`,
          blob,
          ocrText: p.ocrText,
        });
      }

      const combinedOcr = collected.map((c) => c.ocrText || '').filter(Boolean).join('\n\n');
      let outBlob: Blob;
      let outName: string;
      let docKind: 'scan' | 'pdf' | 'zip' | 'image' = 'scan';

      if (exportOptions.format === 'pdf') {
        outBlob = await exportImagesToPdf(collected, exportOptions);
        outName = ensureExtension(base, '.pdf');
        docKind = 'pdf';
      } else if (exportOptions.format === 'zip') {
        outBlob = await bundleImagesToZip(
          collected.map((c) => ({ name: `${c.name}.jpg`, blob: c.blob }))
        );
        outName = ensureExtension(base, '.zip');
        docKind = 'zip';
      } else {
        const fmt = exportOptions.format === 'png' ? 'image/png' : 'image/jpeg';
        const ext = exportOptions.format === 'png' ? '.png' : '.jpg';
        const target = activePage ? await getScanBlob(activePage.processedKey) : collected[0]?.blob;
        if (!target) throw new Error('No page available');
        const img = await loadImageFromBlob(target);
        const c = document.createElement('canvas');
        c.width = img.naturalWidth || img.width;
        c.height = img.naturalHeight || img.height;
        const ctx = c.getContext('2d');
        if (!ctx) throw new Error('Canvas error');
        ctx.drawImage(img, 0, 0);
        outBlob = await new Promise<Blob>((resolve, reject) =>
          c.toBlob((b) => (b ? resolve(b) : reject(new Error('Encode error'))), fmt, exportOptions.quality / 100)
        );
        outName = ensureExtension(base, ext);
        docKind = 'image';
      }

      if (action === 'library') {
        await onSaveExportedDoc(outBlob, outName, docKind, collected.length, combinedOcr || undefined);
        onToast(t.common.savedToLibrary, 'success');
      } else {
        const result = await saveFileBlob(outBlob, outName);
        notifyDownloadResult(result, t, onToast);
        if (!result.ok && result.method === 'error') {
          return;
        }
      }
      setShowExportModal(false);
    } catch (err) {
      console.error(err);
      onToast(t.common.error, 'error');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleClearSession = async () => {
    setConfirmClearSession(false);
    stopCamera();
    evictScanWorkerCache();
    activeOrigImgRef.current = null;
    await clearActiveScanSession();
    setPages([]);
    setActivePageId(null);
    setHistoryPast([]);
    setHistoryFuture([]);
    setIsEditingCrop(false);
    onSessionChange();
  };

  const filterList: ScanFilter[] = [
    'original',
    'color',
    'enhancedColor',
    'magicColor',
    'shadowRemoval',
    'grayscale',
    'bw',
    'document',
  ];

  const modeTitle = kind === 'book' ? t.scanner.titleBook : t.scanner.titleDoc;

  return (
    <div className="space-y-5">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleImportFiles}
      />

      {/* 1. Scanner type selector: Document Scanner, Book Scanner and three-dot menu for Photo Scanner, all in one compact row */}
      <div className="flex items-center justify-between gap-2 border-b border-theme-border pb-4">
        <div className="flex flex-nowrap items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft p-1 overflow-x-auto">
          {([
            { id: 'document', label: t.scanner.titleDoc, icon: <ScanText className="h-3.5 w-3.5" /> },
            { id: 'book', label: t.scanner.titleBook, icon: <BookOpen className="h-3.5 w-3.5" /> },
          ] as { id: ScannerKind; label: string; icon: React.ReactNode }[]).map((tab) => {
            const active = kind === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onChangeKind(tab.id);
                }}
                className={`flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-[220ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent ${
                  active
                    ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                    : 'border-transparent bg-transparent text-theme-text hover:bg-theme-surface'
                }`}
              >
                {USE_AUTHENTIC_FORMAT_ICONS ? (
                  <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded ${active ? 'bg-white/95' : ''}`}>
                    {renderScannerGlyph(tab.id, 'h-4 w-4')}
                  </span>
                ) : (
                  <span className={active ? '' : iconFgClass(SCANNER_KIND_TONE[tab.id])}>
                    {tab.icon}
                  </span>
                )}
                {tab.label}
              </button>
            );
          })}

          {/* Scanner types row */}
        </div>

        {/* Session actions when pages exist */}
        <div className="flex items-center gap-2">
          {pages.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmClearSession(true)}
                className="whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-xs font-medium text-theme-text transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
              >
                {t.scanner.newSession}
              </button>
              <button
                type="button"
                onClick={() => setShowExportModal(true)}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-accent bg-theme-accent px-4 py-2 text-xs font-medium text-theme-on-accent transition-colors duration-[220ms] ease-out hover:border-theme-accent-hover hover:bg-theme-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-offset-1"
              >
                {USE_AUTHENTIC_FORMAT_ICONS ? (
                  <ToolGlyph kind="download" className="h-4 w-4 shrink-0" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                {t.common.export}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. Undo button aligned to the far left and Redo button aligned to the far right */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleUndo}
          disabled={historyPast.length === 0}
          aria-label={t.common.undo}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-theme-border bg-theme-soft text-theme-text transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent disabled:opacity-40 disabled:hover:border-theme-border disabled:hover:bg-theme-soft disabled:hover:text-theme-text"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleRedo}
          disabled={historyFuture.length === 0}
          aria-label={t.common.redo}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-theme-border bg-theme-soft text-theme-text transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent disabled:opacity-40 disabled:hover:border-theme-border disabled:hover:bg-theme-soft disabled:hover:text-theme-text"
        >
          <Redo2 className="h-4 w-4" />
        </button>
      </div>

      {/* 3. Capture Mode Selector: Single Page, Two-Page Spread, Manual + Batch in overflow menu */}
      <div className="flex items-center gap-1.5">
        {([
          { id: 'single', label: t.scanner.modeSingle },
          { id: 'two-page', label: t.scanner.modeTwoPage },
          { id: 'manual', label: t.scanner.modeManual },
        ] as { id: ScanMode; label: string }[]).map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`whitespace-nowrap rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors duration-[220ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent ${
                active
                  ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                  : 'border-theme-border bg-theme-soft text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent'
              }`}
            >
              {m.label}
            </button>
          );
        })}

        {/* Batch mode overflow menu */}
        <div ref={batchMenuRef} className="relative">
          <button
            id="scanner-batch-mode-btn"
            type="button"
            aria-haspopup="menu"
            aria-expanded={batchMenuOpen}
            aria-label={t.scanner.modeBatch}
            onClick={() => setBatchMenuOpen((open) => !open)}
            className={`flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border px-2 py-1.5 transition-colors duration-[220ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent ${
              mode === 'batch'
                ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                : 'border-theme-border bg-theme-soft text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent'
            }`}
          >
            <MoreVertical className="h-4 w-4" strokeWidth={1.75} />
          </button>

          {batchMenuOpen && (
            <div
              role="menu"
              aria-labelledby="scanner-batch-mode-btn"
              className="absolute left-0 top-full z-30 mt-1.5 min-w-[170px] rounded-xl border border-theme-border bg-theme-surface p-1 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                aria-current={mode === 'batch' ? 'true' : undefined}
                onClick={() => {
                  setBatchMenuOpen(false);
                  setMode('batch');
                }}
                className={`flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors hover:bg-theme-soft focus-visible:bg-theme-soft focus-visible:outline-none ${
                  mode === 'batch' ? 'bg-theme-soft font-semibold text-theme-text' : 'text-theme-text'
                }`}
              >
                <span className="flex-1 truncate">{t.scanner.batchModeLabel}</span>
                {mode === 'batch' && <Check className="h-3.5 w-3.5 shrink-0 text-theme-accent-text" />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 4. Two prominent equal-sized action buttons: Open Camera and Import Images */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => (cameraActive ? stopCamera() : startCamera())}
          className={`flex min-h-[72px] w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left shadow-sm transition-colors duration-[220ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-offset-2 sm:min-h-[80px] sm:px-6 ${
            cameraActive
              ? 'border-theme-navy bg-theme-navy text-theme-on-navy hover:border-theme-navy-hover hover:bg-theme-navy-hover'
              : 'border-theme-accent bg-theme-accent text-theme-on-accent hover:border-theme-accent-hover hover:bg-theme-accent-hover'
          }`}
        >
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/95 shadow-xs">
              <ToolGlyph kind="camera" className="h-7 w-7" />
            </span>
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-theme-on-accent/15">
              <Camera className="h-6 w-6" strokeWidth={1.85} />
            </span>
          )}
          <span className="font-display text-base font-semibold tracking-tight sm:text-lg">
            {cameraActive ? t.scanner.stopCamera : t.scanner.startCamera}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setRetakeTargetId(null);
            fileInputRef.current?.click();
          }}
          className="flex min-h-[72px] w-full items-center gap-4 rounded-2xl border border-theme-border-strong/70 bg-theme-surface px-5 py-4 text-left text-theme-text shadow-xs transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-offset-2 sm:min-h-[80px] sm:px-6"
        >
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-theme-soft ring-1 ring-inset ring-theme-border/80">
              <ToolGlyph kind="upload" className="h-7 w-7" />
            </span>
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-theme-soft ring-1 ring-inset ring-theme-border/80">
              <Upload className="h-6 w-6" strokeWidth={1.85} />
            </span>
          )}
          <span className="font-display text-base font-semibold tracking-tight sm:text-lg">
            {t.scanner.importImages}
          </span>
        </button>
      </div>

      {/* Live Camera Viewfinder */}
      {cameraActive && (
        <div className="overflow-hidden rounded-2xl border border-theme-border bg-[#0A0A0A] p-3 shadow-sm">
          <div className="relative overflow-hidden rounded-xl bg-black">
            <video
              ref={videoRef}
              playsInline
              muted
              className="block max-h-[480px] w-full object-contain"
            />
            {liveQuad && (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <polygon
                  points={liveQuad.map((pt) => `${pt.x * 100},${pt.y * 100}`).join(' ')}
                  fill="rgba(255, 255, 255, 0.16)"
                  stroke="#FFFFFF"
                  strokeWidth="0.9"
                />
              </svg>
            )}
            {mode === 'two-page' && (
              <div className="pointer-events-none absolute inset-y-4 left-1/2 w-0.5 -translate-x-1/2 border-l-2 border-dashed border-white/80" />
            )}
            <div className="pointer-events-none absolute inset-6 rounded-xl border border-white/40" />
            {liveQuad && (
              <span className="absolute left-4 top-4 rounded-lg bg-white px-2.5 py-1 text-[11px] font-medium text-[#0A0A0A]">
                {t.scanner.liveEdgesDetected}
              </span>
            )}
            {autoCountdown !== null && (
              <div className="absolute right-4 top-4 rounded-xl bg-black/80 px-3 py-1.5 font-mono text-sm font-semibold tabular-nums text-white">
                {autoCountdown}s
              </div>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => startCamera(facingMode === 'environment' ? 'user' : 'environment')}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white transition-colors duration-[220ms] ease-out hover:border-white hover:bg-white hover:text-[#0A0A0A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {t.scanner.switchCamera}
              </button>
              {flashSupported && (
                <button
                  type="button"
                  onClick={toggleFlash}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-medium transition-colors duration-[220ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
                    flashOn
                      ? 'border-white bg-white text-[#0A0A0A]'
                      : 'border-white/20 bg-white/10 text-white hover:border-white hover:bg-white hover:text-[#0A0A0A]'
                  }`}
                >
                  <Flashlight className="h-3.5 w-3.5" />
                  {flashOn ? t.scanner.flashOn : t.scanner.flashOff}
                </button>
              )}
              <button
                type="button"
                onClick={() => setAutoCapture((v) => !v)}
                className={`whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-medium transition-colors duration-[220ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
                  autoCapture
                    ? 'border-white bg-white text-[#0A0A0A]'
                    : 'border-white/20 bg-white/10 text-white hover:border-white hover:bg-white hover:text-[#0A0A0A]'
                }`}
              >
                {t.scanner.autoCapture}
              </button>
              {zoomCaps && cameraZoom !== null && (
                <label className="flex items-center gap-2 text-xs text-white">
                  <span>{t.scanner.zoomControl}</span>
                  <input
                    type="range"
                    min={zoomCaps.min}
                    max={zoomCaps.max}
                    step={zoomCaps.step}
                    value={cameraZoom}
                    onChange={(e) => handleZoomChange(Number(e.target.value))}
                    className="w-24 accent-white"
                  />
                </label>
              )}
            </div>
            <button
              type="button"
              onClick={captureFromCamera}
              className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-white bg-white px-6 py-2.5 text-sm font-semibold text-[#0A0A0A] transition-colors duration-[220ms] ease-out hover:border-neutral-200 hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <Camera className="h-4 w-4" />
              {t.scanner.capture}
            </button>
          </div>
        </div>
      )}

      {cameraError && (
        <div
          role="alert"
          className="rounded-2xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-4 text-sm text-[var(--color-warning-text)]"
        >
          <p className="font-medium">{t.scanner.cameraPermissionTitle}</p>
          <p className="mt-1 text-xs leading-relaxed">{cameraError}</p>
          {cameraPermissionPermanentDenied && (
            <button
              type="button"
              onClick={() => void openAndroidAppSettings()}
              className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-theme-accent bg-theme-accent px-3.5 py-2 text-xs font-semibold text-theme-on-accent transition-colors hover:border-theme-accent-hover hover:bg-theme-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
            >
              <Settings className="h-3.5 w-3.5 shrink-0" />
              {t.scanner.openAppSettings}
            </button>
          )}
        </div>
      )}

      {/* Main Workspace */}
      {!activePage ? (
        <div className="rounded-2xl border border-theme-border bg-theme-surface px-6 py-12 text-center text-theme-text shadow-sm">
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-theme-soft/80 ring-1 ring-inset ring-theme-border/60">
              {renderScannerGlyph(kind, 'h-12 w-12')}
            </div>
          ) : (
            <div
              className={`mx-auto flex h-12 w-12 items-center justify-center rounded-xl ${iconChipClass(
                SCANNER_KIND_TONE[kind]
              )}`}
            >
              {kind === 'book' ? <BookOpen className="h-6 w-6" /> : <ScanText className="h-6 w-6" />}
            </div>
          )}
          <h2 className="mt-4 font-display text-lg font-semibold text-theme-text">
            {modeTitle} — {t.scanner.noPagesYet}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-theme-muted">
            {t.scanner.noPagesHint}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Preview / Crop Canvas Column */}
          <div className="space-y-4">
            <div className="relative rounded-2xl border border-theme-border bg-theme-surface p-3 shadow-sm">
              {busyMessage && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 rounded-2xl bg-theme-overlay text-white backdrop-blur-[2px]">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span className="text-xs font-medium">{busyMessage}</span>
                </div>
              )}
              {!busyMessage && quickBusy && (
                <div
                  role="status"
                  aria-live="polite"
                  className="pointer-events-none absolute right-4 top-14 z-20 flex items-center gap-1.5 rounded-xl bg-black/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm"
                >
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>{t.common.processing}</span>
                </div>
              )}

              {/* Canvas Toolbar */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingCrop((v) => !v)}
                    className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors duration-[220ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent ${
                      isEditingCrop
                        ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                        : 'border-theme-border bg-theme-soft text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent'
                    }`}
                  >
                    <Crop className="h-3.5 w-3.5" />
                    {isEditingCrop ? t.scanner.doneCrop : t.scanner.editCrop}
                  </button>
                  {isEditingCrop && (
                    <>
                      <button
                        type="button"
                        onClick={handleAutoDetectOnActive}
                        className="whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-medium text-theme-text transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
                      >
                        {t.scanner.autoDetectEdges}
                      </button>
                      {(mode === 'two-page' || activePage.kind === 'book') && (
                        <button
                          type="button"
                          onClick={handleSplitSpread}
                          className="flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-semibold text-theme-accent-text transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
                        >
                          <SplitSquareHorizontal className="h-3.5 w-3.5" />
                          {t.scanner.splitSpread}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          if (draftCorners) {
                            await reprocessPage(activePage, { corners: draftCorners, spineX: draftSpineX });
                          }
                          setIsEditingCrop(false);
                        }}
                        className="flex items-center gap-1 whitespace-nowrap rounded-xl border border-theme-accent bg-theme-accent px-3 py-1.5 text-xs font-medium text-theme-on-accent transition-colors duration-[220ms] ease-out hover:border-theme-accent-hover hover:bg-theme-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {t.common.apply}
                      </button>
                    </>
                  )}
                  {!isEditingCrop && (
                    <button
                      type="button"
                      onClick={() => setCompareMode((v) => !v)}
                      className={`whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors duration-[220ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent ${
                        compareMode
                          ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                          : 'border-theme-border bg-theme-soft text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent'
                      }`}
                    >
                      {t.scanner.beforeAfter}
                    </button>
                  )}
                </div>

                <span className="font-mono text-xs tabular-nums text-theme-muted">
                  {activePage.width}×{activePage.height}px · {pages.length} {pages.length === 1 ? t.common.page.toLowerCase() : t.common.pages}
                </span>
              </div>

              {/* Active Image Stage */}
              {isEditingCrop && activeOrigUrl && draftCorners ? (
                <div className="space-y-2">
                  <InteractiveCropOverlay
                    imageUrl={activeOrigUrl}
                    corners={draftCorners}
                    showSpine={mode === 'two-page' || activePage.kind === 'book'}
                    spineX={draftSpineX}
                    onChangeCorners={setDraftCorners}
                    onChangeSpineX={setDraftSpineX}
                  />
                  <p className="text-xs text-theme-muted">
                    {t.scanner.cropCornersHint}
                    {(mode === 'two-page' || activePage.kind === 'book') && ` · ${t.scanner.spineLineHint}`}
                  </p>
                </div>
              ) : compareMode && activeOrigUrl && activeProcUrl ? (
                <div className="relative overflow-hidden rounded-xl bg-[#0A0A0A]">
                  <img
                    src={activeProcUrl}
                    alt={t.scanner.after}
                    className="block max-h-[540px] w-full object-contain"
                  />
                  <div
                    style={{ clipPath: `inset(0 ${100 - comparePos}% 0 0)` }}
                    className="absolute inset-0 flex items-center justify-center bg-[#0A0A0A]"
                  >
                    <img
                      src={activeOrigUrl}
                      alt={t.scanner.before}
                      className="block max-h-[540px] w-full object-contain"
                    />
                  </div>
                  <div
                    style={{ left: `${comparePos}%` }}
                    className="pointer-events-none absolute inset-y-0 w-0.5 bg-white"
                  />
                  <span className="absolute left-3 top-3 rounded-lg bg-black/80 px-2 py-1 text-[11px] font-medium text-white">
                    {t.scanner.before}
                  </span>
                  <span className="absolute right-3 top-3 rounded-lg bg-black/80 px-2 py-1 text-[11px] font-medium text-white">
                    {t.scanner.after}
                  </span>
                  <input
                    type="range"
                    aria-label={t.scanner.beforeAfter}
                    min={0}
                    max={100}
                    value={comparePos}
                    onChange={(e) => setComparePos(Number(e.target.value))}
                    className="absolute inset-x-4 bottom-3 z-10 accent-theme-accent"
                  />
                </div>
              ) : (
                <div className="flex min-h-[320px] items-center justify-center overflow-hidden rounded-xl border border-theme-border bg-theme-soft">
                  {activeProcUrl ? (
                    <img
                      src={activeProcUrl}
                      alt={activePage.name}
                      className="block max-h-[540px] w-full object-contain"
                    />
                  ) : (
                    <Loader2 className="h-5 w-5 animate-spin text-theme-muted" />
                  )}
                </div>
              )}

              {/* Quick Page Actions */}
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-theme-border pt-3">
                <button
                  type="button"
                  onClick={() => void handleRotateActive()}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-medium text-theme-text transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  {t.common.rotate}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRetakeTargetId(activePage.id);
                    fileInputRef.current?.click();
                  }}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-medium text-theme-text transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {t.common.retake}
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicatePage(activePage)}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-medium text-theme-text transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {t.common.duplicate}
                </button>
                <button
                  type="button"
                  onClick={handleRunOcr}
                  disabled={ocrProgress !== null}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-medium text-theme-text transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent disabled:opacity-50"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {ocrProgress !== null && !ocrBatchLabel
                    ? `${t.scanner.ocrRunning} ${ocrProgress}%`
                    : t.scanner.runOcr}
                </button>
                {pages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleRunOcrAll}
                    disabled={ocrProgress !== null}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-medium text-theme-text transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent disabled:opacity-50"
                  >
                    <ScanText className="h-3.5 w-3.5" />
                    {ocrProgress !== null && ocrBatchLabel
                      ? `${ocrBatchLabel} · ${ocrProgress}%`
                      : t.scanner.ocrAllPages}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmDeletePage(activePage)}
                  className="ml-auto flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-medium text-theme-accent-text transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t.common.delete}
                </button>
              </div>
              <p className="mt-2 hidden text-[11px] text-theme-muted lg:block">
                {t.scanner.keyboardHint}
              </p>
            </div>

            {/* Session Page Strip (Drag-and-Drop Reorder, Select, Add) */}
            <div className="rounded-2xl border border-theme-border bg-theme-surface p-3 shadow-sm">
              {pages.length > 1 && (
                <p className="mb-2 flex items-center gap-1.5 text-[11px] text-theme-muted">
                  <GripVertical className="h-3.5 w-3.5" />
                  {t.scanner.dragToReorder}
                </p>
              )}
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {pages.map((p, idx) => {
                  const selected = p.id === activePage.id;
                  const isDragOver = dragOverPageId === p.id && draggedPageId !== p.id;
                  return (
                    <div
                      key={p.id}
                      draggable={pages.length > 1}
                      onDragStart={(e) => {
                        setDraggedPageId(p.id);
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', p.id);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        if (dragOverPageId !== p.id) setDragOverPageId(p.id);
                      }}
                      onDragLeave={() => {
                        if (dragOverPageId === p.id) setDragOverPageId(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const fromId = draggedPageId || e.dataTransfer.getData('text/plain');
                        setDraggedPageId(null);
                        setDragOverPageId(null);
                        if (fromId) void handleReorderDrop(fromId, p.id);
                      }}
                      onDragEnd={() => {
                        setDraggedPageId(null);
                        setDragOverPageId(null);
                      }}
                      className={`group flex w-24 shrink-0 flex-col rounded-xl border p-1.5 transition-all duration-200 ${
                        pages.length > 1 ? 'cursor-grab active:cursor-grabbing' : ''
                      } ${
                        draggedPageId === p.id ? 'opacity-50 scale-95' : ''
                      } ${
                        isDragOver
                          ? 'ring-2 ring-theme-accent border-theme-accent'
                          : selected
                            ? 'border-theme-accent bg-theme-accent-soft ring-1 ring-theme-accent'
                            : 'border-theme-border bg-theme-soft'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActivePageId(p.id);
                          setIsEditingCrop(false);
                        }}
                        className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-theme-muted-surface"
                      >
                        {thumbUrls[p.id] && (
                          <img
                            src={thumbUrls[p.id]}
                            alt={p.name}
                            draggable={false}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </button>
                      <div className="mt-1.5 flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => handleMovePage(p.id, -1)}
                          disabled={idx === 0}
                          aria-label={t.scanner.moveLeft}
                          className="rounded-md p-0.5 text-theme-muted hover:bg-theme-surface hover:text-theme-text disabled:opacity-30"
                        >
                          <ChevronLeft className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-[10px] tabular-nums text-theme-muted">
                          {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMovePage(p.id, 1)}
                          disabled={idx === pages.length - 1}
                          aria-label={t.scanner.moveRight}
                          className="rounded-md p-0.5 text-theme-muted hover:bg-theme-surface hover:text-theme-text disabled:opacity-30"
                        >
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setRetakeTargetId(null);
                    fileInputRef.current?.click();
                  }}
                  aria-label={t.common.addFiles}
                  className="flex h-[126px] w-24 shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border border-theme-navy bg-theme-navy text-xs font-medium text-theme-on-navy transition-colors duration-[220ms] ease-out hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
                >
                  <Plus className="h-5 w-5" />
                  <span>{t.common.addFiles}</span>
                </button>
              </div>
            </div>

            {/* OCR Text Panel if extracted */}
            {activePage.ocrText && (
              <div className="rounded-2xl border border-theme-border bg-theme-surface p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-theme-text">
                    {t.scanner.ocrResult}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(activePage.ocrText || '');
                      onToast(t.common.copied, 'success');
                    }}
                    className="whitespace-nowrap text-xs font-medium text-theme-accent-text hover:underline"
                  >
                    {t.common.copy}
                  </button>
                </div>
                <textarea
                  readOnly
                  value={activePage.ocrText}
                  rows={5}
                  className="mt-2 w-full rounded-xl border border-theme-border bg-theme-soft p-3 font-mono text-xs text-theme-text focus:border-theme-accent focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Right Controls Rail: Filters & Adjustments */}
          <aside className="space-y-4">
            {/* Scan Filters */}
            <div className="rounded-2xl border border-theme-border bg-theme-surface p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-theme-text">
                  <Sparkles className={`h-4 w-4 ${iconFgClass('amber')}`} />
                  Filters
                </h3>
                <button
                  type="button"
                  onClick={() => handleApplyFilterToAll(activePage.filter)}
                  className="whitespace-nowrap text-xs font-medium text-theme-accent-text hover:underline"
                >
                  {t.scanner.applyToAll}
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {filterList.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => reprocessPage(activePage, { filter: f })}
                    className={`whitespace-nowrap rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors duration-[220ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent ${
                      activePage.filter === f
                        ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                        : 'border-theme-border bg-theme-soft text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent'
                    }`}
                  >
                    {t.scanner.filters[f]}
                  </button>
                ))}
              </div>
            </div>

            {/* Enhancement & Restoration Controls */}
            <div className="space-y-3.5 rounded-2xl border border-theme-border bg-theme-surface p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-theme-text">
                  <SlidersHorizontal className={`h-4 w-4 ${iconFgClass('blue')}`} />
                  Enhance
                </h3>
                <div className="flex items-center gap-2.5">
                  {pages.length > 1 && (
                    <button
                      type="button"
                      onClick={handleReprocessAllAdjustments}
                      className="whitespace-nowrap text-xs font-medium text-theme-accent-text hover:underline"
                    >
                      {t.scanner.reprocessAll}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => reprocessPage(activePage, { adjustments: DEFAULT_ADJUSTMENTS })}
                    className="whitespace-nowrap text-xs text-theme-muted hover:text-theme-text"
                  >
                    {t.common.reset}
                  </button>
                </div>
              </div>

              <label className="flex items-center justify-between gap-2 rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-xs font-medium text-theme-text">
                <span>{t.scanner.adjustments.autoRestore}</span>
                <input
                  type="checkbox"
                  checked={activePage.adjustments.autoRestore}
                  onChange={(e) =>
                    reprocessPage(activePage, {
                      adjustments: { ...activePage.adjustments, autoRestore: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-theme-accent"
                />
              </label>

              {([
                { key: 'brightness', label: t.scanner.adjustments.brightness, min: -100, max: 100 },
                { key: 'contrast', label: t.scanner.adjustments.contrast, min: -100, max: 100 },
                { key: 'saturation', label: t.scanner.adjustments.saturation, min: -100, max: 100 },
                { key: 'sharpness', label: t.scanner.adjustments.sharpness, min: 0, max: 100 },
                { key: 'warmth', label: t.scanner.adjustments.warmth, min: -50, max: 50 },
                { key: 'shadowRemoval', label: t.scanner.adjustments.shadowRemoval, min: 0, max: 100 },
                { key: 'dewarpStrength', label: t.scanner.adjustments.dewarp, min: 0, max: 100 },
              ] as const).map((slider) => (
                <div key={slider.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-theme-muted">
                    <span>{slider.label}</span>
                    <span className="font-mono tabular-nums text-theme-text">{activePage.adjustments[slider.key]}</span>
                  </div>
                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    value={activePage.adjustments[slider.key]}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPages((prev) =>
                        prev.map((p) =>
                          p.id === activePage.id
                            ? { ...p, adjustments: { ...p.adjustments, [slider.key]: val } }
                            : p
                        )
                      );
                    }}
                    onPointerUp={(e) =>
                      reprocessPage(activePage, {
                        adjustments: {
                          ...activePage.adjustments,
                          [slider.key]: Number((e.target as HTMLInputElement).value),
                        },
                      })
                    }
                    onKeyUp={(e) => {
                      if (
                        e.key === 'ArrowLeft' ||
                        e.key === 'ArrowRight' ||
                        e.key === 'ArrowUp' ||
                        e.key === 'ArrowDown' ||
                        e.key === 'Home' ||
                        e.key === 'End'
                      ) {
                        reprocessPage(activePage, {
                          adjustments: {
                            ...activePage.adjustments,
                            [slider.key]: Number((e.target as HTMLInputElement).value),
                          },
                        });
                      }
                    }}
                    className="w-full accent-theme-accent"
                  />
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Export Dialog */}
      {showExportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-theme-overlay p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-scan-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-theme-border bg-theme-surface p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 id="export-scan-title" className="font-display text-lg font-semibold text-theme-text">
                {t.scanner.exportTitle}
              </h2>
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => setShowExportModal(false)}
                className="rounded-xl p-1.5 text-theme-muted transition-colors hover:bg-theme-soft hover:text-theme-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="export-filename" className="block text-xs font-medium text-theme-muted">
                  {t.scanner.fileName}
                </label>
                <input
                  id="export-filename"
                  type="text"
                  value={exportOptions.fileName}
                  onChange={(e) => setExportOptions((o) => ({ ...o, fileName: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-sm text-theme-text focus:border-theme-accent focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="export-format" className="block text-xs font-medium text-theme-muted">
                    {t.scanner.format}
                  </label>
                  <select
                    id="export-format"
                    value={exportOptions.format}
                    onChange={(e) => setExportOptions((o) => ({ ...o, format: e.target.value as ExportFormat }))}
                    className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-2.5 py-2 text-sm text-theme-text focus:border-theme-accent focus:outline-none"
                  >
                    <option value="pdf">PDF</option>
                    <option value="jpg">JPG</option>
                    <option value="png">PNG</option>
                    <option value="zip">ZIP (JPG)</option>
                  </select>
                </div>

                {exportOptions.format === 'pdf' && (
                  <div>
                    <label htmlFor="export-pagesize" className="block text-xs font-medium text-theme-muted">
                      {t.scanner.pageSize}
                    </label>
                    <select
                      id="export-pagesize"
                      value={exportOptions.pageSize}
                      onChange={(e) => setExportOptions((o) => ({ ...o, pageSize: e.target.value as PdfPageSize }))}
                      className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-2.5 py-2 text-sm text-theme-text focus:border-theme-accent focus:outline-none"
                    >
                      <option value="a4">A4</option>
                      <option value="letter">Letter</option>
                      <option value="legal">Legal</option>
                      <option value="fit">Fit Image</option>
                    </select>
                  </div>
                )}
              </div>

              {exportOptions.format === 'pdf' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="export-orientation" className="block text-xs font-medium text-theme-muted">
                        {t.scanner.orientation}
                      </label>
                      <select
                        id="export-orientation"
                        value={exportOptions.orientation}
                        onChange={(e) => setExportOptions((o) => ({ ...o, orientation: e.target.value as PdfOrientation }))}
                        className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-2.5 py-2 text-sm text-theme-text focus:border-theme-accent focus:outline-none"
                      >
                        <option value="auto">Auto</option>
                        <option value="portrait">Portrait</option>
                        <option value="landscape">Landscape</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="export-resolution" className="block text-xs font-medium text-theme-muted">
                        {t.scanner.resolution}
                      </label>
                      <select
                        id="export-resolution"
                        value={exportOptions.resolution}
                        onChange={(e) => setExportOptions((o) => ({ ...o, resolution: e.target.value as ExportResolution }))}
                        className="mt-1 w-full rounded-xl border border-theme-border bg-theme-soft px-2.5 py-2 text-sm text-theme-text focus:border-theme-accent focus:outline-none"
                      >
                        <option value="low">{t.scanner.resLow}</option>
                        <option value="medium">{t.scanner.resMedium}</option>
                        <option value="high">{t.scanner.resHigh}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-theme-muted">
                      {t.scanner.compression}
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {([
                        { id: 'maximum', label: t.scanner.compMaximum },
                        { id: 'balanced', label: t.scanner.compBalanced },
                        { id: 'high', label: t.scanner.compHigh },
                      ] as { id: ExportCompression; label: string }[]).map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            const vals = getCompressionPresetValues(preset.id);
                            setExportOptions((o) => ({
                              ...o,
                              compression: preset.id,
                              quality: vals.quality,
                              resolution: vals.resolution,
                            }));
                          }}
                          className={`rounded-xl border px-2 py-1.5 text-xs font-medium transition-colors duration-[220ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent ${
                            exportOptions.compression === preset.id
                              ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                              : 'border-theme-border bg-theme-soft text-theme-text hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div>
                <div className="flex justify-between text-xs text-theme-muted">
                  <span>{t.scanner.quality}</span>
                  <span className="font-mono tabular-nums text-theme-text">{exportOptions.quality}%</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={100}
                  value={exportOptions.quality}
                  onChange={(e) => setExportOptions((o) => ({ ...o, quality: Number(e.target.value) }))}
                  className="mt-1 w-full accent-theme-accent"
                />
              </div>

              {exportOptions.format === 'pdf' && (
                <div className="flex items-center justify-between rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-xs">
                  <span className="text-theme-muted">{t.scanner.estimatedSize}</span>
                  <span className="font-mono font-semibold tabular-nums text-theme-text">
                    ~{formatBytes(estimatePdfExportBytes(pages.length, exportOptions.quality, exportOptions.resolution))}
                  </span>
                </div>
              )}

              {exportOptions.format === 'pdf' && (
                <label className="flex items-center gap-2 text-xs text-theme-text">
                  <input
                    type="checkbox"
                    checked={exportOptions.searchableOcr}
                    onChange={(e) => setExportOptions((o) => ({ ...o, searchableOcr: e.target.checked }))}
                    className="h-4 w-4 accent-theme-accent"
                  />
                  <span>{t.scanner.searchableOcr}</span>
                </label>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => handleExport('library')}
                className="whitespace-nowrap rounded-xl border border-theme-navy bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy transition-colors duration-[220ms] ease-out hover:border-theme-navy-hover hover:bg-theme-navy-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
              >
                {t.scanner.saveToLibrary}
              </button>
              <button
                type="button"
                onClick={() => handleExport('download')}
                className="whitespace-nowrap rounded-xl border border-theme-accent bg-theme-accent px-4 py-2 text-xs font-medium text-theme-on-accent transition-colors duration-[220ms] ease-out hover:border-theme-accent-hover hover:bg-theme-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
              >
                {t.scanner.downloadNow}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeletePage)}
        title={t.scanner.deletePageTitle}
        description={t.scanner.deletePageDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        onConfirm={handleConfirmDeletePage}
        onCancel={() => setConfirmDeletePage(null)}
      />

      <ConfirmDialog
        open={confirmClearSession}
        title={t.scanner.discardSessionTitle}
        description={t.scanner.discardSessionDesc}
        confirmLabel={t.common.clear}
        cancelLabel={t.common.cancel}
        onConfirm={handleClearSession}
        onCancel={() => setConfirmClearSession(false)}
      />
    </div>
  );
};
