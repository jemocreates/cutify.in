import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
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
import { PdfViewer } from './components/PdfViewer';
import { DocumentManager } from './components/DocumentManager';
import { SettingsView } from './components/SettingsView';
import { applyThemeTokens } from './theme/tokens';
import {
  ALL_TOOLS_CATALOG,
  CompressFocusMode,
  HubToolEntry,
  filterVisibleCatalog,
  resolveHubIdForPdfTool,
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

interface ActiveToolLaunch {
  key: number;
  toolId: PdfToolId;
  compressMode?: CompressFocusMode;
  conversionId?: ConversionId;
}

export interface CutifyHistoryState {
  view: AppView;
  toolLaunch?: {
    toolId: PdfToolId;
    compressMode?: CompressFocusMode;
    conversionId?: ConversionId;
  } | null;
  scannerKind?: ScannerKind;
  docId?: string | null;
  idx: number;
}

function getInitialNavState(): CutifyHistoryState {
  try {
    if (typeof window !== 'undefined' && window.history && window.history.state) {
      const state = window.history.state as Partial<CutifyHistoryState>;
      if (state && typeof state.view === 'string') {
        return {
          view: state.view as AppView,
          toolLaunch: state.toolLaunch ?? null,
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

  const historyIdxRef = useRef<number>(initialNav.idx);
  const activeViewRef = useRef<AppView>(activeView);
  const activeToolLaunchRef = useRef<ActiveToolLaunch | null>(activeToolLaunch);

  useEffect(() => {
    activeViewRef.current = activeView;
  }, [activeView]);

  useEffect(() => {
    activeToolLaunchRef.current = activeToolLaunch;
  }, [activeToolLaunch]);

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

      // Restore active document if page was refreshed on viewer
      if (initialNav.view === 'viewer' && initialNav.docId) {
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
      extractedText?: string
    ): Promise<DocumentItem> => {
      const contentHash = await computeBlobHash(blob);
      const doc: DocumentItem = {
        id: generateId('doc'),
        name,
        mimeType: blob.type || 'application/octet-stream',
        kind,
        size: blob.size,
        pageCount,
        folderId,
        favorite: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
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
    if (doc.kind === 'pdf' || doc.mimeType === 'application/pdf') {
      setViewerDoc(doc);
      setViewerBlob(blob);
      pushNavigationState({
        view: 'viewer',
        docId: doc.id,
        toolLaunch: null,
      });
      setActiveView('viewer');
    } else {
      // Save/download non-PDF blobs using the centralized cross-platform handler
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
        : scannerKind === 'photo'
          ? t.scanner.titlePhoto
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

      if (view === 'tools') {
        setActiveToolLaunch(null);
      }
      const hubId = resolveHubIdForView(view);
      if (hubId) {
        markRecentTool(hubId);
      }

      pushNavigationState({
        view,
        toolLaunch: null,
        scannerKind: view === 'scanner' ? scannerKind : undefined,
      });
      setActiveView(view);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [handleBackToHub, markRecentTool, pushNavigationState, scannerKind]
  );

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

      if (state.toolLaunch) {
        setActiveToolLaunch({
          ...state.toolLaunch,
          key: Date.now(),
        });
      } else {
        setActiveToolLaunch(null);
      }

      if (state.scannerKind) {
        setScannerKind(state.scannerKind);
      }

      if (state.view === 'viewer' && state.docId) {
        const docId = state.docId;
        getDocumentBlob(docId)
          .then((blob) => {
            if (blob) {
              setViewerBlob(blob);
              setViewerDoc((prev) => (prev?.id === docId ? prev : null));
            }
          })
          .catch(() => {});
      }

      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  // Android hardware back button integration via Capacitor App plugin (if present)
  useEffect(() => {
    let removeListener: (() => void) | null = null;

    try {
      if (Capacitor.isPluginAvailable('App')) {
        const appPlugin = (
          Capacitor as unknown as {
            Plugins?: {
              App?: {
                addListener: (
                  eventName: 'backButton',
                  listenerFunc: (data: { canGoBack: boolean }) => void
                ) => Promise<{ remove: () => void }> | { remove: () => void };
                exitApp?: () => Promise<void> | void;
              };
            };
          }
        ).Plugins?.App;

        if (appPlugin && typeof appPlugin.addListener === 'function') {
          const handleResult = appPlugin.addListener('backButton', () => {
            const currentTool = activeToolLaunchRef.current;
            const currentView = activeViewRef.current;
            const currentIdx = historyIdxRef.current;

            if (currentTool !== null) {
              // Return from active tool to Tools Hub
              handleBackToHub();
            } else if (currentView !== 'home') {
              // Return to previous screen
              if (currentIdx > 0) {
                window.history.back();
              } else {
                handleNavigate('home');
              }
            } else {
              // Already on Home screen at root: exit app
              if (typeof appPlugin.exitApp === 'function') {
                appPlugin.exitApp();
              }
            }
          });

          if (handleResult && typeof (handleResult as any).then === 'function') {
            (handleResult as Promise<{ remove: () => void }>)
              .then((handle) => {
                if (handle && typeof handle.remove === 'function') {
                  removeListener = () => handle.remove();
                }
              })
              .catch(() => {});
          } else if (
            handleResult &&
            typeof (handleResult as { remove: () => void }).remove === 'function'
          ) {
            removeListener = () => (handleResult as { remove: () => void }).remove();
          }
        }
      }
    } catch (err) {
      console.warn('Capacitor App backButton listener registration skipped:', err);
    }

    return () => {
      if (removeListener) {
        removeListener();
      }
    };
  }, [handleBackToHub, handleNavigate]);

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
          onOpenDocument={handleOpenDocument}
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
            isOnline={isOnline}
            layoutMode={settings.layoutMode}
            onChangeLayoutMode={(layoutMode) => updateSettings({ layoutMode })}
            documents={documents}
            initialTool={activeToolLaunch.toolId}
            initialCompressMode={activeToolLaunch.compressMode}
            initialConversion={activeToolLaunch.conversionId}
            onBackToHub={handleBackToHub}
            onToolOpen={(toolId) => markRecentTool(resolveHubIdForPdfTool(toolId))}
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
          />
        ))}

      {activeView === 'viewer' && (
        <PdfViewer
          t={t}
          activeDoc={viewerDoc}
          activeBlob={viewerBlob}
          onLoadBlob={async (blob, name, saveToLibrary) => {
            if (saveToLibrary) {
              const pageCount = await getPdfPageCount(blob).catch(() => undefined);
              const saved = await storeBlobAsDocument(blob, name, 'pdf', 'imported', null, pageCount);
              setViewerDoc(saved);
            }
            setViewerBlob(blob);
          }}
          onUpdateBookmarks={async (docId: string, bookmarks: BookmarkEntry[]) => {
            const target = documents.find((d) => d.id === docId);
            if (!target) return;
            const updated = { ...target, bookmarks, updatedAt: Date.now() };
            await saveDocument(updated);
            setViewerDoc(updated);
            await refreshLibrary();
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
          onOpenDocument={handleOpenDocument}
          onImportFiles={async (picked, folderId) => {
            for (const f of picked) {
              const isPdf = f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
              const isImg = f.type.startsWith('image/');
              const pageCount = isPdf ? await getPdfPageCount(f).catch(() => undefined) : undefined;
              await storeBlobAsDocument(
                f,
                f.name,
                isPdf ? 'pdf' : isImg ? 'image' : 'zip',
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
