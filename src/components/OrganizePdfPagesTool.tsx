import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FolderOpen,
  Loader2,
  RotateCcw,
  RotateCw,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { DocumentItem } from '../types';
import { TranslationStrings } from '../i18n/translations';
import {
  PageOrganizeEntry,
  applyOrganizePdfOperations,
  createInitialPageOrder,
  movePageEntry,
  removePageEntries,
  rotatePageEntries,
} from '../utils/organizePdf';
import {
  getPdfPageCount,
  openPdfJsDocumentWithCleanup,
  renderPdfPageToCanvas,
} from '../utils/pdfTools';
import { formatBytes } from '../utils/helpers';
import { notifyDownloadResult, saveFileBlob, shareFileBlob } from '../utils/download';
import { getDocumentBlob } from '../utils/storage';
import { iconFgClass } from '../theme/iconColors';
import { USE_AUTHENTIC_FORMAT_ICONS } from './FileFormatGlyph';
import { ToolGlyph } from './ToolGlyph';

interface OrganizePdfPagesToolProps {
  t: TranslationStrings;
  documents: DocumentItem[];
  initialPdfFile?: { key: number; name: string; blob: Blob; pageCount?: number } | null;
  onSaveOutput: (
    blob: Blob,
    name: string,
    kind: DocumentItem['kind'],
    pageCount?: number
  ) => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const OrganizePdfPagesTool: React.FC<OrganizePdfPagesToolProps> = ({
  t,
  documents,
  initialPdfFile = null,
  onSaveOutput,
  onToast,
}) => {
  const org = t.tools.organize;
  const inputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<{
    name: string;
    blob: Blob;
    pageCount: number;
  } | null>(null);
  const [entries, setEntries] = useState<PageOrganizeEntry[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [thumbs, setThumbs] = useState<Record<number, string>>({});
  const [thumbsLoading, setThumbsLoading] = useState(false);
  const [thumbsProgress, setThumbsProgress] = useState(0);

  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dropIdx, setDropIdx] = useState<number | null>(null);

  const [busy, setBusy] = useState(false);
  const [outputFile, setOutputFile] = useState<{
    blob: Blob;
    name: string;
    pageCount: number;
  } | null>(null);

  const pdfDocs = documents.filter(
    (d) => d.kind === 'pdf' || d.name.toLowerCase().endsWith('.pdf')
  );

  const loadSourceBlob = async (name: string, blob: Blob, knownPageCount?: number) => {
    try {
      const pageCount = knownPageCount || (await getPdfPageCount(blob));
      setSourceFile({ name, blob, pageCount });
      setEntries(createInitialPageOrder(pageCount));
      setSelectedIds(new Set());
      setThumbs({});
      setOutputFile(null);
    } catch {
      onToast(t.common.error, 'error');
    }
  };

  useEffect(() => {
    if (!initialPdfFile) return;
    let cancelled = false;
    (async () => {
      const pageCount =
        initialPdfFile.pageCount ||
        (await getPdfPageCount(initialPdfFile.blob).catch(() => 0));
      if (cancelled || !pageCount) return;
      setSourceFile({
        name: initialPdfFile.name,
        blob: initialPdfFile.blob,
        pageCount,
      });
      setEntries(createInitialPageOrder(pageCount));
      setSelectedIds(new Set());
      setThumbs({});
      setOutputFile(null);
    })();
    return () => {
      cancelled = true;
    };
  }, [initialPdfFile]);

  // Render crisp page thumbnails with guaranteed pdf.js cleanup
  useEffect(() => {
    if (!sourceFile) return;
    let cancelled = false;
    setThumbsLoading(true);
    setThumbsProgress(0);

    (async () => {
      let handle: Awaited<ReturnType<typeof openPdfJsDocumentWithCleanup>> | null = null;
      try {
        const bytes = new Uint8Array(await sourceFile.blob.arrayBuffer());
        handle = await openPdfJsDocumentWithCleanup(bytes);
        if (cancelled) return;

        const total = handle.doc.numPages;
        const scale = total > 30 ? 0.32 : 0.44;
        for (let pageNum = 1; pageNum <= total; pageNum += 1) {
          if (cancelled) break;
          const canvas = await renderPdfPageToCanvas(handle.doc, pageNum, scale);
          const url = canvas.toDataURL('image/jpeg', 0.78);
          canvas.width = 0;
          canvas.height = 0;
          if (cancelled) break;
          setThumbs((prev) => ({ ...prev, [pageNum]: url }));
          setThumbsProgress(Math.round((pageNum / total) * 100));
          if (pageNum % 3 === 0) {
            await new Promise((r) => setTimeout(r, 0));
          }
        }
      } catch (err) {
        console.error('Thumbnail rendering failed:', err);
      } finally {
        if (handle) {
          await handle.destroy();
        }
        if (!cancelled) {
          setThumbsLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sourceFile]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    await loadSourceBlob(f.name, f);
  };

  const handlePickLibraryDoc = async (doc: DocumentItem) => {
    const blob = await getDocumentBlob(doc.id);
    if (!blob) {
      onToast(t.common.error, 'error');
      return;
    }
    await loadSourceBlob(doc.name, blob, doc.pageCount);
  };

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
    setOutputFile(null);
  };

  const handleRotateSelected = () => {
    const target = selectedIds.size > 0 ? selectedIds : null;
    setEntries((prev) => rotatePageEntries(prev, target, 90));
    setOutputFile(null);
  };

  const handleRotateSingle = (id: string) => {
    setEntries((prev) => rotatePageEntries(prev, new Set([id]), 90));
    setOutputFile(null);
  };

  const handleDeleteSelected = () => {
    if (selectedIds.size === 0) return;
    try {
      const next = removePageEntries(entries, selectedIds);
      setEntries(next);
      setSelectedIds(new Set());
      setOutputFile(null);
    } catch {
      onToast(org.cannotDeleteAll, 'error');
    }
  };

  const handleDeleteSingle = (id: string) => {
    try {
      const next = removePageEntries(entries, new Set([id]));
      setEntries(next);
      setSelectedIds((prev) => {
        if (!prev.has(id)) return prev;
        const copy = new Set(prev);
        copy.delete(id);
        return copy;
      });
      setOutputFile(null);
    } catch {
      onToast(org.cannotDeleteAll, 'error');
    }
  };

  const handleReset = () => {
    if (!sourceFile) return;
    setEntries(createInitialPageOrder(sourceFile.pageCount));
    setSelectedIds(new Set());
    setOutputFile(null);
  };

  const handleSavePdf = async () => {
    if (!sourceFile || entries.length === 0) return;
    setBusy(true);
    setOutputFile(null);
    try {
      const outBlob = await applyOrganizePdfOperations(sourceFile.blob, entries);
      const stem = sourceFile.name.replace(/\.[^.]+$/, '') || 'document';
      setOutputFile({
        blob: outBlob,
        name: `${stem}-organized.pdf`,
        pageCount: entries.length,
      });
      onToast(t.tools.processingDone, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : t.common.error, 'error');
    } finally {
      setBusy(false);
    }
  };

  const allSelected = entries.length > 0 && selectedIds.size === entries.length;
  const canDeleteSelected =
    selectedIds.size > 0 && selectedIds.size < entries.length;

  return (
    <div className="space-y-5">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* File Picker */}
      <section className="rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="cutify-tool-interactive flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy hover:bg-theme-navy-hover"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="upload" className="h-4 w-4 shrink-0" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {t.common.uploadFile}
          </button>

          {pdfDocs.length > 0 && (
            <div className="flex items-center gap-2">
              {!USE_AUTHENTIC_FORMAT_ICONS && (
                <FolderOpen className="h-4 w-4 text-theme-muted" />
              )}
              <select
                defaultValue=""
                aria-label={t.tools.useLibraryDoc}
                onChange={(e) => {
                  const found = pdfDocs.find((d) => d.id === e.target.value);
                  if (found) void handlePickLibraryDoc(found);
                  e.target.value = '';
                }}
                className="min-h-[44px] rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-xs text-theme-text"
              >
                <option value="">{t.tools.useLibraryDoc}</option>
                {pdfDocs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {sourceFile ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-theme-border bg-theme-soft px-3.5 py-2.5 text-xs">
            <span className="truncate font-medium text-theme-text">{sourceFile.name}</span>
            <span className="font-mono tabular-nums text-theme-muted">
              {formatBytes(sourceFile.blob.size)} · {entries.length}/{sourceFile.pageCount}{' '}
              {t.common.pages}
            </span>
          </div>
        ) : (
          <p className="mt-3 text-xs text-theme-muted">{t.tools.selectPdfFirst}</p>
        )}
      </section>

      {/* Thumbnail Workspace */}
      {sourceFile && (
        <section className="space-y-4 rounded-2xl border border-theme-border bg-theme-surface p-5 shadow-xs">
          {/* Bulk Action Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (allSelected) {
                  setSelectedIds(new Set());
                } else {
                  setSelectedIds(new Set(entries.map((e) => e.id)));
                }
              }}
              className="cutify-tool-interactive min-h-[44px] rounded-xl border border-theme-border bg-theme-soft px-3.5 py-2 text-xs font-medium text-theme-text hover:border-theme-accent"
            >
              {allSelected ? org.clearSelection : org.selectAll}
            </button>

            <button
              type="button"
              onClick={handleRotateSelected}
              className="cutify-tool-interactive flex min-h-[44px] items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft px-3.5 py-2 text-xs font-medium text-theme-text hover:border-theme-accent"
            >
              <RotateCw className="h-3.5 w-3.5" />
              {selectedIds.size > 0
                ? `${org.rotateSelected} (${selectedIds.size})`
                : org.rotateAll}
            </button>

            <button
              type="button"
              disabled={!canDeleteSelected}
              onClick={handleDeleteSelected}
              className={`cutify-tool-interactive flex min-h-[44px] items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft px-3.5 py-2 text-xs font-medium disabled:opacity-40 ${iconFgClass('rose')}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {org.deleteSelected}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="cutify-tool-interactive flex min-h-[44px] items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft px-3.5 py-2 text-xs font-medium text-theme-muted hover:text-theme-text"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {org.resetOrder}
            </button>

            <button
              type="button"
              disabled={busy || entries.length === 0}
              onClick={handleSavePdf}
              className="cutify-tool-interactive ml-auto flex min-h-[44px] items-center gap-2 rounded-xl bg-theme-accent px-5 py-2 text-xs font-semibold text-theme-on-accent hover:bg-theme-accent-hover active:bg-theme-accent-active disabled:bg-theme-disabled disabled:text-theme-disabled-text"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {busy ? t.common.processing : org.saveOrganized}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-theme-muted">
            <span>{org.dragHint}</span>
            {thumbsLoading && (
              <span className="flex items-center gap-1.5 font-mono tabular-nums">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {org.renderingThumbs} {thumbsProgress}%
              </span>
            )}
          </div>

          {/* Page Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {entries.map((entry, idx) => {
              const selected = selectedIds.has(entry.id);
              const thumbUrl = thumbs[entry.originalPage];
              const isDropTarget = dropIdx === idx && dragIdx !== idx;

              return (
                <div
                  key={entry.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dropIdx !== idx) setDropIdx(idx);
                  }}
                  onDragLeave={() => {
                    if (dropIdx === idx) setDropIdx(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIdx !== null && dragIdx !== idx) {
                      setEntries((prev) => movePageEntry(prev, dragIdx, idx));
                      setOutputFile(null);
                    }
                    setDragIdx(null);
                    setDropIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragIdx(null);
                    setDropIdx(null);
                  }}
                  className={`flex flex-col rounded-2xl border p-2.5 transition-colors ${
                    isDropTarget
                      ? 'border-theme-accent bg-theme-accent-soft ring-2 ring-theme-accent/40'
                      : selected
                        ? 'border-theme-accent bg-theme-accent-soft/60'
                        : 'border-theme-border bg-theme-soft'
                  }`}
                >
                  {/* Thumbnail Tap-to-Select Area */}
                  <button
                    type="button"
                    onClick={() => toggleSelection(entry.id)}
                    aria-pressed={selected}
                    aria-label={`${org.pageLabel} ${entry.originalPage}`}
                    className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-xl border border-theme-border bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
                  >
                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={`${org.pageLabel} ${entry.originalPage}`}
                        style={{ transform: `rotate(${entry.rotationDelta}deg)` }}
                        className="max-h-full max-w-full object-contain transition-transform duration-200"
                      />
                    ) : (
                      <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
                    )}

                    {/* Selection indicator */}
                    <span
                      className={`absolute left-2 top-2 flex h-5 w-5 items-center justify-center rounded-md border text-[10px] font-bold ${
                        selected
                          ? 'border-theme-accent bg-theme-accent text-theme-on-accent'
                          : 'border-slate-300 bg-white/90 text-slate-700'
                      }`}
                    >
                      {selected ? '✓' : idx + 1}
                    </span>

                    {entry.rotationDelta !== 0 && (
                      <span className="absolute right-2 top-2 rounded-md bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-white">
                        +{entry.rotationDelta}°
                      </span>
                    )}
                  </button>

                  {/* Page Meta + Quick Actions */}
                  <div className="mt-2 flex items-center justify-between gap-1 text-[11px] font-mono tabular-nums text-theme-muted">
                    <span>
                      {org.pageLabel} {entry.originalPage}
                    </span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label={t.scanner.moveLeft}
                        onClick={() => {
                          setEntries((prev) => movePageEntry(prev, idx, idx - 1));
                          setOutputFile(null);
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-theme-text hover:bg-theme-surface disabled:opacity-30"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === entries.length - 1}
                        aria-label={t.scanner.moveRight}
                        onClick={() => {
                          setEntries((prev) => movePageEntry(prev, idx, idx + 1));
                          setOutputFile(null);
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-theme-text hover:bg-theme-surface disabled:opacity-30"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={t.common.rotate}
                        onClick={() => handleRotateSingle(entry.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-theme-text hover:bg-theme-surface"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={entries.length <= 1}
                        aria-label={t.common.delete}
                        onClick={() => handleDeleteSingle(entry.id)}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg hover:bg-theme-surface disabled:opacity-30 ${iconFgClass('rose')}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Output Card */}
      {outputFile && (
        <section className="flex flex-col gap-3 rounded-2xl border border-[var(--color-success-border)] bg-[var(--color-success-bg)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h3 className="font-display text-sm font-semibold text-[var(--color-success-text)]">
              {t.tools.processingDone}
            </h3>
            <p className="mt-0.5 truncate font-mono text-xs tabular-nums text-[var(--color-success-text)] opacity-90">
              {outputFile.name} · {formatBytes(outputFile.blob.size)} · {outputFile.pageCount}{' '}
              {t.common.pages}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await onSaveOutput(
                  outputFile.blob,
                  outputFile.name,
                  'pdf',
                  outputFile.pageCount
                );
                onToast(t.common.savedToLibrary, 'success');
              }}
              className="min-h-[44px] whitespace-nowrap rounded-xl bg-theme-navy px-4 py-2 text-xs font-medium text-theme-on-navy transition-colors hover:bg-theme-navy-hover"
            >
              {t.scanner.saveToLibrary}
            </button>
            <button
              type="button"
              onClick={async () => {
                const res = await saveFileBlob(outputFile.blob, outputFile.name);
                notifyDownloadResult(res, t, onToast);
              }}
              className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-theme-accent px-4 py-2 text-xs font-medium text-theme-on-accent transition-colors hover:bg-theme-accent-hover"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="download" className="h-4 w-4 shrink-0" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              {t.common.download}
            </button>
            <button
              type="button"
              onClick={async () => {
                const res = await shareFileBlob(outputFile.blob, outputFile.name);
                notifyDownloadResult(res, t, onToast);
              }}
              className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-theme-border bg-theme-surface px-3.5 py-2 text-xs font-medium text-theme-text"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="share" className="h-4 w-4 shrink-0" />
              ) : (
                <Share2 className="h-3.5 w-3.5" />
              )}
              {t.common.share}
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
