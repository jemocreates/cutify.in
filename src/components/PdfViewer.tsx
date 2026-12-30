import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Printer,
  Search,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { BookmarkEntry, DocumentItem } from '../types';
import { TranslationStrings } from '../i18n/translations';
import { openPdfJsDocument, renderPdfPageToCanvas } from '../utils/pdfTools';
import { downloadBlob, generateId } from '../utils/helpers';

interface PdfViewerProps {
  t: TranslationStrings;
  activeDoc: DocumentItem | null;
  activeBlob: Blob | null;
  onLoadBlob: (blob: Blob, name: string, saveToLibrary?: boolean) => Promise<void>;
  onUpdateBookmarks: (docId: string, bookmarks: BookmarkEntry[]) => void;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const PdfViewer: React.FC<PdfViewerProps> = ({
  t,
  activeDoc,
  activeBlob,
  onLoadBlob,
  onUpdateBookmarks,
  onToast,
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

  const loadDocument = async (blob: Blob, pwd?: string) => {
    setRendering(true);
    setNeedsPassword(false);
    try {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const doc = await openPdfJsDocument(bytes, pwd);
      setPdfProxy(doc);
      setNumPages(doc.numPages);
      setPageNumber(1);
      setSearchMatches([]);
    } catch (err: any) {
      if (err?.name === 'PasswordException') {
        setNeedsPassword(true);
        if (pwd) onToast(t.viewer.wrongPassword, 'error');
      } else {
        onToast(t.common.error, 'error');
      }
    } finally {
      setRendering(false);
    }
  };

  useEffect(() => {
    if (activeBlob) {
      loadDocument(activeBlob);
    } else {
      setPdfProxy(null);
      setNumPages(0);
    }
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
      <div className="rounded-xl border border-[#262B32] bg-[#16191D] px-6 py-16 text-center text-[#F0F1F2]">
        <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" onChange={handleOpenFile} className="hidden" />
        <h2 className="font-display text-xl font-semibold text-white">
          {t.viewer.emptyTitle}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#A4ABB5]">
          {t.viewer.emptyDesc}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 rounded-lg border border-[#343A43] bg-[#22262C] px-5 py-2.5 text-sm font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            <Upload className="h-4 w-4" />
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
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#262B32] bg-[#16191D] p-3 text-[#F0F1F2]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label={t.viewer.openLocalPdf}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#343A43] bg-[#22262C] px-2.5 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.common.open}</span>
          </button>
          <span className="max-w-[200px] truncate text-xs font-semibold text-white">
            {activeDoc?.name}
          </span>
        </div>

        {/* Page Nav */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            aria-label={t.common.previous}
            className="rounded-lg border border-[#343A43] bg-[#22262C] p-1.5 text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white disabled:opacity-35 disabled:hover:border-[#343A43] disabled:hover:bg-[#22262C]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 font-mono text-xs tabular-nums text-[#D1D5DB]">
            {pageNumber} {t.viewer.pageOf} {numPages || 1}
          </span>
          <button
            type="button"
            disabled={pageNumber >= numPages}
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            aria-label={t.common.next}
            className="rounded-lg border border-[#343A43] bg-[#22262C] p-1.5 text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white disabled:opacity-35 disabled:hover:border-[#343A43] disabled:hover:bg-[#22262C]"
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
            className="rounded-lg border border-[#343A43] bg-[#22262C] p-1.5 text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[44px] text-center font-mono text-xs tabular-nums text-[#D1D5DB]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label={t.viewer.zoomIn}
            onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.2).toFixed(2))))}
            className="rounded-lg border border-[#343A43] bg-[#22262C] p-1.5 text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={t.viewer.bookmarks}
            onClick={() => setShowBookmarks((v) => !v)}
            className={`rounded-lg border p-1.5 transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white ${showBookmarks ? 'border-white/55 bg-[#2A3038] text-white' : 'border-[#343A43] bg-[#22262C] text-[#F0F1F2]'}`}
          >
            <Bookmark className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={t.viewer.print}
            onClick={() => window.print()}
            className="rounded-lg border border-[#343A43] bg-[#22262C] p-1.5 text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            <Printer className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={t.common.download}
            onClick={() => downloadBlob(activeBlob, activeDoc?.name || 'document.pdf')}
            className="rounded-lg border border-[#343A43] bg-[#22262C] p-1.5 text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
          >
            <Download className="h-4 w-4" />
          </button>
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
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B717A]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.viewer.searchPlaceholder}
            className="w-full rounded-lg border border-[#DCDCD7] bg-white py-2 pl-9 pr-3 text-xs dark:border-[#2E343C] dark:bg-[#16191D] dark:text-[#F0F1F2]"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg border border-[#262B32] bg-[#16191D] px-3.5 py-2 text-xs font-medium text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white"
        >
          {t.common.search}
        </button>
        {searchMatches.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-[#575C63] dark:text-[#A4ABB5]">
            <span className="font-mono tabular-nums">
              {searchMatches.length} {t.viewer.matches}:
            </span>
            {searchMatches.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPageNumber(p)}
                className={`rounded border px-2 py-0.5 font-mono text-xs transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] hover:text-white focus-visible:border-[#C83226] focus-visible:bg-[#C83226] focus-visible:text-white active:border-[#C83226] active:bg-[#C83226] active:text-white ${
                  p === pageNumber ? 'border-white/50 bg-[#2A3038] text-white' : 'border-[#262B32] bg-[#16191D] text-[#A4ABB5]'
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
          className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/40"
        >
          <span className="text-sm font-medium text-amber-900 dark:text-amber-200">
            {t.viewer.passwordRequired}
          </span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.viewer.enterPassword}
            className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm text-[#17191C]"
          />
          <button type="submit" className="rounded-lg bg-[#C83226] px-4 py-1.5 text-xs font-medium text-white">
            {t.common.open}
          </button>
        </form>
      )}

      <div className={`grid gap-4 ${showBookmarks ? 'lg:grid-cols-[minmax(0,1fr)_260px]' : ''}`}>
        <div className="relative overflow-x-auto rounded-xl border border-[#E4E4E0] bg-[#E9E9E4] p-4 dark:border-[#24282E] dark:bg-[#0D0F12]">
          {rendering && (
            <div className="absolute right-4 top-4 rounded-lg bg-black/60 p-2 text-white">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          )}
          <div ref={canvasHostRef} className="flex min-h-[420px] items-center justify-center" />
        </div>

        {showBookmarks && (
          <aside className="no-print space-y-3 rounded-xl border border-[#262B32] bg-[#16191D] p-4 text-[#F0F1F2]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-white">{t.viewer.bookmarks}</h3>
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
                  className="text-xs font-medium text-[#FF8A80] transition-colors duration-[280ms] ease-out hover:text-white"
                >
                  + {t.viewer.addBookmarkHere}
                </button>
              )}
            </div>
            {bookmarks.length === 0 ? (
              <p className="text-xs text-[#A4ABB5]">{t.viewer.noBookmarks}</p>
            ) : (
              <ul className="space-y-1.5">
                {bookmarks.map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => setPageNumber(b.pageNumber)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg bg-[#22262C] px-2.5 py-1.5 text-xs text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:bg-[#C83226] hover:text-white focus-visible:bg-[#C83226] focus-visible:text-white active:bg-[#C83226] active:text-white"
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
