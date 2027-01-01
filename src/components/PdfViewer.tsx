import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Loader2,
  Printer,
  Search,
  Share2,
  Upload,
  Wrench,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { BookmarkEntry, DocumentItem } from '../types';
import { TranslationStrings } from '../i18n/translations';
import { openPdfJsDocumentWithCleanup, renderPdfPageToCanvas } from '../utils/pdfTools';
import { generateId } from '../utils/helpers';
import { notifyDownloadResult, saveFileBlob } from '../utils/download';
import { iconChipClass, iconFgClass } from '../theme/iconColors';
import { FileFormatGlyph, USE_AUTHENTIC_FORMAT_ICONS } from './FileFormatGlyph';
import { ToolGlyph } from './ToolGlyph';

interface PdfViewerProps {
  t: TranslationStrings;
  activeDoc: DocumentItem | null;
  activeBlob: Blob | null;
  onLoadBlob: (blob: Blob, name: string, saveToLibrary?: boolean) => Promise<void>;
  onUpdateBookmarks: (docId: string, bookmarks: BookmarkEntry[]) => void;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
  embedded?: boolean;
  onShare?: () => void;
  onOpenInPdfTools?: () => void;
}

export const PdfViewer: React.FC<PdfViewerProps> = ({
  t,
  activeDoc,
  activeBlob,
  onLoadBlob,
  onUpdateBookmarks,
  onToast,
  embedded = false,
  onShare,
  onOpenInPdfTools,
}) => {
  const [pdfProxy, setPdfProxy] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [zoom, setZoom] = useState(1.25);
  const [rendering, setRendering] = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMatches, setSearchMatches] = useState<number[]>([]);
  const [showBookmarks, setShowBookmarks] = useState(false);

  const canvasHostRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const destroyPdfRef = useRef<(() => Promise<void>) | null>(null);
  const loadSeqRef = useRef(0);

  const destroyCurrentProxy = () => {
    const destroyFn = destroyPdfRef.current;
    destroyPdfRef.current = null;
    if (destroyFn) {
      destroyFn().catch(() => {});
    }
  };

  const loadDocument = async (blob: Blob, pwd?: string) => {
    const seq = ++loadSeqRef.current;
    setRendering(true);
    setNeedsPassword(false);
    try {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      if (seq !== loadSeqRef.current) return;
      const { doc, destroy } = await openPdfJsDocumentWithCleanup(bytes, pwd);
      if (seq !== loadSeqRef.current) {
        destroy().catch(() => {});
        return;
      }
      destroyCurrentProxy();
      destroyPdfRef.current = destroy;
      setPdfProxy(doc);
      setNumPages(doc.numPages);
      setPageNumber(1);
      setSearchMatches([]);
    } catch (err: any) {
      if (seq !== loadSeqRef.current) return;
      if (err?.name === 'PasswordException') {
        setNeedsPassword(true);
        if (pwd) onToast(t.viewer.wrongPassword, 'error');
      } else {
        onToast(t.common.error, 'error');
      }
    } finally {
      if (seq === loadSeqRef.current) setRendering(false);
    }
  };

  useEffect(() => {
    if (activeBlob) {
      loadDocument(activeBlob);
    } else {
      loadSeqRef.current += 1;
      destroyCurrentProxy();
      setPdfProxy(null);
      setNumPages(0);
    }
    return () => {
      loadSeqRef.current += 1;
      destroyCurrentProxy();
    };
  }, [activeBlob]);

  useEffect(() => {
    if (!pdfProxy || !canvasHostRef.current) return;
    let cancelled = false;
    (async () => {
      setRendering(true);
      try {
        const canvas = await renderPdfPageToCanvas(pdfProxy, pageNumber, zoom);
        if (cancelled || !canvasHostRef.current) return;
        canvas.className = 'mx-auto max-w-full rounded shadow-md bg-white';
        canvasHostRef.current.innerHTML = '';
        canvasHostRef.current.appendChild(canvas);
      } finally {
        if (!cancelled) setRendering(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pdfProxy, pageNumber, zoom]);

  const handleSearch = async () => {
    if (!pdfProxy || !searchQuery.trim()) {
      setSearchMatches([]);
      return;
    }
    const q = searchQuery.toLowerCase();
    const hits: number[] = [];
    for (let i = 1; i <= pdfProxy.numPages; i++) {
      const page = await pdfProxy.getPage(i);
      const tc = await page.getTextContent();
      const text = (tc.items as any[]).map((it) => it.str || '').join(' ').toLowerCase();
      if (text.includes(q)) hits.push(i);
    }
    setSearchMatches(hits);
    if (hits.length > 0) setPageNumber(hits[0]);
  };

  const handleOpenFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    await onLoadBlob(f, f.name, true);
  };

  const bookmarks = activeDoc?.bookmarks ?? [];

  if (!activeBlob) {
    return (
      <div className="rounded-2xl border border-theme-border bg-theme-surface px-6 py-16 text-center text-theme-text shadow-xs">
        <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" onChange={handleOpenFile} className="hidden" />
        {USE_AUTHENTIC_FORMAT_ICONS ? (
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center">
            <FileFormatGlyph kind="pdf" className="h-14 w-14 drop-shadow-xs" />
          </div>
        ) : (
          <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${iconChipClass('red')}`}>
            <FileText className="h-7 w-7" strokeWidth={1.65} />
          </div>
        )}
        <h2 className="font-display text-xl font-semibold text-theme-text">
          {t.viewer.emptyTitle}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-theme-muted">
          {t.viewer.emptyDesc}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="cutify-tool-interactive flex items-center gap-2 rounded-xl bg-theme-accent px-5 py-2.5 text-sm font-medium text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="upload" className="h-4 w-4 shrink-0" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {t.viewer.openLocalPdf}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" onChange={handleOpenFile} className="hidden" />

      {/* Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-theme-border bg-theme-surface p-3 text-theme-text shadow-xs">
        {!embedded && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label={t.viewer.openLocalPdf}
              className="cutify-tool-interactive flex h-8 items-center gap-1.5 rounded-xl bg-theme-navy px-2.5 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="upload" className="h-4 w-4 shrink-0" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{t.common.open}</span>
            </button>
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <FileFormatGlyph kind="pdf" className="h-7 w-7 shrink-0" />
            ) : (
              <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconChipClass('red')}`}>
                <FileText className="h-4 w-4" />
              </span>
            )}
            <span className="max-w-[200px] truncate text-xs font-semibold text-theme-text">
              {activeDoc?.name}
            </span>
          </div>
        )}

        {/* Page Nav */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            aria-label={t.common.previous}
            className="rounded-xl border border-theme-border bg-theme-soft p-1.5 text-theme-text transition-colors hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent disabled:opacity-35 disabled:hover:border-theme-border disabled:hover:bg-theme-soft disabled:hover:text-theme-text"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 font-mono text-xs tabular-nums text-theme-text">
            {pageNumber} {t.viewer.pageOf} {numPages || 1}
          </span>
          <button
            type="button"
            disabled={pageNumber >= numPages}
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            aria-label={t.common.next}
            className="rounded-xl border border-theme-border bg-theme-soft p-1.5 text-theme-text transition-colors hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent disabled:opacity-35 disabled:hover:border-theme-border disabled:hover:bg-theme-soft disabled:hover:text-theme-text"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Zoom & Utilities */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-label={t.viewer.zoomOut}
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(2))))}
            className="rounded-xl border border-theme-border bg-theme-soft p-1.5 text-theme-text transition-colors hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[44px] text-center font-mono text-xs tabular-nums text-theme-text">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label={t.viewer.zoomIn}
            onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.2).toFixed(2))))}
            className="rounded-xl border border-theme-border bg-theme-soft p-1.5 text-theme-text transition-colors hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={t.viewer.bookmarks}
            onClick={() => setShowBookmarks((v) => !v)}
            className={`rounded-xl border p-1.5 transition-colors hover:border-theme-accent ${
              showBookmarks
                ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                : `border-theme-border bg-theme-soft ${iconFgClass('amber')}`
            }`}
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="bookmarks" className="h-4 w-4" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            aria-label={t.viewer.print}
            onClick={() => window.print()}
            className={`rounded-xl border border-theme-border bg-theme-soft p-1.5 ${iconFgClass('cyan')} transition-colors hover:border-theme-accent`}
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="print" className="h-4 w-4" />
            ) : (
              <Printer className="h-4 w-4" />
            )}
          </button>
          {!embedded && onOpenInPdfTools && (
            <button
              type="button"
              aria-label={t.nav.tools}
              onClick={onOpenInPdfTools}
              className={`rounded-xl border border-theme-border bg-theme-soft p-1.5 ${iconFgClass('orange')} transition-colors hover:border-theme-accent`}
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="tools" className="h-4 w-4" />
              ) : (
                <Wrench className="h-4 w-4" />
              )}
            </button>
          )}
          {!embedded && onShare && (
            <button
              type="button"
              aria-label={t.common.share}
              onClick={onShare}
              className="rounded-xl border border-theme-border bg-theme-soft p-1.5 text-theme-text transition-colors hover:border-theme-accent"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="share" className="h-4 w-4" />
              ) : (
                <Share2 className="h-4 w-4" />
              )}
            </button>
          )}
          {!embedded && (
            <button
              type="button"
              aria-label={t.common.download}
              onClick={async () => {
                const result = await saveFileBlob(activeBlob, activeDoc?.name || 'document.pdf');
                notifyDownloadResult(result, t, onToast);
              }}
              className="rounded-xl bg-theme-accent p-1.5 text-theme-on-accent transition-colors hover:bg-theme-accent-hover active:bg-theme-accent-active"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="download" className="h-4 w-4" />
              ) : (
                <Download className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Text Search Row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch();
        }}
        className="no-print flex flex-wrap items-center gap-2"
      >
        <div className="relative flex-1 min-w-[220px]">
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2">
              <ToolGlyph kind="search" className="h-4 w-4" />
            </span>
          ) : (
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
          )}
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.viewer.searchPlaceholder}
            className="w-full rounded-xl border border-theme-border bg-theme-surface py-2 pl-9 pr-3 text-xs text-theme-text"
          />
        </div>
        <button
          type="submit"
          className="cutify-tool-interactive rounded-xl bg-theme-navy px-3.5 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
        >
          {t.common.search}
        </button>
        {searchMatches.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-theme-muted">
            <span className="font-mono tabular-nums">
              {searchMatches.length} {t.viewer.matches}:
            </span>
            {searchMatches.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPageNumber(p)}
                className={`rounded-lg border px-2 py-0.5 font-mono text-xs transition-colors hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent ${
                  p === pageNumber
                    ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                    : 'border-theme-border bg-theme-surface text-theme-text'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </form>

      {needsPassword && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadDocument(activeBlob, password);
          }}
          className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-4"
        >
          <span className="text-sm font-medium text-[var(--color-warning-text)]">
            {t.viewer.passwordRequired}
          </span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.viewer.enterPassword}
            className="rounded-xl border border-theme-border bg-theme-soft px-3 py-1.5 text-sm text-theme-text"
          />
          <button type="submit" className="rounded-xl bg-theme-accent px-4 py-1.5 text-xs font-medium text-theme-on-accent hover:bg-theme-accent-hover">
            {t.common.open}
          </button>
        </form>
      )}

      <div className={`grid gap-4 ${showBookmarks ? 'lg:grid-cols-[minmax(0,1fr)_260px]' : ''}`}>
        <div className="relative overflow-x-auto rounded-2xl border border-theme-border bg-theme-muted-surface p-4">
          {rendering && (
            <div className="absolute right-4 top-4 rounded-xl bg-theme-navy p-2 text-theme-on-navy shadow-md">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          )}
          <div ref={canvasHostRef} className="flex min-h-[420px] items-center justify-center" />
        </div>

        {showBookmarks && (
          <aside className="no-print space-y-3 rounded-2xl border border-theme-border bg-theme-surface p-4 text-theme-text shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-theme-text">{t.viewer.bookmarks}</h3>
              {activeDoc && (
                <button
                  type="button"
                  onClick={() => {
                    const next: BookmarkEntry[] = [
                      ...bookmarks,
                      {
                        id: generateId('bm'),
                        title: `${t.common.page} ${pageNumber}`,
                        pageNumber,
                      },
                    ];
                    onUpdateBookmarks(activeDoc.id, next);
                  }}
                  className="text-xs font-semibold text-theme-accent-text hover:underline"
                >
                  + {t.viewer.addBookmarkHere}
                </button>
              )}
            </div>
            {bookmarks.length === 0 ? (
              <p className="text-xs text-theme-muted">{t.viewer.noBookmarks}</p>
            ) : (
              <ul className="space-y-1.5">
                {bookmarks.map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => setPageNumber(b.pageNumber)}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-theme-border bg-theme-soft px-2.5 py-1.5 text-xs text-theme-text transition-colors hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent"
                    >
                      <span className="truncate text-left font-medium">{b.title}</span>
                      <span className="font-mono tabular-nums opacity-80">p.{b.pageNumber}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        )}
      </div>
    </div>
  );
};
