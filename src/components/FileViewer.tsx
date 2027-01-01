import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Download,
  FileText,
  Loader2,
  Share2,
  Upload,
  Wrench,
} from 'lucide-react';
import { BookmarkEntry, DocumentItem } from '../types';
import { TranslationStrings } from '../i18n/translations';
import {
  getPhase1AcceptAttribute,
  resolveFileType,
} from '../utils/fileTypes';
import { formatBytes, formatDate, sortDocuments } from '../utils/helpers';
import { notifyDownloadResult, saveFileBlob, shareFileBlob } from '../utils/download';
import { DocumentTypeIcon } from './DocumentTypeIcon';
import { FileFormatGlyph, USE_AUTHENTIC_FORMAT_ICONS } from './FileFormatGlyph';
import { ToolGlyph } from './ToolGlyph';
import { PdfViewer } from './PdfViewer';
import { UnsupportedFileView } from './viewers/UnsupportedFileView';

const DocxViewer = lazy(() =>
  import('./viewers/DocxViewer').then((m) => ({ default: m.DocxViewer }))
);
const SpreadsheetViewer = lazy(() =>
  import('./viewers/SpreadsheetViewer').then((m) => ({ default: m.SpreadsheetViewer }))
);
const TextViewer = lazy(() =>
  import('./viewers/TextViewer').then((m) => ({ default: m.TextViewer }))
);

interface FileViewerProps {
  t: TranslationStrings;
  locale?: string;
  documents: DocumentItem[];
  activeDoc: DocumentItem | null;
  activeBlob: Blob | null;
  onOpenDocument: (doc: DocumentItem) => Promise<void>;
  onLoadBlob: (blob: Blob, name: string, saveToLibrary?: boolean) => Promise<void>;
  onSaveCopyToLibrary: (
    blob: Blob,
    name: string,
    kind: DocumentItem['kind']
  ) => Promise<void>;
  onUpdateBookmarks: (docId: string, bookmarks: BookmarkEntry[]) => void;
  onOpenInPdfTools?: (doc: DocumentItem | null, blob: Blob | null) => void;
  onDirtyChange?: (dirty: boolean) => void;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

const ViewerLoadingFallback: React.FC<{ label: string }> = ({ label }) => (
  <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border border-theme-border bg-theme-surface p-8 text-center">
    <Loader2 className="h-7 w-7 animate-spin text-theme-accent" />
    <p className="text-sm font-medium text-theme-text">{label}</p>
  </div>
);

export const FileViewer: React.FC<FileViewerProps> = ({
  t,
  locale = 'en',
  documents,
  activeDoc,
  activeBlob,
  onOpenDocument,
  onLoadBlob,
  onSaveCopyToLibrary,
  onUpdateBookmarks,
  onOpenInPdfTools,
  onDirtyChange,
  onToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const fileName = activeDoc?.name || 'document';
  const fileMime = activeDoc?.mimeType || activeBlob?.type || '';
  const typeInfo = useMemo(() => resolveFileType(fileName, fileMime), [fileName, fileMime]);

  // Clear stale dirty state whenever switching away from spreadsheet formats or unmounting
  useEffect(() => {
    if (typeInfo.format !== 'xlsx' && typeInfo.format !== 'csv') {
      onDirtyChange?.(false);
    }
  }, [typeInfo.format, onDirtyChange]);

  useEffect(() => {
    return () => {
      onDirtyChange?.(false);
    };
  }, [onDirtyChange]);

  const recentFiles = useMemo(() => {
    return sortDocuments(documents, 'recent', 'desc').slice(0, 8);
  }, [documents]);

  const supportedBadges = useMemo(
    () => [
      { format: 'pdf' as const, label: 'PDF', mode: t.viewer.badgePdfMode },
      { format: 'docx' as const, label: 'DOCX', mode: t.viewer.badgeDocxMode },
      { format: 'xlsx' as const, label: 'XLSX', mode: t.viewer.badgeXlsxMode },
      { format: 'csv' as const, label: 'CSV', mode: t.viewer.badgeCsvMode },
      { format: 'text' as const, label: 'TXT', mode: t.viewer.badgeTxtMode },
    ],
    [
      t.viewer.badgePdfMode,
      t.viewer.badgeDocxMode,
      t.viewer.badgeXlsxMode,
      t.viewer.badgeCsvMode,
      t.viewer.badgeTxtMode,
    ]
  );

  const handlePickedFile = async (file: File | null | undefined) => {
    if (!file) return;
    await onLoadBlob(file, file.name, true);
  };

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    await handlePickedFile(picked);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    await handlePickedFile(file);
  };

  const handleShareOriginal = async () => {
    if (!activeBlob) return;
    const res = await shareFileBlob(activeBlob, fileName);
    notifyDownloadResult(res, t, onToast);
  };

  const handleDownloadOriginal = async () => {
    if (!activeBlob) return;
    const res = await saveFileBlob(activeBlob, fileName);
    notifyDownloadResult(res, t, onToast);
  };

  const formatBadgeTone =
    typeInfo.format === 'pdf'
      ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
      : typeInfo.format === 'docx'
        ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
        : typeInfo.format === 'xlsx' || typeInfo.format === 'csv'
          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
          : 'bg-theme-soft text-theme-muted';

  const renderBadgeIcon = (format: 'pdf' | 'docx' | 'xlsx' | 'csv' | 'text') => {
    if (format === 'text') {
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <FileText className="h-4 w-4" />
        </span>
      );
    }
    const kind = format === 'pdf' ? 'pdf' : format === 'docx' ? 'word' : 'excel';
    return (
      <FileFormatGlyph
        kind={kind}
        badge={format === 'pdf' ? undefined : format.toUpperCase()}
        className="h-8 w-8 shrink-0"
      />
    );
  };

