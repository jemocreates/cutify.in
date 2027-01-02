import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  MoreVertical,
  RotateCcw,
  ScanText,
  Star,
  Wrench,
} from 'lucide-react';
import { AppView, DocumentItem, ScanSessionMeta, ScannerKind } from '../types';
import { TranslationStrings } from '../i18n/translations';
import { formatBytes, formatDate, getRecentHomeDocuments } from '../utils/helpers';
import { toolCardTouchProps } from '../utils/touchFeedback';
import { getToolIconTone, iconChipClass, iconFgClass } from '../theme/iconColors';
import { DocumentTypeIcon } from './DocumentTypeIcon';
import { USE_AUTHENTIC_FORMAT_ICONS, renderToolGlyph } from './AppIconRegistry';
import { FileFormatGlyph } from './FileFormatGlyph';
import { ToolGlyph } from './ToolGlyph';

interface HomeDashboardProps {
  t: TranslationStrings;
  locale: string;
  visibleToolCount: number;
  documents: DocumentItem[];
  recoverableSession: { meta: ScanSessionMeta; pageCount: number } | null;
  onStartScanner: (kind: ScannerKind) => void;
  onNavigate: (view: AppView) => void;
  onViewAllRecent: () => void;
  onOpenDocument: (doc: DocumentItem) => void;
  onOpenPdfFile: (file: File) => void | Promise<void>;
  onRestoreSession: () => void;
  onDiscardSession: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  t,
  locale,
  visibleToolCount,
  documents,
  recoverableSession,
  onStartScanner,
  onNavigate,
  onViewAllRecent,
  onOpenDocument,
  onOpenPdfFile,
  onRestoreSession,
  onDiscardSession,
}) => {
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const [recentMenuOpen, setRecentMenuOpen] = useState(false);
  const recentMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!recentMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (recentMenuRef.current && !recentMenuRef.current.contains(event.target as Node)) {
        setRecentMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setRecentMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [recentMenuOpen]);

  const handlePdfPickerChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    await onOpenPdfFile(picked);
  };
  const shortcuts: {
    id: string;
    title: string;
    desc: string;
    icon: React.ReactNode;
    fallbackIcon: React.ReactNode;
    onClick: () => void;
  }[] = [
    {
      id: 'scan-doc',
      title: t.home.shortcuts.scanDoc,
      desc: t.home.shortcuts.scanDocDesc,
      icon: renderToolGlyph('scan-doc', 'h-10 w-10 drop-shadow-xs'),
      fallbackIcon: <ScanText className="h-5 w-5" />,
      onClick: () => onStartScanner('document'),
    },
    {
      id: 'open-pdf-picker',
      title: t.home.shortcuts.openPdfFile,
      desc: t.home.shortcuts.openPdfFileDesc,
      icon: <FileFormatGlyph kind="pdf" className="h-10 w-10 drop-shadow-xs" />,
      fallbackIcon: <FileText className="h-5 w-5" />,
      onClick: () => pdfInputRef.current?.click(),
    },
    {
      id: 'scan-book',
      title: t.home.shortcuts.scanBook,
      desc: t.home.shortcuts.scanBookDesc,
      icon: renderToolGlyph('scan-book', 'h-10 w-10 drop-shadow-xs'),
      fallbackIcon: <BookOpen className="h-5 w-5" />,
      onClick: () => onStartScanner('book'),
    },
    {
      id: 'open-pdf',
      title: t.home.shortcuts.openPdf,
      desc: t.home.shortcuts.openPdfDesc,
      icon: renderToolGlyph('pdf-viewer', 'h-10 w-10 drop-shadow-xs'),
      fallbackIcon: <FileText className="h-5 w-5" />,
      onClick: () => onNavigate('viewer'),
    },
    {
      id: 'all-tools',
      title: t.home.shortcuts.allTools,
      desc: t.home.shortcuts.allToolsDesc
        .replace('{count}', String(visibleToolCount))
        .replace('39', String(visibleToolCount)),
      icon: renderToolGlyph('all-tools', 'h-10 w-10 drop-shadow-xs'),
      fallbackIcon: <Wrench className="h-5 w-5" />,
      onClick: () => onNavigate('tools'),
    },
  ];

  const recent = getRecentHomeDocuments(documents, 2);

  return (
    <div className="space-y-8">
      {/* Unfinished Scan Session Recovery Banner */}
      {recoverableSession && (
        <section
          aria-label={t.home.recoveryBannerTitle}
          className="flex flex-col gap-4 rounded-2xl border border-theme-accent/40 bg-theme-surface p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3.5">
            {USE_AUTHENTIC_FORMAT_ICONS ? (
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center">
                <ToolGlyph kind="restore" className="h-9 w-9" />
              </span>
            ) : (
              <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconChipClass('teal')}`}>
                <RotateCcw className="h-4 w-4" />
              </span>
            )}
            <div>
              <h2 className="font-display text-sm font-semibold text-theme-text">
                {t.home.recoveryBannerTitle}
              </h2>
              <p className="mt-1 text-xs text-theme-muted">
                {t.home.recoveryBannerDesc} ·{' '}
                <span className="font-mono tabular-nums">
                  {recoverableSession.pageCount} {t.common.pages}
                </span>{' '}
                · {formatDate(recoverableSession.meta.updatedAt, locale)}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onDiscardSession}
              className="whitespace-nowrap rounded-xl border border-theme-border bg-theme-soft px-3.5 py-2 text-xs font-medium text-theme-text transition-colors hover:border-theme-border-strong hover:bg-theme-muted-surface"
            >
              {t.home.discardSession}
            </button>
            <button
              type="button"
              onClick={onRestoreSession}
              className="whitespace-nowrap rounded-xl bg-theme-accent px-4 py-2 text-xs font-medium text-theme-on-accent transition-colors hover:bg-theme-accent-hover active:bg-theme-accent-active"
            >
              {t.home.restoreSession}
            </button>
          </div>
        </section>
      )}

      {/* Hero Heading */}
      <section className="max-w-3xl">
        <h2 className="text-balance font-display text-3xl font-bold tracking-tight text-theme-text sm:text-4xl">
          {t.home.headline}
        </h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-theme-muted">
          {t.home.subtitle
            .replace('{count}', String(visibleToolCount))
            .replace('39', String(visibleToolCount))}
        </p>
        <p className="mt-3 text-xs text-theme-muted/85">{t.home.privacyNote}</p>
      </section>

      {/* Hidden Native PDF File Picker */}
      <input
        ref={pdfInputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handlePdfPickerChange}
        className="hidden"
        aria-label={t.home.shortcuts.openPdfFile}
      />

      {/* Dedicated Home Shortcuts */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {shortcuts.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={card.onClick}
            {...toolCardTouchProps}
            className="cutify-tool-interactive cutify-tool-card group flex h-full flex-col justify-between rounded-2xl border border-theme-border bg-theme-surface p-5 text-left text-theme-text shadow-xs hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:border-theme-accent focus-visible:bg-theme-accent focus-visible:text-theme-on-accent active:border-theme-accent active:bg-theme-accent active:text-theme-on-accent"
          >
            <div>
              <div
                className={
                  USE_AUTHENTIC_FORMAT_ICONS
                    ? 'flex h-11 w-11 items-center justify-center rounded-xl bg-theme-soft/70 p-0.5 ring-1 ring-inset ring-theme-border/60 transition-transform duration-150 group-hover:scale-105 group-hover:bg-white/95'
                    : `flex h-10 w-10 items-center justify-center rounded-xl ${iconChipClass(getToolIconTone(card.id))}`
                }
              >
                {USE_AUTHENTIC_FORMAT_ICONS ? card.icon : card.fallbackIcon}
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-theme-text transition-colors duration-200 group-hover:text-white group-focus-visible:text-white group-active:text-white">
                {card.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-theme-muted transition-colors duration-200 group-hover:text-white/90 group-focus-visible:text-white/90 group-active:text-white/90">
                {card.desc}
              </p>
            </div>
            <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-theme-accent-text transition-colors duration-200 group-hover:text-white group-focus-visible:text-white group-active:text-white">
              <span>{t.common.open}</span>
              <ArrowRight className="cutify-tool-card-arrow h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </div>
          </button>
        ))}
      </section>

      {/* Recent Documents Table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4 border-b border-theme-border pb-3">
          <h3 className="font-display text-lg font-semibold text-theme-text">
            {t.home.recentHeading}
          </h3>
          {documents.length > 0 && (
            <div ref={recentMenuRef} className="relative">
              <button
                id="home-recent-menu-btn"
                type="button"
                aria-haspopup="menu"
                aria-expanded={recentMenuOpen}
                aria-label={t.home.recentMenuLabel}
                onClick={() => setRecentMenuOpen((open) => !open)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-theme-muted transition-colors hover:bg-theme-soft hover:text-theme-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent sm:h-8 sm:w-8"
              >
                <MoreVertical className="h-4 w-4" strokeWidth={1.75} />
              </button>

              {recentMenuOpen && (
                <div
                  role="menu"
                  aria-labelledby="home-recent-menu-btn"
                  className="absolute right-0 top-full z-20 mt-1.5 min-w-[160px] rounded-xl border border-theme-border bg-theme-surface p-1 shadow-lg"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setRecentMenuOpen(false);
                      onViewAllRecent();
                    }}
                    className="flex min-h-[44px] w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-theme-text transition-colors hover:bg-theme-soft focus-visible:bg-theme-soft focus-visible:outline-none"
                  >
                    {t.home.viewAllOption}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {recent.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-theme-border-strong bg-theme-surface p-6">
            <p className="max-w-lg text-sm text-theme-muted">
              {t.home.emptyRecent}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-theme-border bg-theme-surface shadow-xs">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-theme-border text-xs font-medium text-theme-muted">
                  <th className="px-4 py-3">{t.documents.nameCol}</th>
                  <th className="px-4 py-3">{t.documents.typeCol}</th>
                  <th className="px-4 py-3 text-right">{t.documents.sizeCol}</th>
                  <th className="px-4 py-3 text-right">{t.documents.updatedCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border/70">
                {recent.map((doc) => (
                  <tr
                    key={doc.id}
                    className="transition-colors hover:bg-theme-soft"
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onOpenDocument(doc)}
                        className="flex items-center gap-2.5 font-medium text-theme-text hover:text-theme-accent-text"
                      >
                        <DocumentTypeIcon doc={doc} size="sm" chip />
                        {doc.favorite &&
                          (USE_AUTHENTIC_FORMAT_ICONS ? (
                            <ToolGlyph kind="star-fav" className="h-4 w-4 shrink-0" />
                          ) : (
                            <Star className={`h-3.5 w-3.5 shrink-0 fill-current ${iconFgClass('amber')}`} />
                          ))}
                        <span className="truncate max-w-[340px]">{doc.name}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs uppercase text-theme-muted">
                      {doc.kind}
                      {doc.pageCount ? ` · ${doc.pageCount}p` : ''}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-theme-muted">
                      {formatBytes(doc.size)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-theme-muted">
                      {formatDate(doc.lastOpenedAt || doc.updatedAt, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
