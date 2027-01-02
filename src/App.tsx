import { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import type { PluginListenerHandle } from '@capacitor/core';
import {
  AppSettings,
  AppView,
  BookmarkEntry,
  DocumentItem,
  FolderItem,
  ScanPage,
  ScanSessionMeta,
  ScannerKind,
} from './types';
import { getTranslations } from './i18n/translations';
import {
  clearActiveScanSession,
  clearAllLocalData,
  deleteDocument,
  deleteFolder,
  getDocument,
  getDocumentBlob,
  listDocuments,
  listFolders,
  loadActiveScanSession,
  loadSettings,
  saveDocument,
  saveFolder,
  saveSettings,
} from './utils/storage';
import { computeBlobHash, generateId } from './utils/helpers';
import { notifyDownloadResult, saveFileBlob } from './utils/download';
import { getPdfPageCount } from './utils/pdfTools';
import { Layout } from './components/Layout';
import { HomeDashboard } from './components/HomeDashboard';
import { ScannerWorkspace } from './components/ScannerWorkspace';
import { PdfToolsView } from './components/PdfToolsView';
import { AllToolsHub } from './components/AllToolsHub';
import { FileViewer } from './components/FileViewer';
import { DocumentManager } from './components/DocumentManager';
import { SettingsView } from './components/SettingsView';
import { applyThemeTokens } from './theme/tokens';
import {
  ALL_TOOLS_CATALOG,
  CompressFocusMode,
  HubToolEntry,
  filterVisibleCatalog,
  resolveHubIdForScanner,
  resolveHubIdForView,
} from './data/toolsHubCatalog';
import {
  loadToolsHubPrefs,
  recordRecentTool,
  saveToolsHubPrefs,
  toggleFavoriteTool,
} from './utils/toolsHubPrefs';
import { PdfToolId } from './types';
import { ConversionId } from './utils/convertEngine';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  ActiveToolLaunch,
  CutifyHistoryState,
  handleHardwareBackAction,
  resolveViewerDocForPopState,
} from './utils/navigation';
import { subscribeToOpenWithFiles } from './utils/openWith';
import { ensureLaunchCameraPermission } from './utils/cameraPermissions';
import { isPhase1Viewable, resolveFileType } from './utils/fileTypes';

export type { ActiveToolLaunch, CutifyHistoryState };

const VALID_PDF_TOOL_IDS = new Set<string>([
  'merge',
  'split',
  'organize-pages',
  'signature',
  'watermark',
  'page-numbers',
  'pdf-redact-crop',
  'compress',
  'grayscale',
  'unlock',
  'convert',
  'pdf-to-image',
  'image-to-pdf',
  'pdf-to-text',
  'image-editor',
  'image-converter',
]);

function normalizeHistoryToolLaunch(
  raw: CutifyHistoryState['toolLaunch']
): CutifyHistoryState['toolLaunch'] {
  if (!raw || typeof raw.toolId !== 'string') return null;
  const rawId = raw.toolId as string;
  if (rawId === 'delete-pages' || rawId === 'rearrange-pages' || rawId === 'rotate-pages') {
    return { toolId: 'organize-pages' };
  }
  if (rawId === 'pdf-to-zip' || rawId === 'pdf-to-jpg' || rawId === 'pdf-to-png') {
    return { toolId: 'pdf-to-image' };
  }
  if (
    rawId === 'jpg-to-png' ||
    rawId === 'png-to-jpg' ||
    rawId === 'jpg-to-webp' ||
    rawId === 'png-to-webp' ||
    rawId === 'webp-to-jpg' ||
    rawId === 'webp-to-png'
  ) {
    return { toolId: 'image-converter' };
  }
  if (rawId === 'convert' && raw.conversionId) {
    if (raw.conversionId === 'pdf-to-jpg' || raw.conversionId === 'pdf-to-png') {
      return { toolId: 'pdf-to-image' };
    }
    if (
      raw.conversionId === 'jpg-to-png' ||
      raw.conversionId === 'png-to-jpg' ||
      raw.conversionId === 'jpg-to-webp' ||
      raw.conversionId === 'png-to-webp' ||
      raw.conversionId === 'webp-to-jpg' ||
      raw.conversionId === 'webp-to-png'
    ) {
      return { toolId: 'image-converter' };
    }
  }
  if (!VALID_PDF_TOOL_IDS.has(rawId)) return null;
  return raw;
}

