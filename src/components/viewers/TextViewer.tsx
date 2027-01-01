import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Copy,
  FilePlus2,
  FileText,
  Loader2,
  Printer,
  Search,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { TranslationStrings } from '../../i18n/translations';
import { MAX_DOCUMENT_BYTES } from '../../utils/archiveSecurity';
import { buildSaveAsFileName } from '../../utils/fileTypes';
import { notifyDownloadResult, saveFileBlob } from '../../utils/download';
import { ToolGlyph } from '../ToolGlyph';
import { USE_AUTHENTIC_FORMAT_ICONS } from '../FileFormatGlyph';

interface TextViewerProps {
  t: TranslationStrings;
  fileName: string;
  blob: Blob;
  onSaveCopyToLibrary?: (blob: Blob, name: string, kind: 'text') => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

const MAX_HIGHLIGHT_HITS = 300;

function clearHighlights(root: HTMLElement): void {
  const marks = root.querySelectorAll('mark[data-cutify-hit]');
  marks.forEach((mark) => {
    const parent = mark.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(mark.textContent || ''), mark);
    parent.normalize();
  });
}

function applyHighlights(
  root: HTMLElement,
  query: string
): { hits: HTMLElement[]; truncated: boolean } {
  clearHighlights(root);
  const needle = query.trim().toLowerCase();
  if (!needle) return { hits: [], truncated: false };

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  let node = walker.nextNode();
  while (node) {
    if (
      node.nodeType === Node.TEXT_NODE &&
      node.nodeValue &&
      node.nodeValue.toLowerCase().includes(needle)
    ) {
      textNodes.push(node as Text);
    }
    node = walker.nextNode();
  }

  const hits: HTMLElement[] = [];
  let truncated = false;

  for (const textNode of textNodes) {
    if (hits.length >= MAX_HIGHLIGHT_HITS) {
      truncated = true;
      break;
    }
    const text = textNode.nodeValue || '';
    const lower = text.toLowerCase();
    let idx = 0;
    let matchIdx = lower.indexOf(needle, idx);
    if (matchIdx === -1) continue;

    const frag = document.createDocumentFragment();
    while (matchIdx !== -1) {
      if (hits.length >= MAX_HIGHLIGHT_HITS) {
        truncated = true;
        break;
      }
      if (matchIdx > idx) {
        frag.appendChild(document.createTextNode(text.slice(idx, matchIdx)));
      }
      const mark = document.createElement('mark');
      mark.setAttribute('data-cutify-hit', String(hits.length));
      mark.className = 'rounded bg-amber-300/80 px-0.5 text-slate-900';
      mark.textContent = text.slice(matchIdx, matchIdx + needle.length);
      frag.appendChild(mark);
      hits.push(mark);
      idx = matchIdx + needle.length;
      matchIdx = lower.indexOf(needle, idx);
    }
    if (idx < text.length) {
      frag.appendChild(document.createTextNode(text.slice(idx)));
    }
    textNode.parentNode?.replaceChild(frag, textNode);
  }

  return { hits, truncated };
}

