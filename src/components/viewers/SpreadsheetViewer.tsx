import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Plus,
  Save,
  Search,
  Share2,
  Trash2,
} from 'lucide-react';
import { TranslationStrings } from '../../i18n/translations';
import { MAX_DOCUMENT_BYTES, inspectZipSafety } from '../../utils/archiveSecurity';
import { buildSaveAsFileName } from '../../utils/fileTypes';
import { notifyDownloadResult, saveFileBlob, shareFileBlob } from '../../utils/download';
import {
  MAX_DISPLAY_COLS,
  clearDirtySheetsAfterSave,
  escapeSafeCsvCell,
  normalizeSheetData,
  sanitizeRowsForExport,
} from '../../utils/spreadsheetSafety';
import { USE_AUTHENTIC_FORMAT_ICONS } from '../FileFormatGlyph';
import { ToolGlyph } from '../ToolGlyph';

interface SheetData {
  name: string;
  /** Always contains ALL original columns so exports never silently drop data. */
  rows: string[][];
  totalCols: number;
  displayCols: number;
  truncatedDisplay: boolean;
}

interface SpreadsheetViewerProps {
  t: TranslationStrings;
  format: 'xlsx' | 'csv';
  fileName: string;
  blob: Blob;
  onSaveCopyToLibrary?: (blob: Blob, name: string, kind: 'xlsx' | 'csv') => Promise<void>;
  onDirtyChange?: (dirty: boolean) => void;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

const PAGE_SIZE = 200;

function columnLabel(index: number): string {
  let n = index;
  let label = '';
  while (n >= 0) {
    label = String.fromCharCode((n % 26) + 65) + label;
    n = Math.floor(n / 26) - 1;
  }
  return label;
}

function sheetsToXlsxBlob(sheets: SheetData[]): Blob {
  const wb = XLSX.utils.book_new();
  for (const sheet of sheets) {
    const safeRows = sanitizeRowsForExport(sheet.rows);
    const ws = XLSX.utils.aoa_to_sheet(safeRows);
    const safeName = (sheet.name || 'Sheet1').replace(/[\\/?*[\]:]/g, '_').slice(0, 31) || 'Sheet1';
    XLSX.utils.book_append_sheet(wb, ws, safeName);
  }
  const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  return new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

function sheetToCsvBlob(sheet: SheetData): Blob {
  const csv = sheet.rows.map((row) => row.map(escapeSafeCsvCell).join(',')).join('\r\n');
  return new Blob([csv], { type: 'text/csv;charset=utf-8' });
}

export const SpreadsheetViewer: React.FC<SpreadsheetViewerProps> = ({
  t,
  format,
  fileName,
  blob,
  onSaveCopyToLibrary,
  onDirtyChange,
  onToast,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sheets, setSheets] = useState<SheetData[]>([]);
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [dirtySheets, setDirtySheets] = useState<Set<number>>(() => new Set());
  const [saving, setSaving] = useState(false);

  // Ref keeps active cell edit synchronously readable across mobile tap actions
  const editingRef = useRef<{ row: number; col: number; sheetIdx: number; draft: string } | null>(null);
  const sheetsRef = useRef<SheetData[]>([]);
  const activeSheetIdxRef = useRef(0);

  useEffect(() => {
    sheetsRef.current = sheets;
  }, [sheets]);

  useEffect(() => {
    activeSheetIdxRef.current = activeSheetIdx;
  }, [activeSheetIdx]);

  const dirty = dirtySheets.size > 0;

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    return () => {
      onDirtyChange?.(false);
    };
  }, [onDirtyChange]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSheets([]);
    sheetsRef.current = [];
    setActiveSheetIdx(0);
    activeSheetIdxRef.current = 0;
    setSearchQuery('');
    setPage(0);
    setSelectedRow(null);
    setEditingCell(null);
    editingRef.current = null;
    setDirtySheets(new Set());

    (async () => {
      try {
        if (blob.size <= 0) {
          setError(t.viewer.sheetEmptyError);
          setLoading(false);
          return;
        }
        if (blob.size > MAX_DOCUMENT_BYTES) {
          setError(t.viewer.sheetTooLargeError);
          setLoading(false);
          return;
        }

        let workbook: XLSX.WorkBook;
        if (format === 'xlsx') {
          // Read bytes once and share buffer between archive security check and XLSX parser
          const buffer = await blob.arrayBuffer();
          if (cancelled) return;

          const safety = await inspectZipSafety(buffer, { expectedType: 'xlsx' });
          if (cancelled) return;
          if (!safety.ok) {
            setError(safety.reason || t.viewer.sheetLoadError);
            setLoading(false);
            return;
          }

          workbook = XLSX.read(buffer, { type: 'array', cellFormula: false, cellHTML: false });
        } else {
          const text = await blob.text();
          if (cancelled) return;
          workbook = XLSX.read(text, { type: 'string', raw: true, cellFormula: false, cellHTML: false });
        }

        if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
          setError(t.viewer.sheetNoSheetsError);
          setLoading(false);
          return;
        }

        const parsedSheets: SheetData[] = workbook.SheetNames.map((name) => {
          const ws = workbook.Sheets[name];
          const aoa = XLSX.utils.sheet_to_json<unknown[]>(ws, {
            header: 1,
            defval: '',
            blankrows: true,
          });
          const normalized = normalizeSheetData(aoa.length > 0 ? aoa : [['']], MAX_DISPLAY_COLS);
          return {
            name,
            rows: normalized.rows,
            totalCols: normalized.totalColCount,
            displayCols: normalized.displayColCount,
            truncatedDisplay: normalized.truncatedDisplay,
          };
        });

        if (!cancelled) {
          sheetsRef.current = parsedSheets;
          setSheets(parsedSheets);
        }
      } catch {
        if (!cancelled) {
          setError(t.viewer.sheetLoadError);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    blob,
    format,
    t.viewer.sheetEmptyError,
    t.viewer.sheetTooLargeError,
    t.viewer.sheetNoSheetsError,
    t.viewer.sheetLoadError,
  ]);

  const activeSheet = sheets[activeSheetIdx] ?? null;

  const displayColCount = activeSheet?.displayCols ?? 0;
  const totalColCount = activeSheet?.totalCols ?? 0;

  const filteredRowIndices = useMemo(() => {
    if (!activeSheet) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return activeSheet.rows.map((_, idx) => idx);
    }
    const matches: number[] = [];
    for (let r = 0; r < activeSheet.rows.length; r++) {
      if (activeSheet.rows[r].some((cell) => cell.toLowerCase().includes(q))) {
        matches.push(r);
      }
    }
    return matches;
  }, [activeSheet, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredRowIndices.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageRowIndices = useMemo(() => {
    const start = safePage * PAGE_SIZE;
    return filteredRowIndices.slice(start, start + PAGE_SIZE);
  }, [filteredRowIndices, safePage]);

  /**
   * Synchronously commits any active inline edit into both refs and React state,
   * returning the latest sheets array so exports/actions never miss a mobile edit.
   */
  const flushActiveEdit = useCallback((): { sheets: SheetData[]; dirtySheets: Set<number> } => {
    const pending = editingRef.current;
    const currentSheets = sheetsRef.current;
    if (!pending) {
      return { sheets: currentSheets, dirtySheets };
    }

    editingRef.current = null;
    setEditingCell(null);

    const targetSheet = currentSheets[pending.sheetIdx];
    if (!targetSheet) {
      return { sheets: currentSheets, dirtySheets };
    }

    const prevVal = targetSheet.rows[pending.row]?.[pending.col] ?? '';
    if (prevVal === pending.draft) {
      return { sheets: currentSheets, dirtySheets };
    }

    const nextSheets = currentSheets.map((sheet, idx) => {
      if (idx !== pending.sheetIdx) return sheet;
      const nextRows = sheet.rows.map((r, rIdx) => {
        if (rIdx !== pending.row) return r;
        const copy = [...r];
        while (copy.length <= pending.col) copy.push('');
        copy[pending.col] = pending.draft;
        return copy;
      });
      return { ...sheet, rows: nextRows };
    });

    const nextDirty = new Set(dirtySheets);
    nextDirty.add(pending.sheetIdx);

    sheetsRef.current = nextSheets;
    setSheets(nextSheets);
    setDirtySheets(nextDirty);
    return { sheets: nextSheets, dirtySheets: nextDirty };
  }, [dirtySheets]);

  const startEdit = (row: number, col: number) => {
    const flushed = flushActiveEdit();
    const targetSheet = flushed.sheets[activeSheetIdxRef.current];
    if (!targetSheet) return;
    const value = targetSheet.rows[row]?.[col] ?? '';
    setSelectedRow(row);
    setEditingCell({ row, col });
    setEditDraft(value);
    editingRef.current = {
      row,
      col,
      sheetIdx: activeSheetIdxRef.current,
      draft: value,
    };
  };

  const handleDraftChange = (val: string) => {
    setEditDraft(val);
    if (editingRef.current) {
      editingRef.current = { ...editingRef.current, draft: val };
    }
  };

  const cancelEdit = () => {
    editingRef.current = null;
    setEditingCell(null);
  };

  const handleSwitchSheet = (idx: number) => {
    if (idx === activeSheetIdxRef.current) return;
    flushActiveEdit();
    activeSheetIdxRef.current = idx;
    setActiveSheetIdx(idx);
    setPage(0);
    setSelectedRow(null);
  };

  const handleAddRow = () => {
    const flushed = flushActiveEdit();
    const sheetIdx = activeSheetIdxRef.current;
    const target = flushed.sheets[sheetIdx];
    if (!target) return;
    const cols = Math.max(1, target.totalCols);
    const newRowIdx = target.rows.length;
    const nextSheets = flushed.sheets.map((sheet, idx) =>
      idx === sheetIdx ? { ...sheet, rows: [...sheet.rows, Array(cols).fill('')] } : sheet
    );
    const nextDirty = new Set(flushed.dirtySheets);
    nextDirty.add(sheetIdx);
    sheetsRef.current = nextSheets;
    setSheets(nextSheets);
    setDirtySheets(nextDirty);
    setSearchQuery('');
    setPage(Math.floor(newRowIdx / PAGE_SIZE));
    setSelectedRow(newRowIdx);
  };

  const handleDeleteRow = () => {
    const flushed = flushActiveEdit();
    const sheetIdx = activeSheetIdxRef.current;
    const target = flushed.sheets[sheetIdx];
    if (!target || selectedRow === null) return;
    if (target.rows.length <= 1) {
      onToast(t.viewer.sheetKeepOneRow, 'info');
      return;
    }
    const nextSheets = flushed.sheets.map((sheet, idx) => {
      if (idx !== sheetIdx) return sheet;
      return { ...sheet, rows: sheet.rows.filter((_, rIdx) => rIdx !== selectedRow) };
    });
    const nextDirty = new Set(flushed.dirtySheets);
    nextDirty.add(sheetIdx);
    sheetsRef.current = nextSheets;
    setSheets(nextSheets);
    setDirtySheets(nextDirty);
    setSelectedRow(null);
  };

  const buildExportBlob = (
    targetFormat: 'xlsx' | 'csv',
    snapshotSheets: SheetData[],
    snapshotDirty: Set<number>
  ): { blob: Blob; name: string } => {
    const hasEdits = snapshotDirty.size > 0;
    const sheetIdx = activeSheetIdxRef.current;
    if (targetFormat === 'csv') {
      const sheet = snapshotSheets[sheetIdx] ?? {
        name: 'Sheet1',
        rows: [['']],
        totalCols: 1,
        displayCols: 1,
        truncatedDisplay: false,
      };
      const outName = buildSaveAsFileName(fileName, '.csv', hasEdits ? '-edited' : '-copy');
      return { blob: sheetToCsvBlob(sheet), name: outName };
    }
    const outName = buildSaveAsFileName(fileName, '.xlsx', hasEdits ? '-edited' : '-copy');
    return { blob: sheetsToXlsxBlob(snapshotSheets), name: outName };
  };

  const handleSaveAsToLibrary = async (targetFormat: 'xlsx' | 'csv') => {
    const flushed = flushActiveEdit();
    setSaving(true);
    try {
      const exported = buildExportBlob(targetFormat, flushed.sheets, flushed.dirtySheets);
      if (onSaveCopyToLibrary) {
        await onSaveCopyToLibrary(exported.blob, exported.name, targetFormat);
        onToast(`${t.common.savedToLibrary}: ${exported.name}`, 'success');
      } else {
        const res = await saveFileBlob(exported.blob, exported.name);
        notifyDownloadResult(res, t, onToast);
      }
      setDirtySheets(
        clearDirtySheetsAfterSave(
          flushed.dirtySheets,
          targetFormat,
          activeSheetIdxRef.current
        )
      );
    } catch {
      onToast(t.common.error, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async (targetFormat: 'xlsx' | 'csv') => {
    const flushed = flushActiveEdit();
    try {
      const exported = buildExportBlob(targetFormat, flushed.sheets, flushed.dirtySheets);
      const res = await saveFileBlob(exported.blob, exported.name);
      notifyDownloadResult(res, t, onToast);
    } catch {
      onToast(t.common.error, 'error');
    }
  };

  const handleShareCopy = async () => {
    const flushed = flushActiveEdit();
    try {
      const exported = buildExportBlob(format, flushed.sheets, flushed.dirtySheets);
      const res = await shareFileBlob(exported.blob, exported.name);
      notifyDownloadResult(res, t, onToast);
    } catch {
      onToast(t.common.error, 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 rounded-2xl border border-theme-border bg-theme-surface p-8 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-theme-accent" />
        <p className="text-sm font-medium text-theme-text">{t.common.loading}</p>
        <p className="text-xs text-theme-muted">{t.viewer.sheetParsing}</p>
      </div>
    );
  }

  if (error || !activeSheet) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-8 text-center">
        {USE_AUTHENTIC_FORMAT_ICONS ? (
          <ToolGlyph kind="warning" className="h-9 w-9" />
        ) : (
          <AlertTriangle className="h-8 w-8 text-[var(--color-warning-text)]" />
        )}
        <p className="max-w-md text-sm font-semibold text-[var(--color-warning-text)]">
          {error || t.viewer.sheetNoSheetsError}
        </p>
      </div>
    );
  }

  const unsavedBadgeText =
    dirtySheets.size > 1
      ? t.viewer.sheetUnsavedMulti.replace('{n}', String(dirtySheets.size))
      : t.viewer.sheetUnsaved;

  return (
    <div className="space-y-3">
      {/* Honest capability, overwrite protection & column preservation notice */}
      <div className="no-print flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-theme-border bg-theme-surface px-4 py-3 text-xs text-theme-muted">
        <div className="flex items-start gap-2.5">
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <ToolGlyph kind="warning" className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          )}
          <div className="space-y-1 leading-relaxed">
            <p>
              <span className="font-semibold text-theme-text">
                {format === 'xlsx' ? t.viewer.sheetNoticeXlsxTitle : t.viewer.sheetNoticeCsvTitle}
              </span>{' '}
              {format === 'xlsx' ? t.viewer.sheetNoticeXlsxBody : t.viewer.sheetNoticeCsvBody}
            </p>
            {activeSheet.truncatedDisplay && (
              <p className="text-amber-800 dark:text-amber-300">
                {t.viewer.sheetTruncatedCols
                  .replace('{shown}', String(activeSheet.displayCols))
                  .replace(/\{total\}/g, String(activeSheet.totalCols))}
              </p>
            )}
            {sheets.length > 1 && (
              <p className="text-theme-muted">
                {t.viewer.sheetCsvActiveOnly.replace('{sheet}', activeSheet.name)}
              </p>
            )}
          </div>
        </div>
        {dirty && (
          <span className="shrink-0 rounded-lg border border-amber-400/50 bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
            {unsavedBadgeText}
          </span>
        )}
      </div>

      {/* Multi-Sheet Tabs */}
      {sheets.length > 1 && (
        <div
          role="tablist"
          aria-label="Worksheets"
          className="no-print flex gap-1.5 overflow-x-auto pb-1"
        >
          {sheets.map((sheet, idx) => {
            const active = idx === activeSheetIdx;
            const sheetDirty = dirtySheets.has(idx);
            return (
              <button
                key={`${sheet.name}-${idx}`}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleSwitchSheet(idx)}
                className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-600'
                    : 'border-theme-border bg-theme-surface text-theme-text hover:border-emerald-500'
                }`}
              >
                <span className="max-w-[160px] truncate">{sheet.name}</span>
                {sheetDirty && (
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-amber-200' : 'bg-amber-500'}`}
                  />
                )}
                <span
                  className={`font-mono text-[10px] tabular-nums ${active ? 'text-emerald-50' : 'text-theme-muted'}`}
                >
                  {sheet.rows.length}r
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Search & Edit Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-theme-border bg-theme-surface p-3 shadow-xs">
        <div className="relative min-w-[200px] flex-1">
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
            onChange={(e) => {
              flushActiveEdit();
              setSearchQuery(e.target.value);
              setPage(0);
            }}
            placeholder={t.viewer.sheetSearchPlaceholder}
            className="w-full rounded-xl border border-theme-border bg-theme-soft py-1.5 pl-9 pr-3 text-xs text-theme-text"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleAddRow}
            className="cutify-tool-interactive flex items-center gap-1 rounded-xl border border-theme-border bg-theme-soft px-2.5 py-1.5 text-xs font-medium text-theme-text hover:border-emerald-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.viewer.sheetAddRow}</span>
          </button>
          <button
            type="button"
            disabled={selectedRow === null}
            onClick={handleDeleteRow}
            className="cutify-tool-interactive flex items-center gap-1 rounded-xl border border-theme-border bg-theme-soft px-2.5 py-1.5 text-xs font-medium text-theme-text hover:border-rose-500 disabled:opacity-40"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="trash" className="h-4 w-4 shrink-0" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">{t.viewer.sheetDeleteRow}</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSaveAsToLibrary(format)}
            className="cutify-tool-interactive flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="download" className="h-4 w-4 shrink-0" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>
              {t.viewer.sheetSaveCopy} (.{format})
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleDownload('csv')}
            className="cutify-tool-interactive flex items-center gap-1 rounded-xl border border-theme-border bg-theme-soft px-2.5 py-1.5 text-xs font-medium text-theme-text hover:border-theme-accent"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="download" className="h-4 w-4 shrink-0" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>CSV</span>
          </button>
          {format === 'xlsx' && (
            <button
              type="button"
              onClick={() => handleDownload('xlsx')}
              className="cutify-tool-interactive hidden items-center gap-1 rounded-xl border border-theme-border bg-theme-soft px-2.5 py-1.5 text-xs font-medium text-theme-text hover:border-theme-accent sm:flex"
            >
              {USE_AUTHENTIC_FORMAT_ICONS ? (
                <ToolGlyph kind="download" className="h-4 w-4 shrink-0" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>XLSX</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleShareCopy}
            aria-label={t.common.share}
            className="cutify-tool-interactive rounded-xl border border-theme-border bg-theme-soft p-1.5 text-theme-text hover:border-theme-accent"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="share" className="h-4 w-4" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Spreadsheet Grid */}
      <div className="overflow-hidden rounded-2xl border border-theme-border bg-theme-surface shadow-xs">
        <div className="max-h-[60vh] overflow-auto">
          <table className="w-max min-w-full border-collapse text-xs text-theme-text">
            <thead className="sticky top-0 z-20 bg-theme-muted-surface">
              <tr>
                <th className="sticky left-0 z-30 w-12 border-b border-r border-theme-border bg-theme-muted-surface px-2 py-2 text-center font-mono text-[11px] font-semibold text-theme-muted">
                  #
                </th>
                {Array.from({ length: displayColCount }, (_, c) => (
                  <th
                    key={c}
                    className="min-w-[120px] max-w-[260px] border-b border-r border-theme-border px-2.5 py-2 text-left font-mono text-[11px] font-semibold text-theme-muted"
                  >
                    {columnLabel(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRowIndices.length === 0 ? (
                <tr>
                  <td colSpan={displayColCount + 1} className="px-4 py-10 text-center text-theme-muted">
                    {t.common.noResults}
                  </td>
                </tr>
              ) : (
                pageRowIndices.map((rowIdx) => {
                  const row = activeSheet.rows[rowIdx] || [];
                  const isSelected = selectedRow === rowIdx;
                  return (
                    <tr
                      key={rowIdx}
                      className={
                        isSelected
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                          : 'hover:bg-theme-soft/60'
                      }
                    >
                      <td
                        onClick={() => {
                          flushActiveEdit();
                          setSelectedRow(rowIdx);
                        }}
                        className={`sticky left-0 z-10 cursor-pointer select-none border-b border-r border-theme-border px-2 py-1.5 text-center font-mono text-[11px] tabular-nums ${
                          isSelected
                            ? 'bg-emerald-600 font-semibold text-white'
                            : 'bg-theme-muted-surface text-theme-muted'
                        }`}
                      >
                        {rowIdx + 1}
                      </td>
                      {Array.from({ length: displayColCount }, (_, colIdx) => {
                        const isEditing =
                          editingCell?.row === rowIdx && editingCell?.col === colIdx;
                        const val = row[colIdx] ?? '';
                        return (
                          <td
                            key={colIdx}
                            onClick={() => {
                              if (!isEditing) startEdit(rowIdx, colIdx);
                            }}
                            className={`max-w-[260px] cursor-text border-b border-r border-theme-border p-0 align-top ${
                              isEditing ? 'ring-2 ring-inset ring-emerald-500' : ''
                            }`}
                          >
                            {isEditing ? (
                              <input
                                autoFocus
                                value={editDraft}
                                onChange={(e) => handleDraftChange(e.target.value)}
                                onBlur={() => {
                                  flushActiveEdit();
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    flushActiveEdit();
                                  } else if (e.key === 'Escape') {
                                    e.preventDefault();
                                    cancelEdit();
                                  }
                                }}
                                className="w-full min-w-[120px] bg-theme-surface px-2.5 py-1.5 text-xs text-theme-text outline-none"
                              />
                            ) : (
                              <div className="min-h-[30px] truncate px-2.5 py-1.5" title={val}>
                                {val}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-theme-border bg-theme-muted-surface px-3 py-2 text-[11px] text-theme-muted">
          <span className="font-mono tabular-nums">
            {t.viewer.sheetRowsCols
              .replace('{rows}', filteredRowIndices.length.toLocaleString())
              .replace('{cols}', String(totalColCount))}
            {activeSheet.name ? ` · ${activeSheet.name}` : ''}
          </span>
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 0}
                onClick={() => {
                  flushActiveEdit();
                  setPage((p) => Math.max(0, p - 1));
                }}
                aria-label={t.common.previous}
                className="rounded-lg border border-theme-border bg-theme-surface p-1 text-theme-text hover:border-theme-accent disabled:opacity-35"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono tabular-nums text-theme-text">
                {safePage + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => {
                  flushActiveEdit();
                  setPage((p) => Math.min(totalPages - 1, p + 1));
                }}
                aria-label={t.common.next}
                className="rounded-lg border border-theme-border bg-theme-surface p-1 text-theme-text hover:border-theme-accent disabled:opacity-35"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