  if (!activeBlob) {
    return (
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept={getPhase1AcceptAttribute()}
          onChange={handleInputChange}
          className="hidden"
        />

        {/* Drop Zone & Open CTA */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed bg-theme-surface px-6 py-12 text-center shadow-xs transition-colors ${
            dragging ? 'border-theme-accent bg-theme-soft' : 'border-theme-border'
          }`}
        >
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <div className="mx-auto mb-5 flex items-center justify-center gap-2">
              <FileFormatGlyph kind="pdf" className="h-11 w-11 drop-shadow-xs" />
              <FileFormatGlyph kind="word" className="h-11 w-11 drop-shadow-xs" />
              <FileFormatGlyph kind="excel" className="h-11 w-11 drop-shadow-xs" />
            </div>
          ) : (
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-theme-soft text-theme-accent">
              <Upload className="h-7 w-7" />
            </div>
          )}

          <h2 className="font-display text-xl font-semibold text-theme-text">
            {t.viewer.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-theme-muted">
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

          {/* Supported Formats Summary (honest capabilities) */}
          <div className="mx-auto mt-8 grid max-w-3xl gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {supportedBadges.map((item) => (
              <div
                key={item.format}
                className="flex items-center gap-2.5 rounded-xl border border-theme-border bg-theme-soft px-3 py-2.5 text-left"
              >
                {renderBadgeIcon(item.format)}
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-theme-text">{item.label}</div>
                  <div className="truncate text-[11px] text-theme-muted">{item.mode}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Files Integration */}
        {recentFiles.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-theme-text">
              <Clock className="h-4 w-4 text-theme-muted" />
              <h3>{t.home.recentHeading}</h3>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {recentFiles.map((doc) => {
                const info = resolveFileType(doc.name, doc.mimeType);
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      void onOpenDocument(doc);
                    }}
                    className="cutify-card-interactive flex items-center gap-3 rounded-2xl border border-theme-border bg-theme-surface p-3 text-left shadow-xs hover:border-theme-accent"
                  >
                    <DocumentTypeIcon doc={doc} size="md" chip />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-theme-text">{doc.name}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-theme-muted">
                        <span className="font-mono uppercase">{info.label}</span>
                        <span>·</span>
                        <span>{formatBytes(doc.size)}</span>
                        <span>·</span>
                        <span>{formatDate(doc.lastOpenedAt || doc.updatedAt, locale)}</span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div
      className="space-y-3"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={getPhase1AcceptAttribute()}
        onChange={handleInputChange}
        className="hidden"
      />

      {/* Unified Universal File Viewer Header */}
      <div
        className={`no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-theme-surface p-3 shadow-xs transition-colors ${
          dragging ? 'border-theme-accent bg-theme-soft' : 'border-theme-border'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label={t.viewer.openLocalPdf}
            className="cutify-tool-interactive flex h-8 shrink-0 items-center gap-1.5 rounded-xl bg-theme-navy px-2.5 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="upload" className="h-4 w-4 shrink-0" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">{t.common.open}</span>
          </button>

          <DocumentTypeIcon
            doc={{ name: fileName, mimeType: fileMime, kind: typeInfo.docKind }}
            size="md"
            chip
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-xs font-semibold text-theme-text sm:text-sm">
                {fileName}
              </span>
              <span
                className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${formatBadgeTone}`}
              >
                {typeInfo.label}
              </span>
            </div>
            <p className="text-[11px] text-theme-muted">
              {formatBytes(activeBlob.size)}
              {' · '}
              {typeInfo.supportLevel === 'read-only-preview'
                ? t.viewer.readOnlyBadge
                : typeInfo.supportLevel === 'basic-edit'
                  ? t.viewer.basicEditBadge
                  : typeInfo.supportLevel === 'full'
                    ? t.viewer.offlinePdfBadge
                    : t.viewer.downloadOnlyBadge}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {typeInfo.format === 'pdf' && onOpenInPdfTools && (
            <button
              type="button"
              onClick={() => onOpenInPdfTools(activeDoc, activeBlob)}
              className="cutify-tool-interactive flex h-8 items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft px-2.5 text-xs font-medium text-theme-text hover:border-theme-accent"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="tools" className="h-4 w-4 shrink-0" />
              ) : (
                <Wrench className="h-3.5 w-3.5 text-orange-500" />
              )}
              <span className="hidden sm:inline">{t.viewer.pdfTools}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleShareOriginal}
            aria-label={t.common.share}
            className="cutify-tool-interactive flex h-8 items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft px-2.5 text-xs font-medium text-theme-text hover:border-theme-accent"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="share" className="h-4 w-4 shrink-0" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            <span className="hidden md:inline">{t.common.share}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadOriginal}
            aria-label={t.common.download}
            className="cutify-tool-interactive flex h-8 items-center gap-1.5 rounded-xl bg-theme-accent px-2.5 text-xs font-medium text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="download" className="h-4 w-4 shrink-0" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span className="hidden md:inline">{t.common.download}</span>
          </button>
        </div>
      </div>

      {/* Format-specific Viewer Router */}
      {typeInfo.format === 'pdf' && (
        <PdfViewer
          t={t}
          activeDoc={activeDoc}
          activeBlob={activeBlob}
          onLoadBlob={onLoadBlob}
          onUpdateBookmarks={onUpdateBookmarks}
          onToast={onToast}
          embedded
          onShare={handleShareOriginal}
          onOpenInPdfTools={
            onOpenInPdfTools ? () => onOpenInPdfTools(activeDoc, activeBlob) : undefined
          }
        />
      )}

      {typeInfo.format === 'docx' && (
        <Suspense fallback={<ViewerLoadingFallback label={t.common.loading} />}>
          <DocxViewer
            t={t}
            fileName={fileName}
            blob={activeBlob}
            onSaveCopyToLibrary={(copyBlob, copyName, kind) =>
              onSaveCopyToLibrary(copyBlob, copyName, kind)
            }
            onToast={onToast}
          />
        </Suspense>
      )}

      {(typeInfo.format === 'xlsx' || typeInfo.format === 'csv') && (
        <Suspense fallback={<ViewerLoadingFallback label={t.common.loading} />}>
          <SpreadsheetViewer
            t={t}
            format={typeInfo.format}
            fileName={fileName}
            blob={activeBlob}
            onSaveCopyToLibrary={(copyBlob, copyName, kind) =>
              onSaveCopyToLibrary(copyBlob, copyName, kind)
            }
            onDirtyChange={onDirtyChange}
            onToast={onToast}
          />
        </Suspense>
      )}

      {typeInfo.format === 'text' && (
        <Suspense fallback={<ViewerLoadingFallback label={t.common.loading} />}>
          <TextViewer
            t={t}
            fileName={fileName}
            blob={activeBlob}
            onSaveCopyToLibrary={(copyBlob, copyName, kind) =>
              onSaveCopyToLibrary(copyBlob, copyName, kind)
            }
            onToast={onToast}
          />
        </Suspense>
      )}

      {typeInfo.format === 'unsupported' && (
        <UnsupportedFileView
          t={t}
          fileName={fileName}
          mimeType={fileMime}
          blob={activeBlob}
          typeInfo={typeInfo}
          onToast={onToast}
        />
      )}
    </div>
  );
};