function getInitialNavState(): CutifyHistoryState {
  try {
    if (typeof window !== 'undefined' && window.history && window.history.state) {
      const state = window.history.state as Partial<CutifyHistoryState>;
      if (state && typeof state.view === 'string') {
        return {
          view: state.view as AppView,
          toolLaunch: normalizeHistoryToolLaunch(state.toolLaunch ?? null),
          scannerKind: state.scannerKind ?? 'document',
          docId: state.docId ?? null,
          idx: typeof state.idx === 'number' ? state.idx : 0,
        };
      }
    }
  } catch {
    // History state inaccessible
  }
  return {
    view: 'home',
    toolLaunch: null,
    scannerKind: 'document',
    docId: null,
    idx: 0,
  };
}

export default function App() {
  const [initialNav] = useState<CutifyHistoryState>(() => getInitialNavState());
  const isOnline = useOnlineStatus();
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeView, setActiveView] = useState<AppView>(initialNav.view);
  const [scannerKind, setScannerKind] = useState<ScannerKind>(initialNav.scannerKind ?? 'document');
  const [toolsPrefs, setToolsPrefs] = useState(() => loadToolsHubPrefs());
  const [activeToolLaunch, setActiveToolLaunch] = useState<ActiveToolLaunch | null>(
    initialNav.toolLaunch ? { ...initialNav.toolLaunch, key: Date.now() } : null
  );
  const [documentsScopeRequest, setDocumentsScopeRequest] = useState<{
    scope: 'all' | 'recent';
    key: number;
  }>({ scope: 'all', key: 0 });

  const historyIdxRef = useRef<number>(initialNav.idx);
  const activeViewRef = useRef<AppView>(activeView);
  const activeToolLaunchRef = useRef<ActiveToolLaunch | null>(activeToolLaunch);
  const scannerKindRef = useRef<ScannerKind>(scannerKind);

  useEffect(() => {
    activeViewRef.current = activeView;
  }, [activeView]);

  useEffect(() => {
    activeToolLaunchRef.current = activeToolLaunch;
  }, [activeToolLaunch]);

  useEffect(() => {
    scannerKindRef.current = scannerKind;
  }, [scannerKind]);

  const visibleToolCount = filterVisibleCatalog(ALL_TOOLS_CATALOG, isOnline).length;

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [recoverableSession, setRecoverableSession] = useState<{
    meta: ScanSessionMeta;
    pages: ScanPage[];
  } | null>(null);
  const [restoredSession, setRestoredSession] = useState<{
    meta: ScanSessionMeta;
    pages: ScanPage[];
  } | null>(null);

  const [viewerDoc, setViewerDoc] = useState<DocumentItem | null>(null);
  const [viewerBlob, setViewerBlob] = useState<Blob | null>(null);
  const [incomingImageFile, setIncomingImageFile] = useState<{
    key: number;
    name: string;
    blob: Blob;
  } | null>(null);
  const [incomingPdfFile, setIncomingPdfFile] = useState<{
    key: number;
    name: string;
    blob: Blob;
    pageCount?: number;
  } | null>(null);
  const [pendingDiscardAction, setPendingDiscardAction] = useState<(() => void) | null>(null);

  const documentsRef = useRef<DocumentItem[]>([]);
  const viewerDirtyRef = useRef<boolean>(false);
  const popStateSeqRef = useRef<number>(0);
  const didRestoreInitialDocRef = useRef<boolean>(false);
  const didCheckLaunchCameraPermRef = useRef<boolean>(false);

  useEffect(() => {
    documentsRef.current = documents;
  }, [documents]);

  const handleViewerDirtyChange = useCallback((dirty: boolean) => {
    viewerDirtyRef.current = dirty;
  }, []);

  const requestWithUnsavedGuard = useCallback((action: () => void) => {
    if (activeViewRef.current === 'viewer' && viewerDirtyRef.current) {
      setPendingDiscardAction(() => action);
      return;
    }
    action();
  }, []);

  const [toast, setToast] = useState<{ msg: string; tone: 'info' | 'success' | 'error' } | null>(
    null
  );

  const t = getTranslations(settings.locale);

  const showToast = useCallback((msg: string, tone: 'info' | 'success' | 'error' = 'info') => {
    setToast({ msg, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Apply centralized light/dark theme tokens and Tailwind v4 .dark class on <html>
  useEffect(() => {
    applyThemeTokens(settings.theme);
    document.documentElement.lang = settings.locale;
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveToolsHubPrefs(toolsPrefs);
  }, [toolsPrefs]);

  // First-launch Android CAMERA permission prompt (no repeat prompt once granted/denied; never blocks app launch)
  useEffect(() => {
    if (didCheckLaunchCameraPermRef.current) return;
    didCheckLaunchCameraPermRef.current = true;
    void ensureLaunchCameraPermission();
  }, []);

  const markRecentTool = useCallback((hubToolId: string) => {
    setToolsPrefs((prev) => recordRecentTool(prev, hubToolId));
  }, []);

  const handleToggleFavoriteTool = useCallback((hubToolId: string) => {
    setToolsPrefs((prev) => toggleFavoriteTool(prev, hubToolId));
  }, []);

  const refreshLibrary = useCallback(async () => {
    try {
      const [docs, dirs, session] = await Promise.all([
        listDocuments(),
        listFolders(),
        loadActiveScanSession(),
      ]);
      setDocuments(docs);
      setFolders(dirs);
      setRecoverableSession(session);

      // Restore active document once on initial refresh when landing directly on viewer
      if (!didRestoreInitialDocRef.current && initialNav.view === 'viewer' && initialNav.docId) {
        didRestoreInitialDocRef.current = true;
        const docMatch = docs.find((d) => d.id === initialNav.docId);
        if (docMatch) {
          setViewerDoc(docMatch);
          const blob = await getDocumentBlob(docMatch.id);
          if (blob) setViewerBlob(blob);
        }
      }
    } catch (err) {
      console.error('Failed to read local database:', err);
    }
  }, [initialNav.docId, initialNav.view]);

  useEffect(() => {
    refreshLibrary();
  }, [refreshLibrary]);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const storeBlobAsDocument = useCallback(
    async (
      blob: Blob,
      name: string,
      kind: DocumentItem['kind'],
      source: DocumentItem['source'],
      folderId: string | null = null,
      pageCount?: number,
      extractedText?: string,
      lastOpenedAt?: number
    ): Promise<DocumentItem> => {
      const contentHash = await computeBlobHash(blob);
      const resolvedMime =
        blob.type && blob.type !== 'application/octet-stream'
          ? blob.type
          : resolveFileType(name, blob.type).mimeType;
      const now = Date.now();
      const doc: DocumentItem = {
        id: generateId('doc'),
        name,
        mimeType: resolvedMime || 'application/octet-stream',
        kind,
        size: blob.size,
        pageCount,
        folderId,
        favorite: false,
        createdAt: now,
        updatedAt: now,
        ...(lastOpenedAt !== undefined ? { lastOpenedAt } : {}),
        source,
        contentHash,
        extractedText,
      };
      await saveDocument(doc, blob);
      await refreshLibrary();
      return doc;
    },
    [refreshLibrary]
  );

  const pushNavigationState = useCallback(
    (next: {
      view: AppView;
      toolLaunch?: Omit<ActiveToolLaunch, 'key'> | null;
      scannerKind?: ScannerKind;
      docId?: string | null;
    }) => {
      const nextIdx = historyIdxRef.current + 1;
      historyIdxRef.current = nextIdx;
      const payload: CutifyHistoryState = {
        view: next.view,
        toolLaunch: next.toolLaunch ?? null,
        scannerKind: next.scannerKind,
        docId: next.docId ?? null,
        idx: nextIdx,
      };
      try {
        window.history.pushState(payload, '', window.location.href);
      } catch {
        // Safe fallback in restricted environments
      }
    },
    []
  );

  const handleBackToHub = useCallback(() => {
    if (historyIdxRef.current > 0) {
      window.history.back();
    } else {
      setActiveToolLaunch(null);
      try {
        const fallbackState: CutifyHistoryState = {
          view: 'tools',
          toolLaunch: null,
          scannerKind: 'document',
          docId: null,
          idx: 0,
        };
        window.history.replaceState(fallbackState, '', window.location.href);
      } catch {
        // ignore
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const openLocalFileInViewer = useCallback(
    async (blob: Blob, name: string, saveToLibrary = true) => {
      const loadAction = async () => {
        try {
          const info = resolveFileType(name, blob.type);
          if (saveToLibrary) {
            const pageCount =
              info.format === 'pdf'
                ? await getPdfPageCount(blob).catch(() => undefined)
                : undefined;
            const normalizedBlob =
              blob.type && blob.type !== 'application/octet-stream'
                ? blob
                : new Blob([blob], { type: info.mimeType });
            const saved = await storeBlobAsDocument(
              normalizedBlob,
              name,
              info.docKind,
              'imported',
              null,
              pageCount,
              undefined,
              Date.now()
            );
            setViewerDoc(saved);
            setViewerBlob(normalizedBlob);
            pushNavigationState({
              view: 'viewer',
              docId: saved.id,
              toolLaunch: null,
            });
          } else {
            setViewerDoc({
              id: generateId('tmp'),
              name,
              mimeType:
                blob.type && blob.type !== 'application/octet-stream'
                  ? blob.type
                  : info.mimeType,
              kind: info.docKind,
              size: blob.size,
              folderId: null,
              favorite: false,
              createdAt: Date.now(),
              updatedAt: Date.now(),
              source: 'imported',
              contentHash: '',
            });
            setViewerBlob(blob);
            pushNavigationState({
              view: 'viewer',
              docId: null,
              toolLaunch: null,
            });
          }
          if (activeViewRef.current !== 'viewer') {
            setActiveView('viewer');
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          }
        } catch {
          showToast(t.common.error, 'error');
        }
      };

      requestWithUnsavedGuard(() => {
        void loadAction();
      });
    },
    [pushNavigationState, requestWithUnsavedGuard, showToast, storeBlobAsDocument, t.common.error]
  );

  const handleOpenDocument = async (doc: DocumentItem) => {
    const blob = await getDocumentBlob(doc.id);
    if (!blob) {
      showToast(t.common.error, 'error');
      return;
    }
    await saveDocument({ ...doc, lastOpenedAt: Date.now() });
    setDocuments((prev) =>
      prev.map((d) => (d.id === doc.id ? { ...d, lastOpenedAt: Date.now() } : d))
    );
    if (isPhase1Viewable(doc)) {
      setViewerDoc(doc);
      setViewerBlob(blob);
      pushNavigationState({
        view: 'viewer',
        docId: doc.id,
        toolLaunch: null,
      });
      setActiveView('viewer');
    } else {
      // Save/download non-viewer blobs using the centralized cross-platform handler
      const result = await saveFileBlob(blob, doc.name);
      notifyDownloadResult(result, t, showToast);
    }
  };

  const handleStartScanner = (kind: ScannerKind) => {
    setScannerKind(kind);
    setRestoredSession(null);
    markRecentTool(resolveHubIdForScanner(kind));
    pushNavigationState({
      view: 'scanner',
      scannerKind: kind,
      toolLaunch: null,
    });
    setActiveView('scanner');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleOpenHubTool = useCallback(
    (entry: HubToolEntry) => {
      markRecentTool(entry.id);
      const { target } = entry;
      if (target.type === 'scanner') {
        setScannerKind(target.kind);
        setRestoredSession(null);
        pushNavigationState({
          view: 'scanner',
          scannerKind: target.kind,
          toolLaunch: null,
        });
        setActiveView('scanner');
      } else if (target.type === 'view') {
        pushNavigationState({
          view: target.view,
          toolLaunch: null,
        });
        setActiveView(target.view);
      } else if (target.type === 'compress') {
        const launch = {
          toolId: 'compress' as PdfToolId,
          compressMode: target.mode,
        };
        pushNavigationState({
          view: 'tools',
          toolLaunch: launch,
        });
        setActiveToolLaunch({
          ...launch,
          key: Date.now(),
        });
        setActiveView('tools');
      } else if (target.type === 'convert') {
        const launch = {
          toolId: 'convert' as PdfToolId,
          conversionId: target.conversionId,
        };
        pushNavigationState({
          view: 'tools',
          toolLaunch: launch,
        });
        setActiveToolLaunch({
          ...launch,
          key: Date.now(),
        });
        setActiveView('tools');
      } else {
        const launch = {
          toolId: target.toolId,
        };
        pushNavigationState({
          view: 'tools',
          toolLaunch: launch,
        });
        setActiveToolLaunch({
          ...launch,
          key: Date.now(),
        });
        setActiveView('tools');
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [markRecentTool, pushNavigationState]
  );

  const handleRestoreSession = () => {
    if (!recoverableSession) return;
    setScannerKind(recoverableSession.meta.kind);
    setRestoredSession(recoverableSession);
    pushNavigationState({
      view: 'scanner',
      scannerKind: recoverableSession.meta.kind,
      toolLaunch: null,
    });
    setActiveView('scanner');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleDiscardSession = async () => {
    await clearActiveScanSession();
    setRecoverableSession(null);
    setRestoredSession(null);
  };

  const viewTitleMap: Record<AppView, string> = {
    home: t.nav.home,
    scanner:
      scannerKind === 'book'
        ? t.scanner.titleBook
        : t.scanner.titleDoc,
    tools: t.toolsHub.title,
    viewer: t.viewer.title,
    documents: t.documents.title,
    settings: t.settings.title,
  };

  const handleNavigate = useCallback(
    (view: AppView) => {
      if (view === activeViewRef.current) {
        if (view === 'tools' && activeToolLaunchRef.current !== null) {
          handleBackToHub();
          return;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const executeNavigate = () => {
        if (view === 'tools') {
          setActiveToolLaunch(null);
        }
        if (view === 'documents') {
          setDocumentsScopeRequest({ scope: 'all', key: Date.now() });
        }
        const hubId = resolveHubIdForView(view);
        if (hubId) {
          markRecentTool(hubId);
        }

        pushNavigationState({
          view,
          toolLaunch: null,
          scannerKind: view === 'scanner' ? scannerKindRef.current : undefined,
        });
        setActiveView(view);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      };

      requestWithUnsavedGuard(executeNavigate);
    },
    [handleBackToHub, markRecentTool, pushNavigationState, requestWithUnsavedGuard]
  );

  const handleViewAllRecentDocuments = useCallback(() => {
    const executeNavigate = () => {
      const hubId = resolveHubIdForView('documents');
      if (hubId) {
        markRecentTool(hubId);
      }
      setDocumentsScopeRequest({ scope: 'recent', key: Date.now() });
      pushNavigationState({
        view: 'documents',
        toolLaunch: null,
      });
      setActiveView('documents');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };

    requestWithUnsavedGuard(executeNavigate);
  }, [markRecentTool, pushNavigationState, requestWithUnsavedGuard]);

  // Ensure initial history state is valid CutifyHistoryState
  useEffect(() => {
    try {
      const current = window.history.state as Partial<CutifyHistoryState> | null;
      if (!current || typeof current.view !== 'string') {
        const baseState: CutifyHistoryState = {
          view: 'home',
          toolLaunch: null,
          scannerKind: 'document',
          docId: null,
          idx: 0,
        };
        window.history.replaceState(baseState, '', window.location.href);
        historyIdxRef.current = 0;
      }
    } catch {
      // ignore
    }
  }, []);

  // Browser Back & Forward (popstate) listener
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const state = event.state as CutifyHistoryState | null;
      if (!state || typeof state.view !== 'string') {
        historyIdxRef.current = 0;
        setActiveView('home');
        setActiveToolLaunch(null);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }

      historyIdxRef.current = typeof state.idx === 'number' ? state.idx : 0;
      setActiveView(state.view);

      const normalizedLaunch = normalizeHistoryToolLaunch(state.toolLaunch ?? null);
      if (normalizedLaunch) {
        setActiveToolLaunch({
          ...normalizedLaunch,
          key: Date.now(),
        });
      } else {
        setActiveToolLaunch(null);
      }

      if (state.scannerKind) {
        setScannerKind(state.scannerKind);
      }

      if (state.view === 'viewer') {
        const seq = ++popStateSeqRef.current;
        const targetDocId = state.docId ?? null;
        void resolveViewerDocForPopState({
          docId: targetDocId,
          findInMemory: (id) => documentsRef.current.find((d) => d.id === id),
          fetchDoc: getDocument,
          fetchBlob: getDocumentBlob,
          isStillCurrent: () => seq === popStateSeqRef.current,
          onResolve: (doc, blob) => {
            setViewerDoc(doc);
            setViewerBlob(blob);
          },
        }).catch(() => {});
      } else {
        popStateSeqRef.current += 1;
      }

      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  // Android hardware back button integration using official Capacitor App plugin
  useEffect(() => {
    let listenerHandle: PluginListenerHandle | null = null;
    let isMounted = true;

    const registerBackButton = async () => {
      try {
        const handle = await CapApp.addListener('backButton', () => {
          if (activeViewRef.current === 'viewer' && viewerDirtyRef.current) {
            setPendingDiscardAction(() => () => {
              viewerDirtyRef.current = false;
              handleHardwareBackAction({
                getActiveView: () => activeViewRef.current,
                getActiveTool: () => activeToolLaunchRef.current,
                getHistoryIndex: () => historyIdxRef.current,
                goBack: () => {
                  window.history.back();
                },
                closeToolToHub: handleBackToHub,
                goToHome: () => {
                  handleNavigate('home');
                },
                exitApp: () => {
                  try {
                    CapApp.exitApp();
                  } catch (err) {
                    console.warn('Capacitor App.exitApp call failed:', err);
                  }
                },
              });
            });
            return;
          }

          handleHardwareBackAction({
            getActiveView: () => activeViewRef.current,
            getActiveTool: () => activeToolLaunchRef.current,
            getHistoryIndex: () => historyIdxRef.current,
            goBack: () => {
              window.history.back();
            },
            closeToolToHub: handleBackToHub,
            goToHome: () => {
              handleNavigate('home');
            },
            exitApp: () => {
              try {
                CapApp.exitApp();
              } catch (err) {
                console.warn('Capacitor App.exitApp call failed:', err);
              }
            },
          });
        });

        if (!isMounted) {
          handle.remove();
        } else {
          listenerHandle = handle;
        }
      } catch (err) {
        console.warn('Capacitor App backButton listener registration skipped:', err);
      }
    };

    registerBackButton();

    return () => {
      isMounted = false;
      if (listenerHandle) {
        listenerHandle.remove();
      }
    };
  }, [handleBackToHub, handleNavigate]);

  // Android native Open With / ACTION_VIEW file association handler (cold launch + onNewIntent)
  useEffect(() => {
    return subscribeToOpenWithFiles({
      onFile: async (file) => {
        try {
          if (file.target === 'pdf-viewer') {
            const pageCount = await getPdfPageCount(file.blob).catch(() => undefined);
            const saved = await storeBlobAsDocument(
              file.blob,
              file.name,
              'pdf',
              'imported',
              null,
              pageCount,
              undefined,
              Date.now()
            );
            setViewerDoc(saved);
            setViewerBlob(file.blob);
            pushNavigationState({
              view: 'viewer',
              docId: saved.id,
              toolLaunch: null,
            });
            setActiveView('viewer');
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
            return;
          }

          await storeBlobAsDocument(file.blob, file.name, 'image', 'imported', null);
          const launchKey = Date.now();
          setIncomingImageFile({ key: launchKey, name: file.name, blob: file.blob });
          const launch = { toolId: 'image-editor' as PdfToolId };
          pushNavigationState({
            view: 'tools',
            toolLaunch: launch,
          });
          setActiveToolLaunch({ ...launch, key: launchKey });
          setActiveView('tools');
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        } catch {
          showToast(t.common.error, 'error');
        }
      },
      onError: (reason) => {
        showToast(
          reason === 'unsupported' ? t.common.noResults : t.common.error,
          'error'
        );
      },
    });
  }, [pushNavigationState, showToast, storeBlobAsDocument, t.common.error, t.common.noResults]);

  return (
    <Layout
      activeView={activeView}
      onNavigate={handleNavigate}
      theme={settings.theme}
      onToggleTheme={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
      locale={settings.locale}
      onChangeLocale={(locale) => updateSettings({ locale })}
      t={t}
      viewTitle={viewTitleMap[activeView]}
    >
      {activeView === 'home' && (
        <HomeDashboard
          t={t}
          locale={settings.locale}
          visibleToolCount={visibleToolCount}
          documents={documents}
          recoverableSession={
            recoverableSession
              ? { meta: recoverableSession.meta, pageCount: recoverableSession.pages.length }
              : null
          }
          onStartScanner={handleStartScanner}
          onNavigate={handleNavigate}
          onViewAllRecent={handleViewAllRecentDocuments}
          onOpenDocument={handleOpenDocument}
          onOpenPdfFile={(file) => openLocalFileInViewer(file, file.name, true)}
          onRestoreSession={handleRestoreSession}
          onDiscardSession={handleDiscardSession}
        />
      )}

      {activeView === 'scanner' && (
        <ScannerWorkspace
          key={restoredSession ? `restored-${restoredSession.meta.updatedAt}` : 'fresh'}
          t={t}
          kind={scannerKind}
          onChangeKind={setScannerKind}
          settings={settings}
          initialSession={restoredSession}
          onSessionChange={refreshLibrary}
          onSaveExportedDoc={async (blob, name, kind, pageCount, ocrText) => {
            await storeBlobAsDocument(blob, name, kind, 'scanned', null, pageCount, ocrText);
          }}
          onToast={showToast}
        />
      )}

      {activeView === 'tools' &&
        (activeToolLaunch ? (
          <PdfToolsView
            key={`${activeToolLaunch.toolId}-${activeToolLaunch.compressMode ?? ''}-${activeToolLaunch.conversionId ?? ''}-${activeToolLaunch.key}`}
            t={t}
            documents={documents}
            initialTool={activeToolLaunch.toolId}
            initialCompressMode={activeToolLaunch.compressMode}
            initialConversion={activeToolLaunch.conversionId}
            initialImageFile={
              activeToolLaunch.toolId === 'image-editor' ? incomingImageFile : null
            }
            initialPdfFile={incomingPdfFile}
            onBackToHub={handleBackToHub}
            onSaveOutput={async (blob, name, kind, pageCount, extractedText) => {
              await storeBlobAsDocument(blob, name, kind, 'tool', null, pageCount, extractedText);
            }}
            onToast={showToast}
          />
        ) : (
          <AllToolsHub
            t={t}
            isOnline={isOnline}
            layoutMode={settings.layoutMode}
            onChangeLayoutMode={(layoutMode) => updateSettings({ layoutMode })}
            favoriteIds={toolsPrefs.favorites}
            recentIds={toolsPrefs.recent}
            onToggleFavorite={handleToggleFavoriteTool}
            onOpenTool={handleOpenHubTool}
            activePdfName={incomingPdfFile?.name ?? null}
            onClearActivePdf={() => setIncomingPdfFile(null)}
          />
        ))}

      {activeView === 'viewer' && (
        <FileViewer
          t={t}
          locale={settings.locale}
          documents={documents}
          activeDoc={viewerDoc}
          activeBlob={viewerBlob}
          onDirtyChange={handleViewerDirtyChange}
          onOpenDocument={async (doc) => {
            const openAction = async () => {
              const blob = await getDocumentBlob(doc.id);
              if (!blob) {
                showToast(t.common.error, 'error');
                return;
              }
              const openedAt = Date.now();
              await saveDocument({ ...doc, lastOpenedAt: openedAt });
              setDocuments((prev) =>
                prev.map((d) => (d.id === doc.id ? { ...d, lastOpenedAt: openedAt } : d))
              );
              setViewerDoc({ ...doc, lastOpenedAt: openedAt });
              setViewerBlob(blob);
              pushNavigationState({
                view: 'viewer',
                docId: doc.id,
                toolLaunch: null,
              });
            };
            requestWithUnsavedGuard(() => {
              void openAction();
            });
          }}
          onLoadBlob={openLocalFileInViewer}
          onSaveCopyToLibrary={async (copyBlob, copyName, kind) => {
            await storeBlobAsDocument(copyBlob, copyName, kind, 'tool', null);
          }}
          onUpdateBookmarks={async (docId: string, bookmarks: BookmarkEntry[]) => {
            const target = documents.find((d) => d.id === docId);
            if (!target) return;
            const updated = { ...target, bookmarks, updatedAt: Date.now() };
            await saveDocument(updated);
            setViewerDoc(updated);
            await refreshLibrary();
          }}
          onOpenInPdfTools={(doc, blob) => {
            if (blob) {
              setIncomingPdfFile({
                key: Date.now(),
                name: doc?.name || 'document.pdf',
                blob,
                pageCount: doc?.pageCount,
              });
            }
            handleNavigate('tools');
          }}
          onToast={showToast}
        />
      )}

      {activeView === 'documents' && (
        <DocumentManager
          t={t}
          locale={settings.locale}
          documents={documents}
          folders={folders}
          initialScope={documentsScopeRequest.scope}
          scopeRequestKey={documentsScopeRequest.key}
          onOpenDocument={handleOpenDocument}
          onImportFiles={async (picked, folderId) => {
            for (const f of picked) {
              const info = resolveFileType(f.name, f.type);
              const pageCount =
                info.format === 'pdf' ? await getPdfPageCount(f).catch(() => undefined) : undefined;
              await storeBlobAsDocument(
                f,
                f.name,
                info.docKind,
                'imported',
                folderId,
                pageCount
              );
            }
            showToast(t.common.savedToLibrary, 'success');
          }}
          onCreateFolder={async (name) => {
            await saveFolder({ id: generateId('fld'), name, createdAt: Date.now() });
            await refreshLibrary();
          }}
          onDeleteFolder={async (folderId) => {
            await deleteFolder(folderId);
            await refreshLibrary();
          }}
          onRenameDocument={async (doc, newName) => {
            await saveDocument({ ...doc, name: newName, updatedAt: Date.now() });
            await refreshLibrary();
          }}
          onUpdateTags={async (doc, tags) => {
            await saveDocument({ ...doc, tags, updatedAt: Date.now() });
            await refreshLibrary();
          }}
          onToggleFavorite={async (doc) => {
            await saveDocument({ ...doc, favorite: !doc.favorite });
            await refreshLibrary();
          }}
          onMoveDocument={async (doc, folderId) => {
            await saveDocument({ ...doc, folderId, updatedAt: Date.now() });
            await refreshLibrary();
          }}
          onDeleteDocument={async (docId) => {
            await deleteDocument(docId);
            if (viewerDoc?.id === docId) {
              setViewerDoc(null);
              setViewerBlob(null);
            }
            await refreshLibrary();
          }}
          onToast={showToast}
        />
      )}

      {activeView === 'settings' && (
        <SettingsView
          t={t}
          settings={settings}
          onUpdateSettings={updateSettings}
          onClearAllData={async () => {
            await clearAllLocalData();
            setViewerDoc(null);
            setViewerBlob(null);
            setRestoredSession(null);
            await refreshLibrary();
            showToast(t.common.done, 'success');
          }}
        />
      )}

      {/* Unsaved Spreadsheet Changes Confirmation Modal */}
      {pendingDiscardAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="unsaved-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xl">
            <h3 id="unsaved-dialog-title" className="font-display text-base font-semibold text-theme-text">
              {t.viewer.unsavedTitle}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-theme-muted">
              {t.viewer.unsavedMessage}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDiscardAction(null)}
                className="rounded-xl border border-theme-border bg-theme-soft px-3.5 py-2 text-xs font-medium text-theme-text hover:border-theme-accent"
              >
                {t.viewer.unsavedStay}
              </button>
              <button
                type="button"
                onClick={() => {
                  const action = pendingDiscardAction;
                  setPendingDiscardAction(null);
                  viewerDirtyRef.current = false;
                  action();
                }}
                className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-rose-700"
              >
                {t.viewer.unsavedDiscard}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-xl border px-4 py-2.5 text-xs font-medium shadow-lg lg:bottom-6 ${
            toast.tone === 'error'
              ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
              : toast.tone === 'success'
                ? 'border-theme-navy bg-theme-navy text-theme-on-navy'
                : 'border-theme-border bg-theme-surface text-theme-text'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </Layout>
  );
}
