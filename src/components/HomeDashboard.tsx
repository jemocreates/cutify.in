import React from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  FolderOpen,
  ImagePlus,
  RotateCcw,
  ScanText,
  Star,
  Wrench,
} from 'lucide-react';
import { AppView, DocumentItem, ScanSessionMeta, ScannerKind } from '../types';
import { TranslationStrings } from '../i18n/translations';
import { formatBytes, formatDate } from '../utils/helpers';

interface HomeDashboardProps {
  t: TranslationStrings;
  locale: string;
  visibleToolCount: number;
  documents: DocumentItem[];
  recoverableSession: { meta: ScanSessionMeta; pageCount: number } | null;
  onStartScanner: (kind: ScannerKind) => void;
  onNavigate: (view: AppView) => void;
  onOpenDocument: (doc: DocumentItem) => void;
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
  onOpenDocument,
  onRestoreSession,
  onDiscardSession,
}) => {
  const shortcuts: {
    id: string;
    title: string;
    desc: string;
    icon: React.ReactNode;
    onClick: () => void;
  }[] = [
    {
      id: 'scan-doc',
      title: t.home.shortcuts.scanDoc,
      desc: t.home.shortcuts.scanDocDesc,
      icon: <ScanText className="h-5 w-5" />,
      onClick: () => onStartScanner('document'),
    },
    {
      id: 'scan-book',
      title: t.home.shortcuts.scanBook,
      desc: t.home.shortcuts.scanBookDesc,
      icon: <BookOpen className="h-5 w-5" />,
      onClick: () => onStartScanner('book'),
    },
    {
      id: 'scan-photo',
      title: t.home.shortcuts.scanPhoto,
      desc: t.home.shortcuts.scanPhotoDesc,
      icon: <ImagePlus className="h-5 w-5" />,
      onClick: () => onStartScanner('photo'),
    },
    {
      id: 'open-pdf',
      title: t.home.shortcuts.openPdf,
      desc: t.home.shortcuts.openPdfDesc,
      icon: <FileText className="h-5 w-5" />,
      onClick: () => onNavigate('viewer'),
    },
    {
      id: 'all-tools',
      title: t.home.shortcuts.allTools,
      desc: t.home.shortcuts.allToolsDesc.replace('39', String(visibleToolCount)),
      icon: <Wrench className="h-5 w-5" />,
      onClick: () => onNavigate('tools'),
    },
    {
      id: 'recent-docs',
      title: t.home.shortcuts.recentDocs,
      desc: t.home.shortcuts.recentDocsDesc,
      icon: <FolderOpen className="h-5 w-5" />,
      onClick: () => onNavigate('documents'),
    },
  ];

  const recent = documents.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Unfinished Scan Session Recovery Banner */}
      {recoverableSession && (
        <section
          aria-label={t.home.recoveryBannerTitle}
          className="flex flex-col gap-4 rounded-2xl border border-theme-accent/40 bg-theme-surface p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-theme-accent text-theme-on-accent">
              <RotateCcw className="h-4 w-4" />
            </span>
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
          {t.home.subtitle.replace('39', String(visibleToolCount))}
        </p>
        <p className="mt-3 text-xs text-theme-muted/85">{t.home.privacyNote}</p>
      </section>

      {/* 6 Dedicated Home Shortcuts */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shortcuts.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={card.onClick}
            className="cutify-tool-interactive group flex h-full flex-col justify-between rounded-2xl border border-theme-border bg-theme-surface p-5 text-left text-theme-text shadow-xs hover:border-theme-accent hover:bg-theme-accent hover:text-theme-on-accent focus-visible:border-theme-accent focus-visible:bg-theme-accent focus-visible:text-theme-on-accent active:border-theme-accent active:bg-theme-accent active:text-theme-on-accent"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-theme-soft text-theme-text transition-colors duration-200 group-hover:bg-white/20 group-hover:text-white group-focus-visible:bg-white/20 group-focus-visible:text-white group-active:bg-white/20 group-active:text-white">
                {card.icon}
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
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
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
            <button
              type="button"
              onClick={() => onNavigate('documents')}
              className="whitespace-nowrap text-xs font-semibold text-theme-accent-text hover:underline"
            >
              {t.home.viewAll}
            </button>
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
                        className="flex items-center gap-2 font-medium text-theme-text hover:text-theme-accent-text"
                      >
                        {doc.favorite && (
                          <Star className="h-3.5 w-3.5 shrink-0 fill-theme-accent text-theme-accent" />
                        )}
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
                      {formatDate(doc.updatedAt, locale)}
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
