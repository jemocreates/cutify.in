import React, { useEffect, useMemo, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import mammoth from 'mammoth';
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
import { inspectZipSafety } from '../../utils/archiveSecurity';
import { buildSaveAsFileName } from '../../utils/fileTypes';
import { notifyDownloadResult, saveFileBlob } from '../../utils/download';
import { FileFormatGlyph, USE_AUTHENTIC_FORMAT_ICONS } from '../FileFormatGlyph';
import { ToolGlyph } from '../ToolGlyph';

interface DocxViewerProps {
  t: TranslationStrings;
  fileName: string;
  blob: Blob;
  onSaveCopyToLibrary?: (blob: Blob, name: string, kind: 'text') => Promise<void>;
  onToast: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'image/webp',
  'image/bmp',
]);

const ALLOWED_TAGS = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'br',
  'hr',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'sub',
  'sup',
  'ul',
  'ol',
  'li',
  'blockquote',
  'pre',
  'code',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'a',
  'img',
  'span',
  'div',
];

const ALLOWED_ATTR = ['href', 'title', 'alt', 'src', 'colspan', 'rowspan', 'class', 'target', 'rel'];

const MAX_HIGHLIGHT_HITS = 300;

function isSafeLinkHref(raw: string): boolean {
  const value = raw.trim();
  if (!value) return false;
  if (value.startsWith('#')) return true;
  try {
    const parsed = new URL(value, 'https://cutify.invalid');
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

function isSafeImageSrc(raw: string): boolean {
  const value = raw.trim();
  const match = value.match(/^data:(image\/[a-z0-9.+-]+);base64,/i);
  if (!match) return false;
  return ALLOWED_IMAGE_MIMES.has(match[1].toLowerCase());
}

/**
 * Extracts readable plain text from a sanitized DOM body without running a second
 * Mammoth ZIP parse pass.
 */
function extractPlainTextFromBody(body: HTMLElement): string {
  const blocks: string[] = [];
  const blockTags = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'TR', 'BLOCKQUOTE', 'PRE']);

  const walk = (node: Node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      if (blockTags.has(el.tagName)) {
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (text) blocks.push(text);
        return;
      }
      el.childNodes.forEach(walk);
    }
  };

  body.childNodes.forEach(walk);
  if (blocks.length > 0) return blocks.join('\n\n');
  return (body.textContent || '').replace(/\s+/g, ' ').trim();
}

/**
 * Strictly sanitizes HTML produced by Mammoth before mounting it in the DOM.
 * Blocks scripts, event handlers, unsafe URI schemes, and SVG data URLs,
 * and wraps tables in horizontally scrollable containers for mobile screens.
 */
function sanitizeDocxHtml(rawHtml: string): { html: string; plainText: string } {
  const clean = DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'svg', 'math'],
    FORBID_ATTR: ['style', 'onerror', 'onload', 'onclick', 'onmouseover'],
  });

  if (typeof DOMParser === 'undefined') {
    return { html: clean, plainText: clean.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(clean, 'text/html');

  doc.querySelectorAll('a').forEach((anchor) => {
    const href = anchor.getAttribute('href') || '';
    if (!isSafeLinkHref(href)) {
      anchor.removeAttribute('href');
    } else if (!href.startsWith('#')) {
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');
    }
  });

  doc.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') || '';
    if (!isSafeImageSrc(src)) {
      img.remove();
    } else {
      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
    }
  });

  // Wrap tables so wide Word tables scroll horizontally on mobile viewports
  doc.querySelectorAll('table').forEach((table) => {
    if (table.parentElement?.classList.contains('cutify-table-scroll')) return;
    const wrapper = doc.createElement('div');
    wrapper.className = 'cutify-table-scroll';
    table.parentNode?.insertBefore(wrapper, table);
    wrapper.appendChild(table);
  });

  const plainText = extractPlainTextFromBody(doc.body);
  return { html: doc.body.innerHTML, plainText };
}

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