export const TextViewer: React.FC<TextViewerProps> = ({
  t,
  fileName,
  blob,
  onSaveCopyToLibrary,
  onToast,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [zoom, setZoom] = useState(100);
  const [searchQuery, setSearchQuery] = useState('');
  const [matchCount, setMatchCount] = useState(0);
  const [matchesTruncated, setMatchesTruncated] = useState(false);
  const [activeMatch, setActiveMatch] = useState(0);
  const [savingCopy, setSavingCopy] = useState(false);

  const preRef = useRef<HTMLPreElement>(null);
  const hitNodesRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setContent('');
    setSearchQuery('');
    setMatchCount(0);
    setMatchesTruncated(false);
    setActiveMatch(0);
    hitNodesRef.current = [];

    (async () => {
      try {
        if (blob.size > MAX_DOCUMENT_BYTES) {
          if (!cancelled) setError(t.viewer.sheetTooLargeError);
          return;
        }
        const text = await blob.text();
        if (!cancelled) setContent(text);
      } catch {
        if (!cancelled) setError(t.viewer.txtLoadError);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [blob, t.viewer.sheetTooLargeError, t.viewer.txtLoadError]);

  useEffect(() => {
    const el = preRef.current;
    if (!el || loading) return;
    el.textContent = content;
    const { hits, truncated } = applyHighlights(el, searchQuery);
    hitNodesRef.current = hits;
    setMatchCount(hits.length);
    setMatchesTruncated(truncated);
    setActiveMatch(hits.length > 0 ? 1 : 0);
    if (hits.length > 0) {
      hits[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [searchQuery, content, loading]);

  const jumpToMatch = (direction: 1 | -1) => {
    const hits = hitNodesRef.current;
    if (hits.length === 0) return;
    const nextIdx = (activeMatch - 1 + direction + hits.length) % hits.length;
    hits.forEach((h, i) => {
      h.className =
        i === nextIdx
          ? 'rounded bg-orange-400 px-0.5 text-slate-950 ring-2 ring-orange-600/40'
          : 'rounded bg-amber-300/80 px-0.5 text-slate-900';
    });
    setActiveMatch(nextIdx + 1);
    hits[nextIdx].scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const wordCount = useMemo(() => {
    const trimmed = content.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [content]);

  const handleCopy = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      onToast(t.common.copied, 'success');
    } catch {
      onToast(t.common.error, 'error');
    }
  };

  const handleSaveCopy = async () => {
    if (!content) return;
    setSavingCopy(true);
    try {
      const txtName = buildSaveAsFileName(fileName, '.txt', '-copy');
      const txtBlob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      if (onSaveCopyToLibrary) {
        await onSaveCopyToLibrary(txtBlob, txtName, 'text');
        onToast(`${t.common.savedToLibrary}: ${txtName}`, 'success');
      } else {
        const res = await saveFileBlob(txtBlob, txtName);
        notifyDownloadResult(res, t, onToast);
      }
    } catch {
      onToast(t.common.error, 'error');
    } finally {
      setSavingCopy(false);
    }
  };

  const fontScaleClass =
    zoom <= 85
      ? 'text-[12px]'
      : zoom <= 105
        ? 'text-[13px]'
        : zoom <= 125
          ? 'text-[15px]'
          : zoom <= 150
            ? 'text-[17px]'
            : 'text-[19px]';

  if (loading) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border border-theme-border bg-theme-surface p-8 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-theme-accent" />
        <p className="text-sm font-medium text-theme-text">{t.common.loading}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-8 text-center">
        {USE_AUTHENTIC_FORMAT_ICONS ? (
          <ToolGlyph kind="warning" className="h-9 w-9" />
        ) : (
          <AlertTriangle className="h-8 w-8 text-[var(--color-warning-text)]" />
        )}
        <p className="max-w-md text-sm font-semibold text-[var(--color-warning-text)]">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Honest Read-Only Notice */}
      <div className="no-print flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-theme-border bg-theme-surface px-4 py-3 text-xs text-theme-muted">
        <div className="flex items-start gap-2.5">
          <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300" />
          <p className="leading-relaxed">
            <span className="font-semibold text-theme-text">{t.viewer.txtNoticeTitle}</span>{' '}
            {t.viewer.txtNoticeBody}
          </p>
        </div>
        <span className="shrink-0 font-mono text-[11px] tabular-nums text-theme-muted">
          {wordCount.toLocaleString()} {t.viewer.txtWords} · {content.length.toLocaleString()}{' '}
          {t.viewer.txtChars}
        </span>
      </div>

      {/* Controls Bar */}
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
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.viewer.txtSearchPlaceholder}
            className="w-full rounded-xl border border-theme-border bg-theme-soft py-1.5 pl-9 pr-3 text-xs text-theme-text"
          />
        </div>

        {searchQuery.trim() && (
          <div className="flex flex-wrap items-center gap-1">
            <span className="px-1.5 font-mono text-[11px] tabular-nums text-theme-muted">
              {matchCount > 0 ? `${activeMatch}/${matchCount}` : '0'}
            </span>
            {matchesTruncated && (
              <span className="px-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                {t.viewer.docxMoreMatches.replace('{n}', String(MAX_HIGHLIGHT_HITS))}
              </span>
            )}
            <button
              type="button"
              disabled={matchCount === 0}
              onClick={() => jumpToMatch(-1)}
              aria-label={t.viewer.docxPrevMatch}
              className="rounded-lg border border-theme-border bg-theme-soft p-1 text-theme-text hover:border-theme-accent disabled:opacity-40"
            >
              <ChevronUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={matchCount === 0}
              onClick={() => jumpToMatch(1)}
              aria-label={t.viewer.docxNextMatch}
              className="rounded-lg border border-theme-border bg-theme-soft p-1 text-theme-text hover:border-theme-accent disabled:opacity-40"
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-label={t.viewer.zoomOut}
            onClick={() => setZoom((z) => Math.max(80, z - 20))}
            className="rounded-xl border border-theme-border bg-theme-soft p-1.5 text-theme-text hover:border-theme-accent"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[42px] text-center font-mono text-xs tabular-nums text-theme-text">
            {zoom}%
          </span>
          <button
            type="button"
            aria-label={t.viewer.zoomIn}
            onClick={() => setZoom((z) => Math.min(180, z + 20))}
            className="rounded-xl border border-theme-border bg-theme-soft p-1.5 text-theme-text hover:border-theme-accent"
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!content}
            className="cutify-tool-interactive flex items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft px-2.5 py-1.5 text-xs font-medium text-theme-text hover:border-theme-accent disabled:opacity-40"
          >
            <Copy className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.common.copy}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveCopy}
            disabled={!content || savingCopy}
            className="cutify-tool-interactive flex items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft px-2.5 py-1.5 text-xs font-medium text-theme-text hover:border-theme-accent disabled:opacity-40"
          >
            {savingCopy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FilePlus2 className="h-3.5 w-3.5" />
            )}
            <span>{t.viewer.txtSaveCopy}</span>
          </button>

          <button
            type="button"
            aria-label={t.viewer.print}
            onClick={() => window.print()}
            className="rounded-xl border border-theme-border bg-theme-soft p-1.5 text-theme-text hover:border-theme-accent"
          >
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <ToolGlyph kind="print" className="h-4 w-4" />
            ) : (
              <Printer className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Text Content Surface */}
      <div className="rounded-2xl border border-theme-border bg-theme-muted-surface p-3 sm:p-6">
        <div className="mx-auto max-w-4xl rounded-xl border border-theme-border bg-theme-surface p-5 shadow-xs sm:p-8">
          {content ? (
            <pre
              ref={preRef}
              className={`whitespace-pre-wrap break-words font-mono leading-relaxed text-theme-text ${fontScaleClass}`}
            >
              {content}
            </pre>
          ) : (
            <p className="text-sm italic text-theme-muted">{t.viewer.txtEmpty}</p>
          )}
        </div>
      </div>
    </div>
  );
};
