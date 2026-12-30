import { useCallback, useEffect, useState } from 'react';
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
import { getPdfPageCount } from './utils/pdfTools';
import { Layout } from './components/Layout';
import { HomeDashboard } from './components/HomeDashboard';
import { ScannerWorkspace } from './components/ScannerWorkspace';
import { PdfToolsView } from './components/PdfToolsView';
import { PdfViewer } from './components/PdfViewer';
import { DocumentManager } from './components/DocumentManager';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeView, setActiveView] = useState<AppView>('home');
  const [scannerKind, setScannerKind] = useState<ScannerKind>('document');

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

  // Apply Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = settings.locale;
    saveSettings(settings);
  }, [settings]);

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
    } catch (err) {
      console.error('Failed to read local database:', err);
    }
  }, []);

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
      setActiveView('viewer');
    } else {
      // Download/preview non-PDF blobs cleanly
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  const handleStartScanner = (kind: ScannerKind) => {
    setScannerKind(kind);
    setRestoredSession(null);
    setActiveView('scanner');
  };

  const handleRestoreSession = () => {
    if (!recoverableSession) return;
    setScannerKind(recoverableSession.meta.kind);
    setRestoredSession(recoverableSession);
    setActiveView('scanner');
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
    tools: t.tools.title,
    viewer: t.viewer.title,
    documents: t.documents.title,
    settings: t.settings.title,
  };

  const handleNavigate = useCallback((view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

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
          documents={documents}
          recoverableSession={
            recoverableSession
              ? { meta: recoverableSession.meta, pageCount: recoverableSession.pages.length }
              : null
          }
          onStartScanner={handleStartScanner}
          onNavigate={setActiveView}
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

      {activeView === 'tools' && (
        <PdfToolsView
          t={t}
          layoutMode={settings.layoutMode}
          onChangeLayoutMode={(layoutMode) => updateSettings({ layoutMode })}
          documents={documents}
          onSaveOutput={async (blob, name, kind, pageCount, extractedText) => {
            await storeBlobAsDocument(blob, name, kind, 'tool', null, pageCount, extractedText);
          }}
          onToast={showToast}
        />
      )}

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
          className={`fixed bottom-20 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-lg px-4 py-2.5 text-xs font-medium shadow-lg lg:bottom-6 ${
            toast.tone === 'error'
              ? 'bg-[#C83226] text-white'
              : toast.tone === 'success'
                ? 'bg-[#17191C] text-white dark:bg-[#F0F1F2] dark:text-[#111315]'
                : 'bg-[#2A2F37] text-white'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </Layout>
  );
}