export const DocxViewer: React.FC<DocxViewerProps> = ({
  t,
  fileName,
  blob,
  onSaveCopyToLibrary,
  onToast,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sanitizedHtml, setSanitizedHtml] = useState('');
  const [plainText, setPlainText] = useState('');
  const [warnings, setWarnings] = useState<string[]>([]);
  const [zoom, setZoom] = useState(100);
  const [searchQuery, setSearchQuery] = useState('');
  const [matchCount, setMatchCount] = useState(0);
  const [matchesTruncated, setMatchesTruncated] = useState(false);
  const [activeMatch, setActiveMatch] = useState(0);
  const [savingCopy, setSavingCopy] = useState(false);

  const contentRef = useRef<HTMLDivElement>(null);
  const hitNodesRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSanitizedHtml('');
    setPlainText('');
    setWarnings([]);
    setSearchQuery('');
    setMatchCount(0);
    setMatchesTruncated(false);
    setActiveMatch(0);
    hitNodesRef.current = [];

    (async () => {
      try {
        // Read bytes once and share buffer between archive verification and Mammoth
        const buffer = await blob.arrayBuffer();
        if (cancelled) return;

        const safety = await inspectZipSafety(buffer, { expectedType: 'docx' });
        if (cancelled) return;
        if (!safety.ok) {
          setError(safety.reason || t.viewer.docxLoadError);
          setLoading(false);
          return;
        }

        const htmlResult = await mammoth.convertToHtml(
          { arrayBuffer: buffer },
          {
            convertImage: mammoth.images.imgElement((image) => {
              const rawType = (image.contentType || '').toLowerCase();
              if (!ALLOWED_IMAGE_MIMES.has(rawType)) {
                return Promise.resolve({ src: '' });
              }
              return image.read('base64').then((base64) => ({
                src: `data:${rawType};base64,${base64}`,
              }));
            }),
          }
        );

        if (cancelled) return;

        const { html, plainText: derivedText } = sanitizeDocxHtml(htmlResult.value || '');
        setSanitizedHtml(html);
        setPlainText(derivedText);
        setWarnings(
          (htmlResult.messages || [])
            .filter((m) => m.type === 'warning' || m.type === 'error')
            .map((m) => m.message)
            .slice(0, 4)
        );
      } catch {
        if (!cancelled) {
          setError(t.viewer.docxLoadError);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [blob, t.viewer.docxLoadError]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el || !sanitizedHtml) return;
    const { hits, truncated } = applyHighlights(el, searchQuery);
    hitNodesRef.current = hits;
    setMatchCount(hits.length);
    setMatchesTruncated(truncated);
    setActiveMatch(hits.length > 0 ? 1 : 0);
    if (hits.length > 0) {
      hits[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [searchQuery, sanitizedHtml]);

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
    const trimmed = plainText.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [plainText]);

  const handleCopyText = async () => {
    if (!plainText) return;
    try {
      await navigator.clipboard.writeText(plainText);
      onToast(t.common.copied, 'success');
    } catch {
      onToast(t.common.error, 'error');
    }
  };

  const handleSaveTextCopy = async () => {
    if (!plainText) return;
    setSavingCopy(true);
    try {
      const txtName = buildSaveAsFileName(fileName, '.txt', '-copy');
      const txtBlob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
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

  const handleDownloadTextCopy = async () => {
    if (!plainText) return;
    const txtName = buildSaveAsFileName(fileName, '.txt', '-copy');
    const txtBlob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
    const res = await saveFileBlob(txtBlob, txtName);
    notifyDownloadResult(res, t, onToast);
  };

  const fontScaleClass =
    zoom <= 85
      ? 'text-[13px]'
      : zoom <= 105
        ? 'text-[15px]'
        : zoom <= 125
          ? 'text-[17px]'
          : zoom <= 150
            ? 'text-[19px]'
            : 'text-[21px]';

  if (loading) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 rounded-2xl border border-theme-border bg-theme-surface p-8 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-theme-accent" />
        <p className="text-sm font-medium text-theme-text">{t.common.loading}</p>
        <p className="text-xs text-theme-muted">{t.viewer.docxConverting}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-8 text-center">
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
      {/* Honest Read-Only Preview Notice */}
      <div className="no-print flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-theme-border bg-theme-surface px-4 py-3 text-xs text-theme-muted">
        <div className="flex items-start gap-2.5">
          {USE_AUTHENTIC_FORMAT_ICONS ? (
            <FileFormatGlyph kind="word" badge="DOCX" className="mt-0.5 h-5 w-5 shrink-0" />
          ) : (
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
          )}
          <p className="leading-relaxed">
            <span className="font-semibold text-theme-text">{t.viewer.docxNoticeTitle}</span>{' '}
            {t.viewer.docxNoticeBody}
          </p>
        </div>
        <span className="shrink-0 font-mono text-[11px] tabular-nums text-theme-muted">
          {wordCount.toLocaleString()} {t.viewer.docxWords}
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
            placeholder={t.viewer.docxSearchPlaceholder}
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
            onClick={handleCopyText}
            disabled={!plainText}
            className="cutify-tool-interactive flex items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft px-2.5 py-1.5 text-xs font-medium text-theme-text hover:border-theme-accent disabled:opacity-40"
          >
            <Copy className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.common.copy}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveTextCopy}
            disabled={!plainText || savingCopy}
            className="cutify-tool-interactive flex items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft px-2.5 py-1.5 text-xs font-medium text-theme-text hover:border-theme-accent disabled:opacity-40"
          >
            {savingCopy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FilePlus2 className="h-3.5 w-3.5" />}
            <span>{t.viewer.docxSaveTxt}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTextCopy}
            disabled={!plainText}
            className="cutify-tool-interactive hidden items-center gap-1.5 rounded-xl border border-theme-border bg-theme-soft px-2.5 py-1.5 text-xs font-medium text-theme-text hover:border-theme-accent disabled:opacity-40 md:flex"
          >
            <span>{t.viewer.docxExportTxt}</span>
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

      {/* Rendered Document Sheet */}
      <div className="rounded-2xl border border-theme-border bg-theme-muted-surface p-3 sm:p-6">
        <article
          ref={contentRef}
          className={`mx-auto max-w-4xl rounded-xl border border-theme-border bg-theme-surface p-5 leading-relaxed text-theme-text shadow-xs sm:p-10 ${fontScaleClass} [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:font-display [&_h1]:text-[1.75em] [&_h1]:font-bold [&_h1]:leading-tight [&_h2]:mb-3 [&_h2]:mt-5 [&_h2]:font-display [&_h2]:text-[1.35em] [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-[1.15em] [&_h3]:font-semibold [&_p]:mb-3 [&_p:last-child]:mb-0 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-1 [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-theme-accent [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-theme-muted [&_a]:text-blue-600 [&_a]:underline dark:[&_a]:text-blue-400 [&_img]:my-4 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-lg [&_.cutify-table-scroll]:my-4 [&_.cutify-table-scroll]:w-full [&_.cutify-table-scroll]:overflow-x-auto [&_.cutify-table-scroll]:rounded-lg [&_table]:w-full [&_table]:min-w-max [&_table]:border-collapse [&_table]:text-[0.92em] [&_th]:border [&_th]:border-theme-border [&_th]:bg-theme-soft [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_td]:border [&_td]:border-theme-border [&_td]:px-3 [&_td]:py-2 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-theme-soft [&_pre]:p-3 [&_code]:font-mono [&_code]:text-[0.9em]`}
          // Safe: strictly sanitized by DOMPurify with tag/attr allowlist and URI validation
          dangerouslySetInnerHTML={{
            __html: sanitizedHtml || `<p><em>${DOMPurify.sanitize(t.viewer.docxEmpty)}</em></p>`,
          }}
        />
      </div>

      {warnings.length > 0 && (
        <details className="no-print rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-muted">
          <summary className="cursor-pointer font-medium text-theme-text">
            {t.viewer.docxConversionNotes} ({warnings.length})
          </summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
};
