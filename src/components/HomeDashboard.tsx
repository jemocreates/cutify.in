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
      desc: t.home.shortcuts.allToolsDesc,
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
          className="flex flex-col gap-4 rounded-xl border border-[#C83226]/30 bg-[#FFF6F5] p-5 dark:border-[#C83226]/40 dark:bg-[#261717] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C83226] text-white">
              <RotateCcw className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-semibold text-[#17191C] dark:text-[#F0F1F2]">
                {t.home.recoveryBannerTitle}
              </h2>
              <p className="mt-1 text-xs text-[#575C63] dark:text-[#B5BBC4]">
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
              className="whitespace-nowrap rounded-lg border border-[#DCDCD7] bg-white px-3.5 py-2 text-xs font-medium text-[#373B40] transition-colors hover:bg-[#F2F2EE] dark:border-[#3A3F47] dark:bg-[#1B1F24] dark:text-[#D1D5DB] dark:hover:bg-[#252A30]"
            >
              {t.home.discardSession}
            </button>
            <button
              type="button"
              onClick={onRestoreSession}
              className="whitespace-nowrap rounded-lg bg-[#C83226] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#A9281D]"
            >
              {t.home.restoreSession}
            </button>
          </div>
        </section>
      )}

      {/* Hero Heading */}
      <section className="max-w-3xl">
        <h2 className="text-balance font-display text-3xl font-bold tracking-tight text-[#17191C] dark:text-[#F0F1F2] sm:text-4xl">
          {t.home.headline}
        </h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#575C63] dark:text-[#A4ABB5]">
          {t.home.subtitle}
        </p>
        <p className="mt-3 text-xs text-[#6B717A] dark:text-[#8E96A0]">{t.home.privacyNote}</p>
      </section>

      {/* 6 Dedicated Home Shortcuts */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shortcuts.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={card.onClick}
            className="group flex h-full flex-col justify-between rounded-xl border border-[#262B32] bg-[#16191D] p-5 text-left text-[#F0F1F2] transition-colors duration-[280ms] ease-out hover:border-[#C83226] hover:bg-[#C83226] focus-visible:border-[#C83226] focus-visible:bg-[#C83226] active:border-[#C83226] active:bg-[#C83226]"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#22262C] text-[#F0F1F2] transition-colors duration-[280ms] ease-out group-hover:bg-white/15 group-hover:text-white group-focus-visible:bg-white/15 group-focus-visible:text-white group-active:bg-white/15 group-active:text-white">
                {card.icon}
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-white">
                {card.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#A4ABB5] transition-colors duration-[280ms] ease-out group-hover:text-white/90 group-focus-visible:text-white/90 group-active:text-white/90">
                {card.desc}
              </p>
            </div>
            <div className="mt-5 flex items-center gap-1.5 text-xs font-medium text-[#FF8A80] transition-colors duration-[280ms] ease-out group-hover:text-white group-focus-visible:text-white group-active:text-white">
              <span>{t.common.open}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-[280ms] ease-out group-hover:translate-x-0.5" />
            </div>
          </button>
        ))}
      </section>

      {/* Recent Documents Table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4 border-b border-[#E4E4E0] pb-3 dark:border-[#24282E]">
          <h3 className="font-display text-lg font-semibold text-[#17191C] dark:text-[#F0F1F2]">
            {t.home.recentHeading}
          </h3>
          {documents.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('documents')}
              className="whitespace-nowrap text-xs font-medium text-[#C83226] hover:underline dark:text-[#FF8A80]"
            >
              {t.home.viewAll}
            </button>
          )}
        </div>

        {recent.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D3D3CC] bg-white p-6 dark:border-[#2E343C] dark:bg-[#16191D]">
            <p className="max-w-lg text-sm text-[#575C63] dark:text-[#A4ABB5]">
              {t.home.emptyRecent}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#E4E4E0] bg-white dark:border-[#24282E] dark:bg-[#16191D]">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E4E4E0] text-xs font-medium text-[#6B717A] dark:border-[#24282E] dark:text-[#9CA3AF]">
                  <th className="px-4 py-3">{t.documents.nameCol}</th>
                  <th className="px-4 py-3">{t.documents.typeCol}</th>
                  <th className="px-4 py-3 text-right">{t.documents.sizeCol}</th>
                  <th className="px-4 py-3 text-right">{t.documents.updatedCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFEA] dark:divide-[#20242A]">
                {recent.map((doc) => (
                  <tr
                    key={doc.id}
                    className="transition-colors hover:bg-[#F9F9F7] dark:hover:bg-[#1B1F24]"
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onOpenDocument(doc)}
                        className="flex items-center gap-2 font-medium text-[#17191C] hover:text-[#C83226] dark:text-[#F0F1F2] dark:hover:text-[#FF8A80]"
                      >
                        {doc.favorite && (
                          <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                        )}
                        <span className="truncate max-w-[340px]">{doc.name}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6B717A] uppercase dark:text-[#9CA3AF]">
                      {doc.kind}
                      {doc.pageCount ? ` · ${doc.pageCount}p` : ''}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#575C63] dark:text-[#A4ABB5]">
                      {formatBytes(doc.size)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#575C63] dark:text-[#A4ABB5]">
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
